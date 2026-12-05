## Sprint 96: his calls in the first window (Ja)

**Goal** (from the roadmap, milestone "How he decides", Ja): a visitor on `/` reads Ruslan's name, role and lead, then five of his own decisions, one per system, his words verbatim from `content/work.ts`, each a link to its reason in the case study. His contact links stay where they are.

**Size:** M. Contract: `.crew/sprint/95/first-contract.md` (J1 to J9). Plan: `.crew/sprint/95/plan.md`. The build's and Probe's decisions: `.crew/sprint/96/decisions.md`. The sweep: `.crew/sprint/96/sweep.md`. Iris's read: `.crew/sprint/96/review-iris.md`.

### What changed
- **The notes** (`lib/notes.ts`, `components/notes.tsx`, `components/key-plan.tsx`, `components/title-block.tsx`, `app/globals.css` "His calls"). `notes(studies)` returns the five, in the key plan's order, each only while its study's Key decisions still hold that exact lead (J2). They're placed in one of three ways, all in CSS, with exactly one placement rendered at any window:
  - **under the lead** from 1024 wide, where the key plan stands in one column (1440 × 900, 1024 × 768);
  - **as a "Note" line in each key-plan row** where it stands in two (1366 × 625, 1280 × 720, wide windows);
  - **above the contact links** on phones and tablets.
