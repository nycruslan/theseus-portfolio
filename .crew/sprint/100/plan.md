# Sprint 100: the plan for "Every plank a sprint" (Quill)

Atlas chose Iris's band, with my caption test, my phone line and my `/read` sentence carried into it
(`decisions.md` 1). The build follows Iris's direction (`direction-iris.md`, on her canvas, landing
during this sprint). Ea's contract is `first-contract.md`. The checks are E1 onward, numbered across
the milestone.

## The outcome

On `/` the Theseus takes the band: one hull at hero scale, about 830 px of it at 1440 × 900 where
production paints 542. Every one of its 22 planks is lettered with the sprint that laid it, in every
mode, Full included. A caption and key at the band's left say, in plain words, whose ship it is and
what a plank is:
- **The caption:** Iris's draft is "The Theseus, after sprint 99. Every plank is a sprint his AI crew
  merged."
- **The key:** one row per week with planks on the hull, "none merged" where a week is empty, and
  the pencil while the crew draws.

Once Eb lands, each plank is washed by the week it went in, so the newest read palest. On a phone,
"Rebuilt in public by his AI crew: 98 sprints merged." stands above the contact links, and the hull
crosses the strip's full width.

**What a returning visitor sees:** a different ship each week, true to the record, with no storage
and no script on `/`. At this crew's pace, about half the planks are renumbered in a week.

**Today, measured on production on 6 Dec** (`proposal-quill.md`, `proposal-iris.md`):
- **The band says nothing of the crew.** At 1440 × 900 its words are the wake's caption and counts,
  "Profile", "DWL", "100" and "Half-breadth plan".
- **In Full, the default,** the settled 3D hull hides every plank's number but the pencil's.
- **The hull is small:** 3.6% of the window at 1440 × 900 and 1.8% at 390 × 664.
- **Phones:** no crew word appears in the first window at 390 × 844 or 320 × 568.

**What it serves:**
- **Belief 2, as a picture.** The ship is visibly built of his agents' numbered work, and the words
  say so in the first window at every width.
- **Belief 3, "spectacle first".** The spectacle grows about 2.4 times and the sheet gets simpler:
  the wake's 25 KB of drawing and its 20-odd labels leave.
- **Principle 2.** Every plank on the page names its sprint, so every visible change of the ship maps
  to a merge you can check.
- **Principle 3.** The numbers and washes come from the merge records, the same records `/log` dates
  by. A week with no merges says "none merged".
- **Principle 4's moment** is Ec's: one plank out, one plank in, on the newest real merge.
- **Belief 1 is untouched.** No box above the band moves at 1440 × 900 or 1366 × 625. On phones the
  line sits after his facts.

## The wake's fate: nowhere (my call)

The wake leaves `/`, and no other page takes it. `lib/wake.ts` and `components/wake.tsx` are
deleted, and only the week rule (Mondays, UTC) moves into the key's module.

- **One record, not two.** The key's week rows carry the weekly cadence for the planks on the hull,
  "none merged" included. The foot carries the total. The Log carries every merge with its date,
  and the yard plays the cadence sprint by sprint.
- **The Log has no room for it.** Its first screen is the yard, held by the T37 fold checks and the
  Y and H series. A second chart there would cost that fold for a record the page already tells
  three ways.
- **It's code only `/` uses** (`components/sheet.tsx` is its one importer). It's 26 KB of source,
  and its clock-driven fold cost two of Lens's rounds in sprint 93. Kept alive on a page it wasn't
  drawn for, it would be churn.
- **It isn't lost.** Git holds it, and the owner's pick option "the ship, signed" restores it on `/`
  (decision 4).

## The sprints

All are S or M. Each leaves the site whole, and none adds script to `/` outside the 3D chunk.

