#!/usr/bin/env node
// Claude Code PostToolUse hook (Edit|Write|MultiEdit). Registered in .claude/settings.json.
// Reads the hook JSON from stdin, then, for the edited file:
//   • lints it (ESLint, that file only);
//   • DESIGN.md → regenerates theme.css + design-tokens.gen.ts;
//   • feature files → checks structure, and docs for that feature.
// Problems go to stderr with exit code 2, which Claude Code shows to the agent to fix right away.
// check:structure warnings about the edited file or its folder (size, crowded folder, vague name) go back
// as additionalContext with exit 0: the agent sees them, nothing is blocked.
// Exit 0 silently when everything is fine or the file isn't ours to check.
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, relative } from 'node:path';
import { ROOT, toPosix } from './lib/repo.mjs';

const input = await new Promise((resolve) => {
  let data = '';
  process.stdin.on('data', (c) => (data += c));
  process.stdin.on('end', () => resolve(data));
});

let file;
try {
  const payload = JSON.parse(input || '{}');
  file = payload.tool_input?.file_path ?? payload.tool_input?.path;
} catch {
  process.exit(0);
}
if (!file) process.exit(0);

const relPath = toPosix(relative(ROOT, file));
if (relPath.startsWith('..')) process.exit(0); // outside the repo

const node = (script, args = []) => spawnSync(process.execPath, [`scripts/${script}`, ...args], { cwd: ROOT, encoding: 'utf8' });
const messages = [];
const notes = [];

// 1. Lint the edited file.
if (/\.(ts|tsx|mjs|js)$/.test(relPath) && !relPath.endsWith('.gen.ts') && !relPath.includes('routeTree.gen')) {
  try {
    execFileSync('pnpm', ['exec', 'eslint', '--max-warnings=0', '--no-warn-ignored', relPath], {
      cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], shell: process.platform === 'win32',
    });
  } catch (e) {
    const out = [e.stdout, e.stderr].filter((s) => typeof s === 'string' && s.trim()).join('\n').trim();
    const eslintMissing = e.code === 'ENOENT' || /eslint.*not found|Cannot find module/i.test(out);
    if (!eslintMissing) messages.push(`ESLint (${relPath}):\n${out}`);
  }
}

// 2. DESIGN.md → regenerate tokens.
if (relPath === 'DESIGN.md') {
  const r = node('design-tokens.mjs');
  if (r.status !== 0) messages.push(`design:tokens failed:\n${(r.stderr || r.stdout).trim()}`);
}

// 3. Feature files → structure + docs for that feature.
const feature =
  /^apps\/(?:api|web)\/src\/features\/([^/]+)\//.exec(relPath)?.[1] ??
  /^packages\/contracts\/src\/([^/]+)\//.exec(relPath)?.[1] ??
  /^docs\/implementation\/([^/]+)\//.exec(relPath)?.[1];
const structural = /^(apps\/(api|web)\/src|packages\/contracts\/src)\//.test(relPath);

if (structural) {
  const r = node('check-structure.mjs');
  if (r.status !== 0) messages.push(r.stderr.trim() || r.stdout.trim());
  // Warnings are "⚠ <file>: message" + an optional "    → fix" line. Keep the ones about this file or its folder.
  const folder = dirname(relPath);
  for (const block of r.stdout.split(/\n(?=⚠ )/)) {
    const target = /^⚠ (.+?): /.exec(block)?.[1];
    if (target === relPath || target === folder) {
      notes.push(block.split('\n').filter((l) => /^(⚠ | {4}→)/.test(l)).join('\n'));
    }
  }
}
if (feature && feature !== 'common') {
  const r = node('check-docs.mjs', ['--feature', feature, '--quiet']);
  if (r.status !== 0) {
    messages.push(
      `${(r.stderr || r.stdout).trim()}\n(Docs may lag while you're mid-step; make them true before you commit or report done.)`,
    );
  }
}

if (messages.length) {
  process.stderr.write(`${[...messages, ...notes].join('\n\n')}\n`);
  process.exit(2);
}
if (notes.length) {
  const additionalContext = `Warnings (not blocking), see docs/guidelines/code-principles.md §4 "How to split":\n${notes.join('\n')}`;
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext } }));
}
