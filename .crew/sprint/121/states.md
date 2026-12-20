# Sprint 121: `/`'s open states, one table (decision 15)

Pixel, written on 23d9e59 before any patch, from `lib/model/mount.ts` and `app/globals.css`. Every
review round since the first build found a fault in this bookkeeping one row at a time; this is
every row at once. The "Now" column is the code after this run's fix (pixel/121-states, on top of
the table's commit).

## What decides a row

- **`opened()`**: the face that is `:target`. In the popstate of `location.replace` or `assign` it
  is still the face being left: Chromium moves `:target` after the event (home.md, sprint 120), so
  `faceMoved` gets the new face as `to`. A traversal's popstate (Back, Forward, a pushed Escape)
  already sees the new one (F15's reproduction below).
- **`out`**: the chunk's record of the face it draws (`mount.ts` ~2990): `u` 0 on its seat to 1
  laid, `dir`, `fade`. Set only at rest: by `faceMoved` (a press, a walk, a close) and by
  `release()` (a landing or a held press, at the rest or the replay's end). `endOut()` keeps it,
  landed, only if its face is `opened()`.
- **Busy**: `busy()` is `!still() && (!resting() || momentState !== "done")`: before frame 1, the
  loft, and the replay. A press (`show`, `close`) is held while busy (contract 6); a traversal
  (Back, Forward) can't be held, so `faceMoved` cuts (`endOut`).
- **The three films** (each 0.55 toward the ground, in sRGB):
  - **V**, the CSS veil, `[data-model]::after` (`globals.css` ~4965): `:target` with data-state
    `landed` or `lofting`, from 1024. It covers the canvas and the leaders.
  - **F**, the canvas film, `stage.unloft(flyer, share)`, laid by `lifted()` (`mount.ts` ~3017) at
    every draw. From 1024, with `out` set: `unloftAt(u).film` (Calm: `round(u)`); with `out` null:
    0.55 whenever a face is `:target` (decision 14's fallback). Below 1024: 0.
  - **L**, the leaders' veil (`globals.css` ~4975): `:target` with data-state `settled` or
    `still`, from 1024. The 3D leaders are HTML over the canvas, so F doesn't reach them.
- **`swatch()`** reads the frame just drawn when `e === 1 && !moving() && momentFrame === null &&
  !out` (`mount.ts` ~1904), and only while the key is drawn (from 1024).
- **Modes:** Calm and reduced motion are one row (`data-mode="calm"`: `fade`, opened settled, no
  loft and no replay). Off has no chunk.

Legend: ✗✗ two films stack or the film jumps in one frame; ✗ a fault of the same class (filmed
swatches, a stale `out`, a held press with nothing to wait for); ⚠ out of step but not stacked; "cut"
where a decision makes it one.

## The table (23d9e59, and now)

| # | Phase | Mode | Width | Seat | Entry | The film (who draws it) | `out` | `swatch()` reads | Flag | Now |
|---|---|---|---|---|---|---|---|---|---|---|
| O1 | any | Off | any | any | any | No chunk: the 2D drawing's own veil from 1024, none below | n/a | no (flat `--wash-n`) | | as before |
| C1 | rest | Calm | ≥1024 | seat | landing | `rest()` draws F 0.55 with the seat closed, then `release()` draws F 0.55 with the plank laid, in one task | null, then landed | **yes, the filmed frame** (rest's draw, `out` still null) | ✗ | swatches read once, from the rest frame drawn unfilmed for them |
| C2 | rest | Calm | ≥1024 | seatless | landing | F 0.55 (fallback) | null | **yes, filmed, at every later `draw(1)`** (refit, recolour, ticks) | ✗ | F 0.55 at rest; swatches read once, unfilmed, if none are |
| C3 | rest | Calm | ≥1024 | seat | press | F cuts 0 → 0.55 and the plank lands at 100 ms (must 5); L cuts on at 0 ms | fade, u 0 → 1 | no | ⚠ L 100 ms before F | as before (listed) |
| C4 | rest | Calm | ≥1024 | seatless | press | F 0.55 the next rAF, the frame `:target` shows (a cut, decision 14) | null | **yes, filmed** | ✗ | swatches read once, unfilmed, if none are |
| C5 | rest | Calm | ≥1024 | any | walk | F 0.55 throughout; the plank swaps (a cut, decision 5) | landed, or null onto a seatless face | onto a seatless face: **yes, filmed** | ✗ seatless | swatches read once, unfilmed, if none are |
| C6 | rest | Calm | ≥1024 | seat | back (close) | F cuts 0.55 → 0 at 100 ms; L cuts off at 0 ms | fade, u 1 → 0, then null | at the end, unfilmed | ⚠ L 100 ms before F | as before (listed) |
| C7 | rest | Calm | ≥1024 | seatless | back | F 0 the next rAF (a cut) | null | yes, unfilmed | | as before |
| C8 | before frame 1 | Calm | ≥1024 | any | press | Held (state null is busy) until frame 1's rest, then C3 or C4 | null | | | as before (held from 1024 only) |
| C9 | any | Calm | <1024 | any | any | None: F is 0 below 1024, V and L are from 1024; the face covers the band | fade, or null | no (the key isn't drawn) | | as before; never held below 1024 |
| F1 | loft, then rest | Full | ≥1024 | seat | landing, first visit (a loft, no replay) | Loft: **V 0.55 over F 0.55, about 0.80**. Settle: V goes, F 0.55, the plank laid | null in the loft, landed at `release()` | **yes, filmed** (rest's draw) | ✗✗ two films; **the hull jumps 0.80 → 0.55 in one frame at the settle** (Lens on 23d9e59) | **fixed**: the loft under V alone (F 0 until rest); at the settle V gives way to F 0.55 in the same frame, the plank laid (a cut, direction 6); swatches read once, unfilmed, if none are |
| F2 | rest | Full | ≥1024 | seat | landing, played (no loft) | As C1 | null, then landed | **yes, filmed** | ✗ | swatches read once, unfilmed, if none are |
| F3 | loft, then rest | Full | ≥1024 | seatless | landing | Loft: **V over F, about 0.80**; rest: F 0.55 (fallback) | null | **yes, filmed, at every `draw(1)`** | ✗✗ as F1 | **fixed**: V alone over the loft, F 0.55 at rest; swatches read once, unfilmed, if none are |
| F4 | rest | Full | ≥1024 | seat | press | F by `u`, 0 → 0.55 over the first 240 ms; L cuts on at 0 ms | out, u 0 → 1, then landed | no | ⚠ L 240 ms before F | as before (listed) |
| F5 | rest | Full | ≥1024 | seatless | press | F 0.55 the next rAF (a cut, decision 14) | null | **yes, filmed** | ✗ | swatches read once, unfilmed, if none are |
| F6 | rest | Full | ≥1024 | seat → seat | walk; Back or Forward onto a face | F 0.55 throughout, the plank swaps (a cut) | landed (the new face) | no | | as before |
| F7 | rest | Full | ≥1024 | seat → seatless | walk | F 0.55 (fallback) the next rAF; the flyer goes | null | **yes, filmed** | ✗ | swatches read once, unfilmed, if none are |
| F8 | rest | Full | ≥1024 | seatless → seat | walk | F 0.55 and the plank laid, drawn in the popstate | landed | no | | as before |
| F9 | rest | Full | ≥1024 | seat | back (close) | F holds 0.55 to u 0.343, then falls (the last 171 ms of 500); L cuts off at 0 ms | home, u 1 → 0, then null | at the end, unfilmed | ⚠ leaders at full ink over a filmed hull for about 330 ms | as before (listed) |
| F10 | rest | Full | ≥1024 | seatless | back | F 0 the next rAF (a cut) | null | yes, unfilmed | | as before |
| F11 | loft or replay | Full | ≥1024 | any | press (door, Enter, click, plank, ←, Escape) | Held (contract 6), then F4 or F5 at the moment's end | null while held | | (contract 6, Q6) | as before (contract 6) |
| F12 | loft | Full | ≥1024 | any | Back or Forward onto a face | **V over F 0.55, about 0.80**, as F1 | null (`endOut`) | no (moving) | ✗✗ as F1 | **fixed**: V alone over the loft; at rest as F13 |
| F13 | replay | Full | ≥1024 | seat | Back or Forward onto a face | F 0.55 (fallback) over the playing replay, the seat closed; laid at its end (a cut) | null until `release()` | at the replay's end: **filmed** | ✗ | one film: F 0.55 over the replay, at rest only; swatches read once, unfilmed, if none are |
| F14 | lost | Full, Calm | ≥1024 | seat | a face open, then the context lost | Nothing drawn; the page is the 2D drawing with its own veil | kept, landed (its face is `opened()`) | no (`unswatch`) | | as before |
| F15 | lost, or forced colours | Full, Calm | ≥1024 | seat | a move by the address's replace or assign while blank or forced: ←, →, a step, a landing's Escape (a pushed Escape goes back, and a traversal's popstate already sees the new `:target`) | Nothing while blank; **at the restore or unforce, the old face's plank laid in the column, its seat open and F 0.55, under the new face or over a closed page**, until the next move | **stale**: `faceMoved` → `endOut()` reads `opened()` in the popstate, the face being left | no | ✗ stale `out` | **fixed**: `out` follows `to`; the restore lands the open face (`release()`) |
| F16 | forced colours off | Full, Calm | ≥1024 | seat | a face opened while forced, then forced off | F 0.55 (fallback) with the seat closed and no plank laid, until the next move | null: `unforced()` never calls `release()` | **yes, filmed** | ✗ | **fixed**: `unforced()` lands it (`release()`); swatches read once, unfilmed, if none are |
| F17 | before frame 1 | Full | ≥1024 | any | press | Held through the build, the loft and the replay (the key press comes before the loft listens, so it doesn't skip it) | null | | ⚠ listed, not fixed | as before (listed) |
| P1 | loft or replay | Full | <1024 | any | landing | None (F 0; the face covers the band) | null, then landed (fade) at `release()` | no | | as before |
| P2 | rest | Full | <1024 | any | press, walk, back | None; the face's own opacity fades 200 ms (decision 5) | fade, or null | no | | as before |
| P3 | before frame 1, loft or replay | Full | <1024 | any | press (door, Enter, tap, ←, Escape) | None: nothing in the canvas answers a face below 1024 | null | | ✗ **held up to the replay's end, about 3 s, for nothing to wait for: X5's Z3 at 390** | **fixed**: not held below 1024: the face opens at once, a cut while the canvas moves, and the rest lands it |
| M1 | rest, a face open | Full, then Calm by `settle()` (no remount) | ≥1024 | seat | back (close) | **The put-back flies 500 ms in Calm**: `run(back, -1)` reads `fade` from the record, made in Full | home, u 1 → 0 | at the end | ✗ contract 3 (Lens on 686cf26) | **fixed**: `run()` takes `fade` from the mode and width at each motion's start: a 200 ms fade |
| M2 | rest, a face open | Calm, then Full by a hint (reduced motion off; Full pressed remounts) | ≥1024 | seat | back | A fade in Full | fade | at the end | ✗ | **fixed**: the put-back |
| M3 | rest, a face open | Full | ≥1024, then below | seat | back | "home", the face's layers timed as the put-back's though the canvas draws nothing below 1024 | home | no (the key is hidden) | ✗ | **fixed**: the 200 ms fade |
| M4 | rest, a face open | Full | below, then ≥1024 | seat | back | A fade where the put-back belongs (the canvas cuts at 100 ms) | fade | at the end | ✗ | **fixed**: the put-back |
| M5 | mid-motion | any | any | seat | the mode or width changes, then a reversal | The motion ends as it began; the reversal's layers were the old motion's | as the motion | | ⚠ | the reversal lays its layers afresh at `u` with the new `fade` |

## Rows flagged

- **The mode or the width changed with a face open: M1 to M5** (Lens on 686cf26, added after the
  table's first commit). `out.fade` was fixed when the record was made.

- **Two films, and a jump in one frame: F1, F3, F12.** The fallback film fires whenever a face is
  `:target` with no `out`, including the loft, where the CSS veil already films it. Lens's
  Important on 23d9e59.
- **Filmed swatches: C1, C2, C4, C5, F1 to F3, F5, F7, F13, F16.** `swatch()` is gated on `out`
  alone, and a face can be open with `out` null: a seatless face always, a seated one between
  `rest()`'s draw and `release()`'s. Lens's nit.
- **A stale `out`: F15.** `endOut()` asks `opened()` whether its face is still open, which in a
  popstate is the face being left. Same class, and cheap.
- **No landing after forced colours: F16.** Same class, and cheap.
- **A held press with nothing to wait for: P3.** Below 1024 no face draws anything in the canvas,
  so the hold (contract 6) only delays the face. X5's root cause (below).
- **Out of step, not stacked: C3, C6, F4, F9.** L follows `:target`, a cut at the press, while F
  ramps (Full) or cuts at 100 ms (Calm). Listed for a follow-up: driving L from F's share costs the
  chunk and the CSS a custom property (about 25 B gzip), past the budget.
- **F17**: a press before frame 1 from 1024 in Full waits through the loft and the replay. The
  build isn't the moment check 6 names, but a fix moves its contract. Listed for Quill.

## Checked in the running page (23d9e59's build, scratch specs, 1440 × 900, Full, SwiftShader)

- **F1:** a cold `/#118` on Playwright's clock, the page shot 40 ms before the loft's end and 40 ms
  after: 18,889 of 102,660 sampled pixels left of the face's column moved, darker (p10 −6.1 levels):
  the second film lifting in one frame.
- **F15:** 120 opened from the door and landed, the context lost, ← to 119 while blank, restored:
  the canvas is 10,223 px off 119 walked to with the canvas there (120's plank still laid). By a
  pushed Escape instead (`history.back()`), it is 412 px off the closed frame: no stale `out`.
- **F16:** forced colours on, the door's Enter, forced colours off: 11,137 px off 120 opened with
  the canvas (the seat closed, no plank laid), and the key's swatches are the filmed colours
  (`--wash-lit-0` #ebefec against #ededea closed, 1: #dee5e2 against #cfd7d2, 2: #d8dfdc against
  #c3c9c6).
- **P3:** the door's Enter just after data-state rests: at 390 × 664 the replay had already ended
  (cut short at 2,316 ms) and the address moved in 66 ms; at 1024 × 768 it was held 292 ms and at
  1440 × 900 1,020 ms, each until data-moment turned done. On CI's shard 3 the replay at 390 played
  on (its small canvas doesn't stall), and Z3's Enter was held past its 150 ms read.

## The fix (all in `lib/model/mount.ts`; the chunk 189,576 B gzip -9, 8 under the pin)

- **F1, F3, F12:** `lifted()`'s fallback film only at rest:
  `desk.matches && resting() && opened() ? 0.55 : 0`. Lens's line without its seatless clause: with
  it, a seated face open over the replay (F13) would have no film at all until the replay ends.
- **Swatches:** never read from a filmed frame, Lens's nit. With a face open or moving, `swatch()`
  keeps what the key has; with nothing read yet (a landing, a seatless face, a new scheme) it draws
  the rest frame alone (`stage.unloft(null, 0)`), reads it, and draws the open frame over it, in one
  task, once (fix round on f28ed39: the first cut, `!opened()`, left a landing's key at the flat
  fills, Probe's Q1 clause).
- **F15:** `endOut(face = opened())`, and `faceMoved` passes `to`.
- **F16:** `unforced()` ends with `release()`.
- **P3:** the hold `show` and `close` ask for is `desk.matches && busy()`. `faceMoved` and
  `release()` still use the whole `busy()`, so a move below 1024 during the moment is a cut and the
  rest lands it.
- **Bytes:** the teardown ends the motion with `endOut()` rather than its four lines; the key's
  washes are written by one `setProperty` (an empty value removes one); a reversal lays its layers
  again through `fading()`. The chunk is 189,572 B after the swatch round.

## Checked on the fix's build (scratch specs, SwiftShader)

- **F1:** the same clock read: 3,926 of 102,660 sampled px moved at the settle, all within one box
  (x 264 to 914, y 530 to 824: plank 118's seat opening and its plank laid), p10 0.0 and median 0.0.
- **F15:** 0 px off 119 walked to (10,223 before).
- **F16:** 0 px off 120 opened with the canvas (11,137 before); the swatches are the closed ones.
- **P3:** on Playwright's clock, the door's Enter 10 frames into the replay: at 390 × 664 the
  address is `/#120` in the key's task (no `data-unloft`), focus on face 120, and ← moves to 119 at
  once; at 1024 × 768 it is still held until data-moment is done, then unlofts (Q6's rule).
- **Swatches, after the fix round:** a played tab's cold `/#118` at 1440 × 900 writes the rest's
  `--wash-lit-0` to `-2` (#ededea, #cfd7d2, #c3c9c6), equal to the closed page's. A put-back pressed
  again 120 ms in turns round (`data-unloft` home, then out) and lands focused, not inert or fading,
  0 px off the landed frame.
- **M1 and M3, Lens on 686cf26** (`run()` takes `fade` at each motion's start and lays its layers
  afresh): Full at 1440 × 900, the door's face landed, then Calm pressed and Escape: `data-unloft`
  goes "fade" then away (on 23d9e59's build: "home"). The same face, the window narrowed to 900 and
  Escape: "fade" (on 23d9e59's: "home"). The chunk is 189,576 B.
