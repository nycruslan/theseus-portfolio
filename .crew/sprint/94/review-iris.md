# Sprint 94 (Uc, the strokes ink in): Iris's read

Verdict: ship on df26b90. 8.9/10 at 1440 × 900 (8.6 at 390 × 664). I read the inking as the record
being counted out, not as decoration, so the stop rule doesn't cut it. I want no change to it. The
ink-to-pencil step is not a flash, and ending at 1.2 s is the right timing against the hull. Every
still state is pixel-identical to the drawn wake.

I proposed this moment myself (Ud, `.crew/sprint/91/direction-iris.md`), so I held it to the stop
rule harder than I would hold someone else's idea. The case for cutting it is under "What would cut
it", and it doesn't hold.

## How I read it

- **Pixel's frames and film:** `.crew/screenshots/94/`, taken on the branch's CSS with the clock
  held so the whole act shows. They cover 1440 × 900 in light and dark, 390 × 664, and Calm and
  reduced motion at settled.
- **The film:** `act-1440x900-light.webm`, 62 frames at 25 fps, 40 ms apart. I split it into frames
  and measured them with ImageMagick: crops, `compare -metric AE`, and luminance by region. The
  crops are in my scratchpad, under `iris-94/`.
- **No live server of my own.** In this cloud the loft gives up at about 500 ms, so a cold visit
  here would show less of the act than Pixel's frames. Nothing I needed to judge was missing from
  them.

## The three questions

### 1. Counted out, or a flourish? Counted out.

- **It speaks the sheet's own grammar.** On this site pencil means drafted or open: the revision
  block's pencil row, the construction lines. Ink means merged and binding. So a stroke going from
  pencil to ink says "this sprint merged", one stroke for each sprint.
- **The order is the data's, and so is the duration.** Strokes ink in merge order, and the merge
  order is their place along the arm, so the front moves one way, from 13 Oct to the transom. Each
  sprint gets one beat: 91 strokes over 1 s, about 11 ms each. A busy week therefore takes longer
  than a quiet one: "22 merged" holds the front for about 240 ms, "9 merged" for about 100 ms. The
  count shows up as time, and a stagger reveal can't do that.
- **Nothing is hidden or added.**
  - A stroke goes pencil to ink, never invisible to visible.
  - The crests, counts, dates and caption stay in ink the whole time.
  - It plays once a visit, on the loft that already happens, and never on scroll or in a loop.
