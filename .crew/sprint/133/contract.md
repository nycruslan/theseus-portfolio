# Sprint 133: The keel (Vb of "The keel is his")

**Size M.** Forge builds the 2D: the timber as a path in the sheet, the lifts, and the keel's words
in each form. Pixel builds the 3D: the timber as one mesh under the planking, and the stern rider.
Probe writes the checks first and runs the contract mutant. Iris's canvas governs the visual detail
(`.crew/sprint/131/direction-iris.md` points 3 and 4, frames in `.crew/sprint/131/design/`), and she
reads the branch early and scores 1440 against 9.2. Lens reviews. The plan is
`.crew/sprint/131/plan.md` ("Vb"); where the two differ, this file governs.

**The checks' prefix: VB** (VB1 to VB8). A grep of `e2e/` finds no `VB`.

## The outcome

Under the planks of the ship on `/` lies a timber in ink, the one the crew never replaces. From 1024
it is lettered "His rules: nothing merges until the tests, his gate and Lens pass.", at 768 the
words follow the since line, and on phones the timber is drawn but not lettered. Nothing a visitor
already uses moves: no contact link, no box above the band.

## The checks

Every check runs in the 2D sheet (WebGL refused, and without script) and in Full, unless named. The
windows are the six of the milestone (1440 × 900, 1366 × 625, 1024 × 768, 768 × 1024, 390 × 664,
320 × 568), plus 375 × 548 and 360 × 560 where named.

1. **VB1, the timber.** One `[data-keel-timber]` lies under the hull's bottom run, from the stern's
   turn to the forefoot (where the bottom is within 0.55 of level over 12 px), at every window. Its
   top is never above the hull's lowest ink in any column it spans, nor more than 1 px below it.
   Its depth is 6 px at 1440, 5 at 1366, 4.5 at 1024 and 768, and 3.5 on phones (± 0.5). It is ink
   with no week wash, square-ended, with a lit edge (the film at 45%) under its top. It covers no
   plank number.
2. **VB2, the timber in 3D.** In Full and Calm the keel is one mesh, one draw, and a frame stays at
   8 draws or fewer. Along the bottom it lies within 2 px of where the 2D sheet draws it, at 1440,
   1366 and 1024. Off cuts to the 2D sheet as today.
3. **VB3, the lifts.** The band's drawing and model sit 22 px higher at 1440 × 900 and 5 px higher
   at 1366 × 625 (± 0.5), together, set by `top` and `bottom`: no transform on the canvas, the sheet
   or any ancestor in the band. Their boxes keep their sizes (FS1's area floor holds). Nothing moves
   at 1024, 768 or on phones. The 1366 bow tip stays at least 4 px under the band's top rule
   (design: 4.7).
4. **VB4, the words per form.** Rule 1's words are exactly "His rules: nothing merges until the
   tests, his gate and Lens pass.":
   - **1440:** two 16 px lines under the keel toward its fore end, 100 px clear of any led-out
     plank number.
   - **1366 and 1024:** the foot's first line at 16 px, with a leader up from the keel's low point.
     The foot's "Newest" line goes; the foot's two lines keep their box heights (48 and 53.5 px),
     and how the newest plank merged keeps a place in the face (sprint 132's follow-up, Iris).
   - **768:** after the since line, at 13 px.
   - **Phones:** not lettered.
   - Each form holds one line count at its window. The words are not a link (the open keel is Vd's),
     and "Keel: his rules" with its leader is gone from `/`.
5. **VB5, the clearances.** The keel's words clear every plank number, the title and the key by 4 px
   or more at every window (design: 5.6 px from 115 at 1024, 18.1 at 1440, 11.5 at 1366).
6. **VB6, nothing a visitor uses moves.** The contact links' foot stays at 868.2, 598.1, 751, 434.3,
   649.9 and 558.5 at the six windows, and doesn't move at 375 × 548 or 360 × 560. No box above the
   band moves. CLS 0, the LCP element stays text, and `/` ships 0 B of script outside the chunk.
   `/crew`'s hull grows no keel.
7. **VB7, ink and contrast.** The words pass WCAG AA in light and dark. In dark the timber is one
   step darker than the outline's light ink, if Iris keeps that on the branch; otherwise the
   outline's ink.
8. **VB8, readers.** The words are read once, in reading order after the ship's caption; the timber
   is `aria-hidden` and adds no stop for the keyboard. axe stays clean at every window.

## Budgets

- The chunk: Vb's share is at most +1,200 B gzip -9 from 193,136 B (G7, Va's close), out of the
  2,597 B the milestone has left. Over it, the keel is cut back to the 2D sheet.
- `/`'s HTML: by E23's gzip, at most +1,000 B for Vb; Probe re-records E23 with the reason.
- CLS 0, INP at most 200 ms on the slow profile, LCP text.

## Riders

- **The stern's lead at 1024** moves about 6 px right, to align with the title's left edge at x 39
  (Iris, `.crew/sprint/132/decisions.md` 18). Pixel's, since the keel reworks the stern.

## Out of scope

The keel's record and its count (Vc), the open keel `/#keel`, its doors and the phone's Rules door
(Vd), the unloft (Ve), and any change to `lib/keel.ts`'s sentences or to `content/`.

## The contract mutant

Probe builds a bare keel on a scratch tree (the timber only, no lifts, no words moved) and runs the
unedited suite against it. Every red is named below by spec and test, as kept-and-updated, retired
with a reason (in `retired.md`), or a fault of the mutant.

_(Probe fills this in.)_
