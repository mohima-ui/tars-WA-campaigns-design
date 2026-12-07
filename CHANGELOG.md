# Changelog

Design changes for engineering. Newest first. Each entry says what changed
against **staging** and where the full spec lives. Since 7 Dec everything is
in `docs/HANDOFF.md`: Part A numbers, Part B templates, Part C campaigns.
(Older entries point at `docs/TEMPLATES.md` / `docs/CAMPAIGNS.md`, now merged
into it.)

## 2026-12-07 — Campaigns: after the review with Harsh (→ HANDOFF.md Part C)

1. **Staging names back**: Audience / Webhook / Usecase webhook (tag beside the
   name); "Entry gambit". → C0, C2
2. **Statuses**: staging's set — Draft · Scheduled · Active · Paused ·
   Completed · Failed · Cancelled (Running shows as Active). "N need
   attention" chip = Failed or Paused. → C1, C2
3. **List**: Channel and Type columns removed; Failed column back (red ≥ 2%);
   % with counts on hover; compact rows. → C2
4. **Pages**: tabs Overview · Analytics (Audience) and Overview · Usecases ·
   Test · Analytics (Webhook); usage line under the title; Analytics = stat
   cards, delivery funnel, engagement over time (24h · 7d · 28d), failure
   donut, expandable recipients; Re-send to failed (N) only when completed. → C3, C4
5. **Webhook Overview**: 3 steps (API key · Send a request · Test); Body fields,
   extra keys and the import file preview collapsed; Manage keys + Create key;
   Postman / OpenAPI import. Usecases: no Status column, no Retire. → C4
6. **Create**: Audience default; Channel with no default; Audience before
   Message; variables with Contact field / Static text / Custom data +
   fallback; header media upload; Webhook One template / Chosen per request;
   Send now / Schedule cards; "Send campaign"; processing state on create. → C5

## 2026-12-04 — Campaigns: first handoff

### Changed from staging (→ docs/CAMPAIGNS.md)

1. **Kinds renamed for what they do**: "To a segment" / "From your system
   (API)" instead of Audience / Webhook / Usecase webhook. → §0
2. **List**: account selector shared with Templates; Channel, Type badges,
   Failed and Created columns removed; one number format (percent + count);
   status sub-line; amber "N with failures" chip. → §2
3. **Segment campaign page**: opens on Results when sent; funnel from
   Recipients (failures no longer vanish); failures grouped by reason with
   plain explanations; Re-send only to retryable people, with a dialog. → §3
4. **API campaign page rebuilt**: Overview (health line, stats, calls per day,
   recent messages) · Setup in 3 steps (campaign-scoped key created in place,
   one code sample, test) · Test (dry run, live preview) · Usecases (switch +
   one menu, Retire vs Delete explained). Cancel moved into ⋯. One save model.
   → §4
5. **Create** is a side sheet like templates; real dependencies instead of a fake
   stepper; variables mapped to contact fields; cost visible; **review dialog
   before sending** (staging sent with no confirmation). → §5

## 2026-12-04 — Templates: first handoff

### Changed from staging (→ docs/TEMPLATES.md)

0. Campaigns area uses staging's **full sidebar** (collapsible to the icon
   rail). → §1
1. **WhatsApp account** selector labelled, with phone and template counts. → §2
2. **Statuses**: Approved · In review · Rejected · Paused, with reason
   tooltips. No status tabs — Status is in Filter, and an amber "N need attention"
   chip appears next to the account selector only when something's wrong. → §1, §2
3. **List** shows a body preview, Used by and Updated; row menu Use in campaign
   · Duplicate · Delete. → §2
4. **Template page**: language tabs with status dots; Edit explains why it's
   locked in a tooltip; one-line Usage lock; alert with Edit & resubmit for
   rejected/paused. → §3
5. **Form** always opens in a **520px side sheet** (Create from the list or the
   empty state, Duplicate, Edit, Add language)
   over the page it came from, with the preview on demand (**Preview** floats
   the phone beside the sheet). Unsaved changes ask "Discard…?" in the footer.
   Category is a dropdown (each option explains itself); required fields get a
   red *, optional ones "(optional)"; dropdowns open right under the field;
   name auto-formats; **variables are `{{n}}` chips that hold their own
   sample** (Add variable follows the cursor inside the body field; adding one opens "Sample for {{n}}" right there; click a chip to
   edit; numbering is automatic; no separate Sample values box); footer is just Cancel · Submit. → §4
6. **Delete** with confirmation and Undo. → §5
7. **Empty state** for an account with no templates: "Create your first
   template", one Create button, and three steps (Write · Meta reviews · Send),
   matching the WhatsApp settings empty state. → §2


## 2026-12-03 — WhatsApp Settings: row ⋯ menu trimmed

### Changed in the design

1. The table's **⋯ menu** is now just **View details** and **Remove number**.
   Copy number, Copy API key and Check delivery are gone — the API key is only
   copyable from the panel's Connection tab (with its confirmation). → HANDOFF §3.4

## 2026-12-03 — WhatsApp Settings: Manage connection (360dialog)

### Changed in the design

1. **Manage connection** on 360dialog numbers is staging's: *Incoming
   messages* (Delivering elsewhere → small **Restore to Tars** button) and *360dialog
   API key* (never shown; **Copy API key**, copies recorded in the audit log).
   Replaces the "Open ↗ 360dialog Hub" placeholder. → HANDOFF §6.7
2. **Restore to Tars** asks first: *Point this number to Tars?* (over the
   panel) with staging's explanation; **Point to Tars** confirms. After that the
   row keeps a secondary **Re-apply anyway** (as staging). → §6.7
