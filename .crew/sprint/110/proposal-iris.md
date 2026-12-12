# Sprint 110 proposal (Iris): Signed on the inside

## The change, as a visitor sees it

A visitor who presses, taps or arrows to a plank on `/` takes it out of the ship. The plank lifts
from its seat, turns inside face up and lies flat on the sheet in its developed shape, the curved
strip a shipwright spiles from the hull. Its seat stands open and the hull pales behind it.
Shipwrights scribed their marks on a plank's inside face, and this one carries its sprint there:
the number and goal; who drew, checked and tested it and what approved it; when it was laid; and
the first thing that went wrong, in the crew's words. "Put it back", Back or Escape seats it again;
"Its record" goes on to `/log/107`. Every plank has an address (`/#107`) to send. The pencil plank
opens too, in pencil, with the marks it has so far. At rest the ship is today's, but the plank under
the pointer or focus stands proud of its seat. It is the loft played backwards for one plank: the
drawing became a ship when the visitor arrived, and any plank becomes a drawing again in their
hand.

## Production, read this session

Read on 12 Dec, 07:08 to 07:25 UTC: #191's build, sprint 110 live (pencil 110 at the bow; "Since
30 Nov his crew has replaced 21 of 22."), Playwright 1.64's headless shell on SwiftShader, first
visits, warm fonts. The replay played at every window and none scrolls sideways. Fresh scores
against the calibration:

| Window | D ×2 | O ×2 | C | F | Weighted |
|---|---|---|---|---|---|
| 1440 × 900, light | 8.5 | 9 | 8.5 | 9 | **8.75** |
| 1440 × 900, dark | 8.5 | 9 | 8 | 9 | **8.6** |
| 1366 × 625 | 8.5 | 9 | 8 | 9 | **8.6** |
| 390 × 664 | 8 | 8 | 7.5 | 9 | **8.1** |
| 320 × 568 | 7.5 | 7.5 | 7.5 | 8.5 | **7.7** |

**What holds it down:**
- **After the 2.8 s replay the hero is a picture:** nothing on it answers a pointer but a hand
  cursor, and a press leaves `/` for `/log/N` with no mark or word. That is Ed's gap 4, the one of
  his top four no milestone answered; touch gets no cue at all.
- **Most planks are unsigned on `/`:** the Revisions table below the fold signs five rows (pencil
  110, and 106 to 109), so 17 of the 21 merged planks aboard carry only a number.
- **Craft:** six led-out numbers scatter under the stern at 1440 and eight at 1366 (gap 5); on
  phones the window's foot cuts the motion row.

## The sketch, scored

Drawn on production's own `/` (`sketch.mjs`, my scratchpad): seat 2.2 opened in the real 3D with
Fb's open-seat look (`uLooks[9].x = 1` through the uniform upload), a film veil at 0.55 over the
hull, and plank 107 laid flat in SVG and HTML with `/log/107`'s words. Frames:
`.crew/sprint/110/design/iris-sketch-*`, beside `iris-production-*`.

**The plank's size:** 820 × 149 at 1440 (number 50 px, goal 16 px, marks 13 px), 820 × 127 at
1366, 358 × 127 at 390 and 288 × 127 at 320.

**Contrast on its face:** in light, ink 16.6:1 and graphite 6.5:1 on the card colour; in dark,
ink 7.2:1 and labels in `#b9c2c5` 4.8:1 on vellum. Dark graphite reads only 3.8:1 there, so dark
labels need their own value.

| Frame | D ×2 | O ×2 | C | F | Weighted | Against production's window |
|---|---|---|---|---|---|---|
| 1440 × 900, 107 laid flat | 9 | 9.5 | 8 | 9 | **9.0** | Better (8.75): a press stays on the spectacle |
| 1440 × 900, dark | 9 | 9.5 | 8.5 | 9 | **9.1** | Better (8.6): the open seat reads as a plank removed |
| 1366 × 625 | 8.5 | 9.5 | 7.5 | 9 | **8.75** | Better (8.6) |
| 390 × 664 | 8.5 | 9 | 7.5 | 8.5 | **8.5** | Better (8.1) |
| 320 × 568 | 8 | 9 | 7.5 | 8 | **8.25** | Better (7.7) |

At rest every window is the same as production, by design.

**What holds the sketch down:**
- The lettering runs straight inside a curved plank, and at 1366 the two links sit on hull numbers.
- On phones the plank covers the whole hull, so its seat shows only in the motion, and opening it
  pushes the caption and contact links under the fold until it goes back (links end at y 715 at
  390 × 664, 647 at 320 × 568).
- The proud cue, tried as a bare vertex offset (109, seat 3.3, 5 units), read as a misregistration,
  since the seams stay put: it needs its own edges and a shadow line.

