// Reads facts out of the code (tables, columns, routes, jobs, env keys, pages) with simple, predictable
// parsing of our own conventions. Anything it can't resolve is returned as "unresolved" so the caller can
// warn instead of failing on something it doesn't understand.
import { basename, join } from 'node:path';
import { P, exists, listFiles, read, rel, toSnake, walk } from './repo.mjs';

// ── Database ─────────────────────────────────────────────────────────────────

const BASE_COLUMNS = { BaseEntity: ['id', 'created_at', 'updated_at'], TenantEntity: ['id', 'created_at', 'updated_at', 'organization_id'] };
const COLUMN_DECORATORS = /@(Column|PrimaryColumn|PrimaryGeneratedColumn|CreateDateColumn|UpdateDateColumn|DeleteDateColumn|VersionColumn)\s*\(([^)]*)\)/;
const DRIZZLE_HELPERS = { id: ['id'], organizationId: ['organization_id'], timestamps: ['created_at', 'updated_at'] };

/** Tables and columns defined by a feature's entities (TypeORM *.entity.ts or Drizzle *.schema.ts). */
export function featureTables(slug) {
  const dir = join(P.apiFeatures, slug, 'entities');
  const tables = new Map();
  for (const file of listFiles(dir)) {
    const src = read(join(dir, file));
    if (file.endsWith('.entity.ts')) parseTypeorm(src, tables);
    else if (file.endsWith('.schema.ts')) parseDrizzle(src, tables);
  }
  return tables;
}

