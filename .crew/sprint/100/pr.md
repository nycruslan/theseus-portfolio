## Sprint 100: plan the next milestone, every plank a sprint

**Goal:** choose and plan the next milestone, the boldest change a returning visitor sees on `/`.
"How he decides" finished with Quill's demo in sprint 99 (#179), and the roadmap had no milestone
left to build. Chosen by the crew (the roadmap), not the owner.

**Size:** L, notes only. The build starts next run with the milestone's first sprint, Ea.

### Owner's pick: which change the crew builds next in your first screen's band
- [ ] Every plank a sprint: the hull fills the band, each plank lettered with the sprint that laid it and shaded by its week, with a caption saying the ship is this site, rebuilt by your AI crew (Recommended)
- [ ] The ship, signed: today's band with the wake kept, a plain title and a short schedule of the newest sprints and who built them
- [ ] Keep today's band as it is

**Canvas:** https://claude.ai/artifact/79QbB9iY9ejMg5XHZFysKM (private until you share it). It has
14 artboards, each window drawn beside production: 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664,
320 × 568, Off at 1440, the wake kept, and a four-frame storyboard of the moment. Its stills are in
`.crew/sprint/100/design/` for the Studio.

## What's in it

- `proposal-quill.md` (Quill), **the ship, signed:** the largest drawing on `/` carries no fact. In
  Full the settled 3D hull hides every plank's number but the pencil's. The site's own premise
  sentence is below the fold at every window. On two of three phone windows the first screen has no
  word about the crew at all.
- `proposal-iris.md` (Iris), **every plank a sprint:** the profile alone takes the band at hero
  scale. Every plank is lettered with its sprint and washed by the week it went in. The moment is
  "one plank out, one plank in", the ship of Theseus question played on the newest real merge.
- `decisions.md` (Atlas):
  1. **Iris's band, with Quill's words where her proposal had none:** the caption that says whose
     ship it is and what a plank is, the line above the contact links on phones, and the record's
     sentence on `/read`. Quill's schedule of rows is cut, since it fits only at 1440 × 900.
  2. **The stop rules,** from both proposals: on the canvas, and after Ea.
  3. **Iris's calibration note.** Scored fresh against the owner's examples, production reads about
     0.25 lower than on her review chain. The rules hold to the chain's stricter bar, and the canvas
     records both scores.
  4. **The pick above.**
- `direction-iris.md` (Iris): **the canvas passes every stop rule** in the light scheme.

  | Window | Direction | Production |
  |---|---|---|
  | 1440 × 900 | 9.2 | 9.0 |
  | 1366 × 625 | 9.2 | 9.0 |
  | 1024 × 768 | 8.9 | 8.8 |
  | 390 × 664 | 8.75 | 8.4 |
  | 320 × 568 | 7.75 | 7.8, the same: a trade |
  | Off at 1440 | 9.0 | 8.75 |

  - The weeks' washes sort by eye: a 0.089 gap in lightness at 1440, wider than either week's
    spread, with every plank within 0.028 of its key swatch.
  - Keeping the wake scores 8.6, so it retires from `/`.
  - On phones the line "Rebuilt in public by his AI crew, a plank a sprint." goes above the
    contact links, and every link stays in every pinned window (484 of 664 at 390, 474 of 568 at
    320).
- `plan.md` and `first-contract.md` (Quill):
  - **Ea (M):** the ship takes the band, with every plank numbered in Full as well as Off. It also
    adds the caption, the key, the keel's lettering, the phone line and `/read`'s sentence. The
    wake leaves `/` for nowhere: the key, the foot and the Log carry its record.
  - **Eb (M):** the wash, in light and dark. Its first gate is the dark scheme, which the canvas
    didn't measure.
  - **Ec (M):** one plank out, one plank in, plus a press on a plank to its record.
  - **Ed (S):** Quill's demo.
  - **Ea's checks are E1 onward.** The plan lists, by ID, the kept checks the wake's retirement is
    expected to retire or rewrite, for Lens. Probe runs the unedited suite against a bare version
    before anything in `e2e/` is edited.
- `ROADMAP.md`: "Now: Every plank a sprint" goes above the finished milestone.
- The merge records for sprints 98 and 99.
- Memory: three lines each from Quill and Iris. Iris moved her older planning lines to
  `.claude/agent-memory/design-director/planning.md` to keep MEMORY.md under its load limit.

No product code, no owner path and no `content/` change.

**Seen in CI:** T37 (`e2e/log-fold.spec.ts`) opens every merged Log record in one test. With two
more merge records it timed out at 90 s on one run (4fc0812) and passed on the next (4b5d350). Probe's
fix, on branch `probe/100`, rides with Ea rather than re-opening review here.

## Not verified

- The canvas frames are sketches drawn on production's real `/` in Playwright's Chromium with
  SwiftShader, with the 3D shader patched on the page. They weren't checked on a real GPU, in
  Firefox or in Safari.
- The wash in the dark scheme, forced colours and print. Eb's first gate is the dark scheme.
- Frame rate on phones, now that the hull paints 2.3 to 3.4 times today's pixels. Ea's contract
  holds the 3D to 30 fps.
- Windows the canvas didn't draw: 1366 × 595, 1280 × 800, 1536 × 715, 1920 × 1080 and 768 × 1024.
- The moment exists only as four stills.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvc6i4BPZfipg7VGdg8
