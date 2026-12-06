#!/usr/bin/env node
// pnpm design:tokens — DESIGN.md tokens → apps/web/src/styles/theme.css + apps/web/src/lib/design-tokens.gen.ts
// Fails on missing core tokens, invalid colors, light/dark mismatch or AA contrast failures.
// --check: don't write; fail if the generated files are out of date (used by lint-staged and CI).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ROOT, rel } from './lib/repo.mjs';
import { checkColors } from './lib/color.mjs';
import { readDesignTokens } from './lib/design.mjs';

const checkOnly = process.argv.includes('--check');
const DESIGN = join(ROOT, 'DESIGN.md');
const CSS_OUT = join(ROOT, 'apps/web/src/styles/theme.css');
const TS_OUT = join(ROOT, 'apps/web/src/lib/design-tokens.gen.ts');

const fail = (lines) => {
  console.error(`✖ design:tokens\n${[].concat(lines).map((l) => `  • ${l}`).join('\n')}`);
  console.error('\nFix DESIGN.md (tokens are the source of truth), then run pnpm design:tokens.');
  process.exit(1);
};

if (!existsSync(DESIGN)) fail('DESIGN.md not found at the repo root');
let tokens;
try {
  tokens = readDesignTokens(DESIGN);
} catch (e) {
  fail(e.message);
}

const problems = checkColors(tokens.colors);
const required = ['typography.scale', 'typography.fonts', 'radius.base', 'shadows.light', 'shadows.dark', 'motion.duration', 'motion.easing', 'breakpoints.md'];
for (const path of required) {
  if (path.split('.').reduce((o, k) => o?.[k], tokens) === undefined) problems.push(`${path} is missing`);
}
if (problems.length) fail(problems);

// ── theme.css ────────────────────────────────────────────────────────────────
const px = (v) => (typeof v === 'number' ? `${v}px` : String(v));
const vars = (obj, prefix = '') => Object.entries(obj).map(([k, v]) => `  --${prefix}${k}: ${v};`).join('\n');
const mdRem = `${parseFloat(px(tokens.breakpoints.md)) / 16}rem`;

function typeUtility(name, t) {
  const family = tokens.typography.fonts[t.font] ? `var(--font-${t.font === 'heading' ? 'heading' : t.font})` : 'inherit';
  const lines = [
    `@utility type-${name} {`,
    `  font-family: ${family};`,
    `  font-size: ${px(t.mobile ?? t.size)};`,
    `  font-weight: ${t.weight};`,
    `  line-height: ${t['line-height']};`,
    `  letter-spacing: ${t.tracking === 0 ? '0' : t.tracking};`,
  ];
  if (name === 'numeric') lines.push('  font-variant-numeric: tabular-nums;');
  if (t.mobile !== undefined && px(t.mobile) !== px(t.size)) lines.push(`  @media (width >= ${mdRem}) { font-size: ${px(t.size)}; }`);
  lines.push('}');
  return lines.join('\n');
}

const css = `/* theme.css: GENERATED from DESIGN.md by scripts/design-tokens.mjs. Do not edit by hand. */

:root {
${vars(tokens.colors.light)}
  --radius: ${px(tokens.radius.base)};
${vars(tokens.shadows.light, 'shadow-')}
}

.dark {
${vars(tokens.colors.dark)}
${vars(tokens.shadows.dark, 'shadow-')}
}

${Object.entries(tokens.typography.scale).map(([n, t]) => typeUtility(n, t)).join('\n\n')}
`;

// ── design-tokens.gen.ts (motion, breakpoints, z-index for TS code) ─────────
const seconds = (v) => parseFloat(String(v)) / (String(v).endsWith('ms') ? 1000 : 1);
const bezier = (v) => {
  const m = /cubic-bezier\(([^)]+)\)/.exec(String(v));
  return m ? `[${m[1].split(',').map((n) => Number(n.trim())).join(', ')}]` : null;
};
const easing = Object.entries(tokens.motion.easing).filter(([, v]) => bezier(v));
const spring = tokens.motion.easing.spring;

const ts = `// GENERATED from DESIGN.md by scripts/design-tokens.mjs. Do not edit by hand.
// Use through src/lib/motion.ts (presets) rather than importing this file in features.

export const duration = {
${Object.entries(tokens.motion.duration).map(([k, v]) => `  ${JSON.stringify(k)}: ${seconds(v)},`).join('\n')}
} as const;

export const ease = {
${easing.map(([k, v]) => `  ${JSON.stringify(k)}: ${bezier(v)} as [number, number, number, number],`).join('\n')}
} as const;

export const spring = ${spring ? `{ type: 'spring', stiffness: ${spring.stiffness}, damping: ${spring.damping} }` : 'undefined'} as const;

export const breakpoints = {
${Object.entries(tokens.breakpoints).map(([k, v]) => `  ${JSON.stringify(k)}: ${parseFloat(px(v))},`).join('\n')}
} as const;

export const zIndex = {
${Object.entries(tokens['z-index'] ?? {}).map(([k, v]) => `  ${JSON.stringify(k)}: ${v},`).join('\n')}
} as const;
`;

// ── write or check ───────────────────────────────────────────────────────────
const outputs = [[CSS_OUT, css], [TS_OUT, ts]];
if (checkOnly) {
  const stale = outputs.filter(([f, c]) => !existsSync(f) || readFileSync(f, 'utf8').replace(/\r\n/g, '\n') !== c);
  if (stale.length) fail(stale.map(([f]) => `${rel(f)} is out of date with DESIGN.md (run pnpm design:tokens)`));
  console.log('✔ design:tokens: generated files are up to date');
} else {
  for (const [f, c] of outputs) {
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, c);
    console.log(`✔ wrote ${rel(f)}`);
  }
}
