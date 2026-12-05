# Ja's contract: his calls in the first window (Quill, sprint 95)

**Outcome.** A visitor on `/` reads Ruslan's name, role and lead, then five of his own decisions,
one per system, each a link to its reason. They stand in the first window at every pinned window
where they fit, and the flagship's note stands alone where they don't. His contact links stay where
they are. The build follows Iris's frames (`design/j-*.webp`) and "What Ja's contract must hold me
to" in `direction-iris.md`. The plan is `plan.md`.

**The five notes:** one per system, in the key plan's order, each the study's lead verbatim:

| `data-note` | Lead (`content/work.ts`) | Short name |
|---|---|---|
| `multi-agent-platform` | Human checkpoint on irreversible writes, never on reads. | Orchestration |
| `hybrid-rag` | The eval harness is the artifact. | Retrieval |
| `mcp-servers` | Servers are libraries, not services. | MCP servers |
| `ai-gateway` | Route on use case, not team preference. | Gateway |
| `document-ai` | The human reviews the report, not the doc. | Documents |

**Hooks the build keeps, so the helpers stay unedited:**
- `main > header` keeps the h1, the headline, the bio's parts and the contact links
  (`e2e/first-screen.ts`).
- The notes under the lead are one `[data-notes]` inside `main > header`.
- The notes in the rows sit inside each `li[data-system]`.
- Each note is an `a[data-note="<slug>"]`.

## The checks (as a visitor notices them)

Probe's specs show each check at the windows it names. The PR carries screenshots at 1440 × 900,
1366 × 625, 1024 × 768, 390 × 664 and 320 × 568.

- **J1. His calls, verbatim.**
  - With scripts on and off, at 1440 × 900, 1366 × 625, 390 × 664 and 320 × 568, the shown notes
    are the table's, in its order: five, five, five and one (the flagship's).
  - Each note's text equals its lead in `content/work.ts`, read by the oracle from that file.
  - Each href is `/work/<slug>#decisions`. That page answers 200, and its `#decisions` holds the
    lead.
  - The label reads "Notes" under the lead and on phones, and "Note" in a row. The short names
    carry no digits.
- **J2. A call that leaves its source leaves the page.**
  - The rule is checked on fixtures, as P2 is. With a lead changed, its note renders nothing and
    the other four keep their order.
  - With no leads, there's no label and no `[data-notes]`.
