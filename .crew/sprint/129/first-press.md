# Sprint 129: the unloft on a visit's first press (Hd's gap 3)

Pixel, read on main at 5065562 (sprint 128 merged), before anything is built on the loft.

**The unloft plays on every first press on today's main.** It played on 66 of 66 first presses
(one of them read by hand, below) in fresh contexts at 1440 × 900, 1366 × 625 and 1024 × 768.
Those covered an idle page, a page with frames in flight (sprint 122's method), a press the replay
held, and the first press after a press during the loft. It also played on 12 of 12 warm second
presses. Nothing in `lib/model/` needed a fix, so the chunk is unchanged.

**The cause of sprint 122's misses is now read.** Sprint 127 had already fixed it, as F1 in
`.crew/sprint/127/states.md`: a frame stamped before the press's clock. I restored sprint 121's
end test in a scratch build of this same main (one line; everything else unchanged). Under 122's
conditions it then dropped the unloft on 17 of 18 first presses and 3 of 6 second presses. Every
press whose first frame was stamped before the clock dropped (20 of 20), and none of the others
did (16 of 16 played).

## Method

- **Build.** `pnpm build` of the worktree at 5065562, served with `next start` on port 3452. No
  crew feed was set, so `/` served its rest render, with face 128 the newest.
- **Browser.** The suite's Playwright 1.64 headless shell (Chromium, SwiftShader WebGL), DPR 1, no
  touch. Each visit got a fresh browser context, so each was a first visit in Full, the default:
  the loft, then the week's replay.
- **At rest.** At rest means `[data-model]`'s data-state is `settled` or `still` and its
  data-moment is `done`.
  - On this software GL the loft often gives up for the still frame: all 1440 visits rested
    `still`, all 1024 visits `settled`, and 1366 was mixed.
  - Both are rest, and both were pressed.
- **Aim.** I aimed where the 3D picks a plank, never at the 2D drawing.
  - The wide drawing doesn't register with the turned hull: its seats' middles picked other seats
    in 20 of 22.
  - So I used a 16 × 10 hover grid over the band, reading `data-pick`, and kept the first point
    per faced seat whose pick also held 4 px to each side.
  - The aims were faces 123, 117, 121 and 126 (1440); 123, 117, 110 and 126 (1366); and 123, 117,
    126 and 121 (1024).
- **Instruments.** An init script recorded the following, each with `performance.now()`:
  - the hooks (data-state, data-moment, data-unloft, data-unloft-n), the pointer events and the
    address;
  - every WebGL draw call, stamped with its frame (`document.timeline.currentTime`);
  - every `performance.now()`, `Element.animate()` and `requestAnimationFrame` call, in one
    sequence, with each callback's stamp.

  That sequence gives each press's motion clock. `o.at` is the last `performance.now()` before
  `run()` lays its first layer. glide's first frame is the first rAF requested after that layer.
  The **lead** is that frame's stamp minus `o.at`; a negative lead means the frame was stamped
  before the clock started. The init script adds no frames of its own.
- **Verdict.** The unloft played only if all five of these held:
  - data-unloft went `out` for N and then cleared;
  - the address was `#N`;
  - the canvas paints the laid strake: over 100 px in the landing (the closed face's strake box
    plus 6 px), read with the canvas shown and then hidden;
  - the seat at the aim was filmed, its 7 × 7 luma falling more than 30 levels;
  - all of it read 400 ms after the hook cleared.

  At rest the landing held 0 canvas px. Laid, it held 271 to 1,002 px, depending on the plank and
  the window, and the seat's luma fell 32 to 100 levels.
- **Conditions.**
  - **Idle.** At rest, the press with nothing else moving on the page. Half the visits hovered the
    grid first, then pressed. The other half clicked an aim found earlier, with no hover, 300 to
    900 ms after rest.
  - **Frames in flight.** Sprint 122's method: a rAF sampler running from 300 ms before the click
    to 2.5 s after it. The pointer waited in the window's corner, then clicked the aim.
  - **Held.** A click the moment data-state leaves lofting, with no screenshot first.
    data-moment was `playing` at every such press, so the replay held it (check 6) and released
    it from its own last frame.
  - **During the loft.** A click while data-state was `lofting`. Then, once at rest, the visit's
    first click that opens a face.
  - **Warm.** On visits 0 and 1: Escape, wait for the put-back, then press again.
- **The reverted build.** A copy of the same tree with glide's end test set back to sprint 121's
  (`const more = o.u > 0 && o.u < 1;`), built in the scratchpad and served on port 3453. Its
  chunk differs from main's in that expression only. It got the same frames-in-flight and held
  presses, interleaved with main's window by window.

Each window had at least 22 cold contexts on main and 10 on the reverted build. The scripts
(`lib.mjs`, `counts.mjs`, `variants.mjs`, `tally.mjs`) and their JSONL output stayed in the
session's scratchpad. The screenshots are in `.crew/screenshots/129/` (git-ignored):
`first-press-1440-main.png` and `first-press-1440-end-test-121.png`.

## Counts on main (5065562)

"Lead ≤ 0" counts the presses whose first frame was stamped before the clock started.

| Window | Idle first | Frames-in-flight first | Held first | First after a loft press | Warm second | Lead ≤ 0 |
|---|---|---|---|---|---|---|
| 1440 × 900 | 8 / 8 | 6 / 6 | 4 / 4 | 2 / 2 | 4 / 4 | 7, all played |
| 1366 × 625 | 8 / 8 | 6 / 6 | 4 / 4 | 2 / 2 | 4 / 4 | 6, all played |
| 1024 × 768 | 8 / 8 | 6 / 6 | 4 / 4 | 2 / 2 | 4 / 4 | 7, all played |

- **The motion when it played.** data-unloft was `out` for 672 to 755 ms, against OUT_MS 700. It
  drew 12 to 15 frames at 1440 and 18 to 24 at 1366 and 1024.
- **Leads.** Idle first presses ran −22.1 to +22.8 ms, with 1 of 24 at or below 0. With frames
  in flight, first presses ran −22.4 to +0.6 ms, with 17 of 18 at or below 0. All played.
- **Six more first presses** landed just after the replay, delayed by a screenshot. All six
  played. One (1366, face 110) failed my luma test only because its "before" shot caught seat
  0.0 mid-replay (149, against 200 at rest). Its hook, its address, its strake (461 px) and its
  filmed seat (146) equal the other two 110 runs'.
- **During the loft, 6 of 6 presses opened nothing, as built.** The press ended the loft at its
  settled frame, data-state `settled` 4 to 7 ms after the pointerdown, and the replay then played.
  - The 3D's pick takes presses only at rest (`sheetPick`), and input during the loft ends it
    (`input`).
  - So a visitor who presses mid-loft sees the ship snap to rest and must press again. That
    second press is the visit's first open, and it played 6 of 6.

## Counts on the reverted build (sprint 121's end test, same tree)

| Window | Frames-in-flight first | Warm second | Held first |
|---|---|---|---|
| 1440 × 900 | 0 / 6 | 1 / 2 | 4 / 4 |
| 1366 × 625 | 1 / 6 | 1 / 2 | 4 / 4 |
| 1024 × 768 | 0 / 6 | 1 / 2 | 4 / 4 |

- **Every drop looked alike.**
  - data-unloft was set `out`, then cleared 2.1 to 4.1 ms later.
  - One frame was drawn, and the landing held 0 px.
  - The seat's luma never fell by more than 4 levels (a played seat falls 32 to 100): the film
    went on with the plank still in its seat.
  - The face's words showed by `:target`, and the landed strake's number hung beside an empty
    landing (`first-press-1440-end-test-121.png`). That is sprint 122's picture: the words in,
    the plank in its seat.
- **The one first press that played** had a lead of +0.4 ms. The second presses that played had
  leads of +4.8 to +6.1.
- **Held presses always played (12 of 12).** Their release runs inside the replay's own frame,
  so glide's first frame is the next one, with leads of +6.3 to +26.1 ms.

## The cause

1. A press handled while a frame is in flight runs inside that frame. The press's handler sets
   the clock (`o.at = performance.now()`) and asks for glide's frame, which then runs with the
   stamp of the frame already begun, up to 22 ms before `o.at`.
2. glide's elapsed time, `max(0, now − o.at)`, is then 0, so `u` stays at 0.
3. Sprint 121's end test, `u > 0 && u < 1`, read that `u` of 0 as home. It ended the motion:
   `out = null` and the layers cancelled. The face showed by its address, its plank in the seat.
4. Sprint 127's end test, `o.dir > 0 ? o.u < 1 : o.u > 0`, ends a motion only at the end it runs
   toward. That frame now moves nothing and the next one starts the flight.

**Why first presses, and why sprint 122 saw it.** Sprint 122's demo ran a rAF sampler through
each press, so frames were in flight. First presses landed earlier inside their frame than
second ones. The clock was set 1.3 to 8.3 ms after pointerup on a first press, against 0.6 to
0.8 on a second, and the first frame was stamped up to 20 ms before the pointerup. So
17 of 18 first presses got a negative lead, against 2 of 6 second presses. I read the cause of
that skew as the first press's first-time work in its handlers (the exact pick, the first open),
but I didn't profile it.

On an idle page the first frame is stamped after the press: 23 of 24 here. That is why an idle
read of the old build would mostly pass.

**On real hardware.** A visitor's press often lands with frames in flight: the hover's redraw, a
CSS transition, a moving pointer. So sprint 122's condition is the common one on a real GPU, not
an artefact of the sampler.

## What this doesn't verify

- **Software GL only.** On a real GPU, frames run at 16 ms against the 50 to 90 ms here. The fix
  doesn't depend on the lead's size or sign, but only a real laptop and phone can show how the
  unloft feels from a first press.
- **Mouse presses from 1024 only.** Below 1024 the open is a fade, not an unloft. Sprint 127's F1
  covered the phone's fade and cut, which runs on the same glide.
- **Rest render only, no live crew feed.** The pencil plank's face has no seat to fly from (it
  opens under the film by design), so a live run changes nothing here.
