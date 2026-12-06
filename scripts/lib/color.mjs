// WCAG 2.x contrast helpers. No dependencies.

export const isHex = (v) => typeof v === 'string' && /^#(?:[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v);

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** Contrast ratio of two opaque hex colors (alpha channel ignored). */
export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Core color tokens every theme must define (DESIGN.template.md). */
export const CORE_COLORS = [
  'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground',
  'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'accent', 'accent-foreground',
  'muted', 'muted-foreground', 'destructive', 'destructive-foreground', 'success', 'success-foreground',
  'warning', 'warning-foreground', 'info', 'info-foreground', 'border', 'input', 'ring',
  'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5',
  'sidebar', 'sidebar-foreground', 'sidebar-primary', 'sidebar-primary-foreground',
  'sidebar-accent', 'sidebar-accent-foreground', 'sidebar-border', 'sidebar-ring',
];

/** [text, background, minimum ratio]: AA for text (4.5), non-text UI like focus rings (3). */
export const CONTRAST_PAIRS = [
  ['foreground', 'background', 4.5],
  ['muted-foreground', 'background', 4.5],
  ['muted-foreground', 'muted', 4.5],
  ['card-foreground', 'card', 4.5],
  ['popover-foreground', 'popover', 4.5],
  ['primary-foreground', 'primary', 4.5],
  ['secondary-foreground', 'secondary', 4.5],
  ['accent-foreground', 'accent', 4.5],
  ['destructive-foreground', 'destructive', 4.5],
  ['success-foreground', 'success', 4.5],
  ['warning-foreground', 'warning', 4.5],
  ['info-foreground', 'info', 4.5],
  ['sidebar-foreground', 'sidebar', 4.5],
  ['sidebar-accent-foreground', 'sidebar-accent', 4.5],
  ['sidebar-primary-foreground', 'sidebar-primary', 4.5],
  ['ring', 'background', 3],
];

/**
 * Checks one design's colors. Returns a list of problem strings (empty = ok).
 * colors = { light: {token: hex}, dark: {token: hex} }
 */
export function checkColors(colors) {
  const problems = [];
  for (const theme of ['light', 'dark']) {
    const t = colors?.[theme];
    if (!t) {
      problems.push(`colors.${theme} is missing`);
      continue;
    }
    const missing = CORE_COLORS.filter((k) => !(k in t));
    if (missing.length) problems.push(`colors.${theme} is missing: ${missing.join(', ')}`);
    for (const [k, v] of Object.entries(t)) if (!isHex(v)) problems.push(`colors.${theme}.${k} = ${JSON.stringify(v)} is not #rrggbb(aa)`);
    for (const [fg, bg, min] of CONTRAST_PAIRS) {
      if (!isHex(t[fg]) || !isHex(t[bg])) continue;
      const ratio = contrast(t[fg], t[bg]);
      if (ratio < min) problems.push(`${theme}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1 (needs ${min}:1)`);
    }
  }
  if (colors?.light && colors?.dark) {
    const l = Object.keys(colors.light);
    const d = Object.keys(colors.dark);
    const onlyLight = l.filter((k) => !d.includes(k));
    const onlyDark = d.filter((k) => !l.includes(k));
    if (onlyLight.length) problems.push(`only in light: ${onlyLight.join(', ')}`);
    if (onlyDark.length) problems.push(`only in dark: ${onlyDark.join(', ')}`);
  }
  return problems;
}
