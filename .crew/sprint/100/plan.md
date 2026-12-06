# Sprint 100: the plan for "Every plank a sprint" (Quill)

Atlas chose Iris's band, with my caption test, my phone line and my `/read` sentence carried into it
(`decisions.md` 1). The build follows Iris's direction (`direction-iris.md`; canvas
https://claude.ai/artifact/79QbB9iY9ejMg5XHZFysKM, frames in `design/`), which passed every stop rule
before Ea in the light scheme. Ea's contract is `first-contract.md`. The checks are E1 onward,
numbered across the milestone.

## The outcome

On `/` the Theseus takes the band: one hull at hero scale, painted 835 × 208 px at 1440 × 900 where
production paints 542 × 126. Every one of its 22 planks is lettered with the sprint that laid it, in
every mode, Full included. The keel is lettered "Keel: his rules".

At the band's left, from 1024, a caption says whose ship it is and what a plank is:
- **"The Theseus is this site."**
- **"His AI crew rebuilds it a plank a sprint. Each plank is numbered for its sprint; of 98 laid, the
  newest 22 are aboard."**

Both counts are computed from the records. "Laid" is the foot's count, and "aboard" is the merged
planks seated, which is 21 while the pencil holds a seat (`first-contract.md`, E2).

A key follows the caption, headed "Aboard, by the week laid:". It has one row per week with planks
aboard, plus any empty week between two of them, plus the pencil row:
- "Since 30 Nov · 14 of 14"
- "23 to 29 Nov · none merged"
- "16 to 22 Nov · 7 of 17"
- "Drawing now · 100" in copper, only while the crew is live.

Once Eb lands, each plank is washed by the week it went in, so the newest read palest. On a phone,
"Rebuilt in public by his AI crew, a plank a sprint." stands above the contact links. The hull
crosses the strip's width at 297 × 71 px, where it is 177 × 40 today, with "99" lettered on it.

**What a returning visitor sees:** a different ship each week, true to the record, with no storage
and no script on `/`. At this crew's pace, about half the planks are renumbered in a week.

**Today, measured on production on 6 Dec** (`proposal-quill.md`, `proposal-iris.md`):
- **The band says nothing of the crew.** At 1440 × 900 its words are the wake's caption and counts,
  "Profile", "DWL", "100" and "Half-breadth plan".
- **In Full, the default,** the settled 3D hull hides every plank's number but the pencil's.
- **The hull is small:** 3.6% of the window at 1440 × 900 and 1.8% at 390 × 664.
- **Phones:** no crew word appears in the first window at 390 × 844 or 320 × 568.

**Iris's canvas, on her review chain** (`direction-iris.md`):

| Window | E | Production | Verdict |
|---|---|---|---|
| 1440 × 900 | 9.2 | 9.0 | better |
| 1366 × 625 | 9.2 | 9.0 | better |
| 1024 × 768 | 8.9 | 8.8 | better, narrowly |
| 390 × 664 | 8.75 | 8.4 | better |
| 320 × 568 | 7.75 | 7.8 | the same: a trade she accepts, since the window gains its first words about the crew |
| Off at 1440 | 9.0 | 8.75 | better |

**What it serves:**
- **Belief 2, as a picture.** The ship is visibly built of his agents' numbered work, and the words
  say so in the first window at every width.
- **Belief 3, "spectacle first".** The hull's painted area grows 2.3 to 3.4 times, and the sheet gets
  simpler: the wake's drawing and its 20-odd labels leave.
- **Principle 2.** Every plank on the page names its sprint, so every visible change of the ship maps
  to a merge you can check.
- **Principle 3.** The numbers, counts and washes come from the merge records, the same records
  `/log` dates by. A week with no merges says "none merged".
- **Principle 4's moment** is Ec's: one plank out, one plank in, on the newest real merge.
- **Belief 1 is untouched.** No box above the band moves at 1440 × 900 or 1366 × 625. On phones the
  line sits after his facts.

## The wake's fate: nowhere (my call)

The wake leaves `/`, and no other page takes it. `lib/wake.ts` and `components/wake.tsx` are
deleted, and only the week rule (Mondays, UTC) moves into the key's module.

- **The canvas settled the first half.** The band with the wake kept scored 8.6 against 9.2 without
  it: its numbers crowd the strakes, and the band never says what a plank is.
- **One record, not two.** The key's rows carry the weekly cadence for the planks aboard, "none
  merged" included. The foot carries the total. The Log carries every merge with its date, and the
  yard plays the cadence sprint by sprint.
