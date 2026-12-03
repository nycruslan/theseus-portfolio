## Sprint 87 (M): Ga, each of Ruslan's five AI systems drawn

**Goal** (the milestone "the platform, drawn", `ROADMAP.md`; the crew's, not the owner's): each of
Ruslan's five AI systems drawn, with its figures on it. On each case study, "The system" becomes a
plate in the drawing's ink, and the same plate stands in each of `/`'s Case studies rows. It adds
no script, and `/`'s first screen is untouched.

**Size:** M. **Contract:** `.crew/sprint/87/contract.md` (G1 to G8): Quill's Ga contract from
sprint 86, with G3's height budgets that Iris moved before the build.

### What changed

- `lib/plate.ts` is the one flow-to-geometry function: stage letters, Iris's hatch rule, each
  figure's `data-to` by the contract's three rules, tiers and notes. Gb's key plan and Gc reuse it.
- `components/plate.tsx` draws the plate: server-rendered SVG lines, aria-hidden, with HTML
  lettering. It replaces `components/flow.tsx` under "The system" on `/work/<slug>`
  (`app/work/[slug]/page.tsx`) and stands after the blurb in each `/` Case studies row
  (`components/facts.tsx`).
- `app/globals.css`: "The plates" replaces the `.flow*` rules. A container query turns the plate
  vertical by its own width (under 63rem on /work, 49rem on `/`). CSS anchor positioning places the
  marks between stages; browsers without it get whole-column extents.
- Every word is from `content/work.ts`, verbatim. `content/` is unchanged.

### Results

| Check | Result |
|---|---|
| G1 drawn, scripts off | pass (all five /work pages and `/`'s rows) |
| G2 extents span their stages | pass (across at 1440, down at 390) |
| G3 `/`'s rows within budget | 1440: 2,072.5 px, +1,040 of +1,150; 390: 2,915.3 px, +1,661 of +1,750; plates 2,773–3,775 B, each under 4,096 |
| G4 nothing above Case studies moves | pass |
| G5 every font | pass (nine window and font contexts) |
| G6 axe, forced colours, print, still | pass |
| G7 budgets | pass: LCP is text (372 ms at 1440, 260 ms at 390, 4x CPU), CLS 0, `/work/hybrid-rag` script = the 404's |
| G8 better than the boxes | better at 390, 1024 and 1440; Iris's ship, 8.1 against the boxes' 5.2 (`decisions.md` 1) |

Forge's runs: plates, one-site and facts specs on the final build, 35 passed; the kept checks on
the previous build, 118 passed. `pnpm verify` passes on the integrated head. CI runs the whole
suite.

### The kept checks, rewritten (for Lens)

- `e2e/facts.spec.ts` B2.2: "figures in main" now leaves out `section[aria-labelledby="case-studies"]`
  as well as `[data-plan]`. The assertions and numbers are the same. The contract mutant turned only
  this count red (expected 1, received 6), and nothing else.
- `e2e/one-site.spec.ts` per-study facts (line 48): each metric's value is read inside the
  header's `dl.doc-results`, with the same `toBeVisible`. Iris's call 4 gives the plate's value its
  own element, so the unnarrowed read matched twice.
- Retired: none.

### Decisions

- **G8 (Iris): ship, 8.1.** Better than production at every window, and every hard gate
  passes, so the stop rule doesn't fire. She judged a local build of the same commit, since the
  proxy refused the preview (`decisions.md` 1).
- **Iris moved G3's budgets before the build,** from +600 and +900 to +1,150 and +1,750. Today's
  boxes alone cost +634 and +1,735 in those rows (`calls-iris.md`).
- **Iris's calls and four early looks** are in `calls-iris.md`:
  - the hatch rule, made exact, which changes no row of the dimensions table;
  - the caption "Drawn from the case study's own words. Not to scale.";
  - the riser's ladder for parallel parts;
  - figure text never rotated;
  - each stage's box shrinks to its parts.
- **Iris's choices are keyed by the owner's words in `lib/plate.ts`:** the hatched systems, the
  Details and the notes. A renamed part falls back to outlined, extent or title-block note; nothing
  breaks.
- **Iris's G8 fix** (55dfe66): below 17rem of plate width, each bracket starts at its stage, not
  at its text.
- **Lens's round 1** (`decisions.md` 2, 0f7d1ad):
  - The checkpoint now carries `data-valve`, so in the riser the valve sits on the path, clear of
    the rejoin and the notes.
  - The wider side stays only for the no-anchor fallback. Across, it wrapped the checkpoint to three
    lines.
  - Rule 1 now matches whole words.
  - Forge's run: 62 of 62 across the plates, one-site, facts, keyboard and sheet specs.

### Not verified

- Real Safari and Firefox, and the no-anchor fallback in a browser without anchor positioning.

### Follow-ups

- Gb: each row's `.when` repeats the first figure the plate now shows. Iris would show the company
  there.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvZTNvrAYtkSS8bc2Bf