My chain put production near 8.9 (Fd's review); the stop rules use the stricter fresh read.

## What it serves

- **Belief 2, in one gesture:** any plank names the agents who drew, checked and tested it and what
  approved it. An executive sees governance, not a tally.
- **Principle 3, all of it:** what the crew did, who approved it and what went wrong, on the hero.
- **Principle 2:** the face is the plank's own record (`retro.json`, `merge.json`). Nothing is
  invented.
- **Principle 4:** one new moment, the unloft. It also builds the brief's wayfinding, never built
  for the hull: a URL for every view, Back closes what opened, a named viewpoint.
- **Belief 3:** spiling is a shipwright's drawing, so the open state stays in the sheet's world.

**Directions I weighed and set aside:**
- **Drawn now:** the pencil plank drawn stroke by stroke from the feed's moments. Moments come
  hours apart, so most visits would see a static hatched strip 70 px long. Its still is Gc.
- **Hobbes on `/`:** the replaced planks gather astern into a second hull. Two hulls halve the
  phone's ship, and the yard already tells it on the Log.

**Defaults I'm steering away from:** a hover tooltip or popover card, a modal or side drawer, a
"click to explore" pill, a glow or outline on hover, orbit controls, an exploded view.

## Sequence (each sprint leaves the site whole)

No sprint edits `content/` or an owner path, and none adds script to `/` outside the 3D chunk. The
checks need a fresh prefix: G was used by the plates (sprint 86), and Fb's replay checks are G3 and
G7.

1. **Ga (M, Forge; Probe's contract mutant first): laid flat, still.**
   - A press, a tap, Enter or Space on a lettered plank lays it flat as a drawing.
   - Its developed shape is computed from the plank's two seams in `lib/half-model.ts`: the girth
     at each station, laid along the seam's arc.
   - The words are fetched from `/log/N`, as the yard already does (`lib/model/yard.ts:94`). The
     number draws at once, and the words fill a box held at its size.
   - The seat opens in the 3D and in the 2D drawing, in Fc's look, and the hull is veiled.
   - `/#107` pushes a history entry. Back, Escape and "Put it back" close the plank, and focus
     returns to it.
   - The hull takes one Tab stop; arrow keys walk the planks in merge order. Without script, the
     number stays today's link to `/log/N`. Calm's fade only; the motion is Gb's.
2. **Gb (M, Pixel): the unloft.**
   - The plank lifts, turns inside up and flattens onto the sheet in about 700 ms, on the site's
     ease.
   - "Put it back" plays the move backwards in 500 ms.
   - The plank under the pointer or the focus stands proud of its seat, with its own seams and a
     shadow line.
   - Calm and reduced motion get a 200 ms fade; Off gets a cut.
3. **Gc (S, Forge with Pixel): the live plank.** While the crew is drawing, the pencil plank lies
   flat in pencil, with the feed's roles so far ("Drawn Iris, Quill · Checked —") and "drawing now"
   in copper. While the crew is idle there is no pencil plank, as today.
4. **Gd (S, Quill, notes only): the demo** at the five windows, on a first visit and a return. The
   question is whether a visitor finds, opens, reads and puts back a plank without being told.

## Budgets and stop rules

**Budgets:** +0 B of script on `/` outside the chunk (B2.10), at most +3 KB gzip in it across Ga
and Gb; `/`'s HTML within E23's 256 B; a visible response within 100 ms of a press and INP at most
200 ms on the slow profile; the words painted within 300 ms on a mid-range phone, in a held box
(CLS 0); at most 8 draws a frame and 30 fps on phones in the unloft; at rest, a 0 px diff at
1440 × 900 and 1366 × 625 against production with no feed, the hover apart.

**Stop rules:**
- **On the canvas, before Ga:** the open frame scores at least 8.5 at 1440 and 8.0 at 390 × 664
  and 320 × 568, beats production's rest at each, and Quill and I both read it as a plank, not a
  card. Otherwise the milestone doesn't start.
- **After Ga:**
  - If a fact can't be got back with one Back, or a contact link leaves a pinned window at rest, Ga
    reverts.
  - If the words can't paint within 300 ms, the record is server-rendered instead, and E23 is
    re-recorded with that reason.
- **Gb is cut if** the unloft reads as a flip card on the storyboard, overruns the chunk budget, or
  delays the loft or the replay by a frame. The proud cue alone is cut if it reads as a
  misregistration in Quill's demo; the caption then gets the words.
- **Gc is cut if** the feed's roles can't name who is at work.

## Cut

- **The newest plank laid flat at rest:** it would cover lettered numbers, which are facts.
- **The replay ending face up:** it adds time to the once-a-visit moment, and the marks can't be
  read at hull scale.
- **Tokens and minutes on the face:** the Log has them.

## Owner's pick (can be undone)

The plank's face prints the sprint's first "went wrong" on `/`. It is already public on `/log/N`,
and principle 3 argues for it. Still, a board would read a candid failure in the first window. The
crew builds it at once. If the owner declines, the line drops and the face keeps its four marks.

## What I couldn't verify

- **Devices:** no real GPU, phone, Safari or Firefox.
- **Motion and shape:** the unloft is described, not prototyped (no storyboard); the proud cue was
  tried only as the bare offset that failed; the developed shape is drawn by hand, not computed.
- **The 3D chunk with WebGL 2 refused:** I don't know whether it loads. That is Ga's first question
  for Pixel. If it doesn't, the flat 2D plank needs another home within B2.10.
- **Audits:** axe, the detector and Lighthouse weren't run on the sketch.
- **Quill's proposal:** unread, by design.
