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
report.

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
   §7 connect and remove, §8 visual rules, §10 accessibility, §11 where things are in the code.**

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
| Healthy, no agent | **Working** | Ready — no agent assigned *(it can still send; the Agent column shows + Assign agent)* |

A new error from Meta or 360dialog maps into one of the three. The UI never
grows a fourth status.

---

## 2. The page

| Part | Spec |
|---|---|
| Page title | "WhatsApp · Tars (redesign prototype)" (browser tab) |
| Shell | Tars icon rail 52 (`#FCFCFC`, logo tile `#F5A23B`; icons Inbox · Campaigns · Contacts / Agents · Knowledge · Tools / Analytics; bottom "Toggle panel" and avatar "M" on `#2C8C9C`) + Settings sidebar 168 (**white**): ACCOUNT (Profile) · WORKSPACE (Organization, Privacy, Reports, Integrations, Billing, Audit log) · CHANNELS (WhatsApp, active `#F1ECFB` / `#632E9B`). Page `#FCFCFC` |
| Title | "WhatsApp", 20px semibold. Under it, 13px `#62626C`: "Numbers your agents reply on and your campaigns send from." |
| Sync | "Synced from Meta 2 min ago · **Sync now**" — 12px text, "Sync now" a purple link. *Staging had a "Sync from Meta" button* |
| Connect | **+ Connect number**, primary, 36 tall, `#632E9B`, hover `#52267F` |
| Tabs | All numbers · Can't send · Action needed · Working — 32 tall, 0×10 padding, 6 gap, 8px radius; white, 1px `#E3E2E2`, `#3B3B44`. An 8px dot (All `#632E9B`, Can't send `#D92D20`, Action needed `#E08A12`, Working `#22A05A`) and a live count (12px `#6B6B74`). Selected: `#F1ECFB` fill, `#CDB9F0` edge, purple text, 500 |
| Search | 32 tall, 240 min, placeholder "Search numbers or tags". Matches name, phone, agent, tag |
| Filter | one menu (§3.3). 32 tall, 8px radius, 1px `#E3E2E2`. Active: `#F1ECFB` fill, `#CDB9F0` edge, purple 500, "Filter · N" |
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
| Header row | 10×16 padding (39 tall), `#F4F4F5`, top corners rounded to the card (11px), 12px medium `#6E6E77`. "Status" centred |
| Row | 14×16 padding (70 tall with the two-line number cell), 1px `#F1F0F0` between. Hover `#FBFAFA`. **Click anywhere opens the panel** |
| Number cell | Name 13px medium (truncates) + tag chips (11px, 1px `#E3E2E2`, 5px radius). Line 2, 12px `#6B6B74`: `phone · provider · N campaigns` / "No campaigns" |
| Agent cell | dropdown-style box, 32 tall, 8px radius, 1px `#E3E2E2` (hover `#CFCDCD`): initial tile (20, `#F1ECFB`, purple 10.5px/600, 5px radius) + name + ⇅. **No agent:** dashed `#C9B8EC` (no hover change), `#FBF9FF` fill, purple "+ Assign agent". Click → picker (§4) |
| Status cell | the pill only, centred. Hover/focus → tooltip (§3.2) |
| ⋯ | 32×32 icon button → row menu (§3.4) |
| Footer | "Showing 1–N of N" · "Rows per page [50]" (custom select, 30 tall) · ‹ 1 › (28) |
| New number | pinned to the top, purple **New** badge (10.5px semibold, `#F1ECFB`, 5px radius, 1×6 padding), row fades from `#F3ECFC` over 2.4s |

*Staging had:* a live `<select>` per row whose "Not connected" looked like a
chosen value; the status reason as always-visible text; a colour square before
each name.

### 3.1 Default order
**Sort by: Status** — Can't send, then Action needed, then Working. No group
heading rows (staging has none either).

### 3.2 Status tooltip
Dark `#1F1F24`, 260 wide, 8px radius, 10×12 padding, 12px `#EDEDF0`, shadow
0 8px 24px rgba(0,0,0,.18), centred 8px **above** the pill with a 6px arrow; fades in 120ms rising 4px. Content: bold
reason (white, 600), the full detail sentence (§6.2, wraps to 2–3 lines), then the fix in
`#C9B3EE` (500): "Reconnect →" · "Verify in Meta →" · "Refresh access →" · "Finish
setup →". The tooltip is informational — it isn't clickable; the row click
opens the panel. Hover and keyboard focus (pill is focusable). Working: none,
except no agent → "**Ready — no agent assigned**" / "Assign an agent so
customers get replies." with no fix line.

### 3.3 Filter and Sort menus
Popover, 250 wide, max 440 tall, scrolls.

