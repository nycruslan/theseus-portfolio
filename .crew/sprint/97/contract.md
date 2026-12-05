# Jb's contract: the record on the same terms (Quill, sprint 97)

**Outcome.** A hiring executive reading the foot of `/` learns, in plain words, who governed the
crew's work: "95 sprints merged by AI agents Ruslan directs: 81 on the checks alone, 14 on his own
call." The counts match `/crew` to the digit, because both come from one function. The line under
it says who signed the newest sprint and how it merged, not "Gate" or "·". On a phone, the wake
names whose merges it draws, and `/read` carries his five calls. The plan is
`.crew/sprint/95/plan.md` (Jb, and "The count, traced"). The checks are K1 onward.

**Measured for this contract** (production `/` at 82a70ef, with the words injected, in the suite's
own browser, Playwright 1.64's headless shell, WebGL refused; scratch scripts only, nothing in the
repo):
- **Retros:** 95 (16 has none). `ownersCall` holds for 14: sprints 1, 2, 7, 9, 10, 12, 15, 22, 23,
  25, 28, 30, 31 and 36. That makes 81 / 14, the same rule `/crew`'s keel line uses today.
- **The foot's column from 1024:** 600 px, or 614 at 1440 × 900. It narrows where the key plan takes
  the corner at 1024 to about 1145 wide: 554 at 1100 × 768 and **478 at 1024 × 768**.
