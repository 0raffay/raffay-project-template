#!/usr/bin/env node
// pnpm check:docs — docs/implementation/<slug>/ matches the code (docs/guidelines/docs-system.md §5).
// Usage: node scripts/check-docs.mjs [--feature <slug>] [--quiet]
import { join } from 'node:path';
import { P, ROOT, Report, allFeatureSlugs, exists, listDirs, listFiles, loadConfig, read, rel } from './lib/repo.mjs';
import { firstTableRows, placeholders, plain, section, stripNoise, tableRows } from './lib/markdown.mjs';
import {
  envExampleKeys, envKeys, featureEndpoints, featureJobs, featureTables, normalizePath, pageRoutes, routeConstants,
} from './lib/code-facts.mjs';

const args = process.argv.slice(2);
const only = args.includes('--feature') ? args[args.indexOf('--feature') + 1] : null;
const quiet = args.includes('--quiet');

const config = await loadConfig();
const report = new Report(only ? `check:docs (${only})` : 'check:docs');
const constants = routeConstants();

const plans = new Map(); // slug → { file, md }
for (const slug of listDirs(P.docsImpl)) {
  const file = join(P.docsImpl, slug, 'feature-plan.md');
  if (exists(file)) plans.set(slug, { file: rel(file), md: stripNoise(read(file)) });
}
const allPlansText = [...plans.values()].map((p) => p.md).join('\n');
const asBuilt = (slug, heading) => tableRows(section(plans.get(slug)?.md ?? '', heading));

const slugs = only ? [only] : allFeatureSlugs(config);
for (const slug of slugs) {
  const inApi = exists(join(P.apiFeatures, slug));
  const inWeb = exists(join(P.webFeatures, slug));
  if (!inApi && !inWeb) continue;
  if (config.featuresWithoutDocs.includes(slug)) continue;

  const plan = plans.get(slug);
  const planPath = `docs/implementation/${slug}/feature-plan.md`;
  if (!plan) {
    report.error(planPath, 'missing', `pnpm new:feature ${slug} creates it; then write the plan`);
    continue;
  }

  checkPlaceholders(slug, plan);
  // While the plan is a Draft (planning, before approval) the scaffold's stub code doesn't have to match §7.
  if (planStatus(plan) === 'Draft') {
    report.warn(planPath, 'Status is Draft: As-built checks skipped until the plan is approved');
    continue;
  }
  if (inApi) {
    checkSchema(slug);
    checkEndpoints(slug, plan);
    checkJobs(slug, plan);
  }
}

if (!only) {
  checkEnv();
  checkPages();
}

process.exit(report.print({ quietWhenOk: quiet }) ? 0 : 1);

// ─────────────────────────────────────────────────────────────────────────────

function planStatus(plan) {
  return /\*\*Status\*\*\s*\|\s*([A-Za-z ]+?)\s*(\||$)/m.exec(plan.md)?.[1]?.trim();
}

function checkPlaceholders(slug, plan) {
  const status = planStatus(plan);
  if (!status || !config.docs.finalStatuses.includes(status)) return;
  const found = placeholders(plan.md);
  if (found.length) {
    report.error(plan.file, `Status is "${status}" but it still has placeholders: ${[...new Set(found)].slice(0, 5).join(' ')}`, 'fill them in or write "None."');
  }
}

