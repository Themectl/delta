import assert from "node:assert/strict";
import { test } from "node:test";
import { includesFile, render, selectsFeature, syntaxTheme } from "../theme.js";

const NAMES = [
  "background",
  "foreground",
  "accent",
  "black",
  "red",
  "green",
  "yellow",
  "blue",
  "magenta",
  "cyan",
  "white",
  "bright_black",
  "bright_red",
  "bright_green",
  "bright_yellow",
  "bright_blue",
  "bright_magenta",
  "bright_cyan",
  "bright_white",
  "surface",
  "border",
  "muted",
  "comment",
  "selection",
  "cursor",
  "accent_foreground",
];

const palette = Object.fromEntries(
  NAMES.map((name, i) => [name, `#0000${i.toString(16).padStart(2, "0")}`]),
);

const mix = (a, b, t) => `#mix(${a},${b},${t})`;

function theme(overrides = {}) {
  return render({ appearance: "dark", palette, syntaxTheme: "ansi", mix, ...overrides });
}

test("syntaxTheme uses ansi without a section or a name", () => {
  assert.equal(syntaxTheme(null), "ansi");
  assert.equal(syntaxTheme({}), "ansi");
});

test("syntaxTheme returns the name of the section", () => {
  assert.equal(syntaxTheme({ syntax_theme: "Catppuccin Latte" }), "Catppuccin Latte");
});

test("syntaxTheme rejects a name that is not a non-empty string", () => {
  assert.throws(() => syntaxTheme({ syntax_theme: 1 }), /non-empty string/);
  assert.throws(() => syntaxTheme({ syntax_theme: "" }), /non-empty string/);
});

test("syntaxTheme rejects a control character", () => {
  assert.throws(() => syntaxTheme({ syntax_theme: "a\rb" }), /control character/);
});

test("render writes one themectl feature section", () => {
  const sections = theme().match(/^\[.*\]$/gm);
  assert.deepEqual(sections, ['[delta "themectl"]']);
});

test("render sets the mode from the appearance", () => {
  assert.match(theme(), /^\tdark = "true"$/m);
  assert.doesNotMatch(theme(), /^\tlight =/m);
  assert.match(theme({ appearance: "light" }), /^\tlight = "true"$/m);
  assert.doesNotMatch(theme({ appearance: "light" }), /^\tdark =/m);
});

test("render writes the syntax theme and escapes a double quote", () => {
  assert.match(theme({ syntaxTheme: "Solarized (light)" }), /^\tsyntax-theme = "Solarized \(light\)"$/m);
  assert.match(theme({ syntaxTheme: 'a"b' }), /^\tsyntax-theme = "a\\"b"$/m);
});

test("render tints removed and added lines from the background", () => {
  const { background, red, green } = palette;
  const out = theme();
  assert.ok(out.includes(`\tminus-style = "syntax #mix(${background},${red},0.15)"\n`));
  assert.ok(out.includes(`\tplus-style = "syntax #mix(${background},${green},0.15)"\n`));
  assert.ok(out.includes(`\tminus-emph-style = "syntax #mix(${background},${red},0.3)"\n`));
  assert.ok(out.includes(`\tplus-emph-style = "syntax #mix(${background},${green},0.3)"\n`));
});

test("render quotes every value", () => {
  const lines = theme().split("\n").filter((line) => line.startsWith("\t"));
  assert.ok(lines.length > 10);
  for (const line of lines) assert.match(line, /^\t[a-z-]+ = ".*"$/);
});

test("render drops the alpha of a color", () => {
  const out = theme({ palette: { ...palette, border: "#30303080", background: "#10101080" } });
  assert.match(out, /^\tline-numbers-left-style = "#303030"$/m);
  assert.doesNotMatch(out, /#30303080|#10101080/);
});

test("render has no undefined value and ends with one newline", () => {
  assert.doesNotMatch(theme(), /undefined/);
  assert.match(theme(), /[^\n]\n$/);
});

test("includesFile finds the file behind ~ and backslashes", () => {
  const home = "C:\\Users\\me";
  const file = "C:\\Users\\me/.config/delta/themectl.gitconfig";
  assert.equal(includesFile(["~/other", "~/.config/delta/themectl.gitconfig"], file, home), true);
  assert.equal(includesFile(["c:/users/me/.config/delta/themectl.gitconfig"], file, home), true);
});

test("includesFile rejects other paths", () => {
  const file = "/home/me/.config/delta/themectl.gitconfig";
  assert.equal(includesFile([], file, "/home/me"), false);
  assert.equal(includesFile(["~/.config/delta/other.gitconfig"], file, "/home/me"), false);
  assert.equal(includesFile(["~x/.config/delta/themectl.gitconfig"], file, "/home/me"), false);
});

test("selectsFeature finds themectl in the feature list", () => {
  assert.equal(selectsFeature("themectl"), true);
  assert.equal(selectsFeature("decorations  themectl side-by-side"), true);
  assert.equal(selectsFeature("decorations"), false);
  assert.equal(selectsFeature("themectl-old"), false);
  assert.equal(selectsFeature(""), false);
});