- **The Log has no room for it.** Its first screen is the yard, held by the T37 fold checks and the
  Y and H series. A second chart there would cost that fold for a record the page already tells
  three ways.
- **It's code only `/` uses** (`components/sheet.tsx` is its one importer). It's 26 KB of source,
  and its clock-driven fold cost two of Lens's rounds in sprint 93.
- **It isn't lost.** Git holds it, and the owner's pick option "the ship, signed" restores it on `/`
  (decision 4).

## The sprints

All are S or M. Each leaves the site whole, and none adds script to `/` outside the 3D chunk.

- **Ea (M; Forge leads, Pixel on the riders and the refit): the ship takes the band.**
  - **The band, at every width:** the profile alone. Its scale is Iris's
    `min((H − 66.5) / 196, (right − 53 − 269) / 891)` px a unit:
    - 1.237 at 1440 × 900 and 0.935 at 1366 × 625, height-bound;
    - 0.770 at 1024 × 768, width-bound.

    So the band's box doesn't change at 1440 or 1366. Below 768 the strip keeps today's
    `--narrow-w` of 380 px.
  - **What leaves `/`:**
    - the wake;
    - the half-breadth plan's outline;
    - the "Profile" and "Half-breadth plan" captions;
    - the minor station figures.

    DWL and stations 0, 5 and 10 stay. `/read` keeps its own drawing.
  - **The lettering, in the 2D and in Full** (Iris's call 5):
    - Each number is 13 px ink inside its plank where it fits with 3 px of air.
    - Otherwise it's led out: below the hull if the plank meets the underside, or else left of the
      plank's own stern end.
    - A led-out number hides a station figure it would cross.
    - The pencil keeps the model's own "100" and its copper tip.
    - In Full every number rides its plank through the chunk's existing `riders`
      (`lib/model/ghost.ts`), which today carry only the pencil's number on `/`.
  - **The caption, the key and the keel,** from 1024, in Iris's words above:
    - The caption column is 200 px wide at x 41 (232 at 1366 × 625).
    - The key's rows are text in Ea, with no swatches until Eb. The pencil row is copper with the
      pencil hatch, live only.
    - The keel's lettering is 13 px at 600, on an L leader from the hull's lowest point. It's plain
      lettering, not a link.
  - **Below 1024:** the crew line above the contact links, 13 px muted on an 18 px line, 6 px under
    the notes. The strip carries no caption, since the control row leaves it no room.
  - **`/read`:** the same line after its notes.
  - **Iris's craft fixes:**
    - At 1024 the leaders for 90 and 89 no longer cross the stern.
    - No half-breadth waterline shows above the band's foot.
    - Ea tries fading the 2D profile's lines above the sheer once the loft settles, since at this
      scale the 2D outline above the lofted hull reads as a second outline.
  - **The wake retires,** with its checks (below).
  - **Why it's M:** the wash, the rig and the moment are out. Forge's files (the components, the CSS,
    `lib/`) and Pixel's (`lib/model/`) don't overlap, so the two build in parallel.
- **Eb (M; Pixel leads, Forge on the 2D): the wash.**
  - **Its first gate, before the build: the dark scheme.**
    - Iris's two tolerances are measured in dark at 1440 and 390: each week's spread stays under the
      gap between weeks, and every plank is within 0.03 in L of its swatch.
    - The newest week must be the lightest against the dark card.
    - If dark can't hold them, the wash ships in light only, and dark letters the planks without it.
  - **The lighting:** the card's lit share drops to 0.25 of today's at rest. That's the share that
    made the light wash sort (at 0.45 swatches strayed up to 0.045; at full light the weeks
    overlapped). Pixel tunes it under the same two tolerances.
  - **The washes, in the sheet's tokens** (Iris's call 4):
    - the newest week, `--card`;
    - one week back, `--card-old`;
    - two weeks back, `--card-old` with 18% `--foreground`, mixed in linear light;
    - three or more, 28%.

    Weeks are counted back from the newest merge's week, never from the clock, so a prerender never
    ages.
  - **Where the washes go:**
    - In the 3D, a channel in the existing state lookup, so no draw is added.
    - In the 2D, server classes for Off, no WebGL and print.
    - Forced colours drop the wash, and the numbers carry the record.
  - **The key** gains its swatches. They follow the mode: the planks' rendered colour in Full, the
    fills in Off. "None merged" gets a dashed swatch in muted ink.
  - **Contrast:** each wash's numbers are measured from pixels against 4.5:1, light and dark.
