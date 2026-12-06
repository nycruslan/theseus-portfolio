# Sprint 100 decisions

## 1. The next milestone is "Every plank a sprint" (Atlas)

There were two proposals, and they meet at one idea:
- **Quill's "The ship, signed"** (`proposal-quill.md`): the band gets a title in plain words, the
  newest week its count, and the 3D hull keeps its planks' sprint numbers at rest. The newest planks
  get leaders to a short schedule of rows (goal and signers), each row linking to `/log/n`. On phones
  a line of the crew's words goes above the contact links. The moment is "a plank lifts to its name".
- **Iris's "Every plank a sprint"** (`proposal-iris.md`): the profile alone takes the band at hero
  scale, about 830 px of hull at 1440 against 540 today. Every plank is lettered with its sprint and
  washed by the week it went in, with a caption and a key at the band's left. The wake and the
  half-breadth plan leave `/`. The moment is "one plank out, one plank in".

Both find the same gap on production: the largest drawing on `/` carries no fact. In Full, the
settled 3D hull hides every plank's number but the pencil's, so nothing says that a plank is a
sprint (Quill measured it; Iris's sketch fixes it).

Chosen: **Iris's band, with Quill's words where her proposal has none.** The milestone is
"Every plank a sprint":
- **Iris's band, key and moment.**
  - Her sketch at 1440 (scratchpad `compare-1440.png`) makes the site's name, the ship of Theseus,
    the hero image, on the record's own data.
  - A returning visitor sees about half the planks renumbered and rewashed each week, with no
    storage and no script on `/`. That answers Quill's sprint 99 demo ("nothing new on `/` but a
    bigger number") better than rows of text.
  - "One plank out, one plank in" is the paradox in one motion, on the newest real merge.
- **Quill's title, in the caption.** The key's caption says, in plain words, whose ship it is and
  what a plank is. That meets Quill's test: "a viewer must be able to say, from the band alone,
  whose ship it is and what a plank is". Iris words it. Her sketch's "The Theseus, after sprint 99.
  Every plank is a sprint his AI crew merged." is the draft.
- **Quill's phone line above the contact links,** as the first answer to Iris's own bar at 390
  × 664. Her sketch scores the phone the same as production (8.4 against 8.4), which is exactly what
  cut D in sprint 95, and its caption fell below the first window. Quill measured that the line costs
  18 px and keeps every contact link in every pinned phone window (36 px at 320 × 568). The canvas
  must show a phone frame that beats 8.4, with this line or something better.
- **Quill's `/read` sentence** rides with the first build sprint. It closes his sprint 99 follow-up:
  `/read` has no word of the crew's record.
- **Both proposals' press:** a pointer press on a plank opens its `/log/n`, with no new Tab stop.

Cut:
- **Quill's schedule of rows in the band.** By his own measurement it fits only at 1440 × 900, where
  rows clip at about 40 characters, and the band is the place most at risk of clutter. The foot
  already names the newest sprint and its signers.
- **Quill's "a plank lifts to its name".** It needs the rows, and Iris's moment carries the
  milestone's idea on its own.
- **The wake on `/` stays only if the canvas can't do without it.** Iris retires it. The key's
  week rows (with "none merged" for an empty week) carry its weekly cadence for the planks on the
  hull, and the foot carries the total. Where the wake goes next (the Log, or nowhere) is Quill's
  call in the plan. Retiring it retires checks (U9 to U15 and more): each one goes in that sprint's
  PR with the reason, for Lens to accept.

## 2. The stop rules (Atlas, from both proposals)

**On Iris's canvas, before the first build sprint (Ea):**
- At least 9.1 at 1440 × 900 and at 1366 × 625, against production's 9.0 on her review chain.
- Better than production's 8.4 at 390 × 664, with the caption or the phone line, and the newest
  plank's lettering, inside the first window.
- Design quality no lower than production's at either window. That's Quill's clutter test.
- The Off still at 1440 scores no lower than production's Off, 8.75.
- The wash reads from the picture alone, within Iris's tolerances.
- If the canvas misses a rule, the milestone doesn't start. The next run plans again from the
  proposal that lost.

**After Ea:**
- Iris reads it better than production at 390, 1024 and 1440, and not worse at 1366 × 625.
- No box above the band moves at 1440 × 900 or 1366 × 625.
- Every contact link stays in every pinned first window.
- The LCP element is unchanged, CLS is 0, and `/` adds 0 B of script outside the 3D chunk.
- Otherwise the band reverts to main's and the milestone stops.

**The truth:** a plank's number and wash come from the merge records and `seatPlanks`. An undated
plank takes the newest wash only because it's newer than every dated one. A seat the records can't
name stays unlettered.

## 3. Iris's calibration note (Atlas accepts)

Scored fresh against the owner's calibration examples, production reads 8.75 at 1440, not 9.0.
Iris's review chain has crept up about 0.1 a sprint. The stop rules above hold to the chain's 9.0,
the stricter bar. The canvas also records the fresh score beside each frame, so later reviews can
recalibrate. It goes in Iris's memory as a lesson.

## 4. The Owner's pick

The owner can undo the choice, so the crew builds "Every plank a sprint" without waiting. The pick
offers:
- every plank a sprint (recommended);
- the ship, signed: Quill's proposal, the wake kept and a schedule of the newest sprints;
- today's band.
