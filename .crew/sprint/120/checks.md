# Sprint 120: the checks, and what they narrow or re-record (Probe, for Lens)

The contract's checks are Z1 to Z6 (prefix Z, unused in `e2e/` before). No test is added: each Z
check lives in a test the contract names, so the suite stays at 596 (149 × 4) and every shard keeps
its files and counts (`--list --shard=k/4` with `PLAYWRIGHT_PREBUILT=1`, diffed against e9cc04f's
`e2e/`: identical).

The hooks are `interface.md`'s (proposed by Probe, approved by Atlas at 64a6316, Forge's sections
agreed at 844350a). A door is found as Hb1's is: a link to a plank's number outside every face,
`[data-plan]`, `[data-model]` and aria-hidden, named "Open D" (decision 9; "Open sprint D" until then). The oracle is
`e2e/open-face.ts`:
- `aboardOf(seat, sprint)` takes rule 1's change: the pencil's seat keeps its plank when the
  pencil is that plank's own sprint;
- `doorOf(faced, pencil)` is rule 2's D: the pencilled plank where rule 1 keeps its face (the
  merge-lag state, and E22's pencil site), else the newest plank with a face;
- the reads (`doorsRead`, `hitsAt`, `activeRead`, `watchScroll`/`scrollSeen`, `watchFace`/
  `faceShown`, `facedHere`) hold no assertion, so each spec's own expects stay in its patch.

## Where each Z check lives

| Check | Test | What it reads |
|---|---|---|
| Z1 | X4 (`laid-open.spec.ts`) | the phone's door: place, nine taps, Back, taps elsewhere, drag, the face's links, short windows, keyboard without script; Full's touch reads from scrollY 120 |
| Z2 | X4 | 768 to 1023: order, boxes above the links against main's, first window, the strip's door, Tab, open, CLS, the stern plank's press (Off and Full) |
| Z3 | X5 (title grows to "without script, and with the chunk") | the walk with the chunk at 1440 × 900, 1024 × 768, 390 × 664; without it, ←, → and Escape change nothing |
| Z4 | E22 (`ship-moment.spec.ts`) | scrollY from 120 through a press or tap, a step, ←, Escape, Put it back and Back, every scroll event read |
| Z5 | V1 (`pen-live.spec.ts`) and X1's oracle | a new site, `pen-live-lag` (the live fixture with `current.sprint` = the newest merged), in Off as served and in Full through V1's answers |
| Z6 | G7 (the chunk) and X5 (paint, rings, forced colours, axe, type) | see below |

### Reading notes

- **Z1's touch reads** run at 390 × 664 and 320 × 568 in scripts off and in Off with WebGL refused,
  on both servers, and in Full at rest at 390 × 664 on the default server, where the nine taps
  start from scrollY 120 and every scroll event in the tap must read 120 (`watchScroll`): a jump
  painted and restored fails, one restored in the same task passes (interface.md).
- **"Shown within 100 ms"** is timed in the page with script (a capturing `pointerup` or `keydown`,
  then every frame). With scripts off no frame runs inside `evaluate`, so it is polled from the test
  every 10 ms from the tap's return, which can only overstate the delay.
- **Z2's boxes above the contact links** are pinned from main (`ABOVE_768`, read on dbd4715's
  product code by the spec's own `aboveLinks`, scripts off and Off alike): the h1, the role, the
  lead and each note shown above the links. Every key must match, so a note newly shown above the
  links fails it as a move.
- **Z2's stern press in Full** is read off the 3D itself: a mouse hovers a 12 × 8 grid over the
  band and reads `[data-model]`'s `data-pick`; the stern seat picked at the most points is pressed
  at the middle of them, and must open its own face (or `/log/N`). The settled model doesn't lie
  exactly on the 2D sheet, so the 2D's painted point can fall off the 3D's plank (Forge on af2e4ed:
  the 3D picks 0.0 at 19 points, and a click at (124, 555) opens `/#110`).