| Menu | Options (default **bold**) |
|---|---|
| Filter → PROVIDER | **Any** · Meta · 360dialog — radios; count on Meta / 360dialog (not on Any) |
| Filter → AGENT | **Any** · Has an agent · No agent — radios; count on the two options (not on Any) |
| Filter → TAGS | checkboxes, every tag used on any number, A–Z (ignoring capitals), count each; none → "No tags yet". A number matches if it has **any** ticked tag |
| Filter footer | "Clear all filters" (purple, only when a filter is on). Clears filters, **not** the search |
| SORT BY | **Status** (sub-line "Most urgent first, grouped") · Name A–Z · Recently added · Daily limit · Most used |

- Menus: 10px radius, 1px `#ECEBEB`, shadow 0 12px 32px rgba(24,18,38,.14), 6px
  padding; group labels 11px/600 `#62626C`, .04em; options 8px padding, 6px
  radius; counts and sub-lines `#6B6B74`.
- Counts in the Filter menu are over **all** numbers (they ignore search and
  other filters). Tab counts are **after** search and filters.
- Filter stays open while you pick; Sort closes on a pick. Clicking a trigger
  again closes its menu. Menus sit 6px under the trigger, kept 12px inside the
  window horizontally. **Clear all filters** also closes the menu.
- Sort ≠ Status → the Sort button turns purple like an active filter.
  Rules: Name = A–Z; Recently added = newest first; Daily limit = highest
  first; Most used = most campaigns first.
- **Clear** (purple 12px link) appears right of Sort when a search or any
  filter is on; it clears search, filters **and** resets the tab to All.
- Nothing matches → "No numbers match these filters." + **Clear filters** (does
  the same as Clear). Also shown for a status tab with 0 numbers. Footer then
  reads "Showing 0–0 of 0".

### 3.4 Row ⋯ menu
200 wide; two items, 13px `#3B3B44` with an icon each (eye, trash).
The ⋯ is labelled "More actions for {name}". Opens under the ⋯ right-aligned to it, flips up if no room. Click
outside or ⋯ again closes.

| Item | Does |
|---|---|
| View details | opens the panel |
| Remove number | red, under a divider → §7.2 |

---

## 4. Agent picker

