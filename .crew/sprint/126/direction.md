# Sprint 126 direction (Iris): the phone's frame

**Where it stands.** This is the phone half of my sprint 123 canvas
(https://claude.ai/artifact/TozcqtCXF2Skogw2kszCEa, item 9 and decision 7), now measured on this
head and drawn for every seat case. Where it differs from the contract (`contract.md`), it governs
the visual detail. The frames are 18 WebPs in `design/`, listed in `design/frames.json`.

**How I measured.** A scratch `next start` of `8f5ba19`, with 1.5× injected as CSS, in the suite's
headless shell at DPR 2. There were four servers:
- no feed, 125 newest;
- a live fixture, 126 in pencil;
- stand-in records to 131, the forward seat 3.3;
- stand-in records to 133, the sternmost seat 1.0.

I slid the settled 3D so its end in place sat on the 2D's end station, which Pixel's pose now does
(939ea7b). The band's height and the links didn't move.

## 1. The frame

- **Two frames, by `frameEnd`.**
  - The end in place keeps **20 px** from the window's edge: the 2D's end station, with the 3D's
    ink on it to 2 px.
  - The other end runs off the window, cut mid-plank.
  - The hull is 513 px long at 390 and 408 at 320, so a swipe has 163 px and 128 px to travel.
- **The pose is Pixel's: yaw −32°, pitch 16°.** The length is held end to end and the hull is centred
  in the band.
  - The ink box stays at least 4 px inside the band's top and foot (Pixel: 4.75 to 6.75 at the top,
    4.9 at the foot, 390).
  - The band keeps today's height, 126.7 at 390 and 104.4 at 320, so the links' foot stays at 649.9
    and 558.5 (F2 holds).
  - My canvas grew the band 12.4 px, which fails F2. The 1.5× is paid for by the figures' row and
    the tier, never the links.

| Case | Seat, share of length | In place | 2D plank in window, 390 / 320 | To the cut edge | Number's x, 390 |
|---|---|---|---|---|---|
| At rest, midships (125) | 2.1, 0.33 to 0.63 | stern | 189–343 / 155–277 | 47 / 43 | 266 (0.68 of window) |
| Live, pencil (126) | 1.2, 0.50 to 0.86 | bow | 114–298 / 96–243 | 114 / 96 | 206 (0.53) |
| Forward (stand-in 131) | 3.3, 0.80 to 0.95 | bow | 267–346 / 218–281 | 267 / 218 | 301 (0.77) |
| Aft (stand-in 133) | 1.0, 0 to 0.14 | stern | 20–92 / 20–77 | 298 / 243 | led out, box at 80 |

- **All 22 seats lie wholly in their own frame.** The tightest is 0.1, 10.9 px from the cut edge at
  390 and 14.4 at 320. The next merges frame stern, bow, bow, stern, bow, stern, stern (127 to 133).
- **Painted, by FS1's metric (light, Full):**

  | Window | Production | Stern frame | Bow frame | Floor |
  |---|---|---|---|---|
  | 390 × 664 | 328 × 82.5 = 27,060 | 370.5 × 115.5 = **42,793 (1.58×)** | 370 × 122.5 = **45,325 (1.67×)** | 40,467 |
  | 320 × 568 | 263.5 × 66.5 = 17,523 | 300 × 93.5 = 28,050 (1.60×) | 300 × 98 = 29,400 (1.68×) | |

  Pixel's build reads 42,665 and 43,407 at 390.

## 2. The scroller

- **The crop is the only cue.** The cut end runs off the phone's own edge, mid-plank, which no drawing
  does unless it is bigger than the sheet. The end flips on 14 of 22 merges, so a returning visitor
  meets the other end. I'm steering away from three defaults:
  - an edge fade, which would dim the very ink at the cut and reads as a carousel;
  - a peek or nudge animation, motion nobody asked for, which Calm and reduce would lose;
  - snap points, which turn two ends into two slides.

  The frame is complete at rest (the seat, one end and the boxed number over the strip's boxed
  number), so not swiping costs nothing.
