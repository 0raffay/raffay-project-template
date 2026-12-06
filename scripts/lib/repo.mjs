// Shared helpers for the repo scripts. Plain Node (>= 20), no dependencies.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { execFileSync } from 'node:child_process';

/** Walks up from cwd to the folder that holds pnpm-workspace.yaml. */
export function findRoot(start = process.cwd()) {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, 'pnpm-workspace.yaml'))) return dir;
    const parent = dirname(dir);
    if (parent === dir) throw new Error('Run this inside the monorepo (no pnpm-workspace.yaml found).');
    dir = parent;
  }
}

export const ROOT = findRoot();
export const P = {
  api: join(ROOT, 'apps/api'),
  apiSrc: join(ROOT, 'apps/api/src'),
  apiFeatures: join(ROOT, 'apps/api/src/features'),
  web: join(ROOT, 'apps/web'),
  webSrc: join(ROOT, 'apps/web/src'),
  webFeatures: join(ROOT, 'apps/web/src/features'),
  webRoutes: join(ROOT, 'apps/web/src/routes'),
  contracts: join(ROOT, 'packages/contracts/src'),
  docsImpl: join(ROOT, 'docs/implementation'),
};

export const toPosix = (p) => p.split(sep).join('/');
export const rel = (p) => toPosix(relative(ROOT, p));
export const exists = (p) => existsSync(p);
export const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
export const isDir = (p) => existsSync(p) && statSync(p).isDirectory();

export function listDirs(dir) {
  if (!isDir(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
}

export function listFiles(dir) {
  if (!isDir(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).filter((d) => d.isFile()).map((d) => d.name).sort();
}

/** Recursively lists files under dir (absolute paths), skipping node_modules/dist/.turbo. */
export function walk(dir, skip = ['node_modules', 'dist', '.turbo', 'coverage']) {
  if (!isDir(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (skip.includes(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, skip));
    else out.push(full);
  }
  return out.sort();
}

export const isKebab = (name) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name);
export const toSnake = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/([A-Z])([A-Z][a-z])/g, '$1_$2').toLowerCase();

export function git(args) {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  } catch {
    return '';
  }
}

export function isGitIgnored(path) {
  try {
    execFileSync('git', ['check-ignore', '-q', path], { cwd: ROOT, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/** Loads scripts/check.config.mjs (project-specific exceptions), merged over defaults. */
export async function loadConfig() {
  const { default: defaults } = await import('./defaults.mjs');
  const file = join(ROOT, 'scripts/check.config.mjs');
  if (!existsSync(file)) return defaults;
  const { default: custom } = await import(`file://${toPosix(file)}`);
  return { ...defaults, ...custom };
}

/** Collects problems and prints them in one readable list. */
export class Report {
  constructor(title) {
    this.title = title;
    this.errors = [];
    this.warnings = [];
  }
  error(file, message, fix) {
    this.errors.push({ file, message, fix });
  }
  warn(file, message, fix) {
    this.warnings.push({ file, message, fix });
  }
  print({ quietWhenOk = false } = {}) {
    const line = (p, icon) =>
      `${icon} ${p.file ? `${p.file}: ` : ''}${p.message}${p.fix ? `\n    → ${p.fix}` : ''}`;
    if (this.warnings.length) console.log(this.warnings.map((w) => line(w, '⚠')).join('\n'));
    if (this.errors.length) {
      console.error(`\n${this.title}: ${this.errors.length} problem(s)\n`);
      console.error(this.errors.map((e) => line(e, '✖')).join('\n'));
      console.error('\nFix the cause (code or docs). Never weaken the check.');
    } else if (!quietWhenOk) {
      console.log(`✔ ${this.title}: ok${this.warnings.length ? ` (${this.warnings.length} warning(s))` : ''}`);
    }
    return this.errors.length === 0;
  }
}

/** Every feature slug that exists anywhere (api, web, contracts, docs). */
export function allFeatureSlugs(config) {
  const set = new Set([
    ...listDirs(P.apiFeatures),
    ...listDirs(P.webFeatures),
    ...listDirs(P.contracts).filter((d) => !config.contractsNonFeatureFolders.includes(d)),
    ...listDirs(P.docsImpl).filter((d) => !d.startsWith('_')),
  ]);
  return [...set].sort();
}
