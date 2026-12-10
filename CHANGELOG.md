# Changelog

All notable changes to this project. Format based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
versioning follows [Semantic Versioning](https://semver.org/).

## [1.2.0] – 2026-12-10

### Fixed
- Headings, lists, blockquotes, code blocks, tables and footnotes are now
  separated by blank lines, so Textile (e.g. Redmine) renders them as
  blocks instead of merging them into the surrounding paragraph.
- Blank lines before lists are no longer swallowed (and no longer turn a
  flat list into a nested one).
- Text directly after a table is no longer appended to the last row.
- Content of fenced code blocks is kept verbatim instead of being
  converted (e.g. `# comment` no longer becomes `h1.`).
- Code blocks containing blank lines become extended blocks (`bc..`).

### Changed
- Requires Firefox 142 or newer; declares that no data is collected
  (`data_collection_permissions`).
- Build uses a local `web-ext`; packages go to `web-ext-artifacts/`.
- `package.json` license corrected to MPL-2.0.

## [1.1] – 2026-04-11

Manifest V3, live preview, conversion history, nested lists, task lists,
footnotes, definition lists and more. See the
[v1.1 release](https://github.com/dkd-dobberkau/markdown-to-textile/releases/tag/v1.1).

[1.2.0]: https://github.com/dkd-dobberkau/markdown-to-textile/releases/tag/v1.2.0
[1.1]: https://github.com/dkd-dobberkau/markdown-to-textile/releases/tag/v1.1