- **Ea (M; Forge leads, Pixel on the riders): the ship takes the band.**
  - **The band, at every width:** the profile alone, at Iris's scale. The wake and the half-breadth
    plan leave `/` (`/read` keeps its own drawing).
  - **The 2D:** every plank lettered with `seatPlanks`' sprint, numbers clear of the outline, and
    leaders for planks too short to hold one. This is Iris's Off drawing, which must not read as a
    Gantt chart (her sketch's grey fills scored 8.2).
  - **The 3D:** it refits at the new scale. In Full, every number rides its plank, through the
    chunk's existing `riders` (`lib/model/ghost.ts`), which today carry only the pencil's on `/`.
  - **The caption and the key,** from 1024. The key's rows are text in Ea: each week's sprint range
    and count, with no swatches yet.
  - **The keel's lettering,** if the canvas draws it.
  - **Below 1024:** the phone strip at full width with its caption (where the canvas puts it), and
    the crew line above the contact links.
  - **`/read`:** the same line after its notes.
  - **The wake retires,** with its checks (below).
  - **Why it's M and not L:** the wash, the rig and the moment are out. Forge's files (the
    components, the CSS, `lib/`) and Pixel's (`lib/model/`) don't overlap, so the two build in
    parallel from the contract.
- **Eb (M; Pixel leads, Forge on the 2D): the wash.**
  - **In the 3D:** one wash per plank, by its merge week, as a channel in the existing state lookup,
    so no draw is added. Light and dark get their own mappings, with the newest lightest.
  - **The rig:** tuned so the lighting's spread inside one wash step stays under the gap between
    steps.
  - **In the 2D:** the same washes as classes rendered on the server, for Off, no WebGL and print.
    Forced colours drop the wash, and the numbers carry the record.
  - **The key** gains its swatches.
  - **Contrast:** each wash's numbers are measured from pixels against 4.5:1, light and dark, since
    axe can't read text over a canvas.
- **Ec (M; Pixel): one plank out, one plank in, and the press.**
  - **The moment:** once a visit in Full, after the loft's 92%, the plank the newest merge replaced
    lifts off in pencil with its old number and leaves astern. The new plank fits into the seat and
    inks, in 1.2 s.
  - **Other modes:** Calm, Off and reduced motion show the still.
  - **The press:** a pointer press on any plank opens its `/log/n`, through the Log's press code. It
    adds no Tab stop on `/`: the keyboard's way in stays the foot's "All in the Log".
- **Ed (S; Quill, notes only): the demo.**
  - **The windows:** production at 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664 and 320 × 568, the
    five-second read in Full and Off.
  - **The returning visit:** read against Ea's PR frames at least a few days later, counting the
    planks renumbered and rewashed by name. A demo that can't wait a week says how long it waited.

## Budgets

- **Script:** `/` adds 0 B outside the 3D chunk, by B2.10's decoded count, unedited. The 3D chunk
  stays at or under 250,000 B gzip -9 (B3.6). Eb's wash and Ec's moment are each measured in a
  scratch build before their contracts.
- **Markup:**
  - The caption, key, lettering and crew line add at most 2,048 B gzip as served, the RSC copy
    included, with a raw backstop.
  - `/`'s HTML gets smaller overall, since the wake's served markup goes (about 25 KB raw, Iris's
    read).
- **The first window:**
  - No box above `[data-plan]` moves at 1440 × 900 or 1366 × 625.
  - Below 1024 the contact links move by the line's height, 18 px. That's measured at 792 × 575,
    768 × 1024, 390 × 844, 390 × 664, 360 × 640, 375 × 548, 360 × 560 and 320 × 568, where
    "Rebuilt in public by his AI crew: 98 sprints merged." holds one line, and every link stays in
    view.
  - The LCP element is unchanged, and CLS is 0.
  - Every new word is at least 13 px and 4.5:1.
  - Nothing scrolls sideways at 320.
- **3D:**
  - at most 8 draws a frame (B3.6);
  - 30 fps at 390 on the throttled profile, with the quality ladder stepping down by itself;
  - a fill rate 2.3 to 3.4 times production's, which that ladder must absorb.
- **The truth:**
  - Every number is `seatPlanks`' from the merged retros.
  - Every week is a merge time's Monday (UTC), from `merge.json`, or the feed's `last.mergedAt` for
    the newest sprint while it's untimed.
  - The crew line's N is the foot's `crewCount`.
  - An undated plank is lettered, but it's counted in the key, and in Eb washed as a week, only once
    dated. Until then it takes the newest wash only because it's newer than every dated plank.
  - A seat the records can't name stays unlettered.

## Stop rules (`decisions.md` 2)

- **On Iris's canvas, before Ea:**
  - **Scores:** at least 9.1 at 1440 × 900 and at 1366 × 625, against her chain's 9.0, and better
    than 8.4 at 390 × 664.
  - **The phone:** its caption or the crew line, and the newest plank's lettering, sit inside the
    first window.
  - **Design quality** is no lower than production's at either window.
  - **The Off still** at 1440 scores at least 8.75.
  - **The wash reads from the picture alone,** within Iris's tolerances.
  - **The milestone doesn't start** if any of these is missed. The next run plans again from "the
    ship, signed".
- **After Ea:**
  - **Iris's read:** "better" at 390, 1024 and 1440, and "not worse" at 1366 × 625.
  - **What must hold:**
    - no box above the band moves at 1440 × 900 or 1366 × 625;
    - every contact link stays in every pinned first window;
    - the LCP element is unchanged, and CLS is 0;
    - 0 B of script is added outside the chunk.
  - **Otherwise** the band reverts to main's, the wake with it, and the milestone stops.
- **Eb:** if the wash fails Iris's legibility rule on the lit hull (each swatch within 0.03 in L of
  its planks' pixels, and the lighting's spread under the step gap, at 1440 and 390, light and
  dark), no wash ships. The key stays text, and the milestone stands on its numbers.
- **Ec:** the moment is cut if any of these hold:
  - it shows any plank but the one the newest merge replaced;
  - it starts before the loft's 92%;
  - it costs a byte on `/` outside the chunk;
  - it reads as decoration on the canvas's storyboard or in my demo.

  The press is cut first if it fires on a touch scroll.

