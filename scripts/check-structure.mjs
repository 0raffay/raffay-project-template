#!/usr/bin/env node
// pnpm check:structure — folders, file names and feature slugs match docs/guidelines/*-structure.md.
// Exceptions go in scripts/check.config.mjs, never in this file.
import { basename, dirname, join } from 'node:path';
import {
  P, ROOT, Report, allFeatureSlugs, exists, isDir, isGitIgnored, isKebab, listDirs, listFiles,
  loadConfig, read, rel, walk,
} from './lib/repo.mjs';

const config = await loadConfig();
const report = new Report('check:structure');

const hasSuffix = (name, suffixes) => suffixes.some((s) => name.endsWith(s));
/** "lead-card.tsx" → "lead-card"; "leads.service.ts" → "leads"; "use-x.test.ts" → "use-x". */
const stem = (name) => name.replace(/\.(d\.)?[^.]+$/, '').split('.')[0];

// ── Root ─────────────────────────────────────────────────────────────────────
for (const dir of listDirs(ROOT)) {
  if (dir === '.git' || dir === 'node_modules' || config.rootFolders.includes(dir)) continue;
  if (isGitIgnored(join(ROOT, dir))) continue;
  report.error(dir, 'folder not allowed at the repo root', 'move it into an app/package, or add it to rootFolders in scripts/check.config.mjs with a reason');
}
for (const file of listFiles(ROOT)) {
  if (file.startsWith('.env')) report.error(file, '.env files belong in each app, not the root', 'move it to apps/<app>/');
}

// ── API ──────────────────────────────────────────────────────────────────────
if (isDir(P.apiSrc)) {
  const api = config.api;
  for (const entry of [...listDirs(P.apiSrc), ...listFiles(P.apiSrc)]) {
    if (!api.srcEntries.includes(entry)) {
      report.error(rel(join(P.apiSrc, entry)), 'not part of the api layout', `allowed in src/: ${api.srcEntries.join(', ')}`);
    }
  }

  for (const file of walk(P.apiSrc)) {
    const name = basename(file);
    const r = rel(file);
    if (['main.ts', 'setup.ts', 'app.module.ts', 'env.ts'].includes(name) && file === join(P.apiSrc, name)) continue;
    if (name.endsWith('.tsx')) {
      if (!r.includes('/providers/mail/templates/')) report.error(r, '.tsx files are only allowed in providers/mail/templates/');
      else if (!isKebab(stem(name))) report.error(r, 'file names are kebab-case');
      continue;
    }
    if (!name.endsWith('.ts')) continue;
    if (!isKebab(stem(name))) report.error(r, 'file names are kebab-case (+ role suffix)', 'e.g. booking-slots.service.ts');

    const inFeatures = r.startsWith('apps/api/src/features/');
    const inConfig = r.startsWith('apps/api/src/config/');
    if (inConfig && !name.endsWith('.config.ts')) report.error(r, 'config/ only holds *.config.ts namespaces');
    if (inFeatures && !hasSuffix(name, api.suffixes)) {
      report.error(r, 'unknown file suffix in a feature', `allowed: ${api.suffixes.join(' ')}`);
    }
  }

  for (const slug of listDirs(P.apiFeatures)) {
    const dir = join(P.apiFeatures, slug);
    if (!isKebab(slug)) report.error(rel(dir), 'feature slugs are kebab-case');
    const files = listFiles(dir);
    if (!files.includes(`${slug}.module.ts`)) report.error(rel(dir), `missing ${slug}.module.ts`, `run pnpm new:feature ${slug} --api, or add the module`);
    const services = files.filter((f) => f.endsWith('.service.ts'));
    if (services.length > 1) report.error(rel(dir), `one service per feature (found ${services.join(', ')})`, 'split the feature into two slugs');
    for (const f of files) {
      if (!f.startsWith(`${slug}.`) && !f.endsWith('.gateway.ts')) {
        report.error(rel(join(dir, f)), `top-level feature files are named ${slug}.<role>.ts`);
      }
    }
    for (const sub of listDirs(dir)) {
      if (!api.featureFolders.includes(sub)) {
        report.error(rel(join(dir, sub)), 'folder not allowed in an api feature', `allowed: ${api.featureFolders.join(', ')}`);
        continue;
      }
      for (const f of walk(join(dir, sub))) {
        if (!hasSuffix(basename(f), api.featureFolderSuffixes[sub])) {
          report.error(rel(f), `${sub}/ only holds ${api.featureFolderSuffixes[sub].join(' ')}`);
        }
      }
    }
  }
}

