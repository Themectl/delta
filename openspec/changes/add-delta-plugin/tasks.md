# Tasks

## 1. Scaffold

- [x] 1.1 Add `plugin.toml`, `theme.schema.json` (only `syntax_theme`, strict) and `settings.schema.json` (only `file`, strict); verify `themectl plugin check .` passes
- [x] 1.2 Add `node` and a `test` task to `mise.toml`; verify `node --test` runs

## 2. Theme logic (`theme.js`)

- [x] 2.1 Implement `syntaxTheme(section)` with tests: `ansi` without a name, the name unchanged, a non-string or empty name throws
- [x] 2.2 Implement `render(...)` with tests: one `[delta "themectl"]` section, `dark` or `light` from the appearance, quoted values, tinted line backgrounds, alpha dropped, no `undefined`, one final newline
- [x] 2.3 Implement `includesFile` and `selectsFeature` with tests: `~` and backslash paths match, other paths and feature names do not

## 3. Hooks (`index.js`)

- [x] 3.1 Implement `apply`, `reset` and the `file` setting; verify with `themectl install ./` and `themectl refresh -v` that the file is written
- [x] 3.2 Implement `check`; verify `themectl doctor` warns with both lines when the git config has neither
- [x] 3.3 Add `README.md` in the form of `../yazi/README.md`

## 4. Verify in delta

- [x] 4.1 With a git config that includes the file and selects the feature, verify `delta --show-config` shows the theme values and a piped diff uses the light colors for a light theme
- [ ] 4.2 Install from the remote, apply one dark and one light theme, and verify the piped diff for both
- [ ] 4.3 Run the reset and verify delta still runs without an error
- [ ] 4.4 Done by the user: add the include and `features = themectl decorations` to the git config, then check the diff in lazygit with a light and a dark theme

## Workflow follow-up

- Theme repos, separate changes: add `delta = { syntax_theme = "..." }` where delta ships a matching syntax theme (Catppuccin, Nord, One, GitHub).
- Archive this change after the code review.
