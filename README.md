# Tars WhatsApp 3.0 — Settings redesign

The redesign of **Settings → Channels → WhatsApp**: the numbers list, the number
detail panel, connecting a number, moving an agent and removing a number.

```bash
python3 serve.py          # then open http://localhost:4321
```

No install, no build — plain HTML, CSS and JS. Data is fake and in memory
(reload resets it). The **grid icon at the bottom-left** jumps between states.

## Building from it

**Read [`docs/HANDOFF.md`](docs/HANDOFF.md) first.** Every rule, written from the
code: the three-status model and how staging's statuses map onto it, the table
(columns, tabs, filter, sort, row menu), the agent picker and the one-agent
rule, move agent, the detail panel (alerts, Setup, Activity, Connection, manual
save), tags, connect, remove, tokens, motion, and the eight decisions still
open.

Then click through the prototype — every screen has its own URL:

| | |
|---|---|
| `#/` | Numbers list |
| `#/number/coll` | Detail panel with an *Action needed* alert |
| `#/number/test` | Detail panel with a *Can't send* alert |
| `#/connect/1` | Connect number |
| `#/move` | Move agent |
| `#/remove/onb` | Remove number |
| `#/empty` | Empty state |

[`CHANGELOG.md`](CHANGELOG.md) lists design changes for engineering, newest
first. [`docs/AUDIT.md`](docs/AUDIT.md) is the UX audit of staging that this
redesign answers.

## Layout

```
index.html        app shell: Tars icon rail + Settings sidebar, overlay root, prototype state bar
styles.css        all styles; tokens in :root at the top. Later blocks override earlier ones.
app.js            data, rendering and interactions (hash-routed)
serve.py          local server with caching off
docs/
  HANDOFF.md      the spec
  AUDIT.md        UX audit of staging
CHANGELOG.md      design changes for engineering
```

## Where to look in `app.js`

| Thing | Where |
|---|---|
| Sample data, statuses, alert copy | `ISSUES`, `numbers`, `AGENTS` at the top |
| Status of a number | `statusOf()` |
| Table | `listView()`, `rowHTML()` |
| Detail panel | `drawerHTML()` — Overview + Connection |
| Manual save | `draftOf()`, `isDirty()`, `footHTML()`, `case 'save'` |
| Agent picker / move | `openPicker()`, `moveHTML()`, `case 'do-move'` |
| Tags | *Tag field* section — `tagOptions()`, `addTag()` |
| Connect | `connectHTML()` |
| Remove | `removeHTML()`, `case 'do-remove'` |
| Row ⋯ menu | `openRowMenu()`, `rowAction()` |
