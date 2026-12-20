# Sprint 121: `/`'s open states, one table (decision 15)

Pixel, written on 23d9e59 before any patch, from `lib/model/mount.ts` and `app/globals.css`. Every
review round since the first build found a fault in this bookkeeping one row at a time; this is
every row at once. The "Now" column is the code after this run's fix (filled in once it landed).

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

## The table (23d9e59)

| # | Phase | Mode | Width | Seat | Entry | The film (who draws it) | `out` | `swatch()` reads | Flag |
|---|---|---|---|---|---|---|---|---|---|
| O1 | any | Off | any | any | any | No chunk: the 2D drawing's own veil from 1024, none below | n/a | no (flat `--wash-n`) | |
| C1 | rest | Calm | ≥1024 | seat | landing | `rest()` draws F 0.55 with the seat closed, then `release()` draws F 0.55 with the plank laid, in one task | null, then landed | **yes, the filmed frame** (rest's draw, `out` still null) | ✗ |
| C2 | rest | Calm | ≥1024 | seatless | landing | F 0.55 (fallback) | null | **yes, filmed, at every later `draw(1)`** (refit, recolour, ticks) | ✗ |
| C3 | rest | Calm | ≥1024 | seat | press | F cuts 0 → 0.55 and the plank lands at 100 ms (must 5); L cuts on at 0 ms | fade, u 0 → 1 | no | ⚠ L 100 ms before F |
| C4 | rest | Calm | ≥1024 | seatless | press | F 0.55 the next rAF, the frame `:target` shows (a cut, decision 14) | null | **yes, filmed** | ✗ |
| C5 | rest | Calm | ≥1024 | any | walk | F 0.55 throughout; the plank swaps (a cut, decision 5) | landed, or null onto a seatless face | onto a seatless face: **yes, filmed** | ✗ seatless |
| C6 | rest | Calm | ≥1024 | seat | back (close) | F cuts 0.55 → 0 at 100 ms; L cuts off at 0 ms | fade, u 1 → 0, then null | at the end, unfilmed | ⚠ L 100 ms before F |
| C7 | rest | Calm | ≥1024 | seatless | back | F 0 the next rAF (a cut) | null | yes, unfilmed | |
| C8 | before frame 1 | Calm | ≥1024 | any | press | Held (state null is busy) until frame 1's rest, then C3 or C4 | null | | |
| C9 | any | Calm | <1024 | any | any | None: F is 0 below 1024, V and L are from 1024; the face covers the band | fade, or null | no (the key isn't drawn) | |
| F1 | loft, then rest | Full | ≥1024 | seat | landing, first visit (a loft, no replay) | Loft: **V 0.55 over F 0.55, about 0.80**. Settle: V goes, F 0.55, the plank laid | null in the loft, landed at `release()` | **yes, filmed** (rest's draw) | ✗✗ two films; **the hull jumps 0.80 → 0.55 in one frame at the settle** (Lens on 23d9e59) |
| F2 | rest | Full | ≥1024 | seat | landing, played (no loft) | As C1 | null, then landed | **yes, filmed** | ✗ |
| F3 | loft, then rest | Full | ≥1024 | seatless | landing | Loft: **V over F, about 0.80**; rest: F 0.55 (fallback) | null | **yes, filmed, at every `draw(1)`** | ✗✗ as F1 |
| F4 | rest | Full | ≥1024 | seat | press | F by `u`, 0 → 0.55 over the first 240 ms; L cuts on at 0 ms | out, u 0 → 1, then landed | no | ⚠ L 240 ms before F |
| F5 | rest | Full | ≥1024 | seatless | press | F 0.55 the next rAF (a cut, decision 14) | null | **yes, filmed** | ✗ |
| F6 | rest | Full | ≥1024 | seat → seat | walk; Back or Forward onto a face | F 0.55 throughout, the plank swaps (a cut) | landed (the new face) | no | |
| F7 | rest | Full | ≥1024 | seat → seatless | walk | F 0.55 (fallback) the next rAF; the flyer goes | null | **yes, filmed** | ✗ |
| F8 | rest | Full | ≥1024 | seatless → seat | walk | F 0.55 and the plank laid, drawn in the popstate | landed | no | |
| F9 | rest | Full | ≥1024 | seat | back (close) | F holds 0.55 to u 0.343, then falls (the last 171 ms of 500); L cuts off at 0 ms | home, u 1 → 0, then null | at the end, unfilmed | ⚠ leaders at full ink over a filmed hull for about 330 ms |
| F10 | rest | Full | ≥1024 | seatless | back | F 0 the next rAF (a cut) | null | yes, unfilmed | |
| F11 | loft or replay | Full | ≥1024 | any | press (door, Enter, click, plank, ←, Escape) | Held (contract 6), then F4 or F5 at the moment's end | null while held | | (contract 6, Q6) |
| F12 | loft | Full | ≥1024 | any | Back or Forward onto a face | **V over F 0.55, about 0.80**, as F1 | null (`endOut`) | no (moving) | ✗✗ as F1 |
| F13 | replay | Full | ≥1024 | seat | Back or Forward onto a face | F 0.55 (fallback) over the playing replay, the seat closed; laid at its end (a cut) | null until `release()` | at the replay's end: **filmed** | ✗ |
| F14 | lost | Full, Calm | ≥1024 | seat | a face open, then the context lost | Nothing drawn; the page is the 2D drawing with its own veil | kept, landed (its face is `opened()`) | no (`unswatch`) | |
| F15 | lost, or forced colours | Full, Calm | ≥1024 | seat | a move by the address's replace or assign while blank or forced: ←, →, a step, a landing's Escape (a pushed Escape goes back, and a traversal's popstate already sees the new `:target`) | Nothing while blank; **at the restore or unforce, the old face's plank laid in the column, its seat open and F 0.55, under the new face or over a closed page**, until the next move | **stale**: `faceMoved` → `endOut()` reads `opened()` in the popstate, the face being left | no | ✗ stale `out` |
| F16 | forced colours off | Full, Calm | ≥1024 | seat | a face opened while forced, then forced off | F 0.55 (fallback) with the seat closed and no plank laid, until the next move | null: `unforced()` never calls `release()` | **yes, filmed** | ✗ |
| F17 | before frame 1 | Full | ≥1024 | any | press | Held through the build, the loft and the replay (the key press comes before the loft listens, so it doesn't skip it) | null | | ⚠ listed, not fixed |
| P1 | loft or replay | Full | <1024 | any | landing | None (F 0; the face covers the band) | null, then landed (fade) at `release()` | no | |
| P2 | rest | Full | <1024 | any | press, walk, back | None; the face's own opacity fades 200 ms (decision 5) | fade, or null | no | |
| P3 | before frame 1, loft or replay | Full | <1024 | any | press (door, Enter, tap, ←, Escape) | None: nothing in the canvas answers a face below 1024 | null | | ✗ **held up to the replay's end, about 3 s, for nothing to wait for: X5's Z3 at 390** |

## Rows flagged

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
