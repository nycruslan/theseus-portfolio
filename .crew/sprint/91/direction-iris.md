# Sprint 91 direction (Iris): Under way, name first

**Canvas:** https://claude.ai/artifact/5Ayt8ZqFMoonUScyCaPCFK. It's private until the owner shares
it. The Studio shows its artboards from `design/` (13 WebP stills, listed in `design/frames.json`).

**The verdict: build Ua, then Ub. My stop rule cuts the fold (Uc).**
- The first screen in plan (A) scores 8.7, better than production's 8.3.
- The folded sea scores 7.8, with originality 7.5. My own rule cuts it below 8.3 overall or 8 on
  originality.
- The sea stays a drawing: the crew's record is a wake drawn in plan, astern of the half-breadth.

## Scores (`design/rubric.md`)

These are my scores, discounted as my own unbuilt work. Every frame is injected into production's
real `/` (3 Dec 2026, with sprint 91 drawing now).

| Frame | Design ×2 | Originality ×2 | Craft | Function | Weighted |
|---|---|---|---|---|---|
| Production `/` today (my G16 read, sprint 88) | 8.5 | 8 | 8.5 | 8.5 | 8.3 |
| **A in plan: Ua + Ub (recommended)** | 8.5 | 9 | 8.5 | 8.5 | **8.7** |
| A folded into a sea: Uc's landing | 8 | 7.5 | 7.5 | 8.5 | 7.8 |
| B, Quill's His platform, first (today's plate grammar) | 7.5 | 7.5 | 6.5 | 6.5 | 7.2 |

**A in plan: better than production at every window drawn.**
- **The reading order is PRODUCT.md's.** The name comes first at 150 px, then his five systems,
  then a drawing.
- **The crew's record becomes a picture.** It's no longer a 13 px table.
- **Where it's weakest:**
  - At 1440 the sky under the lead stays empty from y 361 to 514.
  - At 390 × 664 the second system ends at y 662, 2 px inside the window.

**The fold: why it's cut.** In plan, the wake is a drawing nobody has made: a lettered scale of
weeks and sprints at the true Kelvin angle. Folded, it becomes a white boat on lined water, which is
the maritime picture I named as the risk.
- The hull shrinks from about 695 px to about 565 px.
- The sprint strokes on the far arm merge into the line.
- The drawing is the site's signature, and the sea turns it into an illustration.
- I also tried the lines plan's grid folded flat, with the stations converging. It reads as the
  1980s grid floor.
- These are stand-ins (production's hull render, cut at an eyeballed waterline), not Pixel's
  render. But the landing pose is the problem, not the render.

**B with today's plate grammar: worse than production at 1440 and 390.** The plate is a real drawing
in the first screen, and it carries Quill's point: the checkpoint decision, his judgment. But it
doesn't fit:
- **1440 × 900.** The corner needs 541 px of a 475 px band. The band grows 85 px, so the name starts
  at y 652 and the contact links end at y 959 of 900.
- **Its labels.** Across at 608 px, "LangGraph orchestrator" and "Human checkpoint on writes"
  overflow their boxes at 13 px.
- **390 × 664.** The plate draws down at 358 × 345 and leads the band, so the name falls to y 705.
- **The caveat.** Fa's compact grammar is undrawn. B would fit at 1440 only if that grammar keeps
  the plate near the row plate's 190 px tall at 608 px wide.
- **B's own stop rule:** where it can't fit, the index stays.

**Needs decision (Atlas).** My proposal's rule says "the sea is cut … the milestone is then Ua
alone". I wrote it before I split the sea's two states, and it lumps them together:
- **The fold:** fails (7.8).
- **The wake in plan:** passes on its own (8.7, originality 9). It's 2D with no shader, and the
  proposal already names it the end state if the fold fails ("Ub's sea drawn in plan").
- **My reading:** cut Uc, keep Ub.
- **The literal reading:** Ua alone. That's yours to choose.

## The artboards (the recommendation first)

| Row | Frames |
|---|---|
| 1440 × 900 | `Main` A in plan; production; A folded (cut); B |
| 1366 × 625 | A in plan; production; A folded (cut) |
| 390 × 664 | A in plan; production; A's still at sea (cut); B |
| 320 × 568 | A in plan, with the contact trio on its own row; production |

The "in plan" frames show first paint and Off. In Full, from 1024 wide, the 3D hull lofts from the
strip's profile as it does today, at the strip's scale.

## The drawing language

- **The sheet keeps three zones, separated by 1 px ink rules: sky, band and foot.**
  - **Sky:** the title block's parts (h1, the role row, the bio's lead) on the left, and the key
    plan on the right, unchanged except for its size.
  - **Band:** the drawing.
  - **Foot:** the record's one line, and the contact links.
