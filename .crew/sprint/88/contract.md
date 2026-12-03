# Sprint 88 contract: Gb, the key plan in the first screen (Quill)

**The outcome.** A hiring executive opening `/` sees the five AI systems Ruslan leads, each named
and drawn small with his figures on it, in the drawing's right-hand corner beside the ship and
before his name. One press on a system opens its case study. The body plan and the particulars give
way to it. The particulars' figures become its callouts, quoted from his case studies word for word.
His name, role, summary and contact links stay in every first window the crew checks. The page adds
no script. Goal: "The platform Ruslan leads, drawn in the first screen" (51).

Sources: `.crew/sprint/86/plan.md` (Gb), `direction-iris.md` (A2; "The corner: my calls"),
`decisions.md` 3, the frames `.crew/sprint/86/design/a2-home-*.webp`, and Ga's
`.crew/sprint/87/contract.md`. Every number below was measured on 61fe320 (see "Measurements").

## The rules, word for word (Forge's markup, Probe's oracle)

- **One block.** One `[data-key-plan]` in `main`, after `main > header` and before
  `section[aria-labelledby="revisions"]` in DOM order. It is server HTML, with no `section`,
  `figure`, `nav` or heading in it, since facts.spec B2.1/B2.2, sheet.spec's h2 list and B2.9's
  heading levels count those.
- **Leads.** First comes one `[data-leads]` row: the term `Leads`, then the phrase
  `a team of 7 across AI research, backend and platform`. It shows only while the JPMorgan summary
  holds that phrase, by `lib/particulars.ts`'s rule (P2), and that file stays.
- **The systems.** Then one `ol` holding one `li[data-system="<slug>"]` per study in
  `content/work.ts` order. Each row holds:
  - exactly one link, `a[href="/work/<slug>"]`, whose text is the study's `title` verbatim;
  - a silhouette, an `aria-hidden` svg drawn from `plateGeometry(study)` (`lib/plate.ts`). It has one
    `[data-stage]` per stage, in order, each with the plate's `data-kind`, plus `data-valve` where
    the plate's stage has one;
  - its callouts, each `[data-callout="<i>"]`, where i is the metric's index in `study.metrics`.
    Each shows the metric's `value` and `label` verbatim.
- **The callouts** are a fixed list of (study, label) pairs, in this order. A callout shows only
  while its study holds a metric with that label. An unlisted metric stays on its plate, one press
  away.

  | Study | Value | Label | Was the particular |
  |---|---|---|---|
  | multi-agent-platform | Several thousand | Employees using it firm-wide | Reach |
  | multi-agent-platform | ~55% | Manual processing cut on the flagship workflow | Impact |
  | hybrid-rag | ~35% | Retrieval precision improvement | |
  | mcp-servers | 1-2 days vs 1 sprint | Typical feature ship time | |
  | ai-gateway | ~8 | Product teams routing through | Gateway |
  | document-ai | First-pass compliance review | Use case | |

  The list leaves out Nightly, "3 primary, 4+ models" and Human analysts. At 1440 × 900 the full
  key plan ends 19 px above the band's foot, and each further callout line costs 22 to 28 px.
- **The crew's words** ("Key plan" and Iris's other lettering) carry no digit. They claim only what
  a press does in Gb: it opens the study's page (the plate starts at y 629 to 777 there at
  1440 × 900, and below the fold at 390). Growing into the plate is Gc's.
- **Where it stands.**
  - **The corner:** from 1024 px, in the drawing band's right-hand corner, clear of the profile.
    The body plan is no longer drawn there (Iris). The band may grow where the key plan is taller
    than the drawing (decision 3).
  - **After the contact links:** below 1024 px, and from 1024 to 1279 px under 720 px tall. The
    rows can't fit in the corner there with the links in the window (measured: 1024 × 640's links
    went to y 702.5).
  - **The rows' fallback (decision 3):** in that 1024–1279, under-720 band only, the particulars
    stand beside the drawing exactly as on main. `dl[data-particulars]` stays in the HTML and is
    shown only there; print never shows it.
  - Iris owns the grammar at each width: her A2 rows fit only from about 840 px tall (see
    "Measurements").

