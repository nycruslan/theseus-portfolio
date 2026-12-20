# Sprint 123 direction (Iris): Full size

**The canvas:** https://claude.ai/artifact/TozcqtCXF2Skogw2kszCEa. Nine artboards, each with
production beside the change at the same window, plus a note with the stop rules measured. Its 20
frames are `.crew/sprint/123/design/full-*.webp`, listed in `frames.json`. The canvas is private
until the owner shares it from its page.

**Recommended, as drawn:**
- **The hull takes the band, lit as card, every plank signed by its maker.**
  - At 1440 × 900 it paints 1204 × 335 px against production's 838 × 211 (2.28×).
  - The title block takes production's own compact form, the one production already shows at
    1440 × 899 and on every laptop shorter than 900: the key plan in two columns with each note
    under its system.
- **Each plank in view carries its number at 16 px and its maker** (`117 Quill`, `109 Forge, Pixel`)
  at 12 px, in the number's own ink at 72%.
  - Led-out numbers keep the number alone.
  - The newest plank keeps its box and its full face (Drawn, Checked, Tested, how it merged, when
    laid).
- **The light lives in the seams, not the faces:** a lit lap edge under each top seam and a soft
  shadow below it. The faces keep the week washes, which only sort at the 0.17 lit share
  (`lib/model/calls.ts`, `WASH_LIT`).
- **The band keeps its words but moves them:**
  - the caption on one line in the sky;
  - the face under it from the text edge;
  - the week key in the foot;
  - the keel's words under the keel.

  The closed face drops its strake: at full size the plank on the hull shows its own shape.
- **Phones are the only crop.** The hull is drawn 1.5×, stern in place, bow off the window's edge.
  Its height is paid for by the figures' row and the led-out tier, so no fact leaves the window.

## What changed from my proposal, and why

- **No crop from 768 up.** Turned at the rest pose (yaw −30°), the hull foreshortens to about 0.75
  of its drawing.
  - At the largest size each band's height allows, the whole hull fits the width (1204 of
    1408 px at 1440).
  - A decisive crop on desktop would need about 500 px of band at 1440, and the band has 439.
  - So "the record sets the frame" lives on phones only. On desktop the frame is the whole ship,
    and a returning visitor notices the change once, not per merge.
- **Phones don't letter every plank.** At 1.5× a phone plank is about 12 px tall, too small for a
  13 px number. Phones keep today's numbering: the newest boxed, the led-out tier gone, since 122
  now sits beside its plank.
