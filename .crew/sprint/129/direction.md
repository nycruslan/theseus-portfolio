# Sprint 129 direction (Iris): the move in (Ld)

**My call is (c).** La and Lb2 have already done the move in, so it is cut under its own stop rule.
Rest already opens on the full-size frame. Ld builds three things the loft needs instead:
- one cross-fade for every settled frame that arrives without the loft (call 2);
- the loft's first moving frame starts from frame 1, not from most of the way through (call 3);
- the band never moves by itself (call 4), so the replay doesn't track.

The camera gets no move beyond the loft's own dolly.

**Measured on main's product code** (`5065562`; this branch adds only `decisions.md`):
- a scratch `next build` and `next start` on :3451 with no feed, so the page is at rest;
- 128 is the newest plank, on 4.1, in a bow frame; a first visit replays all 22;
- the suite's Chromium headless shell (`@playwright/test` 1.64) on SwiftShader, at 1440 × 900 and
  1024 × 768 (DPR 1) and at 390 × 664 and 320 × 568 (DPR 2).

The loft was read two ways:
- **on Playwright's clock**, in 16 ms frames from frame 1, with the WebGL buffer kept so the
  canvas's own ink (alpha over 200) could be measured;
- **in real time** on cold loads, for the paint order and the first moving frame.

The scripts are in my scratchpad's `iris129/`. The frames and the clock's JSON are in
`.crew/screenshots/129-iris/`, which git ignores.

## What I saw today

### Frame 1 is already the full-size frame, and the loft adds no scale

On the clock, at every sampled frame (0, 48, 120, 240, 400, 600, 900, 1200, 1600, 2000 and 2400 ms):

| Window | Frame 1's ink box (x, y, w × h) | Settled | Length through the loft |
|---|---|---|---|
| 1440 × 900 | 40.2, 512.5, 1217 × 231 | 40.2, 468.5, 1217 × 330 | 1217 at every frame |
| 1024 × 768 | 28, 496.9, 758 × 144 | 28, 483.9, 758 × 190 | 758 to 760 |
| 390 × 664 | −143.5, 433.7, 514 × 98 (bow tip at 370.5) | −143.5, 424.3, 514.7 × 116.7 | 514 to 514.7 |

- The hull's length holds end to end (`WIDE_HOLD`). Only its height grows, by 1.43× at 1440, as the
  turn shows the deck.
- The camera is already carried in. 1/D runs from 0 (orthographic, frame 1) to the lens's, while
  the scale holds the framed length. That is a dolly zoom: the camera comes in from infinitely far
  to its distance, and the hull stays full size.
- **The seat is in frame from frame 1:**
  - From 768 the frame is the whole hull with 128 boxed. Its box rides from (669.8, 663) to
    (532.8, 731) at 1440.
  - At 390 the frame is Lb2's bow frame. 128's box rides from x 114.9 to 82.9, inside the window
    at every frame.
  - The band's `scrollLeft` is 0 of a 163 px range at every frame.
- **The replay already ends at the seat the crew last worked:**
  - Settled at 2399 ms; the replay plays from the next frame (2415) to done at 5215 on all three
    windows.
  - During the loft every replayed seat rewinds to its base plank (128's seat shows 84 from about
    240 ms).
  - The replay lays them back in merge order, so 128 inks last.

### The name paints a second before frame 1

| Window | First paint and LCP | Frame 1 (`landed`) |
|---|---|---|
| 1440 × 900 | 300 ms, the h1 | 1279 ms |
| 1024 × 768 | 160 ms, the h1 | 997 ms |
| 390 × 664 | 124 ms, the bio's `p` | 531 ms |

Real time, cold. Nothing the loft does can delay the name.

### Where the hull jumps today

1. **Calm at open.**
   - Setup: Calm stored, motion allowed, real time.
   - The canvas's opacity is 1 on the first frame with a `data-state`. The 2D's fills are
     transparent the same frame (20 of 20 sampled frames at 1440 and at 390).
   - The flat 2D becomes the turned hull in one frame. At 1440 its top jumps 44 px and its height
     goes from 231 to 330.
2. **The visit's second load in Full** (B3.3's second goto): the same cut. It is `settled` with no
   `landed`, and the canvas is at 1 on the first frame (12 of 12).
3. **A press of Calm mid-motion,** on the clock:
   - At 592 ms into the loft, the next frame is `settled` and `done`. The hull's top jumps from
     507.5 to 468.5 and its height from 268 to 330.
   - At 3600 ms, mid-replay, the next frame is `done`: the planks in flight vanish into the marked
     still.
   - An input that ends the loft (B3.3) takes the same path in the code: `settle()` and the input
     both set `skip`.
