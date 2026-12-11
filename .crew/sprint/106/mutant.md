# Sprint 106's contract mutant (Probe)

**The mutant.** A bare Fa on 71ef451, built in a scratch tree (never pushed; the diff is Probe's
scratch, 152 lines):

- `components/crew-line.tsx`: a second `p` after `p[data-crew-line]`, decision 2's
  `[data-since][data-base="2026-11-30"][data-count="20"][data-total="22"]`, reading "Since 30 Nov
  his crew has replaced 20 of the 22." (the oracle's words on today's records; hard-coded, so the
  mutant can't stand in for F6), so `/read` gains it too.
- `components/ship-key.tsx`: the caption's second paragraph "His AI crew rebuilds it a plank a
  sprint, each numbered for its sprint." then a `[data-since]` span in ink, "Since 30 Nov it has
  replaced 20 of the 22."
- `app/globals.css`, below 768 only: `main > header` and `.title-sky` `display: contents`, main's grid
  areas name, role, lead, notes, band, crew, since, contact, row (Read as page and the motion
  control, no longer pulled up over the band), key, record, revisions, facts; the contract's
  geometry (`--narrow-w` (width − 48) × 1.25, left margin 20 − `--narrow-w` × 0.051282 unclamped,
  `--narrow-lift` 0, the DWL label hidden), the band 12 px under the lead or notes; and no note
  under 360 wide (the contract's "none at 320 × 568").

It reads as the contract's order at 390 × 664 and 320 × 568 (Probe's shots), and F1 to F8 pass on it
(F6 skipped there, its sentence hard-coded). F1 to F7 are red on 71ef451, F8 (a guard) green.

**Runs.** The unedited `e2e/` of 71ef451 against the mutant's build, 2 workers. The whole suite is
about five hours on this shared machine, so it ran in three parts: the first 12 files alphabetically
(41 tests, all green: agent-record, bar-landing, cards, chart-labels, content, crew-bar,
crew-control, crew-hull, crew-live, crew-model-off, crew-model, crew-motion), then batch A (the
contract's kept specs and the likeliest neighbours, 193 tests), then the rest.

## Red on the mutant

| Check | Spec | Why it goes red | Done |
| --- | --- | --- | --- |
| J1, J3, J5, J6, J8 | `home-notes.spec.ts` | the flagship's note at 320 × 568, which the contract removes (F3) | rewritten in `e2e/notes.ts` and the spec (f120634): 320 × 568 reads none, the flagship's alone moves to 360 × 640 |
| B3.16 (E6) | `motion.spec.ts` | pins `--narrow-w` min(380, band) at 390 × 664 and 320 × 568; the contract's is (width − 48) × 1.25 (Forge found it on forge/106 too) | rewritten (744f028), not on the contract's list |

(Batch A and the rest are still running; this table grows as they land.)
