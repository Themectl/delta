# Design

## Context

See `proposal.md` for the motivation and `specs/delta-theme/spec.md` for the
behavior. The yazi and helix plugins are the model; this design only records
what differs. Facts checked with delta 0.23.0 and lazygit 0.68.0 on Windows:

- Delta has no config file of its own. It reads `[delta]` and
  `[delta "<feature>"]` from git config on every run.
- With piped output and no `--dark` or `--light`, delta does not query the
  terminal and uses its dark colors. Lazygit pipes the output.
- A feature can set `dark`, `light` and `syntax-theme`.
- In `features = a b`, `b` wins over `a`. An option in `[delta]` wins over
  every feature. An unknown feature is ignored.
- An unknown syntax theme prints a bat warning on every diff and falls back
  to the default theme.
- Git ignores an `[include]` whose file is missing, and expands `~` in the
  path on every platform.
- The syntax themes `ansi` and `base16` use the terminal's 16 colors.

## Decisions

### A feature, not options in `[delta]`

Options written into `[delta]` from an included file override the user's
own options or not, depending on where the include line is. A feature has a
clear rule: the user's `[delta]` options and later features win. The cost
is a second one-time line, `features = themectl`.

### Home-relative default path

`paths.config` is `%APPDATA%` on Windows, but a git include cannot use that
variable. `~/.config/delta/themectl.gitconfig` gives one include line for
all platforms.

### `ansi` as the default syntax theme

Building a `.tmTheme` from the palette needs bat and a cache build. `ansi`
needs nothing and matches the terminal, which the terminal plugin already
themes. `base16` assumes a base16 terminal palette, so it is not used.

### Diff colors always from the palette

The section only names the syntax theme. Line backgrounds are `red` and
`green` mixed into `background`, 15% for a line and 30% for changed words,
close to delta's own light defaults. One mapping serves light and dark.

### Two modules

Same split as yazi and helix. `theme.js` is pure and takes `color.mix` as an
argument, so the tests run without themectl.

### Health check reads the global git config

`git config --global --includes` covers `~/.gitconfig`, the XDG file and
their includes. Repository config and `DELTA_FEATURES` are not read; the
check only warns, so a miss costs nothing.

## Risks

- A theme whose ANSI colors have low contrast on the tinted backgrounds is
  harder to read. Mitigation: low mix ratios, and a theme can name a syntax
  theme.
