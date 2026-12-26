# The phone's crop, scroller and lettering (sprint 126, Lb2's first half)

Iris's detail file, linked from `MEMORY.md`. The direction is `.crew/sprint/126/direction.md`
(amended through the build); the frames are `.crew/sprint/126/design/`.

## The frame

- Two frames by `frameEnd(seat)` (`lib/phone-frame.ts`): stern in place when the seat's centre is
  under half the length, else bow. The end in place sits 20 px from the window's edge, with the
  3D's ink registered on it.
- The pose is Pixel's: yaw −32, pitch 16, length held end to end, camera from the band's middle.
- The scroll range is 163 px at 390 and 128 at 320. The tightest seat is 0.1, 10.9 px from the
  cut edge at 390.
- Painted by FS1's metric on a444a89: 42,851 (1.58×) stern and 43,407 (1.60×) bow at 390; 27,646
  and 27,947 at 320.
- My alpha-128 box counts the shadow: production read 328 × 102.5 against FS1's 82.5. Quote FS1
  only.
- The band's height is unchanged (126.7 / 104.4) and the links stay at 649.9 / 558.5, because F2's
  8 px leaves 0.1 px at 393 × 659.

## The scroller

- A scroller that starts at its end without script needs the scroll origin there: row-reverse, or
  `direction: rtl` with ltr content.
  - In Chromium, `scrollLeft` is 0 at the end and −163 at the stern.
  - A lone `scroll-snap-align: end` did not move the start.
- A door laid over a scroller as a sibling blocks its swipe, so the door goes inside.
  - Chrome 130+ then adds no Tab stop for the scroller.
  - Ring the band, not the scrolled door.
- The build's pan: `[data-pan]` round the door scrolls, and the drawing and the canvas follow on
  its scroll timeline (`--pan`, `timeline-scope`).
  - It works with no script in Chromium: a 150 px swipe moved it 135 px and the page didn't move.
  - Where scroll timelines are missing (Firefox by default), a swipe scrolls only the door and the
    served frame holds. Unverified by me.

## Lettering

- Only the newest's number shows, boxed 34 × 19 with its fill to the outline. During a run add the
  pencil's dashed box. No makers, no station figures, no tier.
- **On its plank (13):** 0.1, 0.2, 1.1, 1.2, 1.3, 2.1, 2.2, 3.1, 3.2, 3.3, 4.1, 4.2 and 5.2.
  - The box takes the least vertical move that keeps 2 px inside the outline, and its centre must
    stay within 2 px of its face in the 2D and the 3D at every width.
  - The worst cases: 0.1 sits 0.61 px off and 3.1 0.32 px off at 320 × 568.
- **Led out (9):** the stern pocket at 0.12 takes 0.0, 1.0, 2.0, 3.0, 4.0 and 5.0. 5.1 and 6.0
  share a pocket at 0.20, on the foot (0.24 left −1.5 px at 320, since the 3D's underside sits 2.8
  to 4.3 px under the 2D's). 6.1 sits under the forefoot at 0.95, on the foot.
  - 5.1 moved from 0.12 because any leader from its face crossed the 5.0/5.1 butt 0.1 px away
    (Probe's E1).
  - At 0.20 its leader is 16.8 to 31.7 px at 50° (Forge's 8459c7a).
- **The dot** is one hull point. It needs a 5 px face at 320, or it merges into the outline.
- **The leaders:**
  - Each crosses the outline at 15° or more; 6.1 made 16° once its box sat on the foot.
  - A steep leader is at most 80 px. A flat one (within 15° of horizontal, on film) is at most
    100 px and keeps 6 px off the base line along its run, not within 6 px of its box.

## The review of a444a89 (`Verdict: changes`)

- In dark the on-plank newest's chip was the film with wash-picked ink, 1:1 (16,25,28 on
  16,25,28), in Off, with no WebGL, and as the plain newest during runs. Full at rest filled the
  wash and read.
- 1440 matched the base to 0 px on a re-run. One earlier load showed every plank rimmed; production
  rims planks after a put-back too.

## The walk (sprint 127, Lb3; `.crew/sprint/127/direction.md`, frames in `design/`)

- On a phone the open face covers the band, so a pan is seen only on the door's press. Every other
  way a face opens cuts under an opaque face. A cut made at the press shows through the fade's
  120 ms hold as the ship jumping end to end over an empty strip (main, e8098a8).
- The walk goes to the drawing's end, never a stop centred on the plank (22 stops make a carousel),
  on smoothstep over 400 ms: its peak is 1.5x the mean, where the unloft's cubic in-out peaks at 3x,
  a lurch on a 163 px move. The address changes when it lands, so Back means what it does at rest.
- As built (6e490d1, my review): at 390 the walk moves 1 px on the first frame, lands at 400 to
  416 ms on the clock, and the face is opaque at 608 to 624; the 2D and the canvas share one
  translate on every frame, in real time too. The rider leaves no frame with both texts and at most
  3 frames (48 ms on the clock) with neither, open and close; main showed neither for 120 ms on
  the open and both for about 97 ms on the close.
- A second tap 160 ms in: the walk stops on its pointerdown and restarts from rest on its click, so
  the band drops from about 540 to 60 px/s for about 100 ms and lands at 517 ms. On a real phone
  the stop lasts the finger's contact time too. The fix is to ignore the door's press while walking
  and stop only on what fights the walk (a swipe's pointercancel, a wheel, a key).
- The face fading in over the hull crosses the face's words with the drawing's lines and boxed
  number for about 3 frames. Main does the same, so it isn't the rider's, and fading the drawing out
  first would blank the landing.
