# Marp Solicode DevCav

[![Visual Studio Marketplace](https://img.shields.io/badge/VS%20Marketplace-Marp%20Solicode%20DevCav-blue?style=flat-square&logo=visual-studio-code)](https://marketplace.visualstudio.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)
[![Version](https://img.shields.io/badge/version-0.1.0-orange.svg?style=flat-square)]()

**Create stunning slide decks written in Marp Markdown inside VS Code — SOLICODE DevCav Edition.**

Enhanced with dedicated presentation features, including **Presenter Mode & Speaker Notes support**, full-screen slideshow controls, directives IntelliSense, diagnostics, and seamless export capabilities.

---

## Table of Contents

- [Features](#features)
- [How to Work With Marp Solicode DevCav](#how-to-work-with-marp-solicode-devcav)
  - [1. Creating a Marp Markdown Document](#1-creating-a-marp-markdown-document)
  - [2. Writing Speaker Notes & Presenter Mode](#2-writing-speaker-notes--presenter-mode)
  - [3. Starting the Slideshow](#3-starting-the-slideshow)
  - [4. Exporting Slide Decks](#4-exporting-slide-decks)
- [Commands & Keybindings](#commands--keybindings)
- [Extension Settings](#extension-settings)
- [Developer Guide (Building & Testing)](#developer-guide-building--testing)

---

## Features

- **Markdown-First Slide Design**: Write slides using standard Markdown enhanced by [Marpit](https://marpit.marp.app/) and [Marp Core](https://github.com/marp-team/marp-core).
- **Live Preview**: Real-time slide preview with active slide synchronization as you type.
- **🎯 Presenter Mode & Speaker Notes**: Dedicated speaker notes view with timer, upcoming slide preview, and note delivery support.
- **IntelliSense & Diagnostics**: Auto-completion, syntax highlighting, hover help, and diagnostic error-checking for Marp directives.
- **Multi-Format Export**: Export decks directly to HTML, PDF, PPTX, and image formats (PNG/JPEG) via integrated [Marp CLI](https://github.com/marp-team/marp-cli).
- **Custom Themes**: Easily apply remote or local workspace custom CSS themes.

---

## How to Work With Marp Solicode DevCav

### 1. Creating a Marp Markdown Document

To enable Marp features in any Markdown file, include `marp: true` in the YAML front-matter:

```markdown
---
marp: true
theme: default
paginate: true
---

# Welcome to Marp Solicode DevCav

Your powerful slide deck workspace in VS Code.

---

## Next Slide
Start writing your content using standard Markdown!
```

You can also quickly create a new presentation file using the command palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) and selecting **Marp Solicode: New Marp Markdown**.

### 2. Writing Speaker Notes & Presenter Mode

You can add speaker notes to any slide using HTML comments (`<!-- ... -->`) or standard Markdown note syntax:

```markdown
---
# Slide 1: Introduction

This content is visible to the audience.

<!--
Speaker Notes:
- Welcome the audience to SOLICODE DevCav session.
- Emphasize the importance of clean code and modern workflows.
-->
```

To launch **Presenter Mode** with your speaker notes:
1. Open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`).
2. Type and select **Marp Solicode: Presenter Mode (Speaker Notes)** (`marp-solicode.presenterManager`).
3. Alternatively, click the Marp status/toolbar icon and select presenter view options.

### 3. Starting the Slideshow

You can instantly launch a fullscreen slideshow directly from your editor:
- **Shortcut**: Press <kbd>F5</kbd> while editing any Markdown file with Marp enabled.
- **Command Palette**: Run **Marp Solicode: Start Slideshow (Fullscreen)** (`marp-solicode.startSlideshow`).
- **With Notes**: Run **Marp Solicode: Start Slideshow with Notes (Fullscreen)** (`marp-solicode.startSlideshowWithNotes`).

### 4. Exporting Slide Decks

1. Click the Marp toolbar icon or open the Command Palette.
2. Select **Marp Solicode: Export Slide Deck...** (`marp-solicode.export`).
3. Choose your desired output format:
   - **HTML** (Standalone, portable presentation)
   - **PDF** (Professional document format)
   - **PPTX** (Microsoft PowerPoint)
   - **PNG / JPEG** (Slide images)

> [!IMPORTANT]
> PDF, PPTX, and image exports require a modern browser installed on your system (Google Chrome, Chromium, Microsoft Edge, or Firefox).

---

## Commands & Keybindings

| Command ID | Title | Default Keybinding | Description |
| :--- | :--- | :--- | :--- |
| `marp-solicode.startSlideshow` | Start Slideshow (Fullscreen) | <kbd>F5</kbd> | Launch fullscreen presentation mode |
| `marp-solicode.startSlideshowWithNotes` | Start Slideshow with Notes | — | Launch fullscreen presentation with speaker notes |
| `marp-solicode.presenterMode` | Presenter Mode (Speaker Notes) | — | Open dedicated presenter notes panel |
| `marp-solicode.export` | Export Slide Deck... | — | Export presentation to HTML, PDF, PPTX, etc. |
| `marp-solicode.toggleMarpFeature` | Toggle Marp Feature | — | Enable/disable Marp for current document |

---

## Extension Settings

Marp Solicode DevCav provides configuration options under the `marp-solicode` namespace in your VS Code settings (`settings.json`):

```json
{
  "marp-solicode.html": true,
  "marp-solicode.themes": [
    "./themes/solicode-theme.css"
  ],
  "marp-solicode.exportType": "pdf"
}
```

---

## Developer Guide (Building & Testing)

If you are contributing to or building the extension from source:

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn

### Installation & Compilation
```bash
# Install dependencies
npm install

# Compile TypeScript and build extension
npm run compile

# Package extension into .vsix
npm run package
```

### Running Tests
```bash
npm test
```

---

## License

MIT License © SOLICODE DevCav & Marp Team. See [LICENSE](./LICENSE) for details.
