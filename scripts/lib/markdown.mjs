// Tiny markdown helpers for reading our own docs (tables under known headings).

/** Removes HTML comments and fenced code blocks (they hold examples, not facts). */
export function stripNoise(md) {
  return md.replace(/<!--[\s\S]*?-->/g, '').replace(/```[\s\S]*?```/g, '');
}

/** Returns the text under a heading (any level) until the next heading of the same or higher level. */
export function section(md, heading) {
  const lines = md.split('\n');
  const start = lines.findIndex((l) => {
    const m = /^(#{1,6})\s+(.*)$/.exec(l);
    return m && m[2].trim().toLowerCase().startsWith(heading.toLowerCase());
  });
  if (start === -1) return null;
  const level = /^(#+)/.exec(lines[start])[1].length;
  const out = [];
  for (const l of lines.slice(start + 1)) {
    const m = /^(#{1,6})\s/.exec(l);
    if (m && m[1].length <= level) break;
    out.push(l);
  }
  return out.join('\n');
}

/** Parses every markdown table in text into rows of plain cell strings (header and separator dropped). */
export function tableRows(text) {
  if (!text) return [];
  const rows = [];
  let inTable = false;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line.startsWith('|')) {
      inTable = false;
      continue;
    }
    const cells = line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (!inTable) {
      inTable = true; // header row
      continue;
    }
    if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue; // separator
    rows.push(cells);
  }
  return rows;
}

/** Rows of only the first table in text. */
export function firstTableRows(text) {
  if (!text) return [];
  const lines = text.split('\n');
  const start = lines.findIndex((l) => l.trim().startsWith('|'));
  if (start === -1) return [];
  const end = lines.findIndex((l, i) => i > start && !l.trim().startsWith('|'));
  return tableRows(lines.slice(start, end === -1 ? undefined : end).join('\n'));
}

/** Strips backticks and markdown emphasis from a cell. */
export const plain = (cell) => (cell ?? '').replace(/`/g, '').replace(/\*\*/g, '').trim();

/** Finds `<placeholder>` text outside comments and code fences. */
export function placeholders(md) {
  const text = stripNoise(md);
  const re = /<(?!\/?(?:br|b|i|em|strong|code|sup|sub|kbd|details|summary|img|a)\b)[^<>\n]{1,80}>/gi;
  return [...text.matchAll(re)].map((m) => m[0]);
}
