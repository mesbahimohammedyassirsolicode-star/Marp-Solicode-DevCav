# Marp Solicode DevCav

Create, preview, and export **Marp** Markdown presentations natively inside VS Code.

## Features

- **Native VS Code Markdown Preview**: Enable Marp with `marp: true` in YAML front matter and view live-updating slides in the standard VS Code Markdown Preview.
- **Non-Intrusive**: Normal Markdown documents without `marp: true` render with VS Code's standard Markdown preview.
- **Themes**: Supports built-in Marp themes (`default`, `gaia`, `uncover`) and custom workspace CSS themes via `marp-solicode.themes`.
- **IntelliSense & Diagnostics**: Autocomplete, hover documentation, syntax highlighting, and validation for Marp directives.
- **Export**: Export presentations to **PDF**, **HTML**, **PPTX**, **PNG**, and **JPEG** powered by `@marp-team/marp-cli`.

## Commands

- `Marp Solicode: Toggle Marp for Current Document` (`marp-solicode.toggleMarp`)
- `Marp Solicode: Create New Marp Presentation` (`marp-solicode.createDocument`)
- `Marp Solicode: Select Theme` (`marp-solicode.selectTheme`)
- `Marp Solicode: Export Slide Deck` (`marp-solicode.exportDeck`)

## Settings

- `marp-solicode.enableHtml`: Enable HTML tags in Marp Markdown documents.
- `marp-solicode.themes`: Array of local CSS file paths for custom Marp themes.
- `marp-solicode.defaultTheme`: Default Marp theme (`default`, `gaia`, `uncover`).
- `marp-solicode.math`: Math typesetting library (`mathjax`, `katex`, `false`).
- `marp-solicode.export.defaultFormat`: Default export format (`pdf`, `html`, `pptx`, `png`, `jpeg`).
- `marp-solicode.chromePath`: Optional path to Chrome, Chromium, or Edge for PDF/PPTX/image export.
