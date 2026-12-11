# Fa's contract: the ship in the phone's first window, and the dated sentence (Atlas, sprint 106)

**The outcome.** A visitor who opens `/` on a phone sees the Theseus in the first window, full bleed
under Ruslan's lead and notes, with the contact links still in view below it, and reads under the
ship what the crew did to it: "Since 30 Nov his crew has replaced 19 of the 22." On a desktop the
key's caption says the same in its second sentence. Nothing moves that didn't move before: the
moment is still Ec's.

The milestone is "Rebuilt since you looked" (`ROADMAP.md`). The direction is Iris's canvas
(https://claude.ai/artifact/BqrwiwAP9vFdbmSVHCYR21; `.crew/sprint/105/direction-iris.md`, calls 1,
2 and 5 and the answers to Quill's questions 3 to 6), the plan is Quill's
(`.crew/sprint/105/plan.md`, "Fa"), and the decisions are `.crew/sprint/105/decisions.md` 3 and 5.

## The rule (the page and Probe's oracle, word for word)

- **The rows.** The key's rows are `shipKey`'s (`lib/ship-key.ts`), with one amendment
  (`.crew/sprint/105/decisions.md` 5): **a merged sprint with no merge time counts in the newest
  row**, in its `aboard` (if aboard) and its `merged`, instead of in no row. The newest row exists
  even when only an undated sprint would fill it ("Since <the Monday of the newest dated merge>").
- **The base** is the Monday that starts the oldest row that is neither the folded "Before …" row
  nor a "none merged" row. **The count** is the sum of `aboard` over the rows from the newest to
  the base's row: the planks aboard merged on or after the base, the undated newest included. So
  the sentence and the key agree by construction.
- **The total** is the hull's seat count, 22 (decision 3; it was the caption's aboard). When the count
  equals the total, the words say "all <total>" instead of "<count> of the <total>".
- **The date** is the base in the key's own words: "30 Nov", no year (`dateWords`).

## The words

- **From 1024, in the key's caption,** the second paragraph becomes two sentences, the first muted
  as today, the second in ink:
  "His AI crew rebuilds it a plank a sprint, each numbered for its sprint. Since 30 Nov it has
  replaced 19 of the 22." (or "… it has replaced all 22."). "Of N laid" leaves the caption; the
  foot still says it. The title line and the rows are unchanged.
- **Below 1024, and on `/read`,** the crew line keeps its sentence and gains a second line under
  it: "Since 30 Nov his crew has replaced 19 of the 22." (or "… his crew has replaced all 22."). Each
  line is at most 51 characters and one line at 320 × 568 in the suite's shell.

## The phone (below 768)

- **The order on screen** (Iris's call 1): name, role, lead, the notes Ja's fit shows, the ship's
  band full bleed, the two-line caption, the contact links, then Read as page and the motion row.
- **The order in the DOM and the accessibility tree is unchanged**: the move is visual (grid areas,
  `display: contents` where Chromium keeps the semantics), the band stays hidden from assistive
  tech, `/` gains no Tab stop, and `e2e/first-screen.ts` is unedited, so the h1, headline, lead and
  links stay descendants of `main > header`.
- **The geometry** is Iris's call 1: station 0 at x 20, station 10 at the window's width less 28,
  `--narrow-w` = (width − 48) × 1.25 with its left margin 20 − `--narrow-w` × 0.051282, the strip's
  DWL label hidden below 768, `--narrow-lift` 0. Forge may adjust any number to fit CI's shell, and
  records the change in `decisions.md`.
- **The notes:** all five above the ship at 390 × 664 and 390 × 844; none at 375 × 548, 360 × 560
  (as today) and 320 × 568, where the flagship note gives way. Other windows follow Ja's fit.
- From 768 to 1023 the band stays where it is today; only the crew line gains its second line.

## The checks (as a visitor notices them)

- **F1. The ship is in the phone's first window.** At 390 × 664, 390 × 844, 375 × 548, 360 × 560,
  360 × 640 and 320 × 568, on the default server, in Full (the canvas alone, Ed's method: pixels
  at alpha 0.5 or more) and with WebGL refused (the 2D drawing's planks), the ship's painted box is
  wholly inside the first window, and spans at least 80% of the window's width.
- **F2. The links stay.** At those windows, and every window W8 pins, the h1, headline, lead and
  the three contact links stay wholly inside the first window less 8 px (W8 as written), and the
  band's box ends above the caption, which ends above the first contact link.
- **F3. The notes, where the canvas puts them.** At 390 × 664 and 390 × 844 all five notes are
  wholly above the band's top; at 320 × 568, 375 × 548 and 360 × 560 none shows.
- **F4. The phone caption.** Below 1024 and on `/read` (scripts on and off, print), the crew line
  reads as above with the oracle's date and count, each line one line at 320 × 568 and at most 51
  characters, 13 px, at 4.5:1 or better.
- **F5. The desktop caption.** At 1440 × 900, 1366 × 625 and 1024 × 768 the caption reads as above
  with the oracle's date and count, the second sentence in ink, the caption keeping its line count,
  the key's foot above the band's foot, and no box above the band moving (CLS 0).
- **F6. The oracle holds over fixtures.** On fixtures whose base gives a count of 1, 18, 22 and 30
  (and one with an undated newest merge), the sentence's date and count equal the oracle's, and the
  rows' `aboard` from the newest to the base's row sum to the count; at 22 and 30 it reads "all".
- **F7. Same order, same tree.** The a11y snapshots, Tab orders (W10's U14) and B2.3's bound hold;
  `first-screen.ts` is unedited.
- **F8. It costs nothing new.** B2.10: 0 B of script on `/` outside the 3D chunk. `/`'s HTML within
  E23's +256 B gzip. CLS 0, the LCP element still text, axe clean at every window F1 names, and
  B3.6's draws and the chunk's cap unedited. Ec's moment (E18 to E23) holds as written.
- **F9. Iris's read.** On the running build at 390 × 664, 320 × 568, 1440 × 900 and dark: it reads
  as her canvas, better than production on the phone.

## Kept checks this moves (Probe confirms on a contract mutant before the build)

From the plan: `phone-window.spec.ts` (E1, W8 to W12), `home-notes.spec.ts` (J1, J3, J5 to J8),
`window.spec.ts` (W2 to W7, Wa, E5's boxes), `sheet.spec.ts` (B1.1, B2.3, E3's caption; the oracle
in `e2e/ship.ts`), `model-landing.spec.ts` (B3.7's 390 × 844, the landing's boxes), `plan.spec.ts`
(C9, E4's bytes), `read.spec.ts`, and `trials.spec.ts` and `trials-chart.spec.ts` with
`lib/trials.ts` and `lib/trials-fits.ts` (the quoted `@media` queries, T3 and T4, the fit words).
Their assertions are kept and rewritten for the new boxes. **Retired** are only clauses that pin the
band under the contact links on phones, each named in the PR with its reason for Lens.

## Stop rules

After Fa, if any pinned phone window loses a contact link, the LCP element stops being text, CLS
rises above 0 or a byte of script is added to `/`, the band goes back under the links and the sprint
ships the sentence alone.

## Out of scope

The replay (Fb), the 2D beats (Fc), `theseus:seen` (Fd), the pencil rim and its swatch, any new
motion, and sprint 101 and 102's left-open geometry.
