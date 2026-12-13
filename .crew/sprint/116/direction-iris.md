# Sprint 116 direction (Iris): Signed on the inside, one plank laid out

**The canvas:** https://claude.ai/artifact/YaG6J1ZaXKqdVTuFxnrL9L. It has eleven artboards, each
with production beside the change at the same window. Its 31 frames are
`.crew/sprint/116/design/plank-*.webp`, listed in `frames.json`. They replace my proposal's
sketch stills, which stay in 9e97f3a.

**Recommended:**
- **From 1024, one plank always lies flat in the band's sky above the stern:** the newest at rest,
  the pencil plank during a run, any plank you press.
- **The record leads:**
  - the number in the display face;
  - the goal;
  - `Drawn · Checked · Tested`, then how it merged ("Merged on the checks alone");
  - "Laid 13 Dec, 14:05 · signed by his AI crew".
- **Then the plank itself:** its strake is developed from its own seams, all 22 at one scale, and
  lettered with its number. The hull boxes the same number.
- **No leader, card, popover, chevrons or glow.**
- **On the 2D sheet the plank takes a flat form,** one line over the drawing: Off, no WebGL, no
  script, and the first frame before the loft settles.
- **Phones:** a strip under the ship takes the crew line's place, and Quill's door opens a face
  with 44 px steps. I recommend the stepper over my own tap-to-walk.

All five of decision 7's stop rules pass, with the numbers below.

## How the canvas was made

- **Rest frames:** a scratch build of this branch (9e97f3a, the same code as production) served on
  :3417 with no feed. Down shows today's sheet with no run, which is what rest shows except for
  the foot's words: the foot reads "Newest, 115: … merged on the checks alone", and seat 4.2
  holds 94.
- **Live frames:** production, 13 Dec, 14:52 to 14:56 UTC, during this run. The script reloaded
  until `[data-foot-lead]` read `live`, since one load was served `down`. The words are the
  feed's own: the label's line was my own command description.
- **Browser:** the suite's headless shell, Chrome 156 (`@playwright/test` 1.64), at DPR 1 on
  SwiftShader, 9 s after a warm reload. `/opt/pw-browsers` was not used.
- **The plank over the real page** (`proto.mjs`, `phone.mjs`, `render.mjs` in my scratchpad
  `iris116/`):
  - It is HTML lettering plus an SVG strake, with the label and its leader hidden.
  - The hull's number is boxed through a stylesheet rule, since the chunk rewrites the numbers'
    inline style.
  - An open seat is drawn by wrapping `uniform4fv` to set `uLooks[slot].x`.
  - The no-script faces are injected into the served HTML with JavaScript off (`nojs.mjs`).
- **The strakes** (`develop.mjs` → `strakes.json`):
  - Each plank's band on `lib/half-model.ts`'s surface is a grid of 61 stations by 8 rows. It is
    unfolded edge to edge from its deepest station outward, keeping lengths along the seams and
    across the girth.
  - It is seen from inside (mirrored about its length) and laid with its end-to-end chord level.
  - Aspect runs from 1.7 (5.0, the stern wedge) to 14.6 (0.1). Three come out with a kink where
    the sheer cuts them (0.2, 1.0, 5.1): that is the real shape.
- **Scores** are fresh against the calibration. My chain runs 0.1 to 0.2 higher, so the stop
  rules are held to these.

## Scores per frame

D ×2 / O ×2 / C / F, weighted. Production is scored at the same window and state.

| Frame | Production | The change | D / O / C / F |
|---|---|---|---|
| 1440 × 900, rest, 115 (keel seat 6.0) | 8.75 | **9.2** | 9 / 9.5 / 8.5 / 9.5 |
| 1440 × 900, rest, 101 (bow seat 0.2) | 8.75 | **9.2** | 9 / 9.5 / 8.5 / 9.5 |
| 1366 × 625, rest | 8.7 | **9.2** | 9 / 9.5 / 8.5 / 9.5 |
| 1024 × 768, rest, its own form | 8.7 | **8.9** | 8.5 / 9.5 / 8 / 9.5 |
| 1440 × 900, dark | 8.7 | **9.2** | 9 / 9.5 / 8.5 / 9.5 |
| 1440 × 900, live, 116 in pencil | 8.75 | **9.2** | 9 / 9.5 / 8.5 / 9.5 |
| 1024 × 768, live | 8.7 | **8.9** | 8.5 / 9.5 / 8 / 9.5 |
| 1440 × 900, open, 107 | 8.75 | **9.1** | 9 / 9.5 / 8 / 9.5 |
| 1440 × 900, Off, the flat form | 8.6 | **8.8** | 8.5 / 9 / 8.5 / 9.5 |
| 1440 × 900, no script, rest | 8.6 | **8.8** | 8.5 / 9 / 8.5 / 9.5 |
| 1440 × 900, no script, `/#107` | 8.6 | **8.7** | 8.5 / 9 / 7.5 / 9.5 |
| 390 × 664, rest strip | 8.1 | **8.5** | 8.5 / 8.5 / 8 / 9 |
| 390 × 664, stepper (recommended) | 8.1 | **8.6** | 8.5 / 8.5 / 8 / 9.5 |
| 390 × 664, tap-to-walk | 8.1 | 8.3 | 8.5 / 8.5 / 7.5 / 8 |
| 390 × 664, live strip | 8.1 | **8.5** | 8.5 / 8.5 / 8 / 9 |
| 320 × 568, rest strip | 7.7 | **8.0** | 8 / 8 / 7.5 / 8.5 |
| 320 × 568, stepper (recommended) | 7.7 | **8.1** | 8 / 8 / 7.5 / 9 |
| 320 × 568, tap-to-walk | 7.7 | 7.8 | 8 / 8 / 7 / 7.5 |
| 320 × 568, live strip | 7.7 | **8.0** | 8 / 8 / 7.5 / 8.5 |