- **Ec (M; Pixel): one plank out, one plank in, and the press.**
  - **The moment** follows Iris's four-frame storyboard. On the newest merge, 99 on seat 1.3, which
    held 77:
    - 77 lifts clear in pencil by about 400 ms;
    - it drifts astern and fades while 99 comes in from outside the hull in pencil, by about
      800 ms;
    - 99 is seated and inked at 1,200 ms.
  - **When:** in Full, once a visit, from the loft's 92%. Calm, Off and reduced motion show the last
    frame.
  - **The press:** a pointer press on any plank opens its `/log/n`, through the Log's press code. It
    adds no Tab stop on `/`.
- **Ed (S; Quill, notes only): the demo.**
  - **The windows:** production at 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664 and 320 × 568, the
    five-second read in Full and Off.
  - **The returning visit:** read against Ea's PR frames at least a few days later, counting the
    planks renumbered and rewashed by name. The demo says how long it waited.

## Budgets

- **Script:** `/` adds 0 B outside the 3D chunk, by B2.10's decoded count, unedited. The 3D chunk
  stays at or under 250,000 B gzip -9 (B3.6). Eb's wash and Ec's moment are each measured in a
  scratch build before their contracts.
- **Markup:**
  - The caption, key, keel, lettering and crew line add at most 2,048 B gzip as served, the RSC copy
    included, with a raw backstop.
  - `/`'s HTML gets smaller overall, since the wake's served markup goes (about 25 KB raw, Iris's
    read).
- **The first window:**
  - No box above `[data-plan]` moves at 1440 × 900 or 1366 × 625, and the band's own box is
    unchanged there.
  - Below 1024 the contact links move 24 px: the line's 18 plus its 6 px gap. Iris measured the
    links' foot with the line:
    - 484 at 390 × 664, 390 × 844 and 393 × 659;
    - 465 at 412 × 780;
    - 358 at 375 × 548 and 360 × 560;
    - 411 at 360 × 640;
    - 474 at 320 × 568.

    Every one is in view. My earlier read at 792 × 575 and 768 × 1024 (18 px moved, links at 324 and
    452) is retaken with the 6 px gap.
  - The LCP element is unchanged, and CLS is 0.
  - Every new word is at least 13 px and 4.5:1.
  - Nothing scrolls sideways at 320.
- **3D:**
  - at most 8 draws a frame (B3.6);
  - 30 fps at 390 on the throttled profile, with the quality ladder stepping down by itself;
  - a painted hull 2.3 to 3.4 times production's, which that ladder must absorb.
- **The truth:**
  - Every number is `seatPlanks`' from the merged retros.
  - Every week is a merge time's Monday (UTC), from `merge.json`, or the feed's `last.mergedAt` for
    the newest sprint while it's untimed. The weeks are counted back from the newest merge's week.
  - The caption's "of N laid" is the foot's `crewCount`, and "the newest 22" is the number of
    planks aboard. Neither is written into the markup by hand.
  - Each key row's "A of M" is that week's planks aboard, of that week's merges.
  - An undated plank is lettered, but it's counted in the key, and in Eb washed as a week, only once
    dated. Until then it takes the newest wash only because it's newer than every dated plank.
  - A seat the records can't name stays unlettered.

## Stop rules (`decisions.md` 2)

- **On Iris's canvas, before Ea: passed in light** (`direction-iris.md`, "The stop rules, applied"):
  - 9.2 and 9.2 at 1440 × 900 and 1366 × 625;
  - 8.75 at 390 × 664, with the line at y 413 to 431 and "99" at y 596 to 609;
  - design quality 9 against 9 at 1440, and 8.5 against 8 at 390;
  - the Off still at 9.0;
  - the wash sorted in light, with gaps of 0.089 to 0.096 and the worst plank 0.028 from its
    swatch.

  The dark wash is unmeasured and is Eb's first gate.
- **After Ea:**
  - **Iris's read:** "better" at 390, 1024 and 1440, and "not worse" at 1366 × 625.
  - **What must hold:**
    - no box above the band moves at 1440 × 900 or 1366 × 625;
    - every contact link stays in every pinned first window;
    - the LCP element is unchanged, and CLS is 0;
    - 0 B of script is added outside the chunk.
  - **Otherwise** the band reverts to main's, the wake with it, and the milestone stops.