4. **Reduced motion already cross-fades.** The canvas goes from 0 to 1 and the 2D's fills from 1 to
   0 over 16 frames (about 250 ms, linear), as my sprint 25 call 8 has it.
5. **On slow GL the move starts most of the way through.**
   - The loft's clock begins at frame 1's rAF timestamp (`first` in `lib/model/mount.ts`). Frame 1's
     own task took 115 to 656 ms on SwiftShader.
   - So the first moving frame shows most of the move:
     - 390 × 664 (5 runs): u 0.10 to 0.20, eased 0.40 to 0.63;
     - 1024 × 768 (3 runs): u 0.29 to 0.38, eased 0.75 to 0.84;
     - 1440 × 900 (4 runs): u 0.26 to 0.28, eased 0.73 to 0.75.
   - At 1440 the painted height jumps from 231 to 274 between frame 1 and the first moving frame.
     Every 1440 load then gave up for `still` about 1.05 s after frame 1: the stall rule, my
     sprint 123 floor at full size.
   - Playwright's clock never sees this, since frame 1's cost takes no clock time.

### The phone's frame against the replay

At 390 × 664 (bow frame), 4 of the 22 replayed planks are wholly out of the window: 108, 110, 111
and 119. 118 shows 18% and 122 shows 44%. At 320 × 568 it is 3 wholly out (108, 111, 119).

They lay 2nd, 4th, 5th and 13th of 22. With 22 planks the refit starts one every 49.5 ms
(`scheduleOf`).

## The options

**(a) A push in toward the seat and back, during the loft.**
- I shot a stand-in on the real loft: the canvas scaled 1 + 0.3 sin(πu) about 128's box, with the
  riding numbers hidden (`cmp-1440-1200.png`, `cmp-390.png`).
- At its peak at 1440, both ends leave the band. The hull runs under the week key and "Keel: his
  rules". The sheet's station grid and the hollow 2D stay where they are under a hull that has
  grown.
  - The page never moves, so a camera that magnifies the sheet's plane can't be drawn registered.
  - It reads as the ship swelling at you, not a camera.
- At 390 neither end shows at the peak. That is the crop the cold reader has to read as a ship
  (Lb2's stop rule).
- It then pulls back out to the frame it started from. A move whose destination is its origin is
  the fly-through the stop rule names.
- It also competes with the rewind, which turns 22 seats to their base planks during the same
  2.4 s.

**(b) Phones: the 2D frames the stern, and the loft pans to the seat.**
- Frame 1 would stop being the record's frame, or the band would move before the loft. Either way
  frame 1 is no longer the 2D the server drew. No script, Off and reduced motion would lose Lb2's
  "the record sets the frame".
- An aft seat (stern frame) would get no move at all. A signature that plays half the time is a
  condition, not a moment.
- A pan on the phone means the visitor's own press (Lb3's walk). A pan at load takes that meaning
  away.
- A 163 px slide under a hull that is turning is two motions at once.

**(c) Absorbed: the move in is already built.**
- La drew frame 1 at full size and Lb2 framed the phone's at the seat. The loft's dolly carries the
  camera in, holding that length within 2 px. The replay's last ink is the newest seat.
- Each clause of the milestone's sentence has happened. What is left is the states around the
  loft, and one clock defect.

**The defaults I'm steering away from:**
- the hero zoom every 3D landing page does;
- a scroll-driven tour along the hull;
- a tracking pan that turns the band into a carousel;
- adding motion so a roadmap line has something to show.

## The calls

### 1. The move in is cut by its own stop rule

The camera gets no move beyond the loft's dolly: no push in, no pull back, no pivot about the seat,
and no scale past the held length.
- Today 128's box drifts 137 px over the loft at 1440. Holding it still would shift the hull's ends
  off the 2D's by about that much, and the hull would no longer settle over its own drawing end to
  end.
- **For Quill, ROADMAP's bullet:** "The loft lifts the full-size lines plan into the card hull, once
  a visit and skippable. Where it doesn't play, the settled frame fades in." Note it as "the move in:
  cut by its stop rule, absorbed by La and Lb2 (sprint 129)".
- La's contract line 419 ("its first frame at today's scale") is history. Nothing re-opens it.

### 2. One cross-fade for every settled frame that arrives without the loft

It is the reduced-motion fade the site already has: 240 ms, linear, opacity only.

