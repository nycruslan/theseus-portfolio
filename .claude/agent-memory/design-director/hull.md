# The 3D hull's craft numbers: the detail behind MEMORY.md's one-liners

Iris's detail file, linked from `MEMORY.md`. Colour, pose and labelling numbers for the model, with
the sprint that set each.

- A lit model keeps its token's hue and raises its chroma with its lightness: dark `--card` #58646a at gain 4 reads blue steel (159,177,186) where the approved night frame is neutral (123,131,131); neutralise with a warm light on the rig (`#fff4e7`), never by dimming the gain (`.crew/sprint/25/review-iris.md`).
- A growth that rides the ease while the turn's foreshortening is flat near 0° swells the hull past its own drawing in the first frames: the phone at G 0.25 and −36° overshot 8% (stern 6.6 px from the screen's edge) where the desktop at 0.1 and −30° hid it at +1%. Put the growth on e² (any curve that lags the turn) and measure the hull's length through the move, not only at rest (`.crew/sprint/26/notes-iris.md`, decision 9, `review-iris.md`).
- The phone's rest pose on the narrow sheet is the hull its drawing's length: `G_NARROW` 0.25, `SETTLE_NARROW` dx 0 dy 26 yaw −36 pitch 16, settled 311 × 74.5 px at 390 with the stern on station 0 and the shadow on the half-breadth crown; `rest-390.webp`'s body plan is superseded by the profile sheet (#62), so it's the hull, not the drawing, that the canvas still rules (`.crew/sprint/26/notes-iris.md`). Since Wb the narrow drawing scales with the window (224 px at the floor), and the hull scales with it.
- A translucent material keeps its token over the film if its colour is solved per sRGB channel, C = (V − (1 − α)·B)/α, at every α: frame 1 at α 1 equals the 2D fill and α can ramp with no pop; stacked layers lighten on a dark ground, so the night gain falls as layers add (the ghost's two sides needed the lamp at 1.6, not 1.8, to stay under `--card` and keep light ink at 4.8:1) (`.crew/sprint/33/notes-iris.md`, 1).
- Fixed-px HTML numbers on a turned 3D hull crowd where the turn foreshortens a tapering end (the stern at 1024): count label clashes per pose at every width before picking one (only the frame's −20/12 cleared). Judge line touches on the digits' ink, not the box. Never let a clearance search run a plank's whole length: it pulls numbers to the ends and clumps them (937be40). Bound it to the middle half of the 2D body stretch and accept a graze; lead out only a number whose plank has no clear spot, as 5.0 and 3.0 are (`.crew/sprint/33/review-iris.md`).
- A mark that must read on the turned hull can't share the pencil plank's ground: under the turn the 3D hatch on lift 6 goes near-vertical and ticks rising into it vanished, so B4d's ticks hang below the lower edge on plain card (`.crew/sprint/36/notes-iris.md`, 1). They clear a mid-band number only where the lower edge is level under the chip: on the stern's rising edge (3.0, 6.0) the number's height comes from the shallowest bottom under the chip's span (sprint 36).
- A close-up of the hull reads as a ship only with one end in the crop; a mid-hull crop at 2.5× read as a wall of planks. Anchor the crop to the end nearer the plank and swing that end toward the camera (yaw sign by half), or stern seats foreshorten to slivers (sprint 36, 2 and 3).
- The settled turn foreshortens stern planks under the bilge to slivers (4.0: about 80 × 8 px at 1440, 3 px deep at 390), where any hatch reads as tone; on the hull a plank's state needs a mark that holds its size in px (the copper dot, a label), not a texture alone (sprint 34).
- The pencil number's chip is HTML above the canvas, so where it would cover the copper dot it takes a mask hole the dot's size at the dot's centre, moved every frame, matching Off's pen over the chip (Pixel's W12, sprint 44); a led-out number (5.0) slides sternward instead (sprint 43).

## Moved from MEMORY.md (sprint 77, for room)

- Fixed-px numbers on a turned hull crowd where a tapering end foreshortens: count clashes per pose, judge touches on the digits' ink, bound clearance searches to the middle half of the body, and lead out only a plank with no clear spot (5.0, 3.0) (sprint 33; `hull.md`).
- A mark that must read on the turned hull can't share the pencil plank's hatched ground, so B4d's ticks hang below the lower edge on plain card (sprint 36; `hull.md`).
- A hull close-up reads as a ship only with one end in the crop: anchor to the nearer end and swing it toward the camera (sprint 36).

## Moved from MEMORY.md (sprint 97, for room)

- A lit model raises its token's chroma with its lightness (dark `--card` at gain 4 read blue steel); neutralise with a warm rig light, never by dimming the gain (sprint 25; `hull.md`).
- The model's teardown is the Off sheet: `stop()` deletes `data-state`, so the hollow rule stops matching and the whole drawing returns; every later state rule stays keyed on `data-state` for that reason (sprint 25).
- A growth riding the ease while the turn is flat near 0° swells the hull past its drawing in the first frames: put growth on e² and measure the hull's length through the move, not only at rest (sprint 26; `hull.md`).
- The phone's rest pose is the hull its drawing's length (`G_NARROW` 0.25, `SETTLE_NARROW` dy 26, yaw −36, pitch 16); the canvas still rules the hull, not the old body plan (sprint 26; `hull.md`).
- Solve a translucent material per sRGB channel so frame 1 equals the 2D fill; stacked layers lighten on a dark ground, so the night gain falls as layers add (sprint 33; `hull.md`).
- A settled close view needs its 2D drawn at the same framing (a detail Layout), not a zoom of the whole drawing: otherwise Calm and the reduce fade cut from the whole ship to a close-up, and Off is a different picture with unreadable marks at 390 (sprint 36).
- On the settled hull a plank's state needs a mark that holds its size in px (the copper dot, a label), since stern planks under the bilge foreshorten to slivers where a hatch reads as tone (sprint 34; `hull.md`).

## Lettering the turned hull at hero scale (sprint 101, Ea; my review of the fix round)

- A label that rides a 3D point clamps to its frame: the keel's words, translated with the settled hull's lowest point (+45 px at 1440), crossed `[data-plan]`'s foot rule by 2 to 11.7 px at six laptop windows (1280 × 680 to 1536 × 715). Keep the L's top on the point and shorten its drop instead (never under 8 px), so the words end 6 px over the rule: prototyped, the leader is 11.6 px at 1440 × 900 and 14.9 at 1366 × 625.
- On the turned hull a led-out number lands on film or stays on its own plank: "left of its stern end" put 84 on 100's face at 1024 × 768, and on a lettered hull a number on a face is that face's name, whatever its leader says.
- 13 px numbers on overlapping lines need 8 px between their boxes: at 4.2 px "100 86" read as 10086 (1366 × 625), at 2.8 "96 83" as one stair (1024 × 768). A led-out number never takes a scale's figure row: the phone's 100 between station figures 0 and 5 read as station 2's (390 and 320 in Full), so it hangs between hull and rule, or under the figures with its leader running to its digits and 4 px off every station line.

## Moved from MEMORY.md (sprint 105, for room)

- HTML numbers paint over a 3D plank lifted off its seat, so a neighbour's number on it names it falsely (98 in ink on the moment's risen 80 read "98 out"): every flight on a lettered hull hides a number while its middle is inside the plank off its seat, a hard cut, as the yard does (sprint 55, call 5; `.crew/sprint/103/decisions.md` 3.1).
- Two like planks crossing in one place read as one plank dissolving: sequence out and in with an empty open seat between, no frame showing both over 0.2 alpha. A replay may rewind the seat before its moment if nothing moves and the number swaps in place, a cut (`.crew/sprint/103/decisions.md` 3.3, 3.4).
- A number standing in for another letters where that one does: the replaced plank's number, while its plank is seated, sits in the newest's place (inside at 1440, led out on its leader at 390), never at the plank's middle across the outline (`.crew/sprint/103/decisions.md` 3.5).

## Sprint 107

- A plank rolled about the hull's long axis fans at the counter, where its strake runs off that axis, and dropped back faces leave bites that read as torn paper: roll only seats lying along x; seats 1.0 to 5.0 lift and drift unrolled (`.crew/sprint/107/iris.md` 1, held in `iris-2.md`).
- In dark an unlit inside must sit below the ground, not between the ground and the oldest wash: `#1b2529` against the oldest plank `#222b2f` (1.09:1) read as dark planks, the film 55% toward black (`#080e10`, 1.35:1) as holes (`.crew/sprint/107/iris.md` 2).
- A ripple capped at a fixed time reads as a ripple with about 7 to 10 items in flight: 21 planks at 440 ms each, 23 ms apart, put 19 in the air, a flurry; 300 ms and 30 ms apart put about 7 (`.crew/sprint/107/iris.md` 3, `iris-2.md`).

## Sprint 121: the wash's lit share

- Sprint 100's numbers: at full light the newest week ran L 0.67 to 0.93 and overlapped the older (0.57 to 0.77); at 0.25 of it the gap (0.089) beat each week's spread (`.crew/sprint/100/direction-iris.md`). Measure plank medians from ID passes (e2e/wash.ts's plankMap), never by eye.
- WASH_LIT 0.2 to 0.17 (sprint 121, decisions 23 and 24): 121's record put the shaded strake 4.0 in a two-plank week (0.802 against its swatch 0.833 at 390 light, B1.8 red at 0.2). I chose 0.15 and saw no difference from 0.2, but 0.15 turned G3's refit order red, so 0.17 is the floor between B1.8 and G3; light washes 2 and 3 (0.035 L apart) are the real fault, so move wash 3, not the light.
- Next week breaks 0.15 in light: with a merge dated Mon 21 Dec, 0.2 and 4.0 go to wash 3 and fifteen planks to wash 2, which render 0.021 to 0.022 apart (tokens 0.843 and 0.808) against wash 2's spread 0.022 to 0.025. Wash 3 at `--card-old` with 36% `--foreground` (#b2b8b5, L 0.777, ink 8.59:1) renders 0.051 to 0.052 apart, margin 0.026 or more, and reads as the oldest week without weight.
- Median of two: the key's middleColour (lib/model/mount.ts) takes the darker of a two-plank week, E12's median (e2e/wash.ts) the lighter, so they differ by the week's whole spread (0.030 at 0.2, 0.022 at 0.15); agree on the mean.
- My worktree's product edits are refused by the role guard, even when Atlas asks me to commit a value: measure on the working tree and hand over the diff.

## Sprint 128: the card in light (`.crew/sprint/128/direction.md`)
- The seam light lives on top seams of lifts 1 to 6 only: lap 1 to 1.2 px under the ink at lift 0.5 toward white, then a smoothstep shadow 4 to 10 px at 0.2, capped at 0.35 of the plank's face depth (phone planks are 11 to 12 px; ends taper). Faces deeper than lap + shade read exactly as before, so B1.8 holds when medians skip the band.
- Dark seams are light ink, so a lit lap doubles them (0.25 took 73 to 144): dark takes lap 0.1 toward the warm lamp and carries the lap with a 0.4 shadow. White card can't be lit whiter: on wash 0 in light only the shadow shows.
- A 1.6 px lit line is heavier than the 0.9 px ink and turns the ink drawing into white lines: keep the lap at or under about 1.3 × the seam's weight.
- The baked film shadow casts up and left from any part behind the sheet's plane (the stern at yaw −30 to −32): a 24-level halo over the phone's stern deck. Floor the cast height (14 texels cleared it).
- An opaque, borderless HTML box over the canvas (the week key's film fill) cuts a shadow with a ruled edge; fade the shadow by distance to the box. A labelled chip with ink (the keel's) reads as a tag and may stay.
- At full size the shadow saturates into a flat slab between the keel and the band's foot rule: end it like the phone's (24 px under the lowest point, 2 px over the foot, faded over the run).
- Read a canvas shadow's cover against the same frame with the canvas hidden: a = (hidden − shown) / (hidden − ink) in light, 1 − shown / hidden in dark; raw level steps trip on every construction line (sprint 128).
- Patching a minified chunk through `page.route`: a parameter's name can be shadowed by a loop variable (the bake's texel `i` was the vertex loop's index), and the patch then hung SwiftShader on a giant shadow grid; patch in constants (sprint 128, `iris128/shot.mjs`).
- Write a lift's tolerance as the share of headroom it closes, (Y_lap − Y_face) / (Y_target − Y_face), never as a ratio to the face: lift 0.5 toward white tops out at 1.21 × on wash 1 (Y 0.70), so my 1.2 to 1.5 failed a build that matched my own sketch (Probe on bf1eb95, sprint 128).
- Since La's full-size hull the stern stands about 22 px from the band's edge at every desk window, so Gc's aft lead (a 30 px box on a 22-unit leader) never fits there. A sheer-strake number crowded by the pencil chip leads up over the sheer instead, the mirror of the below form: a straight leader from its plank, crossing the inside face, to a number in the sky above the hull's topmost ink, never on the inside face, and never in the title's or the face's rows, where it would read as part of the sentence (Pixel's call, sprint 132).

## The keel (sprint 133, `.crew/sprint/133/decisions.md` 7)
- A keel along the whole bottom reads as a heavier outline: a 0.55 level test never fails on this counter (0.49), so it climbed above the DWL. Run it the garboard's length, ends(seamDepth(6)), hull x 180.8 to 514.7, where seam, outline and the timber's end meet.
- Dark: a 6 px stroke of the outline's light ink reads as a rim light; one step down is 85% foreground in oklab (#bec7c6), 1.41:1 from the outline and 1.61:1 from wash 0 (75% fell to 1.25:1).
- When a canvas's second line moves to a later sprint, restate the line count: "two 16 px lines" (rule and count) became the rule broken after "the tests,", 4.3 px over the foot rule in Full.
- A key's head is what separates it from the face above: without "Aboard, by the week laid:" its rows read as the newest plank's lines and "13 of 122" loses its noun; trade a face clause first.
- Words lettered under a 2D timber ride down with the loft onto the 3D's lower bottom (33 px at 1440) with x held, so read led-out numbers in Full: at 91.8 px 115 read as the stern's cascade, not a list number, since its leader tick and 13 px figures tie it up (final look, sprint 133).
- A thin garboard's on-plank number in 3D already crosses the outline, and a keel under it takes the glyphs' lower half (1366's 115, both schemes): read every number near the keel in Full, not only the led-out ones (sprint 133).
- Sweep a ride's clearance across every window in its form, not only the pin: words held at the 2D's x while the 3D's led-out 115 moved left more slowly closed from 91.8 px at 1440 to 11 px at 1280 x 800, where "115 His rules" read as a numbered rule (my miss at 525bbdb, sprint 133).
