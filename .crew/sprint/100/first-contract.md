# Ea's contract: the ship takes the band (Quill, sprint 100)

**The outcome.** A visitor on `/` sees the Theseus fill the band under Ruslan's name, platform and
calls, with each of its 22 planks lettered with the sprint that laid it, in Full as in Off. A
caption, a key and the keel's lettering at the band's left say whose ship it is and what a plank is.
On phones, a line above the contact links says it. The wake leaves `/`. Nothing above the band moves
on a laptop, and no contact link leaves a first window.

The build follows Iris's direction (`direction-iris.md`, "My calls" and "What the contracts must hold
me to"), her canvas (https://claude.ai/artifact/79QbB9iY9ejMg5XHZFysKM) and its frames in `design/`.
The plan is `plan.md`.

**Hooks the build keeps, so the helpers stay unedited:**
- `main > header` keeps the h1, the headline, the bio's parts and the contact links
  (`e2e/first-screen.ts`).
- The crew line is one `p[data-crew-line]` inside `main > header`, after `[data-notes]` (or after the
  bio where no notes show) and before the contact row.
- The band stays `[data-plan]`, and every plank stays `path[data-plank]` with `data-sprint`.
- The caption, key and keel's words are one `[data-ship-key]` in the band's container, outside
  `[data-plan]`. Each key row is a `[data-week]` carrying `data-from`, `data-aboard` and `data-merged`.
- No `[data-wake]` is rendered anywhere.

## The checks (as a visitor notices them)

The PR carries screenshots at 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664 and 320 × 568, in Full
and in Off.

- **E1. Every plank a sprint, in every mode.**
  - **The 2D:** on the default server and on the live, open and resting fixtures, each shown
    drawing seats 22 planks. Each plank is lettered with the sprint the oracle's `seatPlanks` puts
    there (from the merged retros and `ORDER`). The pencil keeps its "100" and copper tip in live
    (B4.15's oracle).
  - **Iris's lettering rule:**
    - 13 px ink inside the plank where the number's box fits with 3 px of air on every side.
    - Otherwise led out on a leader: below the hull if the plank meets the underside, or else left
      of the plank's own stern end.
    - No number meets another or a station figure.
    - No leader crosses the hull's outline at its stern; at 1024 × 768 this includes 90's and 89's.
  - **In Full at rest** at 1440 × 900, 1366 × 625 and 390 × 664 (WebGL allowed, under init-script
    control):
    - every number is shown, riding its plank through the chunk's riders;
    - each anchor is the 3D's own place for its seat, read as the pencil's is today;
    - a seat the records can't name shows no number.
- **E2. It says what it is.**
  - **The caption, from 1024:** `[data-ship-key]` is wholly in the first window at 1440 × 900,
    1366 × 625 and 1024 × 768, and its column starts at x 41. It reads:
    - "The Theseus is this site." at 13 px, weight 600;
    - then, at 13 px in `--muted`, "His AI crew rebuilds it a plank a sprint. Each plank is numbered
      for its sprint; of N laid, the newest K are aboard."

    N is the foot's `crewCount`, and K is the planks seated by merged sprints, by the oracle on
    every fixture. Neither is literal in the source.

    K is 22 when no pencil is drawn, but 21 while the pencil holds a seat in live and open. Iris's
    live frame read "the newest 22", which counts the unlaid pencil among the laid, so the words
    follow the records instead.
  - **The keel, from 1024:** "Keel: his rules" at 13 px, weight 600, on an L leader from the hull's
    lowest point. It's plain text, not a link.
  - **Below 1024:** `p[data-crew-line]` reads "Rebuilt in public by his AI crew, a plank a sprint."
    It's 13 px in `--muted` on an 18 px line, 6 px under the notes, one line, and wholly in the
    first window at every pinned window below 1024. It's hidden from 1024. The strip carries no
    caption.
  - **`/read`:** the same line after its `[data-notes]`, with scripts on and off and in print.
- **E3. The key is the record.**
  - **Placement:** from 1024, after the caption, a head "Aboard, by the week laid:".
  - **The rows,** newest first:
    - One row per Monday-to-Sunday week (UTC) holding a plank aboard. The newest reads "Since <d
      Mon>", the others "<d> to <d Mon>". Each says "A of M": the week's planks aboard, of its
      merges.
    - "<d> to <d Mon> · none merged" for an empty week between two such weeks.
    - "Drawing now · <n>" in copper with the pencil hatch, in live only.
  - **On today's records** with the live fixture as Iris drew it: "Since 30 Nov · 14 of 14",
    "23 to 29 Nov · none merged", "16 to 22 Nov · 7 of 17" and "Drawing now · 100".
  - **The weeks are counted back from the newest merge's week, never from the clock:** the rows are
    identical on fixtures told 1 day and 8 days past the newest merge. The oracle is the week rule
    moved out of `e2e/wake.ts`.
  - **The truth:** the rows' A values sum to the planks aboard, less the pencil, less an undated
    newest plank, which is lettered on the hull but counted only once dated.
  - **No swatches** until Eb.
- **E4. The wake leaves, and the drawing simplifies.**
  - No `[data-wake]` on `/` at any window or in any state, and "19°28′" is lettered nowhere.
  - The half-breadth plan's outline, its waterlines, the "Profile" and "Half-breadth plan" captions
    and the minor station figures aren't drawn on `/`. DWL and stations 0, 5 and 10 are. `/read`'s
    drawing is unchanged.
  - `lib/wake.ts` and `components/wake.tsx` are gone, with knip clean.
  - `/`'s HTML response is at least 20,000 B smaller raw than main's on the default server.
- **E5. Nothing he had moves.**
  - **At 1440 × 900 and 1366 × 625:** every box above `[data-plan]`'s top (the h1, the role, the
    lead, every note and every key-plan row), and `[data-plan]`'s own box, are within 0.5 px of
    main's.
  - **At every pinned window** the contact links are wholly inside (B1.1 and U3, unedited).
  - **From 1024** they're within 1 px of main's.
  - **Below 1024** they're 24 px lower, within 2 px: 484 at 390 × 664, 390 × 844 and 393 × 659; 465
    at 412 × 780; 358 at 375 × 548 and 360 × 560; 411 at 360 × 640; 474 at 320 × 568.
