# Sprint 123: Quill's proposal for the next milestone

## The pitch: his rules, opened

**Press "Merged on the checks alone" or the keel, and the keel comes out of the ship the way a plank
does.** It lies flat on the sheet, lettered with the rules his crew builds under. Each rule says what
enforces it and what it did to the planks aboard, from GitHub's own record: "Lens sent 10 of these 22
back, 34 times, before they merged", and "A change to his rules waits for Ruslan: 14 times, none
since 31 Oct". Pressing a rule marks its planks on the hull. Every plank aboard opens, not only the
newest 12.

## The gap, measured (production, 20 Dec, 17:20 to 17:50 UTC, live on sprint 123)

**Is the next move still on the ship?** I checked the other places first.
- **Belief 1 is met where a visitor lands.** At 1440 × 900 the key plan shows "a team of 7" and all
  five systems with their figures, between y 96 and 458, beside the name. At 1024 the figures
  sit between y 96 and 297. On phones they are one swipe down (y 752 to 1007 at 390 × 664). Sprint 51's
  six fresh readers named his role, scale and contact 18 of 18 times. The case study pages lead
  with their figures and his drawn system (`/work/multi-agent-platform` at 1440). A milestone there
  would polish, or would need facts from the owner.
- **Belief 2's first half is met.** The band's face names who drew, checked and tested the newest
  plank, and how it merged (`.crew/sprint/122/demo.md`).
- **Belief 2's second half is the gap: who can stop the agents.** It isn't on `/`.
  - The face says "Merged on the checks alone", and the foot says "107 on the checks alone, 14 on
    his own call". Nothing on `/` says what the checks are.
  - The only words about the rules in the first window are "Keel: his rules", 13 px. That label is
    not a link (`[data-keel]`, no anchor, `components/ship-key.tsx:84`), and it is hidden below 1024
    (a 0 × 0 box at 768 and 390).
  - The rules are on `/crew`, starting at y 1204 at 1440 and y 1506 at 390, a click and a scroll
    away. They show quotes and one count, not what any rule did.
  - In the keel milestone, sprint 46 kept the keel out of `/`'s first window "since belief 1 comes
    first there". Belief 1 now holds there, and this proposal changes nothing above the band.
- **So the move stays on the ship, but it isn't polish.** It is the first new content on `/` since
  the faces, and the drawing has promised it since sprint 101 with a label nobody can press. I'd
  make it the last hull milestone for a while (see "After this").

**The record the keel would print (aboard at rest: 101 to 122):**
- **Lens.** GitHub's `lens` check runs on each PR's commits (`lens-verdicts.sh`) show "changes" on
  10 of the 22 planks, 34 times in all: 101 and 121 7 each, 118 5, 107 4, 119 3, and 106, 112 and
  120 2 each, 109 and 114 1 each. It said ship before every one merged.
  - My count reads the check's conclusion. Only #206's titles were read, and all seven said "Lens:
    changes".
  - The retros undercount this: 107's `lens.runs` is 2, but GitHub has 7 runs.
  - The retros' counts are also written by the team before the merge, so they would need an Owner's
    pick. GitHub's record doesn't.
