# Sprint 128 direction (Iris): the card in light

Read at rest in Full on a build of `13327ce` (main plus the contract), 1440 × 900, 1366 × 625 and
1024 × 768 at DPR 1, 390 × 664 at DPR 2, light and dark, in the suite's headless shell on SwiftShader.
The sketch is the seam light and the shadow fixes below, patched into the card's and the shadow's
shaders and the bake in flight. Frames are in `design/` (`frames.json`): today against the sketch
at 1440 and 390, light and dark.

## Today

- **The seams are ink only.** Every plank is a flat wash between 0.9 px lines, so at full size the
  hull reads as a coloured drawing and not as a card object. The light is the whole job.
- **The shadow on the film reads, and its darkness is right:** 18% ink in light (film 234 goes to
  194), 60% black in dark. It has three faults:
  1. **A halo above the stern on phones.** At 390 the film over the stern's deck is up to 24 levels
     darker for about 12 px. The stern stands behind the sheet's plane (yaw −32°), so the bake
     casts its shadow up and to the left.
  2. **A flat slab cut by the band's foot.** From 1024 to 1440 the shadow saturates at full
     darkness between the keel and the foot rule, and the rule cuts it. At 1440 it is a flat 194
     from the keel (y 797) to the rule (826). At 1366 there are only 5 px under the keel.
  3. **The week key cuts it.** `.band-weeks` and `.band-head` have an opaque film fill and no
     border, so their edge rules a vertical line across the shadow: a 13 to 33 level step at 1440
     and 21 levels at 1024, in both schemes.

  Lettering over the shadow is fine. The led-out numbers hold 9.8:1 in light. The keel's chip
  reads as a label on the paper, and I keep it as it is.

## The light (Pixel's knobs in `lib/model/calls.ts`)

| | lap px (390, 1440) | lift | shade px (390, 1440) | dark |
|---|---|---|---|---|
| `SEAM_LIGHT` | 1, 1.2 | 0.5 toward white | 4, 10 | 0.2 |
| `SEAM_DARK` | 0.75, 1 | 0.1 toward `DARK_LIGHT` | 4, 9 | 0.4 |

- **Lap** is the line's depth under the seam's ink. **Shade** is the smoothstep's full length.
  Both follow `seamPx` with the hull's scale: shade is 10, 6.9, 6.3 and 4 px at 1440, 1366, 1024
  and 390.
- **Cap:** shade is never more than 0.35 × the plank's own face depth at that point
  (`px.z + px.w`). A phone plank is 11 to 12 px, and the plank ends taper to points; without the
  cap they fill with shadow.
- **Lap width:** I narrowed it from 1.6 to 1.2. A lit line heavier than the 0.9 px ink turned the
  ink drawing into white lines. In my sketch, lift 0.5 gives +33 levels on a 194 face at 1440,
  which reads at 1×.
- **White planks:** white card can't be lit whiter. On wash 0 in light only the shadow shows, at
  −22 levels.
- **Dark is not light inverted.** The seam ink is light there, so a strong lap doubles every seam
  (your placeholder took 73 to 144). At 0.1 the lap is a warm hairline under the ink, and the
  shadow at 0.4 carries the lap: 65 to 50 on a wash-2 face.
- **Which seams:** the top seam of every plank in lifts 1 to 6. The light never falls under the
  sheer, nor wherever a plank's top edge is the sheer. It never falls at a butt (scarfs are flush),
  on the keel's outline, the deck, the transom, the far side, the inside, or an open seat.
- **Your calls:**
  - (a), (c) and (d) stand.
  - **(b) is overturned for the pencil.** The hatched plank is pencil on the film, not card, so it
    takes none, scaled by its pencil share (`1 − vState.a`). A replayed plank turning pencil loses
    its light as it turns.
  - Replayed card planks take the light as any card does, and the marked still's rim draws over it.
- **How the light enters:** exactly with the lit share, × min(1, 1.25e). Frame 1 is the 2D's fills
  exactly (S4). Calm, reduced motion and a return visit show the settled, lit frame.

## The film shadow

1. **Peak unchanged** (`SHADOW_LIGHT`, `SHADOW_DARK`).
2. **No cast from behind the sheet.** On `/` the bake casts every point from at least
   `max(z, 14 texels)` (`SHADOW_FLOOR`), so no part's shadow falls up or ahead of its own
   silhouette. In my sketch this cleared the phone's halo to the exact film.
3. **It ends above the foot at every width.** On `/` the shadow ends the way the phone's already
   does: `SHADOW_UNDER` (24 px) under the settled hull's lowest point, never past 2 px above the
   band's foot, fading over the 24 px above its end. That leaves a soft run under the keel, not a
   slab cut by the rule.
4. **It fades out before the key.** Over `SHADOW_FADE` (40 px) by distance to `.band-caption`,
   `.band-head` and `.band-weeks`, wherever the band form puts them, so no opaque box rules an edge
   across it.
5. **`/` only.** The bake is shared, and /crew and the Log keep today's shadow exactly.

