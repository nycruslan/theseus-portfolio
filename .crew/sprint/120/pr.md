## Sprint 120: the phone's door and the keyboard's walk (Hb2)

**Goal (roadmap, "Signed on the inside"):** a phone visitor reaches a signed plank with one tap.
Today the only ways in are `/#N` or a 7 to 8 px strip, and a tap from a scrolled page left `/` for
a case study on 6 of 6 tries. A keyboard visitor gets a walk. So:
- **On phones** the ship and the strip are one 44 px door to the shown plank's face, cued "Open".
- **From 768 to 1023** the strip and the since line sit under the band, and the strip is the
  door. The planks there keep their own presses.
- **With the 3D chunk,** Enter opens a face and moves focus to it, ← and → walk merge order, and
  Escape or "Put it back" closes it, with focus back on the door. Steps and walks replace their
  history entry, so one Back closes from anywhere.
- **No scripted open moves the page.**

**Size:** M. The roles:
- Quill: the contract.
- Iris: the direction (`direction.md`, 21 frames in `design/`, and the canvas's "Hb2" section:
  https://claude.ai/artifact/YaG6J1ZaXKqdVTuFxnrL9L).
- Probe: the checks, written red before the build, and the contract mutant.
- Forge: the page, the doors, the 768 to 1023 layout and the riders.
- Pixel: the chunk's walk and the scroll keep.

Files: `.crew/sprint/120/contract.md`, `decisions.md`, `direction.md`, `interface.md` and
`checks.md`.

### The contract's checks

No test is added; each Z check lives inside a test this sprint rewrites, so the suite stays at 596.

| # | Check | Where | Result |
|---|---|---|---|
| Z1 | The phone's door: place, taps, Back, a drag still scrolls, the face's links | X4 | green locally (Forge, 7a27325) |
| Z2 | 768 to 1023: order, nothing above the links moves, the strip's door, stern press | X4 | green locally |
| Z3 | The keyboard's walk with the chunk; nothing without it | X5 | green locally |
| Z4 | Every scripted open keeps `scrollY` (Lens's nit) | E22 | green locally |
| Z5 | The merge-lag state: the face, the door and one boxed number agree | V1 | green locally |
| Z6 | Costs: HTML +119 B gzip of 256; chunk +470 B of 768; 0 B script outside the chunk; rings, forced colours, axe, type | G7, X5 | green locally |

On the integrated tree, `pnpm verify` passes. The full suite's result is CI's on the head.

### For Lens: checks narrowed and re-recorded

None is retired. `checks.md` gives each change and its reason. In short:
- **E22 at 390:** a press on the pencil or an original opens the door's plank, since the whole ship
  is the door there (decision 4).
- **E23** is re-pinned to main's own CI read, 35,529 B (decision 4).
- **G7's older chunk clauses** take Hb2's +768 share (decision 4).
- **Decision 6's shard cuts:** Z1's touch reads and Z2's CLS wait run in fewer modes. Every clause
  still runs somewhere.
- `home-plank-pencil.spec.ts` gets its old name back by a pure rename, moving it to shard 1.
- **Z6's forced-colours read** shoots the door's own box. Shooting the whole band counted 9 px of
  the hull's curve re-rasterised 80 px above the door.
- **The door's name is "Open D"** at every width (decision 9, after your 2.5.3 finding). Z1 and Z2
  read the shown cue ("Open", or "Open D" while the strip shows another plank) as an unbroken run of
  it.
- **Re-recorded:** T4's sweep (768 to 1023 rise 58.0 px) and W11's two skies. F7, W9, U14, F2, C9,
  K7, J5, G4 and one-site take the door, as listed in the contract's "Reds named before the build".

### Decisions (`decisions.md`)

- **768 to 1023:** the strip alone is the door, since the planks there are as tall as at 1024. That
  departs from the roadmap's "one door there too".
- **The no-script press** from a scrolled page still jumps to the top. Fixing it would rewrite the
  seat rules sprint 119 made cheap. The chunk's press keeps the page still.
- **Rule 1:** a merged plank keeps its face while the feed pencils its own sprint, so the door and
  the boxed number agree.
- **Short and landscape phones:** the door is the band alone. Moving the strip under the band there
  too is a follow-up.

### Fix round 1 (decisions 8 to 10)

- **Iris's must-fix:** a face opened from a scrolled page by a door or Enter now scrolls up just
  enough to put its number 72 px down. A pointerup press never scrolls, so decision 2's misfire
  stays fixed. A tap after a keyboard pass no longer rings the face.
- **Lens's Importants:**
  - Replaced entries carry Next's history state into the close (`swap`). Probe's sequence for it
    wasn't red on 1ec8411, so the fix is defensive (decision 10).
  - The door's name is "Open D".
- **Lens's nits:** the close keeps the query string. The cue reads "Open D" whenever the strip shows
  a plank other than the door's.
- **CI's B3.1** (471 px of the title block changed at the hand-off at 390 × 844): the cue's glyphs
  lost LCD text when the canvas gave the door a layer. Each cue form now has its own layer from the
  first paint (Forge reproduced the 471 px, then 0).
- **Costs:** the chunk is +573 B of 768 over Hb1's.

### Fix round 2 (decisions 11 and 12)

- **Lens's pre-existing touch finding is fixed here.** From 768 up, a tap on a plank opened the
  face on pointerup, and the click that followed the finger landed on the face's own links. At
  768 × 1024, 2 of 12 taps closed the face or walked on. The chunk now swallows that tap's own
  mousedown and click for 500 ms. Z2's new touch press was red on dd0d55b and passes on the fix.
- **Lens's nits:**
  - only an open from a closed page scrolls up (rule 5 says so now);
  - the face's entry keeps auto scroll restoration;
  - the recalc is reported: +0.7% closed and +4% open, inside this machine's ~10% drift.
- **CI's D1 red on dd0d55b isn't this sprint's.** It fails 1 in 6 on main's build and on this
  head alike, at the same pixel (canvas antialiasing, Gc's 0.47 px gap). It is a follow-up in
  `checks.md`.
- **Costs:** the chunk is +679 B of 768 over Hb1's.

### CI

Owner chores #204 (the 30-minute shard cap) is still open. Probe's simulation of this head puts the
shards at 26.2, 26.0, 26.3 and 28.6 minutes. Main's own run already took 28.3 in shard 4.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvavFj4ZcEGzBqP8nmy
