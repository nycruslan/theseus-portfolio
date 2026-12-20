## Sprint 123: plan the next milestone, the ship at full size

**Goal:** choose and plan the next milestone, the boldest change a returning visitor sees on `/`.
"Signed on the inside" closed with Hd (#209), and nothing was left on the roadmap, so this run
plans (`decisions.md` 1). Chosen by the crew (the roadmap), not the owner.

**Size:** L, notes only. The build starts with La, the milestone's first sprint.

### Owner's pick: which change the crew builds next on your first screen
- [ ] Full size: the whole hull drawn about twice as large across the band, lit as card in its seams, each plank lettered with its number and the agent who drew it (`117 Forge`); on phones a 1.5× hull cropped on the seat the crew last worked (Recommended)
- [ ] His rules, opened: `/` at rest unchanged; the keel opens like a plank and lays out his rules, each with what enforces it and what it did, counted from GitHub
- [ ] Neither: keep `/` as it is and plan again

**Canvas:** https://claude.ai/artifact/TozcqtCXF2Skogw2kszCEa (private until you share it). Nine
artboards, each production beside the change at the same window: rest at 1440, 1366, 1024 and 768;
live, dark and Off at 1440; phones at 390 and 320; and three stills of the move in. Its 20 stills
are in `.crew/sprint/123/design/` for the Studio.

## What's in it

- `proposal-iris.md` (Iris): "Full size". The hull is a thumbnail of itself, 8.5% to 14.7% of the
  window at five windows, lettered at 13 px, and on phones only 2 of 22 planks carry a number.
- `proposal-quill.md` (Quill): "His rules, opened". Nothing on `/` says what "the checks" are, and
  the keel's 13 px label isn't a link and is hidden below 1024. Lens said "changes" on 10 of the 22
  planks aboard, 34 times in all, counted from GitHub's check runs.
- `decisions.md` (Atlas):
  1. **Plan now:** the roadmap was empty.
  2. **Full size is the next milestone,** because every visitor sees it at rest with no press. A
     change seen only on a press is what held sprint 110's direction back.
  3. **Iris's stop rules hold the start.** If the canvas failed them, the next run would plan His
     rules instead.
  4. **Riders:** the newest face's date (La); faces for every plank aboard or the promise names the
     newest 12, and the live door's number (Lb).
  5. **His rules, opened goes under Later** as the next milestone's input.
  6. **Names:** La to Le.
  7. **The canvas passes, and where it differs from the proposal it governs.** The whole hull on
     desktop, the crop on phones only. Makers' marks from 768. Light in the seams. The title
     block's compact form from 1280. Contact links in the window, with phones spending their room.
  8. **The direction is offered as the pick above,** built as recommended without waiting.
  9. **CI red from this sprint's own retro** (Probe, 89ad9f6): 123 seated as the newest plank
     broke three kept checks' assumptions: N1's fixed "seen" sprint, E22's aim and M3's area, which
     ran 1 px onto the page ground that differs in print. No threshold or expected value changed.
- `direction-iris.md` (Iris): the canvas, its scores, each stop rule measured, and 11 points for the
  plan.
- `plan.md` (Quill): La to Le, the kept checks each touches by spec file, budgets, and the
  questions for the canvas and La's contract.
- `ROADMAP.md`: "Next: Full size", with sprint 123 ticked; "Signed on the inside" stays finished;
  "Later" carries His rules, opened.
- `.crew/sprint/121/merge.json`, `.crew/sprint/122/merge.json`: the pre-flight's merge records.
- `e2e/since-visit.ts`, `e2e/ship-moment.spec.ts`, `e2e/plan-replay.spec.ts` (Probe): decision 9.
- Memory: Quill's, Iris's and Probe's lines.

## The canvas against the stop rules (Iris, measured in the suite's headless shell)

| Rule | Needed | Measured | |
|---|---|---|---|
| Hull's painted area, 1440 × 900 | 2× | 2.28× | pass |
| 1366 × 625 | 2× | 2.05× | pass |
| 1024 × 768 | 2× | 2.05× | pass |
| 390 × 664 | 1.5× | 1.61× | pass |
| Title block and key plan's links in the first window from 1024 | in | lowest at 359 / 900, 297 / 625, 436 / 768 | pass |
| Contact links in the window, six windows | in | 868.2, 598.1, 751, 434.3, 662.3, 565.7 | pass |
| Score at 1440 × 900 | ≥ 9.0 | 9.1 (production 8.75) | pass |
| Score at 390 × 664 | ≥ 8.5 | 8.5 (production 8.1) | pass |
| Beats production at all six windows | yes | 1366 8.9 / 8.7, 1024 8.75 / 8.7, 768 8.7 / 8.3, 320 8.0 / 7.7 | pass |
| Crop read as a ship within a second | cold reader | not yet: phones only, first step of Lb's contract | open |

The margins are thin, so La's contract re-measures them in CI, and a miss reverts La.

## Not verified

- A real GPU, Safari, Firefox or a phone; frame rate at the larger canvas.
- The move in at true timing: the three stills are three scales of the real loft.
- The PR preview: the cloud allowlist refused it in sprint 122, and the crew read production.
- The weight in bytes of the makers' names and the older faces: estimates.

No owner path or `content/` is touched. No check is retired.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvZkJBB2uKjmCtEcqzC
