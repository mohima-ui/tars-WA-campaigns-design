# WhatsApp numbers — handoff

**Settings → Channels → WhatsApp**: the page where a workspace connects its
WhatsApp numbers, picks the agent that replies on each, and keeps an eye on
their health. Built by Harsh on staging; this is the redesign of it.

Written against the code:

- **The prototype** — `index.html`, `styles.css`, `app.js`. Run
  `python3 serve.py`, open <http://localhost:4321>. **Local only** — not
  deployed. Data is fake and in memory; reload resets it.
- **Staging** is what this was audited against (findings in
  [`AUDIT.md`](AUDIT.md)). Every "staging had" below is from staging as of
  1 Dec 2026.

Where this document and the code disagree, the code is right and this is a bug
report. The list, panel, connect, move and remove flows are reviewed; §8
(Activity) depends on data we haven't confirmed (§11).

Templates, campaigns and the bot-level *Distribute → WhatsApp* view are the next
rounds and aren't in this file.

---

## 0. Start here

1. `python3 serve.py`, open <http://localhost:4321>. Click a row to open its
   panel. The **grid icon bottom-left** jumps between states; every state also
   has a URL (§9).
2. **§1 is the status model** — everything else (tabs, sort, alerts, tooltips)
   hangs off it. Read it first.
3. **§2–§3 are the page and the table, §4–§5 the agent rules, §6 the panel,
   §7 connect and remove, §10 accessibility, §11 what's still open.**

**Vocabulary.** A *number* is a WhatsApp phone number connected to the
workspace. Its *agent* is the Tars bot that replies on it. *Name* is the
team-only nickname — staging called it **alias**; renamed because "alias" is
jargon and the panel already said "Name". *Tags* are team-only labels — staging
had them as free text with colours. *Verified name* is what customers see, set
in Meta.

---

## 1. Status — three, not many

Every number has exactly **one** status. The status is the **impact**; the
cause is the **reason** shown with it.

| Status | Pill (bg / text) | Means |
|---|---|---|
| **Can't send** | `#FEECEB` / `#B42318` | Blocked now. Campaigns from it are paused; customer messages get no reply |
| **Action needed** | `#FFF4E5` / `#8A4B06` | Works today, will break if nobody acts |
| **Working** | `#E8F6EE` / `#1B7340` | Fine |

Pills: 11.5px medium, 1×7 padding, full radius, always vertically centred
with whatever sits beside them.

**Staging → now** (`ISSUES` in `app.js`):

| Staging showed | Now | Reason |
|---|---|---|
| Access expired · Sending stopped | **Can't send** | Facebook access expired |
| Needs attention · Meta couldn't register it | **Can't send** | Meta couldn't register this number |
| Access expiring · Automatic refresh failed | **Action needed** | Access expires in 3 days |
| Healthy · Setup incomplete — contact support | **Action needed** | Setup incomplete on 360dialog *(staging contradicted itself)* |
| Healthy | **Working** | — |
| Healthy, no agent | **Working** | Ready — no agent assigned *(§11.8)* |

A new error from Meta or 360dialog maps into one of the three. The UI never
grows a fourth status.

---

## 2. The page

| Part | Spec |
|---|---|
| Shell | Tars icon rail 52 + Settings sidebar 168 (**white**), WhatsApp active (`#F1ECFB` / `#632E9B`). Page `#FCFCFC` |
| Title | "WhatsApp", 20px semibold. Under it, 13px `#62626C`: "Numbers your agents reply on and your campaigns send from." |
| Sync | "Synced from Meta 2 min ago · **Sync now**" — 12px text, "Sync now" a purple link. *Staging had a "Sync from Meta" button* |
| Connect | **+ Connect number**, primary, 36 tall, `#632E9B`, hover `#52267F` |
| Tabs | All numbers · Can't send · Action needed · Working — 32 tall, a 8px status dot and a live count each. Selected: `#F1ECFB` fill, `#CDB9F0` edge, purple text |
| Search | 32 tall, 240 min, placeholder "Search numbers or tags". Matches name, phone, agent, tag |
| Filter | one menu (§3.3). Active: purple, "Filter · N" |
| Sort by | one menu (§3.3). Shows the choice: "Sort by: Status" |