**Where it applies:**
- **From the server's 2D:**
  - Calm at open;
  - the visit's second and later loads in Full;
  - a Back that mounts again rather than restoring.

  The canvas fades in while the 2D's fills, numbers and leaders fade out, on the same frames, as
  the `prefers-reduced-motion: reduce` block in `app/globals.css` already does.
- **From a frame in motion:**
  - a press of Calm during the loft or the replay;
  - an input that ends the loft.

  The frame on screen at the press fades out over the settled frame (or the marked still) as it
  fades in. The layer's numbers and leaders arrive with the incoming frame.

**Constraints:**
- `data-state` still turns `settled` within 2 frames: B3.3, B3.4 and B3.16 to B3.23 stand.
- No `landed` or `lofting` state is set where none is today.
- The loft's own frame 1 in Full stays instant. A fade must never reach the loft:
  - the canvas fading in at `landed` would leave the hull translucent through the first 240 ms of
    the move;
  - the hollow rule's instant switch at `lofting` keeps the hand-off exact.
- `[data-model]`'s `data-state` is the page's one hook for tests and CSS. If the build needs to say
  "opened settled", a state value or the chunk's own inline style is better than a new attribute.
  Pixel's choice.
- Reduced motion is unchanged.
- **Cost:** the fade from the 2D is CSS (no chunk bytes). The fade from a frame in motion needs the
  outgoing frame kept as an image, so it is in the chunk. If it doesn't fit in Ld's +950 B with
  call 3, the fade from the 2D ships alone, and the mid-motion fade is reported with its measured
  cost.

### 3. The loft's first moving frame starts from frame 1

- The ease begins on the first moving frame, at about one frame's share.
- The settle still lands 2400 ms after frame 1's timestamp. Whatever frame 1 cost comes off the
  move's length, never off its start, so the replay starts on the same frame it does today.
  - That keeps the stop rule's "never delays the replay by a frame".
  - On Playwright's clock frame 1 costs nothing, so every clock check reads as today.
- If frame 1 costs so much that too little of the 2.4 s is left for a move, the loft rests as the
  stall rule already does. The threshold is Pixel's; I'd start at half the duration.
- This is the same kind of fix as sprint 127's first-frame clock for `glide` and decision 3's
  first-press read. Pixel confirms the cause in the code before changing it.

### 4. The band never moves by itself, so the replay doesn't track

- At 1.5× a phone shows about 72% of the hull. A pan only trades which planks go unseen.
- The planks lay 49.5 ms apart across the whole hull, so no pan can follow them.
- A pan out and back in the 2.8 s after a 2.4 s loft is the carousel I ruled out for the walk
  (sprint 127).
- The count line says "all 22", and the rest of the ship is a swipe away (Lb2's scroller).
- The band moves only on the visitor's press (Lb3's walk) or swipe.

### 5. Reduced motion, Off and no WebGL are unchanged

- Reduced motion: Calm with call 8's fade, no loft, no replay, the marked still.
- Off and no WebGL: the server's lettered 2D. Each is already the composed still of the same frame.

## What a visitor would notice, as checks

Probe picks the prefix. The windows are 1440 × 900, 1024 × 768 and 390 × 664, plus 320 × 568 where
named. "Kept" means a check that exists and must still pass as written.

1. **No move past the loft** (B3.2, widened).
   - Read on Playwright's clock, every 16 ms frame from `landed` to `settled`.
   - The canvas's painted length stays within 2% of frame 1's: 1217, 758 and 514 px today, held to
     within 2 px at every sample.
   - The canvas's box is unchanged over the move.
   - No CSS transform, scale or translate on `[data-model]` or its canvas, other than the phone
     band's own `--pan`.
2. **The ends stay where frame 1 put them.**
   - From 768, both painted ends stay inside the band at every frame: stern 40.2 and bow 1257.2 at
     1440, every sample.
   - Below 768, the end `data-frame` names stays within 1 px of its frame-1 place at every frame
     (the bow tip at 370.5 at 390 × 664). The newest's boxed number stays inside the window at every
     frame (x 114.9 to 82.9 today).
3. **The clock** (kept).
   - On Playwright's clock: `lofting` on the frame after `landed`, `settled` at 2400 ms within a
     frame (2399 today), and the replay `playing` on the next frame (2415).
   - `done` at 2415 plus `scheduleOf(n).end`: 5215 for today's 22.
4. **The name first** (kept, LCP stays text). On a cold real-time load, first paint and the LCP
   entry come before `landed`. The LCP is the h1 from 768 and the bio below; the times are in the
   table above.
