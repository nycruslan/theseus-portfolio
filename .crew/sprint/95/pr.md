## Sprint 95: plan the next milestone, how he decides

**Goal:** choose and plan the next milestone, the boldest change a returning visitor sees on `/`.
"Name first, the record in its wake" finished with sprint 94 (#174), and the roadmap had no
milestone left to build.

**Size:** L, notes only but for one ride-along fix. The build starts next run with the milestone's first sprint, Ja.

### Owner's pick: which change the crew builds next on your first screen
- [ ] J, how he decides: five of your Key decisions, word for word, under your lead in the first window, each linking to its case study (Recommended)
- [ ] D, revised since your visit: each part of the page marked with the sprint that last changed it, and clouds around what changed since a visitor's last visit
- [ ] Keep today's first screen as it is

**Canvas:** https://claude.ai/artifact/AmxCP9hSYam51hrmhhywur (private until you share it). It has
22 artboards, recommendation first, each beside production at 1440 × 900, 1366 × 625, 390 × 664
and 320 × 568. Its stills are in `.crew/sprint/95/design/` for the Studio.

## What's in it

- `proposal-quill.md` (Quill), **how he decides**: judgment, the third thing PRODUCT.md says the
  executive wants after scope and scale, is missing from `/`. None of the 16 Key decisions in
  `content/work.ts` appears on `/` at any window. Five of them go under the lead, one per system,
  each linking to its case study's `#decisions`.
- `proposal-iris.md` (Iris), **revised since your visit**: a Δ with the sprint number on each part
  of `/`, and revision clouds around what changed since the visitor's last visit.
- `direction-iris.md` (Iris): the canvas, the scores and the type and placement Ja must hold to.
  Production 8.7 at rest at 1440 and J 8.9; J 8.75 against production's 8.9 at 1366 × 625; J 8.25
  against 8.2 at 390 × 664. Her own stop rules cut D (8.2 at 390, the same as production, and the
  old-sheet pencil 6.8), and J with D's marks scores no higher than J alone.
- `decisions.md` (Atlas):
  1. **J is chosen.** It closes the gap PRODUCT.md names, and it answers the reasons "His platform,
     first" lost in sprints 86 and 91. The name stays first, with no plate in the band.
  2. **The five notes and the phone rule,** as Iris settled them.
  3. **After Ja, "not worse" at 1366 × 625,** where the notes take 25 px from the band, and
     "better" at 390, 1024 and 1440. This is a named trade the canvas measured before the build.
  4. **The pick above.**
  5. **Where Quill's measured contract narrows Iris's phone rule.** Five notes need 600 px of
     height, and the flagship's note stands alone at 375 × 548, 360 × 560, 320 × 568 and 1024 × 640.
- `plan.md` and `first-contract.md` (Quill): Ja, Jb and Jc, and Ja's checks J1 to J9. They name the
  kept checks Ja rewrites (B2.3's Tab stops, G12 in P7, T4's sweep) and retire none. Probe runs
  the unedited suite against a bare version before anything is edited.
- `ROADMAP.md`: "Now: How he decides" goes above the finished milestone.
- The merge records for sprints 93 and 94.
- Memory: Quill adds three sprint 95 lines. Iris deletes one line that Ua superseded and adds
  sprint 95 lines.

**One fix rides along (Forge, `app/globals.css`).** This PR's new count turned W11 red: at 375 × 548
the foot's count line wrapped to two lines (58.5 px, pinned 39). The CI's Chromium rounds every
letter's width to a whole pixel, which adds 11 to 12 px over the line, so the 343 px column fit 93
with 0 px to spare and 94 missed by 1 px. `.foot-count { text-rendering: geometricPrecision; }`
lays it out at the font's true widths (332 px for 95, 339 px for 199). Every count from 94 to 199
keeps its line count at every window, and nothing in `e2e/` changed. The goal is also shorter, so
`/log/95`'s heading stays in view at 320 × 568 (T37).

No other product code, no owner path and no `content/` change. The notes are the owner's words from
`content/work.ts`, shown as they stand.

## Not verified

- The canvas frames are sketches injected into production's real `/` in Playwright's Chromium with
  SwiftShader. They weren't checked on a real GPU, in Firefox or in Safari.
- Quill measured the windows the canvas didn't draw with unstyled 13 px notes at an 18 px pitch,
  not Iris's 24 px. Ja's sweep measures the built type at all 21 pinned windows.
- 1024 × 768 isn't on the canvas. Iris chooses its placement during Ja.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvdnFMQnmh4QqM4dgxm