**Better at every window and state.** A five-second read now meets a signed plank above the hull:
- who drew and checked it, and how it merged, in the crew's own grammar;
- during a run, the goal beside who is at work.

No other portfolio letters its builders' sign-off on its hero. Here it is the shipwright's
drawing of the real plank.

**What holds it down:**
- **1024's third line** sits 8.6 px over the deck at the stern.
- **The strake reads apart from its record** when the plank is short. 6.0's wedge is 140 px at
  1440.
- **No script, `/#107`:** the open face's lines cross the veiled 2D planks. A knockout fixes most
  of it, and its strake touches the 2D sheer at the bow.
- **The phone strip is quiet,** at 13 px.

## Decision 7's stop rules: all five pass

**1. Scores.** At rest, 9.2 at 1440 × 900 (at least 9.0) and 8.5 at 390 × 664 (at least 8.5,
exactly). It beats production at all six windows:

| Window | Change | Production |
|---|---|---|
| 1440 | 9.2 | 8.75 |
| 1440 dark | 9.2 | 8.7 |
| 1366 | 9.2 | 8.7 |
| 1024 | 8.9 | 8.7 |
| 390 | 8.5 | 8.1 |
| 320 | 8.0 | 7.7 |

The sketch only matched production at 1024; this form beats it.

**2. A named agent and how the plank merged, in the first window, without a press.**
- **At 1440 × 900:** "Drawn Forge · Checked Lens · Tested — · Merged on the checks alone" is
  line 2 of the plank, between y 529 and 590.
- **At 390 × 664:** "Drawn Forge · Checked Lens / Merged on the checks alone, 13 Dec" is
  the strip, y 552 to 586.

**3. The plank clears every number and the sheer by 4 px, at every seat.** Each of the 22 planks
aboard (94 to 115) was laid out in turn, its own strake and record. Each was measured against
every lettered number's box and against the hull's painted top, taken from the 3D canvas's
pixels (alpha 128 or more) in Full and from the 2D drawing's pixels in Off.