function checkSchema(slug) {
  const tables = featureTables(slug);
  if (tables.size === 0) return;
  const file = join(P.docsImpl, slug, 'database-schema.md');
  if (!exists(file)) {
    report.error(rel(file), `missing (feature has tables: ${[...tables.keys()].join(', ')})`, 'copy 08-docs/database-schema.template.md and describe every table');
    return;
  }
  const md = stripNoise(read(file));
  const docTables = new Map();
  for (const m of md.matchAll(/^##+\s+Table:\s*`?([a-z0-9_]+)`?/gm)) {
    const cols = firstTableRows(section(md, m[0].replace(/^#+\s+/, ''))).map((r) => plain(r[0])).filter((c) => /^[a-z0-9_]+$/.test(c));
    docTables.set(m[1], new Set(cols));
  }
  for (const [table, cols] of tables) {
    const doc = docTables.get(table);
    if (!doc) {
      report.error(rel(file), `table "${table}" is not documented`, `add a "## Table: \`${table}\`" section`);
      continue;
    }
    for (const c of cols) if (!doc.has(c)) report.error(rel(file), `column "${table}.${c}" is not documented`);
    for (const c of doc) if (!cols.has(c)) report.error(rel(file), `documents "${table}.${c}", which isn't in the entity`, 'remove it, or add the column');
  }
  for (const table of docTables.keys()) {
    if (!tables.has(table)) report.error(rel(file), `documents table "${table}", which no entity in this feature defines`);
  }
}

function checkEndpoints(slug, plan) {
  const { endpoints, unresolved } = featureEndpoints(slug, constants);
  unresolved.forEach((u) => report.warn(`apps/api/src/features/${slug}`, `can't resolve route ${u}`, 'use a string literal or a <slug>.routes.ts constant'));
  const rows = asBuilt(slug, 'Endpoints');
  const documented = new Set(rows.map((r) => `${plain(r[0]).toUpperCase()} ${normalizePath(plain(r[1]))}`));
  const actual = new Set(endpoints.map((e) => `${e.method} ${normalizePath(e.path)}`));
  for (const e of endpoints) {
    if (!documented.has(`${e.method} ${normalizePath(e.path)}`)) {
      report.error(plan.file, `endpoint ${e.method} ${e.path} is missing from §7 Endpoints`, `declared in ${e.file}`);
    }
  }
  for (const r of rows) {
    if (plain(r[1]).includes('<')) continue; // template placeholder row
    const key = `${plain(r[0]).toUpperCase()} ${normalizePath(plain(r[1]))}`;
    if (/^(GET|POST|PUT|PATCH|DELETE) \//.test(key) && !actual.has(key)) {
      report.error(plan.file, `§7 Endpoints lists ${plain(r[0])} ${plain(r[1])}, which no controller declares`);
    }
  }
}

function checkJobs(slug, plan) {
  const { queues, jobs, unresolved } = featureJobs(slug);
  unresolved.forEach((u) => report.warn(`apps/api/src/features/${slug}/jobs`, `can't resolve ${u}`));
  const rows = asBuilt(slug, 'Jobs');
  const docQueues = new Set(rows.map((r) => plain(r[0])));
  const docJobs = new Set(rows.map((r) => plain(r[1])));
  for (const q of queues) if (!docQueues.has(q)) report.error(plan.file, `queue "${q}" (processor) is missing from §7 Jobs`);
  for (const j of jobs) if (!docJobs.has(j)) report.error(plan.file, `job "${j}" is missing from §7 Jobs`);
}

function checkEnv() {
  const readme = exists(join(ROOT, 'README.md')) ? read(join(ROOT, 'README.md')) : '';
  for (const app of ['api', 'web']) {
    const keys = envKeys(app);
    if (keys.length === 0) continue;
    const example = envExampleKeys(app);
    const envFile = `apps/${app}/src/env.ts`;
    if (!example) {
      report.error(`apps/${app}/.env.example`, 'missing', `list every key from ${envFile}`);
      continue;
    }
    for (const key of keys) {
      if (!example.has(key)) report.error(`apps/${app}/.env.example`, `${key} (from ${envFile}) is missing`, 'add it with a comment and a safe local default');
      const inDocs = new RegExp(`\`${key}\``).test(allPlansText) || new RegExp(`\`${key}\``).test(readme);
      if (!inDocs) report.error(envFile, `${key} isn't documented`, "add it to the owning feature's §7 Env vars, or README Configuration if it's infrastructure");
    }
  }
}

function checkPages() {
  const documented = new Set();
  for (const slug of plans.keys()) for (const r of asBuilt(slug, 'Pages')) documented.add(normalizePath(plain(r[0])));
  for (const page of pageRoutes(config.docs.pageRouteFolders)) {
    if (!documented.has(normalizePath(page.path))) {
      report.error(page.file, `page ${page.path} is missing from every feature's §7 Pages`, "add a row to the owning feature's feature-plan.md");
    }
  }
}