## The kept checks each sprint is likely to retire or rewrite (for Lens)

The suite has 516 tests in 77 files (`playwright test --list`, today), 129 a shard. The wake's U
checks live as clauses inside other tests, so retiring the wake removes clauses, not tests (mapped
with a scratch script over `e2e/*.spec.ts`). Probe's bare run on a scratch build confirms every red
before any edit to `e2e/`.

**Ea retires (clauses, each with its reason in the PR: the wake and the half-breadth plan leave `/`):**
- **U9, the wake drawn true in every state,** in W10 (`phone-window.spec.ts`).
- **U10 and U11, the wake's geometry, floor and stroke places,** in B3.16 (`motion.spec.ts`).
- **U12, the wake's lettering,** in B2.3 (`sheet.spec.ts`).
- **U13, the phone wake,** in W9.
- **U15, the wake inert, still and cheap (its weight),** in W11.
- **Uc's inking:**
  - the exemption in W6 ("but the wake's strokes inking in within 1.4 s");
  - the wake parts of W5's resize refit (`window.spec.ts`);
  - the wake's exemption in B1.8 (`plan.spec.ts`).
- **"Half-breadth plan" in B1.4's sheet views** (`plan.spec.ts`'s `WIDE_VIEWS`), on `/` only.
- **The oracle:** `e2e/wake.ts` stops being a wake oracle. Its week rule becomes the key's oracle.

**Ea rewrites (same assertions, a new target):**
- **J4 and K7's "the wake shows the same weeks and dates"** become "the key shows the same weeks
  and counts" as main's.
- **W3, W9 and W16's "drawing whole, at least Iris's floor"** keep their assertions on the profile
  alone. The floor's px may change with Iris's scale, by the canvas.
- **The 3D register and loft checks at the new scale** may go red if they pin sizes: B3.1, B3.2,
  B3.5, B3.8, B3.14 and B3.15, plus B4.15 and B4.20, which read `/`'s two drawings (`plan-wide`,
  `plan-narrow`).
- **T3, T4 and the named soundings** (`lib/trials-sweep.json`): the sweep is retaken, since the crew
  line moves the links 18 px below 1024. Each sounding's value moves with the same assertion.
- **H8, the legend keys only what's drawn** (on `/` and `/read`). The legend sits in the revision
  block, below the band. H8 is rewritten only if the canvas folds the legend into the key, and it's
  otherwise kept.

**Ea keeps unedited, and they must hold:** B1.1 and U3 (`first-screen.ts`'s `PINNED`), B4.22, B1.9
and P6, B2.10, B2.1 and B2.2, J1 to J3 and J5 to J8, W11's and W17's CLS reads, the K foot checks,
and keyboard B2.3 within `tabUntil`'s bound of 37 (the line, caption and key are plain text).

**Eb and Ec, likely:**
- B3.6's draws and chunk bytes (a wash is no new draw; the moment is measured);
- W6, B1.8 and W11's stillness (the moment moves once, after the loft, and only in Full);
- the forced-colours riders on the lettering.

## The owner's pick (`decisions.md` 4)

The choice can be undone, so the crew builds "Every plank a sprint" in the meantime. The options:
- every plank a sprint (recommended);
- the ship, signed: Quill's proposal, with the wake kept and a schedule of the newest sprints;
- today's band.

No sprint needs an owner answer to start, touches an owner path or edits `content/`.

## Out of scope

- My schedule of rows and the lift to a name (cut in `decisions.md` 1).
- The wake anywhere.
- A colour per agent, timber, hover cards, a scroll-driven camera, and any per-visitor memory.
- The Log's yard, `/crew`, `/read`'s drawing (it gets only the line), the title block, the key plan
  and the foot.
- The fallback face on cold loads. It's a rider for Forge in Ea, since Ea touches the band's type,
  and not a part of the milestone.

## Risks

- **The canvas lands after this plan.** Every px in Ea's contract that comes from Iris's sketch is
  marked so in `first-contract.md`, and Atlas reconciles it against `direction-iris.md` before
  Probe pins it.
- **The phone.** Her sketch tied 8.4 at 390 × 664, the same failure that cut D. The crew line is
  measured to fit, but the canvas has to beat 8.4 with it.
- **Numbers over the canvas in Full.** The riders exist for the pencil and on the Log, but 22 at once
  at hero scale crowd at the stern and the bilge ("89" on the stern's edge and "93" against "90" in
  her sketch). Pixel reads every seat from the settled camera before Ea's build, and a number that
  can't ride clear is led out, as the 2D leads short planks.
- **Spec churn.** About a dozen clauses retire and twenty or so checks are rewritten. Ea's new checks
  fold into the tests whose wake clauses retire, so the count holds at 516 and the shard edges stay.
  Shard 2's time is read before the label.
- **The undated newest plank** shows on every production build until the next sprint writes its
  `merge.json`. The truth rule letters it and keeps it out of the key's counts. The key must not
  read as a typo beside the foot's N, so the canvas words that case.