- **Z3's ring after Escape, and Z6's door rings,** are read as painted (`ringRead`): the window shot
  with the door focused from the keyboard against the same shot blurred, then refocused with
  `focusVisible`. The ring is the changed pixels' outer box. It is whole when each side, 2 px
  thick, is changed along at least 90% of its length, in the window when the box is, and (below
  1024) at Iris's place to 1 px (direction A, B, D: round the band, 2 px out above and below, 2 px
  in at the window's sides, the foot 2 px in on a short window; round the strip's box 2 px out from
  768). Forge draws it as a `::before`, so an outline read would see none.
- **Z6's forced-colours read** shoots the door's box, 4 px out, with the door and with it hidden,
  as X5's Hb1 read does, and sets aside the boxes of the door's own words (its cue, "Open", and its
  underline), which are text by Iris's direction A and paint in forced colours as any word does.
  Below 1024 that box holds all the door lies over (the band and the strip on a phone, the strip
  from 768). A first draft shot the band and the strip whole, and counted 9 px of Chrome
  re-rastering the hull's sheer 80 px above the strip's door when the door's visibility flipped
  (Forge's read on 8189a4d: 0 px with a no-op style instead).
- **Z6's type** reads the door's shown words (skipping the sr-only " sprint" and any run 1 px or
  less), and any `[data-cue]`, at 13 px and 4.5:1 on its ground in both schemes. It reads the
  default server at rest, where the cue is "Open". During a run forge/120 (0919355) draws "Open D"
  as the door's `::after`, which a text walk can't see: that form is Iris's to read, in ink on the
  film as "Open".
- **Every Z1 and Z2 window is guarded:** an error thrown inside one window's reads (a tap that left
  the page) is a soft failure of that window, and the next starts from a fresh `/`.

## Fix round 1 (Atlas, on Iris's read of 1ec8411)

- **The door's name is "Open D"** (decision 9, Lens's Important on 1ec8411, WCAG 2.5.3), so its
  shown cue is an unbroken run of its name. The oracle's `doorName` and F7's tree read follow it.
  Z1 (at every phone window but the short ones, which show no cue) and Z2 (at every window from 768
  to 1023) now read the shown cue against the name (`cueRead`): the words of its painted text and of
  a shown `::before` or `::after`'s quoted `content`. It must read "Open" at rest and "Open D" while
  the strip shows the pencil (the live fixture), none in a short window, and lie whole inside the
  name. The earlier note "the cue inside the name" is gone: it described "Open 119" as words in
  order with "sprint" between them, and markup the build no longer renders.
- **Lens's landing sequence in Z3** (decision 9, Lens's Important on 1ec8411): at each of Z3's three
  windows, a landing on `/#M`, ←, Escape, the door's Enter, then Escape, and again ending with Back.
  The document must not be replaced (a marker set on the window after the landing survives, read
  2 s after the last key so a late reload is seen), and the page must close to `/` at the landing's
  entry with focus on the door and `scrollY` as landed.
  - **Not red on 1ec8411:** a scratch build of 1ec8411, X5 alone, twice (with a 150 ms and a 2 s
    wait): at 1440 × 900, 1024 × 768 and 390 × 664 both endings close to `/` at entry 0, focus on
    the door, the marker alive. So this read doesn't reproduce Lens's reload as I wrote his steps;
    it holds the sequence, and I'd want his exact steps (or Pixel's repro) to make it bite.
- **Lens's merge-lag nit in V1** (decision 9): on `pen-live-lag` in Full at 390 × 664, once the feed
  answers live on N+1, the door still goes to `#N` and its cue reads "Open N", never the bare "Open"
  beside N+1.

- **Rule 5 gains the scrolled door open** (`contract.md`): with the chunk, a door's click or Enter
  from a page scrolled past the band scrolls up just enough to put the opened face's number at
  72 px, and never down; a plank's press still keeps `scrollY`.
