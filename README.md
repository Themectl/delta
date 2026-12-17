# themectl plugin: delta

Applies the current [themectl](https://github.com/Nico-Mayer/themectl) theme
to [delta](https://github.com/dandavison/delta), the diff pager for git.

## Install

```sh
themectl install https://github.com/themectl/delta
```

Then add two things once to your git config (`~/.gitconfig` or
`~/.config/git/config`):

```ini
[include]
    path = ~/.config/delta/themectl.gitconfig
[delta]
    features = themectl
```

If you already use features, put `themectl` first, for example
`features = themectl decorations`. A later feature wins over an earlier one,
and an option set directly in `[delta]` wins over every feature. So your own
options stay in control.

The plugin never edits your git config. It writes one file,
`~/.config/delta/themectl.gitconfig`, which defines the delta feature
`themectl`. `themectl doctor` tells you when one of the lines above is
missing. It reads the global git config only.

Delta reads its config on every run, so a new theme shows on the next diff.

## What the theme sets

- `dark` or `light`, from the theme's appearance.
- `syntax-theme`.
- The backgrounds of removed and added lines: the palette `red` and `green`
  mixed into `background`.
- The colors of line numbers, the file header, the hunk header box, inline
  hints and blame.

## lazygit

Delta cannot detect the terminal background when its output is piped, as in
lazygit, and then uses dark colors. This plugin sets the mode, so keep the
pager command free of `--dark`, `--light` and `--{{colorScheme}}`:

```yaml
git:
  diffRenderers:
    - colorArg: always
      command: delta --paging=never
```

A flag on the command line wins over the theme file.

## Theme section

A theme names a delta syntax theme:

```toml
[variants.latte]
delta = { syntax_theme = "Catppuccin Latte" }
```

- `delta --list-syntax-themes` lists the names.
- The plugin does not check the name. With a wrong name delta prints a
  warning on every diff and uses its default syntax theme.
- Without `syntax_theme`, the plugin uses `ansi`. It colors code with the 16
  colors of your terminal, so it follows the terminal theme.
- If you set `palette = "never"` and the theme has no `delta` section, the
  plugin removes its file. Delta then ignores the `themectl` feature and git
  ignores the missing include.

## Settings

In `themectl.toml`:

```toml
[delta]
file = "~/dotfiles/git/themectl-delta.gitconfig"
```

`file` is the file the plugin writes. The default is
`~/.config/delta/themectl.gitconfig` on every platform. Use the same path in
`[include]`.

## Development

```sh
mise install
themectl install ./
themectl plugin check .
mise run test
```