## Checks

The suite stays at **496 tests**, so all four shards keep their sets (shard 2 has no margin). Each
G check lives in a P test it rewrites or in an existing plates.spec test, and keeps that test's
title start, which `lib/trials.ts` finds the lines by. Probe reads `--list --shard=n/4` before the
label.

- **G9 Drawn verbatim, without script.** On `/`, in GET's HTML and with scripts off, the block
  follows the rules above, and the callouts match the table. Take the block's exposed text and
  remove the titles, the callouts' values and labels, and the Leads phrase: no digit is left. Its
  `outerHTML` is at most 8,192 B. Each silhouette's stages match `/work/<slug>`'s
  `li.flow-stage[data-kind]` in number, order and kind.
- **G10 In the corner, whole.** With WebGL refused, at these windows:
  - the laptops: 1440 × 900, 1280 × 680, 1280 × 720 (the suite's default), 1280 × 800, 1366 × 625,
    1440 × 700, 1440 × 790, 1470 × 840, 1512 × 865, 1536 × 715, 1920 × 950;
  - the tablets and tall windows: 1024 × 768, 1100 × 900, 1180 × 740, 1024 × 1000.

  At each, `[data-key-plan]` is wholly inside the viewport and inside `[data-plan]`'s box. It meets
  no plank box grown by 24 px and no drawing lettering box. The three contact links stay in the
  viewport. "Body plan" is not shown.
- **G11 After the links, where the corner can't hold it.** At 320 × 568, 390 × 844, 768 × 900,
  1024 × 640 and 1056 × 630, its top is below the contact links' foot. At 390 × 664, 393 × 659,
  412 × 780, 430 × 746 and 390 × 844 (the windows that held the particulars), the Leads row and the
  first system row, with its title and both callouts, are wholly inside the viewport less 8 px. At
  1024 × 640 the dl's box equals main's within 0.5 px.
- **G12 One press to each system.** Each link answers 200 at `/work/<slug>`, whose h1 is the title.
  At 390 each link is a target of at least 24 × 24 px. Tab reaches the five links right after the
  title block's contact links and before the revision key's `/crew#keel`, so B2.3's stops become
  31. Each link shows a ring that clears the bar.
- **G13 Nothing else moves.**
  - At 1440 × 900: the h1, the contact links, the five rows, `p[data-crew-key]` and `[data-plan]`
    keep main's boxes within 0.5 px (W2).
  - At 390 × 844: everything above the block keeps main's boxes. Everything below it moves down by
    one shared Δ, within 0.5 px.
- **G14 Accessible, still, printed.**
  - axe (B2.9's strict tags) is clean in light and dark at 1440 × 900, 1024 × 768 and 390 × 844.
    Every text in the block has 4.5:1 contrast.
  - In forced colours the links and the silhouettes' lines differ from the background. Print shows
    the block whole.
  - Nothing in it animates at load or 2 s later. CLS is 0 over load plus 2 s at 1440 × 900,
    1024 × 768 and 390 × 664.
  - At 1024 × 768, 1180 × 740 and 1280 × 720, `[data-plan]`'s height is the same within 0.5 px
    with the web fonts refused (a cold load's fallback face moves no band).
  - At 320 × 568 and 1440 × 900, with 16 and 24 px default fonts, nothing scrolls sideways and none
    of the block's text boxes overlap. LCP stays the h1 (P6).
- **G15 The rows stop repeating the plate** (sprint 87's follow-up, which rides here). On `/`, no
  Case studies row's `.when` holds any of its study's metric values. It names the company, as the
  document-pipelines row already does.
- **G16 Better than today (Iris's review, not a test).** On the preview against production, at 390,
  1024 × 768, 1366 × 625 and 1440 × 900, Iris's first verdict is **better**, and every rubric gate
  passes.

## Budgets

- **Script:** 0 B on `/`. B2.10 stays unedited, and no `"use client"` is added.
- **Links:** every kept check's window keeps them, at that check's own margin. On the re-run trials
  sweep, from 1024 wide and 620 tall, no window whose links are inside on main's
  `lib/trials-sweep.json` loses them. Below 1024, every window's freeboard equals main's within
  0.5 px. Report the diff's counts in the PR.
- **Layout:** CLS 0 (G14), and the band's height doesn't depend on the font. The block's HTML is at
  most 8,192 B.

## The kept checks, read for Gb

- **Rewritten, same assertions, for Lens:**
  - `e2e/window.ts` `BLOCK` reads, per window, the block that stands in the corner there:
    `[data-key-plan]`, or `dl[data-particulars]` at 1024 × 640. This carries W1, W3, W5, W7, W13,
    W14 and W16. In W2 the dl's entry becomes the key plan's box, re-recorded on Gb's build and
    said in the PR.
  - W8: "dl whole at the first four" becomes the Leads row and first system row (G11).
  - particulars.spec: P1 keeps the dl's verbatim rows and adds G9. P3 to P7 move onto the key
    plan: P3 at 1440 × 900 holds the whole block, and at 390 × 844 the Leads and first row. P7's
    "inert" clause stays with the dl, and the key plan's links are G12's. P2 is unedited.
  - plan.spec B1.4: three views at 768, and from 1024 "Profile" and "Half-breadth plan" with no
    "Body plan". C9: the 3 × 3 grid's "interactive" read excludes `[data-key-plan]`, which stands in
    the band by design. The drawing itself still hits nothing.
  - keyboard.spec B2.3: 31 stops, with the five `/work/<slug>` after the contact links. `tabUntil`'s
    bound becomes 31, a harness change.
  - live-layer B4.24: the `/crew` and `/crew#keel` stops come right after the key plan's last link,
    not after the contact links.
  - plates.spec G4: the particulars' entry goes. At 390 × 844, the boxes below the block take G13's
    Δ.
  - The trials' published words, in `lib/` and their e2e oracle together, are Iris's:
    - the W1, W13 and P3 sentences in `lib/trials.ts` and `e2e/trials.spec.ts` say "four facts";
    - fits 2, 5 and 6 in `lib/trials-fits.ts` and `e2e/trials-fits.ts` say the four facts stand
      beside the drawing or under it.

    Each must stay true of the page.
  - T4: the sweep is stale the moment `/` moves. Re-run it (`pnpm build && node
    .crew/sprint/63/trials-sweep.mjs`) and commit `lib/trials-sweep.json`.
- **Retired:** none whole. W2's and G4's dl entries go with the dl's place, as above.
- **Kept unedited, and they constrain the build:**
  - the first window: B1.1, B4.22 (1024 × 768 resting: +23.5 px from the feed), H10, P8;
  - motion and timing: W4, W6, W9 to W12, W17;
  - the invariants: B2.9 (24 px targets, heading levels), B2.10, T41b (rings clear the bar at
    1024 × 768 and up, 16 to 28 px fonts);
  - the facts and the plates: facts.spec B2.1 and B2.2, C1 and the section-order checks,
    `one-site.spec.ts`, G1 to G3 and G5 to G7, P15 (the card still quotes the particulars until
    Gd), and C6.
- **The contract mutant:** before Forge starts, Probe runs the unedited suite on a scratch build
  with a bare stand-in:
  - five rows with links in the corner from 1024;
  - after the links below 1024 and at 1024–1279 under 720;
  - the dl shown only there;
  - the body plan hidden from 1024.

  Every red not named here goes into `decisions.md`.

## Measurements

The setup: a `next start` build of 61fe320, the suite's Playwright 1.64 headless shell, WebGL
refused, the feed down.
- **The stand-in:** five rows (title link, 88/80/64 px silhouette, the table's callouts) and Leads,
  injected in place of the dl. From 1024 it sits in the corner from the DWL lettering + 56 px to
  the title block's text edge. Below 1024 it sits where the dl stands.
- **The grammar:**
  - "A2" is Iris's rows: a head line, 7 px row padding and a 40 px top inset.
  - "compact" drops the head line and uses 4 px padding and a 16 px inset.
  - Columns flow from 260 px.

Feet are y px; spare is the window less the links' foot.

| Window | Links' foot, main → stand-in | Spare | Key plan | Band's foot, main → stand-in |
|---|---|---|---|---|
| 1440 × 900 | 866.3 → 866.3 | 33.7 | A2, 112–527.8, 1 col | 547.3 → 547.3 |
| 1380, 1400, 1420 × 900 | unchanged | 54.0, 47.2, 40.4 | A2, 1 col | unchanged |
| 1280 × 680 | 633.7 → 633.7 | 46.3 | compact, 2 cols | 352 → 352 |
| 1280 × 720 | 673.7 → 691.0 (A2: 796.2) | 29.0 | compact, 1 col | 392 → 409.3 |
| 1280 × 800 | 753.7 → 753.7 (A2: 796.2) | 46.3 | compact, 1 col | 472 → 472 |
| 1366 × 625 | 606.5 → 606.5 | 18.5 | compact, 2 cols | 321 → 321 |
| 1440 × 700 | 685.2 → 685.2 | 14.8 | compact, 2 cols | 396 → 396 |
| 1440 × 790 | 775.2 → 775.2 (A2: 833.0) | 14.8 | compact, 1 col | 486 → 486 |
| 1470 × 840 | 825.2 → 825.2 | 14.8 | compact (A2: spare 7.0) | 536 → 536 |
| 1512 × 865, 1920 × 950 | unchanged | 14.8 | A2 fits | unchanged |
| 1536 × 715 | 700.2 → 700.2 | 14.8 | compact, 2 cols | 411 → 411 |
| 1024 × 768 | 632.0 → 702.5 | 65.5 | compact, 436 wide | 312 → 382.5 (+70.5; Iris +80) |
| 1180 × 740 | 697.2 → 710.1 | 29.9 (6.4 if the feed's +23.5 applies) | compact | 369.6 → 382.5 |
| 1100 × 900 | 664.0 → 706.5 | 193.5 | compact | 340 → 382.5 |
| 1024 × 1000 | 773.7 → 857.9 | 142.1 | compact, 251 wide | 406.7 → 490.9 |
| 1024 × 640 | 632.0 → 702.5 in the corner | −62.5 | so: the fallback | 312 → 382.5 |
| 390 × 844 | 564.3, unchanged | | after the links: Leads 631.3, row 1 720.6, row 2 782.8 | |
| 390 × 664 / 393 × 659 | 475.6 / 475.7 | | row 1's foot 632.0 / 632.1 (of 656 / 651) | |
| 412 × 780 / 430 × 746 | 575.3 / 554.9 | | row 1's foot 731.7 / 711.3 (of 772 / 738) | |
| 375 × 548, 360 × 560, 320 × 568 | unchanged | | below the fold, as the dl was | |

The sweep covered 16 widths from 1024 to 1920 and 13 heights from 600 to 900, all compact. From
1024 to 1279 the corner holds the key plan with the links in from 720 tall (8 to 18 px spare at
720). From 1280 it holds it everywhere from 620 tall with up to two columns. Three columns wrap the
titles and lost the links at 1440 × 620 and 1536 × 620 to 660, so the grammar stops at two.

## Out of scope

- Gc's motion, and the plate on `/work/*` beyond the silhouette's reading of `lib/plate.ts`.
- Gd: the share card (P15 still quotes the particulars), `/read`, the demo.
- Detail A, which stays. The two gateways one screen apart is Iris's call later.
- The tilde's glyph fix and Lens's plate nits from sprint 87: they ride only if Forge touches those
  lines.
- Any edit to `content/` or an owner path.

## What I couldn't measure

- The real silhouettes' and Iris's final grammar's heights: the stand-in is a 14 px box.
- Production's cold loads.
- Real Safari, at 390 × 664 and on an iPad at 1024 × 690.
