# Sprint 126: Full size on phones (Lb2, first half)

**Size M.** Forge builds the 2D sheet, the scroller and the door. Pixel builds the chunk's framing.
Probe writes the checks first, in the prefix **PF** ("phone frame", not used anywhere in `e2e/`,
`lib/`, `components/` or `.crew/`), and runs the contract mutant. Iris directs
(`.crew/sprint/126/direction.md`, which governs the visual detail), Quill does the cold read, and
Lens reviews. The scope is set by `decisions.md` 1. The plan is `.crew/sprint/123/plan.md` ("Lb",
"The rules every sprint shares"), and its decision 7 governs where the two differ.

## The outcome

On a phone, `/` draws the ship half as large again and lets the band's edge crop it. The end that
stays in frame is chosen by the plank the crew last worked, so a merge can move what a phone shows.
The rest of the hull is a swipe away inside the band, and the page itself never scrolls sideways.
Nothing above the band moves, and every contact link stays in the window.

**Today** (this branch's head `8f5ba19`, a local `next start` on :3461 with no feed, read by a
scratch Playwright script):
- **At 390 × 664** the band is 390 × 126.7 at y 419.3.
  - The 2D hull's outline is 342 × 64.7 from x 20.
  - Full's painted ink, by Iris's metric (FS1's `paintedInk`), is 329 × 82 = **26,978 px²**.
    Iris read 27,060.
- **The other phones:**
  - 320 × 568: 263 × 65 = 17,095 px²;
  - 360 × 640: 302 × 75 = 22,650 px².
- **The newest seat:** 125 sits on seat 2.1, midships, its centre at 0.480 of the length. The pencil
  126 takes 1.2, at 0.680.
- **The open face** takes the band's place on a phone (`/#N`, 390 × 171 from the band's top at
  390 × 664). While a face is open, the ship isn't shown.

## The frame rule (word for word, for Forge, Pixel and Probe's oracle)

The rule goes in a new file, `lib/phone-frame.ts`:

```ts
export type FrameEnd = "stern" | "bow";
export function frameEnd(seat: string | undefined): FrameEnd;
```

**The rule:**
1. Find the plank in `PLANKS` (`lib/hull-layouts.ts`) whose `id` is `seat`. If there is none (no
   seat, or an unknown one), the frame is `"stern"`.
2. Its centre is `(x0 + x1) / 2`, in hull units.
3. If the centre is less than `LENGTH / 2` (`lib/half-model.ts`, 624), the frame is `"stern"`.
   Otherwise it is `"bow"`.

**Where each end shows:**
- `"stern"` puts the stern in place, the band scrolled to its start.
- `"bow"` puts the bow in place, the band scrolled to its end.

**The seat it is called with** is the one the served sheet frames: the pencil's seat (`pencil.seat`)
while the sheet draws a pencil, and otherwise the sheet's `newest` (`components/sheet.tsx`). That
gives the plan's three cases:
- **at rest:** the newest merged plank;
- **live:** the pencil's seat;
- **feed down:** the newest record's seat.

**Who calls it:**
- The server writes the result on the band, and the 2D and the no-script path frame by CSS from
  it.
- The chunk calls the same function on the same seat, and no other rule.

**When the frame is chosen:** once, from the state the HTML was served with (Iris). No poll, feed
change or merge-while-you-look scrolls the band afterwards. The only script that scrolls it is a
face opening (check 5).

**How it falls today:** 11 seats frame the stern and 11 the bow. Along `ORDER` the end changes on 14
of the 22 merges.

**It always holds the seat** (measured on this head, 1.5× at 390): the stern frame shows 0 to 0.72
of the length, and the bow frame 0.28 to 1. Every one of the 22 seats lies wholly inside its own
end's frame. The closest is 0.1, which ends at 0.70, about 10 px inside, and every phone width from
320 to 430 keeps the same shares.

## The checks a visitor would notice

