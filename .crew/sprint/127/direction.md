# Sprint 127 direction (Iris): the walk on phones, and the marks at 1280 × 800

**Measured on main's product code** (`e8098a8`; this branch's `8362550` adds only `pr.md`):
- a scratch `next build` and `next start` on :3471 with no feed: 126 newest, on 1.2, a bow frame;
- the suite's Chromium headless shell, at 390 × 664 and 320 × 568 (DPR 2, touch) and at
  1280 × 800 and 1440 × 900 (DPR 1).

The frames are in `design/` (`frames.json`). The walk in them is a prototype: `[data-pan]`'s scroll
stepped on smoothstep, then the door pressed.

## Call 1: the walk (below 768)

### What a phone does today

- A face takes the band's place on the film: the band, the strip and the since line. Whatever the
  band does under an open face is unseen.
- A press anywhere on the band or the strip is the door's. It opens D's face, the newest merged
  plank, at rest and live.
- **The press shows a cut and a hole** (`today-390-press.webp`).
  - The chunk cuts the band at the press.
  - The strip and the since line go at once (`:target`, visibility).
  - The face's 200 ms fade holds it at opacity 0 until 120 ms (keyframes 0, 0 at 0.6, 1).
  - Read 33 ms after a press, with the band swiped to the stern: the band is already at the bow
    (`scrollLeft` 0), with no strip, no since line and no face. For 120 ms the ship jumps end to end
    over an empty strip. That is the slideshow.
- **The close overlaps.** After Put it back, the strip and the since line show on the first frame
  (19 ms) while the face fades from 1 to 0 by 116 ms. For about 97 ms both texts show through each
  other.

### Where the walk is seen

The walk is seen only where the band is in view when it has to move, which is a press on the door.
Everywhere else a face covers the band, so it cuts there, unseen.

| How a face opens or closes | Full | Calm, and reduced motion (Calm by default) |
|---|---|---|
| A press on the door (a tap or click anywhere on the band or the strip, or Enter on the focused door) when D's plank isn't wholly in view | **walks**, then the face fades in | cuts on the frame the face is wholly opaque |
| The same press with D's plank wholly in view | stays; the face fades in | stays; the face fades in |
| A landing on `/#N` | cuts at mount, under the face open from first paint | the same |
| A step (‹ N, N ›) or ← → from an open face | cuts under the face (a step swaps faces at once) | the same |
| Back or Forward onto a face | cuts under the face (it opens at once) | the same |
| Put it back, Escape, Back | stays: the band is already on that plank's end | the same |
| A press while the loft or the week's replay plays | cuts: the face opens at once, as today | the same |

- **Wholly in view:** the seat's 2D plank, butt to butt (`PLANKS` x0 to x1) as drawn at the band's
  present scroll, lies 8 px or more inside each edge of the window. Every seat lies so inside its own
  end's frame; the tightest is 10.9 px from the edge at 390 and 14.4 at 320 (sprint 126).
- **Where it goes:** to `frameEnd(seat)`'s end, the end today's cut uses, never to a stop centred on
  the plank. The band keeps two rests, the ship's two ends.
- **How often it's seen:** 20 of the 22 seats are held by one end only. 2.1 and 4.1 are held by
  both, and so is 6.0 at 320.
  - So the walk runs whenever the band is at D's far end: after a visitor's swipe, after a face for
    a seat at the other end was put back, and, **live, whenever the pencil's end isn't D's.**
  - During this sprint's own run the pencil takes 3.1, a stern frame, and D (126, on 1.2) is held
    only from the bow. Every press on the phone's door during the run walks.
- **The roadmap's "a step pans before a plank opens" is, on a phone, the door's press.**
  - A pan inside an open face would play under the film.
  - Closing the face to show one would make reading the faces a slideshow.
  - **Needs decision (Atlas):** `pr.md`'s goal says "a step pans the band". I'd write "a press pans
    the band to its plank before the face opens".

### The walk

- **It is the scroller's own scroll.** The chunk sets `[data-pan]`'s `scrollLeft` each frame, and the
  2D and the 3D follow it on the scroll timeline exactly as they follow a swipe.
  - With one source of motion they stay registered at every frame.
  - A later swipe starts where the walk left the band.
  - The model draws no frame.
- **Length:** 400 ms over the whole range (163 px at 390, 128 at 320, 183 at 430). From part of the
  way along, after a partial swipe, it takes 200 + 200 × d / R ms.