- **The read is inside X5** (`zScrolledOpen`, no new test): in Full at rest at 768 × 1024 from
  scrollY 520, a click on the strip's door, then Escape, then Enter on the door (focused without
  scrolling). Each must show D's face with its number's top (`[data-open-face="D"] > span`) at
  72 px (1 px), and every scroll event's `scrollY` at most the start's: the page only goes up.
- **For Lens:** this changes what Z3 and Z4 promised ("every open leaves `scrollY` where it was")
  for one case, a door opened from a page scrolled past the band. None of Z1, Z3 or Z4's flows
  opens from there (Z4 opens from scrollY 120 at 1440 and 390, where the number stays in the
  window), so their reads are unedited and still hold the rest of rule 5.
- **Red on 1ec8411** (a scratch build of it, this branch's `e2e/`, X5 alone, 180 s): the click on
  the strip's door and Enter on it each open face 119 with its number's top at −60.7 px, the page
  still at 520 (no scroll event). They are X5's only two reds there: every other clause in X5 passes
  on 1ec8411.

## Fix round 2 (decision 11)

- **Z2's touch press, in X4** (`z2Touch`, no new test): in Full at rest at 768 × 1024 in a touch
  context. The newest face is opened by address in the same document to read where the faces lay
  their row of links, then closed with one Back. Inside those links the seats the 3D picks are read
  by hovering a 6 × 3 grid per link with the mouse, which only reads `data-pick`; a finger can't
  hover. For each such seat with a face, its own face is opened the same way and its links read. The
  aim is the first picked point that lies 2 px inside one of them and where the hover picks the
  same seat 4 px to each side, since the hover's pick is the coarse hull and the press's the exact
  one (Pixel on 13c06c8). A real tap there (`page.touchscreen.tap`) must open that face at `/#N`
  with one entry pushed. 800 ms on there must be no document navigation and no other address, and
  the face must still show. This is Lens's pre-existing finding: the click that follows a finger's
  pointerup landed on the opened face's own links ("Its record" left `/`).
  - **Red on dd0d55b** (a scratch build, X4 alone, twice): the aim is 1.0 (111) at (101, 587), under
    its face's Put it back (`#ship`). The tap leaves the address `/` with no face shown: the
    face opened and the trailing click closed it. It is X4's only red on dd0d55b. A first draft took
    the aim from a 16 × 10 grid over the whole band, which found no point inside a link (Pixel: 48 px
    between columns against 44 px rows of links).
- **Rule 5, for Lens's nit:** only an open from a closed page reveals; a step or an arrow from an
  open face keeps `scrollY`. Z3's and Z4's step and arrow reads already want `scrollY` unmoved
  (every scroll event at the start's), so no read changes for it.

## The close-out (decision 13's head, 58cbb4b)

- **X5's pointer press in Z3 aims where the 3D picks a plank with a face** (`laid-open.spec.ts`,
  the "pointer press" block). It aimed at the centre of D's 2D plank box. In Full at 1024 × 768 the
  3D picks another seat there, 2.2 (107). The close-out's retro makes 120 merged, so the newest 12
  faces are 109 to 120, and 107 no longer has one. The press opened nothing (CI job 155839876955,
  shard 2, twice). The same class as sprint 119's decision 21: a check whose aim moves with the
  close-out's records.
  - **Now:** it hovers a 12 × 8 grid over D's 2D box, 20 px out, for the point where `data-pick` is
    D's seat; failing that, a 16 × 10 grid over the band for any seat whose plank has a face. The
    press there must open that plank's face with focus on it, and Escape must return focus to the
    door, as before. Finding no such point is a hard failure, not a skip.
  - **The assertions are unedited.** Only the aim moved.
  - **Green on 58cbb4b:** a scratch build of it, X5 alone, 1 passed in 3.5 min. At 1440 × 900 and
    1024 × 768 the 3D picked no point of 120's 2D box as 120, so the band's grid gave 0.0 (110): the
    press opened 110 with focus on it, and Escape returned focus to the door.

## Red on main

All Z checks were run on main's product code (scratch build of e9cc04f's tree, `next start`, the
suite's own config with `PLAYWRIGHT_PREBUILT=1`), with this branch's `e2e/` at 7806dbe. Every
rewritten test is red there for its Z clauses (`main-z` run):

- **X4 (Z1, Z2):** no shown door at any phone window ("0 doors shown"), so no link named "Open
  sprint 119", no tap, no Tab stop before the first contact link. On 7806dbe a tap at 640 × 460's
  band left the page and threw, which hid Z2; with the per-window guard (f7ae0db) and a second run
  on main (`main-z2`, this branch's checks at a186490), Z2 is red at all eight windows on both
  servers: no door after the last contact link (100 soft reds in all), the strip above the links,
  and the stern press.
- **X5 (Z3, Z6):** at 1440 × 900 and 1024 × 768 Enter on Hb1's door opens the face but focus stays
  on the door; ← and → open nothing; the ends, the step's replace, one Back to `/`, Escape, Put it
  back's close, the pressed face's focus and a landing's Escape all fail. At 390 × 664 there is no
  door to Tab to. Z6: no door focused at 390, 320 and 768, and no shown door in forced colours.
- **E22 (Z4 and the rewrite):** at 1440 × 900 the press from scrollY 120 jumps to 0 (`120 > 0 > 0`,
  the "Z4 scroll" note), one Back after a step returns to the face before it, not `/`; at 390 every
  press opens the pressed plank's face (or `/log/N`), not D's.
- **V1 (Z5):** on `pen-live-lag`, 119 has no face as served (rule 1 before its change), so the
  faces, the doors (`#118`), `/#119`, the boxed number after resting and Enter on the door all fail.
- **G7 (Z6's chunk):** Hb2's clause can't be red on main, which is the base it measures from
  (185,043 B, +0). It is a guard, as the contract says ("every one but Z6 red on main").
- **The kept edits:** F7 (33 stops, no door in the tree, MAIN_CHILDREN without the `a`), W9 (the
  strip 6 px under the band at 768 × 1024 and 792 × 575, where it stands above the links) and U14
  (no door between the contact links and the key plan at 768 × 1024) are red on main, as their edits
  intend.

## Rewritten or grown (same strength or more), for Lens

- **E22** (`ship-moment.spec.ts`), rewritten as the contract says:
  - **Below 768 every press opens D's face** (the shown plank's where it has one, else the newest
    with one), not the pressed plank's, and the touch drag starts on the door (a precondition reads
    that its start hits the door) and must still scroll 100 px of 150 and go nowhere. This retires
    the per-plank press below 768. The reason is the roadmap's 7 to 8 px planks and the misfire
    Quill measured (6 of 6 taps from a scrolled page left `/`).
  - **In Full a step followed by one Back closes to `/`,** since steps replace their entry; Off keeps
    "Back returns to the face before it".
  - **Narrowed, Atlas's ruling (decisions.md 4):** "the pencil's and the original's press goes
    nowhere" holds at 1440 only. At 390 rule 3 makes the whole ship the door, so a press there on
    the original's or the pencil's plank opens that site's D: the early site's newest merged plank,
    or on the pencil's site rule 2's D from the oracle (`facedHere`). E22's pencil site pencils 101
    on its own seat (0.2): rule 1 keeps it aboard, but past the newest 12, so it has no face and D
    is 119 (Forge's read on 8189a4d, which caught my first draft taking the pencil).
  - **Unedited:** the last clause (nothing in the drawing is a Tab stop or exposed), 1440's presses,
    modifiers and "no script fetched".
  - **Hosts Z4.**
- **X1's oracle** (`aboardOf`) gains rule 1's change, and X1's call passes the pencil's number. X1's
  assertions are unedited.
- **X4** hosts Z1 and Z2 and takes `crew` for the live fixture. Its below-1024 "the band and the
  strip's place" already read the since line.
- **X5** hosts Z3 and Z6's doors; its title grows to "without script, and with the chunk". Its Hb1
  reads are unedited but one: **the forced-colours door read** took `document.querySelector("a.face-door")`,
  the first in the DOM, which is now the phone's (hidden from 1024). It reads the shown one.
- **V1** hosts Z5 on a new site in its `SITES`, `pen-live-lag`. X7's branches are unedited.
- **F7** (`phone-ship.spec.ts`): at 390 and 320 the tree gains the door between the strip's second
  line and the contact links, and the Tab stops besides the notes go from 33 to 34. 1440's 35 are
  unchanged. `MAIN_CHILDREN` gains one `a` between the header and `[data-foot]`: Forge's door for
  F2's short windows and 768 to 1023 (interface.md, "Where the doors are"); the phone's own door is
  the title block's, so it adds no child.
- **U14** (in W10): at 768 × 1024 one more stop, an `#<n>` link, between the contact links and the
  key plan's. The phones' walk from the first contact link is unedited.
- **W9's E2 clause:** "6 px under the shown notes from 768" becomes "6 px under the band's box at
  every width below 1024". The two branches became one: the notes' branch could no longer be
  reached, so the spec has one `expect(` fewer, with no claim dropped (the notes' foot stays in the
  message). **For Lens.**
- **W9's "wholly in the first window", narrowed at 792 × 575:** under the band the strip ends at
  587.9 in a 575 px window (forge/120 at b4de1f6), by Iris's direction B ("the strip is in the
  first window at every tablet window I named but 800 × 600"; 792 × 575 is shorter still). There
  W9 reads it inside the window's width only. Z2 (X4) holds it wholly in the first window at the
  six windows the contract names. **For Lens.**
- **Z1's drag, read against the same drag on the lead.** The contract's "scrolls the page by its
  distance (±2 px)" can't hold anywhere on the page: Chromium's touch slop keeps about 15 px of any
  drag from the scroll (`e2e/model.ts` `TOUCH_SLOP`; Pixel measured 45 px for 60 on pixel/120 with
  scripts off). So Z1 drags 60 px on the lead's words first, then 60 px from the door's centre, and
  wants the second to scroll as far as the first, 2 px allowed, with the first at least
  60 − 16 − 2. What the clause guards, that the door takes nothing from a drag, holds. **For Lens,
  and Quill's word if the contract should read so.**
- **Z1's short windows tap the door where it is seen:** the band runs past the window's foot there
  (640 × 460: 365.1 to 571.2), so the tap is at the centre of the door's part inside the window,
  which is where a visitor taps (Iris's direction D).
- **Z2's stern press is on the plank as painted:** the contract's "the largest stern plank" is read
  as the stern plank (seat x.0) with the most area a pointer can hit (`elementsFromPoint` holds its
  path, whatever lies over it), pressed at its hittable point nearest its box's centre. 0.0, the
  largest by box, is mostly clipped by the hull's sheer at 768 × 1024: its box centre and its
  `isPointInFill` points hit MAIN on the base build too (Forge on 8189a4d), so a press there tests
  nothing. A cover over the plank still shows, as the point's topmost hit in the message.

## Kept checks the contract mutant found (edited, each with its reason)

- **F2** (`phone-ship.spec.ts`): "the caption ends above the first contact link" took the first
  link after the caption in the title block, which is now the phone's door (the title block's last
  sky child, over the ship). It skips links to a plank's number. The contact links are unchanged.
- **C9** (`plan.spec.ts`): "interactive elements at" the drawing's nine points finds the phone's door
  over the ship at 390, by rule 3's design. It allows a link to a plank's number outside the
  drawing, every face and aria-hidden, as it allows the drawing's own press links. Nothing inside
  the drawing may still be hit.
- **K7** (`sheet-foot.spec.ts`): from 768 to 1023 the contact links stood 58 px under main's (the
  crew line, its second line and the strip, sprints 101 to 118). Since the strip and the since line
  now stand under the band, the links are at main's places again, 2 px allowed (the contract: "the
  contact links only rise").
- **B4.23** (`live-layer.spec.ts`) and **G7**: the chunk's older budgets (see Z6 below).

## Z6: the costs

- **The chunk (G7), Atlas's ruling (decisions.md 4):** Hb2's +768 B gzip -9 over Hb1's 185,043 B
  (G7's own read in CI, run 50471651255 on dbd4715). Hb2's share lives in the chunk by design, as
  Gc's and Gd's did, and the older clauses had almost nothing left on dbd4715, so each takes it:
  - G7's Fb clause (6 KB + Gc's 600 over main's 178,427) had 128 B left: `CHUNK_BUDGET` gains 768;
  - G7's G-milestone clause over Ga's base (180,954) had 197 B left: `GA_BUDGET` gains 768;
  - G7's H clause over Ha's 184,984 holds Hb1's 256 and Hb2's 768 together;
  - B4.23's milestone clause (4,096 over 180,954) and Gd's (239 over 184,811) had 7 B each: both
    gain 768.

  The new clause, at most 768 over 185,043, is the strict one. **For Lens.**
- **E23 re-pinned, Atlas's ruling (decisions.md 4):** `BASE.earlyHtmlGzip` goes from 35,370 B to
  35,529 B, main's own read (CI's run 50471651255 on dbd4715, the "E23 html" annotation). The pin
  was read on forge/119 at efe43e1, before Hb1's fix rounds; the early site's records are frozen at
  sprint 17, so the +159 B are sprint 119's own markup after efe43e1 (its fix rounds, among them the
  seat rules moved onto the sheet's `:has()`, decisions 18 and 19). I didn't trace them byte by
  byte. Unedited, E23 would have left Hb2 97 B of the contract's 256. `HTML_BUDGET` stays 256.
- **Script outside the chunk:** B2.10 and E23's script figure unedited (2,039 B over a 404).
- **Paint:** CLS 0 across open, walk and close at 390 × 664 and 1440 × 900 (and 1024 × 768) in Z3's
  flow; LCP text in main is X3's, unedited; the 100 ms answer is Z1's and Z3's; T14 unedited.
- **Style recalc, reported and not gated** (the contract's Budgets; Lens's nit; Forge for decision
  11). Hb2 adds two families of `.sheet:has(…)` rules, both below 1024 and both anchored on the
  sheet: the doors hidden while a face is open, and the cue's two forms keyed on the strip's
  `data-strip-other`. The title block's new rows from 768 take no `:has()`.
  - **Method:** sprint 119's. CDP's `RecalcStyleDuration` over 40 viewport resizes of `/trials/frame`
    (1440 down to 320 and back, heights 700 to 900) at 4x CPU, in the suite's headless shell. The
    two builds take turns, 9 runs each, and each figure is the median.
  - **The builds:** main's (dbd4715's code, served from a copy of its `.next`) against this head
    (13c06c8, fix round 1 integrated), each on its own `next start` on one machine.
  - **Closed:** main 3,001 ms, the head 3,021 ms (+0.7%).
  - **With face 119 open** (`/trials/frame#119`, shown in every run): main 2,621 ms, the head
    2,729 ms (+4%).
  - Both are inside this machine's drift between runs (sprint 119 measured about 10%), so Hb2's rules
    add no recalc cost these reads can see.
