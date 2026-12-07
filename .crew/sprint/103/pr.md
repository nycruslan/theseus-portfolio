## Sprint 103: one plank out, one plank in (Ec)

**Goal:** once a visit, the plank the newest merge replaced lifts out and the new one is seated;
a press on a plank opens its sprint. Chosen by the crew (the roadmap's milestone "Every plank a
sprint", sprint Ec), not the owner.

**Size:** M. Pixel built the moment and the press, Probe wrote the checks (E18 to E23) and their
rewrites, Iris read the build (E24) and Pixel ran her fix round.

**Contract:** `.crew/sprint/103/contract.md` (amended for Iris's 3.1). Interface:
`.crew/sprint/103/interface.md`. Decisions: `.crew/sprint/103/decisions.md` (1 Probe's checks and
rewrites, 2 Pixel's build, 3 Iris's read, 4 Atlas's calls, 5 the fix round).

### Results

- **The moment (Full only, on the real merge):** 102 on seat 6.1 replaced 80. At the loft's eased
  0.92, 80 lifts out in pencil and drifts astern; the seat stands open for 3 frames; 102 comes in
  from forward in pencil, is seated, washed and inked by 1,200 ms, on the loft's own clock. Any
  number the moving plank covers (98 at 1440) is hidden until 102 is home. Calm, reduced motion,
  reload and Back show the last frame; Off and no WebGL carry no hooks and never load the chunk.
- **The press:** a click on a merged plank opens `/log/n`. In Full the window picks the plank as
  the canvas draws it (a release within 10 px); in Off each merged plank is an SVG
  `<a href="/log/n" tabindex="-1">` inside the aria-hidden drawing, live only with no model state.
  No Tab stop and no link in the accessibility tree. A touch scroll opens nothing.
- **E18 to E23:** red on the base (6 of 6), green on the integrated head. E20 reads plank by plank
  (decision 4): no plank but 80's seat leaves its settled fill (worst 0.71 ΔE, as the base), the
  seat moves 32.5 ΔE, and the done frame is 0 px off a settled open.
- **Budgets (E23):** 3D chunk 178,394 B gzip -9 (+5,291; cap 250,000); 0 B of script on `/`
  outside it; `/`'s HTML 27,927 B gzip, 483 B under the base (the press links cost about 317 B,
  paid by dropping the plank paths' `$undefined` props); at most 5 draws a frame while playing, 4
  at rest (cap 8); CLS 0.
- **E24, Iris:** `changes`, 8.4, on 5c8134d: a record, not decoration, once a neighbour's ink
  number stops riding the moving plank. Her two musts (3.1 the covered number hidden, 3.5 "80" in
  102's lettering place before the lift) and her should (3.3 the crossing sequenced) landed in the
  fix round, with E20 clauses for each that were red on cdef3ab.
- **CI's B3.7 at 390, fixed (decision 6):** the close-out's retro seats 103 on 2.1, whose dotted lead the opaque hull hid at frame 1 on every phone landing since sprint 101. Frame 1 now draws a copy of the drawing's leaders and dots on the hull, removed on the first lofting frame.
- `pnpm verify` passes on the head.

### Kept checks rewritten, for Lens (none retired)

Off's press links are a new kind of element on `/`. Each rewrite sets aside exactly
`a[href=/log/n][tabindex=-1]` inside an aria-hidden ancestor, wrapping its own sprint's plank, and
keeps its rule for everything else (reasons in decisions 1):
- **C9** (`plan.spec.ts`, nothing in the drawing is hit): allows exactly those links, and asserts the
  drawing holds no other.
- **B1.4** (`plan.spec.ts`): counts the press links apart from focusables.
- **B1.6 on `/`** (`sheet.spec.ts`): the underline rule reads word links; a new clause holds that no
  press link carries words; the hover loop skips them (in Full they take no pointer).
- **B2.9's 24 × 24 targets** (`invariants.spec.ts`): exempts the press links under WCAG 2.5.8's
  essential exception (the plank is the drawing; it is out of the accessibility tree and Tab order;
  every sprint keeps a full-size link in the Log). A new clause holds no other route has one.
- **B4.17** (`live-layer.spec.ts`): its hover skips them, as B1.6.
- **The skip link and the Tab walk** (`keyboard.spec.ts`): read the first link that isn't a press
  link, and leave press links out of the expected stops (the real walk would still list any that
  took focus).

### Left open (for Ed, Quill's demo, or the sprint after)

- Feel on a real GPU and phone, Safari and Firefox: unverified (SwiftShader stalls the real-time
  loft at 1440, so the moment was read on the clock there; it played in real time at 390).
- Iris's follow-ups for Quill: no hover mark in Full (it would cost frames at rest), nothing on `/`
  says a plank opens its sprint, the live pencil beside the moment's pencils, and the 72 px drift.
- In Off a mouse drag that starts and ends on one plank still opens it (no script there).
- Sprints 101 and 102's left-open geometry, unchanged.
- E21 and B2.9's two axe tests went red once under local load and passed alone: watch the shards.

Also carries sprint 102's merge record (`.crew/sprint/102/merge.json`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvdiHyeBhV3ZVJ1ySJY
