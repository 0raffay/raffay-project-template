#!/usr/bin/env node
// pnpm new:feature <slug> [--api] [--web] [--entity <name>] [--no-contracts] [--dry-run]
// Creates the feature in contracts, api, web and docs from scripts/templates/. Default: both apps.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { P, ROOT, exists, isKebab, read, rel, toPosix, walk } from './lib/repo.mjs';

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--entity');
const flag = (f) => args.includes(f);
const dryRun = flag('--dry-run');
const wantApi = flag('--api') || !flag('--web');
const wantWeb = flag('--web') || !flag('--api');
const wantContracts = !flag('--no-contracts');

function fail(msg) {
  console.error(`✖ ${msg}`);
  process.exit(1);
}

if (!slug) fail('usage: pnpm new:feature <slug> [--api] [--web] [--entity <name>] [--no-contracts] [--dry-run]');
if (!isKebab(slug)) fail(`"${slug}" is not kebab-case (e.g. leads, booking-slots)`);

/** Naive English singular for the entity name; override with --entity. */
function singular(word) {
  if (/ies$/.test(word)) return word.replace(/ies$/, 'y');
  if (/(ss|us|is)$/.test(word)) return word;
  if (/(ches|shes|xes|ses|zes)$/.test(word)) return word.replace(/es$/, '');
  return word.replace(/s$/, '');
}
const entityKebab = args.includes('--entity') ? args[args.indexOf('--entity') + 1] : slug.replace(/[^-]+$/, (w) => singular(w));
if (!isKebab(entityKebab)) fail(`entity "${entityKebab}" is not kebab-case`);

const pascal = (s) => s.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('');
const camel = (s) => pascal(s).replace(/^./, (c) => c.toLowerCase());
const project = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).name?.replace(/^@/, '').split('/')[0];
if (!project) fail('root package.json needs a "name" (the project slug)');

const tokens = {
  __project__: project,
  '__entity-kebab__': entityKebab,
  __entityCamel__: camel(entityKebab),
  __Entity__: pascal(entityKebab),
  __slugCamel__: camel(slug),
  __Slug__: pascal(slug),
  __SLUG__: slug.replace(/-/g, '_').toUpperCase(),
  __slug__: slug,
};
const fill = (text) => Object.entries(tokens).reduce((t, [k, v]) => t.split(k).join(v), text);

const TEMPLATES = join(ROOT, 'scripts/templates');
const planned = []; // [targetPath, content]

function fromTemplates(sub, targetDir) {
  const dir = join(TEMPLATES, 'feature', sub);
  for (const file of walk(dir).filter((f) => f.endsWith('.tpl'))) {
    const target = join(targetDir, fill(toPosix(relative(dir, file))).replace(/\.tpl$/, ''));
    planned.push([target, fill(read(file))]);
  }
}

function docTemplate(name, target, title) {
  const file = join(TEMPLATES, 'docs', `${name}.template.md`);
  if (!exists(file)) fail(`${rel(file)} is missing: copy it from the guideline library's 08-docs/`);
  const body = read(file)
    .replace(/^---\n[\s\S]*?\n---\n+/, '') // library front matter
    .replaceAll('<feature-slug>', slug)
    .replace('<Feature name>', title);
  planned.push([target, body]);
}

const existing = [
  wantContracts && join(P.contracts, slug),
  wantApi && join(P.apiFeatures, slug),
  wantWeb && join(P.webFeatures, slug),
].filter(Boolean).filter(exists);
if (existing.length) fail(`already exists: ${existing.map(rel).join(', ')}`);

if (wantContracts) fromTemplates('contracts', join(P.contracts, slug));
if (wantApi) fromTemplates('api', join(P.apiFeatures, slug));
if (wantWeb) fromTemplates('web', join(P.webFeatures, slug));
const title = slug.split('-').map((w, i) => (i === 0 ? w[0].toUpperCase() + w.slice(1) : w)).join(' ');
if (!exists(join(P.docsImpl, slug, 'feature-plan.md'))) {
  docTemplate('feature-plan', join(P.docsImpl, slug, 'feature-plan.md'), title);
  docTemplate('database-schema', join(P.docsImpl, slug, 'database-schema.md'), title);
}

// Registration edits (marker comments keep this reliable; if a marker is missing we print the line instead).
const edits = [];
if (wantContracts) {
  edits.push({
    file: join(P.contracts, 'index.ts'),
    marker: null,
    line: `export * from './${slug}/${slug}.schemas';\nexport * from './${slug}/${slug}.routes';`,
  });
}
if (wantApi) {
  edits.push({ file: join(P.apiSrc, 'app.module.ts'), marker: '// new-feature:imports', line: `import { ${pascal(slug)}Module } from './features/${slug}/${slug}.module';` });
  edits.push({ file: join(P.apiSrc, 'app.module.ts'), marker: '// new-feature:modules', line: `${pascal(slug)}Module,` });
}

for (const [target, content] of planned) {
  console.log(`${dryRun ? '[dry-run] ' : ''}create ${rel(target)}`);
  if (!dryRun) {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
}

const manual = [];
for (const e of edits) {
  if (!exists(e.file)) {
    manual.push(`${rel(e.file)}: ${e.line}`);
    continue;
  }
  const src = read(e.file);
  if (src.includes(e.line)) continue;
  let next;
  if (e.marker === null) next = `${src.trimEnd()}\n${e.line}\n`;
  else if (src.includes(e.marker)) {
    const indent = /^([ \t]*)/.exec(src.split('\n').find((l) => l.includes(e.marker)))[1];
    next = src.replace(e.marker, `${e.line}\n${indent}${e.marker}`);
  } else {
    manual.push(`${rel(e.file)} (no "${e.marker}" marker): ${e.line}`);
    continue;
  }
  console.log(`${dryRun ? '[dry-run] ' : ''}update ${rel(e.file)}`);
  if (!dryRun) writeFileSync(e.file, next);
}

console.log(`\n✔ Feature "${slug}" scaffolded (entity: ${pascal(entityKebab)}).`);
if (manual.length) console.log(`\nAdd by hand:\n${manual.map((m) => `  • ${m}`).join('\n')}`);
console.log(`\nNext:
  1. Write docs/implementation/${slug}/feature-plan.md §1–6 and database-schema.md.
  2. STOP for plan approval (docs/guidelines/agent-workflow.md §3.2).
  3. Build step by step; add permissions '${slug}:<action>' to contracts auth/permissions.ts.`);
