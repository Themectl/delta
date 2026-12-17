import { color, exec, fs, log, paths, which } from "themectl";
import { FEATURE, includesFile, render, selectsFeature, syntaxTheme } from "./theme.js";

const DEFAULT_FILE = "~/.config/delta/themectl.gitconfig";

function themeFile(ctx) {
  return paths.expand(ctx.settings.file ?? DEFAULT_FILE);
}

function gitConfig(args) {
  const { code, stdout } = exec("git", ["config", "--global", "--includes", ...args]);
  return code === 0 ? stdout.split(/\r?\n/).filter(Boolean) : [];
}

export function check(ctx) {
  if (which("delta") === null) throw new Error("delta not found on PATH");
  if (which("git") === null) return;

  // Git expands only ~ and reads a backslash as an escape.
  const raw = ctx.settings.file ?? DEFAULT_FILE;
  const shown = raw.startsWith("~/") ? raw : themeFile(ctx).replaceAll("\\", "/");
  if (!includesFile(gitConfig(["--get-all", "include.path"]), themeFile(ctx), paths.home)) {
    log.warn(`add to your git config: [include] path = ${shown}`);
  }
  // The last value wins in git, as in delta.
  const features = gitConfig(["--get", "delta.features"]).at(-1) ?? "";
  if (!selectsFeature(features)) {
    log.warn(`add to [delta] in your git config: features = ${`${FEATURE} ${features}`.trim()}`);
  }
}

export function apply(ctx) {
  const content = render({
    appearance: ctx.theme.appearance,
    palette: ctx.palette,
    syntaxTheme: syntaxTheme(ctx.section),
    mix: color.mix,
  });
  fs.write(themeFile(ctx), content);
}

export function reset(ctx) {
  fs.remove(themeFile(ctx));
}
