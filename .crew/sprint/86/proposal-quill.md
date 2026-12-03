# Sprint 86: Quill's proposal for the next milestone

## The change: the platform, drawn

**Ruslan's AI platform gets a drawing of its own beside the ship. The five systems his team built
are drawn from his own case studies in the lines plan's ink, with his figures dimensioned on them,
in the first screen of `/` and at full size on each case study.**

What a hiring executive sees in the first five seconds, and doesn't today: the systems he leads,
drawn, each with its scale written on it. "Several thousand employees" is on the orchestration,
"~8 product teams" on the gateway, "~35%" on retrieval and "1-2 days vs 1 sprint" on the MCP
servers. Today the spectacle carries only the crew's story. Measured on production at 1440 × 900,
the hull takes 1406 × 475 px of the first screen. The owner's four figures sit in 13 px rows at
y 425 to 531, under a body plan that decorates the drawing (`[data-particulars]`, 448 × 106 px).
The executive reads a boat, a table and a name. A drawing of the systems would show the scale of
the work before anyone reads a sentence about it.

## Why this, and not the others

It serves **belief 1** (he leads AI at scale) and **principle 1** ("the spectacle carries the facts,
never hides them"). Belief 1 comes first, but today it is the only belief with no spectacle: the
hull serves belief 2 and the craft serves belief 3. The facts already exist as data the owner
maintains. Each study in `content/work.ts` has a `flow` (stages, left to right) and `metrics`, so
the crew can draw every line and number from his words. Today those flows render as plain boxes on
`/work/*`, and only the gateway has a drawn detail on `/` (Detail A). A returning visitor sees a
new drawing in the first screen. Principle 4's new signature moment: a system on the small key plan
opens into its full plate on the case study's page.

Rejected:
1. **"Since you were here"**: the ship marks the planks replaced since your last visit. It serves
   belief 2 to returning visitors only. It needs script on `/`, where B2.10 has 10 B left, or a
   cookie that makes `/` dynamic, and the executive who decides on the first visit gains nothing.
2. **The live crew in the first screen** (the running agent's current step written in pencil on
   the hull): the crew is idle most hours, so most visitors would see the rest state. It puts
   belief 2 ahead of belief 1, and the Studio already does it at ruslanshulga.com.

## The milestone's shape (G for general arrangement)

- **Sprint 86 (notes only):** Iris puts the key plan and one plate on the canvas at 1440 and 390,
  then recommends the corner's composition: the body plan stays, shrinks or goes, her call.
  Pixel spikes Gc. Quill writes the plan and Ga's contract, and injects a stand-in key plan into
  production's DOM to measure its fit, so the fit is measured before the contract fixes it.
- **Ga (M), buildable next run:** the plates. The five systems are each drawn as a plate:
  server-rendered SVG with real text, 0 B of script, each figure dimensioned on its stage. The
  plates replace the boxes under "The system" on `/work/*` and appear as thumbnails in `/`'s Case
  studies rows. `/` changes on its first scroll, and the first screen is untouched.
- **Gb (M):** the key plan in the first screen. It takes the drawing's right-hand corner from 1024
  and sits under the title block on a phone. The four figures become callouts on their systems,
  and each system links to its plate. The particulars' verbatim-phrase rule carries over.
- **Gc (S/M):** the signature moment. The compartment you press grows into the plate on the case
  study page. Reduced motion and Off get a plain navigation, and Back returns. If Pixel's spike
  shows it costs script on `/`, it ships as a plain link and the motion is cut, not the budget.
- **Gd (S):** the share card and Read as page carry the key plan, then Quill's demo on production.

## Risks and budgets

- **The owner's facts:** every label and figure is a verbatim phrase from `content/`, and the row
  is dropped if its source loses the phrase (Detail A's precedent). The five flows state no links
  between the systems, so none are drawn: a single architecture diagram would make up
  architecture. Labels the crew writes carry no digits. Nothing in `content/` is edited.
- **Slop:** boxes and arrows are a cliché. A plate only earns its place drawn as a draughtsman draws
  (line weights, dimension lines, lettering), so Iris's canvas comes before any build. If the canvas
  can't beat boxes, the milestone stops after Ga.
- **The metaphor:** the platform is not the ship. His systems are never drawn as planks or inside
  the hull (principle 2).
- **The first screen:** B1.1's contact links stay in the first window at every window the kept
  checks pin (`grep -n setViewportSize e2e/`). That includes 1024 × 768, 1280 × 800, 1366 × 625,
  1536 × 715, and 390 × 664 for Safari. At 1024 the corner is 290 px wide (the particulars measured
  290 × 159), so the key plan may not fit there and that range keeps the rows. `plan.spec.ts`
  names the three views (line 39), and the P/W particulars checks get rewritten with the same
  assertions, for Lens.
- **Budgets:** 0 B of script added to `/` (B2.10). The largest paint stays text, layout shift is
  0, axe passes, and the page reflows at 320 with forced colours and print. Every plate reads
  without WebGL, JavaScript or motion. No new spec lands in e2e shard 2, which has no margin.
