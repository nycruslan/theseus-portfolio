# Sprint 123 proposal (Iris): Full size

**One line:** draw the ship full size. It should be bigger than the sheet, as a loft floor holds a
hull, so the first window shows the stretch the crew last worked. That stretch is lit as the card
model it is, and every plank in view carries its number and its maker's name. The rest of the
ship is an arrow or a swipe away.

## Is the next big move still on the ship?

Yes, but not on its planks. Since sprint 100, four milestones each added a mechanism to the same
hull at the same scale:
- numbers, washes and rims;
- the replay;
- the pen;
- the faces and the unloft.

None of them changed how big or how solid the ship is. Read on production on 20 Dec, it is a
thumbnail of itself:

| Window | Hull's box | Share of window | Numbers lettered |
|---|---|---|---|
| 1440 × 900 | 1003 × 190 | 14.7% | 22 at 13 px |
| 1366 × 625 | 758 × 143 | 12.7% | 22 at 13 px |
| 1024 × 768 | 625 × 118 | 9.4% | 22 at 13 px |
| 390 × 664 | 342 × 65 | 8.5% | 2 at 13 px |
| 2560 × 1440 | 2023 × 383 | 21% | 22 at 13 px |

- **The record is set small.** It is lettered in the page's smallest type on planks 7 to 77 px
  tall.
- **The research asked for more.** Its first frame is a full-bleed lines plan, but the site has
  drawn it in a band about a third of the window high.
- **Scale alone isn't the answer.** At 2560, where the band takes 68% of the height, I read
  production at 8.9 against 8.75 at 1440: bigger, but emptier. The same flat model and the same
  13 px numbers are spread over more paper. So the move is full size (closer, cropped, more detail
  per pixel), not "bigger".
- **Another mark on this hull** has been the crew's default since sprint 100, and this is the
  move away from it.

## What a visitor sees

**At rest, from 1024:**
- **The title block keeps its words and order.** The name is still the first thing read and the
  largest type. The role, the bio's sentence, the five notes and the key plan's five links stay
  in the first window.
- **The hull runs off the sheet.** At 1440 it is about 1.6× today's length, cut by the sheet's edge
  at the end away from the newest seat, with at least a fifth of it off the sheet so the crop
  reads as chosen. The planks in view are about 40 to 120 px tall.
- **The record sets the frame.** At rest the newest seat is in frame, and during a run the pencil
  seat is. So every merge moves the frame, and a returning visitor sees a different stretch from
  the one they left.
- **Each plank in view carries its number and the agent who drew it.** The number is set larger
  than 13 px, with the maker in graphite beside it: `117 Forge`. This is a mason's mark, one name
  per plank. The full signature block (Drawn, Checked, Tested, how it merged) stays on the newest
  plank's face, in the sky above.
- **The model is lit as the white card the owner approved** (sprint 17):
  - a raking light from the upper left;
  - the card's edge catching it at each seam;
  - the bilge turning grey;
  - the hull's shadow on the drafting film. It is daylight on paper, not a product shot.

**In motion:**
- **The move in (the new moment, once a visit, skippable).**
  - The first frame is still the whole lines plan at today's scale.
  - The loft lifts it into the card hull and, on the loft's own 2.4 s clock, carries the camera in
    to full size at the seat the crew last worked.
  - The drawing becomes the object, and the visitor ends up standing beside it.
- **The walk pans.** These move the frame along the hull (about 400 ms) before a plank unlofts:
  - ← and →;
  - a step on the face;
  - a press on a plank at the frame's edge.

  A sideways swipe or trackpad scroll pans the band itself. The camera moves seat to seat along
  the hull only.
- **The replay** of planks replaced since your visit tracks along the hull when they fall outside
  the frame.
- **Calm** fades from the drawing to the frame. **Reduced motion and Off** are composed stills of
  the frame. **Without WebGL or script,** the server's 2D sheet draws the same frame, and the band
  scrolls sideways in CSS.

**On phones:**
- **Today the hull wastes its band.** At 390 × 664 it is 65 px tall in a band 127 px tall.
- **Full size fills that height:** about 2× today's hull, half of it in view, and planks tall
  enough to letter their numbers (today only 2 of 22 get one).
- **The room comes from the band's own margins and the station figures' row,** not from a fact.
- **Nothing else moves:** the ship stays the door, and every contact link stays in the window.

## Why this, now

- **The owner's own scale.** His top scores are Oryzo (9.0) and Lusion (8.5): one object with
  weight, light and material in a calm frame. We have the frame, the type and the object. The
  object fills 9 to 15% of the window and is lit flat. He keeps the 3D as the hero (Studio,
  2026-10-12).
- **Belief 2 at a glance.** Today a cold reader learns who built the ship from 13 px captions.
  With makers' names on the planks in view, the drawing itself says "built by named agents", with
  no press or caption needed.
- **Belief 3 for a jury, and belief 1 untouched:** no word in the title block moves.
- **A returning visitor notices twice:** the first window changes once, then the frame moves with
  every merge (principle 2).

## Defaults I'm steering away from

