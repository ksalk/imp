# Imp — AI-Assisted Personal Todo List Manager

## Overview

Imp is a CLI/TUI todo list manager for personal use, designed with ADHD-friendly principles: low-friction capture, lists as guidelines (not obligations), and minimal visual noise. The first iteration focuses on core todo list management. AI features (task breakdown, research, etc.) are deferred to later iterations.

**Stack:** TypeScript, Bun runtime, OpenTUI (`@opentui/core` v0.1.75), pnpm package manager.

---

## Core Philosophy

- **Low friction** — open the app, see today's list, add items instantly. No categories, projects, or tags to manage upfront.
- **Lists are guidelines** — items are dynamic and volatile. Not completing everything is expected. No guilt.
- **One thing at a time** — single-view-focused layout by default. Sidebar toggleable for navigation.

---

## Architecture

### Layout

```
┌─────────────────────────────────────────────┐
│ App                                          │
│  ┌───────────────────────────────────────┐  │
│  │ MainContent (row)                      │  │
│  │  ┌──────────┐  ┌──────────────────┐   │  │
│  │  │ Sidebar   │  │ ListView          │   │  │
│  │  │ (toggle)  │  │  - item 1         │   │  │
│  │  │           │  │  - item 2 ◄ focus │   │  │
│  │  │ • 07-30   │  │  - item 3         │   │  │
│  │  │ • 07-29   │  │                   │   │  │
│  │  │ • Groc…   │  └──────────────────┘   │  │
│  │  └──────────┘                          │  │
│  └───────────────────────────────────────┘  │
│  ┌───────────────────────────────────────┐  │
│  │ ActionBar: [a]dd [p]ull [e]dit [d]one│  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

- **Sidebar** — lists browser, toggleable via `Tab`. Daily lists listed first (descending by date), then custom lists alphabetically. Active list highlighted.
- **ListView** — items of the active list with keyboard navigation and visual status indicators.
- **ActionBar** — context-sensitive keyboard shortcut bar at the bottom. Adapts when modals are open.
- **Modals** — overlay for edit item, pull items, switch list, create custom list.

### Data Flow

All reads/writes go through a thin data layer (`src/db.ts`), backed by SQLite at `~/.imp/imp.db`. The app loads items on startup into component state and writes changes back immediately on mutations. No background sync — all local.

---

## Data Model

### SQLite Schema

```sql
CREATE TABLE lists (
  id        TEXT PRIMARY KEY,  -- GUID (even for daily lists)
  name      TEXT NOT NULL,
  type      TEXT NOT NULL,     -- 'daily' or 'custom'
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE items (
  id        TEXT PRIMARY KEY,
  list_id   TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  text      TEXT NOT NULL,
  status    TEXT NOT NULL DEFAULT 'todo',  -- 'todo' | 'inprogress' | 'done'
  size      TEXT,                          -- 'small' | 'medium' | 'large' | NULL
  duration  TEXT,                          -- free-text, e.g. "30m", "1h"
  notes     TEXT,
  position  INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
```

- Daily lists use `type = 'daily'` with a user-visible date name but a GUID `id`. The app determines "today's list" by checking if a daily list exists with today's date name — if not, no list is shown for today until the user adds an item (which creates the list on demand).
- Custom lists use `type = 'custom'`.
- `position` enables ordering items within a list.
- `settings` stores app state (active list ID, sidebar visibility, etc.).

### List Discovery

Daily lists are identified by their `name` being a date string. The app associates the current date with the relevant list for the "today" concept. Custom lists are explicitly created by the user.

---

## Features

### Today's List

On startup, the app checks for a daily list matching today's date. If it exists, that list becomes active. If no items have been added today, no daily list exists yet — the app shows an empty state prompting the user to add their first item.

### Creating Items (Quick Add)

Press `a` → type text → `Enter`. Item is added to the current list as `todo`, no size, appended at the bottom. No modal — instant capture.

### Editing Items

`Enter` on a selected item opens the edit modal:

- **Text** (required, single line input)
- **Status** — cycle `todo` → `inprogress` → `done` → `todo`
- **Size** — cycle `none` → `small` → `medium` → `large` → `none`
- **Duration** — free-text input (e.g. "30m", "1h", "15min")
- **Notes** — multi-line textarea
- `Tab`/`Shift+Tab` to navigate between fields
- `Enter` to save, `Esc` to cancel

### Inline Status Change

- `d` — mark selected item done
- `i` — mark selected item in-progress
- `r` — reset selected item to todo

### Deleting Items

`Delete` removes the selected item. No confirmation in v1 to keep friction low.

### Pull Items from Other Lists

Press `p` → list picker modal shows all other lists → select a list → its items appear → `Space` to toggle selection → `Enter` to pull selected items into the current list.

Pulled items are **copied** (not moved) to the current list. The originals remain in their source list.

### Browsing Lists

Press `l` → list picker modal → select target list → becomes active. Or navigate sidebar with `j/k` and `Enter`/`→` to switch.

### Creating Custom Lists

From the list picker or sidebar: `c` → type name → `Enter` → list is created and becomes active.

### Sidebar

Toggle with `Tab`. Shows:
1. Daily lists, sorted by date descending (most recent first)
2. Custom lists, sorted alphabetically
3. Active list highlighted

---

## Navigation & Keybindings

### Default (Browsing Items)

| Key | Action |
|-----|--------|
| `a` | Add new item (quick capture) |
| `Enter` | Edit selected item |
| `d` | Mark selected item done |
| `i` | Mark selected item in-progress |
| `r` | Reset selected item to todo |
| `Delete` | Remove selected item |
| `p` | Pull items from another list |
| `j` / `↓` | Move selection down |
| `k` / `↑` | Move selection up |
| `Tab` | Toggle sidebar |
| `l` | Switch active list |
| `q` | Quit |

### Modal Context

When a modal is open, the action bar switches to modal-appropriate shortcuts. `Esc` always dismisses the current modal. `Enter` confirms.

---

## Project Structure

```
src/
  index.ts             — entry point: createCliRenderer, mount App
  db.ts                — SQLite layer (open, migrate, CRUD)
  state.ts             — app state (activeListId, sidebarVisible, items)
  types.ts             — shared types (Item, List, Status, Size)
  components/
    App.ts             — root layout: sidebar + list + action bar
    Sidebar.ts         — list browser panel
    ListView.ts        — item list with selection
    ActionBar.ts       — context-sensitive shortcut bar
    ItemEditModal.ts   — edit item overlay
    ListPicker.ts      — list selection modal (switch/browse/create)
    PullItemsModal.ts  — pick items from another list to pull in
```

---

## Non-Goals for v1

- AI features (task breakdown, research, etc.)
- CLI API (`imp add ...`, etc.)
- Startup carry-forward prompt (manual pull covers this)
- Reordering items via keyboard (position is set on insert; reordering deferred)
- Syncing between machines
- Calendar integration
- Delete confirmation (keep it fast: one press, it's gone)
- Item due dates or reminders
- Color themes/customization

---

## Error Handling

DB failures surface as a brief status message in the action bar area (toast-style). The app should not crash on a DB error. Error surface is small: DB locked, disk full, migration failure. Network errors don't apply (all local).

---

## Testing

- **DB layer** — plain unit tests without TUI dependencies
- **Components** — OpenTUI's `TestRenderer` + `mockKeys`/`mockMouse` for rendering and interaction tests
- **No** integration tests requiring a real terminal

---

## Dependencies

| Package | Purpose |
|---------|---------|
| `@opentui/core` | TUI framework (already installed) |
| `bun:sqlite` | SQLite driver (built into Bun, no package needed) |
| `crypto.randomUUID()` | GUID generation (built-in) |