- **His own call.** The 14 sprints whose `outcome` carries `needs-owner` are sprints 1 to 36. The
  last merged on 31 Oct 15:51 UTC (#91, `merge.json`), and 86 sprints have merged since, with none
  of the 22 aboard among them.
- **His facts.** `content/` has changed only in the seed, #25 and #98, the last on 1 Nov in the
  owner's own session (`git log -- content/`).
- **Faces.** `/#107` still opens nothing: the faces in the HTML are 111 to 122. On desktop, 10 of the
  22 planks aboard still send a press to `/log/N`.

## What it serves

- **Belief 2, the question every board asks about AI: what stops it?** The record answers with what
  the rules did, not only what they say.
- **His own judgment, visible twice.** His first Note on `/` reads "Human checkpoint on irreversible
  writes, never on reads." The crew he directs runs on the same line: changes to his rules and facts
  wait for him, and everything else merges on the checks. The page shows both as facts side by
  side. It never writes the parallel as copy.
- **Principles 2 and 3:** every count comes from GitHub's check runs, the merge records or `/log`'s
  approval count. No crew-written figure.
- **Principle 4:** one new moment, the keel's unloft, which reuses the plank's motion.
- **A returning visitor** finds the keel lettered and pressable, and its counts move with each merge.
  This is still the weakest part: without a press, the change at rest is a cue, not a picture.
  Iris's marks may fix that.

## Sequence (Atlas picks the letter; K is the first keel's)

1. **Sprint 123 (L, notes):** the choice; Iris's canvas, which draws the open keel at 1440, 1366
   and 1024, the phone's way in at 390 × 664 and 320 × 568, the rule marks, Off and dark; my plan
   and the first contract.
2. **The keel opens, still (M, Forge; Probe's checks; Iris's read).**
   - `/#keel` is a face in the HTML, opened by `:target` at every width, with no script.
   - Two ways in: the face's "the checks alone", and from 1024 the keel's label.
   - One line per rule: its sentence, its enforcer, and a record line where GitHub or the merge
     records can count one. Rules 4 to 6 carry none.
   - It links to `/crew#keel` for the quotes.
   - `merge-record.mjs` (`.crew/sprint/32/`, the crew's path) also records each PR's `lens`
     verdicts, backfilled for the 22 aboard. Probe's oracle counts by the check's title ("Lens:
     changes"), not its conclusion.
   - **Rider:** the newest plank's face takes its date from the feed's `last.mergedAt` when
     `merge.json` is missing, the rule E10 already uses (demo gap 5).
3. **A rule shows its planks (M, Forge).**
   - Pressing a rule's record marks its planks on both drawings. This is CSS `:has(:target)`, the
     faces' own pattern (`components/open-faces.tsx:107`), at 0 B of script.
   - **Rider:** every plank aboard gets its face, within the HTML budget (demo gap 1). If the faces
     don't fit, the promise names "the newest 12".
4. **The keel's unloft (M, Pixel).**
   - First, a cold first-press read of the plank's unloft (demo gap 3, 3 of 16), and a fix if the
     cause is in the code.
   - Then the keel lifts, turns and lies flat in the chunk. Calm fades and Off cuts.
5. **Demo (S, Quill):** cold reads with fresh readers, as in sprint 51, at the six windows, at rest
   and live, with and without script.

## Budgets

- **Script:** 0 B on `/` outside the chunk (B2.10).
- **The chunk:** +3 KB gzip for the keel's unloft, from 189,577 B (cap 250,000). This time the cap
  binds: if it's over, Full cuts the way Off does, with no override like Hc's.
- **`/`'s HTML:** at most +5 KB by E23's gzip over the merged base at the first build's start, with
  E23 re-recorded with that reason.
  - The keel's words, without the quotes, are roughly 0.7 KB gzip a form. That is my estimate, not
    a measurement.
  - `/crew`'s whole keel section is 1,400 B gzip (5,784 B raw).
  - The ten older faces are about 330 B each in both forms (`lib/open-faces.ts`: 12 added 3,944 B).
  - The keel comes first, and the faces take what's left.
- **Layout:** CLS 0; the LCP element stays text; INP at most 200 ms on the slow profile; a visible
  answer within 100 ms; at most 8 draws a frame.
- **Contact links:** their foot stays where it is at every pinned window, open or closed: 868.2 at
  1440 × 900, 649.9 at 390 × 664 and 558.5 at 320 × 568.

## Stop rules

- **On the canvas, before the first build:**
  - The open keel fits the band at 1440 × 900, 1366 × 625 and 1024 × 768. The band is
    1408 × 309, 1334 × 250 and 992 × 241, and all six one-sentence rules at 13 px need about 120 px
    before records.
  - On phones the keel is at most two taps from the first window, with 44 px controls.
  - It scores at least 9.0 at 1440 and 8.5 at 390, and beats production at all six windows.
  - If six rules don't fit, the binding three with records show, and the rest are a link.
- **After the first build:** it reverts if a figure differs from its oracle, or if a guidance-only
  rule reads as binding. It also reverts if fresh readers shown the open keel at 1440 and 390 can't
  answer "what has to pass before a plank merges?" and "what waits for Ruslan?" on at least 5 of 6
  reads each.
- **The marks are cut** if 10 of 22 marked planks read as texture (sprint 117 saw that at 15), or if
  a mark differs from its record.
- **The unloft is cut** if it overruns the chunk budget, reads as a flip card, or delays the loft or
  the replay by a frame.

## Out of scope

- Changing any rule, or its quote. Both are owner paths: rules 1 to 6 quote `CLAUDE.md`,
  `CODEOWNERS` and `.crew/*.mjs`.
- Lens's findings as text, tokens and costs.
- `/crew`'s layout and the Studio.
- Anything above the band.

## For the owner

- No sprint touches an owner path or `content/`, or needs an answer to start.
- No Owner's pick is needed: every figure is GitHub's or the merge records', not the retros'.
- If Atlas takes the retros' `lens.important` counts instead, printing them becomes a pick that can
  be undone, with the build going ahead printed.

## After this

The next move leaves the hull. At 1440, `/crew`'s first window is half empty: the profile drawing
ends at about y 520, and the left half below it is blank. A crew-first `/crew` has been open since the
keel's close (ROADMAP, "Left open").

Measured with Playwright's headless shell (SwiftShader), cold contexts, and `gh api` for check runs.
The scripts are in this session's scratchpad (`q/`): `layout.mjs`, `where.mjs`, `keel.mjs`,
`weigh.mjs`, `retros.py`, `aboard.py` and `lens-verdicts.sh`.