3. **Copy API key** asks first too: *Copy the 360dialog API key?* — from the
   Connection tab and the row ⋯ menu; **Copy key** confirms. → §6.7, §3.4

## 2026-12-03 — WhatsApp Settings: tags are create-only

### Changed in the design

1. **No ready-made tags — a chip input.** The field is a text box ("Add tags");
   **Press Enter ↵** shows once you start typing; Enter or comma turns it into
   a chip; Backspace removes the last. → HANDOFF §6.6
2. Filter → Tags lists the tags actually used on numbers. → §3.3
3. "Tag “…” created" toast removed. → §7.5

## 2026-12-03 — WhatsApp Settings: agent changes always confirm

### Changed in the design

1. **Changing an agent never happens silently**, in the panel or the table.
   Replacing an agent → *Change agent* confirmation; Disconnect → warning;
   an agent on another number → *Move agent* right away. Only assigning to a
   number with no agent applies at once. All with Undo. → HANDOFF §4, §4.1
2. **Agent is no longer part of the panel's Save** — Save covers Name and Tags.
   → §6.5

### Fixed in the prototype

3. Removing a tag with × works again (broken by the code cleanup). → §6.6
4. Agent, Move and Remove dialogs opened from the panel now sit **on top of
   the panel** instead of replacing it. → §4.1

## 2026-12-03 — WhatsApp Settings: second check against the prototype

### Fixed in the prototype

1. After Save → Move agent → confirm, the panel now shows "✓ All changes
   saved". → HANDOFF §6.5
2. Enter in the Name field leaves the field. → §6.5
3. 360dialog **Open ↗** opens the 360dialog Hub in a new tab. → §6.7
4. Toasts no longer slide sideways while they appear. → §7.5
5. Filter → Tags is A–Z regardless of capitals. → §3.3
6. Placeholder rail/sidebar links no longer close the panel. → §9.1

### HANDOFF

Exact row heights, tab/filter/menu/tooltip/toast/modal/pager styling, draft
behaviour across navigation, tag menu position, shell contents, and three more
below-AA colours with passing replacements (§10).

## 2026-12-03 — WhatsApp Settings: handoff audited against the prototype

### Fixed in the prototype

1. Move summary grammar: "1 campaign sends from it". → HANDOFF §5
2. Panel close waits for the full 140ms slide-out. → §6.8
3. Connection tab access pill covers every issue (Not registered, Setup
   incomplete). → §6.7
4. Connecting via Meta now creates a Meta number. → §7.1
5. Esc in the Name field closes / warns like everywhere else. → §6.5
6. Error toasts (Delivery failing, Name can't be empty) use ⚠, not ✓. → §7.5
7. Alert links at full opacity — amber link now passes AA. → §6.2
8. Closing a dialog with no numbers left returns to the empty state. → §7.1

### Code cleanup

Removed everything left over from earlier iterations — 194 unused CSS rules
(old card, banner, diagram, swatch and left-accent alert variants), the
colour-picker data and handler, the unreachable connect step 2, and dead
handlers (name edit, collapsible sections, swap options). Verified with a
before/after comparison of every element's computed style across 24 screens
and states: no visual change.

### Added to HANDOFF

Toast catalogue (§7.5), campaign placeholder page (§7.4), hover/focus
(§8.1), narrow windows (§8.2), prototype-only list (§9.1), full motion table
(§6.8), exact filter/sort/tag/connect/remove copy and edge cases, and the
accessibility gaps to fix in the build (§10).

## 2026-12-03 — WhatsApp Settings: first handoff

### Changed from staging

1. **Three statuses instead of many.** *Can't send* / *Action needed* /
   *Working*; the cause becomes the reason. "Healthy + Setup incomplete" is now
   *Action needed*. → HANDOFF §0
2. **Status column shows only the pill**; reason + fix move into a hover
   tooltip. Column centred, 200px. → HANDOFF §3, §3.2
3. **Table toolbar**: status tabs with counts, search incl. tags, one
   **Filter** menu (provider, agent, tags), **Sort by** (default Status = most
   urgent first). → HANDOFF §3.3
4. **Agent cell**: unassigned shows a dashed **+ Assign agent** instead of a
   grey "Not connected" that looked filled in. Picker groups Current /
   Available / On another number. → HANDOFF §3, §4
5. **Row ⋯ menu** now holds View details, Copy number, Copy API key, Check
   delivery, Remove number. → HANDOFF §3.4
6. **Number colour removed.** Tags are grey chips, picked from workspace tags
   or created inline; 5 × 30 limits kept. → HANDOFF §6.6
7. **Detail panel regrouped**: problem alert → Setup (Agent, Name, Tags) →
   Activity (Quality, Daily limit, Campaigns). Danger zone moved to the
   Connection tab. → HANDOFF §6
8. **Problem alerts** have per-cause copy and one fix button + one link; Meta
   verification uses staging's copy (*Sync from Meta* / *WhatsApp Manager ↗*).
   → HANDOFF §6.2
9. **Manual save kept, made consistent**: Agent, Name and Tags all wait for
   **Save changes**; footer states *Unsaved changes* → *Saving…* → *✓ All
   changes saved*; closing with edits is blocked. Panel stays open after save.
   → HANDOFF §6.5
10. **Move agent** dialog: visual old → new number, one-line summary,
    details on demand, inline "connect one" for the number left behind, Undo.
    → HANDOFF §5
11. **Connect number**: one modal; provider cards side by side (Meta
    pre-selected); 360dialog key field expands inline; new final step to name
    the number and assign an agent. → HANDOFF §7.1
12. **Remove number** confirmation with what changes + paused campaigns, and
    Undo. → HANDOFF §7.2
13. **"Alias" renamed "Name"**, "Labels" → "Tags". → HANDOFF §1