- **Rings, forced colours, axe and type:** in X5, as above. Axe runs with the door focused and with
  D's face open at 390 × 664 and 768 × 1024 in both schemes, with X5's one exception (colour
  contrast on the veiled hull lettering under an open face).

## D1's red on dd0d55b: main's too (Forge, fix round 2)

CI's shard 1 (job 155809360655) failed D1 at 1024 × 768 in Full on the home-live site: "1 tick px
within 1 px of the pencil number's chip (first 407.5, 590.5)", the ten slots read as 62 px.
- **Runs:** D1, unedited, on this machine, one after another in the suite's shell, alternating the
  two builds (each built in this worktree, `PLAYWRIGHT_PREBUILT`).
  - **Main's build** (dbd4715's code): 1 of 6 runs failed.
  - **This head's** (13c06c8): 1 of 6 failed.
- **Both failures are CI's:** the same pixel (407.5, 590.5) and the same 62 px. Each passing run
  reads 61 px.
- **The chip's box is the same on both builds and on CI:** 406.95 to 426.95 by 577.03 to 590.03.
  The tick slots run x 406.5 to 429.5.
- **So the red is the canvas's antialiasing:** the first tick's top row sometimes passes the
  read's threshold half a pixel under the chip's foot. It is not this sprint's.
- **Nothing in Hb2 changes the page at 1024 on that site:** `--d` and `data-strip-other` style only
  below 1024, and `restOf` boxes only the pencil's own number.
