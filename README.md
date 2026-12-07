# Tars WhatsApp 3.0 — Settings, Templates & Campaigns redesign

Three areas, one spec: [`docs/HANDOFF.md`](docs/HANDOFF.md) (Part A numbers ·
Part B templates · Part C campaigns).

- **Settings → Channels → WhatsApp** — numbers list, number panel, connect,
  move agent, remove. → Part A
- **Campaigns → Templates** — templates list, template page, create / edit /
  duplicate / add language, delete. → Part B
- **Campaigns** (`#/campaigns`) — list, create (side sheet, Audience or Webhook),
  Audience campaign page with analytics, and the rebuilt Webhook campaign page. → Part C

```bash
python3 serve.py          # then open http://localhost:4321
```

No install, no build — plain HTML, CSS and JS. Data is fake and in memory
(reload resets it). The **grid icon at the bottom-left** jumps between states — it shows only the
states of the section you're in (WhatsApp settings, Templates or Campaigns).

## Building from it

**Read [`docs/HANDOFF.md`](docs/HANDOFF.md) first.** Every rule, written from the
code: the three-status model and how staging's statuses map onto it, the table
(columns, tabs, filter, sort, row menu), the agent picker and the one-agent
rule, move agent, the detail panel (alerts, Setup, Activity, Connection, manual
save), tags, connect, remove, tokens, motion and accessibility.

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
| `#/templates` | Templates list |
| `#/templates/anime` | Template page (locked, 2 languages) |
| `#/templates/summer_sale` | Rejected template |
| `#/templates/new` | Create template |

[`CHANGELOG.md`](CHANGELOG.md) lists design changes for engineering, newest
first. [`docs/AUDIT.md`](docs/AUDIT.md) is the UX audit of staging that this
redesign answers.

## Layout

```
index.html        app shell: Tars icon rail + Settings sidebar, overlay root, prototype state bar
styles.css        all styles; tokens in :root at the top. Later blocks override earlier ones.
app.js            WhatsApp settings: data, rendering and interactions (hash-routed)
templates.js      Campaigns → Templates
campaigns.js      Campaigns (list, create sheet, segment + API campaign pages)
serve.py          local server with caching off
docs/
  HANDOFF.md      the full spec — Part A numbers · Part B templates · Part C campaigns
  TEMPLATES.md    pointer to HANDOFF.md Part B
  CAMPAIGNS.md    pointer to HANDOFF.md Part C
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
