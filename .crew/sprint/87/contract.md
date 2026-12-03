# Sprint 87 contract: Ga, the plates

Sprint 86's `first-contract.md`, taken as written (Quill). Lens's G2 rewrite is already in it (`.crew/sprint/86/decisions.md` 4).


**The outcome.** Each of Ruslan's five systems becomes a plate: a drawing in the lines plan's ink,
made from its own case study's stages, with its figures dimensioned on it. On `/work/<slug>`, the
plate replaces the boxes under "The system". On `/`, the same plate stands in each Case studies row
after the blurb, so a visitor scrolling past Work sees the systems before reading their prose.
Everything on the plates is the owner's words from `content/work.ts`. Nothing above Case studies on
`/` moves. The change adds no script and no link. Goal: "Each of Ruslan's five AI systems drawn,
with its figures on it" (62).

## The rules, word for word (Forge's component, Probe's oracle)

- **The stages.** `study.flow` in order. The plate keeps today's hooks: `ol.flow`, then one
  `li.flow-stage` per stage, then one `.flow-part` per part. Each part's text is the source's,
  verbatim, as an element of its own.
- **The dimensions.** Every metric of the study, in content order, is one `[data-dimension="<i>"]`
  (i = its index in `metrics`) inside the plate's figure and outside `ol.flow`, with the metric's
  value and label verbatim in its text. Stages are lettered A, B, C… in flow order, as on Iris's
  grid. Each figure is drawn the way `direction-iris.md`'s figure rule says: as an extent over
  the stages it describes, or, for a share of one quantity, on the plate's Detail. Its `data-to`
  names which of three kinds it is, decided in this order:
  1. **`stages:X-X`, the named part.** The metric's label contains a part's text word for word,
     ignoring case. The first match in stage order wins, and the extent covers that part's stage.
  2. **`detail`, drawn apart.** The figure is drawn on the plate's `[data-detail]`, not on the
     elevation.
  3. **`stages:X-Y`, the platform's own stages.** Every other figure covers the run of stages
     that are neither hatched (every part an outside system) nor outlined (an input or output),
     by Iris's hatch rule.

  The drawn line of each extent is an SVG element `[data-extent="<i>"]`, which is aria-hidden.
  Today's table is Probe's oracle and Forge's data, briefed word for word:

  | Study | Figure | `data-to` |
  |---|---|---|
  | multi-agent-platform | ~55% | `detail` (the flagship workflow's cut, drawn to proportion) |
  | multi-agent-platform | Several thousand | `stages:B-D` |
  | hybrid-rag | ~35% | `stages:B-C` |
  | hybrid-rag | Nightly | `stages:B-C` |
  | mcp-servers | 1-2 days vs 1 sprint | `detail` (two dimension lines, not to scale) |
  | ai-gateway | ~8 | `stages:A-A` (rule 1: "Product teams") |
  | ai-gateway | 3 primary, 4+ models | `stages:B-C` |
  | document-ai | First-pass compliance review | `stages:B-D` |
  | document-ai | Human analysts | `stages:B-D` |

  Iris settles the hatch calls, and so the rule 3 runs and any move between `detail` and an
  extent, on Ga's PR. When she does, the table changes here and in the oracle in the same commit.
- **No lines between systems**, and no part, stage or metric that isn't in the study.
- **The crew's words.** The figcaption and any lettering are Iris's words, and carry no digit.
  Plates are lettered or named, never numbered.
- **Text is HTML.** Every word is HTML text in the page's type steps. The drawing (SVG, borders)
  draws lines only, is `aria-hidden`, and uses the colour tokens.
- **Hooks.** On `/work/<slug>` there is one `figure[data-plate]` in `section[aria-labelledby="system"]`,
  with one `figcaption`. On `/` each Case studies `li` holds one `figure[data-plate]`, after its
  `.entry-desc`. In neither place does a plate hold a link, a button or a `[tabindex]`.

## Iris's calls, on the canvas, before the build

1. **The plate's drawing,** settled in `direction-iris.md` (A1): the line weights, the hatch rule,
   the extents, the Detail and the title block. Her hatch calls set the dimensions table above.
2. **The compact plate on `/`** and on a phone, within G3's budget.
3. **The figcaption's words.**
4. **The number set apart.** Whether a dimension's value gets its own element. If it does,
   `one-site.spec.ts:48`'s `page.getByText(metric.value, { exact: true })` would match twice. That
   check is then narrowed to the header's `dl.doc-results`, with the same `expect`, and named for
   Lens.

She may move G3's height budgets on the canvas before the build, with her reason, but not after.

## Checks

At most 2 new tests, in `e2e/plates.spec.ts`. It sorts after `log-record-labels.spec.ts`, so
494 → 496 splits 124 per shard and keeps shards 1 and 2's sets. Probe reads
`--list --shard=n/4` before the label.

- **G1 Every case study is drawn, scripts off.** On each `/work/<slug>`, in the HTML response and
  with scripts off: the plate follows the rules above. Every part is in its stage, in order, with
  its text verbatim. Every metric is one `[data-dimension]` with its value and label, and `data-to`
  is the table's. Take the figure's exposed text and remove:
  - the parts, the values and the labels;
  - the study's title;
  - the Key decisions' leads;
  - the study's stack entries;
  - `COMPANY`.

  What's left has no digit. Nothing exposed sits inside `[aria-hidden]`, and no svg or img is
  exposed. The plate holds no link, button or `[tabindex]`.
- **G2 Each figure spans what it measures.** Read on `/work/<slug>` at 1440 × 900 (the elevation
  runs across) and 390 × 844 (it runs down; the extent is a bracket at the right edge). The axis is
  the one along which the stages' boxes advance. A stage's box is its `li.flow-stage`'s box.
  - **`stages:X-Y`.** The `[data-extent="<i>"]` element exists and runs from within 16 px of stage
    X's start to within 16 px of stage Y's end along that axis. Its dimension's text box is within
    32 px of it.
  - **`detail`.** The dimension sits inside `[data-detail]`, whose box doesn't overlap `ol.flow`'s.

  A boxes-only build fails G2, since it draws no extents and no detail. So does a figure set in a
  row above the drawing, the way the header's results are.
- **G3 `/`'s rows carry the plates, within budget.** Each Case studies row holds the plate G1
  describes for its study, after the blurb. Each plate's `outerHTML` is at most 4,096 B, Detail
  A's budget. The section's height is the measured stand-in's reference:
  - 1032 px today at 1440 × 900; it grows by at most 1,150 px;
  - 1279 px today at 390 × 844; it grows by at most 1,750 px.

  (Iris moved both budgets before the build, from 600 and 900, with her measurements in
  `calls-iris.md`: the boxes alone already cost +634 and +1,735 in those rows.)

  Deltas are reported against main. The first 26 Tab stops are B2.3's, unedited.
- **G4 Nothing above Case studies moves.** At 1440 × 900 and 390 × 844, with WebGL refused, the
  boxes match main's within 0.5 px for: the h1; `main > header`'s links; `[data-particulars]`;
  the Revisions section; the Work section; and Case studies' h2.
- **G5 It holds at every font.** Checked on the five `/work/*` pages and `/`'s Case studies, one
  context per window and font:
  - windows 320 × 568, 390 × 664, 1024 × 768 and 1440 × 900 at 16 and 24 px default fonts;
  - 320 × 568 also at 28.

  There, nothing scrolls sideways. Every plate text box sits inside the window, cut by no ancestor
  that hides overflow. No two of a plate's text boxes overlap.
- **G6 Accessible, still, printed.**
  - axe finds nothing (B2.9's strict tags) on `/` and all five `/work/*`, light and dark.
  - In forced colours each part keeps its border and the drawn lines differ from the page's
    background.
  - In print every plate shows on `/` and `/work/ai-gateway`.
  - Nothing in a plate animates at load or 2 s later.
  - The token source guard is kept.
- **G7 Budgets.**
  - `/`'s script bytes with WebGL refused: B2.10, unedited.
  - `/work/hybrid-rag`'s script bytes are at most main's.
  - On `/work/ai-gateway` at 4x CPU, the LCP is text outside the plate, within 2,500 ms.
  - CLS is 0 over load plus 2 s at 390 × 664 and 1440 × 900.
- **G8 Better than the boxes (Iris's review, not a test).** On the preview, at 390, 1024 and
  1440, on `/work/ai-gateway` and `/#case-studies`, Iris's first verdict against production is
  **better**, and every rubric gate passes. The stop rule is read here: a plate that isn't clearly
  better than boxes ends the milestone after Ga.

## The kept checks, read for Ga

- **Kept unedited, and they constrain the build:**
  - `one-site.spec.ts` "the sheet links every case study" (line 16), and the per-study facts with
    scripts off (lines 39–58), which read the parts in `.flow`. The plate's dimensions sit outside
    `ol.flow`, so their labels don't double-match a part (for example "Product teams"). Line 48 is
    narrowed only on Iris's call 4.
  - `facts.spec.ts` B2.1: one list per section outside figures. The plate's `ol` sits inside its
    `figure`.
  - `keyboard.spec.ts` B2.3: 26 stops, so the plate adds none.
  - `sheet.spec.ts` B2.3: the bar stays above the hovered Case studies.
  - The section-order checks: C1, `sheet.spec.ts:1343` and `plan.spec.ts:354`.
  - `headings.spec.ts` T28: the `/work/*` pages at 320 and 390 with 20 and 24 px fonts.
  - `invariants.spec.ts` B2.9: tokens, axe, targets and headings on `/work/hybrid-rag`, plus the
    colour-literal guard.
  - `bar-landing.spec.ts` T41a: `/#case-studies` lands, so the section's top doesn't move.
  - `read.spec.ts`: `/read` doesn't change.
  - B2.10's script bytes.
- **Rewritten with the same assertions, for Lens:** `facts.spec.ts` B2.2 reads "figures in main"
  (line 427) as `main figure` outside `[data-plan]`. With five plates that becomes 6, and lines 551
  and 557 go red. The read narrows to exclude `section[aria-labelledby="case-studies"]`, and both
  assertions keep their numbers (0 when a phrase is missing, 1 otherwise). G3 counts the plates.
- **Retired:** none.
- **The contract mutant:** before the build, Probe runs the unedited suite on a scratch build that
  wraps each study's current `.flow` in a `figure` in each row. Every red outside B2.2's count goes
  into the decisions before Forge starts (`.crew/STATE.md`, "Contracts").

## Out of scope

- `/`'s first screen.
- The key plan (Gb), and any link from a plate (Gb and Gc).
- Motion (Gc).
- `/read`, the share cards and the Read as page view (Gd).
- Detail A, which stays as it is (plan call 6).
- The rows' `.when` figure, and the case studies' other sections.
- Any edit to `content/`.

## What I couldn't measure

- Every figure here was read in this cloud's agent-browser Chromium against production, not the
  suite's headless shell.
- The heights are today's boxes standing in for a plate Iris hasn't drawn yet.
- Real Safari is unread.