- No change is made. The 0.47 px between the chip and the first tick is Gc's (sprint 113), a
  follow-up for the tally if it recurs.

## Iris's 0 px at 320, read

In Playwright 1.64's headless shell (Chromium 156.0.8078.4, the suite's and CI's browser), on
forge/120 at b4de1f6 with the build's fonts loaded (Sofia Sans, Sofia Sans Extra Condensed), scripts
off, at 320 × 568: the strip's line 1, "Drawn Forge, Pixel · Checked Lens" (119's), sets 190 px of
words in a 190 px column (75 to 265), the cue "Open" at x 275 to 304. `scrollWidth` equals
`clientWidth` (190) and a clone of the line set with no width cap is 190 px: no ellipsis, 0 px of
slack, as Iris read it. At 340 the column is 210 (20 px spare), at 390 it is 260. This is the same
browser build and fonts CI uses (`pnpm-lock.yaml`'s Playwright, the vendored faces); I couldn't run
it inside a CI job.

## The suite's count and the shards

**The count stays 596** (149 × 4): no test is added or removed, and `--list --shard=k/4` with
`PLAYWRIGHT_PREBUILT=1` lists the same files and counts per shard on this branch as on e9cc04f's
`e2e/` (149, 149, 154, 144; shard 2 is keel to log-record-labels, laid-open among them; shard 3 ends
at pen-live; shard 4 is phone-ship to window, ship-moment among them). After decision 6's rename
they are 150, 148, 154 and 144.

**The base, main's CI run 50471651255 on dbd4715** (the jobs' logs, list reporter times summed):