| Window | Full (3D): hull, numbers | Off (2D, flat form): hull, numbers |
|---|---|---|
| 1440 × 900 | 15.5 px (101's strake at x 1173), 61.7 px | 23 px, 39 px |
| 1366 × 625 | 9.1 px (101's strake at x 1141), 41.3 px | 19 px, 30.1 px |
| 1024 × 768 | 8.6 px (line 3 at x 566), 39.6 px | 12 px, 20 px |

- **Live adds nothing new to measure.** It uses the same three lines, and its strakes are the same
  22, so this table covers it.
- **The two live frames, measured directly:**
  - 1440: hull 32 px, numbers 75.3 px.
  - 1024: hull 25.2 px, numbers 57.8 px.
- **No goal wraps** at any window (the longest is 94's, 71 characters).
- **The 2D sheet** leaves 46.9, 42.7 and 39.8 px above its hull at 1440, 1366 and 1024. That is
  why it takes the flat form: the full form (55 to 61 px) would cross it.

**4. Every contact link stays inside 390 × 664 and 320 × 568, at rest, live and open.**

| Window | Production | Rest | Live | Open (stepper) | Tap-to-walk |
|---|---|---|---|---|---|
| 390 × 664 | 640.9 | 656.9 | 656.9 | 656.9 | 656.9 |
| 320 × 568 | 549.5 | 565.5 | 565.5 | 565.5 | 565.5 |

- **The cost:** the strip is 34 px against the crew line's 18, so +16 px.
- **The slack left:** 7.1 px at 390 and 2.5 px at 320.
- **"His AI crew" on the since line:** "Since 30 Nov his crew has replaced 21 of 22." wrapped to two
  lines at 320 and put the links at 583.5. "his AI crew replaced" keeps it one line (see Needs
  decision).

**5. At 320 × 568, an open face's controls are all 44 px and all in the window.**
- **The four controls:** "‹ 113", "Its record", "Put it back", "115 ›", at 44 × 44, 67 × 44,
  74 × 44 and 44 × 44 px. Their bottom is at y 430 of 568.
- **The face:** 122 px tall inside the 142 px the band and strip hold, so nothing below it moves.

## Answers

1. **The strake is developed, not drawn.**
   - Every plank's own shape, at one scale per window: 1.41 px a hull unit at 1440, 1.34 at
     1366, 0.84 at 1024. The longest, 0.1, then fills the figure's column.
   - Its number is lettered at its deepest station at 13 px, and led out to its right where the
     strake is under 15 px deep (5.0 only).
   - A returning visitor finds a different shape after each merge.
2. **1024's own form.**
   - Three lines over the stern: the goal at 14 px; `Drawn · Checked · Tested`; then how it
     merged and when it was laid. The measure is 450 px.
   - The strake goes over the bow, 225 px wide.
   - "Signed by his AI crew" drops there. The caption beside it already says "His AI crew".
3. **Live (decision 4) fits the label's caps.**
   - Line 3, the agent's own line, holds 72 characters from 1366: the widest real line is 422 px
     in a 500 or 540 px measure.
   - At 1024 it holds 51: 304 px of 450.
   - Past its cap, line 3 drops rather than falling back. Line 2 already reads "Drawing now:
     Atlas and Iris, his AI crew · 14:56 UTC", and only "Drawing now" is in copper.
   - The goal replaces the command line as the "what", which answers Ge's gap 1.
4. **Open (decision 6).** The face adds:
   - "Went wrong" and the first one, in the crew's words;
   - "Its record" and "Put it back" as links;
   - a 0.55 film veil over the band, with the seat open.

   Open covers veiled numbers by design; rest and live never do.
5. **Off and no script (decision 3).**
   - The newest face shows at rest in the flat form.
   - `/#107` shows 107's face by `:target` alone. Measured with script off: `:target` is 107,
     one face is shown, no canvas.
   - `scroll-margin-top`, set to the face's top, keeps the page still. Without it the jump scrolled
     the band to the top.
   - Back closes it.
6. **The phone steps: Quill's stepper. Tap-to-walk is cut.**
   - **The door:** the ship and strip together, 358 × 171 at 390 and 288 × 142 at 320. A tap opens
     the face in the band's place, and each step is its own `/#N`.
   - **Why tap-to-walk loses:** it fits, and every step can be an address. But it shows no way to
     the record and no way back except Back. A keyboard or screen-reader visitor can only walk
     round all 22. It also scores lower at both windows (8.3, 7.8).
   - My objection to chevrons stands for the strip at rest. The stepper's controls are labelled
     with sprint numbers, like the Log's own "← Sprint 114", and appear only in the open face.

## Notes for Ha's contract

- **Wide form (from 1366):**
  - The plank's left edge is the band caption's right plus 48 (1440) or 26 px (1366). Its top is
    the band's top plus 12 or 10.
  - Number: Sofia Sans Extra Condensed 700 at 42 or 38 px.
  - Goal: 17 or 16 px at 500, then 14 or 13 px lines.
  - Measure: 540 or 500 px, 32 or 28 px before the strake's column (380 or 360 px).
- **Narrow form (1024 to 1365):** caption plus 16, top plus 8. Number 32 px, goal 14 px. Measure
  450, strake column 225.
- **Flat form (the 2D sheet):** number 24, 22 or 26 px. One line of 14/22 (1440) or 13/20 (1366),
  two lines of 13/16 at 1024. Top plus 8, 8 or 3.
- **The switch to the full form:**
  - It waits for the model's settled state, keyed on the attribute the chunk already sets, so it
    adds 0 B of script.
  - Both forms are in the HTML in one held box, so the swap is visibility only and adds no layout
    shift.
- **Phones:**
  - The strip replaces the crew line's content.
  - Number box: 24 px display type in a 1 px ink box, 34 px tall and at least 46 px wide, on the
    card colour. In pencil, a dashed graphite box on the film.
  - Two lines of 13/17:
    - at rest, `Drawn · Checked` and "Merged on the checks alone, 13 Dec";
    - live, the goal and "Drawing now: names".
- **Contrast:**
  - Light: ink 16.6:1 on the card colour; graphite 5.9:1 and copper 5.6:1 on the film.
  - Dark: labels `#b9c2c5` 4.8:1 on vellum, graphite 7.8:1 on the dark film.

## Needs decision

- **(Atlas, with Quill for Fe):** on phones the since line reads "his AI crew replaced", not "his
  crew has replaced". That keeps "AI" in the phone's first window and keeps the line to one line at
  320. Its returning form must hold too: "Since your last visit his AI crew replaced 6 of 22." is
  51 characters.
- **(Quill's plan):** the faces' HTML weight with the full and flat forms both rendered, against
  his 6 KB brotli budget. I didn't measure it.

## What I couldn't verify

- **Motion:** the unloft and the flat-to-full swap after the loft are not storyboarded.
- **Devices:** no real GPU, Safari, Firefox or phone. Calm is assumed to show the settled 3D, as
  Full does.
- **Not drawn:**
  - 768 to 1023;
  - dark on phones and dark live;
  - the proud cue;
  - the 2D seat opened for no-script `/#107`;
  - the hull's boxed number in the Off frame (the prototype missed it).
- **Audits:** axe and the detector weren't run. The frames are screenshots; axe belongs to Ha's
  build.
- **Fonts:** the shell is CI's, but the fonts are this machine's. 320 has 2.5 px of slack, so Ha
  re-measures there in CI.
