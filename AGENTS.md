# themectl plugin: delta

A [themectl](https://github.com/Nico-Mayer/themectl) plugin that applies the
current theme to delta. The plugin contract is in themectl's
`docs/plugins.md` and `themectl.d.ts`.

## Setup

`mise install` installs the tools, then runs `mise run setup`: it syncs
agent skills and installs the hk git hooks.

## Workflow

Changes go through OpenSpec: `/opsx:propose`, `/opsx:apply`,
`/opsx:archive`.

## Plugin contract (summary)

- Files: `plugin.toml` (`name = "delta"`, `api = 1`, `description`,
  optional `version`, `platforms`, `palette = true`), `index.js` (exports
  `apply`, optional `check`, `supports`, `reset`), optional
  `theme.schema.json` and `settings.schema.json`.
- `ctx`: `theme` (id, appearance), `section` (this plugin's merged theme
  section or null), `palette` (always full), `settings` (the `[delta]`
  table in `themectl.toml`), `wallpaper`, `platform`.
- API from `import { ... } from 'themectl'`: `paths`, `fs`, `edit`,
  `exec`, `which`, `asset`, `color`, `log`.
- Check it with `themectl plugin check .`; develop with
  `themectl install ./` and `themectl refresh`.

## Decided

- Never edit the user's config: it lives in dotfiles. Write only files
  named `themectl`; the user points the config at them once. `check`
  warns with the exact line when it is missing.
- `reset` removes the `themectl` file.
- Platforms: all.
- Writes one git config file, `~/.config/delta/themectl.gitconfig` (home
  relative on every platform, so one `[include]` line works in shared
  dotfiles). The `file` setting overrides it.
- The file defines the delta feature `themectl`, not options in `[delta]`.
  The user sets once: `[include] path = <file>` and
  `[delta] features = themectl`. So the user's own `[delta]` options and
  later features win over the theme.
- The feature sets `dark` or `light` from the theme's appearance. Delta
  cannot detect the background when its output is piped (lazygit) and
  falls back to dark.
- Theme section: `delta = { syntax_theme = "<name>" }`, passed to delta
  unchecked. Without it the syntax theme is `ansi`, which follows the
  terminal's 16 colors.
- Diff colors always come from the palette: `red` and `green` mixed into
  `background` at 15% (line) and 30% (changed words).
- Every value is written in double quotes: git reads an unquoted `#` as a
  comment.
- `check` skips the plugin when `delta` is not on PATH. It reads only the
  global git config (`git config --global --includes`).
- Applies on the next delta run; no reload.
- Checked with delta 0.23.0: a later feature wins over an earlier one,
  `[delta]` wins over features, an unknown feature is ignored, an unknown
  syntax theme gives a warning and the default theme.
