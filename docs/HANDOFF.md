# WhatsApp Settings 3.0 — handoff

Everything **Settings → Channels → WhatsApp** does, and the numbers it does it with.
Written against the prototype code (`app.js`, `styles.css`), so where this
document and the code disagree, the code is right and this is a bug report.

Scope of this round: the **numbers list**, the **number detail panel**, **connect
number**, **move agent** and **remove number**. Templates, campaigns and the
bot-level *Distribute → WhatsApp* view are the next rounds (§15).

Eight things are still open — they are in §14. The first two decide whether the
*Activity* section ships.

---

## 0. Start here

1. **Run it** — `python3 serve.py`, open <http://localhost:4321>. No install, no
   build. Data is fake and in memory; reload resets it. The grid icon at the
   bottom-left jumps between states.
2. **The status model is §3.** Three statuses replace staging's many. Everything
   else (tabs, sort, alerts, tooltips) hangs off it.
3. **The rules that need backend support are §5 (one agent per number), §7
   (manual save) and §9 (tags).**
4. Every screen has its own URL (§1) — link straight to a state in review
   comments.

---

## 1. What ships

| Route | Screen |
|---|---|
| `#/` | Numbers list |
| `#/empty` | Empty state — workspace has no numbers |
| `#/number/:id` | Detail panel, **Overview** tab |
| `#/number/:id/connection` | Detail panel, **Connection** tab |
| `#/connect/1` | Connect number — choose provider (360dialog key expands inline) |
| `#/connect/3` | Number connected — name + agent |
| `#/move` | Move agent confirmation |
| `#/remove/:id` | Remove number confirmation |
| `#/campaign/:slug/:numberId` | Campaign page **placeholder** (designed next round) |

Sample ids: `onb` (can't send · access expired), `test` (can't send · Meta
couldn't register), `promo` (action needed · access expiring), `coll` (action
needed · 360dialog setup), `sup` (working), `sales` (working, no agent).

**Vocabulary.** *Number* = a WhatsApp phone number connected to the workspace.
*Agent* = the Tars bot that replies on it. *Name* = the team-only nickname
(staging called it *alias*). *Tags* = team-only labels. *Verified name* = what
customers see, set in Meta.

---

## 2. Page

- Shell: Tars icon rail (52px) + Settings sidebar (168px, white), WhatsApp
  active. Page background `#FCFCFC`.
- Header: **WhatsApp** (20px / 600) + subtitle *"Numbers your agents reply on
  and your campaigns send from."* Right: *"Synced from Meta 2 min ago · Sync
  now"* (text link) and **+ Connect number** (primary, 36px).
- Toolbar: status tabs (left); search, **Filter**, **Sort by** (right). All
  controls 32px.

---

## 3. Status model

Every number has exactly **one** status. The status is the **impact**; the
**cause** is shown as the reason.

| Status | Pill | Meaning |
|---|---|---|
| **Can't send** | red `#FEECEB` / `#B42318` | Blocked now. Campaigns paused; customer messages get no reply. |
| **Action needed** | amber `#FFF4E5` / `#8A4B06` | Works today, will break if nobody acts. |
| **Working** | green `#E8F6EE` / `#1B7340` | Fine. |

Cause → status (`ISSUES` in `app.js`):

| Cause (`issue`) | Status | Reason text |
|---|---|---|
| `expired` | Can't send | Facebook access expired |
| `verify` | Can't send | Meta couldn't register this number |
| `expiring` | Action needed | Access expires in 3 days |
| `setup` | Action needed | Setup incomplete on 360dialog |
| — | Working | — (or *Ready — no agent assigned*) |

Staging mapping: *Access expired / Sending stopped* → Can't send. *Needs
attention / Meta couldn't register* → Can't send. *Access expiring / Automatic
refresh failed* → Action needed. *Healthy + Setup incomplete* → Action needed
(it contradicted itself). *Healthy* → Working.

New causes from Meta/360dialog map into one of the three; the UI never grows a
fourth status.

---

## 4. Numbers table

Same structure as staging: **Number | Agent | Status | ⋯**.

| Column | Width | Content |
|---|---|---|
| Number | `minmax(280px, 1fr)` | **Name** (13px/500) + tag chips; second line `phone · provider · N campaigns` (12px, muted) |
| Agent | 230px | Dropdown-style box (32px): avatar initial + agent name + ⇅. No agent → dashed purple **+ Assign agent** |
| Status | 200px, centred | Status pill only. Hover/focus → tooltip: reason (bold) + one-line detail + fix |
| ⋯ | 48px | Row menu (§4.3) |

