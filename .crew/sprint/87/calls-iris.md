# Sprint 87 (Ga): Iris's calls before the build

Contract: `.crew/sprint/87/contract.md`. Plate language: `.crew/sprint/86/direction-iris.md`. Canvas:
https://claude.ai/artifact/Umk1EVpZyDd2Lj5AQZPue4. These settle open calls 2 to 4, the hatch calls and the
vertical breakpoint (direction point 4). They also make three refinements to A1 that G1 and G6 need,
marked **A1 refined**.

Measured on production (3 Dec) in this machine's Playwright 1.64 headless shell, WebGL refused, fonts
warm. Scripts are in my scratchpad's `iris87/`: `measure.mjs`, `textw.mjs`, `compact.mjs` and
`boxes.mjs`.

## The hatch calls (contract rule 3): the dimensions table doesn't change

**The rule, made exact.**
- A stage is **hatched** when it is the path's first or last stage and every part in it names a
  system the platform reads from or writes to.
- A first or last stage that is a caller, an input or an output is **outlined** (1 px graphite, no
  hatch).
- Every stage between the ends is the platform's own and is drawn heavy, whatever model it calls.

| Study | A | B | C | D | E | Rule 3 run |
|---|---|---|---|---|---|---|
| multi-agent-platform | hatched | own | own, fork | own, valve | hatched | B-D |
| hybrid-rag | outlined | own, fork | own | outlined | | B-C |
| mcp-servers | outlined | own | own, four parts | hatched | | (B-C, unused) |
| ai-gateway | outlined | own | own, three parts | hatched | | B-C |
| document-ai | outlined | own | own, fork | own | outlined | B-D |

**No row of the table changes.** The calls that could have moved a row:
- **document-ai, C and D are the pipeline's own.** "Claude Vision", "GPT-4V" and "Gemini on
  disagreement" name outside models, but they are passes inside the pipeline, which goes on after
  them. Hatching them would shrink rule 3's run to B alone ("OCR where needed"), which would say OCR
  is the pipeline. So B-D stays.
- **mcp-servers, A is outlined.** "A team's agent" is the caller: the servers run in-process inside
  it. Its one figure is `detail`, so nothing moves.
- **ai-gateway, "3 primary, 4+ models" stays `stages:B-C`.** It counts D's providers, but
  "providers supported" is a capability of the gateway, and it's drawn next to the three hatched
  providers it counts. A D-D extent would need a fourth kind; it isn't worth one.
- **hybrid-rag, "~35%" stays an extent, not a detail.** An improvement compares two quantities. It
  isn't a share of one, and "~35%" doesn't say whether it's relative or in points. Drawing it to
  proportion would state a scale the owner didn't give.
- **"1-2 days vs 1 sprint" stays `detail`.** Its two dimension lines aren't drawn to scale: the long
  one carries a break mark, and the value is set once, verbatim, as one element.

## Call 2: the compact plate on `/` and on a phone

**What the `/` plate is.** It is the `/work` plate's elevation, made compact, and holds everything G1
asks for:
- the grid letters, the path and its parts;
- every dimension: the extents in tiers above the parts, and the `[data-detail]` strip under them;
- the figcaption.

It leaves out the notes (the Key decisions' leads), the title block and the Key. The row's h3 is the
title, and the study page carries the rest. That also keeps it inside the 4,096 B budget.

**Placement.** The plate follows `.entry-desc` in the DOM. From 64rem it spans both of the entry's
columns (`grid-column: 1 / -1`), so it starts at the `.when` column's left edge: 1014 px wide at
1440, 894 at 1280, 702 at 1024. Below 64rem it takes the row's full width (736 at 768, 358 at 390,
288 at 320). `margin-top: 16px`. There's no frame or card fill, because the row's rules frame it. I
injected it into production's rows and it reads as a sheet of five drawings under their blurbs. At
1014 px it is horizontal for all five.

**Type steps.** A1's 15 and 44 px aren't steps. The contract wants steps:

| | `/work` plate | `/` plate |
|---|---|---|
| part names | `--step-base` 600 | `--step-sm` 600 |
| a dimension's value | `--step-entry`, condensed 700 | `--step-lg`, condensed 700 |
| a dimension's label | `--step-sm`, `--muted` | `--step-sm`, `--muted` |
| grid letters | `--step-sm` 600 in a 26 px bubble | `--step-xs` 600 in a 20 px bubble |
| notes (`/work` only) | `--step-sm` 600 | none |
| title block's title (`/work` only) | `--step-xl`, condensed 700 | none |
| figcaption and "Detail" | `--step-sm`, `--muted` (as `.da figcaption`) | the same |