**One agent replies on one number at a time** (staging's rule).

Popover 280 wide, search field at the top ("Search agents").

| Group | Rows |
|---|---|
| CURRENT | the number's agent, ✓ in purple |
| AVAILABLE | agents on no number |
| ON ANOTHER NUMBER | agent + "Moves from {number}" → **Move agent** (§5) |
| (divider) | **Disconnect agent**, red — only if the number has one |

- The search field is focused on open and filters options by name **and**
  sub-line (typing a number name finds the agent on it); group labels stay,
  "Disconnect agent" hides too if it doesn't match. No "no results" state.
  Clicking CURRENT just closes. Opens 6px under the box, kept inside the
  window; 120ms pop.
Same rule in the **table** and the **panel** — an agent change never happens
silently:

| Pick | What happens |
|---|---|
| An available agent, number has **no** agent | applies at once — toast "{agent} now replies on {name}" + **Undo** (nothing is lost) |
| An available agent, number **has** an agent | **Change agent** confirmation (§4.1) |
| **Disconnect agent** | **Disconnect** warning (§4.1) |
| An agent **on another number** | **Move agent** (§5) |

Confirmed changes apply immediately with **Undo** (6s) and return to where you
were (panel or list). Agent is **not** part of the panel's draft — Save covers
Name and Tags only (§6.5).

### 4.1 Change agent / Disconnect agent
460 wide, same frame as Move and Remove. Route `#/agent`.

```
Change agent on Support IN?                              ×
+91 87921 49773 · via 360dialog

WHAT CHANGES
 • Support Bot stops replying on Support IN
 • FAQ Bot starts replying on Support IN
 • Replies to its 3 campaigns go to FAQ Bot        (if it has campaigns)

                                   Cancel   [ Change agent ]
```

```
Disconnect Support Bot?                                  ×
+91 87921 49773 · via 360dialog

WHAT CHANGES
 • Support Bot stops replying on Support IN
 • Support IN won't reach any agent until you connect one     (grey)
 • Replies to its 3 campaigns won't be answered     (if it has campaigns)

                               Cancel   [ Disconnect agent ]   (solid red #C23A2C)
```

Confirm → toast "{new} now replies on {name}" / "{agent} disconnected from
{name}" + **Undo** → "Change undone". Cancel, ×, Esc, backdrop → back where you
came from, nothing changed.

**Dialogs over the panel.** Change agent, Disconnect, Move agent and Remove
opened from the panel appear **on top of it** — the panel stays in place under
a lighter scrim (`rgba(24,18,38,.18)` over the panel's own), and doesn't slide
again when the dialog closes; underneath it is `aria-hidden` and can't be
clicked. Opened from the table, they sit over the list.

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
| Summary | amber box `#FFF4E5`, 10px radius: ⚠ + "**{old number}** will be left without an agent"; line 2 (12px amber): "1 campaign sends from it" / "N campaigns send from it" · **Show details** ⌄ (underlined amber link, weight 500). No campaigns → just "Show details". Toggles to "Hide details", chevron turns 180° |
| Details | collapsed by default, opens with a height ease. Two lists, grey uppercase 11.5 headings, 4px grey bullets, no bold: |
| ↳ What changes | "{agent} stops replying on {old}" · "{agent} starts replying on {new}" · "{previous agent} stops replying on {new}" *(if it had one)* · grey: "{old} won't reach any agent until you **connect one**" — *connect one* in purple |
| ↳ connect one | mini picker "CONNECT TO {OLD NAME}": the freed agent ("Freed up from {new}") + available agents ("Available"). None → "No free agents right now." |
| ↳ Affected campaigns | "{name} · {type}" (type grey), max 3, then "+N more" |
| Replacement picked | the summary turns green `#E8F6EE`: ✓ "**{rep}** will reply on {old}" · Change · Remove · Show details. The "won't reach" line goes. If {rep} is the agent freed from {new}, its line becomes "{rep} moves from {new} to {old}"; if it's an available agent, a line "{rep} starts replying on {old}" is added. **Remove** goes back to no replacement |
| Confirm | "Move agent" → toast "{agent} moved to {new}" (+ " · {rep} now on {old}" with a replacement) + **Undo** (6s) — restores every assignment; then toast "Move undone" |
| Close | ×, Cancel, Esc, backdrop → back to the panel if it was opened there, otherwise to the list. Confirm also returns there |

"Affected campaigns" = campaigns **sending from the number being left** —
replies arrive on the sending number, and it won't have an agent.

*Staging had:* four dense bullets with wrapping phone numbers, an amber text
warning, and "Replies to these webhook campaigns can be interrupted" without
saying which number.

---

## 6. The number panel

480 wide, from the right, over a `rgba(24,18,38,.32)` scrim.

### 6.1 Header
Name 18px semibold + status pill (centred) · ×. Line 2 (12px grey): phone ·
copy icon · "via {provider}". Tabs **Overview** · **Connection**, 20 apart —
active purple with a 2px underline, inactive `#7A7A83`. Header and footer stay
put while the body scrolls. Shadow `-12px 0 32px rgba(24,18,38,.12)`. The title
shows the **saved** name (not the draft). Copy icons toast "Copied".

### 6.2 Problem alert (Overview, only when the status isn't Working)

Rounded card, 10px radius, 12×14 padding. Solid round icon, title and text in
the alert's colour, white outlined button, secondary as a text link.

| Part | Action needed | Can't send |
|---|---|---|
| Background / edge | `#FFF9EC` / `#F6E3BF` | `#FEF3F2` / `#F8D3CF` |
| Icon | 20 disc `#D97706`, white **!** | 20 disc `#D92D20`, white **×** |
| Title (13px semibold) | `#9A5208` | `#B42318` |
| Text (12px, up to 3 lines) | `#B98A4F` | `#CF7B72` |
| Button (32 tall, white, 12.5px medium, 8px radius) | text `#B45309`, edge `#F3D19E`; hover fill `#FFF3DB`, edge `#E9B96B` | text `#C0271B`, edge `#F5B5AE`; hover fill `#FEE4E2`, edge `#EE8F85` |
| Link (12px medium, underlined) | `#9A5208` | `#B42318` |

Layout: icon + title/text on top; button and link on a row below, indented to
the text (30px).

**Fix buttons** (alert button, and Refresh access / Update key on the
Connection tab) clear the issue and toast: expired "Reconnected — sending
resumed" · verify "Synced from Meta — number is registered and ready" (also sets
quality High and daily limit 1,000) ·
expiring "Access refreshed for 60 days" · setup "360dialog setup complete" ·
no issue "Access refreshed". **WhatsApp Manager ↗** opens
`business.facebook.com/wa/manage/phone-numbers/` in a new tab.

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
| Agent | the table's dropdown box (36 tall) → picker (§4). Changes confirm and apply on their own — not part of Save |
| Name | text input, 36 tall, max 30, placeholder "e.g. Support IN". "N/30" shows inside the field **only while focused** |
| Tags | tag field (§6.6). Under it, right-aligned 11px: "N of 5" / "Max 5 tags" |

### 6.4 Overview — Activity

Quality rating and daily limit come from Meta / 360dialog per number. The
campaign list covers every campaign that sends from the number — audience,
webhook and use-case.
Heading "Activity". Three cards in a row, 1px `#ECEBEB`, 10px radius: label
12px grey, value 14px semibold.

| Card | Value |
|---|---|
| Quality rating | ● High / ● Medium / "Not rated" |
| Daily limit | "1,000 people" / "—" |
| Campaigns | count + **Hide ⌃ / View ⌄** (purple, 12px). Open by default. Whole card is the toggle: hover edge `#CDB9F0`; open = `#632E9B` edge, `#FCFAFF`. **0 campaigns** → grey "None", not clickable |

Values 14px semibold `#2A2A31`. Quality "Low" (red dot) is supported.

Under it, the campaign list (1px `#ECEBEB`, 10px radius): name (13px medium
`#3B3B44`), type line (12px grey), pill 11px (Active / Scheduled / Paused —
Paused when the number can't send), › . Hover `#FAF8FD`, name turns purple.
Each row opens the campaign page (§7.4). Open/closed is remembered across
numbers until reload.

No divider lines between Setup and Activity — spacing only.

### 6.5 Save — manual, as on staging

Name and Tags are a **draft** until saved (Agent confirms on its own, §4). Footer, sticky at the bottom,
1px top edge: `[state]  Discard  [Save changes]`.

| When | State text | Buttons |
|---|---|---|
| Opened, nothing changed | — | both disabled (40%) |
| Any change | **Unsaved changes**, amber | enabled |
| ×, scrim or Esc with changes | **Save or discard your changes first**, red; footer shakes (350ms); panel stays open | enabled |
| Save clicked | button: spinner + "Saving…" (400ms) | locked |
| Saved | **✓ All changes saved**, green, fades after 2.5s | disabled |

- Changing something back to how it was returns to "nothing changed".
- **The panel stays open after saving.** "✓ All changes saved" fades over
  300ms after 2.5s.
- Name is trimmed on save; empty name → error toast "Name can't be empty",
  nothing saved.
- Switching tabs (or any navigation) clears "✓ All changes saved" at once.
- There is **one draft at a time**. It lasts until ×/scrim/Esc (guarded),
  Discard or Save. Switching tabs keeps it; leaving another way (Remove, a
  campaign link, the URL) isn't guarded, and coming back to the same number
  shows the draft again with "Unsaved changes" — unless another number was
  edited in between, which replaces it. Enter in Name leaves the field.
- After the red warning, typing in Name or adding a tag turns it back to amber
  "Unsaved changes" (removing a tag doesn't). Discard also clears "✓ All
  changes saved"; while saving, Discard is disabled too.

*Staging had:* Agent applied instantly and **silently** ("Changes apply right away") while Name
and Tags waited for Save, and "All changes saved" showed next to an active
Discard.

### 6.6 Tags

**Created only — there is no ready-made tag list.**

| Part | Spec |
|---|---|
| Field | a **chip input**, bordered like the Name input: min 36 tall, 4×8 padding, 8px radius, 1px `#DEDCDC`; purple edge + 3px `#EDE6FA` ring when focused. Chips, then a text input filling the rest. Clicking anywhere in the field focuses the input |
| Chips | 12px, `#F6F5F5`, 1px `#E6E5E5`, × to remove |
| Placeholder | "Add tags" — purple 13px/500. Hidden as soon as the field is focused; back when you leave it empty |
| Typing | **Press Enter ↵** appears at the right of the input — purple 11.5px/500 with an enter icon; clicking it also adds. Same text already on the number (any case) → "Already added" in `#62626C` (disabled), nothing added |
| Add | **Enter** or **comma** (a comma can't be part of a tag). The input stays focused for the next tag — except after the 5th, when the input goes away |
| Remove | × on a chip (focus leaves the field), or **Backspace** in an empty input (removes the last) |
| Esc | clears what's typed and leaves the field |
| Limits | staging's: **5 tags × 30 characters**. At 5 the input disappears |
| Hint | "N of 5" / "Max 5 tags" under the field, 11px `#9A9AA2` |

Tags are part of the panel's draft — they reach the table after **Save
changes** (§6.5). No tag colours — grey everywhere. No per-number colour either
(staging's colour picker is gone).

*Staging had:* free-text tags with a colour each.

### 6.7 Connection tab
Label/value rows (label 140, grey; value dark grey).

| Row | Value |
|---|---|
| Provider | Meta / 360dialog |
| Verified name | the name, or grey "Not set yet — customers see the phone number" |
| Business account | WABA name |
| Phone number ID | id + copy |
| Facebook access *(Meta)* / API key *(360dialog)* | 30-tall secondary button after the pill; pill — Expired (red) · Not registered (red) · Expires in 3 days (amber) · Setup incomplete (amber) · Working (green) — + **Refresh access** / **Update key** (fixes the issue, §6.2) |

**360dialog only — Manage connection** (from staging). Heading 13px/600, then a
card (1px `#ECEBEB`, 10px radius) with two rows, 12×14 padding, divider
`#F1F0F0`:

| Row | Spec |
|---|---|
| Incoming messages | label `#3B3B44` 13px, the state under it, 12px/500 with an icon: **(!) Delivering elsewhere** — circle with "!" (`#8A4B06`) or **✓ Delivering to Tars** (`#1B7340`). Button on the right (30 tall), same layout as the API key row: when elsewhere **Restore to Tars** (primary, accent `#632E9B`); when already delivering to Tars **Re-apply anyway** (secondary) — both open **Point this number to Tars?** (below) |
| 360dialog API key | label + "Never shown on screen. Copies are recorded in your audit log." (12px `#62626C`); **Copy API key** secondary button on the right → opens **Copy the 360dialog API key?** (below) |

Meta numbers don't have this section. In the sample data, Support IN delivers
elsewhere; every other 360dialog number (incl. newly connected ones) shows
"✓ Delivering to Tars" + **Re-apply anyway**.

**Point this number to Tars?** — confirmation over the panel (460 wide, same
frame as the other dialogs, route `#/restore`):

```
Point this number to Tars?                                ×
+91 87921 49773 · via 360dialog

Incoming messages to +91 87921 49773 will be delivered to Tars. If another
system is receiving them today, that stops. Sending is unaffected, and you
can do this again at any time.

                                      Cancel   [ Point to Tars ]
```

Body 13px `#3B3B44`, line-height 1.6, the number bold. **Point to Tars**
(primary) → state "✓ Delivering to Tars", the button becomes **Re-apply anyway**,
toast "Incoming messages now deliver to Tars" (or "Delivery to Tars re-applied"
when it already was), back on the Connection tab. Cancel, ×,
Esc, backdrop → back to the panel, nothing changed.

**Copy the 360dialog API key?** — same frame, route `#/copykey`. Only from
here — the key can't be copied from the table.

```
Copy the 360dialog API key?                                ×
Support IN · +91 87921 49773

This copies the live API key for +91 87921 49773 to your clipboard — it is
never shown on screen. Anyone holding it can send and receive on this
number, and the copy is recorded in your audit log.

                                          Cancel   [ Copy key ]
```

**Copy key** (primary) → key copied, toast "API key copied · recorded in audit
log", back where you were. Cancel, ×, Esc, backdrop → nothing copied.

Headings "Connection", "Manage connection" (360dialog only) and "Remove number"
(red) are 13px/600.

**Remove number** card: `#FFF8F7`, 1px `#F3D2CE`, 12px radius, 16 padding. Title red;
text (`#62626C`) "Disconnects {agent} and pauses **N campaign(s)**. Approved
templates stay in Meta." — "any agent" when none, the "and pauses…" part
dropped with 0 campaigns ("N campaign(s)" bold 700); solid 30-tall button `#C23A2C` (hover `#AE2F22`, pressed `#99281C`), white
text → §7.2.

*Staging had* the Danger zone on the General tab with the everyday edits.

### 6.8 Motion

| | Duration | Curve |
|---|---|---|
| Panel in | 190ms | `cubic-bezier(.22,1,.36,1)`, `translateX(100%)` → 0 |
| Panel out | 140ms | `cubic-bezier(.55,0,.75,.4)`, 0 → `translateX(100%)` |
| Scrim | 160ms in / 140ms out | fade |
| Modals (connect, move, remove) | 160ms | rise 8px + fade, ease-out |
| Menus, pickers | 120ms | rise 8px + fade |
| Toast | 150ms | rise 8px + fade (stays centred) |
| Collapses (API key field, move details, campaign list) | 280ms height `cubic-bezier(.2,.8,.2,1)` + 200ms fade |
| Connect card select | 180ms | border/shadow |
| Footer shake | 350ms | ±6px |
| New row highlight | 2.4s | `#F3ECFC` → none |

Transform only — the panel never fades. A re-render while open doesn't replay
the entrance. Reduced motion → panel, scrim, collapses and connect-card transitions go instant (the
modal/menu/toast pop, shake and row highlight still play — fix before ship).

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
| Footer | Cancel · **Continue with Facebook** (Meta → straight to Connected in the prototype) / **Check key** (360dialog — disabled until typed, 45% opacity; Enter in the field = Check key; "Checking…" spinner, 900ms) |
| Key error | under 8 characters → red "That key doesn't look right. It's usually 30+ characters." replaces the hint (stays while you type, until the next Check key); field edge `#E5928A`, focus ring `#FDE3E0`. Key field is focused 180ms after picking 360dialog |
| Connected | title "Number connected" / "Name it and pick who replies, so it’s ready to use." Green card (30px `#1B7340` disc, white ✓): **+44 7700 900123** and "Verified name: Tars UK · {Meta / 360dialog}". Inputs 40 tall; the Agent select shows its placeholder in `#6B6B74`. **Name** (placeholder "e.g. Support UK", hint "Only your team sees this. Customers see the verified name.") and **Agent** — a select: "Choose an agent (optional)", then each agent, taken ones as "{agent} — moves from {number}"; hint "You can change both later." Skip · **Done** |
| Done | blank name → "Support UK". A taken agent moves **without** the Move dialog (prototype shortcut — production should confirm). Toast "{name} connected" (+ " · {agent} replies on it"). Tab resets to All |
| Skip | name = the phone number, no agent |
| New number data | phone +44 7700 900123, verified name Tars UK, quality High, limit 1,000, phone number ID 116064119799999, business account "—" |
| Close | ×, Cancel, Esc, backdrop → the list (or the empty state if there are no numbers) |

The new number lands pinned at the top with **New** — above the sort, still
subject to tab and search. The badge stays for the session; the highlight only
plays if the row renders within 3s.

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
 • Order updates · Webhook

                                Cancel   [ Remove number ]
```

Every paused campaign is listed (no cap). Singular: "1 campaign sending from
it will be paused". Confirm (solid `#C23A2C`) → toast "{name} removed" +
**Undo** (6s, back in the same position; then "{name} restored"). Last number
removed → empty state. Undo always lands on the list. Cancel, ×, Esc and the
backdrop go back where it was opened from: the panel (Connection tab, panel
kept underneath) or the list (row ⋯ menu).

### 7.3 Empty state
Dashed card (14px radius): chat icon on `#F1ECFB`, "Connect your first WhatsApp number" (18px/600),
"Your agents reply to customers on it, and your campaigns send from it. It
takes about 2–5 minutes.", **Connect number** (no + icon), then three cards: **1 · Connect**
"Through Meta directly or with a 360dialog API key." · **2 · Assign an agent**
"The agent replies to every message on the number." · **3 · Send campaigns**
"Create templates and send them to your audiences." The Sync line and the
header Connect button are hidden here.

### 7.4 Campaign page (placeholder)
"‹ Back to {number}" → the panel. Title = campaign name + pill (Paused if the
number can't send · Scheduled · Active), sub "{Type} campaign · sends from
{name} ({phone})", **Edit**. Dashed card: megaphone, "Campaign page" (16px/600), "This is
where the campaign's details and analytics will live. We'll design it in the
Templates & Campaigns round." Unknown campaign → "Campaign not found." Esc here goes to the list.

### 7.5 Toasts
Dark `#1F1F24` bar, bottom-centre 72px up, 13px white, 8px radius, 10×16 padding,
10 gap. Green ✓
(`#7FD8A2`); errors use ⚠ (`#F5A59B`). 2.6s, or 6s with an action button
(**Undo**, `#C9B3EE` 600, 1px `#44444C` divider on its left, white on hover).
One at a time.

| Toast | When |
|---|---|
| Synced from Meta | Sync now (the line then reads "just now") |
| Copied | copy icons in the panel (phone, phone number ID) |
| API key copied · recorded in audit log | Copy the API key? → Copy key |
| Incoming messages now deliver to Tars · Delivery to Tars re-applied | Point this number to Tars → Point to Tars |
| {agent} now replies on {name} · {agent} disconnected from {name} + Undo → Change undone | agent change (§4) |
| {agent} moved to {new}[ · {rep} now on {old}] + Undo → Move undone | Move agent |
| {name} removed + Undo → {name} restored | Remove number |
| {name} connected[ · {agent} replies on it] | Connect → Done/Skip |
| ⚠ Name can't be empty | Save with an empty name |
| Reconnected — sending resumed · Synced from Meta — number is registered and ready · Access refreshed for 60 days · 360dialog setup complete · Access refreshed | fix buttons |

---

## 8. Text and colour rules

- **Black** (`#1F1F24`) for titles and section headings; key values
  `#2A2A31`. Labels and descriptions grey (`#7A7A83`); campaign names and field
  values dark grey (`#3B3B44`).
- Poppins 400 / 500 / 600 / 700 (700 only where text is `<b>`). Page title 20,
  panel title 18, empty-state title 18, modal and placeholder titles 16, headings 13, body 13, secondary 12, pills
  11.5 (campaign-row pills 11).
- Controls: primary 36, toolbar 32, small buttons 28–30, inputs 36–40.
- Radius: buttons/inputs 8, small buttons and pager 7, cards 10–12, modals and
  the empty card 14, pills full.
- Helper text under fields 12px `#8E8E96`; field hint links 11.5px `#62626C`.
- Modals: 14px radius, shadow 0 20px 48px rgba(24,18,38,.18), 32×16 outer
  padding, footer 1px top `#ECEBEB`.
- Pager: active page `#F5F4F4` + 1px `#E3E2E2`, 500; disabled arrows `#C4C4CA`.

### 8.1 Hover and focus
| Element | Hover |
|---|---|
| Table row | `#FBFAFA` |
| Agent box | edge `#CFCDCD` |
| Icon buttons | `#F3F2F2` |
| Picker / menu option | `#F5F4F4` (row-menu Remove `#FEF3F2`) |
| Rows per page, form selects | edge `#CFCDCD` |
| Links | Move "Show details" `#6B3A04` (amber state); "Back to …" turns purple; "connect one" `#52267F` |
| Secondary button | `#FAF9F9`; primary `#52267F` |
| Connect card | edge `#CFCDCD`; selected purple edge + ring, `#FCFAFF`, title purple, divider `#E6DCF5` |
| Field hint links | purple, underlined |
| Sidebar items | `#F5F4F4` |
| Tabs, Filter/Sort triggers | none |

Focus: inputs, selects, the tag field and rows-per-page get a purple edge + 3px
`#EDE6FA` ring. **Gaps:** the search field and status pills have no visible
focus; buttons use the browser default — add a visible ring before ship.

### 8.2 Narrow windows
Under 1100px the table scrolls sideways (min 760). Under 900px the Settings
sidebar hides, page padding becomes 20 16 96 and the empty-state cards stack. Under 560px the connect cards
stack.

---

## 9. Routes

| URL | Screen |
|---|---|
| `#/` | Numbers list |
| `#/empty` | Empty state |
| `#/number/:id` · `…/connection` | Panel — Overview · Connection |
| `#/connect/1` · `#/connect/3` | Connect — choose · connected |
| `#/agent` | Change / disconnect agent confirmation |
| `#/restore` | Point this number to Tars confirmation |
| `#/copykey` | Copy the API key confirmation |
| `#/move` | Move agent |
| `#/remove/:id` | Remove number |
| `#/campaign/:slug/:numberId` | Campaign page placeholder |

Sample ids: `onb` can't send (access expired) · `test` can't send (Meta
couldn't register) · `promo` action needed (expiring) · `coll` action needed
(360dialog setup) · `sup` working · `sales` working, no agent. `#/move` opened
directly uses Promotions as the target.

### 9.1 Prototype only — don't build
- **State bar**: grid button bottom-left (55% until hover) → "STATES" · List ·
  Empty · Detail · expired · Detail · verify · Connect · Move agent; remembers
  open/closed.
- **Not wired** (look right, do nothing): "Why did this happen?", "Contact
  support", campaign "Edit", rows per page, pager (always page 1), rail and
  sidebar links (except WhatsApp → the list), "Toggle panel", "Collapse sidebar".
- The state bar highlights the current state (white, `#1F1F24`).
- `#/connect/3` opened directly shows "· 360dialog"; `#/connect/2` shows the
  Choose step.
- "Sync now" changes the time to "just now" until the next re-render.
- Fake data: API key copies as `D360-` + last 8 of the phone number ID.
- Unreachable leftovers in code (don't build): "Paste your API key to continue.",
  a plain "Continue" button and `#/connect/2` (no provider chosen), and the copy
  title "Copy the API key?" for non-360dialog numbers.
- Prototype state bar links hover `#34343C`.
- Removing a number from a dialog: the solid red button has no pressed colour
  (only the panel card's button goes `#99281C`).
- Connect → Done with an agent that's on another number moves it silently.
  **Build it with the Move agent confirmation (§5)**, same as everywhere else.

---

## 10. Accessibility (WCAG 2.2 AA)

| Element | Contrast |
|---|---|
| White on accent `#632E9B` (primary buttons) | 8.8 : 1 |
| Accent on `#F1ECFB` (selected tab, avatars) | 7.6 : 1 |
| Pills — Can't send / Action needed / Working | 5.8 / 6.3 / 5.3 : 1 |
| Label grey `#62626C` on white / on page `#FCFCFC` | 6.0 / 5.9 : 1 |
| Table header `#6E6E77` on `#F4F4F5` | 4.6 : 1 |
| Alert titles — amber / red | 5.6 / 6.0 : 1 |
| Alert buttons — amber / red text on white | 5.0 / 5.9 : 1 |
| White on Remove `#C23A2C` | 5.3 : 1 |

**Below AA, by design request — fix before shipping:**

| Element | Now | To pass |
|---|---|---|
| Alert text `#B98A4F` / `#CF7B72` | 2.9 : 1 | step toward the title colour (`#9A5208` / `#B42318`) |
| Panel labels `#7A7A83` on white | 4.3 : 1 | `#6E6E77` (5.1 : 1) |
| Helper text `#8E8E96` | 3.3 : 1 | `#6E6E77` (5.1 : 1) |
| Tag hint / N/30 counter `#9A9AA2` | 2.8 : 1 | `#6E6E77` |
| Campaign type line `#8A8A93` | 3.4 : 1 | `#6E6E77` |

- Buttons, links and inputs are real `<button>` / `<a>` / `<input>`; icon
  buttons have `aria-label`. Status tabs use `role="tab"`, the row ⋯ menu
  `role="menu"`, connect cards `role="radio"`, alerts `role="status"`. Remove,
  Change/Disconnect agent, Point to Tars and Copy key dialogs are
  `role="alertdialog"`; Connect and Move are `role="dialog"`.
- Labels: "Close" on every ×, "Copy number", "Copy ID", "Remove tag {tag}",
  search "Search numbers" (placeholder "Search numbers or tags"), "Search
  agents", "Rows per page", tab list "Filter by status", the panel `<aside>`
  "Number details", connect cards' group "Provider", "Show / Hide prototype
  states", "Toggle panel", "Collapse sidebar", avatar "Account".
- Status tooltips open on keyboard focus too; the pill wrapper is labelled
  "{Status}: {reason}". The tag input is labelled "Add tags" and described by
  its "Press Enter" hint (`aria-describedby`); Sort options are
  `menuitemradio` with `aria-checked`. Pager arrows are labelled "Previous
  page" / "Next page".
- Esc closes menus, then the panel (blocked if unsaved).
- Reduced motion: panel, scrim and collapses go instant.

**Gaps — fix in the build:**
- Table rows are clickable `<div>`s — make the name a link/button so rows are
  keyboard-reachable.
- Filter/Sort popover and the agent picker have no menu/listbox role.
- The panel is an `<aside>`: give it `role="dialog"`, move focus in, trap it,
  return it on close. Panel tabs need `aria-selected`.
- Visible focus ring on buttons, the search field and pills (§8.1).

---

## 11. Where things are

```
index.html        shell: Tars rail + Settings sidebar, overlay root, prototype state bar
styles.css        everything visual; tokens in :root. Later blocks override earlier ones —
                  read bottom-up for the final values
app.js
  ISSUES          alert + tooltip copy per cause; statusOf()
  numbers         sample data
  listView()      toolbar + table; rowHTML() a row
  openMenu()      Filter / Sort; openRowMenu() + rowAction() the ⋯ menu
  openPicker()    agent picker (same in table and panel)
  moveHTML()      move agent; case 'do-move'
  agentChangeHTML()  change / disconnect confirmation; case 'do-agent'
  drawerHTML()    the panel — alert, Setup, Activity, Connection
  draftOf()       manual save: isDirty(), footHTML(), case 'save'
  tagOptions()    chip input: renderTagMenu() shows/hides the Press Enter hint, addTag(), chooseTag(), keys
  connectHTML()   connect; primaryBtn()
  removeHTML()    remove; case 'do-remove'
  closeDrawer()   slide-out
  render()        renderPage() the page + renderOverlay() panel/modals; campaignPage(), emptyState()
  toast()         toasts (msg, action, isError)
  fillMenu()      Filter / Sort menu contents; openRepPicker() the "connect one" picker
  ensureDraft()   the single draft (Name + Tags; also carries an unused `agent` field)
  panelUnder()    keeps the panel visible under a dialog opened from it
  renderOverlay() also renders Point this number to Tars (case 'do-restore') and
                  Copy the API key (case 'do-copykey')
  protoBar        prototype state bar (prototype only)
  helpers         route()/go(), refreshAll(), rerenderOverlayOnly(), closePicker(),
                  closeTagMenu(), updateFoot(), currentNum(), reasonOf(), byAgent(),
                  slug(), tagState
serve.py          local server, caching off
docs/AUDIT.md     what was wrong on staging
CHANGELOG.md      changes for engineering, newest first
```