// ── Web ──────────────────────────────────────────────────────────────────────
if (isDir(P.webSrc)) {
  const web = config.web;
  for (const entry of [...listDirs(P.webSrc), ...listFiles(P.webSrc)]) {
    if (!web.srcEntries.includes(entry)) {
      report.error(rel(join(P.webSrc, entry)), 'not part of the web layout', `allowed in src/: ${web.srcEntries.join(', ')}`);
    }
  }

  for (const file of walk(P.webSrc)) {
    const r = rel(file);
    const name = basename(file);
    if (r.startsWith('apps/web/src/routes/') || name === 'routeTree.gen.ts' || name === 'vite-env.d.ts') continue;
    if (r.startsWith('apps/web/src/assets/') || r.startsWith('apps/web/src/styles/')) continue;
    if (!/\.(ts|tsx)$/.test(name)) continue;
    if (!isKebab(stem(name))) report.error(r, 'file names are kebab-case', 'e.g. lead-card.tsx, use-theme.ts');
    if (r.includes('/hooks/') && !name.startsWith('use-') && !/\.test\.tsx?$/.test(name)) {
      report.error(r, 'files in hooks/ are named use-<name>.ts(x)');
    }
  }

  // components/ui holds only what `shadcn add` creates (libraries/shadcn-ui.md §2).
  const uiDir = join(P.webSrc, 'components', 'ui');
  for (const file of walk(uiDir)) {
    const name = basename(file);
    const r = rel(file);
    if (/\.test\.tsx?$/.test(name)) continue;
    if (file !== join(uiDir, name)) {
      report.error(r, 'components/ui/ has no subfolders', 'shadcn add writes flat files; compositions go in components/shared/');
      continue;
    }
    if (!/\.tsx?$/.test(name) || !config.shadcnComponents.includes(stem(name))) {
      report.error(r, 'not a shadcn component: components/ui/ only holds files created by `pnpm dlx shadcn@latest add <name>`',
        'own components go in components/shared/ or the feature; a new shadcn component → add it with the CLI and list it in shadcnComponents in scripts/check.config.mjs');
    }
  }

  for (const slug of listDirs(P.webFeatures)) {
    const dir = join(P.webFeatures, slug);
    if (!isKebab(slug)) report.error(rel(dir), 'feature slugs are kebab-case');
    for (const f of listFiles(dir)) report.error(rel(join(dir, f)), 'no loose files in a web feature', `use ${web.featureFolders.join('/, ')}/`);
    for (const sub of listDirs(dir)) {
      if (!web.featureFolders.includes(sub)) {
        report.error(rel(join(dir, sub)), 'folder not allowed in a web feature', `allowed: ${web.featureFolders.join(', ')}`);
        continue;
      }
      for (const f of walk(join(dir, sub))) {
        const n = basename(f);
        const r = rel(f);
        if (sub === 'api' && !(n.startsWith(`${slug}.`) && hasSuffix(n, web.apiSuffixes))) {
          report.error(r, `api/ holds ${slug}.{service,keys,api,types,handlers}.ts only`);
        }
        if (sub === 'pages' && !/\.page\.tsx$|\.test\.tsx$/.test(n)) report.error(r, 'pages/ holds <name>.page.tsx files');
        if (sub === 'context' && !/\.context\.tsx$|\.test\.tsx$/.test(n)) report.error(r, 'context/ holds <name>.context.tsx files');
      }
    }
  }
}

