// Reads the YAML token block at the top of a DESIGN.md (or a design reference) file.
// Needs the `yaml` package (root dev dependency).
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

export function readDesignTokens(file) {
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const m = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text);
  if (!m) throw new Error(`${file}: no YAML token block (--- … ---) at the top`);
  return parse(m[1]);
}