- **Eb:**
  - If dark fails its gate, the wash ships in light only.
  - If the build's light wash fails Iris's tolerances at 1440 and 390 (each week's spread under the
    gap, every plank within 0.03 of its swatch), no wash ships. The key stays text, and the
    milestone stands on its numbers.
- **Ec:** the moment is cut if any of these hold:
  - it shows any plank but the one the newest merge replaced;
  - it starts before the loft's 92%;
  - it costs a byte on `/` outside the chunk;
  - it reads as decoration in my demo.

  The press is cut first if it fires on a touch scroll.

## The kept checks each sprint is likely to retire or rewrite (for Lens)

The suite has 516 tests in 77 files (`playwright test --list`, today), 129 a shard. The wake's U
checks live as clauses inside other tests, so retiring the wake removes clauses, not tests (mapped
with a scratch script over `e2e/*.spec.ts`). Probe's bare run on a scratch build confirms every red
before any edit to `e2e/`.

**Ea retires** (clauses, each with its reason in the PR: the wake and the half-breadth plan leave
`/`):
- **U9, the wake drawn true in every state,** in W10 (`phone-window.spec.ts`).
- **U10 and U11, the wake's geometry, floor and stroke places,** in B3.16 (`motion.spec.ts`).
- **U12, the wake's lettering,** in B2.3 (`sheet.spec.ts`).
- **U13, the phone wake and its caption,** in W9.
- **U15, the wake inert, still and cheap (its weight),** in W11.
- **Uc's inking:**
  - the exemption in W6 ("but the wake's strokes inking in within 1.4 s");
  - the wake parts of W5's resize refit (`window.spec.ts`);
  - the wake's exemption in B1.8 (`plan.spec.ts`).
- **"Half-breadth plan" and "Profile" in B1.4's sheet views** (`plan.spec.ts`'s `WIDE_VIEWS`), on `/`
  only.
- **The oracle:** `e2e/wake.ts` stops being a wake oracle. Its week rule becomes the key's oracle.

**Ea rewrites (same assertions, a new target):**
- **J4 and K7's "the wake shows the same weeks and dates"** become "the key shows the same weeks
  and counts" as main's.
- **W3, W9 and W16's "drawing whole, at least Iris's floor"** keep their assertions on the profile
  alone. At 1440 and 1366 the band's box is unchanged.
- **The 3D register and loft checks at the new scale,** which may go red if they pin sizes: B3.1,
  B3.2, B3.5, B3.8, B3.14 and B3.15, plus B4.15 and B4.20, which read `/`'s two drawings
  (`plan-wide`, `plan-narrow`).
- **T3, T4 and the named soundings** (`lib/trials-sweep.json`): the sweep is retaken, since the crew
  line moves the links 24 px below 1024. Each sounding's value moves with the same assertion.
- **H8, the legend keys only what's drawn,** only if the build folds the revision block's legend into
  the key. Otherwise it's kept.

**Ea keeps unedited, and they must hold:** B1.1 and U3 (`first-screen.ts`'s `PINNED`), B4.22, B1.9
and P6, B2.10, B2.1 and B2.2, J1 to J3 and J5 to J8, W11's and W17's CLS reads, the K foot checks,
and keyboard B2.3 within `tabUntil`'s bound of 37 (the line, caption, key and keel are plain text).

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
  and not a part of the milestone. Iris redid one phone frame that painted in the fallback.

## Risks

- **Numbers over the canvas in Full.** The riders exist for the pencil and on the Log, but 22 at once
  crowd the stern: 89, 97 and 86 are led out at 1440, and 93 under the keel. Pixel reads every seat
  from the settled camera before Ea's build.
- **The caption column is about ten lines of 13 px** (Iris's own note). At 1024 the key ends 8 px
  above the foot's rule, so a goal-free caption is the only kind that fits. Ea measures it at
  1024 × 768 and 1024 × 640 before Probe pins it.
- **Windows the canvas didn't draw:** 1366 × 595, 1280 × 800, 1536 × 715, 1920 × 1080 and
  768 × 1024. They're in Ea's sweep.
- **Spec churn.** About a dozen clauses retire and twenty or so checks are rewritten. Ea's new checks
  fold into the tests whose wake clauses retire, so the count holds at 516 and the shard edges stay.
  Shard 2's time is read before the label.
- **The undated newest plank** shows on every production build until the next sprint writes its
  `merge.json`. The truth rule letters it and keeps it out of the key's counts. The caption's "of N
  laid" counts the retros, as the foot does, so the two always agree.
- **A real GPU, Safari and Firefox are unread** for the loft at the new scale. Ed reads what it can.