5. **The band never moves by itself** (call 4).
   - At 390 × 664 and 320 × 568, with no input.
   - `[data-pan]`'s `scrollLeft` and `--pan` hold their first value on every frame from first
     paint to the replay's `done`. Today that is 0 of a 163 px range at every frame read.
6. **Calm fades at open** (call 2).
   - Calm stored, motion allowed, at 1440 × 900 and 390 × 664, light and dark.
   - From the first frame with a `data-state` (`settled`, with no `landed` or `lofting` ever), the
     canvas's opacity runs from 0 to 1 over 240 ms, linear, within a frame.
   - The 2D's plank fills and numbers go from 1 to 0 on the same frames.
   - At each frame read, the canvas's opacity plus a 2D plank's fill alpha times its opacity is at
     least 0.75, and 1 at both ends, so the hull never empties.
   - Amended after my early look at Pixel's `5b2da34`. My first wording was "within 0.1 of 1", and
     it left out the plank's opacity (`--hull-fade`, 1 to 0.2).
     - Pixel's arrival dips to 0.80 at 120 ms. At 1440 × 900 it makes a box inside both hulls
       (600 to 820 × 590 to 650) 1.9 levels paler (216.9 to 218.8 of 255) before the end's 215.1.
       I can't see that.
     - Holding the sum at 1 means delaying the lines' fade. That keeps the 2D outline at full ink
       over the arrived hull for 240 ms, which is the second outline `FADE_HULL` removes.
   - Reduced motion's first frame read 0.20 on that build (the plank at 0.2 opacity, the canvas at
     0): the box went 10 levels paler in one frame. My baseline above, "0.416 + 0.584 at 116 ms",
     missed the opacity. Calm read 1 and transparent on its first frame.
7. **The visit's later loads fade the same way** (call 2): check 6's reading on B3.3's second goto
   in Full. Today it is 1 on the first frame.
8. **A mid-motion settle fades** (call 2's second half, if it ships).
   - A press of Calm 600 ms into the loft and 1200 ms into the replay, and a wheel 600 ms into the
     loft, at 1440 × 900 and 390 × 664.
   - `settled` and `done` arrive within 2 frames (kept).
   - Over the next 240 ms, within a frame, the band's pixels move from the frame before the press to
     the settled frame:
     - the first frame after the press differs from the frame before it by at most a fifth of the
       whole change (channel delta over the band's box);
     - the difference only grows until the settled frame.
   - Today the whole change happens on the first frame: top 507.5 to 468.5, height 268 to 330, at
     1440.
9. **Reduced motion** (kept, unchanged): B3.4 and call 8's 240 ms fade.
10. **The first moving frame** (call 3).
    - On cold real-time loads on SwiftShader at 390 × 664 and 1440 × 900, the first `lofting`
      frame's eased share is at most 0.05, about one frame's worth.
    - It can be read from rAF timestamps around the chunk's callbacks, as my `firsttick.mjs` does,
      or as the frame's painted height within 1% of frame 1's at 1440.
    - Today the eased share is 0.40 to 0.84, and at 1440 the height goes from 231 to 274.
    - Where the loft plays to its end, `settled` comes 2400 ms after frame 1's timestamp, within a
      frame.
11. **The budgets:**
    - the chunk at most +950 B gzip by G7's method;
    - CLS 0 across every fade;
    - the LCP element still text;
    - at most 8 draws a frame, including the mid-motion fade's frames.

## What stays out

- Any camera move beyond the dolly: push in, pull back, zoom past the held length, a pivot about
  the seat, a crop at load.
- Any pan the visitor didn't ask for: at load, during the loft, or tracking the replay.
- The loft's length and ease (2.4 s, k 7), frame 1, the rest frame, the replay's schedule and the
  marked still.
- The skip itself: any input still ends the loft within 2 frames (B3.3). Only how the settled frame
  arrives changes.
- The 3D leaders of 6.0 and 6.1, the tap that stalls mid-walk, owner paths and `content/`.

## What I couldn't verify

- A real GPU and a real phone. On SwiftShader every 1440 load gave up for `still` about 1.05 s
  after frame 1, so how much of call 3's jump a GPU shows is unread. The clock frames are exact; only feel
  waits for a device.
- A Back that mounts again. I read the second goto, not a Back that misses the bfcache.
- Dark scheme frames. Every call here is opacity and timing, which the scheme doesn't change.
- The stand-in in (a) is a CSS scale of the canvas, softened by the upscale, and its numbers were
  hidden. It shows the crop and the misregistration, not the build's pixels.
