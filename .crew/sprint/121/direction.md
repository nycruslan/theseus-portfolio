# Sprint 121 direction (Iris): the unloft (Hc)

This answers the brief's six calls for `contract.md`. Pixel builds from it as written. The canvas
(https://claude.ai/artifact/YaG6J1ZaXKqdVTuFxnrL9L) has no comments, and Hc adds no artboard to
it. The frames are in `design/`, listed in `frames.json`:
- `unloft-timing.webp` charts the clock as first written (the turn's window has since moved, below);
- `today-1440-open-113.webp` shows today's open face, with the empty column the plank lands in;
- `today-1440-off-open-113.webp` shows Off's open seat, the look the 3D seat takes.

**The idea:** the plank is drawn out of the ship the way a drawing draws out a detail.
- It leaves its seat and turns inside up about its own chord.
- On the way it **unbends into its own spiled shape** (`lib/strake.ts`'s `develop`) and loses its
  shading, so the lit 3D plank lands as the drawn strake: flat card with a 1 px ink edge.
- The ship recedes under the film while the plank stays at full weight. The open seat, its edge
  in ink and its boxed number are the detail's callout.

A flip card keeps its shape, turns in place and carries its words on its back. This plank changes
shape and place, and its words are lettered beside it once it lands.

**Measured on production** (19 Dec, about 21:17 UTC, live with 121 in pencil, the 1243 headless
shell at DPR 1):
- With a face open today (Hb), the strake column is empty and the 3D seat stays seated under the
  0.55 film (113 at 1440 × 900).
- The closed face's strake column, which is where the plank lands:

| Window | Column (x) | Its top (y) | The strake's scale |
|---|---|---|---|
| 1440 × 900 | 924 to 1304 | 530 | 1.30 px a hull unit |
| 1366 × 625 | 873 to 1223 | 320 | 1.19 |
| 1024 × 768 | 784 to 984 | 464 | 0.63 |

- Faced planks today: 109 to 120. Seats 111 (1.0), 118 (2.0) and 119 (3.0) sit under the counter,
  115 (6.0) is the keel's wedge, and 117 (0.1) is the longest strake.

## 1. The unloft: Full, from 1024, 700 ms

**One clock for everything, `u`, from 0 to 1.**
- It runs up at 1/700 per ms for the unloft and down at 1/500 per ms for the put-back.
- Every look below is a function of `u` alone. A reversal turns the clock round where it stands,
  so two animations can never stack.
- Drive the page's layers from that same clock as the canvas. For example, use Web Animations on
  the faces, the caption and the note, read their `currentTime` each frame, and set
  `playbackRate` to −1.4 for the put-back. That way words and plank can't drift apart on a slow
  frame.
- Positions come from elapsed time, never from a frame count.

The curves are `lib/model/moment.ts`'s: `outCubic`, `inOut` (cubic), `smoothstep`, and linear.

| Phase | ms of 700 | `u` | Curve | What |
|---|---|---|---|---|
| Seat opens | 0 | 0 | cut | The near side goes and the inside shows behind the plank (section 3). The box moves to this plank's hull number (Hb1). |
| Closed face out | 0 to 120 | 0 to 0.171 | linear | The shown face's words and its strake go, with the caption. If the plank pressed *is* the shown one (the newest), its words hold and only its strake goes. |
| Veil | 0 to 240 | 0 to 0.343 | `outCubic` | The ship and its lettering go from 0 to 0.55 film. |
| Lift | 0 to 180 | 0 to 0.257 | `outCubic` | Out of the seat by 8 hull units along the replay's "out" (up the screen and half as far toward the viewer): 11 px at 1440, 8 at 1366, 7 at 1024. It starts from proud's offset if the plank is proud. |
| Turn | 250 to 550 | 0.357 to 0.786 | `inOut` | 180° about the plank's own chord, top seam toward the viewer, so its inside faces up and its top seam ends lowest, as the strake draws it. |
| Travel | 100 to 700 | 0.143 to 1 | `inOut` | Its centre on a straight line from the lifted place to the landing's centre. |
| Flatten | 260 to 640 | 0.371 to 0.914 | `smoothstep` | It unbends to the developed shape, its chord levels, its scale goes from the hull's to the column's, its shading goes (lit share to 0) and its wash goes to `--card`. |
| Words in | 540 to 700 | 0.771 to 1 | linear | The open face's words, the note in the caption's column and the strake's number. |
| Landed | 700 | 1 | | It stops dead: zero velocity, no overshoot. No frame is drawn after it. |

**First answer:** on the first frame after the click, the lift is about 3 px along and the film at
about 0.1. That answers within 100 ms.

**The path:**
- It is a straight line, as a projection line is. The lift and the travel overlap by 80 ms, so the
  corner between them rounds itself.
- The plank never leaves the band, and it passes in front of every plank (the replay's near depth).
- By 540 ms it is 92% of the way there and 83% flat, so no word is ever set over it mid-flight.
- **The turn is centred on the travel's fastest moment** (400 ms, half the way). Pixel's 04ab41f
  turned over 100 to 460 ms, so the plank went edge-on at about 250 ms, 6% along, at its seat, and
  read as a flip in place (my early read).
- **Its middle holds on its seat's middle** (within 2 px) until the travel moves it, so the lift is
  the only motion in the first 100 ms. In 04ab41f, 110, 117 and 120 slid 40 to 45 px along their
  length by 100 ms, as the flyer dropped the hull's perspective.
- **The hull numbers it passes over hide** while its outline covers their middles, a hard cut, by
  the replay's rule (`occludeReplay`, `.crew/sprint/103/decisions.md` 3.1). In 04ab41f, 107 printed
  on 120's plank at 300 ms.

**The plank in flight (the flyer):**
- It is drawn as one piece in the replay's flight draw (`flightMaterial`), changed as follows:
  - **Both faces are drawn,** and the back face is lit as the front, with its normal flipped. It is
    never `uInside`: a plank out of the hull is wood on both sides.
  - **No hatch.**
  - **Its own edges** in ink at 1 px from the first frame off the seat, which is the face strake's
    stroke.
- Its alpha is 1 from start to end: it never fades, blurs or casts a drop shadow.
- **The turn's axis is the plank's own chord** (stern-end middle to bow-end middle) through its
  centre. It is never the hull's long axis: on that axis 107's counter planks fanned into shards
  (`.crew/sprint/107/iris.md`, change 1). 111, 118 and 119 are the counter seats to watch.
- **The flatten works in the plank's own frame.** The developed grid is laid on the plank's chord
  about its centre, then the lift, turn and travel move it as one, so the turn and the flatten
  overlap without the plank collapsing through its middle.
  - The developed grid is `develop()` run on the piece's own stations and rows, not the edge
    distances. Those would land every plank as a straight bar, while the newest's SVG strake shows
    its true curve, and the two must match.
- **The scale changes only inside the flatten window.** It runs from about 0.7 (1024) to 1.15
  (1366) of the hull's by window, so it reads as the drawing taking its figure's scale, never as a zoom.

**The landing:**
- **Where:** the closed face's strake column. Its left edge is the column's left and its width is
  (column − 30 px) × its share of the longest strake (`.face-strake > svg`'s rule). It is centred
  where the closed face centres its strake, with the chord level, stern to the left and the top
  seam lowest.
- **The landed plank stays in the canvas as the open face's strake** until the close, above the
  film. There is no hand-off to an SVG, so no frame can misregister.
- **Its number** (from 1366): 13 px, in ink, on the card at its deepest station, or led out 6 px to
  the right where the strake is under 17 px deep there. At 1024 it is always led out, as the closed
  face's `.face-strake-n` is. It fades in with the words.

**The film inside the canvas.**
- The plank and the seat must stand above the film, and a CSS film over the canvas would veil
  them. So in Full and Calm, with a settled model, the chunk draws the film itself:
  - the card, the seams, the outline and the shadow are mixed toward `--background` by one
    uniform, from 0 to 0.55;
  - the flyer, the open seat's inside and its rim are left out of that mix;
  - `[data-model][data-state]::after` is not drawn there.
- The drawing's lettering and lines, which CSS veils by `:target`, take the same 240 ms with
  `outCubic` as a `color`/`stroke` transition, keyed on a settled model.
- If Probe measures that transition costing style work (Hb1's 36% recalc), the lettering may cut
  at the press. The canvas still fades.
- **At `u` = 1 the band equals Hb's open state today, but with the seat open and the strake
  landed.**

**The scroll keep (check 8):** a press that opens a face above the window scrolls by sprint 120's
rule (up only, the number's ring 16 px under the bar). It does this instantly, on the click, before
the unloft's first frame. The flight then plays in a page that holds still. Never smooth-scroll
during the flight.

## 2. The put-back: 500 ms

"Put it back", Escape and Back run the same clock down at 1/500 per ms. Read in put-back time:

| Phase | ms of 500 | What |
|---|---|---|
| Words, note and the strake's number out | 0 to 114 | linear |
| Travel back | 0 to 429 | `inOut`, the same straight line |
| Unflatten | 43 to 314 | It takes its curve, its shading and its wash back first, off the pattern. |
| Turn back | 107 to 321 | Outside out again, the top seam rising away. |
| Film lifts | 329 to 500 | 0.55 to 0 |
| Home | 371 to 500 | The lift reversed is a cubic ease-in: driven into the seat and stopped dead, the replay's knock. |
| Closed face and caption back | 414 to 500 | linear (if the plank was the shown one, its words held throughout) |
| Seat closes | 500 | On the frame it is home, the flyer goes and the card's plank shows in the same frame. |

**The door's ring** comes back with the closed face, on its layer. After a keyboard close in
04ab41f, the door's 2 px ring stood round an empty box from 100 to 414 ms, before the face's number
was back.

## 3. The open seat in the 3D: Fc's look

- **The replay's open seat:** the near side is gone (`uLooks[slot].x`), and the far side's back
  faces show unlit in `uInside` with their seams through it. That is `#8c9491` in light, and in
  dark the film taken 55% toward black (`REPLAY_INSIDE_DARK`).
  - **Accepted from Pixel's 04ab41f:** the inside is painted on the seat itself, not drawn from
    the far side's back faces. Those would ink the far side's sheer, unfilmed, under the deck edge
    for as long as a face is open. Painted, it is Off's 2D seat exactly: the inside, the frames and
    the ink edge.
- **Its edge in ink at 1.5 px**, in the card's own pass. The near side's fragments within 1.5
  buffer px of the piece's edges are drawn in ink instead of being discarded.
  - That is Off's 2D seat, and my sprint-119 lesson: Fc's inside under a 0.55 veil without an ink
    edge reads as one darker plank, not as gone.
- **The inside and the rim stay out of the film.** The hull's boxed number stays at the seat in
  ink, above the film (Hb1, check 5).
- It shows from `u` > 0 until the seat closes, and for the proud cue (section 4).
- **Keep its frames** (my early read, against Atlas's decision 8, which drops them). Without them
  the light seat is one flat `#8c9491` band, which reads as a darker plank, not a gone one (my
  sprint-105 lesson). With them it reads as ribs showing, as Off's 2D seat does. They are one line
  of the card's shader, under 100 B by my estimate; Pixel measures.

## 4. The proud cue: Full, from 1024

**Who:** the plank under a fine pointer (`hover: hover`), and plank D while a door has
`:focus-visible`, so focus shows what Enter opens.
- **Planks that never stand proud:** the pencil plank and any plank a press takes nowhere.
- **Never while** a face is open, the unloft or put-back runs, or the moment or the replay plays.

**The look:**
- **Its seat opens** (section 3, with its 1.5 px rim) and the plank is drawn by the flyer, with its
  own 1 px ink edges, lifted straight up the screen.
- **How far:** 3 hull units rounded to whole CSS px, at least 2. That is 4 px at 1440 × 900 and 3
  at 1366 × 625 and 1024 × 768.
- **Not below 1024,** where a press fades rather than lifting, so a proud plank would promise a
  move that never comes.
- **The shadow line** is what that lift uncovers: a strip of the hull's inside, the offset's
  height, under its lower seam, closed by the seat's ink rim. This is the draughtsman's shadow
  line, the heavy edge away from the light, and the light here is upper left.
- **Its top edge** overlaps the plank above by the offset. It is in front.
- **Its hull number** may stay where it is: at 3 to 4 px, 04ab41f read as proud on 109, 110 and
  117 without it.
- **Nothing else moves or changes weight.**

**Timing:**
- In: 100 ms, `outCubic`.
- Out: 160 ms, `inOut`.
- Crossing from one plank to the next, one settles while the other rises, in the same flight
  draw.
- A press on a proud plank starts the lift from its offset.
- At rest without a pointer or focus, no frame is drawn.

**What reads as misregistration:**
- **These cut the cue** if they are seen at 1440 × 900 or 1024 × 768, in light or dark, and can't
  be fixed in the sprint (contract cut order, item 3):
  1. **The fill moves without its edges, or the edges without the fill:** two outlines the offset
     apart (my sprint-110 lesson).
  2. **The strip under it shows the plank's own fill or the card,** not the hull's inside: two
     planks printed off register.
  3. **A fractional offset at rest** (3.5 px): every edge smears into a grey double line. Whole px
     only.
- **These are must-fixes:**
  - any sideways part to the offset, so the ends slide against the neighbours' butts;
  - a strip on the top seam, or a soft blurred shadow (a UI card's);
  - any other plank, seam or the outline changing.

## 5. ← and → while a face is open: a cut

- The arrows, a step link and a press on another plank are all a walk. In one frame, at every
  mode and width:
  - the old seat closes;
  - the new one opens;
  - the new plank lies landed in the column;
  - the words swap;
  - the box moves to the new hull number.
- **Why not a slide:** a strake sliding out sideways while the next slides in is a carousel, which
  is my objection to chevrons. It also queues or drops frames under a held key.
- **Why a cut is right:** walked, the strakes change shape in place, like turning a drawing set's
  detail sheets.
- **A walk during the unloft** sets `u` to 1 first and then cuts.
- This takes the contract's second cut-order item (the walk's slide) off the table and frees its
  bytes.

## 6. Calm, reduced motion, Off, and below 1024

**Calm and `prefers-reduced-motion: reduce`, from 1024:** a 200 ms linear fade, and nothing moves.
- On the open:
  - the closed face's words and the caption go from 1 to 0 over 0 to 80 ms;
  - the open face's words, the note and the strake's number go from 0 to 1 over 120 to 200 ms, so
    two faces' words never stand over each other (they did at 100 ms in 04ab41f, at 1440 and 390);
  - fills and films take the whole 200 ms.
- **The canvas** (the film, the open seat and the landed strake) cuts at 100 ms, in the words' gap,
  since Atlas's decision 8 keeps the canvas out of the fade.
- The close is the same fade, reversed.
- No proud cue: they keep today's hover ink.

**Below 1024, in every mode but Off:** the same 200 ms fade, and no unloft. The face there covers
the ship and carries no strake, so the plank would have nowhere to land.

**Off, no WebGL 2 and no script:** a cut, as today.

**Landings:**
- **A cold load of `/#N`:** the seat opens and the strake lies landed at the settle, as a cut, with
  the face's switch to its full form. Hb1 still skips the replay.
- **A Back or Forward that reopens a face** is a cut. **A Back that closes** runs the put-back.

**Interruptions:**
- **Escape or Back during the unloft:** `u` turns down where it stands.
- **A press on the same plank during the put-back:** `u` turns up.
- **A press on another plank during the put-back:** the first one cuts home, and the new unloft
  starts in the same frame.
- **A press during the week's moment or replay** waits for its end (check 6), and `u` starts on the
  frame after the replay's last. Nothing of the face shows before then.

## The stop rule: what makes it a flip card

**Any of these, at 1440 × 900 or 1024 × 768, and I call Hc cut:**
1. **The outline that lands is the seat's outline turned over,** with no unbending: a rigid card.
2. **Perspective in the turn:** one end grows as it nears. The camera stays orthographic.
3. **The turn as a beat of its own,** in place at the seat or at the column, with the travel before
   or after it instead of through it.
4. **A card's dress:** a drop shadow, a rounded white card, or a word or the number on the plank's
   back.
5. **The plank crossfading** from seat to column instead of travelling.

**Must-fixes, not stop-rule items:** any frame larger than the column's scale, and an overshoot or
settle at the landing.

**Defaults I'm steering away from:**
- spring physics and overshoot;
- a FLIP zoom from the seat to the column;
- a perspective card flip;
- staggered slide-up text;
- a blurred backdrop for the film;
- a carousel walk;
- a fade standing in for the plank's own travel.

## The early read

As soon as Pixel's build runs, I'll read frames every 50 ms from the press to 750 ms, on
Playwright's clock.
- **Windows:** 1440 × 900 and 1024 × 768, light and dark.
- **Seats:**
  - 117 (0.1, the longest strake);
  - 110 (0.0, the stern's top);
  - 119 (3.0, under the counter);
  - 115 (6.0, the keel's wedge, edge-on in the pose and furthest from the column);
  - 109 (3.3, the shortest hop);
  - 120, the newest (its words hold).
- **Also:** the put-back from each, hover in and out at 0, 50, 100 and 160 ms, a walk, and
  Calm's fade at 0, 100 and 200 ms.
- **Pixel, please send:** the chunk's figure (the contract's 2.3 KB), and the draws a frame during
  the unloft while live with ticks. That is the 7 today plus the flight draw, so exactly B3.6's 8.

## What I'd cut, and in what order

The contract's order still stands, read onto this direction:
1. **The strake's number** (the contract's "strake drawn on the face"). The landed plank itself
   can't be cut: without it the plank vanishes at the landing.
2. **The walk's slide:** none is built (section 5).
3. **The proud cue.**

The flatten is the unloft, not a part of it: if it doesn't fit, Hc is a flip card and is cut whole.

**My sprint-118 item,** a 120 to 160 ms crossfade at the settle, isn't in this contract. It stays
out of Hc, so B3.1 needn't be re-read.

## What I couldn't verify

- **No prototype of the motion:** the poses come from the code (`moment.ts`, `stage.ts`'s
  `flightMaterial`, `lib/strake.ts`), not from rendered frames. The early read is where they're
  judged.
- **The hull's scale is estimated** from the hull numbers' spread, not measured. The strake column's
  scale is measured.
- **Not checked:** the chunk's bytes for `develop()`, a real GPU, Safari or Firefox.