- **No scrollbar:** `scrollbar-width: none`, plus `::-webkit-scrollbar` for older Safari. A desktop
  window under 768 would otherwise add a classic bar of about 15 px to the band, past F2's 0.1 px at
  393 × 659.
- **The rest of the scroller's behaviour:**
  - `overscroll-behavior-x: contain`;
  - free momentum, so it rests where the finger leaves it;
  - a vertical drag scrolls the page.
- **First position without script: the served frame, set in CSS.**
  - Stern is the scroller's start.
  - Bow puts the scroll origin at the end, with `flex-direction: row-reverse` or `direction: rtl`
    on the scroller (its content `ltr`).
  - Measured in Chromium: both start at the end, and `scrollLeft` reads 0 there and −163 at the
    stern end (a 390 band with 553 px of content). A lone `scroll-snap-align: end` didn't move the
    start.
  - **So PF2's oracle can't read the bow frame as `scrollWidth − clientWidth`.** It should read the
    2D's end station at 20 or W − 20 (1 px), or |scrollLeft| from the origin.
- **First position with script:** the same position. The chunk never scrolls the band at mount, on a
  poll or on a feed change. Its one scroll is the face's cut (section 3).
- **The door is one door, in Z1's box** (the band's top to the strip's foot, full width), inside the
  scroller.
  - The strip's words lie under it and hold still while the hull pans.
  - A swipe anywhere in that box pans the band, and a tap opens D's face.
  - The focus ring stays today's: 2 px out above and below the band, and 2 px in at the window's
    edges. The band draws it (`:has(:focus-visible)`), never the door, whose outline the scroller
    would clip and carry.
  - No new Tab stop. → and ← take native 40 px steps.

## 3. What's lettered

- **On phones: the newest's number boxed, and during a run the pencil's dashed one.**
  - No makers' marks (a face needs about 19.5 px, and phones have 8 to 14).
  - No station figures and no led-out tier.
  - The station lines, the DWL and the base line stay in graphite.
  - Numbers ride the scroller with their planks, never pinned to the window.
