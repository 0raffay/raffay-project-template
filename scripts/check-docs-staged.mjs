#!/usr/bin/env node
// commit-msg hook: staged code changes must come with staged doc changes (docs-system.md §5).
// Usage (from .husky/commit-msg): node scripts/check-docs-staged.mjs "$1"
// Escape hatch, only when true: put [docs: none] in the commit message (pure refactor, tests only…).
import { readFileSync } from 'node:fs';
import { git } from './lib/repo.mjs';

const msgFile = process.argv[2];
const message = msgFile ? readFileSync(msgFile, 'utf8') : '';
if (/\[docs:\s*none\]/i.test(message)) process.exit(0);

const staged = git(['diff', '--cached', '--name-only', '--diff-filter=ACMRD']).split('\n').filter(Boolean);
const isTest = (f) => /\.(spec|e2e-spec|test)\.tsx?$/.test(f) || /\/(test|e2e)\//.test(f);
const has = (prefix) => staged.some((f) => f.startsWith(prefix));

const problems = [];
const featuresTouched = new Set();
for (const f of staged) {
  if (isTest(f)) continue;
  const feature = /^apps\/(?:api|web)\/src\/features\/([^/]+)\//.exec(f);
  if (feature) featuresTouched.add(feature[1]);
}
for (const slug of featuresTouched) {
  if (!has(`docs/implementation/${slug}/`)) {
    problems.push(`features/${slug}/ changed, but nothing in docs/implementation/${slug}/ is staged`);
  }
}
if (staged.some((f) => /^apps\/api\/(migrations|drizzle)\//.test(f)) && !staged.some((f) => f.endsWith('/database-schema.md'))) {
  problems.push('a migration changed, but no database-schema.md is staged');
}
for (const app of ['api', 'web']) {
  if (staged.includes(`apps/${app}/src/env.ts`) && !staged.includes(`apps/${app}/.env.example`)) {
    problems.push(`apps/${app}/src/env.ts changed, but apps/${app}/.env.example isn't staged`);
  }
}

if (problems.length) {
  console.error('\n✖ Docs must change with the code (docs/guidelines/docs-system.md §3):\n');
  console.error(problems.map((p) => `  • ${p}`).join('\n'));
  console.error('\nUpdate and stage the docs. If this change truly needs no doc update (pure refactor,');
  console.error('tests only), add "[docs: none]" to the commit message.\n');
  process.exit(1);
}