- **It moves the eye, then returns it.** The step at the loft's start draws the eye left, to the
  record, and the front then walks it back down the arm to the transom. It lands there as the hull
  comes to rest. "Record, then ship" is exactly what the milestone asked for ("the record and the
  ship read as one act").

### 2. Is the ink-to-pencil step at the loft's first frame a flash? No.

- **It is one step down, held, then built back up.** A flash is a bright on-and-off. Here strokes
  go from 15.1:1 against the film to 2.93:1 (dark: 14.6:1 to 3.68:1), stay there until their turn,
  and come back as a front. No mark ever leaves.
- **It shares its frame with the hollow.** Film frames f012 to f013 are one frame apart. In that
  frame the profile's 22 numbers and its fills leave, the hull starts to lift, and every stroke goes
  to pencil. A visitor sees one event: the drawing lets go of the model. The wake doesn't change on
  a frame of its own.
- **Its only other change also comes with the model.** A stall to `still`, a skip, or Calm pressed
  mid-loft draws the settled frame (`rest()` in `lib/model/mount.ts`), and the strokes snap to ink
  in that same frame. The wake changes only when the model's state does.
- **`landed` stays untouched.** Frame 1 against Calm settled and reduced-motion settled: 0 differing
  pixels in the wake. So the hand-off frame, where nothing may change (B3.1), stays clean.
- **The oldest strokes' dip is short.** About 200 ms for the first ones. It reads as the front's
  first tick, not a blink, because the step to pencil covers the whole record at once.
- **I rejected the alternatives:**
  - A step at `landed` would put a change on the one frame that must show none.
  - Strokes in pencil from the server's first paint would leave visitors without WebGL in pencil
    for good, or would need script.
  - A fade into the step would turn one shared cut into a separate breath on the wake.

### 3. Is the timing right against the hull? Yes.

- **The hull is nearly home at 1.2 s.** The loft runs 2.4 s, eased out at k 7 (`lib/model/calls.ts`).
  At 1.2 s, when the last stroke inks, the hull has done about 92% of its move, and the rest is a
  creep the eye doesn't follow.
- **The two halves read as one act.** The film at 0.4, 0.8, 1.2 and 2.0 s
  (`iris-94/film/timing.png`) shows the hull doing most of its visible travel in the first 0.5 s.
  The front is a third of the way along then and finishes as the hull settles. So the eye that the
  hull lets go of picks up the front and rides it to the stern: lift, then arrival.
- **The two alternatives are worse.**
  - An eased count that matches the hull would trickle out the newest sprints over the last second.
    They are the ones a visitor most wants to see, and the trickle would look stalled.
  - A shorter count, about 0.8 s, would finish during the hull's move and compete with it.
- **A sprint a beat is what makes it read as counting.** Keep it.

## What would cut it, and why it doesn't

- **"Nobody sees hairlines while a hull moves."** It is quiet, and it should be: the hull is the
  spectacle. Still, the step and the front are plain in every frame at 1x (1440 light and dark, and
  390). Being quiet beside the spectacle is not the same as being decoration.
- **"It replays a record the visitor already saw in ink."** The ink shows from paint until the
  loft starts. Probe measured the start at 450 to 600 ms after load on localhost; on a real
  network I estimate 0.5 to 2.5 s after paint. The eye is on the 150 px name
  then, and the loft is the first motion to pull it down to the band. Most visitors meet the wake at
  or after the step, so they see pencil going to ink, not ink going away.
- **"It's a progress bar."** If anyone reads it that way, the progress is the ship's: it ends at the
  transom as the hull lands, which is the claim the page makes.

## Against production, then the rubric

Production is sprint 93's wake, which is static. Every still state of this build matches it:
- Calm and reduced motion at settled, against frame 1: 0 differing pixels in the wake.
- Settled against frame 1, in light and in dark: 0 differing pixels in the wake.

The only difference is the act in Full.

| Window | First verdict | D | O | C | F | Weighted |
|---|---|---|---|---|---|---|
| 1440 × 900, Full | **Better**: the record joins the loft | 9 | 9 | 8.5 | 9 | **8.9** |
| 390 × 664, Full | **Better**, slightly: the phone's run is short | 8.5 | 8.5 | 8.5 | 9 | **8.6** |
| Calm, Off, reduced motion, print, forced colours | **The same** | (sprint 93's read) | | | | |

- **Craft is 8.5, not 9**, for two reasons:
  - Below 1024 there is no hollow, so the step shares its frame only with the hull's first move.
  - The light pencil, at 2.93:1, sits just under 3:1 for the second the count runs. It's the
    construction token the sheet uses everywhere, and the counts carry the facts in ink, so it
    stays as it is.
- I didn't read 1366 × 625 or 1024 for this sprint. Nothing at rest changed there, and the act's
  CSS doesn't depend on width.

## Hard gates

- **Placeholder:** passes. The sprint adds CSS and one `<g>` per drawing.
- **axe:** I didn't run it. The change adds no text or roles, the wake's svg is `aria-hidden`, and
  axe can't measure SVG stroke colour. Probe's suite carries the axe checks.
- **Detector:** passes. `impeccable detect` on `app/globals.css` and `components/wake.tsx` finds one
  hit, `.trials-bracket`'s `border-right` (a resize bracket on /trials). The base, 08b0f7b, has the
  same hit, so it's a false positive already on production.
- **Reduced motion:** passes. The rule sits under `prefers-reduced-motion: no-preference`, and the
  reduce frame matches the still wake to the pixel.
- **320 reflow and the phone budget:** pass. No layout changes, and `/` adds 0 B of script. The
  HTML grows by 7 B per drawing (`<g></g>`), the change is colour-only paint, and no CLS source is
  added.

## Changes I want

None. I found nothing cheap that would make it better:
- The 200 ms per stroke gives a front about 18 strokes wide, which reads as a pen.
- The ease, the 1 s spread and the step frame are right as they are.

## Notes, outside my call

- **Firefox shows the wake still.** `sibling-index()` and `sibling-count()` ship in Chrome and Edge
  138+ and Safari 26.2+, but not in Firefox (caniuse). There the wake stays ink and still, which is
  the right fallback.
- **For Probe and Atlas:** W6's timed read allows the inking to end at most 2000 ms after load.
  Pixel's runs ended it at 1587 to 1814 ms. The start depends on `requestIdleCallback` (2 s timeout)
  and the chunk's import, so a loaded CI runner could push the end past 2 s with the CSS unchanged.
  The margin is only 200 to 400 ms.
- **For Quill's demo:** at 1440 × 900 and 1366 × 625 on a real GPU, note whether the eye catches the
  front after the hull lands. If nobody does, it still costs nothing to keep. It needs reworking
  only if a visitor reads it as the page still loading.
- **The CSS comment cites my "ruling 10"**, whose words are "when it lands". The build keys the act
  to `lofting`, which is what the brief asks for and what I meant. The comment is fine.

## Not verified

- **Feel on a real GPU.** Every frame is SwiftShader on a held clock. Colours are exact; feel isn't.
- **Firefox, and Safari 26.2+.** Neither was read.
- **The folded wake.** At 1440 × 900, from about 5 Dec 17:16 UTC, the wake folds to "N earlier", so
  fewer strokes share the same 1 s. The arithmetic says the front only gets slower per stroke, but I
  saw no frame of it.
- **The served frames against df26b90.** The frames were taken at 23:02 to 23:03 UTC, and f8a71fa
  was committed at 23:04. Settled matches Calm to the pixel, which is the state that commit's repaint
  rule fixes, so I read the frames as showing the head's CSS. `app/globals.css` is unchanged after
  f8a71fa.