| Shard | Tests, test-min | Job log, min | Rewritten here |
|---|---|---|---|
| 1 | 44.8 | 24.0 | none |
| 2 | 47.6 | 25.2 | X4 (1.5 min there), X5 (17 s) |
| 3 | 49.6 | 26.2 | V1 (42 s) |
| 4 | 54.0 | 28.3 | E22 (2.3 min), G7 (2.7 min) |

Shard 4 is already past 27 on main's own run, with nothing of Hb2 in it.

**The rewritten tests' cost**, read on forge/120 at 8189a4d (Pixel's walk merged), this branch's
`e2e/` at a59b9d1, 2 workers beside a 3-worker mutant run, scaled to CI by 1/1.6 (the median of the
same run's untouched tests against CI: F2 1.2×, W9 1.4×, C9 1.6×, K7 2×, B4.23 2.7×):
- **X4:** 952 s here, about 595 s in CI, less about 29 s for the tap grid's cut (below): about
  +476 s over main's 90. Z1 is most of it: four site-and-mode pages, each through 14 windows, with
  the touch reads at 390 and 320 (taps, Back, taps elsewhere, the drag, the face's links), then
  Full's. Z2's 2 s CLS waits are about 40 s of CI time.
- **X5:** 336 s here, about 210 s in CI: +193 s (Z3's three Full pages, Z6's eight scheme-and-window
  pages and two forced-colours shots).
- **E22:** 232 s here against CI's 138 on main: about +30 s (Z4's two Full pages).
- **V1:** 85 s here, about 53 s: +11 s (the merge-lag site, two Off pages and two Full pages).
- **G7:** unchanged. It timed out at 420 s here on main's build and on forge/120 alike, under this
  machine's load, before its chunk read; Pixel reports it green on pixel/120. Its 2.7 CI minutes
  are main's.

| Shard | Estimate, min | Against 27 |
|---|---|---|
| 1 | 24.0 | under |
| 2 | about 30.8 | **over, even with the cut** |
| 3 | about 26.3 | under |
| 4 | about 28.5 | over, as main already is (28.3) |

**What I did:** the contract's cut, "Z1's tap grid drops to its corners and centre before any check
moves" (`TAP_GRID`, `laid-open.spec.ts`), since shard 2 passes 27 on this estimate. It saves about
half a minute; it can't bring shard 2 under 27.

**Narrowed by Atlas's decision 6 (CI's 30-minute cap, Owner chores #204), for Lens.** Every clause
still runs somewhere:
- **Z1's touch set** (the corner taps, the taps on the since line, the notes and the first contact
  link, the 60 px drag, and each of the open face's links tapped) runs on the default server with
  scripts off and in Full at rest. On the live fixture, and in Off with WebGL refused, Z1 reads the
  door's place, size and name at every window, a tap at its centre that opens D's face with one
  Back closing it, the short windows' tap, and (scripts off) the keyboard. The reasons: the live
  fixture's own risk is D (the pencil has no face), which the centre tap opens; Off serves the same
  links and CSS below 1024 as scripts off; and both still read every place clause.
- **Z2's CLS over the load and 2 s** runs in Off with WebGL refused, on both servers, at the eight
  windows; with scripts off nothing arrives late to shift. Every other Z2 clause runs in both modes.

**Needs decision (Atlas), before the build's first CI run:** shard 2 needs about 4 more minutes
off, and the contract has no second cut. The cheapest, each keeping every clause somewhere:
1. Z1's touch reads (the taps beyond the centre, the taps elsewhere, the drag, the face's links)
   on the default server only, with the live fixture keeping the door's place, its name, the
   centre tap and the keyboard: about −2.5 test-min. The live fixture's own risk is D (the pencil
   has no face) and the cue "Open 119", which the place and the centre tap read.