If the chunk runs short of the +800 B, cut in this order:
1. the riders (the contract's order);
2. the foot fade (3);
3. the floor (2).

The key fade (4) and the dark values stay.

## Exactly as today

- Off, forced colours and no WebGL show the 2D sheet pixel for pixel.
- No new markup or CSS, and the server's HTML stays byte for byte (E23).
- No wash token's computed colour changes, and the key's swatches don't change.
- /crew's hull and the Log's ships are unchanged, and so is the phone's own shadow end.
- The faces away from the seams are unchanged: in the sketch, every row deeper than lap + shade
  reads today's value exactly.

## What a check should hold

All reads are at rest in Full at 1440 × 900, 1366 × 625, 1024 × 768 (DPR 1) and 390 × 664 (DPR 2),
light and dark, unless a check says otherwise.

**How to read a seam:**
- Read relative luminance Y (sRGB decoded to linear) down a column.
- Start at a top seam of lifts 1 to 6, at a station where the plank under it is at least
  3 × shade deep, and at least 8 px from any lettering box.
- The face is the median Y of that plank's column from lap + shade + 2 px under the seam to 3 px
  above its lower seam.
- `shade(w)` is 10, 6.9, 6.3 and 4 px at the four windows, or 0.35 × the face depth if that is
  less.

1. **The lap shows.** Take the brightest row in the first lap + 1 px under the seam's ink. Read
   it as the share of the headroom it closes:
   - in light, (Y_lap − Y_face) / (1 − Y_face) is 0.20 to 0.55;
   - in dark, (Y_lap − Y_face) / (0.918 − Y_face) is 0.02 to 0.12, where 0.918 is the lamp's Y.

   Check it on wash 1 to 3 in both schemes; wash 0 is exempt (white card in light, the ink's
   antialiasing in dark). Today it is 0. At 390 it is reported, not asserted: few seats qualify,
   and the 1.5 buffer is upscaled.

   *Amended after Probe's read of bf1eb95:* the first form, 1.2 to 1.5 × the face's Y, can't hold
   for a lift toward white. Wash 1 (Y 0.70) tops out at 1.21 at full cover, and my own sketch read
   1.15.
2. **The seam never doubles in dark.** The lap row stays at or under 0.5 × the seam ink's Y, and
   the rows past halfway from the face's Y to the ink's Y grow by at most 1 against today's at that
   column.
3. **The shadow's peak.** The darkest row within 3 px under the lap is 0.80 ± 0.05 × the face's Y
   in light and 0.60 ± 0.07 × in dark, on every wash.
4. **The shadow's run.** From the lap's last row to the first row within 2% of the face's Y is
   0.6 to 1.0 × `shade(w)`. At 390 it is 0.6 to 1.3 (amended): one device row is 0.125 of a 4 px
   run, and the 1.5 buffer's resample adds about one more.
5. **Everywhere else is untouched.** Rows deeper than lap + shade + 1 px under a seam match today
   within 1 level on each channel. The same holds for:
   - the 8 px under the sheer on lift 0;
   - 8 px either side of a butt, away from top seams;
   - the deck, the transom and the outline.
6. **The pencil takes none.** The hatched plank's pixels match today within 1 level. A marked
   still's rim pixels match today.
7. **The washes still sort.** B1.8 passes, unchanged in its thresholds, with plank medians taken
   from pixels deeper than lap + shade + 1 px under the plank's top seam and 2 px from its other
   edges. The 2D wash tokens' computed colours are unchanged.
8. **Lettering contrast.** Every number and maker on a plank keeps at least 4.5:1 against the face
   behind its own box, read from pixels. In the sketch at 1440, light drops at most 2.2 points
   (the lowest is 112 at 8.5:1) and dark doesn't move. If one fails, the shadow's darkness gives,
   never the ink.
9. **The hand-off.**
   - The landed frame matches today's frame 1 pixel for pixel.
   - A frame at e ≈ 0.4 shows the seam's lap lift and shadow peak at 0.5 ± 0.1 of the settled
     frame's (against the face).
   - The settled frame holds checks 1 to 4.
   - Calm and reduced motion show the settled, lit frame without a loft.
**How to read the shadow:** its cover `a` at a pixel outside the hull, against the same frame with
`[data-model] canvas` set to `visibility: hidden`. The construction lines cancel this way, where a
raw level step trips on every station line.
- In light, `a = (hidden − shown) / (hidden − ink)`.
- In dark, `a = 1 − shown / hidden`.
- The peak is 0.18 in light and 0.6 in dark.

10. **No halo.**
    - `a` is at most 0.005 over the 40 px above the deck's edge, from the transom to the stem, at
      every window, in both schemes.
    - Today at 390 light it reaches 0.11 (210 against 234).
11. **No cut at the foot.**
    - From 768 up, `a` is at most 0.005 in the rows 1 to 3 px above the band's foot rule.
    - Outside the hull, `a` changes by at most 0.03 between adjacent CSS px, so nothing rules an
      edge across the shadow.
12. **No cut at the key.**
    - `a` is at most 0.005 within 2 px outside every edge of `.band-caption`, `.band-head` and
      `.band-weeks`, in both schemes.
    - Today the step is 13 to 33 levels at 1440 and 21 at 1024.
13. **The shadow still lands.** At 1440, 1366 and 1024, the largest `a` within 40 px right of or
    under the hull is at least 0.75 × the peak. In the sketch it is 1.0, 0.89 and 1.0 in light.
14. **The rest stays as today.**
    - Off, forced colours and no WebGL: the 2D sheet is pixel-identical to today at the four
      windows.
    - The server's HTML stays byte for byte.
    - /crew's and the Log's settled frames are pixel-identical.
    - At most 8 draws a frame, no frame at rest, and triangle counts unchanged.

The sketch's scripts are in my scratchpad (`iris128/shot.mjs`, `prof.py`, `contrast.py`) for the
early look at Pixel's build.
