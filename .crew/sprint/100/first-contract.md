# Ea's contract: the ship takes the band (Quill, sprint 100)

**The outcome.** A visitor on `/` sees the Theseus fill the band under Ruslan's name, platform and
calls, with each of its 22 planks lettered with the sprint that laid it, in Full as in Off. A
caption and key at the band's left say whose ship it is and what a plank is. On phones, a line
above the contact links says it. The wake leaves `/`. Nothing above the band moves on a laptop, and
no contact link leaves a first window.

The build follows Iris's frames in `design/e-*.webp` and "What Ea's contract must hold me to" in
`direction-iris.md`. The plan is `plan.md`. Values marked **(canvas)** come from Iris's sketch and
are reconciled against `direction-iris.md` before Probe pins them.

**Hooks the build keeps, so the helpers stay unedited:**
- `main > header` keeps the h1, the headline, the bio's parts and the contact links
  (`e2e/first-screen.ts`).
- The crew line is one `p[data-crew-line]` inside `main > header`, after `[data-notes]` (or after the
  bio where no notes show) and before the contact row.
- The band stays `[data-plan]`, and every plank stays `path[data-plank]` with `data-sprint`. The
  caption and key are one `[data-ship-key]` inside the band's container, outside `[data-plan]`.
- No `[data-wake]` is rendered anywhere.

## The checks (as a visitor notices them)

The PR carries screenshots at 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664 and 320 × 568, in Full
and in Off.

