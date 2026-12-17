# Spec delta

## Purpose

Applies the current themectl theme to delta by writing one git config file
that defines a delta feature, without touching the user's own git config.

## ADDED Requirements

### Requirement: Theme file output

On apply, the plugin SHALL write exactly one file. The default path SHALL be
`~/.config/delta/themectl.gitconfig` on every platform; the `file` setting
SHALL override it. The plugin MUST NOT create or change any other file.

#### Scenario: Theme is applied

- **WHEN** themectl applies a theme and delta is installed
- **THEN** the file holds one section, `[delta "themectl"]`

#### Scenario: Custom path

- **WHEN** `themectl.toml` has `[delta] file = "~/x/t.gitconfig"`
- **THEN** the plugin writes `~/x/t.gitconfig` and not the default file

### Requirement: Mode from the appearance

The feature SHALL set `light = true` for a light theme and `dark = true` for
a dark theme, and never both.

#### Scenario: Light theme in lazygit

- **WHEN** a light theme is applied and delta runs with piped output
- **THEN** delta uses its light mode

### Requirement: Syntax theme

When the theme section has `syntax_theme`, the feature SHALL set
`syntax-theme` to that name unchanged. Otherwise it SHALL set `ansi`.

#### Scenario: Section names a syntax theme

- **WHEN** the section is `{ syntax_theme = "Catppuccin Latte" }`
- **THEN** the file has `syntax-theme = "Catppuccin Latte"`

#### Scenario: No section

- **WHEN** the theme has no `delta` section
- **THEN** the file has `syntax-theme = "ansi"`

#### Scenario: Invalid name

- **WHEN** `syntax_theme` is not a string, is empty or has a control
  character
- **THEN** the plugin fails and the file is unchanged

### Requirement: Colors from the palette

The feature SHALL set the backgrounds of removed and added lines to the
palette `red` and `green` mixed into `background`, with a stronger mix for
changed words. It SHALL set line number, file header, hunk header, inline
hint and blame colors from the palette. Every value SHALL be written in
double quotes, and colors SHALL be `#rrggbb`.

#### Scenario: Palette color has alpha

- **WHEN** a palette color is `#rrggbbaa`
- **THEN** the file uses its first seven characters

#### Scenario: Delta accepts the file

- **WHEN** the user's git config includes the file and selects the feature
- **THEN** `delta --show-config` shows the theme's values and prints no
  error

### Requirement: Health check

The check SHALL skip the plugin when `delta` is not on PATH. When git is
installed, it SHALL warn with the exact line when the global git config
does not include the file, and when `delta.features` does not contain
`themectl`. A warning MUST NOT stop the apply.

#### Scenario: Delta is not installed

- **WHEN** `delta` is not on PATH
- **THEN** the plugin is skipped with a message and writes nothing

#### Scenario: Feature is not selected

- **WHEN** `delta.features` is `decorations`
- **THEN** the warning names `features = themectl decorations`

### Requirement: Reset

Reset SHALL remove the file and SHALL NOT fail when it is already gone.

#### Scenario: Palette is turned off

- **WHEN** `palette = "never"` is set and the theme has no `delta` section
- **THEN** the file is removed and delta runs without an error
