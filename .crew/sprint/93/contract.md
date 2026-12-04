# Ub's contract: the record, drawn in plan (Quill, sprint 93)

**Outcome.** Under the name, the band shows the crew's record as a wake astern of the half-breadth
plan: one crest a week and one stroke per merged sprint, drawn from the merge records, with a
caption that says what each is. A visitor at 1440 × 900 sees 91 merges over eight weeks, and the
week nobody merged, without reading a table. The drawing rules are Iris's
(`.crew/sprint/91/direction-iris.md`, superseded where `ruling-iris.md` says so), and Atlas's call
holds: 768 to 1023 wide draws no wake this sprint. Server SVG and HTML, no script, no links.

**Hooks, so Probe's oracle reads the page, not pixels alone:** one `[data-wake]`, `aria-hidden`,
outside `[data-plan]` and not a `figure`. It goes after `.foot` and before `#revisions` in the DOM,
never between `[data-plan]`, `[data-model]` and `.foot`, whose adjacency `mount.ts` and the CSS key
on. It carries `data-from` (the first merge) and `data-to` (the stern's instant). Each drawing is
`[data-wake-r="<floor>"]`. Each stroke has `data-sprint` and `data-at` (`data-untimed` when it has
no time). Each crest has `data-week` (its UTC Monday) and `data-merged` (its count). The fold has
`data-earlier`.

## The data rules (briefed word for word to Forge and Probe)

- **A stroke's time** is its `merge.json` `mergedAt`. A record always wins.
- **Feed fill.** A sprint on record without a `merge.json` takes the feed's `last.mergedAt` when
  `last` names it. The number is checked by `sprintOf`, in the live, open and resting states, so
  `lib/crew-feed.ts` keeps `last` for live and open. `/api/crew`'s answer doesn't change.
- **Otherwise it's untimed,** drawn as the newest stroke at the stern and counted in the stern's
  week. This is production's prerendered page after every merge.
- **The stern (`data-to`)** is the later of the feed's `asOf` and the newest stroke time while the
  layer (`lib/live-layer.ts`) is pencil or resting. While the layer is down, it's the newest time
  on record. The down state then reads the records alone, so B4.20 holds.
- **Weeks** run from Monday 00:00 UTC. A crest stands at each Monday after the first merge, up to
  the stern. Dates use `lib/log-dates.ts`'s `dayWords`.

## The checks

Each check is shown by Probe's spec at the windows it names, and screenshots at 1440 × 900,
1366 × 625, 1024 × 768 and 390 × 664 go in the PR.

- **U9. The wake is drawn true, as merges add strokes.** These hold at every pinned window from
  1024 and on the live, open and resting fixtures (sprint 999 included). The oracle reads
  `.crew/sprint/*/merge.json`, never fixed counts.
  - The strokes drawn plus `data-earlier` equal the Log's count, `entries.length`, which is the
    foot's N.
  - Each crest's `data-merged` equals the records in its week.
  - The strokes keep merge order and sit inside their week's crests.
  - In down, every stroke is timed except the sprints on record that have no `merge.json`.
  - A fixture's `last` never moves a sprint that has a record.
  - The fill is shown by a reader run on fixture folders, as B1.5's is.
- **U10. The geometry.** Shown with WebGL refused, at every pinned window from 1024.
  - **The apex** is station 0's foot on the half-breadth centreline, within 1 px.
  - **The arm** runs at 19°28′ ± 0.25°.
  - **R** = min(room astern − 24, 3 × (apex y − band top − 74)). The drawing shown is the largest
    floor (520, 360 or 200) at or under R, scaled to R ± 1 px. The far end sits at least 74 px
    under the band's top.
  - **The cap.** Where the room astern is under 264 px from the text edge (1100 × 900,
    1024 × 1000), the strip scales down until it isn't, and stays on the band's foot.
- **U11. Legible, by Iris's floor.**
  - Stroke centres sit at least 3 px apart along the arm, and from each crest. Crests sit at least
    24 px apart.
  - A stroke sits at its time position, moved by the least-squares displacement that keeps the
    pitch inside its week. The oracle and the page agree within 0.5 px.
  - Weeks that can't keep the pitch fold, oldest first. The arm runs on 24 px in pencil dash-dot,
    lettered "N earlier, from 13 Oct", or "13 Oct" when nothing folds.
  - Today's floors: 520 draws all 91, 360 draws 60, and 200 draws 35.
- **U12. The lettering is the strip's.**
  - **The caption**, at the band's top left, wrapped to the room astern: "Wake, in plan" in 600
    ink, then "One crest a week, one stroke per merged sprint at its merge time." in graphite.
  - **Counts.** Each week with merges reads "N merged" at its arm end, except the newest week.
  - **"none merged"** at the arm end of each week that ended before the stern with no merge. Its
    crest is a dashed pencil arc (5 4), and its Monday is always dated.
  - **Dates.** Mondays under the centreline, dropped within 66 px of the last lettered one or
    within 70 px of a no-merge date.
  - **Type and colour.** Every letter is in `--step-sm`, in `--foreground` or `--muted`, at 4.5:1
    in both schemes.
  - **No overlaps.** No wake box meets another, the strip's lettering or plank boxes, or the key
    plan. Everything stays inside the band's box.
- **U13. The phone version (360 to 767).**
  - Where it draws, the strip right-aligns on the text edge, 6 px under the controls row. The
    Profile caption leaves if it can't clear Read as page by 4 px.
  - The drawing is the 96 floor, with no dates or counts, and one caption: "A crest a week, / a
    stroke a merge."
  - A window that can't hold that caption in two lines, 4 px clear of every mark and the controls,
    draws nothing, with the strip as Ua built it.
  - It must draw at 390 × 664, which is the stop rule's window.
  - 320 × 568 draws nothing. So do 390 × 844 and 412 × 780, where the strip fills the width (my
    measurement: station 0 at x 16, station 10 at x 324 to 340), unless Iris rules a cap.
- **U14. Tab matches the eye below 768.** `<Foot>` (Read as page and the motion control) moves in
  the DOM to between the title block and the particulars, and is drawn where it is today. Tab
  goes: the contact links, Read as page, Full, Calm, Off, the key plan, then the Log link. Nothing
  changes from 768.
- **U15. Inert, still and cheap.**
  - No link, button or focusable element, and no new Tab stop on `/`.
  - No copper anywhere in the wake.
  - In forced colours, ink is CanvasText and pencil GrayText, with the dashes kept.
  - Nothing animates.
  - Same with scripts off.
  - The model's canvas never covers a mark in Full, Calm or Off.
  - No sky, band or foot height changes at any pinned window.
- **U16. Iris reads it** on the preview at 1440 × 900 and 390 × 664, in `review-iris.md`.

**Stop rule (plan.md, kept).** Ub ships no wake if either of these fails, and the foot's count
line stands as the record:
- **Iris's read:** can a reader say what a crest and a stroke are?
- **U9:** the wake can be drawn true from the records.

## Budgets

- **Script:** 0 B added to `/` (B2.10, with WebGL refused; B4.23).
- **Weight:** `[data-wake]`'s outerHTML is at most 32,768 B. The fold bounds it as merges add.
- **Shift:** CLS 0 (B1.8, W6, W11, W17, B3.9). LCP stays the h1.
- **Tests:** the count holds at 496 (124 × 4). Probe puts U9 to U16 in the tests Ub rewrites and
  names their homes. `--list --shard=n/4` before and after; shard 2's set doesn't change.

## Kept checks Ub touches (from a grep on 4 Dec; Lens accepts)

Probe runs the unedited suite on a bare mutant first. Any red not listed here comes back to me
before it's edited.

- **Rewritten, same assertions:**
  - **B3.16** (`motion.spec.ts:431`), **W10** (`phone-window.spec.ts:730`) and **B2.3**
    (`sheet.spec.ts:341`): "between `[data-model]`/the drawing and the title block" becomes
    "between the title block and the particulars". Sprint 92's W10 exception closes.
  - **W9** (`:647`) and **W11** (`:1193`) at the windows where the phone strip right-aligns: inside
    the box, the 149 px floor, B3.1's registration at 390 × 664, and CLS through the resize.
  - **P13** (`plain-words.spec.ts:1163`) and **W12** (`phone-window.spec.ts:367`): if the cap moves
    the chip off the dot at their window, the precondition moves width, as in sprint 92.
- **Must hold unedited, by the rules above:**
  - **Drawing and paint:** C6 (`[data-plan]` alone), C9, B1.4, B1.8, B1.1 (aria-hidden aside),
    B4.17, B4.20, B4.23, B4.24's tokens and Tab, B2.10, B2.2 (`facts.spec.ts`; not a `figure`), and
    B2.9's targets, regions and headings.
  - **Tab order:** B2.3 (`keyboard.spec.ts:502`) and B4.49.
  - **The strip and the model:** W3, W16, W4 to W7, W17, B3.1, B3.2, B3.5, B3.8 and B3.9.
  - **Recorded boxes:** W2's, G13's and H10's, with no re-read.
  - **The trials:** T4's sweep, the three soundings, W8, and fit words 1 to 7. Fit 3's "Read as page
    above it" and fit 4's Profile label at under 331 stay true, since 320 draws nothing.
- **The risk to name:** B3.1 in CI. A wake glyph inside the canvas's box goes grayscale at the
  hand-off (sprint 92's 120 px). So keep the lettering outside the box, or on an opaque film fill
  that reaches 2 px past it (STATE.md, "Specs").

## Out of scope

- **768 to 1023:** no wake. The body plan stays (Atlas's call). Moving it out of the band is a
  follow-up.
- **The phone strip cap at 390 × 844 and 412 × 780** (the hull about 27% smaller): Iris's call
  first.
- **Links on the wake, and per-sprint links** on the revision chips: a follow-up.
- **The live dot, the 1.5 px newest strokes, and the inking** (plan.md's Uc).
- **`/api/crew`'s answer, `/crew`, `/log`, `/trials`' sweep script, `content/`, and every owner
  path.**
