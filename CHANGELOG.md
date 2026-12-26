# Change Log

All notable changes to the "dark-charcoal-theme" extension will be documented in this file.

Check [Keep a Changelog](http://keepachangelog.com/) for recommendations on how to structure this file.

## [2.1.5] - 2026-12-26

### Changed

- Make added and removed backgrounds in the diff editor and Orca diffs more vivid

## [2.1.4] - 2026-12-22

### Changed

- Replace the Orca plugin cover with one that shows the logo and name, and move the chat image to the screenshots

## [2.1.3] - 2026-12-22

### Added

- Add an icon and author to the Orca plugin
- Add terminal selection and cursor text colors to the Orca terminal theme

### Changed

- Match Orca split dividers, sidebar divider, charts and copied files to the theme palette

## [2.1.2] - 2026-12-22

### Changed

- Remove the visible border around the active workspace in the Orca sidebar

## [2.1.1] - 2026-12-22

### Added

- Add a cover image and screenshots to the Orca plugin page

### Changed

- Require Orca 1.4.246 or later for the Orca plugin
- Use a neutral gray for the active workspace in the Orca sidebar
- Soften the line number background of changed lines in Orca diffs

### Fixed

- Match the Orca chat background to the editor and terminal background

## [2.1.0] - 2026-12-22

### Added

- Add an [Orca](https://github.com/stablyai/orca) plugin with matching app and terminal themes, generated from the VS Code theme

## [2.0.3] - 2026-12-22

### Changed

- Use a translucent accent blue instead of navy for the selected row in the command palette, lists, suggestions and peek view
- Match symbol, debug and Git graph icons, merge editor, badges and other remaining VS Code default colors to the theme palette
- Soften diff backgrounds

## [2.0.2] - 2026-12-22

### Changed

- Change comments from green to gray so they no longer blend in with strings, especially in YAML files
- Color YAML keys like JSON keys instead of HTML tags

### Fixed

- Color Python function calls and uppercase constants before the language server finishes loading

## [2.0.1] - 2026-12-22

### Changed

- Highlight function parameters so they stand out from other variables
- Reuse the original theme colors for comments, numbers, constants, properties, operators and tags
- Color `this` and `self` like keywords instead of red

### Fixed

- Restore the `git.autofetch: "all"` default removed in 2.0.0

## [2.0.0] - 2026-12-22

### Added

- Add colors for selection, lists, diff, merge, Git status, brackets, suggestions, hovers, scrollbars, testing, debugging, notebooks, charts and chat
- Add monospace fallbacks for the terminal font
- Add theme validation (JSON, duplicates, contrast, tag version) to the publish workflow

### Changed

- Redesign syntax highlighting to match the terminal palette
- Unify the base background to `#212121` and raise menus, notifications and widgets to `#2A2A2A`
- Dim inactive tabs so the active tab stands out
- Move bundled extensions from `extensionDependencies` to `extensionPack` so each can be disabled or uninstalled individually
- Reduce the size of the packaged images

### Fixed

- Fix unreadable terminal selection and low-contrast terminal, line number and syntax colors
- Fix outdated Git Graph link and font name in README

### Removed

- Remove the `git.autofetch` default, so VS Code's own default applies
- Remove `better-todo-tree.*` default settings

## [1.0.13] - 2026-06-08

### Changed

- Migrate TODO Tree configuration keys from `todo-tree.*` to `better-todo-tree.*`

## [1.0.12] - 2026-06-08

### Changed

- Remove dependency from `gruntfuggly.todo-tree`

## [1.0.11] - 2026-03-17

### Changed

- Update dependency from `mhutchie.git-graph` to `the0807.git-graph-plus`

## [1.0.10] - 2026-03-03

### Fixed

- Fix TODO Tree configuration bug

## [1.0.9] - 2026-01-24

### Fixed

- Fix package.json configuration bug

## [1.0.8] - 2025-12-08

### Added

- Add TODO Tree as extension dependency
- Add custom highlight settings for TODO, NOTE, BUG, WARNING, FIXME, CHECKLIST tags

## [1.0.6] - 2025-09-22

### Fixed

- Fix theme colors

## [1.0.5] - 2025-04-10

### Changed

- Update README

## [1.0.4] - 2025-03-28

### Added

- Add extension dependencies (Material Icon Theme, indent-rainbow, txt-syntax, Path Intellisense, Markdown All in One, Git Graph)

## [1.0.3] - 2025-03-26

### Changed

- Update logo

## [1.0.2] - 2025-03-22

### Changed

- Fix logo path
- Update README

## [1.0.1] - 2025-03-22

### Added

- Add logo and images
- Add MIT license

## [1.0.0] - 2025-03-22

### Added

- Initial release
- Dark Charcoal color theme (based on #212121 background)
- Terminal color customization
- TextMate scope-based syntax highlighting