- **E6. At hero scale.** WebGL refused, the shown drawing's scale is
  `min((H − 66.5) / 196, (right − 53 − 269) / 891)` px a unit, within 0.005:
  - 1.237 at 1440 × 900;
  - 0.935 at 1366 × 625;
  - 0.770 at 1024 × 768;
  - below 768, `--narrow-w` 380 px.

  In Full at rest, the hull's painted box, read by Probe's plank-ID pass, is at least 820 × 200 at
  1440 × 900, 610 × 150 at 1366 × 625, 530 × 125 at 1024 × 768 and 290 × 68 at 390 × 664. Iris
  measured 835 × 208, 620 × 157, 542 × 129 and 297 × 71. `[data-plan]` stays at least Iris's floor
  tall (W3, W9, W16).
- **E7. Still, fast, light.**
  - **CLS 0** over load plus 2 s (B1.8's read) on cold contexts at 1440 × 900, 1366 × 625, 390 × 664
    and 320 × 568, with the model loading.
  - **The LCP element is unchanged:** B1.9 and P6 hold unedited.
  - **Script:** B2.10 holds unedited, and the 3D chunk stays at most 250,000 B gzip -9 (B3.6).
  - **Markup:** `[data-ship-key]`, the lettering's added markup and both crew lines come to at most
    2,048 B gzip as served, the RSC copy included, with at most 8,192 B raw.
- **E8. For every reader.**
  - **axe** with the strict tags is clean at 1440 × 900, 1366 × 625, 390 × 664 and 320 × 568, light
    and dark.
  - **The numbers over the canvas** in Full reach 4.5:1, measured from pixels, light and dark.
  - **Forced colours:** the numbers and the key draw as CanvasText.
  - **Off, no WebGL, scripts off and print** show the lettered 2D, the caption and the key.
  - **Reduced motion** loses nothing, and nothing scrolls sideways at 320.
- **E9. Iris's read (the stop rule).**
  - She reads the build "better" than production at 390 × 664, 1024 × 768 and 1440 × 900, and "not
    worse" at 1366 × 625.
  - The Off still at 1440 scores at least 8.75.
  - She reads whether fading the 2D profile's lines above the sheer once the loft settles removes
    the second outline. Whatever she rules goes in `decisions.md`.
  - Otherwise the band reverts to main's, with the wake, and the milestone stops.

## Budgets

- 0 B of script on `/` outside the chunk.
- The chunk at most 250,000 B gzip -9.
- At most 2,048 B gzip of new markup.
- No box above the band, and not the band itself, moves at 1440 × 900 or 1366 × 625.
- Below 1024 the links move 24 px, and every link stays in every pinned window.
- CLS 0, and the LCP element is the same as main's.

## Before anyone edits `e2e/`

Probe runs the unedited suite against a bare version on a scratch build in his own worktree:
- the wake removed;
- the profile alone at Iris's scale;
- every plank lettered in the 2D;
- an unstyled caption, key and keel;
- the crew line.

He lists every red in `decisions.md`. The lists below grow with each one, and Lens accepts each with
its reason.

The suite has 516 tests in 77 files, 129 a shard. E1 to E8 fold into the tests whose wake clauses
retire (W9, W10, W11, B2.3 and B3.16), or into new tests only once `--list --shard=n/4` shows the
edges. Shard 2's time is read before the label.

**Retired** (clauses, each because the wake or the half-breadth plan leaves `/`):
- U9 in W10;
- U10 and U11 in B3.16;
- U12 in B2.3;
- U13 in W9;
- U15 in W11;
- the wake's inking parts of W5, W6 and B1.8;
- "Profile" and "Half-breadth plan" in B1.4's sheet views.

**Rewritten** (same assertions, a new target):
- **J4 and K7:** the wake's weeks and dates become the key's weeks and counts.
- **W3, W9 and W16:** the drawing's floor, on the profile alone.
- **T3, T4 and the named soundings:** the sweep is retaken, since the links move 24 px below 1024.
- **Whatever Probe's run names among** B3.1, B3.2, B3.5, B3.8, B3.14, B3.15, B4.15, B4.20 and H8.

**Kept unedited, and must hold:**
- B1.1 and U3 (`first-screen.ts`'s `PINNED`);
- B4.22;
- B1.9 and P6;
- B2.10;
- B2.1 and B2.2;
- J1 to J3 and J5 to J8;
- the K foot checks;
- W11's and W17's CLS;
- keyboard B2.3 within `tabUntil`'s 37 (no new stop).

## The windows to sweep (the canvas drew 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664 and 320 × 568)

- **Laptops and wide windows:** 1920 × 1080, 1536 × 715, 1440 × 790, 1440 × 700, 1366 × 595,
  1280 × 800, 1280 × 720 (the suite's default), 1280 × 680 and 1180 × 740.
- **1024 wide:** 1024 × 640, where the caption and key must still end above the foot's rule. At
  1024 × 768 they end 8 px above it.
- **Tablets:** 792 × 575 and 768 × 1024.
- **Phones:** 430 × 746, 412 × 780, 393 × 659, 390 × 844, 375 × 548, 360 × 640 and 360 × 560.

Every value is read in the suite's headless shell before Probe pins it.

## Out of scope

- **For Eb:** the wash, the key's swatches, the lighting at 0.25 of today's share, and the dark
  scheme's gate.
- **For Ec:** the moment and the press on a plank.
- **Not in this milestone:**
  - the title block's words, the notes, the key plan, the foot and `content/`;
  - the wake on any other page;
  - any owner path.