- **The count line with "All in the Log":** 570 px today, 578 at 100 sprints, 587 at 999/985. It
  is one line at every pinned window from 1024 except 1024 × 768. There it wraps, the band falls
  from 241.3 to 215.6 (under W16's 240), and the links rise 12.9 px.

## The calls I made

1. **The count line, word for word:** "N sprints merged by AI agents Ruslan directs: G on the checks
   alone, O on his own call." These are the keel's terms. `/crew` keeps its own sentence unchanged
   ("N sprints merged: G on the checks alone, O on Ruslan's own call.", K12).
   - G and O come from one exported function (`approvals(entries)` → `{ merged, checks, owner }`,
     beside `crewCount` in `lib/crew-key.ts`, Forge's naming). `Approvals` in `components/keel.tsx`
     and `FootRecord` both call it. `ownersCall` is counted in that function alone.
   - **The fold.** From 1024, wherever the foot's column can't hold the whole line (1024 × 768,
     and the trials' 1100 × 900 and 1024 × 1000), "G on the checks alone, " folds out of sight.
     The line then reads "…Ruslan directs: O on his own call.", measured at 436 px, or 451 at
     995/140, in 478. The folded words stay in the accessibility tree and in print. This
     keeps W16's floor at the cost of one clause at one pinned window. No fold below 1024: there
     the line wraps where the room is, below the phone's first window.
   - **Stop rule (roadmap):** if the two counts can't come from one function shared with `/crew`,
     the count line stays as it is, and Jb ships the rest.
2. **The lead line in plain words.** Every state keeps today's grid from 1024, where only the goal
   takes the ellipsis:
   - **Down** (newest merged): "Newest, 96: Five of his own decisions, in his words, on the first
     screen. By Forge, Lens and Probe; merged on the checks alone." Owner's: "…; merged on his own
     call."
   - **Open:** "In progress, 31: The crew's page, /crew, from the Studio's feed. By Forge, Lens and
     Probe so far; waiting for his call." "Waiting for his call" stands only where the feed's cell
     says "Waiting for owner".
   - **Live:** the open words with no waiting clause, then today's copper "drawing now"
     (`[data-drawing]`).
   - **Resting:** unchanged. `RestSentence` is `/crew`'s status word for word ("Crew resting.
     Sprint 96 merged 5 Dec, 03:39 UTC.").
   - **The names** are the table's cells in its order: Drawn, then Lens, then Probe, dropping "—".
     They're joined "A", "A and B", "A, B and C", each name in its own `translate="no"`. With none,
     the clause starts "Merged …" or "Waiting …". With no goal (the feed sends none), the head is
     "In progress, 97." alone.
   - **Why "By …" and not Iris's "Drawn by Pixel, checked by Lens, tested by Probe":** her roles
     clause is 427 px. Even without a goal, it doesn't fit 1024 × 768's 478 px column. "By" fits
     every state there with at least 50 px left for the goal: down 390 px fixed, worst 428 (two
     drawers and a three-digit sprint), live at most 401, open at most 428. At 600 px the goal
     keeps 172 to 210 px.
   - **The goal's short form is the retro's goal, verbatim.** The crew writes no second goal.
     From 1024 it takes the ellipsis, as today, and its HTML stays whole. Below 1024 it wraps
     whole.
3. **The phone wake's caption:** "His AI crew's merges, / a stroke each." I chose it over Iris's
   "His AI crew's merges: / a crest a week.", which can read as one merge a week (the record runs
   about 12). The full version's caption is unchanged; the count line sits beside it from 1024.
   - Injected at U13's four windows: the caption is at least 6.0 px from a control (its first line,
     as today's first line is at 360 × 560 and 375 × 548) and 12.9 px from a mark.
   - Iris may swap in other words that pass U13's 4 px, if they don't imply a rate.
4. **U15 is weighed as it's served:** gzip at Node's default level, at most 8,192 B. A raw
   ceiling of 49,152 B stays as a backstop on the DOM.
   - **Today** (production's served HTML): `[data-wake]` is 24,784 B raw, 4,040 B gzip, 2,831 B
     brotli.
   - **The fold's own bound:** about 407 strokes, about 44 KB raw (`.crew/sprint/93/decisions.md`,
     Fix round 2).
   - **Why I didn't drop the RSC copy:** it isn't cheap. The flight payload carries every
     server-rendered element: `data-at` appears 392 times in the page against 194 in the HTML copy.
     The HTML copy costs about 2,040 B of the page's 26,716 B brotli. Reported, not budgeted.
5. **`/read` carries the five notes:** the label "Notes", then each note with its short name, as
   under `/`'s lead, between the bio and `#contact`. All five, always, from `lib/notes.ts`'s
   `notes()`, so a lead that leaves `content/work.ts` leaves `/read` too.
6. **The tall-phone wake (390 × 844, 412 × 780) is out.** It needs new geometry and rewrites U13's
   negative windows and W9. It isn't cheap.
7. **Ride-alongs:**
   - **Lens's two nits from 96 come in:** the short names stay in the accessibility tree on phones
     (visually hidden, not `display: none`), and KeyPlan's doc comment on the row note's link is
     fixed.
   - **Iris's row-label width rides only if** `[data-plan]`'s height is unchanged at every pinned
     window (W11's HEIGHTS band column; 1366 × 595 holds 223.4 against the switch at 221.7), and
     J6's 2.5.8 spacing still holds. Otherwise it stays a follow-up.
   - **1280 × 680's two lost weeks stay out:** they move J3's table.

## The checks (as a visitor notices them)

The PR carries screenshots of `/`'s foot at 1440 × 900, 1366 × 595 and 1024 × 768 (down and live),
of the phone wake at 390 × 664 and 360 × 560, and of `/read` at 390 and 1440.

- **K1. One record, one count.** On the default server and the live, open and resting fixtures,
  `[data-foot-count]`'s text is call 1's sentence, with N the Log's count. G and O equal `/crew`'s
  `[data-keel-record]` and `/log`'s Gate and Owner cells (e2e/retros.ts's rule: today 95, 81, 14).
  K12 and R3 hold unedited. Lens confirms by reading that both components call the one export.
- **K2. One line, or the fold.** At every pinned window from 1024 the count line is one line and
  `[data-foot-record]`'s height is W11's recorded value. At 1024 × 768 the shown text (innerText)
  reads "N sprints merged by AI agents Ruslan directs: O on his own call. All in the Log". Its
  accessible text and print text hold the whole sentence.
- **K3. The lead line in plain words.** In each state on the default server and the three fixtures,
  the lead reads call 2's words, with the oracle building them from the table's first row.
  - No "Gate", "Owner", "—" or " · " in it.
  - From 1024 it's one line at every pinned window, with its head and names clause whole and only
    the goal clipped.
  - Copper only on "drawing now", and only while live.
  - The same text with scripts off.
- **K4. The phone wake names its subject.** Where U13 draws the phone wake, its one caption reads
  "His AI crew's merges," / "a stroke each." in two lines. It is 4 px clear of every mark and of
  the controls row's targets (U13's read).
- **K5. `/read` keeps his calls.**
  - **Placement and links:** with scripts on and off, and in print, `/read`'s `main > header` holds
    "Notes" and the five notes after the bio and before `#contact`. They are in the table's
    order, each `a[data-note]` with its lead verbatim from `content/work.ts`, href
    `/work/<slug>#decisions`.
  - **Keyboard and targets:** Tab reaches them before the contact links, and each meets WCAG 2.5.8.
  - **Accessibility:** axe strict is clean at 390 and 1440, light and dark. In forced colours they
    draw as links.
  - **Reflow and markup:** nothing scrolls sideways at 320, and each lead appears at most twice in
    `/read`'s HTML.
- **K6. The wake's weight.** At U15's windows, `[data-wake]`'s outerHTML is at most 8,192 B in gzip
  and 49,152 B raw.
- **K7. Nothing on the first screen moves.**
  - **The heights:** at every pinned window the sky and band heights equal W11's HEIGHTS. So does
    the foot's from 1024. Below 1024 only the foot's grows: measured +19.5 px at 430 × 746,
    412 × 780, 390 × 844, 390 × 664, 375 × 548 and 320 × 568, all below the first window.
  - **The links:** the contact links are unmoved.
  - **The wake:** it shows the same weeks as main at 1440 × 900 and 1366 × 595.
- **K8. Still, light, for every reader.**
  - CLS 0 (B1.8's read) on `/` at 1440 × 900, 1024 × 768 and 390 × 664, and on `/read` at 390 and
    1440.
  - `/` and `/read` add 0 B of script (B2.10, unedited).
  - axe strict is clean on `/` in both schemes.
  - The lead line is 4.5:1 in `--muted`.
- **K9. The ride-alongs.**
  - At 390 × 664, each `[data-notes]` item's accessible text holds its short name.
  - If the row label rides, W11's band column is unchanged and J6 holds.

## Budgets

- **Script:** 0 B added to `/` and `/read`.
- **The foot from 1024:** two lines, its height unchanged at every pinned window.
- **The first screen:** the contact links and every `[data-plan]` height are unchanged.
- **The wake:** at most 8,192 B in gzip and 49,152 B raw.
- **`/read`:** each lead at most twice in its HTML.
- **CLS:** 0.

**The drawing's floors that must not move** (sprint 96's proposal):
- W16's 240 px band from 1024 to 1279 (1024 × 768 holds 241.3);
- the wake's week switch at 1366 × 595 (223.4 against 221.7);
- W9's phone lettering inside the window;
- U13's 4 px caption clearance.

## Before anyone edits `e2e/`

Probe runs the unedited suite on a bare build:
- the new count line and fold;
- the lead's words;
- the phone caption's words;
- `/read`'s notes, unstyled.

He lists every red in `decisions.md`, and Lens accepts each rewrite with its reason. The suite has
505 tests in 76 files, 128, 125, 126 and 126 a shard (`--list --shard=n/4`, today). Count them
before adding a test.

**Kept checks Jb rewrites (same assertions, new words or targets):**
- **The count line's oracle,** `countLine(n)` in `e2e/first-screen.ts`, takes G and O. That carries
  B4.22, P8 and W1 (their titles' words too), sheet.spec :202, particulars :830, crew-replay-home
  :290 and live-layer :1490 and :1540.
- **B4.22's `leadParts`:** the lead's head, goal, names clause and approval words in order, built
  from the same first row, in place of the raw cells.
- **U13 in W9:** `PHONE_CAPTION`'s words.
- **U15 in W11:** the weight read becomes gzip at most 8,192 B plus raw at most 49,152 B. This
  loosens the raw read, so Lens accepts it with call 4's reason.
- **W11's HEIGHTS:** the foot column is re-read at the six phones above. Sky and band don't change.
- **B2.4** (read.spec, "other text in the title block"): the notes' label, leads and short names
  join its allowed facts, read through `e2e/notes.ts`.
- **If the bare run reds them:** J checks that count visually hidden short names on phones as shown
  get "shown" redefined, with the same assertion.

**Kept unedited, and must hold:**
- K12, R3 and K10 (`/crew`);
- W16, W9 apart from its caption words, and sheet.spec's wake dates;
- B1.1 and U3;
- B1.8, B1.9 and P6;
- B2.10;
- J1 to J8;
- the foot's-N reads (sheet :999, phone-window :1357);
- `/trials`' P8 and B4.22 sentences, which stay true. If the bare run moves any sweep window, the
  sweep is retaken, as in Ua and Ja.

**Retired:** none.

## Out of scope

- **For Jc:** the press's move.
- **Follow-ups:** the tall-phone wake and 1280 × 680's lost weeks.
- **Not changed:** the full wake's caption and `/crew`'s keel sentence.
- **Not touched:** `content/`, every owner path, the 3D chunk, and any script on `/`.