- Another mark on a 13 px hull.
- The giant-name hero: the name keeps its place and doesn't take more area.
- A full-bleed WebGL scene with centred text over it.
- A dark product shot with rim light and bloom. The research warns this grammar is what Oryzo
  satirised.
- Orbit controls, a free camera, an exploded view, or a zoom driven by pinned scroll.
- A stats strip ("121 sprints · 7 agents").

**Set aside:**
- **"Taken apart"** (on scroll, the hull comes apart into the record): it is the exploded view I
  named as a default in sprint 116.
- **"Is it the same ship?"** (the page's own past on a revision scrubber, back to the starter):
  - it only shows on a press;
  - it needs 121 builds captured;
  - its frames would print old facts on `/`.
- **"The drawing answers"** (`/ask` on the sheet, its answer drawn with leaders): an AI chat in
  drafting clothes, and it spends the owner's quota.
- **Off the ship** (the facts below drawn as a set of sheets): the brief keeps them familiar.

## Sequence (each sprint leaves the site whole)

1. **Room (M, Forge).** The band takes the height the canvas finds, with the hull whole at full
   sheet width. The title block keeps its words and order. Phones get the same. Everyone sees it.
2. **Full size (M, Forge with Pixel).**
   - The crop, framed by the record, in the 3D and the server's 2D.
   - The makers' marks.
   - The band's sideways scroll, and the walk's pan.
3. **The card in light (M, Pixel).**
   - Raking light, card edges and the shadow, in both schemes.
   - The quality step holds 30 fps on phones at the larger canvas.
4. **The move in (M, Pixel).** The loft carries the camera in. Calm, reduced motion and Off each
   get their state, and the replay tracks.
5. **The demo (S, Quill, notes only).** Cold reads at the six windows, at rest and live, on a
   first visit and a return.

## Budgets and stop rules

**Budgets:**
- LCP stays text, CLS 0, and INP at most 200 ms on the slow profile.
- The chunk grows at most +6 KB gzip across the milestone.
- `/`'s HTML grows at most +2 KB brotli (22 makers' names, in both forms).
- No script on `/` outside the chunk.
- Phones hold 30 fps.

**On the canvas, before Room.** I score both fresh and on my chain, and hold to the stricter:
- **Scores:** the rest frame scores at least 9.0 at 1440 × 900 and 8.5 at 390 × 664, and beats
  production at all six windows.
- **Size:** the hull in view covers at least 2× production's area at 1440 × 900, 1366 × 625 and
  1024 × 768, and 1.5× at 390 × 664. Below that it is polish, and the milestone doesn't start.
- **Facts in the first window:**
  - at 1440 × 900, 1366 × 625 and 1024 × 768: the name, role, bio, five notes and the key plan's
    five links;
  - at all six windows: every contact link.
- **The crop:** a cold reader (Quill), not me, reads the cropped hull as a ship within a second.
  If not, rest shows the whole hull at full width, and that must still pass the 2× rule.
- **Clearances:** every number in view clears the others and the hull's edges by Ha's rules.

If any of these fails, the milestone doesn't start and the plan goes to Quill's.

**Later stop rules:**
- **Room reverts** unless Quill's cold read at 1440 and 390 names the role and employer within
  2 s, and says the ship is built by AI agents within 5 s.
- **The marks are cut** if a cold reader reads them as noise.
- **The move in is cut** if it delays the name's paint or the replay by a frame, or reads as a
  fly-through.
- **The light is cut** if phones fall below 30 fps on the slow profile.

## Out of scope

- Owner paths and `content/`. No words except the makers' names, which are already in the record.
- The facts below the sheet, and `/read`, `/log`, `/crew` and `/work`.
- The faces, the unloft and the live label change scale only, not kind.
- No sound, no new route, and no named viewpoints beyond the pan.
- Hd's suggestion, the keel opening, isn't in it. Full size gives the keel's rules the room they
  lack at 13 px, so the two can merge.

**Measure first:** on one of my cold loads at 1440 × 900, the name painted in the fallback sans
and kept it (`display: optional`), as Hd saw at four windows. That is a jury's first frame. Read it
on a real connection before the canvas.

## Production, read this session, and what I couldn't verify

Read on 20 Dec, 17:21 to 17:40 UTC, live on sprint 123. The browser was the suite's headless shell
(Playwright 1.64) on SwiftShader, in Full. The frames are in `.crew/screenshots/123-iris/`
(git-ignored). My fresh scores of production:

| Window | Design | Originality | Craft | Function | Weighted |
|---|---|---|---|---|---|
| 1440 × 900 | 8.5 | 9 | 8.5 | 9 | 8.75 (8.6 with the fallback face) |
| 390 × 664 | 8 | 8 | 7.5 | 9 | 8.1 |
| 2560 × 1440 | 9 | 9 | 8.5 | 9 | 8.9 |

- **No sketch.** The direction's numbers are targets for the canvas to prove, not measurements.
- **Not tested:** a real GPU, a phone, Safari or Firefox.
- **Quill's proposal:** I didn't read it, by design.