- **Curve: smoothstep, `3u² − 2u³`** (`lib/model/moment.ts` exports it).
  - Its peak is 1.5× the mean speed, 611 px/s at 390.
  - It has moved 7 px by 50 ms and 25 px by 100 ms, is half way at 200 ms and 138 px along by
    300 ms.
  - It is a dolly that leaves and lands softly, visibly under way inside the 100 ms answer
    (`walk-390-*.webp`, `walk-320-*.webp`).
- **The sequence:**
  - **The press starts the walk.** Through its 400 ms nothing else changes: the strip, the since line
    and the door's "Open" hold as at rest, the address stays, and no face shows.
  - **On the frame it lands,** the address becomes `#N` and the face opens by today's path. It is
    wholly in at 600 ms.
- **The address changes when the walk lands, not at the press.** This is my recommendation; the
  mechanism is Forge's call.
  - The chunk takes the door's click (Enter fires it too), with `preventDefault`, only when it will
    walk, and sets `location.hash` as the walk ends.
  - Until then nothing is open, so Back does what it does at rest.
  - Every hold above comes free, with no new CSS, since `:target` isn't set yet.
  - Without the chunk the door is the plain link it is now.
- **Interrupts:**
  - A touch or a wheel on the band during the walk stops it where it stands and opens nothing.
  - Escape stops it and opens nothing.
  - A second press walks again from where the band is: one face, never two.
  - A width change stops it, opens the face at once and cuts.
- **Where scroll timelines are missing** (`@supports not (animation-timeline: --pan)`, such as
  Safari before 26), nothing walks or cuts. A scroll there moves only the unseen door, so a walk
  would be 400 ms of nothing before the face. The press opens at once, as today.
- **Pixel's follow-up, the composited follow: yes, this sprint, before the walk.**
  - It is CSS: each child's `translate` is keyframed on the `--pan` timeline, in place of `--pan-x`.
  - The served frames, the no-timeline fallback and every number's and dot's centring must read as
    main draws them (PF2 and E1 unedited).
  - The walk would run without it. It earns its place because a swipe and the walk are the same
    motion, and this is the version the compositor can carry.
- **Bytes:** the walk lives in `lib/model/mount.ts`, with nothing in `components/model.tsx` (0 B
  outside the chunk). I'd expect about 600 B gzip with the rider below, well inside a third of the
  3,591 B left.

### The rider: the face's fade on phones

The walk's arrival is the face's fade, and today's fade has the 120 ms hole. Below 768, in Full and
Calm, the strip and the since line become the fade's leaving layers, as the closed face's form is at
the desk in Calm:
- **Opening:** they fade out by 0.4 of FADE_MS (80 ms), and the face fades in from 0.6 (120 to
  200 ms).
- **Closing:** the clock runs back. The face goes by 80 ms, and the strip and the since line come in
  over the last 80.
- No frame shows the strip's words and the face's at once, and none shows neither for more than
  40 ms.
- The door's "Open" goes and comes with `:target` as today: one word, under 80 ms early.

### Calm, reduced motion, Off, no WebGL, scripts off

- **Calm:** no walk.
  - A press fades the face in over the band where the band stands.
  - The band cuts to the seat's end on the frame the face is wholly opaque (200 ms), not at the
    press.
  - Put it back shows the plank in view, with no motion.
- **Reduced motion:** Calm by default, so the same. A visitor who presses Full gets the walk: the
  mode decides, as it does for the unloft.
- **Off, no WebGL, scripts off:** no chunk, so nothing walks or cuts.
  - A face opens and closes as a CSS cut.
  - The band holds the served frame, or wherever the visitor's swipe left it.
  - Recorded, not failed, as PF5 does.
- **Short phone windows, and 768 to 1023:** no crop, so nothing to walk.

### What a check should hold

At 390 × 664 and 320 × 568, in Full, walking from D's far end:
1. **When it walks:** only on a door press at rest, never at mount, on a poll, on a feed change or on
   a merge. It goes to `frameEnd(D's seat)`'s end, and never runs while D's plank is wholly in view.
2. **The time:**
   - The band has moved by the frame after the press, and by 20 px or more at 100 ms at 390.
   - It lands at 400 ms ± 2 frames over the whole range.
   - It is within 2 px of smoothstep at 100, 200 and 300 ms.
3. **What holds until it lands:**
   - The address is unchanged and no face shows.
   - The strip, the since line and the door's "Open" keep their boxes and ink.
   - Every box above the band holds to 0.5 px.
   - `scrollY` doesn't move, `scrollX` stays 0, and `scrollWidth − clientWidth` stays 0.
4. **Registered:** on every frame of the walk the 2D's outline and the canvas share one translate,
   to 0.5 px, and the model draws no frame.