**Line weights on `/`.** One step lighter than A1's:
- path 2 px ink;
- own parts 2 px ink;
- valve 1.75 px;
- outlined and hatched parts 1 px graphite;
- extents, ticks and leaders 1 px ink;
- grid 0.75 px dash-dot pencil;
- hatch at a 6 px pitch;
- arrowheads 9 px; junction dots r 4.

`/work` keeps A1's table.

**Horizontal, the compact plate.**
1. A row of grid letters in bubbles, each centred on its stage's dash-dot grid line.
2. The dimension tiers, 24 px each. Each figure is a 1 px extent with 45° ticks. Its text sits on a
   film knock-out in the line's break: the value, a space, then the label. Two figures over the same
   run (hybrid-rag and document-ai) take two tiers, in content order from the top.
3. The parts. Parallel parts stack 6 px apart, with junction dots where the path splits and
   rejoins.
4. The Detail strip, 12 px under the parts, on one line: "Detail", the value, the drawn bar (or
   MCP's two lines), then the label.
5. The figcaption.

**Below the breakpoint, the riser (also the phone).**
- The path runs down. Each grid letter's bubble sits left of its stage, and parallel parts sit side
  by side, wrapping.
- The extents are brackets at the plate's right edge. Their text is right-aligned beside them, the
  value over the label.
- The Detail strip and the figcaption run under the riser.
- The riser caps at 32rem wide, so a bracket is never 300 px from its stages: at 1024 the prototype's
  brackets floated at the far edge.

**The budgets move now** (G3, before the build, with my reason):

| Window | Contract | Today's boxes in the rows | My plate, prototyped | **New budget** |
|---|---|---|---|---|
| 1440 × 900 | +600 | +634 | +1,045 | **+1,150** |
| 390 × 844 | +900 | +1,735 | +1,624 | **+1,750** |

- The reference stays the section's height on main (1,032 at 1440; I read 1,254 at 390 in this
  shell against the contract's 1,279, so deltas are against main, as written).
- The reason: 600 px is what today's boxes cost at 1440. A plate has to add what the boxes lack: the
  grid, the dimensions, the Detail and the caption. G2 requires them, and my direction names the
  grid and the extents as what make it a drawing rather than a nicer flowchart. At 390, 900 px is
  about half of what the boxes cost, so no plate could meet it.
- My prototype's boxes, tiers and strips have the call's sizes but no SVG. The 10% headroom covers
  the lines and engine differences, not a looser layout.
- At 1024 and 768 the plates are risers. The prototype adds +1,153 there, which G3 doesn't budget.

## Call 3: the figcaption's words

One figcaption per plate, the same words on `/` and `/work`, under the drawing:

> Elevation, drawn from the case study's own words and figures. Not to scale.

- No digits. It follows Detail A's caption ("Drawn from the summary's own words: …").
- It carries the plate's "Elevation" and its "Not to scale", so the drawing letters neither.
- It is the figure's accessible name. The path stays described by `ol.flow`'s own label ("How … fits
  together, in order"), which `/work` keeps.

The crew's other words on a plate, none with a digit:
- the grid letters;
- "Detail", on `[data-detail]`;
- `/work` only: "Built at", "Stack", "Key", and the Key's phrases for what that plate draws:
  - "its path, in order" (direction-neutral, so the riser needs no second string);
  - "systems it connects to" (hatched);
  - "what comes in and goes out" (outlined);
  - "cut" (dashed, multi-agent only);
  - "a human checkpoint" (the valve, multi-agent only).

## Call 4: the number set apart. Yes

- A dimension's value gets its own element: it differs from its label in face, size and colour.
- Shape: `<p data-dimension="i" data-to="…"><span>{value}</span> <span>{label}</span></p>`, with
  a real space between the spans, so the textContent reads "~55% Manual processing cut on the
  flagship workflow".
- On `/work` the value sits above the extent line and the label below it, as on A1. On `/`'s
  horizontal plate they share one line in the line's break.
- So `one-site.spec.ts:48` is narrowed to the header's `dl.doc-results`, with the same `expect`,
  named for Lens, as the contract says.

## The vertical breakpoint (direction point 4), measured on the five flows

The plate turns vertical by its own width, in a container query on the plate. I measured every part
in the real faces (`textw.mjs`). The model:
- equal pitch, with each box centred on its grid line, as on A1;
- each part wraps to at most two balanced lines, words whole;
- a box adds its padding and outline: 12 px and 2.5 px on `/work`, 8 px and 2 px on `/`;
- at least 56 px of path between neighbouring boxes on `/work` and 44 px on `/`: room for a
  junction dot and an arrowhead.

The width the horizontal plate needs, at a 16 px root:

| Flow | `/work` plate | `/` plate |
|---|---|---|
| document-ai (widest: "Scanned and digital documents", "JSON report for the analyst") | 957 | 740 |
| multi-agent-platform | 940 | 722 |
| hybrid-rag | 788 | 612 |
| ai-gateway | 722 | 556 |
| mcp-servers | 692 | 534 |

**The breakpoints:**
- The `/work` plate turns vertical under **63rem** (1,008 px) of drawing width.
- The `/` plate turns vertical under **49rem** (784 px).
- Each is the widest need plus 5% for engines that set text wider. Both are in rem, so a 24 px
  default font turns them earlier, with the text.

**Correcting my direction point 4.** In the horizontal plate, MCP's four parts stack, so they are the
narrowest need, not the widest. The widest is document-ai's five stages. MCP's four are the widest
stage only in the riser, where they sit across: at 390 they wrap to two rows.

**What it gives** (the drawing width at each window):

| Window | `/work` (figure width) | `/` (row width) |
|---|---|---|
| 1440 | 1360: across | 1014: across |
| 1280 | 1200: across | 894: across |
| 1024 | 944: down | 702: down |
| 768 | 736: down | 736: down |
| 390 | 358: down | 358: down |
| 320 | 288: down | 288: down |

G2's reads hold: across at 1440, down at 390.

**`/work` at 1024 to 1279 is a riser in a wide figure.** Cap the elevation column at 34rem. When the
figure has room for 34rem plus about 18rem, the Detail, the notes and the title block go in a second
column on the right, a two-column sheet; otherwise they go under. I review this at 1024 for G8.

## A1 refined (G1 and G6 need these; tell Forge now)

1. **Lettering goes inside every part's box, hatched ones too.**
   - On a hatched part, the text sits on the part's film fill inside a hatched band of at least 6 px.
   - A1 put a hatched stage's label under its box, which collides when outside systems stack
     (ai-gateway's three providers, mcp-servers' two).
   - The text is the `.flow-part`'s own text node. Nest no knock-out span, so G1 and
     `one-site.spec.ts`'s part reads find one element.
2. **The checkpoint is a box, with the valve on the path into it.** G6 needs every part to keep its
   border in forced colours, and A1's valve stood in for the box. Now:
   - "Human checkpoint on writes" is an own part (2 px ink outline on `/`, 2.5 px on `/work`);
   - the valve (bowtie and T-bar, 2.25 px on `/work`) sits on the path segment entering it, in
     place of that segment's arrowhead.
3. **The stage boxes are the grid's columns.** Each `li.flow-stage` fills its column (in the riser,
   its row), and its parts are centred in it. An extent spans whole columns, from stage X's start to
   stage Y's end, so G2's 16 px holds by construction. A1's part-edge extents would miss it by up to
   about 100 px at D.

## For Atlas: a follow-up, not Ga's

The row's `.when` still sets the first figure ("~55%", "~35%", "~8"), and the plate now dimensions
the same figure about 300 px lower in the same row. The contract puts `.when` out of scope. I'd take
it in Gb: the `.when` shows the company, as document-ai's row already does.

## Forge's riser questions, answered mid-build

1. **Parallel parts in the riser form a ladder** (Forge's call, accepted).
   - The path comes down into a split rail. A rung with its arrowhead runs into each part, and rungs
     run out to a join rail, which rejoins the path under the stage.
   - Rails and rungs are at the path's weight, with junction dots where they leave and rejoin.
   - Each rung is at least 24 px on `/` and 30 px on `/work`.
   - The join rail runs just right of the stage's widest part, never out at the plate's edge.
   - Only MCP's four parts change: two rows become four, about +60 px on `/`. That leaves about 66 px
     of the +1,750 budget at 390, so keep the riser's stage gap at about 18 px on `/`.
2. **The riser's dimension text.**
   - At normal fonts, a column beside the brackets, capped at 40% of the plate.
   - Under about 17rem (a phone with a 24-28 px default font), it is **not** vertical writing.
     Instead, the text sits horizontally above its bracket's top end, right-aligned to the plate's
     edge, and that stage moves down to make room.
   - Two figures over one run stack their texts above it, the first on top on the outer bracket.
   - Readers with large fonts are the ones rotated text fails, and the figures are the words that
     matter most.
3. **Notes, the Key decisions' leads verbatim, a leader to each one's stage.**

   | Study | Notes |
   |---|---|
   | multi-agent-platform | as on A1: B, two on C, D |
   | hybrid-rag | B "Per-domain index, not one big lake."; C "Re-ranker is small and aggressive."; "The eval harness is the artifact." last, with no leader, since nothing drawn is the harness |
   | mcp-servers | B "Servers are libraries, not services." and "Schema is enforced at the boundary."; C "Observability is mandatory, not optional." |
   | ai-gateway | all three on C, in its parts' order, with one leader to the stage |
   | document-ai | C "Structured extraction, not summarization."; D "Multi-model pass on disagreement."; E "The human reviews the report, not the doc." |

   - Across, a stage's notes stack under it, as on A1.
   - In the riser, they sit right of the path beside their stage, with no leader.
   - Forge's fallback, a notes row in content order, is acceptable only where notes would collide.

## Early look (forge/87 at 8ab6e8c, `/work` across at 1440 and 1280): refinement 3 reversed

Seen built, extents that span whole columns put their ticks in empty air, mid-gap: about 70 px beyond
the parts on hybrid-rag, and ~8 runs to the plate's edge on ai-gateway.

The replacement rule:
- Each `li.flow-stage` shrinks to its parts, centred on its grid line.
- An extent runs from stage X's li left edge to stage Y's li right edge, with 1 px graphite extension
  lines down to the end stages' boxes.
- G2 still holds by construction.

The other five changes I sent Forge:
1. Main-path arrowheads sit mid-segment.
2. Rejoin junctions sit about 20 px after the parallel stack, and the valve is centred with air on
   both sides.
3. Stacked tiers set each label beside its value.
4. One junction dot per bus.
5. The Detail: "~55%" centred over the cut, end ticks on the whole bar, and "Detail" as its heading.

## Second look (forge/87 at e1e9a55)

**Call 3 changes.** The figcaption is now:

> Drawn from the case study's own words. Not to scale.

- The old caption took two lines at 390 on each of `/`'s five plates. The new one fits one line,
  saving about 100 px against G3.
- "Elevation" is jargon to a hiring executive, while where the drawing comes from matters to them.
- No digits. The same words on `/work`.

**Status.**
- `/work` across at 1440 and 1280 is right.
- `/` at 1440 is broken in the headless shell: the compact plate's columns collapse to one
  character. It measures +1,848 against G3's +1,150.
- `/` at 390 measures +1,904 against main in this shell, about 150 over +1,750.

**Sent to Forge.**
1. Fix the compact plate's columns at 1440.
2. In the riser, no row grows for dimension text. Each `li` shrinks to its parts on both axes, and
   the dimension text centres on its bracket, which may overhang the run's ends.
3. Stacked tiers both go above, the first metric on top.
4. Riser value and label boxes overlap by 1 to 2 px, which G5 catches at 1024.
5. On the four-stage plates, the grid lines run about 7 px off their bubbles.
6. Hybrid-rag's eval-harness lead becomes a "Note" row in the title block.

## Third look (forge/87 at ec9ade5)

**Right now.**
- `/` at 1440 reads as a sheet of five drawings, at +1,086 against +1,150.
- On `/work` at 390, G2's extents match the stage boxes exactly.
- The caption, the Note row and the grid lines are fixed.
- Forge's `--step-xl` for the riser's figures under 40rem is accepted.

**Sent to Forge.**
1. Dimension 0 still sits below the parts on hybrid-rag and document-ai, on `/work` and on `/`. Both
   tiers go above, dimension 0 on top.
2. On `/`, "~55%" goes in a break in the dashed run, since `/` has no Key to say what dashed means.
3. G3 at 390 is +1,742 of +1,750, too thin for CI's engine. Find at least 40 px: on `/`'s riser,
   part boxes' block padding from 4 to 3 px and the gap between a stage's parts from 6 to 4.
4. The `/work` riser's figure column is capped at 40% below 40rem of plate width, and at 20rem from
   40rem: at 1024, "First-pass compliance review" wraps to three lines beside 200 px of empty space.

## Fourth look (forge/87 at 5d695f5): the build looks are done

- Both tiers sit above, dimension 0 on top, on `/work` and `/`.
- On `/`, "~55%" sits in the dashed run's break.
- G3 measures +1,040 at 1440 and +1,647 at 390 in Playwright's shell.
- `/`'s plates run 2,773 to 3,775 B.
- An optional nit is left: in the `/work` riser at 1024, a stacked pair's texts should share one
  right edge.
- Next is G8 on the preview.
