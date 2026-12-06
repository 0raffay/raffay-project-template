#!/usr/bin/env node
// Library maintenance: checks every normalized design reference in 05-design/references/*.md
// (core tokens present in both themes, valid hex, light/dark keys match, AA contrast).
// Run from the library root: pnpm check:references
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkColors } from '../scripts/lib/color.mjs';
import { readDesignTokens } from '../scripts/lib/design.mjs';

const dir = fileURLToPath(new URL('../05-design/references/', import.meta.url));
let failed = 0;

for (const file of readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md').sort()) {
  let problems;
  try {
    problems = checkColors(readDesignTokens(join(dir, file)).colors);
  } catch (e) {
    problems = [e.message];
  }
  if (problems.length) {
    failed++;
    console.error(`✖ ${file}\n${problems.map((p) => `    ${p}`).join('\n')}`);
  } else {
    console.log(`✔ ${file}`);
  }
}

if (failed) {
  console.error(`\n${failed} reference(s) need fixes. Adjust the normalized file (never the raw sources/).`);
  process.exit(1);
}