- **On its plank, by one rule (amended after Forge's and Pixel's reads, 34 × 19 box).**
  - The box is centred on the seat's anchor: `numberX`/`numberY` in the 2D, and its projection on
    the settled 3D.
  - It then takes the least vertical move that keeps its outer edge 2 px inside the outline (the
    sheer above, the hull's lowest edge below).
  - It stays on its plank only if, after that move, its centre lies on its own plank's face or
    within 2 px of it. That must hold in both the 2D and the settled 3D, at every phone width from
    320 to 430.
  - Otherwise the seat is led out at every width and in both drawings. One list keeps Off, the
    first frame and the settled 3D lettering a seat in the same place, so the loft never swaps a
    number's place. A place never turns on the window's width.
  - **Pixel's 3D read (yaw −32):**
    - 9 seats fit with no move: 1.1, 1.2, 1.3, 2.1, 2.2, 3.2, 3.3, 4.1 and 4.2.
    - 0.2, 5.2, 0.1 and 3.1 fit with a move. At 390 the moves are 2.6, 0.9, 4.7 and 1.5 px; at 320
      they are 4.9, 3.3, 6.1 and 4.4.
    - 2.0, 4.0 and 5.1 fail, because at their anchors the face is the turned hull's underside aft.
      So does 0.0, which has no room at its anchor at any width.
  - **The list:** on its plank, 13 seats (the 9, plus 0.1, 0.2, 3.1 and 5.2). Led out, 9 seats.
  - **Settled on Pixel's 0bb1207, at all nine phone rows:**
    - Every on-plank centre lies on its own face, except 0.1 and 3.1 at 320 × 568: 0.1 lands
      0.61 px below its face (moved down 6.1) and 3.1 lands 0.32 px above (moved up 4.4).
    - Both are inside the 2 px, so the list holds. Forge's 2D has 0.1 at 1.6 px.
- **The box fills to its outline.** Today's box is a 28 × 13 film chip in a 1 px ink outline at a
  2 px offset, 34 × 19 outside, and the 2 px ring is transparent. On a 12.3 px 2D plank the seams ran
  1 to 2 px inside that ring and read as doubled rules. So the fill reaches the outline, and the
  seams stop at its sides. This applies in the 2D and the 3D, in both schemes.
- **Led out: 0.0, 1.0, 2.0, 3.0, 4.0, 5.0, 5.1, 6.0 and 6.1, at every phone width.** On the 3D
  these are the stern's underside, slivers or the keel (1.0 is 5 px, 6.0 is 4, and 3.0 and 5.0 are
  too thin to map), where the box would cross the outline or leave its plank.
  - **The box takes a fixed pocket.** For six aft seats (0.0, 1.0, 2.0, 3.0, 4.0 and 5.0, all
    stern frames) it sits under the counter at 0.12 of the length. 5.1 and 6.0 share the foot
    pocket at 0.20 (below). For 6.1 (a bow frame) it sits under the forefoot at 0.95. Pinned at the
    seat, never slid along the plank.
  - **Its height:** centred between the lower of the 2D and 3D outlines and the band's foot, at
    least 4 px off each.
  - **Its leader:** one straight 1 px line in the leader's ink, from a 2.5 px dot to the box's
    nearest edge.
  - **The dot** is one hull point, drawn by the 2D and projected by the 3D. It sits on the plank's
    mid-depth line, at the point nearest the pocket's box where the 2D plank is at least **5 px**
    deep at 320 and 4 px from its butts. That gives today's dotPlace clearance, 1.25 px each side of
    the 2.5 px dot.
    - I first wrote 2 px. On Forge's f0df3f0, 6.0's dot then sat on the keel strake's after tip,
      merged into the outline, and its leader met the hull at about 8°, reading as a tangent to the
      keel with no target.
  - **A leader crosses the outline at 15° or more to it.** Outside that crossing, it never runs
    within 3 px of the outline or a seam for more than 6 px of its length.
    - **6.1 is the one exception.** It is the keel strake forward, and any leader from its face
      leaves the hull where the forefoot is still shallow.
    - Its box drops to the same height as 6.0's, the outer edge 4 px over the band's foot, still
      at 0.95 of the length, so the leader falls toward it.
    - If the crossing then reaches 15°, the rule holds. If not, 6.1 keeps its best crossing of 11°
      or more, recorded. Its dot is on a face 5 px deep, so the target reads, unlike 6.0's first
      dot on the keel's tip.
    - **Settled on Forge's 483e4a7:** 6.1 crosses at 16°, so the exception isn't used. Its leader
      runs 63.7 / 84.4 / 96.3 px at 320 / 390 / 430. 6.0's dot sits at 0.348, and its leader
      crosses at 22° and runs 44.3 / 60.2 / 69.2 px.
    - I read Forge's Off stills at 390 and 320: each dot shows on its keel strake's face and each
      leader reads as pointing at that strake.
  - **The base-line clearance of a flat leader is read along its run, not within 6 px of its box.**
    A converging line meeting its box can't read as a second base line, and a parallel run can.
    - 6.0's leader passes 5.3 px off the base line at 320 (6.1 at 430) only where it enters its box,
      at 11° from flat. So it passes.
    - A pocket's box that straddles the base line knocks the base line out under it, as the box
      fills to its outline.
  - **6.0 takes its own pocket:** under the counter at **0.20** of the length, the box's outer
    edge 4 px over the band's foot, at every width.
    - I first set 0.24. Pixel measured the room over the box there against the lower of the 3D's
      underside and the 2D's: it ran from 5.3 px at 430 × 746 down to −1.5 at 320 × 568, because the
      3D's underside sits 2.8 to 4.3 px under the 2D's.
    - At 0.20 the least room over all nine phone rows is 4.9 px (320 × 568 binds; 0.205 gives 4.3,
      0.210 gives 3.3).
    - Its leader then rises from the box to the dot at about 0.345. My rough sum: about 57 px at 390
      and 66 at 430, about 10° from flat, so it falls under the flat cap. It crosses the outline near
      23°.
    - Forge and Pixel read the real figures off the build.
  - **5.1 shares 6.0's pocket at 0.20.**
    - From any dot on 5.1's face, a leader to the 0.12 box crosses the 5.0/5.1 butt inside the hull
      (0.1 px off it at 390 and 320, Probe's E1).
    - Dropping 5.1's box to the foot at 0.12 instead gives a steep leader of 81.1 px at 430, over
      the cap.
    - At 0.20 (Forge's 8459c7a) the dot sits at 0.276. The leader crosses the outline at 50° and
      runs 16.8 / 26.3 / 31.7 px at 320 / 390 / 430.
    - The box keeps 6.5 / 13.4 / 17.4 px under the outline, and the leader keeps 12.9 / 13.4 /
      13.7 px off the base line.
    - During a run, if the newest and the pencil both need this pocket, the newest gives way, as
      for any shared pocket.
  - **The leader's limits, by kind, at every width from 320 to 430:**
    - A steep leader, one that crosses strakes, is at most 80 px long.
    - A flat leader, within 15° of horizontal and running on the film under the hull for most of
      its length, is at most 100 px. That is the wide drawing's own led-out grammar, and a long
      line can't read as a station line when it doesn't stand vertical.
    - A flat leader keeps at least 6 px off the base line and the band's foot, so it never reads
      as a second base line.
    - Every leader keeps at least 2 px off any butt and any number, and may cross the outline.
  - **Forge's 2D read (320 / 390 / 430):**
    - Steep leaders run 18.5 to 71.9 px (0.0 is the longest).
    - Flat ones: 5.0 runs 28.4 to 46.9, 5.1 44.3 to 69.0, 6.0 61.0 to 92.5 and 6.1 43.0 to 67.3.
    - A cap read at 320 alone is ruled out, since a cap must hold at every width.
    - 0.1's centre lands 1.6 px off its face at 320, so it stays on its plank.
  - Drawn for 133 at 390 and 320: at 390 the box is centred at (80, 522) and its leader runs at
    62°. The box's outer edge keeps 14.5 px over the band's foot and about 20 under the counter.
- **During a run:**
  - The pencil keeps its dashed box on its plank, with the copper pen.
  - The newest takes its plain number on a 2 px film chip.
  - If their digit boxes come within 8 px (Ha's rule), or both need one pocket, the newest's
    number hides. The strip's "Open 125" still names it.
  - Measured: the digit boxes are 12.3 px apart at 390 and 17.9 at 320 (7.3 and 12.9 outside the
    outline and chip), on rows 15.5 px apart.
- **The face's place never follows its seat.** On phones the open face takes the band's place, and
  the closed face (the strip) stays at the text edge. So a seat near the window's edge moves neither.
  - With the chunk: at the open, the band cuts to `frameEnd` of that face's seat, instantly and
    unseen under the face. Each step cuts again.
  - Put it back, Escape and Back leave the band on that seat, with no return to the served frame
    and no motion.
  - Without the chunk, the served frame stays (contract check 5, recorded).

## 4. Off, reduced motion and no WebGL: the composed still

- **Off and no WebGL:** the server's 2D at 1.5× in the same frame.
  - The same end on its station at 20 px, and the same scroll, in CSS.
  - The outline box is centred in the band, like the 3D. It is 97.1 px tall at 390, and my sketch
    left 16 px over it and 13.6 under.
  - It keeps the washes and seams, and the boxed newest by section 3 (the pockets included).
  - During a run, the 2D's hatched pencil with its dashed number and copper pen.
- **Reduced motion (Calm by default):** the 3D fades in to the same settled frame and lettering, with
  no travel.
- **Full's first frame is that still.** The loft lifts it in place, with both ends held on the 2D's
  stations.

**Fresh read against the calibration:** 390 at rest scores 8.5 against production's 8.1, and 320
scores 8.0 against 7.7. That is the canvas's score, now with the links where production keeps them.

**What I couldn't verify:**
- a real phone, Safari's or Firefox's scroll origin, and the swipe's feel;
- the pockets for 3.0, 5.0, 6.0 and 6.1, which are computed, not drawn;
- my frames use −36° slid into register, with the numbers set by hand. Pixel's −32° frames with the
  rule's numbers are the build's to show.
