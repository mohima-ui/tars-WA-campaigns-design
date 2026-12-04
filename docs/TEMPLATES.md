# WhatsApp templates — handoff

**Campaigns → Templates**: the list of WhatsApp message templates, each
template's page, and creating, editing, duplicating and adding a language to
one. Built by Harsh on staging; this is the redesign of it.

Written against the code:

- **The prototype** — `templates.js` (this section), sharing the shell, tokens
  and helpers in `index.html`, `styles.css`, `app.js`. Run `python3 serve.py`,
  open <http://localhost:4321/#/templates>. **Local only.** Data is fake and in
  memory; reload resets it.
- **Staging** as of 3 Dec 2026 is what this was audited against.

Where this document and the code disagree, the code is right and this is a bug
report. The shared tokens, buttons, pills, tooltips, toasts, alerts and dialog
frame are specified in [`HANDOFF.md`](HANDOFF.md) §8 and §10 — this file only
covers what's new.

The **Campaigns** tab and the campaign builder are the next round; here the tab
is a placeholder and **Use in campaign** shows a toast.

---

## 0. Start here

1. Open <http://localhost:4321/#/templates>. Click a row for its page;
   **Create template** for the form. The prototype state bar (bottom-left) has
   Templates · Template page · Create template.
2. **§2 is the list, §3 the template page, §4 the form, §5 delete.**
3. Sample templates cover every state: `anime` (approved, 2 languages, used by
   live campaigns → locked), `order_update_v2` (in review), `summer_sale`
   (rejected), `welcome_offer` (paused), `delivery_otp` (on the second account).

**Vocabulary.** A *template* is a message Meta pre-approves; campaigns fill its
*variables* (`{{1}}`, `{{2}}`) per customer. Templates belong to a *WhatsApp
account* (WhatsApp Business Account) and are approved **per language**.

---

## 1. Shell and statuses