**Removed from staging:** the grey "3 numbers can't send until they're
reconnected" banner and its "Show them" button — the tabs and the default sort
do that job.

---

## 3. The table

Same structure as staging: **Number · Agent · Status · ⋯**. White card, 1px
`#ECEBEB`, 12px radius.

| Part | Spec |
|---|---|
| Columns | `minmax(280px,1fr) 230px 200px 48px`, 16px gap |
| Header row | `#F4F4F5`, top corners rounded to the card (11px), 12px medium `#6E6E77`. "Status" centred |
| Row | 14×16 padding (~60 tall), 1px `#F1F0F0` between. Hover `#FBFAFA`. **Click anywhere opens the panel** |
| Number cell | Name 13px medium (truncates) + tag chips (11px, 1px `#E3E2E2`, 5px radius). Line 2, 12px `#6B6B74`: `phone · provider · N campaigns` / "No campaigns" |
| Agent cell | dropdown-style box, 32 tall, 8px radius, 1px `#E3E2E2`: initial tile (20, `#F1ECFB`) + name + ⇅. **No agent:** dashed `#C9B8EC`, `#FBF9FF` fill, purple "+ Assign agent". Click → picker (§4), **applies at once** |
| Status cell | the pill only, centred. Hover/focus → tooltip (§3.2) |
| ⋯ | 32×32 icon button → row menu (§3.4) |
| Footer | "Showing 1–N of N" · "Rows per page [50]" (custom select, 30 tall) · ‹ 1 › (28) |
| New number | pinned to the top, purple **New** badge (10.5px semibold, `#F1ECFB`), row fades from `#F3ECFC` over 2.4s |

*Staging had:* a live `<select>` per row whose "Not connected" looked like a
chosen value; the status reason as always-visible text; a colour square before
each name.

### 3.1 Default order
**Sort by: Status** — Can't send, then Action needed, then Working. No group
heading rows (staging has none either).

### 3.2 Status tooltip
Dark `#1F1F24`, 260 wide, 8px radius, centred **above** the pill with a 6px
arrow. Bold reason, one line of detail, the fix in `#C9B3EE` ("Reconnect →").
Hover and keyboard focus. None on Working, except "Ready — no agent assigned".

### 3.3 Filter and Sort menus
Popover, 250 wide, max 440 tall, scrolls.

| Menu | Options (default **bold**) |
|---|---|
| Filter → Provider | **Any** · Meta · 360dialog — radios, count each |
| Filter → Agent | **Any** · Has an agent · No agent — radios, count each |
| Filter → Tags | checkboxes, every workspace tag, count each. Any-of |
| Filter footer | "Clear all filters" (only when one is on) |
| Sort by | **Status** "Most urgent first" · Name A–Z · Recently added · Daily limit · Most used |

Filter stays open while you pick; Sort closes on a pick. Nothing matches →
"No numbers match these filters" + **Clear filters**.

### 3.4 Row ⋯ menu
200 wide, opens under the ⋯ right-aligned to it, flips up if no room. Click
outside or ⋯ again closes.

| Item | Does |
|---|---|
| View details | opens the panel |
| Copy number | copies; toast "Number copied" |
| Copy API key | copies; toast "API key copied" — *staging has this* |
| Check delivery | toast "Checking delivery…" → "Delivery OK · {name} can send messages" or "Delivery failing · {reason}" — *staging has this* |
| Remove number | red, under a divider → §7.2 |

---

## 4. Agent picker