1. **The ship is bigger.** In Full at rest on the default server, at 390 × 664, the hull's painted
   area by Iris's metric is at least **40,467 px²** (1.5× today's 26,978). It is at least 1.3×
   today's at 320 × 568 (22,224) and 360 × 640 (29,445).

   With WebGL refused, the 2D hull's outline, cut to the band's visible box, is at least 1.5× today's
   342 × 64.7 at 390 × 664 (33,191 px²).

   **The spike:** a bare stand-in (`.plan-narrow` 1.5× wide in an `overflow: auto hidden` band, the
   figures' row and led-out tier hidden) reached 1.62× in the 2D. In Full it reached only 1.345×
   (336 × 108), because the turned model's stern sat at x 54, not x 20. Pixel frames the settled
   model to the crop, and a miss on 40,467 reverts the sprint. Iris's direction reads Pixel's
   yaw −32° pose at 42,665 (stern frame) and 43,407 (bow frame) at 390 by FS1's metric, and her
   sketch 28,050 and 29,400 at 320, with no band growth anywhere.
2. **The record sets the frame, in the 2D and the 3D.** The windows are 390 × 664 and 320 × 568
   (E1's seat fixtures) and every W8 window on the default server. The paths are Off with WebGL
   refused, scripts off and Full at rest. With each of the 22 seats as the newest, live with the
   pencil, and feed down:
   - the frame is read by position, by Probe's oracle of `frameEnd`: in `"stern"` the 2D hull's
     stern end stands at x 20, and in `"bow"` its bow end at the band's width less 20 (1 px each).
     It is never read by `scrollLeft`'s sign. The no-script bow frame puts the scroll origin at the
     end (flex `row-reverse`, or `direction: rtl` round ltr content), so a bow frame reads
     `scrollLeft` 0 and the stern end −163 at 390 (Iris, `direction.md`). A swipe's travel is
     |Δ`scrollLeft`|;
   - the seat's plank lies wholly inside the band's visible box, in Full by the seat map E22 paints
     through `data-wash`;
   - the frame is the same at first paint and at rest, so the chunk's mount scrolls nothing, and
     CLS stays 0;
   - a fixture change from live to rest under an open page leaves `scrollLeft` where it was.
3. **The band scrolls on its own, and the page never does.** At every W8 window, in Full, Off and
   scripts off:
   - **A swipe:** a 150 px touch swipe, toward the frame's far end, that starts anywhere in the
     door's box (the band and the strip rows, Iris's call 5) moves the band 100 px or more
     (CDP `Input.dispatchTouchEvent`). The strip's words hold still. The page's `scrollX` stays 0, and no face opens or address
     changes.
   - **A vertical drag** from the drawing still scrolls the page (E22's clause).
   - **The page never scrolls sideways:** `documentElement.scrollWidth − clientWidth` is 0 with the
     band at either end. The trials sweep's `sideways` and the 320 px gate stay unedited.
   - **No new Tab stop:** at 390 × 664 and 320 × 568, the Tab stops and their order equal main's.
     Probe pins main's sequence. The door is still the one stop over the ship, and nothing in
     `[data-plan]` or `[data-model]` is a Tab stop (E22's last clause, MK5).
   - **The keyboard:** with the door focused, → and ← move the band both with and without script,
     and Enter still opens D's face.
   - **When it stops:** once a swipe ends, nothing draws (B3.6's stillness at 390 × 844, read after
     a swipe too).

   **Why this passes WCAG, for Lens (1.4.10 and 2.1.1):**
   - 1.4.10 Reflow exempts content that needs two dimensions for its meaning, as diagrams and maps
     do. The hull is a drawing, so the band may scroll sideways while the page reflows at 320 CSS px
     with no sideways scroll.
   - 2.1.1 still asks that what a swipe reveals can be reached by keyboard. That is the door's →
     and ←.
   - **Measured** in Chromium 156 (the suite's headless shell, a scratch page):
     - A scroller with no focusable child becomes a Tab stop by itself (Chrome 130's focusable
       scrollers), which would be a new stop.
     - With a link inside the scroller, Tab reaches only the link, and → with the link focused
       scrolled it 40 px with no script.
     - A link laid over the scroller as a sibling (today's door) kept the swipe from scrolling it
       (0 px). The same link inside the scroller let the swipe through (179 px) and navigated
       nowhere.
     - So the door goes inside the scroller (Iris's call 5). That scroller spans the band and the
       strip rows, a tap anywhere in it still opens D's face (E22, Hb2), and the focus ring is
       today's, drawn by the band through `:has(:focus-visible)`, not by the scrolled door.
4. **The facts and the links don't move.**
   - At every `HEIGHTS` row below 768, the sky and every box above the band hold to 0.5 px.
   - W8 and F2 run unedited: the h1, the headline, the lead and the three contact links stay wholly
     inside the window less 8 px.
   - That leaves the band almost no height to gain. The links' slack today is:
     - 14.1 px at 390 × 664;
     - **8.1 at 393 × 659** (0.1 px of room under W8);
     - 9.5 at 320 × 568;
     - 72.4 at 360 × 640;
     - 28.6 at 375 × 548;
     - 45.4 at 360 × 560;
     - 142 at 412 × 780;
     - 102.2 at 430 × 746;
     - 194.1 at 390 × 844.
   - The stand-in's band grew 0.3 to 0.4 px, and its links' foot at 393 × 659 (651.3) missed W8 by
     0.3. So the 1.5× is paid for by the figures' row and the led-out tier, never by the links.
   - Iris's canvas put the links at 662.3 and 565.7, which fails W8. Her direction now holds to F2's
     8 px: the band grows nowhere, and the links stay at 649.9 and 558.5.
5. **A face for an out-of-frame seat.** At 390 × 664 and 320 × 568, open a face whose
   `frameEnd(seat)` differs from the served frame, by `/#N`, by a step, and by ← and →.
   - The face opens wholly in the window, as X1 to X7 hold unedited.
   - **With the chunk** (Full, Calm): from the open on, the band under the face is cut to
     `frameEnd` of that face's seat, with no scroll animation (the 400 ms pan is Lb3's). After Put it
     back, Escape or Back, the ship shows that plank wholly in frame and stays on that frame: it
     doesn't return to the served frame and doesn't move (Iris's call 6). The page's boxes and
     `scrollY` hold as E22 and Z4 pin them.
   - **Without the chunk** (Off, no WebGL, scripts off): the face opens and closes as today, and
     the band shows the served frame. This is recorded, not failed, since bringing a seat into
     frame there needs script.

## Kept checks this moves (Probe's mutant refines the list; each rewrite keeps its strength)

- **W9** (`phone-window.spec.ts`), "every shown plank and lettering span inside `[data-plan]` and
  the viewport, clipped by no overflow." Rewritten as follows:
  - every lettering span shown and the frame's seat's plank are wholly inside both;
  - every other plank is cut only by the band's own scroller, and nothing else clips;
  - with the band scrolled to each end in turn, every plank is wholly inside at one of them.

  Iris's 149 px drawing floor, the 320 × 568 scrolled read and the Full registration at DPR 1 and 3
  stay. The reason: the crop cuts planks by design, so "whole" moves from the frame to the hull's
  two ends.
- **E22** (`ship-moment.spec.ts`): at 390 the three named planks are chosen among the planks wholly
  in frame. A fourth press, on a plank brought in by a swipe, opens D's face too, and a sideways
  drag joins the vertical one. At 1440 nothing changes. The reason: the oldest wash or the stern's
  largest can lie out of frame.
- **E1** (`phone-window.spec.ts`): the phone number's place follows Iris's rule
  (`direction.md` 2 to 4), at every seat, live and at rest, with clearances as strict as today's:
  - 17 seats letter on their plank, the box centred on the seat's anchor, its outer edge 2 px or
    more inside the outline, and the box filled to its outline;
  - 1.0, 3.0, 5.0 and 6.0 lead out to a pocket under the counter at 0.12 of the length, and 6.1 to
    one under the forefoot at 0.95. Each pocket is centred between the lower outline and the
    band's foot, 4 px or more off each, on one straight 1 px leader of at most 80 px from a 2.5 px
    dot, 2 px or more off any butt or number;
  - there is no tier, no station figure and no maker's mark;
  - live, the newest's chip hides when its digits come within 8 px of the pencil's, or when both
    need one pocket.
- **B1.4** (`plan.spec.ts`): "uncropped" and the stations' figures below 768 retire. The reason:
  the crop and Iris's dropped row.
- **The phone canvas:** B3.1, W4, W5 and B3.8's canvas box below 768 (today the drawing's box,
  641 × 428 in the stand-in) are held to Pixel's band rule, with the scroller's content width, the
  band's height and the 1.5 cap.
- **B3.2's phone loft law,** if Pixel changes it, gets new pins of the same tolerance.
- **`HEIGHTS`' phone rows** (and F7's sha256 of `e2e/first-screen.ts`) are re-read by W11 after
  Forge's last commit, only if a row moves. The trials sweep is then re-run and T4 kept green
  (La's settlement 3).
- **Unedited:**
  - W8, F2, S5, MK5, B2.3, B2.9, B3.6, B3.16, B4.20, B4.21 and E21;
  - X1 to X7 and the Q-series;
  - every spec from 768 up, and the `/crew` and `/log` ship specs;
  - `/trials`' claims: W8's "with 8 px to spare", the sweep's `sideways` and the pinned phone
    windows.

## Budgets

- **Script:** 0 B on `/` outside the chunk (B2.10).
- **The chunk:** at most +1,024 B gzip over Lb's 191,106 B, with G7 re-pinned as built.
  - The milestone has spent 1,529 B of its 6,144 from 189,577 B.
  - After Lb2, 3,591 B remain for Lb3, Lc and Ld. Past the milestone's total, the late sprint's
    part is cut.
- **The canvas below 768:** its buffer is at most the scroller's content width × the band's height
  at the 1.5 cap, never the drawing's box. That is 628 × 127 in the stand-in, under today's
  428 × 285.
- **`/`'s HTML:** at most +256 B by E23's gzip for the frame hook and the door's move. E23 is
  re-recorded with the reason if it grows.
- **Paint:** CLS 0, the LCP element still text, INP at most 200 ms on the slow profile, and at most
  8 draws a frame.

## Method and stop rules

1. **Probe's cold read first** (decision 3). One second on Iris's 390 frames, stern and bow: is it a
   ship?
   - If not, the roadmap's fallback ("the whole hull at 1.5× its height") can't be drawn. At 1.5×
     the hull is 513 px long at 390, so only a scroller shows it, and that is this crop with a fixed
     stern.
   - So the sprint stops and Atlas decides. No fallback is built.
2. Probe runs the contract mutant, and its reds are added to the list above.
3. Forge and Pixel build. Probe re-reads `HEIGHTS` if needed. Quill does the cold read on the
   preview at 390 × 664 and 320 × 568, in Full, at rest and live.
4. **Reverts on:**
   - a miss on check 1's 40,467;
   - any contact link breaking W8;
   - a sideways scroll of the page.

## Out of scope

- The walk's animated pan before an unloft, and faces for every plank aboard or the promise naming
  "the newest 12": Lb3.
- The marks' placement at 1280 × 800: Lb3, Iris's call.
- Anything from 768 up, the light (Lc), the move in (Ld), owner paths, `content/`, `/read`, `/log`,
  `/crew` and `/work`.
- A snap, fade or hint on the scroller (Iris: none).
