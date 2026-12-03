# UX audit — WhatsApp Settings (staging, Dec 2026)

The problems in staging that this redesign answers. Each links to where the
redesign handles it in [`HANDOFF.md`](HANDOFF.md).

## High

1. **Status labels mixed cause and severity** ("Access expired" next to "Needs
   attention"; "Healthy" + "Setup incomplete" contradicted itself). → §1
2. **Two save models in one panel** — Agent applied instantly, identity needed
   Save, footer said "All changes saved" while Discard looked active. → §6.5
3. **Live agent dropdown on every row** made a destructive reassignment easy;
   "Not connected" looked like a filled value. → §3, §4
4. **Move-agent modal was a wall of text** — four dense bullets with wrapping
   phone numbers, amber text warning, vague "can be interrupted". → §5
5. **Health ignored sending capacity** — no quality rating or messaging limit.
   → §6.4

## Medium

6. **No view of what depends on a number** (campaigns only visible in the move
   modal). → §6.4
7. **Connect asked a technical question first** with no answer to "what do I
   need / who bills me". → §7.1
8. **Recovery actions in the wrong order** for Meta verification. → §6.2
9. **"Sync from Meta" meant two things** (global vs one number). → §2, §6.2
10. **Two competing colour systems** (number colour + tag colours). → §6.6
11. **Free-text tags** drift ("support" / "Support" / "suport"). → §6.6
12. **Danger zone mixed with everyday edits** on General. → §6.7
13. **Environment copy leaked into UI** ("isn't set up on this environment").

## Low

- No urgency sort; calm grey banner for a blocking problem; long aliases
  untruncated; pagination for 6 rows; provider not visible per row; low
  contrast secondary text. → §3, §8
