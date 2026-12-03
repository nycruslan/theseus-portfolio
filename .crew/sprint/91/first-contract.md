# Ua's contract: name first (Quill, sprint 91)

**Outcome.** A visitor on `/` reads Ruslan's name first, then his role and lead, with his five
systems beside them, before any drawing. The crew's record is one line at the foot, and his
contact links are in the first window at every window the checks pin, 320 × 568 included. The
page is built to Iris's frames (`design/a-*-plan.webp`) and her rules in `direction-iris.md`
("What Ua's contract must hold me to"), in 2D, with today's 3D loft registered on the strip. The
plan is `plan.md`.

**Hooks the build keeps, so the helpers stay unedited:**
- `main > header` holds the h1, the headline, the bio's first two parts and the three contact
  links, and doesn't contain `[data-plan]` (`e2e/first-screen.ts`).
- `[data-key-plan]` keeps its rows and words.
- `section[aria-labelledby="revisions"]` keeps its table, five rows, key, Log link and door.
- The foot's record is one new `[data-foot-record]`.

## The checks (as a visitor notices them)

Each check is shown by Probe's spec at the windows it names, plus screenshots at 1440 × 900,
1366 × 625, 390 × 664 and 320 × 568 in the PR.

- **U1. The name comes first.**
  - From 1024 wide, the h1 is the first text under the bar, at the sheet's top left, at
    `min(150px, 10.4vw, 16.7vh)`; below 1024 it is 60 px. Iris measured it at y 98 at 1440 × 900
    and y 86 at 1366 × 625.
  - At every pinned window, its top is above `[data-key-plan]`'s and `[data-plan]`'s.
  - It's the largest text on the page.
  - It rewrites B1.1's title and keeps its assertions.
- **U2. His platform is beside his name.**
  - From 1024 wide, `[data-key-plan]` stands right of the h1's column, wholly in the first window,
    with all five rows.
  - Below 1024 it comes after the strip, and W8's Leads row and first system row hold unedited.
- **U3. The contact links are in every pinned first window.** Every window in `grep -rhoE` of
  `e2e/`, `window.ts` and `lib/trials.ts`'s PINS, from 1920 × 1080 to 375 × 548.
  - The windows W1, W8, W13, W14, B4.22 and H10 pin hold unedited.
  - At 320 × 568, Email, LinkedIn and GitHub share one row, wholly inside. W8's "reported" there
    becomes asserted.
  - `lib/trials.ts` retires the gap (`GAP`, W8's gap sentence and the published words that call
    320 × 568 the crew's gap).
- **U4. The crew's record is one line at the foot.** `[data-foot-record]` holds:
  - "N sprints merged by AI agents Ruslan directs.", where N is the Log's count, the
    `MERGED.length` H10 reads;
  - one link to `/log`;
  - the lead revision line: the pencil row while live or open (copper only while live), the rest
    line while resting, the newest merged row when the feed is down. Each shows its number, goal,
    Drawn, Checked and Tested names and Approved.

  It's server-rendered, the same with scripts off, and wholly in the first window at 1440 × 900,
  1366 × 625, 1280 × 680 and 1024 × 768 on the default server and the live, open and resting
  fixtures.
- **U5. The table opens the second screen, whole.** The revision block's words, rows, key, Log
  link and door are unchanged. It comes right after the sheet from 1024 and after the key plan
  below 1024. B1.5, B4.15 to B4.21, P8's placement and H9 hold unedited.
- **U6. The drawing is a strip the hull still lands on.**
  - From 1024 wide, `[data-plan]` is a band at least 180 px tall between the sky and the foot,
    with the profile over the half-breadth and no body plan. plan.spec's WIDE_VIEWS holds.
  - On Full the loft registers on it. W4, W16, B3.1 and B3.2 hold unedited.
  - With WebGL refused it draws whole. W3, W9 and W16 hold.
- **U7. Nothing is lost.**
  - Every word is verbatim (B1.2 and B1.7). The LCP is text, the h1 at 1440 × 900 (B1.9 and P6).
  - CLS is 0 (B1.8, W6, W11 and W17).
  - axe is clean, it reflows at 320, and forced colours and print hold (B4.24, W7 and C9).
- **U8. It beats production.** Iris's first verdict at 390, 1024, 1366 × 625 and 1440, in
  `review-iris.md`. Worse at any of them reverts the first screen (the stop rule).

## Budgets

- **Script:** 0 B added to `/` (B2.10, read with WebGL refused).
- **The first window:** the contact links in every pinned window (U3).
- **Paint and shift:** LCP within 2,500 ms at 4x CPU, and CLS 0.
- **Tests:** the count holds at 496 (124 per shard). U1 to U7 live in the tests below, with no
  new test.

## Kept checks Ua rewrites (same assertions, a new target; Lens accepts)

These were found by grep in `e2e/` on 3 Dec. In each, the five revision rows and the key leave the
first screen by design (`decisions.md` 1).
- **B1.1** (`sheet.spec.ts:134`): its five rows at 1440 → `[data-foot-record]`; it carries U1.
- **B4.22** (`live-layer.spec.ts:1343`): its five rows → the foot; the pencil row and the rest line
  wholly inside → the foot's lead line in that state; it carries U4.
- **P3** (`particulars.spec.ts:779`): "at 1440 its five rows" → the foot; it carries U2.
- **P8's screen** (`plain-words.spec.ts:472`): the key in the first window → the foot's count
  line. P8's placement and paint are kept.
- **W1** (`window.spec.ts:289`): "the revisions' caption" → the foot's count line.
- **W14** (`tablet-window.spec.ts:322`): the first-window clause on `p[data-crew-key]` → the foot.
  Its render clause stays on the key.
- **H10** (`home-door.spec.ts:874`): "All N revisions in the Log" → the foot's Log link. The door's
  first-screen half is **retired**, since it leaves with the table.
- **W2** (`window.spec.ts:360`) and **G4/G6/G7's G13** (`plates.spec.ts:1333`): main's recorded
  boxes are re-read from Ua's build, at the same 0.5 px and shared-Δ tolerances.
- **W8** (`phone-window.spec.ts:228`): 320 × 568 goes from reported to asserted; it carries U3.
- **The trials:**
  - T4's sweep is retaken by `node .crew/sprint/63/trials-sweep.mjs`, run, not edited;
  - `lib/trials-fits.ts`'s quoted queries and `lib/trials.ts`'s sentences stay true of `/`
    (Iris's words);
  - chart-labels' `GAP_TEXT` (−6.2) is retired with the gap.

Probe runs the unedited suite on a bare mutant of the change before the build and names every red
in this list (STATE.md, "Contracts"). Any red found that isn't listed here comes back to me before
it's edited.

## Out of scope

- The wake (Ub) and the inking (Uc).
- Phones going still: today's loft is kept (`plan.md` call 1).
- The sea, the fold and any shader.
- The card, `/read`, `/crew`, `/log`, and every section below the sheet.
- `content/`, and any owner path, `.crew/sprint/63/trials-sweep.mjs` included.
