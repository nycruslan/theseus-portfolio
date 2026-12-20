# Sprint 121: the plank comes out of the ship (Hc)

**Size M. Pixel builds in the 3D chunk, Probe writes the checks first, Iris directs the motion and
reads the build early, and Lens reviews.** The plan is `.crew/sprint/116/plan.md`, "Hc"; the hooks
Hb1 and Hb2 set (`.crew/sprint/119/interface.md`, `.crew/sprint/120/interface.md`) stand.

## The outcome

With the 3D drawing running (Full), a visitor who presses a plank, the door, Enter or an arrow sees
that plank lift from its seat, turn inside up and lay flat into the face's place, in about 700 ms,
and the face's words are there when it lands. "Put it back", Escape or Back runs it home in about
500 ms. The seat it left reads as an open seat in the drawing's own look (Fc's). The plank under the
pointer or keyboard focus stands proud of the hull with its own seams and a shadow line. Calm and
reduced motion get a 200 ms fade instead, and Off a cut. At rest, without a press, nothing moves.

**Today** (main, f971967): every open and close is a cut in every mode (`.crew/sprint/119/decisions.md`
6), and the opened plank's strake isn't drawn when a face opens with script (decision 10 there).

## The checks a visitor would notice

Probe picks the prefix and writes them as failing tests before the build; the numbers are the
visitor's, and he grounds each in the running page.

1. **The unloft (Full, 1440 × 900 and 1024 × 768).** After a press on plank N, something visible
   answers within 100 ms; the canvas over the path between seat and face changes across frames;
   the face `[data-open-face="N"]` is shown, focused (Hb2's rule) and fully opaque within 900 ms
   of the press, and its words are `/log/N`'s, unchanged.
2. **The put-back.** "Put it back", Escape or Back: the face is gone and the plank's seat in the
   canvas matches the frame from before the open (within the suite's usual pixel tolerance) within
   700 ms; focus returns to the door; Hb2's history rules hold.
3. **Calm, reduced motion and Off.** In Calm and under `prefers-reduced-motion: reduce`, an open
   and a close are an opacity fade of about 200 ms with no plank moving in the canvas. In Off (and
   with no chunk) they stay a cut, exactly as today.
4. **The proud cue.** In Full, the plank under the pointer or with focus is drawn proud of its seat
   with a shadow line; it is gone when the pointer or focus leaves. Nothing else on the hull
   changes, and no frame is drawn at rest without a pointer or a press. **Cut by decision 8**
   (budget); its "no frame at rest" clause stays inside Q5.
5. **The open seat.** While a face is open with the chunk, the plank's seat in the canvas is drawn
   empty in Fc's look, and the hull's boxed number holds as Hb1 set it.
6. **The moment and the replay come first.** A press during the week's 3D moment or a replay is
   held until it ends; the loft and the replay start and end on the same frames as main (G2, G5,
   G6 unedited in their timing). **Changed by decision 17:** the hold applies only from 1024;
   below it a press during the moment or the replay opens at once as a cut, as on main.
7. **Walking.** ← and → while a face is open move between planks without replaying the whole
   unloft each step (a short slide or a cut, Iris's call), and never stack two animations.
8. **A press that opens a face above the window** scrolls it into view after the open (sprint
   120's follow-up), without moving a box (CLS 0).

9. **Changed by decision 14 (a scope cut):** a face whose plank has no seat in the 3D (the
   pencilled door's plank while the feed lags a merge) opens and closes as a cut with the open
   state's film. It never plays another face's put-back.

## Budgets

- **The chunk:** at most the 2.3 KB gzip -9 left of the milestone's 3 KB (G7's H clause), under the
  250,000 B cap. Pixel reports the figure. **Changed by decisions 10 to 14:** Hc ships at +3,862 B
  (189,584 B after decision 14), and the milestone at +4,600 B over Ha's, an override of the stop
  rule made openly. The exact figure is G7's pin.
- **`/`'s HTML:** about 334 B left of the 6 KB (E23); Hc should need none.
- **Script outside the chunk:** 0 B (B2.10 unedited).
- **Paint:** at most 8 draws a frame during the unloft (B3.6), INP at most 200 ms on the slow
  profile, CLS 0, LCP still text.
- **Stillness:** W6, W11, J7, B3.16, B3.23 and B4.21 stay green unedited: nothing animates without
  a press.

## Cut order, if the sprint runs long

The opened plank's strake drawn on the face goes first (optional here), then the walk's slide (7
becomes a cut), then the proud cue (4). The unloft, the put-back, the modes and the open seat are
the sprint. The plan's stop rule holds: Hc is cut if it reads as a flip card (Iris), overruns the
chunk, or delays the loft or the replay by a frame.

## Out of scope

Hd's demo; the strip under the band in short windows (Iris); a no-script press from a scrolled page
(Forge); D1's antialiasing flake (Probe); the doors in print (Forge's nit); CI's shard cap (Owner
chores #204).
