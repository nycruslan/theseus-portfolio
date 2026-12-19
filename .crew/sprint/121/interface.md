# Sprint 121 (Hc): the hooks the checks read

Probe proposes these for Atlas's approval, so Pixel and Probe build to the same words. Hb1's hooks
(`.crew/sprint/119/interface.md`) and Hb2's (`.crew/sprint/120/interface.md`) stand unchanged: the
faces `[data-open-face="N"]` and their `#N` targets, the doors, the address and history rules, focus
on the opened face and back to the door, and `[data-model]`'s `data-state`, `data-moment` and
`data-pick`.

The checks are Q1 to Q8, the contract's 1 to 8 (`checks.md`). They read the chunk's motion through
the hooks below and the canvas's own pixels, on Playwright's clock where they time it, so nothing
races a frame.

## On `[data-model]`, while the chunk runs

- **`data-unloft`: the face motion running now.** One value at a time, absent at rest:
  - `out`: Full, a plank lifting from its seat, turning inside up and laying flat as its face;
  - `home`: Full, the put-back ("Put it back", Escape, Back);
  - `fade`: Calm, reduced motion with no mode stored, or Full below 1024 (decision 5: no column to
    land in), the 200 ms fade of an open or a close.
  - ← and → (and a followed step) are a cut at every mode and width (decision 5): they set nothing.
    (`walk` was proposed for a slide; Iris ruled a cut, so it is unused.)
  - **When:** set in the task the press (pointerup, click or keydown) or the Back's `popstate` runs
    in, or, if a moment holds the press (contract 6), in the task the held press starts in. Removed
    in the task of the frame that draws the motion's end pose. A motion cut short by another press
    is removed and the new one set in that same task, so the attribute never names two at once.
  - **Never set** in Off, with WebGL refused, with scripts off, or by a cold load of `/#N` (a
    landing lands still, X3).
- **`data-unloft-n`: the plank that motion moves,** its sprint number N as the face's
  `data-open-face` reads it (for `home`, the face being put back).
  Set and removed with `data-unloft`.
- **`data-proud`: the plank drawn proud now,** its sprint number N, absent when none is. It names
  the plank under the pointer (the seat `data-pick` reads) or, with keyboard focus on a door
  (`a.face-door`, whose href is `#N`), the door's plank. Set and removed in the task of the frame
  that draws the change. Never set while `data-unloft` is, while a face is open, or in Calm, Off or
  reduced motion: the cue is Full's alone, from 1024 (Pixel; Iris: 3 to 4 px proud). The checks
  read it at 1440 × 900.
- **A press held by the moment (Pixel, agreed):** during the loft or the replay a press is held
  whole, with no address change, focus or face until the moment ends, then runs as a fresh press
  with `data-unloft` set in that task.

## The fade (Calm, reduced motion, and Full below 1024)

- **The fade is the face's own opacity:** the product of computed `opacity` from
  `[data-open-face="N"]` up to `main`, read once a frame, or a CSS or Web Animations opacity
  animation declared on it (Playwright's clock doesn't hold the document's timeline, so Q3 also
  reads the declared duration, 150 to 300 ms). A fade drawn another way (a `::before` veil,
  `filter`, a canvas cross-fade over the words) reads as a cut.
- **Pixel's close (his note, agreed):** `[data-open-face][data-fading]`, set by the chunk for the
  200 ms with the face `inert`, keeps the face shown while its opacity falls; the address and
  `:target` move in the close's task, and a browser Back fades the same way.
- **An open:** the face is shown (`checkVisibility()`) from the press's task, focused (Hb2's rule),
  its opacity below 1 at the first frame after the press and 1 by about 200 ms.
- **A close:** the face stays shown while its opacity falls, then is gone (`checkVisibility()`
  false). The address and history follow Hb2's rules from the close's task; whether `:target`
  clears at the start or the end of the fade is Pixel's, as long as no focus lands on a face that
  is fading out.

## In Full from 1024

- **The face is fully opaque, shown and focused within 900 ms of the press** by the same read, and
  its words are `/log/N`'s (X1's oracle, `e2e/open-face.ts`).
- **No other look changes because of the unloft:** the page's boxes (X4's `stillBoxes`), the
  scroll (Hb2's rule 5) and the history entries are as Hb2 left them.
- **The canvas is the only thing that moves.** Q1 and Q2 read the motion as the canvas's pixels
  changing frame to frame outside the plank's own seat, shot alone (`canvasAlone`).

## Reads that need nothing new

- **The open seat (Q5)** is read on the canvas alone, with `[data-model]::after` (today's veil) hidden
  for the shot, against the closed page at rest. Seat regions come from `restMap` (e2e/moment.ts:
  three Calm loads painted by `data-wash`). A seat is "open" when most of its region differs from
  the closed frame and nothing outside it does. Its colours are Iris's to judge (Fc's look).
- **The boxed number** is X1's read (an outline painted on one number in `[data-plan]`).
- **Frames** come from the harness's recorder (`e2e/webgl.ts`, every task that draws, with its
  draws), as B3.6 and G5 read them.

## Agreed

- Atlas: approved (at 236477a). Decision 4: keyboard focus for the proud cue is focus on a door
  (`a.face-door`, href `#N`, outside any face), which draws plank N proud; focus inside an open face
  draws nothing proud, since the plank is out of its seat; nothing in `[data-plan]` or
  `[data-model]` gains a Tab stop (E22 stands).
- Pixel: agreed (his message on 236477a/ea6e16c), with `data-fading` and the held press above.
- Iris's rulings (decision 5): the walk is a cut; Full below 1024 fades.