- **J3. In the first window, where they fit.** At every window in `first-screen.ts`'s `PINNED`, and
  at 1280 × 720 (the suite's default), the shown notes are wholly inside the viewport.
  - **Five** notes everywhere except the flagship's note alone at 320 × 568, 375 × 548, 360 × 560,
    792 × 575 and 1024 × 640. That is `plan.md`'s calls 1 and 2.
  - The table holds where it's measured. The sweep below confirms the rest, and any change goes in
    `decisions.md` before Probe pins it.
- **J4. Nothing he had moves out.**
  - **The links:** at every pinned window the contact links are wholly inside (B1.1 and U3,
    unedited). From 1280 wide their bottom is within 1 px of main's.
  - **1440 × 900:** `[data-plan]`'s top moves at most 8 px (Iris: 512 to 517), and the wake shows
    the same weeks, by their dates, as main.
  - **1366 × 625 and 1366 × 595:** the band loses at most 30 px (measured: 25 and 29), with the
    same weeks shown, and all five systems are wholly in view.
- **J5. Read in order.**
  - **By position:** under the lead and on phones, each note's top is below the lead's bottom and
    above the first contact link's top. In the rows, each note is inside its system's
    `li[data-system]`, under its figures.
  - **By Tab:** the order follows the placement. Under the lead and on phones the notes come before
    Case studies. In the rows each note comes right after its system's link.
  - **One rendered placement:** at every window exactly one placement is rendered. The others are
    `display: none`, so no note is reached twice.
- **J6. Set as drawing notes.**
  - **The label:** 13 px, weight 600, in `--muted`.
  - **The notes:** each at least 13 px, in `--foreground`, underlined 1 px at a 3 px offset. The
    short names are in `--muted`.
  - **Targets:** each note link meets WCAG 2.5.8, with a 24 px pitch or a 24 px target.
  - **On phones:** `text-wrap: balance`.
  - **Nothing added in style:** no border or fill on the notes, no copper, and no font family that
    `/` doesn't already use.
- **J7. Still, fast, light.**
  - **CLS 0** over load plus 2 s (B1.8's read) on cold contexts at 1440 × 900, 1366 × 625,
    390 × 664 and 320 × 568.
  - **The LCP element is unchanged:** B1.9 and P6 hold unedited.
  - **Script:** `/`'s script bytes are unchanged, and B2.10 holds unedited.
  - **Markup:** each lead appears at most 4 times in `/`'s HTML response, and the `[data-notes]` and
    row-note markup together come to at most 2,048 B.
- **J8. For every reader.**
  - axe with the strict tags is clean at 1440 × 900, 1366 × 625, 390 × 664 and 320 × 568, light and
    dark, and every note and label has 4.5:1 contrast.
  - In forced colours each note draws as a link.
  - Nothing scrolls sideways at 320.
  - Print and scripts off show the same notes.
- **J9. Iris's read (the stop rule).** She reads the build better than production at 390 × 664,
  1024 × 768 and 1440 × 900. At 1366 × 625 it must be not worse, with the trade named in the PR
  (`decisions.md` 3). Otherwise the first screen reverts to main's.

## Budgets

- `/` adds 0 B of script.
- The notes' markup is at most 2,048 B (J7).
- The band loses at most 8 px at 1440 × 900 and 30 px at 1366.
- The contact links stay in every pinned window.
- CLS is 0, and the LCP element is the same as on main.

## Before anyone edits `e2e/`

Probe runs the unedited suite against a bare version: the five notes in the placements above, at
13 px, real links, unstyled. He runs it on a scratch build in his own worktree and lists every red
in `decisions.md`. The rewrite list below grows with each one, and Lens accepts each with its
reason.

**Kept checks Ja rewrites (same assertions, a new target):**
- **B2.3** (`keyboard.spec.ts`, at 1280 × 720, which is the rows placement): 32 stops become 37,
  with each note after its system. `tabUntil`'s bound goes from 32 to 37, with its comment.
- **G12** (in P7, `particulars.spec.ts`): the row's links narrow to the system title links, with
  the notes left out by `[data-note]`. Its Tab walk from the last contact link to the five allows
  the notes between them where they sit in the rows.
- **T4 and the named soundings** (`lib/trials-sweep.json`, `lib/trials.ts`): the sweep is retaken,
  as in Ua, and each sounding's value moves with the same assertion.

**Kept unedited, and must hold:** B1.1 and U3 (`first-screen.ts`'s `PINNED`), B4.22, B1.9 and P6,
B2.10, W11 and W17's CLS, the wake's phone checks at 390 × 664 (the strip ends 7 px above the fold,
by Iris's measure), and facts.spec's B2.1 and B2.2.

**Retired:** none.

## The windows to sweep (the canvas drew 1440 × 900, 1366 × 625, 390 × 664 and 320 × 568)

- **Laptops and wide windows:** 1920 × 1080, 1920 × 950, 1536 × 715, 1512 × 865, 1470 × 840,
  1440 × 790, 1440 × 700, 1366 × 595, 1280 × 800, 1280 × 720, 1280 × 680, 1180 × 740.
- **1024 wide:** 1024 × 768 and 1024 × 640.
- **Tablets:** 792 × 575 and 768 × 1024.
- **Phones:** 430 × 746, 412 × 780, 393 × 659, 390 × 844, 375 × 548, 360 × 640 and 360 × 560.

My unstyled injections at an 18 px pitch give the starting values for 13 of them
(`plan.md`, calls 1 and 2). Every value is re-read with Iris's 24 px pitch in the suite's headless
shell, and 1024 × 768 is framed for her before J9.

## Out of scope

- **For Jb:** the foot's count and lead lines, `/read`, the wake and U15's weight.
- **For Jc:** the press's move.
- **Not touched in this milestone:** the 3D chunk and the model, and `content/`, which is quoted,
  never edited.
