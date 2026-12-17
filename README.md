# SQLite Database Explorer (`sqlite-explorer-plugin`)

[![License](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](https://www.apache.org/licenses/LICENSE-2.0)
[![Version](https://img.shields.io/badge/Version-v1.0.0-emerald.svg)](https://github.com/OstroCowork/sqlite-explorer-plugin)
[![Type](https://img.shields.io/badge/Type-plugins-violet.svg)](https://marketplace.ostrojs.com/plugins/sqlite-explorer-plugin)
[![Category](https://img.shields.io/badge/Category-devtools-sky.svg)](https://marketplace.ostrojs.com/plugins/sqlite-explorer-plugin)
[![Marketplace](https://img.shields.io/badge/Marketplace-Ostro%20Cowork-0ea5e9.svg)](https://marketplace.ostrojs.com/plugins/sqlite-explorer-plugin)
[![Team](https://img.shields.io/badge/Team-%40OstroCowork%2Fplugins-slate.svg)](https://github.com/orgs/OstroCowork/teams/plugins)

## Overview & Features

Official default developer tools plugin (`official_default`, `removable: true`, `audience: system_only`, `trustStatus: verified_official`) providing an interactive SQLite schema browser, SQL query editor, and tabular result viewer for Ostro Cowork's local database.

- **Schema & Table Browser**: Queries `sqlite_master` to list all database tables in a resizable sidebar (`140–380 px`) and inspects columns/types via `PRAGMA table_info`.
- **SQL Query Editor with Autocomplete**: Suggests up to 6 matching completions from SQL keywords (`SELECT`, `FROM`, `WHERE`, `LIMIT`, `ORDER BY`, `GROUP BY`, `COUNT(*)`, `INSERT`, `UPDATE`, `DELETE`, `PRAGMA`), table names, and active table columns.
- **Live Query Execution & Timing**: Executes SQL via `window.electron.dbQuery`, renders sticky-header result tables with `NULL` formatting, and displays row counts and execution duration (`ms`).
- **Dual UI Integration**: Available both in the right chat drawer (`chat.drawer`) and in Settings → Database & Traces (`settings.section`).

## Architecture & Files

| File | Responsibility |
| :--- | :--- |
| [`package.json`](./package.json) | Plugin manifest, `settingsMenu`, `chat.drawer` view, launcher, commands, and permissions. |
| [`extension.js`](./extension.js) | Main-process entrypoint registering `sqlite-explorer.open` to open the drawer (with optional `initialTable`). |
| [`ui.tsx`](./ui.tsx) | React UI (`SqliteExplorerView`) exported to `chat.drawer` and `settings.section` (`extraSlots`) with resizable sidebar/editor panes, autocomplete, and result table. |
| [`ui.js`](./ui.js) | Compiled CommonJS UI bundle loaded by the renderer. |
| [`README.md`](./README.md) | Plugin documentation. |
| [`CHANGELOG.md`](./CHANGELOG.md) | Release history. |

## Contributed Slots, Settings Menu & Commands

- **UI Slots**:
  - `chat.drawer` (`viewId`: `sqlite-explorer`, title: `SQLite Explorer`)
  - `settings.section` (`viewId`: `sqlite-explorer`, exported via `extraSlots`)
- **Settings Menu**: `Database & Traces` (icon: `database`, order: `95`, optional: `true`)
- **Right Section / Tray**: `drawer: "sqlite-explorer"`, `rightSection: true`, `tray: false`
- **Launcher**: `SQLite Explorer` (icon: `database`, primary: `false`, command: `sqlite-explorer.open`)

| Command | Description |
| :--- | :--- |
| `sqlite-explorer.open` | Opens the `sqlite-explorer` drawer, optionally pre-selecting `{ table }` via `initialTable`. |

## Permissions & Database Schema

### Permissions
- `ui.drawer`

### Database Schema
None — this plugin does not declare any SQLite migrations; it inspects the host database through `window.electron.dbQuery`.

## Configuration

This plugin does not declare a `settingsSchema`.

## Installation & Copyright

Install directly inside Ostro Cowork via deep link:

```text
ostro-cowork://install?type=plugins&slug=sqlite-explorer-plugin&repo=https://github.com/OstroCowork/sqlite-explorer-plugin
```

Copyright © 2026 Amar Kumar Singh (OstroJS / Ostro Cowork) — Apache-2.0
