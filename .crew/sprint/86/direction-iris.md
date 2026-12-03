# Sprint 86 direction (Iris): the platform, drawn

**Canvas:** https://claude.ai/artifact/Umk1EVpZyDd2Lj5AQZPue4. It's private until the owner shares
it. The Studio shows its artboards from `design/` (nine WebP stills, `design/frames.json`).

**The verdict on the make-or-break: the plate beats the boxes, so build Ga.** It has the same five
stages and the same words, but it's a drawing: a grid, one heavy path with its direction marked on
the line, junctions, a valve, hatching, an extent and a dimension, and a title block, with his
figures drawn on the system instead of in a row above it.

My scores (rubric weights), discounted as my own unbuilt work:

| | Design | Originality | Craft | Function | Weighted |
|---|---|---|---|---|---|
| Today's boxes (`/work/*`, "The system") | 5 | 3 | 7 | 8 | 5.2 |
| The plate | 8 | 7.5 | 8.5 | 8.5 | 8.0 |
| `/` today | 8 | 8 | 8.5 | 8 | 8.1 |
| `/` with the key plan | 8.5 | 8 | 8.5 | 8.5 | 8.3 |

Where the plate is weakest: the platform's own parts are still rectangles with names in them. The
grid, the extent and the valve are what make it a drawing. Every plate keeps all three, or it reads
as a nicer flowchart.

## The artboards, recommendation first

1. **A1, the plate at 1440** (`#artboard-Main`). It shows the multi-agent orchestration platform on
   its case study, under "The system". I chose this one because its flow draws best: a fork where
   two kinds of agent work side by side, a human checkpoint, and outside systems at both ends. Its
   two figures are also the strongest: the scale (several thousand) and the impact (~55%).
   - The elevation: stages on grid letters A to E. A heavy path with arrowheads mid-line, and
     junction dots where Claude agents and GPT agents split and rejoin. The checkpoint is drawn as
     a hand-operated valve (bowtie and T-bar). The systems it connects to are hatched light.
   - "Several thousand / Employees using it firm-wide" sits on an extent line over B to D, the
     platform itself.
   - Three Key decisions leads are set as notes: "Replay-from-step.", "Typed messages between
     agents. Per-agent memory, not shared." and "Human checkpoint on irreversible writes, never on
     reads."
   - A detail: the flagship workflow's manual processing, drawn whole. The cut part is dashed, the
     demolition convention, and dimensioned "~55%".
   - A title block: the title, Built at, Stack, and a Key to the line types.
2. **A1 at 390** (`#artboard-A1-plate-390`). The path turns down the page. The two kinds of agent sit
   side by side, labels go right of the path, and the extent becomes a bracket at the right edge.
3. **Today** (`#artboard-A1-today`). Production's boxes, for comparison.
4. **A2, `/` at 1440, 1280, 1024 and 390** (`#artboard-A2-home-1440` and siblings). These are
   prototypes injected into production's real page, with the hull at rest.
   - The body plan goes. The key plan takes the drawing's right-hand corner:
     - "Key plan";
     - the Leads row, verbatim from today's particulars;
     - the five systems in `content/work.ts` order. Each row has its title as a link, its flow's
       silhouette right-aligned, and its figures with their labels.
   - At 390 the key plan sits where the particulars are, after the contact links.
5. **B, Under way at 1440 and 390** (`#artboard-B-under-way-1440`, `-390`). My proposal: the name in
   the sky and the wake as the record, its crests at the real merge times. These are sketches built
   on the real hull render, enough for the owner to compare. The fold and the pose would be Pixel's.

## The corner: my calls