**Shell.** Campaigns uses the **full sidebar** (staging's 3.0 nav), not the icon
rail: 220 wide, white, 1px right border.

| Part | Spec |
|---|---|
| Top (64 tall, bottom border) | Tars logo (26, `#F5A23B`), workspace "Tars" 14px semibold, ⇅ switch (15) |
| Groups (10.5px `#7A7A83` caps, .08em) | ENGAGEMENT: Conversations · **Campaigns** (active `#F1ECFB` / `#632E9B`) · Users — AI RESOURCES: AI Agents · Knowledge · Tools — INSIGHTS: Analytics. Items 13px with 16px icons, 8×10 padding, 8px radius, hover `#F5F4F4` |
| Bottom (top border) | avatar "M" (28, `#2C8C9C`) → Settings · collapse button |
| Collapse | switches to the icon rail; the rail's "Toggle panel" opens the full sidebar again. Under 900px the rail is used |

Going to Settings (avatar) shows the Settings shell (icon rail + Settings
sidebar) again.

**Page head** (list and Campaigns tab): "Campaigns", 20px semibold; under it
"Create and manage messaging campaigns." Tabs **Campaigns** · **Templates**
(underline tabs, 24 apart, active purple with a 2px line).

**Statuses** — Meta's names, with the same colours as numbers:

| Status | Pill | Meaning |
|---|---|---|
| **Approved** | green `#E8F6EE` / `#1B7340` | Can be used in campaigns |
| **In review** | amber `#FFF4E5` / `#8A4B06` | Waiting for Meta (usually within 24 hours). Can't be sent or edited |
| **Rejected** | red `#FEECEB` / `#B42318` | Meta refused it — reason shown, Edit & resubmit |
| **Paused** | red | Meta paused it for low quality — reason shown |

*Staging had:* only Approved visible; no review or rejection states.

---

## 2. Templates list — `#/templates`

**Header right:** "Synced from Meta 2 min ago · **Sync now**" (12px text link —
same pattern as numbers) and **+ Create template** (primary, 36).
*Staging had a "Sync now" button.*

**Tab row:** Campaigns · Templates on the left; on the right the **WhatsApp
account** picker (32 tall), so the toolbar below stays one line.

**Toolbar** (32 tall controls; status tabs left, search · Filter · Sort right;
search min 200):

| Part | Spec |
|---|---|
| WhatsApp account *(tab row, right)* | button: grey "WhatsApp account" label, **account name** bold, phone grey, chevron. Menu "WHATSAPP ACCOUNT": each account with phone and template count, ✓ on the current. Switching filters the list and toasts "Showing templates for {name}". *Staging had an unlabelled "test ⌄" select* |
| Status tabs | All · Approved · In review · Needs attention (Rejected + Paused) — dot + live count, same style as numbers |
| Search | "Search templates" — name and body |
| Filter | CATEGORY: Any / Marketing / Utility / Authentication (radios). Active: purple "Category · {name}" |
| Sort by | button always reads "Sort by"; the choice shows as the selected radio in its menu — Recently updated (default) · Name A–Z · Most used. Purple when not the default |

**Table** — white card, 12px radius:

| Column | Width | Content |
|---|---|---|
| Template | `minmax(260px,1fr)` | name 13px medium; under it the first language's body, 12px grey, one line, ellipsis |
| Status | 130 | pill. Rejected / Paused / In review have a dark tooltip (above, left-aligned): status + reason ("Meta usually reviews within 24 hours…" for In review) |
| Category | 130 | Marketing / Utility / Authentication |
| Languages | 170 | comma-separated |
| Used by | 100 | "N live" or "—" |
| Updated | 100 | Today · Yesterday · Nd ago · Nmo ago |
| ⋯ | 48 | row menu |

Header row `#F4F4F5`, 12px/500 `#6E6E77`. Rows 14×16 padding, hover
`#FBFAFA`, click → template page. Footer "Showing 1–N of N". Nothing matches →
"No templates match." + **Clear filters** (clears search, category, tab).
Empty account → "No templates on {account} yet." + **Create template**.

**Row ⋯ menu** (200 wide, icons):

| Item | Does |
|---|---|
| Use in campaign | toast "Opens the campaign builder with {name} (next round)". Disabled unless Approved — sub-line "Only approved templates" |
| Duplicate | opens the form prefilled (§4), name `{name}_copy` |
| Delete (red) | §5. Disabled while live campaigns use it — sub-line "Used by N live campaign(s)" |

*Staging had:* name, status, category, languages only.

---

## 3. Template page — `#/templates/:id`

Two columns: content (flexible) and the **phone preview** (320, sticky 24 from
the top). Under 1100px the preview drops below.

### 3.1 Header
- Back (32 square, white, 1px border) → list.
- **Name** 20px semibold · status pill · category chip (11.5px, 1px `#E3E2E2`,
  full radius).
- Sub-line 12.5px grey: "Synced from Meta {time} · {account} ({phone})".
- Actions, right: **Edit** · **Duplicate** (secondary, 30) · **Use in campaign**
  (primary, 30) · ⋯.
  - **Edit** is disabled when the template is in review, or **locked** (used by
    live campaigns) — then it shows a lock icon and a tooltip on hover/focus:
    "**Can't edit** — Used by N live campaign(s). Duplicate it to make changes."
  - **Use in campaign** is disabled unless Approved.
  - ⋯ → Sync from Meta (toast "Synced from Meta") · Delete (red; disabled while
    locked, with the reason).

*Staging had:* five buttons (Edit, Duplicate, Use in campaign, Sync now, ⋯), Edit
greyed with the reason only in the Usage section.

### 3.2 Languages
Pill tabs, one per language — name + a 7px status dot (green / amber / red).
Selected: `#F1ECFB`, `#CDB9F0` edge, purple. Last: dashed **+ Add language** →
§4. Switching a tab changes the content, alert and preview to that language.
*Staging had:* a floating "+ Add language" button and no way to see languages.

### 3.3 Status note / alert
- **In review:** grey note (1px border, `#FAFAFB`, info icon): "**In review with
  Meta.** Usually within 24 hours. It can't be sent or edited until it's
  approved."
- **Rejected / Paused:** red alert (the numbers alert, HANDOFF §6.2): "Meta
  rejected this template" / "Meta paused this template", the reason, **Edit &
  resubmit** (→ edit form) and **Duplicate instead**.

### 3.4 Content card
Label/value rows (label 90, grey 12.5px): **Header** ("Image — you pick the file
when a campaign sends it" / the header text / None) · **Body** (variables as
purple chips `{{1}}` with the sample after them in grey) · **Footer** ·
**Buttons** (bordered list: type in grey — Quick reply / Website / Call / Copy
code — then the text, the link right-aligned for Website).

### 3.5 Usage card
- **Locked** (live campaigns use it): one grey line with a lock — "Locked while
  live campaigns use it — a change mid-send would break their messages." —
  **Duplicate to edit** on the right.
- "Live campaigns · N" → rows with **Active** pills; "Used before · N" → rows
  with **Completed** pills.
- Neither → "Not used in any campaign yet."

*Staging had:* a long amber paragraph plus a "Duplicate instead" button.

### 3.6 Phone preview
Dark 9px frame, 34 radius, 560 tall. Header `#075E54` with avatar, the
account's **verified name** and phone. Chat `#EFE7DE`. One white bubble (250
max): header (image / video placeholder `#E9EDEF` 130 tall, document row, or
bold text), body with **samples highlighted** `#D9FDD3`, footer 11px
`#8696A0`, time, buttons in `#027EB5` with an icon each (reply / external link /
phone / copy). Empty → yellow hint "Your message appears here as you write it."
A variable without a sample shows as a purple `{{n}}` mark.

---

## 4. Create · Duplicate · Edit · Add language

Routes: `#/templates/new` · `…/:id/dup` · `…/:id/edit` · `…/:id/lang`. Same form,
phone preview on the right updating as you type.

| Mode | Title | Differences |
|---|---|---|
| Create | Create template | empty |
| Duplicate | Duplicate template | prefilled, name `{name}_copy` |
| Edit | Edit {name} | prefilled; name, category, language locked; button "Resubmit for approval" |
| Add language | Add a language to {name} | name and category locked; language list excludes existing ones; content prefilled from the first language |