- **The light is seams and shadow, not raking face shading.** Face shading at a higher lit share
  stops the washes sorting (sprint 121's B1.8).
- **Three band forms, not one.** Each is set by how much room the band leaves beside the hull:
  - **wide**, 1440 × 900: words in the sky and the foot;
  - **column**, 1366 × 625: the caption, face and week key stacked beside the bow;
  - **split**, 1024 × 768: the face's two-line flat form over the stern, the caption and key in a
    178 px column.

## The artboards

| Artboard | Production | Full size | What it shows |
|---|---|---|---|
| `Main` 1440 × 900 rest | 8.75 | **9.1** | The recommendation: the whole hull across the band, every plank signed |
| `Live1440` | 8.75 | **9.1** | The pencil 123 hatched across the bow at full size, the copper pen and its ticks; the face says who and what |
| `Rest1366` 1366 × 625 | 8.7 | **8.9** | The hull fills the band's height; the notes column beside the bow |
| `Rest1024` 1024 × 768 | 8.7 | **8.75** | The flat face over the stern and a narrow column; the weakest form |
| `Dark1440` | 8.7 | **9.1** | The dark card hull; makers in their number's ink |
| `Off1440` | 8.6 | **9.0** | The 2D lines plan at full width (1.37×, whole), every plank lettered with number and maker |
| `Phones` 390 × 664, 320 × 568 | 8.1, 7.7 | **8.5, 8.0** | The hull runs off the window's right edge; the strip and links unchanged |
| `Rest768` 768 × 1024 | 8.3 | **8.7** | The hull edge to edge at 1.3×, whole |
| `MoveIn` | | | Three stills: the whole lines plan at today's scale, the hull lifting at 1.3× mid-loft, settled at full size |

D ×2 / O ×2 / C / F, fresh against the calibration (my chain runs 0.1 to 0.2 higher, so the stop
rules are held to these):
- **1440 rest, live and dark:** 9 / 9.5 / 8.5 / 9.
- **1366:** 9 / 9.5 / 7.5 / 9.
- **1024:** 8.5 / 9.5 / 7.5 / 9.
- **768:** 8.5 / 9 / 8 / 9.
- **Off:** 9 / 9 / 8.5 / 9.5.
- **390:** 8.5 / 8.5 / 8 / 9.
- **320:** 8 / 8 / 7.5 / 8.5.

**Better at every window.** It now does what the owner's top calibrations do: one object with
weight in a calm frame (Oryzo 9.0, Lusion 8.5). A five-second read meets the name first, then a
ship whose every plank says who made it.

**What holds it down:**
- **1366 has no air.** The bow tip is 3 px under the band's top rule, the keel's words sit on its
  foot rule, and 115 crosses the keel line.
- **1024 only just wins.** The face's second line rides close to the sheer, and the caption wraps
  to five lines in 178 px.
- **Belief 1's figures shrink at 1440 × 900.** "Several thousand" and "~55%" drop to the compact
  hand. That is production's own form one pixel shorter, but it is a real trade at 900.
- **Makers' marks at 12 px are found, not glanced at.** They read as a pattern of names across the
  hull before they read as words.

## Decision 3's stop rules, measured

**1. Size: passes, thin at 1366 and 1024.** The metric is the hull's painted box: the canvas's ink
(outline and seams, luminance under 110 and 30 levels from the frame without the canvas), with the
shown plank's strake box left out, the same way for production and the change.

| Window | Production | Full size | Ratio | Rule |
|---|---|---|---|---|
| 1440 × 900 | 838 × 211 = 176,818 | 1204 × 335 = 403,340 | **2.28×** | ≥ 2× |
| 1366 × 625 | 624 × 159 = 99,216 | 849 × 239 = 202,911 | **2.05×** | ≥ 2× |
| 1024 × 768 | 546 × 131 = 71,526 | 758 × 193 = 146,294 | **2.05×** | ≥ 2× |
| 390 × 664 | 328 × 83 = 27,060 | 374 × 117 = 43,571 | **1.61×** | ≥ 1.5× |
| 768 × 1024 | 589 × 138 = 81,282 | 746 × 180 = 134,280 | 1.65× | (not in the rule) |
| 320 × 568 | 264 × 67 = 17,523 | 306 × 94 = 28,764 | 1.64× | (not in the rule) |

- **Painted gain runs about 7% under k².** At 1366 the drawing is 1.5× (k² 2.25) and paints 2.05×,
  because a bigger hull in the same lens foreshortens more.
- **On the drawing's own box** the ratios are 2.56×, 2.25× and 2.16× (1440, 1366, 1024).
- **At 1366 and 1024 the band's height is the limit.** Neither can take more hull without dropping
  something from the band.

**2. The title block from 1024: passes.** Name, role, bio, the five notes and the five key-plan
links are all in the first window. The lowest sits at:
- 359.2 of 900 at 1440;
- 297.3 of 625 at 1366;
- 435.9 of 768 at 1024;
- 870.6 of 1024 at 768, where the key plan follows the strip.

**3. Contact links: pass at all six windows.**

| Window | Foot of the links | Production |
|---|---|---|
| 1440 × 900 | 868.2 | 868.2 |
| 1366 × 625 | 598.1 | 598.1 |
| 1024 × 768 | 751 | 751 |
| 768 × 1024 | 434.3 | 434.3 |
| 390 × 664 | 662.3 | 649.9 |
| 320 × 568 | 565.7 | 558.5 |

No window scrolls sideways.

**4. Scores: pass.**
- 9.1 at 1440 (at least 9.0) and 8.5 at 390 (at least 8.5, exactly).
- Better than production at all six windows. The narrowest is 1024, 8.75 against 8.7.

**5. The crop read as a ship within a second: Probe's, not mine (decision 3).** The crop exists only
on phones: `full-n-390-rest.webp` and `full-n-320-rest.webp`.

## For Quill's plan to settle

1. **The canvas must be clipped to the band, not the drawing's box.**
   - At 1.6× the drawing's box is 2786 × 942 (2.6 Mpx, production 1.0).
   - On SwiftShader the full-size loft tripped the chunk's stall rule (six frames over 33.4 ms)
     on every load until I clamped the clock. The chunk then holds the still.
   - La's budget needs a fill-rate read on the slow profile. 30 fps on phones is unread.
2. **The lens.** Painted gain runs about 7% under k². Either the build draws at k ≥ 1.47 where the
   band allows, or Pixel flattens the perspective so the 2× holds at 1366 and 1024. Both are at
   2.05× in this sketch.
3. **Room is fit 1 at every height from 1280.** It is `lib/trials-fits.ts`' quoted query
   `(width >= 80rem) and (height < 56.25rem), (width >= 80rem) and (aspect-ratio >= 13 / 8)`,
   opened to all heights. The trials quote it word for word, and W1, W13 and P3's words name it.
4. **The band's three forms and their switch points** (wide, column, split), with what each does
   at 1280 × 800, 1536 × 730 and 1440 × 790, which I didn't draw. Each form's placements are in
   my scratchpad's `band.mjs`.
5. **The keel's words at 1366:** beside the keel rather than under it, since the band's foot
   leaves no room.
6. **The face's strake at full size.** The closed face drops it.
   - The unloft lays a strake in the sky when a plank opens, and the open face at full size isn't
     drawn here.
   - Hb's and Hc's open face, its steps and the unloft need their place in each band form.
7. **Makers: wording and ink.** The marks read `signatures()`' Drawn list. Two names (`Forge,
   Pixel`) take a comma.
   - Led-out numbers carry no mark.
   - In dark, the mark takes its number's ink at 72%. Graphite failed on the light week's planks.
   - The HTML adds 22 names in both forms; E23's pin is re-recorded.
8. **The seam light.** A lap line about 1.6 px and a shadow 9 px deep at 20%, scaled in with the
   loft's lit share so the 2D hand-off (S4) stays exact.
   - B1.8's wash swatches need a read with the seams on.
   - The dark scheme's seams weren't tuned separately.
9. **Phones.**
   - The figures' row and the led-out tier go. 0, 5 and 10 are hidden, and 122 sits beside its
     plank.
   - The crop end follows the newest seat: bow off when the seat is aft, stern off when it is
     forward. Only the aft case is drawn here, since 122 is aft.
   - 390 keeps 1.7 px above the window's foot and 320 keeps 2.3 px, measured on this machine's
     fonts in the suite's shell, so La re-measures them in CI.
10. **Off and no WebGL.** The unturned 2D is longer than the turned hull, so the 2D sheet takes its
    own scale (1.37× at 1440) to stay whole. The face takes its flat form, and the week key moves
    under the stern.
11. **The move in.** The stills are a stand-in: three scales of the real loft, not the camera's
    move.
    - Ld builds the move itself on the loft's 2.4 s clock.
    - Calm cross-fades and reduced motion cuts to the settled frame.
    - The replay's rewind (base planks mid-loft) plays as it does today.

## How the canvas was made

- **Rest frames:** a scratch build of `b76c471` (the same code as production), served on :3417 with
  no feed. Down shows the rest face on 122.
- **Live frames:** production as served, 20 Dec 18:13 UTC, during this run.
- **Browser:** the suite's headless shell (`@playwright/test` 1.64) on SwiftShader, at DPR 1 on
  desktop and DPR 2 on phones.
- **The change is CSS and HTML over the real page,** injected at document start so the 3D lofts and
  settles on it. The scripts are in my scratchpad `iris123/`: `sketch.mjs`, `band.mjs` and
  `shot.mjs`.
  - The wide drawing is placed absolutely at k × today's scale.
  - Fit 1's title block applies at every height.
  - The band's lettering is moved.
  - Makers are appended to the chunk's own number spans after the settle.
  - The seam light is patched into the card's fragment shader through `shaderSource`.
- **Three traps on this page:**
  - hydration rewrites `[data-plan]`'s inline style, so variables go in a stylesheet rule;
  - the band caption's opaque fill, stretched over the band, hid the canvas;
  - the chunk renders only the canvas inside the window, so a settled hull can't be slid after
    the fact.
- **The clock:** each rAF timestamp advances at most 33 ms a real frame on both production and the
  change, so SwiftShader's slow frames don't trip the stall rule. The settled frame is the same.
- **The painted metric** is in `shot.mjs`. Production was re-shot with it, the strake's box left
  out, at 1440, 1366 and 1024. 768, 390, 320 and live paint no strake in the canvas, and dark isn't
  in the rule.

## What I couldn't verify

- **Devices:** a real GPU, Safari, Firefox or a phone. Fill rate and fps at the larger canvas are
  unread.
- **The cold reader's one-second read of the phone crop.** That is Probe's.
- **Windows not drawn:**
  - 1280 × 800, 1440 × 790 and 1536 × 730;
  - phones live and dark;
  - the stern-cropped phone;
  - an open face at full size.
- **Audits:** axe, the impeccable detector and Lighthouse weren't run on the sketch. It is
  injected CSS, so they belong to La's build.
- **Motion:** the move in isn't storyboarded at true timing (three scales stand in).