- Header row `#F4F4F5`, 12px/500 `#6E6E77`, top corners rounded to the card.
- Row padding 14px 16px (≈60px rows). Clicking a row opens the detail panel.
- Footer: *Showing 1–N of N · Rows per page [50]* and ‹ 1 › pager.
- A number connected this session is **pinned to the top** with a purple
  **New** badge and a 2.4s purple highlight fade.

### 4.1 Tabs, search, filter, sort
- **Tabs**: All numbers · Can't send · Action needed · Working — each with a
  dot and live count. Filter the table.
- **Search**: name, phone, agent, tag. Placeholder *Search numbers or tags*.
- **Filter** (one menu, stays open while picking): Provider (Any / Meta /
  360dialog), Agent (Any / Has an agent / No agent), Tags (multi-select).
  Each option shows a count. Active → button purple, *Filter · N*. *Clear all
  filters* at the bottom.
- **Sort by**: **Status** (default — Can't send → Action needed → Working),
  Name A–Z, Recently added, Daily limit, Most used (campaign count).
- No matches → *No numbers match these filters* + **Clear filters**.

### 4.2 Agent from the table
Opens the agent picker (§5). **Applies immediately** — the table has no Save.

### 4.3 Row ⋯ menu
| Item | Does |
|---|---|
| View details | Opens the panel |
| Copy number | Copies phone, toast *Number copied* |
| Copy API key | Copies key, toast *API key copied* (staging has this) |
| Check delivery | Toast *Checking delivery…* → *Delivery OK · {name} can send messages* or *Delivery failing · {reason}* (staging has this) |
| Remove number | Red, below a divider → §11 |

Opens below the ⋯ (flips up if no room), right-aligned to it. Click outside or
the ⋯ again closes it.

---

## 5. Agent picker & the one-agent rule

**Rule: one agent replies on one number at a time.** (Open question §14.7.)

Picker (280px popover, searchable):
- **CURRENT** — the number's agent, ✓.
- **AVAILABLE** — agents on no number.
- **ON ANOTHER NUMBER** — agent + *Moves from {number}*. Picking one opens
  **Move agent** (§6).
- **Disconnect agent** (red, if the number has one).

---

## 6. Move agent

Opens when the chosen agent already replies on another number.

```
Move Support Bot?                                           ✕
An agent can only reply on one number at a time.

        (S) Support Bot
   [Support IN] → [Promotions]          ← old number struck through, new in purple

⚠ Support IN will be left without an agent
  3 campaigns send from it · Show details ⌄

  ▸ WHAT CHANGES
    • Support Bot stops replying on Support IN
    • Support Bot starts replying on Promotions
    • Lead Qualifier stops replying on Promotions        (only if it had one)
    • Support IN won't reach any agent until you connect one   ← "connect one" is a link
  ▸ AFFECTED CAMPAIGNS
    • Order updates · Webhook   (max 3, then "+N more")

                                        Cancel   [Move agent]
```

- Width 460. Details collapsed by default (smooth height animation).
- **connect one** opens a mini picker (*CONNECT TO SUPPORT IN*: the freed agent
  + available agents). Picking one turns the warning into a green
  *✓ {agent} will reply on Support IN* with *Change · Remove* links, and the
  move swaps both on confirm.
- Confirm → toast *{agent} moved to {number}* with **Undo** (6s) that restores
  every assignment, including the replacement.
- "Affected campaigns" = campaigns **sending from the number being left**
  (replies arrive there). Confirm with backend — §14.3.

---

## 7. Number detail panel

480px, slides in from the right over a scrim.

### 7.1 Header
Name (18px/600) + status pill (centred) · ✕. Below: `phone ⧉ · via {provider}`.
Tabs: **Overview** · **Connection**.

### 7.2 Problem alert (Overview, only when status ≠ Working)

Rounded card, tinted background + 1px border, solid round icon, title and
description in the alert colour, outlined white button, secondary as an
underlined text link.

| | Amber (Action needed) | Red (Can't send) |
|---|---|---|
| Background / border | `#FFF9EC` / `#F6E3BF` | `#FEF3F2` / `#F8D3CF` |
| Icon disc | `#D97706`, white **!** | `#D92D20`, white **×** |
| Title | `#9A5208`, 13px/600 | `#B42318`, 13px/600 |
| Description | `#B98A4F`, 12px, max 3 lines | `#CF7B72`, 12px, max 3 lines |
| Button | white, text `#B45309`, border `#F3D19E` | white, text `#C0271B`, border `#F5B5AE` |

Copy per cause:

| Cause | Title | Description | Button | Link |
|---|---|---|---|---|
| expired | Facebook access expired | Access ended on 28 Nov, so Meta stopped accepting messages from this number. | Reconnect with Facebook | Why did this happen? |
| verify | Meta couldn't register this number | Meta needs this number verified again before it can send. Verify it in WhatsApp Manager, then try again. | ⟳ Sync from Meta | WhatsApp Manager ↗ |
| expiring | Access expires in 3 days | Automatic refresh failed. Refresh now so sending isn't interrupted. | Refresh access | — |
| setup | Setup incomplete on 360dialog | 360dialog still needs a step from you. Sending works for now but may stop. | Finish setup on 360dialog ↗ | Contact support |

*(Description contrast is ~3:1 by design request; step back toward the title
colour if it must pass AA.)*

### 7.3 Overview — Setup
Rows: label (110px, muted) + control.
- **Agent** — the same dropdown box as the table → picker (§5).
- **Name** — text input, max 30; counter shows only while focused.
- **Tags** — tag field (§9). Hint *N of 5* under it.

### 7.4 Overview — Activity
Three cards in a row: **Quality rating** (● High/Medium/Not rated), **Daily
limit** (*1,000 people*), **Campaigns** (count + *Hide/View*). Campaign list
open by default below; each row → campaign page, with type and status pill
(Active / Scheduled / Paused). *(Depends on §14.1–14.2.)*

### 7.5 Connection tab
| Row | Value |
|---|---|
| Provider | Meta / 360dialog |
| Verified name | or *Not set yet — customers see the phone number* |
| Business account | WABA name |
| Phone number ID | + copy |
| Facebook access (Meta) / API key (360dialog) | status pill + **Refresh access** / **Update key** |

360dialog only: *Manage connection on 360dialog* → **Open ↗** (§14.4).
**Remove number** card: `#FFF8F7` bg, red title, copy *"Disconnects {agent}
and pauses N campaigns. Approved templates stay in Meta."*, solid button
`#C23A2C` (hover `#AE2F22`) → §11.

No divider lines between sections on either tab — spacing only.

### 7.6 Manual save
Agent, Name and Tags edits are a **draft** until saved (staging behaviour).

Footer (sticky, bottom): `[status]  Discard  [Save changes]`

| State | Status text | Buttons |
|---|---|---|
| Opened, no edits | — | both disabled |
| Any edit | **Unsaved changes** (amber) | enabled |
| Close attempt with edits (✕, scrim, Esc) | **Save or discard your changes first** (red), footer shakes, panel stays open | enabled |
| Save clicked | button → spinner *Saving…* (400ms) | locked |
| Saved | **✓ All changes saved** (green), fades after 2.5s | disabled |

- Reverting edits by hand returns to the clean state.
- The panel **stays open** after saving.
- If the saved agent is on another number, Save opens **Move agent** first;
  Cancel/confirm returns to the panel.

### 7.7 Motion
| | Duration | Easing |
|---|---|---|
| Panel in | 190ms | `cubic-bezier(.22,1,.36,1)` — translateX(100%) → 0 |
| Panel out | 140ms | `cubic-bezier(.55,0,.75,.4)` — 0 → translateX(100%) |
| Scrim | 160ms in / 140ms out | ease-out / ease-in |

Transform only (no opacity on the panel). Re-renders while open don't replay
the entrance. `prefers-reduced-motion` → instant.

---

## 8. Status tooltip (table)

Dark (`#1F1F24`) 260px tooltip centred above the pill: **reason**, one-line
detail, fix in purple (*Reconnect →*). Shows on hover and keyboard focus.
Working numbers show none (except *Ready — no agent assigned*).

---

## 9. Tags

Replaces staging's free-text tags + per-tag colour.

- Field = chips + inline input (*Add tag* in purple). Focus → dropdown of
  **workspace tags** not already on the number, filtered as you type.
- Typing a new value → **Create "VIP"**; it joins the workspace list (toast
  *Tag "VIP" created*). Case-insensitive matching — no duplicates.
- Keyboard: ↑/↓, Enter or comma to add, Backspace on empty removes last,
  Esc closes.
- Limits (staging's): **5 tags × 30 chars**.
- Tags are grey chips everywhere — no colours.

Backend options (§14.5): **(1)** suggest distinct tags already used in the
workspace — frontend only; **(2)** real workspace tag table + migration (enables
rename/delete). Prototype behaves like (1)+create.

---

## 10. Connect number

One modal, 600px, vertically centred.

1. **Connect WhatsApp number** — *Choose how you want to connect it.* Two cards
   side by side, **Direct (Meta) pre-selected**:
   - Direct (Meta) — *Sign in with Facebook* · *Needs admin access to your Meta Business account*
   - 360dialog — *Connect with an API key* · *Needs an API key from your 360dialog account. Tars bills you.*
2. Choosing **360dialog** slides the **API key** field open below the cards
   (height animation, no re-render). Hint link *360dialog · Account · API keys ↗*;
   helper *Tars reads the number from the key. No 360dialog number yet? Create one first ↗*.
   Footer button switches **Continue with Facebook** ↔ **Check key**
   (disabled until a key is typed; *Checking…* spinner; error under the field).
3. **Number connected** — green found card (*number · verified name ·
   provider*), **Name** (*Only your team sees this…*) and **Agent** (*Choose an
   agent (optional)*). **Skip** / **Done**. New number appears pinned at the top.

---

## 11. Remove number

From the row ⋯ menu or the Connection tab.

```
Remove Onboarding?                                     ✕
+1 555 481 7791 · via Meta

WHAT CHANGES
 • Support Bot stops replying on this number        (if it has an agent)
 • 2 campaigns sending from it will be paused       (if any)
 • Approved templates stay in Meta
 • You can connect this number again later
CAMPAIGNS THAT WILL BE PAUSED
 • Welcome series · Audience

                              Cancel   [Remove number]   (solid red)
```
Confirm → toast *{name} removed* + **Undo** (6s, restores position). Last
number removed → empty state.

---

## 12. Empty state

Dashed card: chat icon, **Connect your first WhatsApp number**, *Your agents
reply to customers on it, and your campaigns send from it. It takes about 2–5
minutes.*, **Connect number**, then three steps (Connect · Assign an agent ·
Send campaigns).

---

## 13. Tokens

| Token | Value |
|---|---|
| Font | Poppins 400/500/600 |
| Accent | `#632E9B` (hover `#52267F`, soft `#F1ECFB`) |
| Text | `#1F1F24` · secondary `#3B3B44` · muted `#62626C` / `#7A7A83` |
| Borders | `#ECEBEB` · strong `#DEDCDC` |
| Page bg | `#FCFCFC`; settings sidebar `#FFFFFF`; table header `#F4F4F5` |
| Controls | primary button 36px; toolbar 32px; small buttons 28–30px; inputs 36–40px |
| Radius | buttons/inputs 8px; cards 10–12px; pills 999px |
| Type | page title 20/600; panel title 18/600; section 13/600; body 13; secondary 12; pills 11.5 |

Black text is reserved for titles, section headings and key values; labels and
descriptions are grey.

---

## 14. Still open

1. **Quality rating + daily messaging limit** — available from Meta and
   360dialog APIs? If not, Activity drops those cards.
2. **Campaigns per number** — can we list audience, webhook *and* use-case
   campaigns, or only webhook?
3. **Move agent → affected campaigns** — campaigns sending from the number, or
   campaigns linked to the agent?
4. **360dialog "Manage connection"** — opens 360dialog Hub, or an in-app dialog?
   If in-app and it's the key update, the section goes.
5. **Tags** — option (1) or (2) in §9? Keep tag colours?
6. **Number colour** — used anywhere outside this page? Removed here.
7. **One agent per number** — platform constraint or product choice?
8. **Number with no agent** — Working (current) or Action needed?

---

## 15. Not in this round

- Bot-level **Distribute → WhatsApp** (should reuse §5–§6).
- **Templates** and **Campaigns** redesign, incl. the campaign page and the
  agent-only "who triggered this campaign" context.
- Real API calls, loading skeletons, Facebook sign-in, sync failure states.