Header: back (→ the template, or the list), title, "For the WhatsApp account
{account} ({phone})". Under it the grey note: "Meta reviews every new template.
It stays **In review** until approved and can't be sent or edited meanwhile."

### 4.1 Template details card
| Field | Spec |
|---|---|
| Template name | input; **spaces → `_`, capitals → lowercase, other characters dropped as you type**. Hint "Spaces and capitals are converted as you type." Locked modes: disabled + "Same name as the existing template — …" |
| Category | **three cards** (radio): **Marketing** "Offers, announcements, win-backs." · **Utility** "Order updates, reminders, alerts. Can't promote anything." · **Authentication** "One-time passcodes only." Selected: purple edge + ring, `#FCFAFF`. Hint "Meta prices and reviews each category differently, and can move a template to another category." Locked modes: dimmed, the chosen one full strength. *Staging had a plain select* |
| Language | select. Edit: disabled |

### 4.2 Content card
| Field | Spec |
|---|---|
| Header *(optional)* | select None / Text / Image / Video / Document |
| ↳ Text | "Header text", max 60 |
| ↳ Image / Video / Document | "Sample image/video/document": dashed drop area — "Drag a file here or click to browse", "JPG or PNG, up to 5 MB" / "MP4, up to 16 MB" / "PDF, up to 100 MB". Picked → file row with **Remove**. Hint "Only for Meta's review. You pick the real file each time a campaign sends." |
| Body | textarea, max 1024, counter. Placeholder "Hi {{1}}, your order {{2}} is confirmed." |
| Add variable | secondary button with `{ }` icon — inserts the next `{{n}}` **at the cursor**. Beside it, the rule up front: "Variables are filled per customer by the campaign. Not first or last in the message." It turns red when broken: "A variable can't be the first or last thing in the message — add words around it." Out of order: "Number variables in order: {{1}}, {{2}}, {{3}}…" |
| Sample values | appears as soon as the body has variables: grey box, "**Sample values** — Meta reviews the template with these. Customers never see them.", then one row per variable: purple `{{n}}` chip + input ("e.g. Aarti", "e.g. #48213") |
| Footer *(optional)* | input, max 60, counter, placeholder "Reply STOP to unsubscribe" |

### 4.3 Buttons card
"Buttons *optional*" — "Up to three, shown under the message." **+ Add button**
on the right (hidden at three). Each button: bordered box, "Button N", red
trash; type select (Quick reply / Website / Call) + text (max 25); Website adds a
link field (must start with http(s)://), Call a phone field.

### 4.4 Submit bar
Sticky at the bottom (1px top border, page background). Left: a **checklist**
that ticks live — Name · Category · Body · (Samples) · (Header file / text) ·
(Buttons). Right: **Cancel** (ghost) · **Submit for approval** (primary; 45%
when not ready).

- Clicking Submit when not ready shows every error in place (red edges and
  messages) and scrolls to the first.
- Submitted → the template page, status **In review**, toast "Submitted to Meta
  for review". Add language adds the tab; Edit replaces the content and clears
  the rejection.

*Staging had:* errors only after submitting, the variable rule only after
breaking it, sample values far from the variables, a plain category select.

---

## 5. Delete

From the row ⋯ or the page ⋯ (only when no live campaign uses it). Dialog
(HANDOFF dialog frame, 460):

```
Delete summer_sale?                                    ×
test · 1 language

It's deleted from Meta too, in every language. Campaigns that used it keep
their history. Meta doesn't let you reuse the name summer_sale for 30 days.

                              Cancel   [ Delete template ]   (solid red)
```

Confirm → back to the list, toast "{name} deleted" + **Undo** (6s) → "{name}
restored". Cancel, ×, Esc, backdrop → nothing changes.

---

## 6. Toasts

| Toast | When |
|---|---|
| Templates synced from Meta | list → Sync now |
| Synced from Meta | page ⋯ → Sync from Meta |
| Showing templates for {account} | account switched |
| Opens the campaign builder with {name} (next round) | Use in campaign (prototype only) |
| Submitted to Meta for review | form submitted |
| {name} deleted + Undo → {name} restored | delete |

---

## 7. Prototype only — don't build

- Sample file pick fakes a file (`sample-banner.jpg`, `sample-clip.mp4`,
  `sample-invoice.pdf`).
- Use in campaign → toast instead of the campaign builder.
- The Campaigns tab is a placeholder.
- Templates never leave "In review" by themselves.

---

## 8. Where things are

```
templates.js
  ACCOUNTS, TEMPLATES   sample data; STATUS, CATEGORIES, LANGS
  listView(), rowHTML() list + row menu (rowMenu)
  detailView()          template page: header, language tabs, alert, content, usage
  phone()               phone preview (shared by page and form)
  newForm(), formView() create / duplicate / edit / add language
  checks(), todoList()  validation + checklist
  refreshForm()         light refresh (preview, checklist) vs full re-render
  menu(), dialog()      popovers and the delete dialog
  TPL.page(r)           entry, called from app.js renderPage()
styles.css              "CAMPAIGNS → TEMPLATES" block at the end
```