- **The band, Ua.**
  - It holds the lines plan as a strip: profile above, half-breadth below, on today's grid,
    right-aligned. The body plan stays gone.
  - Its scale follows the band's height, with strokes non-scaling.
  - Lettering is HTML at fixed px: "Profile", "Half-breadth plan", "DWL", and stations 0, 5 and 10.
- **The wake in plan, Ub.**
  - **Geometry:**
    - The half-breadth's centreline runs on astern in pencil dash-dot (14 3 2 3).
    - The arm leaves the stern's apex at 19°28′ in 1 px ink, with its construction arc lettered
      "19°28′".
    - **The arm keeps that true angle.** So the band's height sets the wake's length: the far end
      sits at least 74 px under the band's top, and the caption takes the room left over.
  - **Time:** linear from the first merge (13 Oct) to now, stern = now.
  - **Week crests:**
    - One arc per Monday (UTC), centred on the apex, from the centreline to the arm.
    - A week with merges is 1.25 px ink. A week with none is a 1 px pencil arc, dashed 5 4.
  - **Sprint strokes:**
    - One stroke per merged sprint at its merge time, crossing the arm at 55°, about 5 px long and
      1 px.
    - The newest five are 1.5 px.
  - **Lettering:**
    - Dates go under the centreline, centred on each crest's foot. Drop a date that would sit
      within 66 px of the last one, or within 70 px of a no-merge week's label.
    - The no-merge week is always lettered, on two lines: "23–29 Nov" / "none merged".
    - Each week's sprint range ("10–33") sits at its crest's arm end, except the newest week's.
    - The oldest reads "1–9 from 13 Oct".
  - **The caption, top left:**
    - "Wake, in plan" in 13 px 600 ink.
    - Then, in 12.5 px graphite: "One crest a week, one stroke per merged sprint at its merge time."
      / "89 sprints since 13 Oct, each with its record in the Log."
    - The strokes aren't links: 89 marks 5 px wide aren't targets. The Log is a link in the foot.
  - **Live:** while a sprint is drawing, the copper dot sits at the apex, lettered "91 drawing now"
    in copper. Copper is live-only, as everywhere.
  - **Phones:** the same drawing at the strip's scale, with the dates and ranges dropped and one
    caption, "89 sprints, a crest a week", bottom left.
- **No painted water anywhere.** No sky gradient, foam, bob, drift or grid floor. Nothing in the
  band moves except the loft, as today.

## What Ua's contract must hold me to

**Windows.** The canvas drew 1440 × 900, 1366 × 625, 390 × 664 and 320 × 568. The specs also pin
the following, and Ua measures every one before its contract fixes a number:
- 1024 × 768 and 1024 × 640;
- 1366 × 595, 1536 × 715 and 1280 × 800;
- 768 × 1024 and 792 × 575;
- 1280 × 680 and 1180 × 740;
- 390 × 844, 393 × 659, 412 × 780 and 375 × 548;
- 1920 × 1080.

Run `grep -rhoE` on `setViewportSize` and `{ width, height }` in `e2e/` for the full list.