- **E1. Every plank a sprint, in every mode.**
  - **The 2D:** on the default server and on the live, open and resting fixtures, each shown
    drawing seats 22 planks. Each plank is lettered with the sprint the oracle's `seatPlanks`
    puts there (from the merged retros, `ORDER`), and the pencil's is in pencil in live and open
    (B4.15's oracle).
  - **Fit:** every number lies inside its plank, or is led out with a leader where the plank is too
    short, as the 2D leads short planks today. No number meets another.
  - **In Full at rest** at 1440 × 900 and 390 × 664 (WebGL allowed, init-script control): every
    number is shown, riding its own plank by the chunk's riders. Each one's anchor is the 3D's own
    place for its seat, as the pencil's is checked today. A seat the records can't name shows no
    number.
- **E2. It says what it is.**
  - **From 1024:** `[data-ship-key]`'s caption is wholly in the first window at 1440 × 900,
    1366 × 625 and 1024 × 768. It reads Iris's words (canvas), naming "his AI crew", the newest
    merged sprint by the foot's number, and that every plank is a sprint.
  - **Below 1024:** `p[data-crew-line]` reads "Rebuilt in public by his AI crew: N sprints merged.",
    with N the foot's `crewCount`. Iris may reword it within 55 characters, so it stays one line
    at 320. It's wholly in the first window at every pinned window below 1024, and hidden from 1024.
  - **`/read`:** the same line, with the same N, after its `[data-notes]`, with scripts on and off
    and in print.
- **E3. The key is the record.**
  - **Its rows:** from 1024, one row per Monday-to-Sunday week (UTC) holding a plank on the hull,
    newest first. Each row has its sprint range and count, then "none merged" for an empty week
    between two such weeks, then the pencil's row in live and open only.
  - **The oracle** is the week rule moved out of `e2e/wake.ts`.
  - **The counts** sum to the planks on the hull, less the pencil, less an undated newest plank,
    which is lettered on the hull but counted only once dated (`plan.md`, "The truth").
  - **Fixtures:** the same holds on the live, open and resting fixtures, and at 1440 × 900 on a
    told fixture one hour past a Monday 00:00 UTC (STATE.md's clock lesson).
- **E4. The wake leaves.**
  - No `[data-wake]` on `/` at any window or in any state.
  - "Wake" and "19°28′" are lettered nowhere on `/`.
  - The half-breadth plan isn't drawn on `/` (it stays on `/read`).
  - `lib/wake.ts` and `components/wake.tsx` are gone, with knip clean.
  - `/`'s HTML response is at least 20,000 B smaller raw than main's on the default server.
- **E5. Nothing he had moves.**
  - **Laptops:** at 1440 × 900 and 1366 × 625 every box above `[data-plan]`'s top (the h1, the role,
    the lead, every note and every key-plan row) is within 0.5 px of main's.
  - **The links:** at every pinned window the contact links are wholly inside the window (B1.1 and
    U3, unedited). From 1024 they're within 1 px of main's. Below 1024 they sit lower by the line's
    height, 18 px measured (`plan.md`, "Budgets"), within 2 px.
- **E6. At hero scale (canvas).** Production's profile is 542 px wide at 1440 × 900, 418 at
  1366 × 625 and 177 at 390 × 664. With WebGL refused, the shown profile's drawn width is at least
  800, 600 and 300 px there, and `[data-plan]` is at least Iris's floor tall (W3, W9, W16).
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
  - **Forced colours:** the numbers draw as CanvasText.
  - **Off, no WebGL, scripts off and print** show the lettered 2D and the key.
  - **Reduced motion** loses nothing, and nothing scrolls sideways at 320.
- **E9. Iris's read (the stop rule).**
  - She reads the build "better" than production at 390 × 664, 1024 × 768 and 1440 × 900, and "not
    worse" at 1366 × 625.
  - The Off still at 1440 scores at least 8.75.
  - Otherwise the band reverts to main's, with the wake, and the milestone stops.

## Budgets

- 0 B of script on `/` outside the chunk.
- The chunk at most 250,000 B gzip -9.
- At most 2,048 B gzip of new markup.
- No box above the band moves at 1440 × 900 or 1366 × 625.
- Below 1024 the links move by 18 px, and every link stays in every pinned window.
- CLS 0, and the LCP element is the same as main's.

## Before anyone edits `e2e/`

Probe runs the unedited suite against a bare version on a scratch build in his own worktree:
- the wake removed;
- the profile alone at Iris's scale;
- every plank lettered in the 2D;
- an unstyled caption and key;
- the crew line.

He lists every red in `decisions.md`. The lists below grow with each one, and Lens accepts each with
its reason.

The suite has 516 tests in 77 files, 129 a shard. E1 to E8 fold into the tests whose wake clauses
retire (W9, W10, W11, B2.3 and B3.16), or into new tests only once `--list --shard=n/4` shows the
edges, and shard 2's time is read before the label.

**Retired** (clauses, each because the wake or the half-breadth plan leaves `/`):
- U9 in W10;
- U10 and U11 in B3.16;
- U12 in B2.3;
- U13 in W9;
- U15 in W11;
- the wake's inking parts of W5, W6 and B1.8;
- "Half-breadth plan" in B1.4's sheet views.

**Rewritten** (same assertions, a new target):
- **J4 and K7:** the wake's weeks and dates become the key's weeks and counts.
- **W3, W9 and W16:** the drawing's floor, on the profile alone.
- **T3, T4 and the named soundings:** the sweep is retaken, since the links move 18 px below 1024.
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

## The windows to sweep

- **Laptops and wide windows:** 1920 × 1080, 1536 × 715, 1440 × 790, 1440 × 700, 1366 × 595,
  1280 × 800, 1280 × 720 (the suite's default), 1280 × 680 and 1180 × 740.
- **1024 wide:** 1024 × 768 and 1024 × 640.
- **Tablets:** 792 × 575 and 768 × 1024.
- **Phones:** 430 × 746, 412 × 780, 390 × 844, 375 × 548, 360 × 640 and 360 × 560.

The crew line's cost is measured at 8 of these (`plan.md`). Every other value is read in the suite's
headless shell before Probe pins it.

## Out of scope

- **For Eb:** the wash and the key's swatches, and the rig.
- **For Ec:** the moment and the press on a plank.
- **Not in this milestone:**
  - the title block's words, the notes, the key plan, the foot and `content/`;
  - the wake on any other page;
  - any owner path.
