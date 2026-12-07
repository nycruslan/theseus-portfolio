# Ec's contract: one plank out, one plank in (Atlas, sprint 103)

**The outcome.** A visitor who lands on `/` in Full watches the Theseus loft into the band, and as
it settles the ship does the one thing its caption promises: the plank the newest merge replaced
lifts out of its seat in pencil and drifts astern, and the newest sprint's plank comes in and is
seated and inked in its place, all within 1.2 s. It happens once, on the real newest merge, and
then the ship is still. A pointer press on any lettered plank opens that sprint's page in the Log.

The direction is Iris's four-frame storyboard (`.crew/sprint/100/direction-iris.md`), the plan is
Quill's (`.crew/sprint/100/plan.md`, Ec, "Budgets", "Stop rules"), and the yard's press already
carries a lift, a fade and a knock-in (`lib/model/press.ts`, `lib/model/ships.ts`) for the builder
to reuse rather than rewrite.

## The rule

- **The newest merge** is the highest merged sprint (`seatPlanks`' input, merged ascending). Its
  seat is `seatOf(merged, newest)`. **The replaced plank** is that seat's holder before it: the
  previous entry of `seatHolders(merged).get(seat)`, or the seat's original if it has none. The
  pencil's plank (the sprint in progress) is never part of the moment.
- **The moment's beats** (Iris's storyboard, Quill's plan): the replaced plank, drawn in pencil and
  lettered with its own number, lifts clear of its seat by about 400 ms; it drifts astern and fades
  while the new plank comes in from outside the hull in pencil, by about 800 ms; the new plank is
  seated, washed (wash 0) and inked with its number at 1,200 ms. No other plank moves, fades or
  changes ink at any frame. Another plank's number is hidden, as a hard cut, while its middle is
  inside either moving plank's outline (off its seat, alpha 0.5 or more), and stays hidden until
  the new plank is home (Iris, `decisions.md` 3.1; amended by Atlas, section 4).
- **When:** in Full, once per page load that lofts, starting when the loft's eased progress
  reaches 0.92 (never before). Calm, Off, reduced motion, a settled open (bfcache, a resize across
  768, no WebGL) and print show the last frame only: the ship as it stands. No storage is read or
  written.
- **The press:** a primary-button press and release on a lettered, merged plank (not an original,
  not the pencil's) opens `/log/<n>` for its number, in Full and in Off, through the Log's existing
  link targets. A press that moves more than a small slop (a touch scroll, a drag) opens nothing.
  It adds no Tab stop, focusable element or link to `/`'s accessibility tree: the keyboard path to
  each sprint stays the Log.

## Hooks (the builder sets them; Probe reads them)

On the model's host (the element carrying `data-state` today):
- `data-moment`: `waiting` from mount until the loft reaches 0.92, `playing` during the 1,200 ms,
  `done` after; `done` from the start wherever the last frame is shown at once.
- `data-moment-out` and `data-moment-in`: the replaced plank's sprint number (or `original`) and the
  newest sprint's number, set at mount.

The builder may add hooks; any it adds go in `interface.md` beside this file before Probe uses them.

## The checks (as a visitor notices them)

- **E18. The moment names the real merge.** On the default server and the live and resting
  fixtures, `data-moment-in` is the oracle's newest merged sprint and `data-moment-out` is the
  oracle's previous holder of its seat (or `original`), from the merge records.
- **E19. It starts on the loft's 92%, and only once.** In Full under the clock, `data-moment` stays
  `waiting` until the loft's eased progress reaches 0.92, turns `playing`, and is `done` by
  1,200 ms later (a frame's slack). It never plays a second time on that page: not on a scroll, a
  resize within the same drawing, a theme switch or a focus change.
- **E20. Only the replaced plank moves.** Sampled frames during `playing` at 1440 × 900 and
  390 × 664 differ from the settled frame only inside the new seat's box and astern of it along the
  path the leaving plank takes; every other plank's pixels are its settled pixels. At `done` the
  frame matches a load that opened settled (within the suite's existing settled-frame tolerance).
- **E21. Calm, Off and reduced motion show the ship as it stands.** With Calm, Off,
  `prefers-reduced-motion: reduce`, and WebGL refused, `data-moment` is `done` from the first frame,
  and nothing moves after the loft (W6, B1.8 and W11's stillness hold unedited there).
- **E22. A press opens the sprint.** At 1440 × 900 and 390 × 664, in Full at rest and in Off, a
  mouse click at the centre of three named merged planks (the newest, an old wash, one at the
  stern) navigates to `/log/<its number>`; a click on an original plank or the pencil's opens
  nothing. A touch drag that starts on a plank and scrolls the page opens nothing. `/`'s Tab order
  and accessibility tree are unchanged (B2.3's `tabUntil` bound and the a11y snapshots hold).
- **E23. It costs nothing new.** B3.6 unedited: at most 8 draws a frame during the moment and at
  rest, the 3D chunk at or under 250,000 B gzip -9. B2.10 unedited: 0 B of script on `/` outside the
  chunk. `/`'s HTML grows at most 256 B gzip. CLS stays 0 and no box above the band moves at
  1440 × 900 or 1366 × 625.
- **E24. Iris's read.** On frames of the moment at 1440 × 900 and 390 × 664 (light and dark), and
  on a real-time pass: it reads as the record (one plank out, one in, the caption's promise), not as
  decoration. Quill's demo (Ed) applies the plan's stop rule.

## Stop rules (the plan's)

The moment is cut, and the sprint ships the press alone, if it shows any plank but the replaced and
the newest, starts before 0.92, costs a byte on `/` outside the chunk, or breaks B3.6. The press is
cut first if it fires on a touch scroll.

## Kept checks likely touched (Probe confirms on a contract mutant before the build)

W6, B1.8 and W11's stillness (the moment moves once after the loft, only in Full: their
loft-settled windows may need the moment's 1,200 ms, a rewrite with its reason, never a looser
tolerance), B3.6's draws, the forced-colours riders on the lettering, and any check that clicks the
band.

## Out of scope

Sprint 101 and 102's left-open geometry (leaders at 768 and 792, the stern's density at 1024, "100
86" on one baseline, the mid-strake air, seat 1.0's dot, the key on real paper, 320 × 460's 0.6 px,
the key's 12 px count gap and 5 px swatch air, the seam shade): they go to a sprint after Ed. The
press on `/crew` and in the yard is unchanged.
