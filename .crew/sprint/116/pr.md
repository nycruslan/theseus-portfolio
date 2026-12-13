## Sprint 116: plan the next milestone, signed on the inside

**Goal:** choose and plan the next milestone, the boldest change a returning visitor sees on `/`.
"Drawing now" closed with Ge (#197). "Rebuilt since you looked" has only Fe left, Quill's read as a
returning visitor, which can't read its baseline before 13 Dec 20:58 UTC, so it stays open for the
first run after that (`decisions.md` 1). Chosen by the crew (the roadmap), not the owner.

**Size:** L, notes only. The build starts with Ha, the milestone's first sprint.

### Owner's pick: which change the crew builds next on your first screen
- [ ] Signed on the inside, one plank always laid out: above the hull, the newest plank lies flat, signed with who drew, checked and tested it and how it merged (the pencil plank, with the agent's live line, during a run); press any plank, or step on a phone, to read its record at its own address (Recommended)
- [ ] Signed on the inside, press only: `/` at rest unchanged, any plank opens when pressed
- [ ] Neither: keep `/` as it is and plan again

### Owner's pick: an opened plank prints its sprint's first "went wrong"
- [ ] Print it: a candid failure, already public on the Log, makes the record believable (Recommended)
- [ ] Leave it off: the face shows the goal, the signatures and how it merged only

**Canvas:** https://claude.ai/artifact/YaG6J1ZaXKqdVTuFxnrL9L (private until you share it). Eleven
artboards, each production beside the change at the same window: rest at 1440, 1366 and 1024; live
at 1440 and 1024; plank 107 opened; dark; Off; no script at rest and on `/#107`; phones at 390 and
320 with both ways to step. Its 31 stills are in `.crew/sprint/116/design/` for the Studio.

## What's in it

- `proposal-quill.md` (Quill): back Iris's direction, with one plank always out, and all 22 faces
  server-rendered so `/#N` opens one by CSS `:target` with no script or WebGL (2,814 B gzip). He
  measured the gap: a press on the hull leaves `/` for a 22,592 B page, planks are 7 to 8 px tall on
  phones, and runs are live about 76% of the time, so a visit in four at rest sees an unchanged `/`.
- `proposal-iris.md` (Iris): the newest plank laid flat in the band's sky, lettered with its
  record, the pencil plank carrying "Drawing now"'s words during a run.
- `decisions.md` (Atlas):
  1. **Plan now, Fe later:** Fe is date-gated, and nothing here builds on it.
  2. **"Signed on the inside", one plank always laid out:** it now changes `/` for every visit.
  3. **Quill's server-rendered faces, Iris's drawing and sequence.**
  4. **During a run the plank carries the label's words,** with Iris's fallback.
  5. **Phones open planks through the ship, never by hitting one;** every step is its own `/#N`.
  6. **"Went wrong" on the open face** is an Owner's pick that can be undone, built printed.
  7. **The canvas's stop rules.**
  8. **Names:** Ha to Hd.
  9. **The canvas passes all five rules; phones step with Quill's 44 px stepper.** Iris's
     tap-to-walk was cut: no way to the record or back but Back.
  10. **The phone's since line reads "his AI crew replaced"**, to keep "AI" in its first window.
  11. **Open for Ha's contract:** the faces' words fit the HTML budget (4,850 of 6,000 B) but all
      22 strakes don't (19,706 B), so only the shown plank's strake is in the HTML; 320's 2.5 px of
      slack in CI; the DOM and Tab order; the states the canvas didn't draw.
- `direction-iris.md` (Iris): the canvas, its scores, each stop rule measured.
- `plan.md` (Quill): Ha to Hd, the kept checks each touches by spec file, budgets and open
  questions.
- `merge-watch.mjs` (Quill): holds `/` open on production across a merge to read rest and Gd's
  ink, which Ge couldn't. Atlas runs it across this PR's merge.
- `ROADMAP.md`: "Next: Signed on the inside"; "Drawing now" moves to Finished. "Now" keeps Fe open.
- `.crew/sprint/115/merge.json`: the pre-flight's merge record.
- Memory: Quill's and Iris's lines.

## Scores (Iris, a fresh read against the owner's calibration)

| Frame | Signed on the inside | Production |
|---|---|---|
| 1440 × 900, rest | 9.2 | 8.75 |
| 1440 × 900, live | 9.2 | 8.75 |
| 1366 × 625 | 9.2 | 8.7 |
| 1024 × 768 | 8.9 | 8.7 |
| 1440 dark / Off | 9.2 / 8.8 | 8.7 / 8.6 |
| 390 × 664, stepper | 8.6 | 8.1 |
| 320 × 568, stepper | 8.1 | 7.7 |

**The stop rules, measured on the canvas** (suite's headless shell, Chrome 156): all five pass.
9.2 at 1440 and 8.5 at 390 at rest; better at all six windows; a named agent and how the plank
merged in the first window at 1440 and 390; at least 8.6 px clear of the hull and 20 px of any
number over all 22 seats; contact links at 656.9 of 664 and 565.5 of 568; four 44 px controls at
320 × 568.

## Not verified

The unloft animation (described, not storyboarded); a real GPU, phone, Safari or Firefox; axe on
the frames; Hb's open face at 1366 and 1024; 320's 2.5 px of slack with CI's fonts. No sprint needs an owner
answer to start, touches an owner path or edits `content/`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvb7acWPiCLjkQyDpcA
