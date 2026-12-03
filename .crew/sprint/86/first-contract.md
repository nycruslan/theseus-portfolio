# Ga's contract: the plates (Quill, sprint 86)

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
- **The dimensions.** Every metric of the study, in content order, as one `[data-dimension]`
  element inside the plate's figure and outside `ol.flow`. Its text holds the metric's value and
  label verbatim. A dimension's `data-to` is a part's text when the metric's label contains that
  part's text word for word, ignoring case (first match in stage order). Otherwise it is `system`.
  Today that gives one attachment, ai-gateway's "Product teams routing through" → "Product teams",
  and every other dimension is `system`.
- **No lines between systems**, and no part, stage or metric that isn't in the study.
- **The crew's words.** The figcaption and any lettering are Iris's words, and carry no digit.
  Plates are lettered or named, never numbered.
- **Text is HTML.** Every word is HTML text in the page's type steps. The drawing (SVG, borders)
  draws lines only, is `aria-hidden`, and uses the colour tokens.
- **Hooks.** On `/work/<slug>` there is one `figure[data-plate]` in `section[aria-labelledby="system"]`,
  with one `figcaption`. On `/` each Case studies `li` holds one `figure[data-plate]`, after its
  `.entry-desc`. In neither place does a plate hold a link, a button or a `[tabindex]`.

## Iris's calls, on the canvas, before the build

1. **The plate's drawing:** line weights, leader and dimension lines, the title's lettering, and
   how `system` dimensions read as measuring the whole system.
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
  is set by the rule. The figure's exposed text, minus the parts, the values, the labels and the
  study's title, has no digit. Nothing exposed sits inside `[aria-hidden]`, and no svg or img is
  exposed. The plate holds no link, button or `[tabindex]`.
- **G2 A figure sits where it measures.** At 1440 × 900 and 390 × 844, a dimension with a part in
  `data-to` has its text box within 32 px of that part's box. At 1440 × 900, a `system` dimension's
  box spans at least 80% of `ol.flow`'s width.
- **G3 `/`'s rows carry the plates, within budget.** Each Case studies row holds the plate G1
  describes for its study, after the blurb. Each plate's `outerHTML` is at most 4,096 B, Detail
  A's budget. The section's height is the measured stand-in's reference:
  - 1032 px today at 1440 × 900; it grows by at most 600 px;
  - 1279 px today at 390 × 844; it grows by at most 900 px.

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