5. **The landing:** `#N` is set on the landing frame, the face fades as the rider says, and it is
   wholly in by 600 ms plus 2 frames.
6. **Interrupts:** as listed. A touch leaves the band where it stopped, with no face and no address.
   One press, one walk, one face.
7. **Unseen elsewhere, in Full and Calm:** for a step, ← and →, a landing on `/#N`, Back or Forward
   onto a face, and every Calm press:
   - the band's offset changes only on frames where the face's opacity is 1;
   - and only when the new seat isn't wholly in view.
8. **The close:** after Put it back, Escape or Back, the offset doesn't change from the press to 1 s
   after, and the plank lies wholly in view.
9. **The fade:** no frame with both the strip's words and the face's, and at most 40 ms with
   neither.
10. **Tab:** no new Tab stop; PF3's Tab order equals main's. After Enter, the door keeps focus and
    the band's ring for the whole walk.
11. **Without the chunk or scroll timelines:** no scroll by script, recorded.
12. **A kept check that moves:** E22's press after a swipe now walks first. The face still opens, so
    its read waits for the landing (Probe's mutant will say).

### What I'm steering away from

- **`scrollTo({ behavior: "smooth" })`:** the engine picks the curve and the time (Chromium's by
  distance, Safari's its own), so the walk could be neither timed nor checked.
- **A stop centred on the plank:** 22 stops make a carousel. The walk goes to the ship's end, the
  rest the served frame and the cut already use.
- **The wrong curves:**
  - the unloft's cubic in-out peaks at 3× the mean, 1,222 px/s at 390, a lurch mid-way on a 163 px
    move;
  - an ease-out flick is a carousel's snap;
  - a spring, because a hull doesn't bounce.
- **A pulse or glow on arrival:** the boxed number rides in with its plank and matches the strip's
  box under it.
- **A cross-fade between the ends for Calm:** two hulls at half ink read as a misregistration.

## Call 2: the makers' marks at 1280 × 800: leave it

**The placement stays as it is.** No placement rule names Forge at 1280 × 800 without breaking the
fit, because the marks there don't compete for room.
- **On main, 126 newest, Full at rest:** 5 of the 21 markable planks show a mark: 117 Quill;
  123 Iris, Quill; and 114, 121 and 107 Pixel (`marks-1280.webp`). 126 is the face's plank and
  carries none. The cold read counted 6 on 125's head; 126 now sits on 104 Pixel's seat.
- **With only Forge's planks trying:** I rewrote the served HTML so that only the 11 planks whose
  Drawn list names Forge kept `data-drawn`. 0 of 11 held a line at 1280 × 800.
  - Pixel's planks alone held the same three (114, 121 and 107) as with all 21 trying.
  - At 1440 × 900, Forge's alone held 125, 106 and 109, the same three as with all.
  - So no mark takes another's room, and a "cover every name first" rule would have nothing to
    choose between.
- **Why:** at 1280 × 800 the hull is drawn at 0.86 of its 1440 size (its outline 1,039 px long
  against 1,215), and the 3D's faces shrink with it.
  - Forge's single-name planks in the hull (106, 118 and 125; 115 is led out) are too shallow for a
    line's 19.5 px.
  - "Forge, Pixel" is a 98 px line and needs a longer face still.
  - The 2D with WebGL refused (unrimmed) signs 17 planks at 1280, Forge on 6 of them; Off (rimmed)
    signs 1, 123.
- **The only ways to name him there break rules Lb kept:** a smaller name (12 px was retired), less
  air than 2.5 px, a first name alone, or a led-out mark. Each would sign a plank its line doesn't
  fit. A rule that picks marks by roster would also be one more way of biasing whose names show,
  the lesson of sprint 125's descender box.
- **And he is named in that window today:**
  - the face's "Drawn Forge, Pixel · Checked Lens · Tested Probe";
  - the foot's "Newest, 126: … By Forge, Pixel, Lens and Probe".

  So 1280 × 800 at rest names Forge, Pixel, Iris, Quill, Lens and Probe. When the newest plank is
  Pixel's alone, Forge drops out of that window. That is the record, not the placement.

## What I couldn't verify

- the walk on a real phone and its feel at 120 Hz, and scroll timelines in Safari 26 or Firefox;
- the live state (the pencil on 3.1 and a walk to 126). I computed it from `ORDER` and `PLANKS` and
  didn't serve it;
- the rider's fade: the frames show today's fade, without the strip's layers;
- dark-scheme frames (the walk changes no colour).