// ── Contracts ────────────────────────────────────────────────────────────────
for (const folder of listDirs(P.contracts)) {
  if (config.contractsNonFeatureFolders.includes(folder)) continue;
  for (const f of walk(join(P.contracts, folder))) {
    const n = basename(f);
    if (folder === 'auth' && n === 'permissions.ts') continue;
    if (!(n.startsWith(`${folder}.`) && hasSuffix(n, config.contracts.suffixes))) {
      report.error(rel(f), `contracts/${folder}/ holds ${folder}.{schemas,enums,routes,events}.ts`);
    }
  }
}

// ── Soft limits (warnings only): code-principles.md §4 "How to split" ─────────
const soft = config.softLimits;
/** Non-blank lines that aren't only a comment (close to ESLint's skipBlankLines + skipComments). */
const codeLines = (file) =>
  read(file).split('\n').filter((l) => {
    const t = l.trim();
    return t && !t.startsWith('//') && !t.startsWith('/*') && !t.startsWith('*');
  }).length;

for (const [app, src, features] of [['api', P.apiSrc, P.apiFeatures], ['web', P.webSrc, P.webFeatures]]) {
  const max = soft.fileLines[app];
  for (const file of walk(src)) {
    const r = rel(file);
    const name = basename(file);
    if (!/\.(ts|tsx)$/.test(name) || name === 'routeTree.gen.ts') continue;
    if (r.startsWith('apps/web/src/components/ui/')) continue; // shadcn output, CLI-owned
    const inFeature = r.startsWith(`${rel(features)}/`);
    const bare = name.replace(/\.tsx?$/, '');
    if (soft.vagueNames.test(bare) || (app === 'web' && inFeature && /(^|[-.])utils$/.test(bare))) {
      report.warn(r, 'name says where the code was cut from, not what it does', 'move each function next to what it serves, or name the module for its one job (code-principles.md §4)');
    }
    if (hasSuffix(name, soft.declarative) || soft.declarativeFolders.some((f) => r.includes(f))) continue;
    const lines = codeLines(file);
    if (lines > max) {
      report.warn(r, `${lines} lines (working size ${max}; lint ceiling is higher)`, 'look again: remove → reuse → extract inside the file → only then a new well-named file. A big service = split the feature');
    }
  }
  for (const slug of listDirs(features)) {
    const dirs = [join(features, slug), ...walk(join(features, slug)).map(dirname)];
    for (const dir of new Set(dirs)) {
      const count = listFiles(dir).filter((f) => /\.(ts|tsx)$/.test(f) && !/\.(test|spec)\.tsx?$/.test(f)).length;
      if (count > soft.folderFiles) {
        report.warn(rel(dir), `${count} files (more than ${soft.folderFiles}): the feature may be doing too much`, 'propose splitting it into two features rather than adding files');
      }
    }
  }
}

// ── One slug, four places ────────────────────────────────────────────────────
for (const slug of allFeatureSlugs(config)) {
  const inApp = exists(join(P.apiFeatures, slug)) || exists(join(P.webFeatures, slug));
  if (!inApp) continue; // a contracts/docs-only folder is fine (e.g. planned, not built yet)
  if (!config.featuresWithoutContracts.includes(slug) && !exists(join(P.contracts, slug))) {
    report.error(`packages/contracts/src/${slug}`, `feature "${slug}" has no contracts folder`, 'pnpm new:feature creates it; or list the slug in featuresWithoutContracts');
  }
  if (!config.featuresWithoutDocs.includes(slug) && !exists(join(P.docsImpl, slug))) {
    report.error(`docs/implementation/${slug}`, `feature "${slug}" has no docs folder`, 'pnpm new:feature creates it');
  }
}

process.exit(report.print() ? 0 : 1);