**One agent replies on one number at a time** (staging's rule; §11.7).

Popover 280 wide, search field at the top ("Search agents").

| Group | Rows |
|---|---|
| CURRENT | the number's agent, ✓ in purple |
| AVAILABLE | agents on no number |
| ON ANOTHER NUMBER | agent + "Moves from {number}" → **Move agent** (§5) |
| (divider) | **Disconnect agent**, red — only if the number has one |

From the **table** a pick applies at once. From the **panel** it's a draft
until Save (§6.5).

---

## 5. Move agent

Opens when the picked agent already replies on another number. Width 460,
centred.

```
Move Support Bot?                                            ×
An agent can only reply on one number at a time.

           (S) Support Bot
     [ Support IN ]  →  [ Promotions ]

 ⚠ Support IN will be left without an agent
   3 campaigns send from it · Show details ⌄

                                         Cancel   [ Move agent ]
```

| Part | Spec |
|---|---|
| Graphic | `#FAF9F9` box, 1px `#ECEBEB`, 12px radius. Agent name semibold with its initial tile; under it the old number (white pill, grey, **struck through**) → the new one (`#F1ECFB`, purple, medium) |
| Summary | amber box `#FFF4E5`, 10px radius: ⚠ + "**{old number}** will be left without an agent"; line 2 (12px amber): "N campaigns send from it · **Show details** ⌄" |
| Details | collapsed by default, opens with a height ease. Two lists, grey uppercase 11.5 headings, 4px grey bullets, no bold: |
| ↳ What changes | "{agent} stops replying on {old}" · "{agent} starts replying on {new}" · "{previous agent} stops replying on {new}" *(if it had one)* · grey: "{old} won't reach any agent until you **connect one**" — *connect one* in purple, opens a mini picker of the freed agent + available agents |
| ↳ Affected campaigns | "{name} · {type}" (type grey), max 3, then "+N more" |
| Replacement picked | the summary turns green `#E8F6EE`: ✓ "**{agent}** will reply on {old}" · Change · Remove · Show details; the "won't reach" line is replaced by "{agent} moves from {new} to {old}" |
| Confirm | "Move agent" → toast "{agent} moved to {number}" + **Undo** (6s) — restores every assignment, incl. the replacement |

"Affected campaigns" = campaigns **sending from the number being left** —
replies arrive on the sending number, and it won't have an agent (§11.3).

*Staging had:* four dense bullets with wrapping phone numbers, an amber text
warning, and "Replies to these webhook campaigns can be interrupted" without
saying which number.

---

## 6. The number panel

480 wide, from the right, over a `rgba(24,18,38,.32)` scrim.

### 6.1 Header
Name 18px semibold + status pill (centred) · ×. Line 2 (12px grey): phone ·
copy icon · "via {provider}". Tabs **Overview** · **Connection** — active purple
with a 2px underline.

### 6.2 Problem alert (Overview, only when the status isn't Working)

Rounded card, 10px radius, 12×14 padding. Solid round icon, title and text in
the alert's colour, white outlined button, secondary as a text link.

| Part | Action needed | Can't send |
|---|---|---|
| Background / edge | `#FFF9EC` / `#F6E3BF` | `#FEF3F2` / `#F8D3CF` |
| Icon | 20 disc `#D97706`, white **!** | 20 disc `#D92D20`, white **×** |
| Title (13px semibold) | `#9A5208` | `#B42318` |
| Text (12px, up to 3 lines) | `#B98A4F` | `#CF7B72` |
| Button (32 tall, white) | text `#B45309`, edge `#F3D19E`; hover `#FFF3DB` | text `#C0271B`, edge `#F5B5AE`; hover `#FEE4E2` |
| Link (12px, underlined) | `#9A5208` | `#B42318` |

| Cause | Title | Text | Button | Link |
|---|---|---|---|---|
| expired | Facebook access expired | Access ended on 28 Nov, so Meta stopped accepting messages from this number. | Reconnect with Facebook | Why did this happen? |
| verify | Meta couldn't register this number | Meta needs this number verified again before it can send. Verify it in WhatsApp Manager, then try again. | ⟳ Sync from Meta | WhatsApp Manager ↗ |
| expiring | Access expires in 3 days | Automatic refresh failed. Refresh now so sending isn't interrupted. | Refresh access | — |
| setup | Setup incomplete on 360dialog | 360dialog still needs a step from you. Sending works for now but may stop. | Finish setup on 360dialog ↗ | Contact support |

The **verify** copy and actions are staging's, word for word.

### 6.3 Overview — Setup
Heading "Setup" 13px semibold. Rows: label 110 wide (`#7A7A83`) + control.

| Row | Control |
|---|---|
| Agent | the table's dropdown box (36 tall) → picker (§4) |
| Name | text input, 36 tall, max 30, placeholder "e.g. Support IN". "N/30" shows inside the field **only while focused** |
| Tags | tag field (§6.6). Under it, right-aligned 11px: "N of 5" / "Max 5 tags" |

### 6.4 Overview — Activity *(depends on §11.1–11.2)*
Heading "Activity". Three cards in a row, 1px `#ECEBEB`, 10px radius: label
12px grey, value 14px semibold.

| Card | Value |
|---|---|
| Quality rating | ● High / ● Medium / "Not rated" |
| Daily limit | "1,000 people" / "—" |
| Campaigns | count + **Hide ⌃ / View ⌄** (purple). Open by default |

Under it, the campaign list: name (medium), type line (grey), pill (Active /
Scheduled / Paused), ›. Each row opens the campaign page (placeholder until the
campaigns round).

No divider lines between Setup and Activity — spacing only.

### 6.5 Save — manual, as on staging

Agent, Name and Tags are a **draft** until saved. Footer, sticky at the bottom,
1px top edge: `[state]  Discard  [Save changes]`.

| When | State text | Buttons |
|---|---|---|
| Opened, nothing changed | — | both disabled (40%) |
| Any change | **Unsaved changes**, amber | enabled |
| ×, scrim or Esc with changes | **Save or discard your changes first**, red; footer shakes (350ms); panel stays open | enabled |
| Save clicked | button: spinner + "Saving…" (400ms) | locked |
| Saved | **✓ All changes saved**, green, fades after 2.5s | disabled |

- Changing something back to how it was returns to "nothing changed".
- **The panel stays open after saving.**
- Saved agent is on another number → **Move agent** opens first; Cancel or
  confirm returns to the panel.

*Staging had:* Agent applied instantly ("Changes apply right away") while Name
and Tags waited for Save, and "All changes saved" showed next to an active
Discard.

### 6.6 Tags

| Part | Spec |
|---|---|
| Field | chips + inline input, 36 min tall, 8px radius; focus ring `#EDE6FA`. Input placeholder **purple** medium: "Choose or create a tag" (none yet) / "Add tag" |
| Chips | 12px, `#F6F5F5`, 1px `#E6E5E5`, × to remove |
| Menu | under the field: "WORKSPACE TAGS", tags not on this number, filtered as you type |
| Create | text that isn't a tag → **Create "VIP"** (purple +). Joins the workspace list; toast "Tag "VIP" created". Case-insensitive, no duplicates |
| Keys | ↑ ↓ move · Enter or comma add · Backspace on empty removes the last · Esc closes |
| Limits | staging's: **5 tags × 30 characters** |

No tag colours — grey everywhere (§11.5).

### 6.7 Connection tab
Label/value rows (label 140, grey; value dark grey).

| Row | Value |
|---|---|
| Provider | Meta / 360dialog |
| Verified name | the name, or grey "Not set yet — customers see the phone number" |
| Business account | WABA name |
| Phone number ID | id + copy |
| Facebook access *(Meta)* / API key *(360dialog)* | pill (Working / Expires in 3 days / Expired) + **Refresh access** / **Update key** |

**360dialog only:** "Manage connection on 360dialog — Billing, display name and
number settings live there." + **Open ↗** (§11.4).

**Remove number** card: `#FFF8F7`, 1px `#F3D2CE`, 12px radius. Title red;
text "Disconnects {agent} and pauses **N campaigns**. Approved templates stay
in Meta."; solid button `#C23A2C` (hover `#AE2F22`, pressed `#99281C`), white
text → §7.2.

*Staging had* the Danger zone on the General tab with the everyday edits.

### 6.8 Motion

| | Duration | Curve |
|---|---|---|
| Panel in | 190ms | `cubic-bezier(.22,1,.36,1)`, `translateX(100%)` → 0 |
| Panel out | 140ms | `cubic-bezier(.55,0,.75,.4)`, 0 → `translateX(100%)` |
| Scrim | 160ms in / 140ms out | fade |

Transform only — the panel never fades. A re-render while open doesn't replay
the entrance. Reduced motion → instant.

**Removed from staging's panel:** the colour picker, per-tag colours, the
"Only your team sees these" line under Identity, the Danger zone on General.

---

## 7. Connect and remove

### 7.1 Connect number
One modal, 600 wide, centred.

| Step | Spec |
|---|---|
| Choose | "Connect WhatsApp number" / "Choose how you want to connect it." Two cards **side by side**, **Direct (Meta) selected** on open. Card: icon + name, a line, a divider, a grey line. Selected: 1px purple edge + ring, `#FCFAFF` |
| ↳ Direct (Meta) | "Sign in with Facebook" · "Needs admin access to your Meta Business account" |
| ↳ 360dialog | "Connect with an API key" · "Needs an API key from your 360dialog account. Tars bills you." |
| 360dialog key | picking 360dialog **slides the field open under the cards** (280ms height ease, no re-render). Label "API key" + right hint "360dialog · Account · API keys ↗". Placeholder "Paste the key from your 360dialog account". Under it: "Tars reads the number from the key. No 360dialog number yet? Create one first ↗" |
| Footer | Cancel · **Continue with Facebook** (Meta) / **Check key** (360dialog — disabled until typed; "Checking…" spinner; error in red under the field) |
| Connected | green card: ✓ "+44 7700 900123", "Verified name: Tars UK · 360dialog". **Name** ("Only your team sees this. Customers see the verified name.") and **Agent** ("Choose an agent (optional)"). Skip · **Done** |

The new number lands pinned at the top with **New** (§3).

*Staging had:* two steps with a separate Continue, "Facebook sign-in isn't set
up here" as the Meta card's description, hint text that wasn't a link, and no
step to name the number or give it an agent.

### 7.2 Remove number
From the row ⋯ or the Connection tab. 460 wide.

```
Remove Onboarding?                                       ×
+1 555 481 7791 · via Meta

WHAT CHANGES
 • Support Bot stops replying on this number        (if it has an agent)
 • 2 campaigns sending from it will be paused       (if it has any)
 • Approved templates stay in Meta
 • You can connect this number again later
CAMPAIGNS THAT WILL BE PAUSED
 • Welcome series · Audience

                                Cancel   [ Remove number ]
```

Confirm (solid `#C23A2C`) → toast "{name} removed" + **Undo** (6s, back in the
same position). Last number removed → empty state.

### 7.3 Empty state
Dashed card: chat icon on `#F1ECFB`, "Connect your first WhatsApp number",
"Your agents reply to customers on it, and your campaigns send from it. It
takes about 2–5 minutes.", **Connect number**, then three steps — Connect ·
Assign an agent · Send campaigns.

---

## 8. Text and colour rules

- **Black** (`#1F1F24`) only for titles, section headings and key values.
  Labels and descriptions are grey (`#7A7A83`); campaign names and field values
  dark grey (`#3B3B44`).
- Poppins 400 / 500 / 600. Page title 20, panel title 18, headings 13, body
  13, secondary 12, pills 11.5.
- Controls: primary 36, toolbar 32, small buttons 28–30, inputs 36–40. Radius
  8 (controls), 10–12 (cards), full (pills).
- Helper text under fields `#8E8E96`.

---

## 9. Routes

| URL | Screen |
|---|---|
| `#/` | Numbers list |
| `#/empty` | Empty state |
| `#/number/:id` · `…/connection` | Panel — Overview · Connection |
| `#/connect/1` · `#/connect/3` | Connect — choose · connected |
| `#/move` | Move agent |
| `#/remove/:id` | Remove number |
| `#/campaign/:slug/:numberId` | Campaign page placeholder |

Sample ids: `onb` can't send (access expired) · `test` can't send (Meta
couldn't register) · `promo` action needed (expiring) · `coll` action needed
(360dialog setup) · `sup` working · `sales` working, no agent.

---

## 10. Accessibility (WCAG 2.2 AA)

| Element | Contrast |
|---|---|
| White on accent `#632E9B` (primary buttons) | 8.8 : 1 |
| Accent on `#F1ECFB` (selected tab, avatars) | 7.6 : 1 |
| Pills — Can't send / Action needed / Working | 5.8 / 6.3 / 5.3 : 1 |
| Label grey `#62626C` on white | 6.0 : 1 |
| Table header `#6E6E77` on `#F4F4F5` | 4.6 : 1 |
| Alert titles — amber / red | 5.6 / 6.0 : 1 |
| Alert buttons — amber / red text on white | 5.0 / 5.9 : 1 |
| White on Remove `#C23A2C` | 5.3 : 1 |

**Below AA, by design request — fix before shipping:**

| Element | Now | To pass |
|---|---|---|
| Alert text `#B98A4F` / `#CF7B72` | 2.9 : 1 | step toward the title colour (`#9A5208` / `#B42318`) |
| Panel labels `#7A7A83` on white | 4.3 : 1 | `#6E6E77` |
| Helper text `#8E8E96` | 3.3 : 1 | `#7A7A83` at ≥ 14px, or `#6E6E77` |

- Every control is a real `<button>`, `<a>` or `<input>`; icon buttons have
  `aria-label`. Tabs use `role="tab"`, menus `role="menu"`, the connect cards
  `role="radio"`, alerts `role="status"`, remove `role="alertdialog"`.
- Status tooltips and info open on keyboard focus too.
- Esc closes menus, then the panel (blocked if unsaved).
- Reduced motion: panel, collapses and shimmer go instant.

---

## 11. Still open

1. **Quality rating and daily limit.** Do Meta's and 360dialog's APIs give us
   both per number? If not, drop those two cards (keep Campaigns).
2. **Campaigns per number.** Can we list audience, webhook *and* use-case
   campaigns? Staging's move dialog only showed webhook ones.
3. **Move → affected campaigns.** Campaigns sending from the number (designed),
   or campaigns linked to the agent? Staging's names (`hs_test_…`) hint at the
   second.
4. **360dialog "Manage connection".** Opens the 360dialog Hub (designed as
   that), or an in-app dialog? If it's just updating the key, remove the
   section — **Update key** already does it.
5. **Tags.** (a) suggest tags already used in the workspace — frontend only, or
   (b) a real workspace tag table + migration (rename, delete, Manage tags).
   Prototype behaves like (a) plus create. And: keep tag colours?
6. **Number colour.** Used anywhere outside this page (inbox, campaign picker)?
   Removed here; bring back quieter if yes.
7. **One agent per number** — platform limit or product choice?
8. **No agent** — stays *Working*, or counts as *Action needed*?

---

## 12. Where things are

```
index.html        shell: Tars rail + Settings sidebar, overlay root, prototype state bar
styles.css        everything visual; tokens in :root. Later blocks override earlier ones —
                  read bottom-up for the final values
app.js
  ISSUES          alert + tooltip copy per cause; statusOf()
  numbers         sample data
  listView()      toolbar + table; rowHTML() a row
  openMenu()      Filter / Sort; openRowMenu() + rowAction() the ⋯ menu
  openPicker()    agent picker (draft mode inside the panel)
  moveHTML()      move agent; case 'do-move'
  drawerHTML()    the panel — alert, Setup, Activity, Connection
  draftOf()       manual save: isDirty(), footHTML(), case 'save'
  tagOptions()    tag field: addTag(), keys
  connectHTML()   connect; primaryBtn()
  removeHTML()    remove; case 'do-remove'
  closeDrawer()   slide-out
serve.py          local server, caching off
docs/AUDIT.md     what was wrong on staging
CHANGELOG.md      changes for engineering, newest first
```