**Sizes measured on the canvas** (Playwright 1.64's headless shell, fonts warm):

| | 1440 × 900 | 1366 × 625 | 390 × 664 | 320 × 568 |
|---|---|---|---|---|
| h1 (Sofia Sans Extra Condensed 700, line-height 0.86, −0.01em) | 150 px, y 98–227 | 104 px, y 86–175 | 60 px, y 64–118 | 60 px, y 64–118 |
| Lead (the bio's first two sentences, `--step-base`) | y 288–361, 600 px measure | y 229–303 | y 166–258 | y 184–300 |
| Key plan | one column, 520 px wide, y 98–484, silhouettes 104 px (from 88) | two columns, 724 px wide, y 86–252 | after the strip, from y 469 | after the strip, from y 555 |
| Band | y 514–826 (312 px) | y 325–563 (238 px) | strip y 319–455 (136 px) | strip y 405–541 |
| Contact links | foot's right, y 841–868 | foot's right, y 572–599 | under the lead, y 264–309 | Email, LinkedIn and GitHub on a row of their own (y 306–350), Case studies and Ask AI under them (to y 395) |
| Systems wholly in view | 5 | 5 | 2 (the second ends at y 662) | 0, as today |
| Today's h1 | y 567 | y 341 | y 228 | y 255 |

**Rules for the windows the canvas didn't draw:**
- **The name's size:** `min(150px, 10.4vw, 16.7vh)` from 1024 wide, 60 px below.
- **The key plan, from 1024 wide:**
  - One 520 px column where the window is at least 820 px tall and the name fits beside it.
  - Two columns otherwise, beside the name if both fit, under the lead if not.
- **The band:** whatever is left, never under 180 px from 1024. The band gives way before the links
  do.
- **Ua's contract fixes the numbers from its sweep.** I review the sweep, not single windows.

**Type.**
- Nothing new: the h1's face and weight are today's. The rest stays on the type scale (B4.24).
- The foot's line is 13 px: "89 sprints merged by AI agents Ruslan directs." in 600, then "All in
  the Log" as a link.
- The second line is the newest revision in graphite: number · goal · Drawn, Checked, Tested ·
  Approved.

**What moves on `/`:**
- The title block's h1, role row and lead move to the sky's left. At 1440 the h1 grows from 104 to
  150 px.
- The key plan moves from the drawing's corner to the sky's right, with the same rows and words.
- The lines plan becomes the band's strip. The 3D layer keeps its chunk and loads after first
  paint, its canvas sized to the strip.
- The revisions table leaves the first screen, unchanged. It opens the second screen: below the
  sheet from 1024, and after the key plan below 1024.
- The newest revision's line and the count go to the foot.
- The contact links go to the foot's right from 1024, and stay under the lead below 1024.
- **Phones:**
  - The order is bar, name, role, lead, links, strip (with Read as page and the motion control at
    its top right, as today), then the key plan.
  - No loft below 1024: the hull fades in settled. This ends the demo's 2 s of loft above the name.
- **Unchanged:** every word, the bar, the sections below the sheet, the card and `/read`.

**First-window checks that change** (Probe's contract mutant run names every red before the build,
per STATE.md):
- B1.1 and its reads in `e2e/first-screen.ts` (`main > header` holds the h1, the lead and the
  links); `sheet.spec.ts`; B1.9's LCP in `main > header`.
- The laptop and tablet windows: `window.spec.ts`, `tablet-window.spec.ts`.
- The phone windows: `phone-window.spec.ts`.
- `particulars.spec.ts` and `plan.spec.ts`: the views and the band's height.
- The key plan's G checks in `plates.spec.ts`: placement, two columns, the head.
- The loft and Off on the strip's scale: `motion.spec.ts`, `model-loft.spec.ts`, `model-off.spec.ts`,
  `model-teardown.spec.ts`.
- The revision block's first-window checks: `live-layer.spec.ts`, and the five-row and 78-character
  rules in `plain-words.spec.ts`. These may relax once the table leaves the first screen; that's
  Lens's call.
- The trials:
  - The dare needs the links in every first window: `trials.spec.ts`, `trials-doors.spec.ts`.
  - `lib/trials-fits.ts`'s seven quoted `@media` queries must stay true of `/`. They're mine, and I
    rewrite their words with Ua.
- **Keep:** B2.10 (0 B of script added to `/`), CLS 0, LCP stays text (most likely the h1 now),
  axe clean, reflow at 320.

## Ub, and what replaces the fold's moment

- **Ub (M):** the wake in plan, server SVG drawn from two sources:
  - the merge records `/log`'s dates figure reads;
  - the live layer's newest merge, for sprints whose record the next sprint writes (89 and 90
    today). Then the drawing never lags the revision line.
- **Ud (S): the signature moment, proposed.**
  - In Full, once a visit, the strokes ink in along the arm from the oldest to the newest in about
    1.2 s while the hull lofts. It's CSS on the SVG's strokes, 0 B on `/`.
  - Calm, Off and reduced motion get it drawn.
  - It's tied to a fact (each stroke is a sprint, in order), so it guides rather than decorates.
  - If it reads as decoration on the canvas review, it's cut too.
  - Quill's demo closes the milestone.
- **Uc is cut.** Ua's phone rule (no loft below 1024) stands without it.

## Risks I see

- **The 3D gets smaller:** at 1440 the profile goes from 810 to about 565 px wide, and the 3D hull
  that settles over it from about 695 to about 485 px. The owner
  kept 3D and motion as the hero (Studio, 2026-10-12). The name-first trade is the point of the
  milestone. The owner can switch to B, or back to production's layout, on the canvas.
- **390 × 664 has no slack:** two systems hold by 2 px. If Ua's sweep loses one, the lead stays and
  the second system goes. JPMorgan Chase is only in the lead.
- **The record shows its gaps:** a long stand-down is a run of pencil crests, dated. That's
  principle 3.

## How the canvas was made (to redo it)

My scratchpad is
`/tmp/claude-0/-home-user-theseus-portfolio/d2096d00-3211-504d-b29b-178e99678b27/scratchpad/iris91/`.
Nothing from it is in the repository.
- **`frames.cjs`** injects A (both states) and B into production's `/` and shoots each frame at 2×.
  - A moves the real h1, role row, lead, links and key plan into the new layout, and clones
    production's own lines plan paths for the band.
  - B clones Case studies' real plate into the corner, with its em set so it draws across.
- **`prod2.cjs`** shoots production's first screens, and the hull alone for the sea's stand-in.
- **`band1366.cjs`** shoots 1366's hull band for B's left column.
- **The stills:** the canvas holds the 2× stills; `design/` holds the 1× copies.
- **Not run:** axe on the artboards. Each is an image with alt text and no controls.
