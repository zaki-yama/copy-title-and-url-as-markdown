# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Chrome/Firefox browser extension that copies the current tab's title and URL as Markdown format (`[title](url)`). Built with WXT (Web Extension framework) + React + TypeScript.

## Commands

```bash
# Development (hot-reload dev mode)
pnpm dev

# Build for Chrome/Edge
pnpm build

# Build for Firefox
pnpm build:firefox

# Run tests (Vitest)
pnpm test

# Run a single test file
pnpm test components/util.test.ts

# Lint (runs ESLint on entrypoints/**)
pnpm lint

# Build zip for distribution
pnpm zip           # Chrome/Edge
pnpm zip:firefox   # Firefox
```

## Development Workflow

Non-trivial changes (anything beyond a one-line fix) must go through a feature branch and Pull Request — do not commit/push directly to `main`, even for the repo owner's own changes. Create a branch, commit there, and open a PR (e.g. via `gh pr create`) for review before merging.

## Architecture

### Framework: WXT

[WXT](https://wxt.dev/) is the web extension framework. The `wxt.config.ts` defines the manifest (permissions, keyboard shortcuts, icons). WXT automatically picks up entrypoints from the `entrypoints/` directory.

### Entrypoints (`entrypoints/`)

WXT convention — each subdirectory/file here becomes a distinct extension page:

- `entrypoints/background.ts` — Service worker. Listens for `chrome.commands.onCommand` (keyboard shortcuts `Ctrl+Shift+1/2`) and triggers clipboard copy via `chrome.scripting.executeScript`.
- `entrypoints/popup/` — Rendered when the user clicks the toolbar icon. Immediately copies to clipboard on load and renders the `<Popup>` component showing title/URL.
- `entrypoints/options/` — Options page rendered via `chrome.runtime.openOptionsPage`. Allows users to customize the copy format template.
- `entrypoints/theme-init.ts` — Unlisted script loaded from the `<head>` of the popup and options pages to apply the saved theme early (inline scripts are blocked by the extension CSP).

### Source (`components/`)

Shared code used by entrypoints:

- `components/util.ts` — Core logic: `buildTemplate` (applies `${title}`/`${url}` substitution), `copyToClipboard` (uses `document.execCommand('copy')`), `escapeBrackets` (percent-encodes `()[]` in URLs), `escapeTabsAndNewLines`/`unescapeTabsAndNewLines` (for Options UI display).
- `components/constant.ts` — Default format string (`[${title}](${url})`) and `INITIAL_OPTION_VALUES`.
- `components/popup/Popup.tsx` — Presentational component showing title and URL using Salesforce Lightning Design System.
- `components/options/Options.tsx` — Form for configuring up to 3 format templates stored in `chrome.storage.local`.

### Key Design Points

- **Format templates** use `${title}` and `${url}` as placeholders. Users can configure `format` (main), `optionalFormat1`, and `optionalFormat2` in Options. The background script maps keyboard shortcut commands (`copy_as_format_1`, `copy_as_format_2`) to the optional formats.
- **Clipboard copy** in the popup happens in the page context (not the background), using `document.execCommand('copy')`. The background script uses `chrome.scripting.executeScript` to inject `copyToClipboard` into the active tab.
- **UI library**: `react-lightning-design-system` (Salesforce SLDS) with `@salesforce-ux/design-system` CSS assets. The `postinstall` script copies these assets into `public/`.

### pnpm

The project uses pnpm (`packageManager: pnpm@10.30.3`).

## Development Guidelines

- **Language**: All issues, commit messages, PRs, and code comments must be written in English.
- **Commit messages and PR titles**: Follow [Conventional Commits](https://www.conventionalcommits.org/) (e.g. `feat:`, `fix:`, `chore:`, `build:`, `docs:`).
- **Before completing any task**, verify all of the following pass:
  ```bash
  pnpm lint
  pnpm typecheck
  pnpm fmt
  pnpm test
  ```

### Tests

Tests are in `components/util.test.ts` using Vitest. Only `components/util.ts` functions are tested (pure functions with no browser API dependencies).

### i18n

Extension name/description are internationalized via `_locales/en/messages.json` and `_locales/ja/messages.json`. Referenced in `wxt.config.ts` as `__MSG_appName__` etc.