function parseTypeorm(src, tables) {
  const entity = /@Entity\(\s*['"]([a-z0-9_]+)['"]/.exec(src);
  if (!entity) return;
  const columns = new Set();
  const ext = /class\s+\w+\s+extends\s+(\w+)/.exec(src);
  for (const c of BASE_COLUMNS[ext?.[1]] ?? []) columns.add(c);
  const lines = src.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const deco = COLUMN_DECORATORS.exec(lines[i]);
    if (!deco) continue;
    const explicit = /name:\s*['"]([a-z0-9_]+)['"]/.exec(deco[2]);
    // property name is on the same line after the decorator(s) or on the next non-decorator line
    const rest = lines[i].slice(deco.index + deco[0].length) + ' ' + (lines[i + 1] ?? '');
    const prop = /(?:^|\s)(\w+)\s*[!?]?\s*:/.exec(rest.replace(/@\w+\([^)]*\)/g, ''));
    if (explicit) columns.add(explicit[1]);
    else if (prop) columns.add(toSnake(prop[1]));
  }
  tables.set(entity[1], columns);
}

function parseDrizzle(src, tables) {
  for (const m of src.matchAll(/pgTable\(\s*['"]([a-z0-9_]+)['"]\s*,\s*\{([\s\S]*?)\n\}\s*[,)]/g)) {
    const columns = new Set();
    for (const line of m[2].split('\n')) {
      const spread = /^\s*\.\.\.(\w+)\(/.exec(line);
      if (spread) DRIZZLE_HELPERS[spread[1]]?.forEach((c) => columns.add(c));
      const key = /^\s{2}(\w+)\s*:\s*(\w+)\(\s*(['"]([a-z0-9_]+)['"])?/.exec(line);
      if (!key) continue;
      if (DRIZZLE_HELPERS[key[2]] && !key[4]) DRIZZLE_HELPERS[key[2]].forEach((c) => columns.add(c));
      else columns.add(key[4] ?? toSnake(key[1]));
    }
    tables.set(m[1], columns);
  }
}

// ── Endpoints ────────────────────────────────────────────────────────────────

/** Map of "X_ROUTES.key" → path segment, read from every contracts <slug>.routes.ts. */
export function routeConstants() {
  const map = new Map();
  for (const file of walk(P.contracts).filter((f) => f.endsWith('.routes.ts'))) {
    const src = read(file);
    for (const block of src.matchAll(/export const (\w+)\s*=\s*\{([\s\S]*?)\}\s*as const/g)) {
      for (const kv of block[2].matchAll(/(\w+)\s*:\s*['"]([^'"]*)['"]/g)) map.set(`${block[1]}.${kv[1]}`, kv[2]);
    }
  }
  return map;
}

function resolveArg(arg, constants) {
  const a = (arg ?? '').trim();
  if (a === '') return { value: '' };
  const lit = /^['"`]([^'"`]*)['"`]$/.exec(a);
  if (lit) return { value: lit[1] };
  if (constants.has(a)) return { value: constants.get(a) };
  return { unresolved: a };
}

const joinPath = (...parts) => '/' + parts.map((p) => p.replace(/^\/|\/$/g, '')).filter(Boolean).join('/');

/** Endpoints declared by a feature's controllers: [{ method, path, file }] (+ unresolved list). */
export function featureEndpoints(slug, constants = routeConstants()) {
  const dir = join(P.apiFeatures, slug);
  const endpoints = [];
  const unresolved = [];
  for (const file of listFiles(dir).filter((f) => f.endsWith('.controller.ts'))) {
    const src = read(join(dir, file));
    const ctrl = /@Controller\(\s*([^)]*?)\s*\)/.exec(src);
    let base = '';
    let version = '1';
    if (ctrl) {
      const arg = ctrl[1];
      if (arg.startsWith('{')) {
        const path = /path:\s*([^,}]+)/.exec(arg)?.[1];
        const r = resolveArg(path, constants);
        if (r.unresolved) unresolved.push(`${file}: @Controller path ${r.unresolved}`);
        base = r.value ?? '';
        if (/VERSION_NEUTRAL/.test(arg)) version = null;
        const v = /version:\s*['"](\d+)['"]/.exec(arg);
        if (v) version = v[1];
      } else {
        const r = resolveArg(arg, constants);
        if (r.unresolved) unresolved.push(`${file}: @Controller(${r.unresolved})`);
        base = r.value ?? '';
      }
    }
    for (const m of src.matchAll(/@(Get|Post|Put|Patch|Delete)\(\s*([^)]*?)\s*\)/g)) {
      const r = resolveArg(m[2], constants);
      if (r.unresolved) {
        unresolved.push(`${file}: @${m[1]}(${r.unresolved})`);
        continue;
      }
      const prefix = version ? `/api/v${version}` : '/api';
      endpoints.push({ method: m[1].toUpperCase(), path: joinPath(prefix, base, r.value), file: rel(join(dir, file)) });
    }
  }
  return { endpoints, unresolved };
}

/** "/api/v1/leads/{leadId}" and "/api/v1/leads/:id" both → "/api/v1/leads/:" */
export const normalizePath = (p) =>
  p.replace(/`/g, '').trim().replace(/\/+$/, '').replace(/\{[^}]+\}|:[A-Za-z_]\w*|\$[A-Za-z_]\w*/g, ':') || '/';

// ── Jobs ─────────────────────────────────────────────────────────────────────

function queueNames() {
  const file = join(P.apiSrc, 'infrastructure/queue/queue-names.ts');
  const map = new Map();
  if (!exists(file)) return map;
  for (const kv of read(file).matchAll(/(\w+)\s*:\s*['"]([^'"]+)['"]/g)) map.set(`QUEUES.${kv[1]}`, kv[2]);
  return map;
}

/** Queues consumed and job names declared by a feature. */
export function featureJobs(slug) {
  const dir = join(P.apiFeatures, slug, 'jobs');
  const queues = queueNames();
  const result = { queues: [], jobs: [], unresolved: [] };
  for (const file of listFiles(dir)) {
    const src = read(join(dir, file));
    if (file.endsWith('.processor.ts')) {
      for (const m of src.matchAll(/@Processor\(\s*([^,)]+)/g)) {
        const arg = m[1].trim();
        const lit = /^['"]([^'"]+)['"]$/.exec(arg)?.[1];
        const name = lit ?? queues.get(arg);
        if (name) result.queues.push(name);
        else result.unresolved.push(`${file}: @Processor(${arg})`);
      }
    }
    if (file.endsWith('.jobs.ts')) {
      for (const m of src.matchAll(/['"]([a-z0-9-]+\.[a-z0-9-]+)['"]/g)) result.jobs.push(m[1]);
    }
  }
  return result;
}

// ── Env ──────────────────────────────────────────────────────────────────────

/** Keys of the env schema object in apps/<app>/src/env.ts. */
export function envKeys(app) {
  const file = join(app === 'api' ? P.apiSrc : P.webSrc, 'env.ts');
  if (!exists(file)) return [];
  const keys = new Set();
  for (const m of read(file).matchAll(/^\s+([A-Z][A-Z0-9_]+)\s*:/gm)) keys.add(m[1]);
  return [...keys];
}

/** Keys set in apps/<app>/.env.example (commented-out keys count: they're documented). */
export function envExampleKeys(app) {
  const file = join(app === 'api' ? P.api : P.web, '.env.example');
  if (!exists(file)) return null;
  return new Set([...read(file).matchAll(/^#?\s*([A-Z][A-Z0-9_]+)=/gm)].map((m) => m[1]));
}

// ── Pages ────────────────────────────────────────────────────────────────────

/** URL paths of route files under the given pathless layout folders (e.g. _app, _public). */
export function pageRoutes(folders) {
  const pages = [];
  for (const folder of folders) {
    const dir = join(P.webRoutes, folder);
    for (const file of walk(dir)) {
      const name = basename(file);
      if (!/\.tsx$/.test(name) || name.startsWith('-') || /\.test\.tsx$/.test(name)) continue;
      if (exists(file.replace(/\.tsx$/, ''))) continue; // layout route (has a folder of children): not a page
      const relPath = rel(file).slice(rel(dir).length + 1).replace(/\.tsx$/, '');
      const segments = relPath
        .split(/[/.]/)
        .filter((s) => s !== 'index' && s !== 'route' && !s.startsWith('_') && !s.startsWith('('));
      pages.push({ path: '/' + segments.join('/'), file: rel(file) });
    }
  }
  return pages;
}
