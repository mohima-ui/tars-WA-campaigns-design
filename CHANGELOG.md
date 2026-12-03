# Changelog

Design changes for engineering. Newest first. Each entry says what changed
against **staging** and where the full spec lives in `docs/HANDOFF.md`.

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
   *Action needed*. → HANDOFF §3
2. **Status column shows only the pill**; reason + fix move into a hover
   tooltip. Column centred, 200px. → HANDOFF §4, §8
3. **Table toolbar**: status tabs with counts, search incl. tags, one
   **Filter** menu (provider, agent, tags), **Sort by** (default Status = most
   urgent first). → HANDOFF §4.1
4. **Agent cell**: unassigned shows a dashed **+ Assign agent** instead of a
   grey "Not connected" that looked filled in. Picker groups Current /
   Available / On another number. → HANDOFF §4, §5
5. **Row ⋯ menu** now holds View details, Copy number, Copy API key, Check
   delivery, Remove number. → HANDOFF §4.3
6. **Number colour removed.** Tags are grey chips, picked from workspace tags
   or created inline; 5 × 30 limits kept. → HANDOFF §9, §14.5–14.6
7. **Detail panel regrouped**: problem alert → Setup (Agent, Name, Tags) →
   Activity (Quality, Daily limit, Campaigns). Danger zone moved to the
   Connection tab. → HANDOFF §7
8. **Problem alerts** have per-cause copy and one fix button + one link; Meta
   verification uses staging's copy (*Sync from Meta* / *WhatsApp Manager ↗*).
   → HANDOFF §7.2
9. **Manual save kept, made consistent**: Agent, Name and Tags all wait for
   **Save changes**; footer states *Unsaved changes* → *Saving…* → *✓ All
   changes saved*; closing with edits is blocked. Panel stays open after save.
   → HANDOFF §7.6
10. **Move agent** dialog: visual old → new number, one-line summary,
    details on demand, inline "connect one" for the number left behind, Undo.
    → HANDOFF §6
11. **Connect number**: one modal; provider cards side by side (Meta
    pre-selected); 360dialog key field expands inline; new final step to name
    the number and assign an agent. → HANDOFF §10
12. **Remove number** confirmation with what changes + paused campaigns, and
    Undo. → HANDOFF §11
13. **"Alias" renamed "Name"**, "Labels" → "Tags". → HANDOFF §1
