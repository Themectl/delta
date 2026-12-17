# Proposal

## Why

themectl supports no apps itself; every app needs a plugin. Delta does not
follow `themectl set` today. Its fixed default colors do not match the
theme, and inside lazygit delta cannot detect a light terminal, so diffs are
hard to read with light themes.

## What changes

- Add the plugin files: `plugin.toml`, `index.js`, `theme.js`,
  `theme.schema.json`, `settings.schema.json`.
- `apply` writes one git config file, `~/.config/delta/themectl.gitconfig`.
  It defines the delta feature `themectl`: the mode (`dark` or `light`), the
  syntax theme, and diff, line number, header and blame colors built from
  the palette.
- The theme section is `delta = { syntax_theme = "<name>" }`. Without it
  the syntax theme is `ansi`.
- `check` skips the plugin when delta is not installed. It warns with the
  exact line when the global git config does not include the file or does
  not select the feature.
- `reset` removes the file.
- A `[delta]` setting `file` overrides the path.
- Add a `README.md`, tests for the pure logic, and Node plus a `test` task
  in `mise.toml`.
- Update `AGENTS.md` with the decisions made here.

Not in this change:

- Editing the user's git config or lazygit config.
- Checking that the named syntax theme exists in delta.
- Custom `.tmTheme` syntax themes. They need bat and a cache build.
- A lazygit plugin. Lazygit's default UI colors follow the terminal.
- `delta` sections in the theme repos. That is a change in each theme repo.

## Capabilities

### New capabilities

- `delta-theme`: how the plugin turns the current themectl theme into the
  delta feature file, including the theme section, the palette colors, the
  health check and the reset.

### Modified capabilities

None.

## Impact

- New files at the repo root, and Node in `mise.toml` for the tests. The
  plugin itself has no dependencies.
- On the user's machine: one file in `~/.config/delta`. `check` runs
  `git config` twice. No network use.