- Each note is `a[data-note]` to `/work/<slug>#decisions`. All five answer 200, and each one's `#decisions` holds the lead. `/` adds **0 B of script**. The notes' markup is 1,534 B (budget 2,048), and each lead appears 4 times in the HTML.
- **The drawing outranks a note.** Where a note would push the drawing past one of its kept floors, it gives way:
  - the band's 240 px (W16, Iris's ruling);
  - the wake's six weeks (J4);
  - the "Half-breadth plan" lettering on phones and tablets (W9, Atlas's call).
  So the J3 table moved from the contract's (`decisions.md` 5, 10):
  - **1180 × 740:** the flagship's note alone (the contract had five);
  - **1024 × 640, 375 × 548, 360 × 560, 792 × 575:** none (the contract had the flagship's);
  - **360 × 640** (unpinned): the flagship's alone.
  Every other pinned window shows five, and 320 × 568 shows the flagship's.
- **To keep the kept checks unedited,** where the rows stand: the row note sets on a 16.25 px line, and the compact rows' heads are 3 px, not 4 (`decisions.md` 6, 9).
- **The trials sweep is retaken** (`lib/trials-sweep.json`), and two named soundings move up to the new floor: 1544 × 510 → 1544 × 522 and 1900 × 509 → 1900 × 521. The old two answer 308 (`decisions.md` 11).

### The trade, named (J9 asks for it at 1366 × 625)
In return for his calls beside each system, the rows get denser: the heads take 3 px, the note sits on a 16.25 px line, and the flagship's note wraps to two lines. The band loses nothing there (311.3 px, the same weeks from 26 Oct), and the links don't move. Iris reads it the same as production, 8.9.

Elsewhere:
- **1280 × 680,** which has no budget: the band gives 19.9 px, and the wake draws from 26 Oct instead of 13 Oct.
- **On phones:** the key plan's Leads row and the flagship system's first row move below the fold at 390 × 664, 393 × 659, 412 × 780 and 430 × 746, and his notes take their place. At 390 × 844, the Leads row stays in view.

### Checks
- **New:** `e2e/home-notes.spec.ts` with its oracle `e2e/notes.ts`, J1 to J8. All eight are red on main (no notes), and on the build all eight pass.
- **Rewritten (Probe, same assertions on a new target; reasons in `decisions.md`, "Probe's bare run"):**
  - **Tab order:** B2.3 and keyboard :396 and :460, through `tabUntil`: 32 stops become 37, with each row note right after its system's link.
  - **The rows' links:** G9, G12 and P5 leave the notes out by `[data-note]`, and G12's Tab walk lets a row's note sit between the links. One-site, B2.7's print facts and G4 leave the notes out, and G4's 390 × 844 links are re-read.
  - **P3, G11 and W8 on phones:** the first-window place the platform's first row held is now held by his notes, inside the same 8 px (Iris's trade, at Atlas's call). This changes what they check, so Lens should weigh it.
  - **Re-read on this build:** W2 and W5's plan box at 1440 × 900 (517.1 against 511.5, within J4's 8 px), W11's sky and band record, and T3's phone readings.
  - **T4 and the soundings:** the sweep is retaken and NAMED re-picked. RETIRED_NAMED keeps the old two, and T16 to T21 and T38/T39 name 1544 × 522.
- **Kept unedited, and they hold:** W16, W9, B1.1 and U3, B1.9 and P6, B2.10, sheet.spec's wake dates.
- **Retired:** none.

### Results
| Check | Result |
|---|---|
| Probe's bare run (contract mutant on 691a563) | 496 tests, 28 red, each listed with its fate in `decisions.md` |
| Full suite, f870ad9 with Probe's `e2e/` (Probe, 3 workers) | 503 of 504. T11's drag (trials hydration under load) failed once and passed alone. |
| Forge's targeted specs on the final CSS | W9 passes. T38a/b, T39a/b, T7 and T9 pass with the new NAMED. |
| `pnpm verify` on the integrated head (9956534, Atlas) | Pass |
| Iris, J9 (the stop rule) | **Ship.** 1440 × 900 8.9 v 8.7, 1024 × 768 8.75 v 8.4, 390 × 664 8.3 v 8.2: better. 1366 × 625 8.9 v 8.9: not worse. axe clean at five windows, light and dark. |
| Budgets | Script +0 B. Markup 1,534 B. Band −5.6 px at 1440 × 900, 0 at 1366 × 625. CLS 0. The LCP element is unchanged. Links don't move from 1024 up. |

Screenshots stay outside git. Forge's frames are at `.crew/screenshots/96/` in his worktree: `ja-1440x900`, `ja-1366x625`, `ja-1366x595`, `ja-1024x768`, `ja-1180x740`, `ja-1024x640`, `ja-390x664`, `ja-320x568`, plus dark at 1440, 1366 and 390. Iris's side-by-sides with production are in the session's scratchpad.

**Not verified:** real phones and GPUs, Firefox and Safari, the Vercel preview (this session can't reach it), and the thresholds at a larger default font (they're in rem but weren't swept).

### Lens, fix round 1
- **Important, fixed:** P3's sentence on /trials promised the first system on a phone's first screen, which the notes made false at 390 × 844. It now reads "…his name, role, summary and contact links fit the first screen with every one of his systems on a laptop and his own decisions on a phone, none as large as his name." The wording is Atlas's call. It's in `lib/trials.ts` (Forge) and T5's pinned copy (Probe).
- **Nit, taken:** the rules that hide notes below 1024 are now `screen` only, so paper keeps all five (Forge).
- **Nit, taken:** FIRST_ROWS' and phoneWindow's comments now say his notes hold that place on phones (Probe).
- `pnpm verify` passes on 769d73b.

### Lens, fix round 2
- **Important, fixed:** a press on a note paired the key plan's silhouette with the case study's plate, so on windows at least 768 tall the drawing flew off the top toward `#decisions`. A note press is now a cut, as a Case studies row is: hovering or focusing a `[data-note]` clears the silhouettes' names (Forge, `app/globals.css`).
- **New check G17b** (`e2e/plates.spec.ts`, Probe): it presses every shown note at 1440 × 900 and 1920 × 1080 and checks for no plate group, while the flagship title's press still moves. It was red 10 of 10 on 6ad7f40 and passes with the fix.
- **Nit, taken:** ANSWERS' comment gives the retaken sweep's freeboards.
- `pnpm verify` passes on a8e864e.

### Lens, ship
Lens says ship on 56af960, with three nits. The trade line above now names the Leads row. Two nits ride with Jb: the short names should stay in the accessibility tree on phones (sr-only rather than `display: none`), and `KeyPlan`'s doc comment should mention the row note's link.

### Left open
- Iris's cheap change: give the row note's label the Leads label's width (40 → 45 px). It rides with Jb, re-reading 1366 × 595's 1.7 px margin.
- 1280 × 680's two lost weeks: Jb could try the flagship's note alone in the rows from 1280 to 1365 wide under 720 tall.
- Five notes at 320 × 568 would end the links 3 px above the fold, so it stays the flagship's alone.

The owner's pick on this milestone stays in #175. Nothing new is asked here.