- **The body plan goes at every width from 1024.** No visitor reads it. At 1024 its 130 px is exactly
  what the key plan needs (431 px wide there, against the particulars' 290). The lines plan keeps
  two views, profile and half-breadth. `plan.spec.ts`'s three-view check is Gb's to rewrite.
- **The fits, measured on production with the key plan injected** (`inject.mjs` and `keyplan.js` in
  my scratchpad):

  | Window | Key plan's foot | Band's foot | What it costs |
  |---|---|---|---|
  | 1440 × 900 | y 528 | 547 | nothing |
  | 1280 × 800 | y 460 | 472 | nothing |
  | 1024 × 768 | y 375 | 312 | the band grows 80 px |
  | 390 × 844 | after the links | n/a | nothing |

  - The contact links stay where they are at 1440, 1280 and 390.
  - At 1024 × 768 the extra 80 px puts the links' foot at 712 of 768. Gb measures every window
    `grep -n setViewportSize e2e/` pins before its contract fixes this.
  - At 1024 the taller band leaves the drawing with spare height. The lines plan centres in it
    vertically; Forge's call, which I review.
- **The name stays where it is.** Beside the key plan, the only name-first move that keeps the record
  in the first screen is swapping the lower band. That piles the hull and the name on the left and
  two blocks of 13 px text on the right, which I measured as worse. The name is still the heaviest
  mass on the screen. Name-first belongs to B, where the sky makes room for it.
- **Row grammar** (1440, 1280, 1024 sizes):
  - the title is the link, Sofia Sans 600 at 15, 14 and 13 px, underlined in ink;
  - the silhouette is 88, 80 and 64 px wide, ink on film, right-aligned on the title's line;
  - each figure is Sofia Sans Extra Condensed 700 at 23, 20 and 17 px, followed by its label in
    13 px graphite;
  - the "Key plan" lettering sits on the Profile label's baseline. The prototype sits 13 px high at
    1440; fix it in the build.
  - No card fill and no boxed numbers, so a silhouette is never read as a plank.

## The plate's drawing language, for Ga

- **Line weights:**

  | Weight | Used for |
  |---|---|
  | 3 px ink | the path |
  | 2.5 px ink | the platform's own parts |
  | 2.25 px ink | the valve |
  | 1 px graphite with a 45° pencil hatch at a 7 px pitch | systems it connects to |
  | 1 px ink | extent, dimension and leader lines |
  | 0.75 px dash-dot pencil | grid lines |

  Arrowheads are filled, 12 px, mid-line, never at a box edge. Junction dots have a 5 px radius.
- **Which stages are hatched.** Only where every part names a system outside the platform: Internal
  systems, System of record; Internal APIs, Databases; AWS Bedrock, Azure OpenAI, Anthropic API.
  Inputs and outputs that aren't systems get a 1 px graphite outline with no hatch: Query, A team's
  agent, Product teams, the documents, the reports.
- **Figures.**
  - A figure is drawn to proportion only when it is a share of one quantity (the ~55% cut).
  - Anything else is an extent over the stages it describes, or a tag on a leader. Examples:
    "Several thousand" over the platform, "~8" over Product teams.
  - "1-2 days vs 1 sprint" is two dimension lines marked not to scale, since a sprint's length isn't
    stated.
  - Every plate says "Not to scale".
- **Lettering.**
  - Part names are Sofia Sans 600 at 15 px: inside the platform's own outlines, under everything
    else.
  - Notes are the Key decisions' leads, verbatim, in 13 px 600.
  - Figures are condensed 700 at 44 px (1440) and 32 to 36 px (390).
  - Lettering that crosses a line sits on a film knock-out.
  - The only words the crew writes are drawing furniture with no digits: Elevation, Detail, Not to
    scale, Key and the legend's phrases.
- **One geometry source.** The plate's elevation, the key plan's silhouette and Gc's grow-into-plate
  all come from the same flow-to-geometry function. The silhouette is then literally the plate at
  small scale, which is what makes Gc's transition registered rather than a cross-fade.

## What Ga's contract must hold me to

1. Every label and figure is verbatim from `content/work.ts` (Leads from `content/profile.ts`). Notes
   are only the Key decisions' leads. Nothing in `content/` changes.
2. Server-rendered SVG with HTML lettering, 0 B of script. In DOM order the lettering follows the
   path (A to E, then the detail, then the title block), so it reads in order without the
   drawing. The figure's accessible name describes the path. No link is drawn between systems.
3. The line-weight table, the hatch rule and the figure rule above, checked on all five plates, with
   my review at 1440, 768, 390 and 320. The hatch calls per system are mine; I settle them on Ga's
   PR.
4. The plate turns vertical by its own width (a container query), not the window's, at the width
   where A1's horizontal labels would collide. Measure it with the real five flows: the MCP plate's
   four parallel parts are the widest stage.
5. Both schemes and forced colours: in forced colours the lines are CanvasText and the hatch stays
   visible. It prints as SVG.
6. The rubric's hard gates: axe clean, reflow at 320, no layout shift, LCP stays text.
7. The plates replace "The system" boxes on `/work/*`. `/`'s first screen doesn't change in Ga.

## How the canvas was made (to redo it)

My scratchpad, under `iris/`, holds these scripts. Nothing from it is in the repository:

- `inject.mjs` + `keyplan.js`: A2, the key plan injected into production's `/`.
- `hull.mjs`: the hull alone, with the drawing hidden and the ground transparent.
- `wake2.mjs`: B's crests from `.crew/sprint/*/merge.json`.
- `render.mjs`: renders artboards with `support.js` stubbed and `/_blob/` routed to local files, for
  the stills.
- `axe.mjs`: the axe check.

axe found no violations on A1 (both widths) or B (both widths), with the page-structure rules off.
