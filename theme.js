export const FEATURE = "themectl";

const TINT = 0.15;
const EMPH_TINT = 0.3;

function styles(p, tint) {
  return {
    "minus-style": `syntax ${tint(p.red, TINT)}`,
    "minus-emph-style": `syntax ${tint(p.red, EMPH_TINT)}`,
    "minus-empty-line-marker-style": `normal ${tint(p.red, TINT)}`,
    "plus-style": `syntax ${tint(p.green, TINT)}`,
    "plus-emph-style": `syntax ${tint(p.green, EMPH_TINT)}`,
    "plus-empty-line-marker-style": `normal ${tint(p.green, TINT)}`,
    "line-numbers-minus-style": p.red,
    "line-numbers-plus-style": p.green,
    "line-numbers-zero-style": p.muted,
    "line-numbers-left-style": p.border,
    "line-numbers-right-style": p.border,
    "file-style": `${p.accent} bold`,
    "file-decoration-style": `${p.border} ul`,
    "hunk-header-line-number-style": p.muted,
    "hunk-header-decoration-style": `${p.border} box`,
    "inline-hint-style": p.comment,
    "blame-palette": `${p.background} ${p.surface}`,
  };
}

export function syntaxTheme(section) {
  const name = section?.syntax_theme;
  if (name === undefined) return "ansi";
  if (typeof name !== "string" || name === "") {
    throw new Error('the delta section needs "syntax_theme" as a non-empty string');
  }
  // Git config has no escape for most control characters; one would break every git command.
  if (/[\x00-\x1f\x7f]/.test(name)) {
    throw new Error('"syntax_theme" in the delta section has a control character');
  }
  return name;
}

// mix(a, b, t) is themectl's color.mix; it is passed in so this file runs without themectl.
export function render({ appearance, palette, syntaxTheme, mix }) {
  // Delta colors have no alpha; the palette may be #rrggbbaa.
  const p = Object.fromEntries(Object.entries(palette).map(([k, c]) => [k, c.slice(0, 7)]));
  const options = {
    [appearance === "light" ? "light" : "dark"]: "true",
    "syntax-theme": syntaxTheme,
    ...styles(p, (color, t) => mix(p.background, color, t)),
  };
  // Quoted: git reads an unquoted # as the start of a comment.
  const lines = Object.entries(options).map(([key, v]) => `\t${key} = ${JSON.stringify(v)}\n`);
  return `# Written by themectl; do not edit.\n[delta "${FEATURE}"]\n${lines.join("")}`;
}

function normalize(path, home) {
  return path.replace(/^~(?=[\\/])/, home).replaceAll("\\", "/").toLowerCase();
}

export function includesFile(includePaths, file, home) {
  const target = normalize(file, home);
  return includePaths.some((path) => normalize(path, home) === target);
}

export function selectsFeature(features) {
  return features.split(/\s+/).includes(FEATURE);
}