2. Z1's touch reads in scripts off and Full only, Off keeping the place and the centre tap (Off and
   scripts off serve the same links and CSS below 1024): about −2.5 test-min. With 1, about −4.
3. Z2's CLS wait in Off only: about −0.7 test-min.
4. Or the owner's Owner chores #204 (a fifth shard or a 40-minute cap), which this sprint's
   contract keeps out of scope.

The estimate is rough: this machine ran 2 to 3 times CI's per-test time for some tests, and the
build's own first CI run is the measure. **Read shard 2's and shard 4's times on the build's first
CI run.**

**After decision 6** (Atlas took 1, 2 and 3: about −4.7 test-min from X4), simulated by listing
`--list --shard=k/4` as CI does and summing main's per-test times plus the added seconds
(scratch `simshard`): shard 2 still read 28.4. So, as decision 6 says, a whole file moved by
rename: **`lines-clear-pencil.spec.ts` is `home-plank-pencil.spec.ts` again** (a pure-rename
commit, then its comment), its three S4-in-pencil tests (4.8 test-min, one `mode: "default"`
group) back into shard 1, which sprint 119 had moved them out of.

| Shard | Estimate, min | Against 27 |
|---|---|---|
| 1 | 26.2 | under |
| 2 | 26.0 | under |
| 3 | 26.3 | under |
| 4 | 28.6 | **over, as on main (28.3 on dbd4715)** |

**Shard 4 can't go under 27 by a rename** (each tried, simulated): any file moved earlier pushes
shard 3's tail, `pen-live.spec.ts`'s `mode: "default"` group of 8 tests (4.1 test-min), into shard
4 (`window` or `plan` into shard 3's range: shard 4 at 29.5); `trials` gives 28.6; a cheap file moved
after the head of shard 4 (`headings` as `sheet-headings`) gives 28.2. Hb2 adds about 0.3 min there
(E22's Z4). The fix is the owner's: Owner chores #204.
