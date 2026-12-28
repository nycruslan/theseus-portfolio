# Sprint 131: Quill's proposal for the next milestone

## The pitch: "The keel is his"

The ship of Theseus asks whether a ship whose every plank has been replaced is still the same
ship. Ours has an answer, and `/` doesn't print it: the crew replaces the planks, and the keel,
his rules, stays. This milestone says so at rest, in large type, on the drawing every visitor
lands on:
- the band's title says in display type that **his AI crew** rebuilds the site and **the keel is
  his**;
- the keel is drawn as its own timber under the planks, lettered with the rule that decides what
  merges and with GitHub's count of what that rule sent back.

A press opens the keel the way a plank opens. This is "His rules, opened" (sprint 123, decision 5)
turned inside out. The press now only deepens what every visitor already reads with no press,
which answers the objection that lost it last time (sprint 123, decision 2).

## What a visitor sees

**At rest, 1440 × 900 (and from 768).**
- **The display line.** At the band's top, in the name's face, at least 28 px, one line: *His AI
  crew rebuilds this site plank by plank. The keel is his.*
  - It replaces the 13 px caption's "The Theseus is this site. His AI crew rebuilds it…", which
    is now 13 px gray at y 400. Its words don't add to the caption.
  - The since sentence stays at 13 px.
  - Iris sets the words and their place on the canvas.
- **The keel, lettered.** The keel is drawn under the planks in ink, with no week wash, since it
  is the one timber the crew never replaces. Along it, at 16 px (the plank numbers' size):
  - *His rules: nothing merges until the tests, his gate and Lens pass.* This is rule 1,
    `lib/keel.ts`.
  - Then its record: *Lens sent back 13 of these 22 planks, 41 times. 14 sprints waited for him,
    none since 31 Oct.*
  - Today's 13 px "Keel: his rules" leader goes.
- **The title block, the planks and their makers' marks** stay as they are.

**At rest, 390 × 664 (phones).**
- The strip under the ship is three 13 px lines today. The canvas recomposes it so that one line,
  at 16 px, carries the claim and the since count. An example: *His AI crew replaced 7 of 22 since
  21 Dec. The keel is his.*
- The keel's door sits in the strip beside "Open 130". It is a 44 px target, separate from the
  ship, which stays the one door to the newest face.
- The keel is drawn on the cropped hull but not lettered there, since phones letter only the
  newest plank.

**On a press** (the keel's lettering, the display line's "The keel is his", or "on the checks
alone" on a face):
- `/#keel` opens over the band like a face, as server HTML with `:target`, so it works with no
  script, at every width.
- It shows each rule's sentence, its enforcer and its record where GitHub or the merge records
  can count one. Rules 5 and 6 are labelled "guidance only".
- A link goes to `/crew#keel` for the quotes.
- Pressing a rule's record marks its planks on the hull. This uses CSS `:has(:target)`, the faces'
  own pattern.
- In Full the keel lifts out and lies flat, as a plank does. Calm fades it, and Off cuts to it.

**A returning visitor** sees two things:
- **On the first return:** the line and the lettered keel.
- **On almost every return after that:** a different count. Each merge seats one plank and drops
  the oldest, so "13 of 22, 41 times" moves unless both planks had no Lens sends-back. On 20 Dec
  it read 10 of 22, 34 times.

## The gap today, measured

Measured on production, 28 Dec 12:13 to 12:40 UTC, live on sprint 131. I used fresh Chromium
contexts in Full at the six windows, read the DOM at 8 s and took screenshots, with the scripts
in my scratchpad (`q131/`).
- **Belief 2's "AI" is only ever 13 px.** At every window, each painted line saying the crew is
  AI is 13 px:
  - from 1024: the caption (y 400 at 1440), the live face's "his AI crew" (y 455) and the foot's
    "129 sprints merged by AI agents" (y 836);
  - at 768 and on phones: the strip's "his AI crew replaced" (y 586 at 390, y 450 at 320).

  The only "AI" set larger is the role, "VP Engineering, AI Platform" (18 to 21 px), which is
  belief 1.
- **13 px is most of the first window.** It carries 1,237 of the 1,647 characters painted in view
  at 1440 × 900 (75%), 76% at 1366 × 625, 78% at 1024 × 768 and 67% at 390 × 664. A skimming
  executive reads the 150 px name, the 21 px role, the 17 px bio, and a large drawing of a boat
  whose meaning is in the small print.
- **Nothing in view says what stops the agents.**
  - The face says "Merged on the checks alone", and the foot says "115 on the checks alone, 14 on
    his own call".
  - What "the checks" are is first said at y 1147 at 1440 and y 1733 at 390 (2.6 screens down), in
    the revisions key: "Gate is CI, his rules and Lens's review".
  - "Keel: his rules" is a 13 px label of 100 px, not a link, and has a 0 × 0 box at 768, 390 and
    320.
  - The rules themselves start on `/crew` at y 1231 at 1440 and y 1527 at 390.
- **The record the keel would print** was re-counted today from GitHub, REST only (`q131/lens.sh`:
  `pulls/N/commits`, then `commits/<sha>/check-runs?check_name=lens`, by each run's title). For
  the 22 aboard at rest (sprints 109 to 130, PRs #191 to #219):
  - "Lens: changes" on 13 planks, 41 runs: 129 9; 121 7; 118 5; 119 and 130 3 each; 112, 120,
    124, 125, 126 and 128 2 each; 109 and 114 1 each.
  - Each of the 22 also has "Lens: ship" runs, the required check it merged under.
  - The 14 "on his own call" are sprints 1 to 36, the last merged 31 Oct (#91). The 94 merged
    since (37 to 130) went on the checks alone.
  - `content/` changed only in the seed, #25 and #98, all the owner's own (`commits?path=content`).

## What it serves

- **Belief 2, in seconds.** It says, at a size that is read rather than found, that AI agents
  build this site. It also says what stops them, the first question a board asks about agentic
  AI.
- **His judgment, visible.** His first Note reads "Human checkpoint on irreversible writes, never
  on reads". The crew runs on the same line, and the page shows it as fact without writing the
  parallel as copy.
- **The brand's idea, finished.** A ship whose planks are all replaced stays itself by its keel.
  The `/crew` keel already says "the keel stays", but `/` never has.
- **Principles 2 and 3.** Every count is GitHub's or the merge records', not the retros' (which
  undercount, and are team-written), so it needs no Owner's pick.
- **Principle 4.** There is one new moment, the keel coming out. The line and the lettering are
  drawing, not motion.
- **Belief 1** keeps everything above the band word for word.

## Sprints, roughly (each leaves the site whole)

0. **Sprint 131 (L, notes).** The choice, then Iris's canvas: the line and the lettered keel at
   the six windows, at rest and live, light and dark, and Off; the open keel at 1440, 1366 and
   1024; the phone's strip and door at 390 and 320. Then my plan and the first contract.
1. **The ship says whose it is (M, Forge; Iris reads).** The display line from 768, the keel
   drawn and lettered with rule 1 in the 2D sheet's HTML (the 3D carries it as it carries today's
   label), and the phone's recomposed strip.
   - The milestone pays from here: if it stopped now, every visitor would still see the change.
   - Rider: at 1024 × 768 the face clips its goal and erases the band's top rule (gap 5 of sprint
     130's demo), which is the same band top.
2. **The keel's record (M, Forge; Probe's oracle).**
   - `merge-record.mjs` (`.crew/sprint/32/`, the crew's path) also records each PR's `lens` run
     titles, backfilled for the 22 aboard.
   - The keel letters the count at rest, from committed records, so the build calls no API.
   - Probe's oracle counts by title, not conclusion.
3. **The keel opens (M, Forge).** `/#keel` as a face with `:target` and no script. Its three doors.
   The rules with their enforcers and records. A rule marks its planks with `:has(:target)`.
4. **The keel comes out (M, Pixel).** The keel's unloft in the chunk.
   - Riders: the newest plank's boxed number cut by a phone band's edge (Later), and a phone's
     first five seconds mid-replay (Later). Both are in the same labels code.
5. **Demo (S, Quill).** Cold reads at the six windows, at rest and live, first visits and
   returns, with and without script.

## Stop rules

- **On the canvas, before sprint 1.** If any of these fails, the milestone doesn't start, because
  without the at-rest half it is the press-only proposal that lost:
  - from 1024 the line is at least 28 px and carries "AI";
  - Full size's floor holds (2× its 20 Dec area at 1440, 1366 and 1024, 1.5× at 390);
  - no word above the band moves;
  - every contact link stays in the window at all six windows;
  - the keel's lettering clears every plank number by Ha's rules;
  - it scores at least 9.0 at 1440 and 8.5 at 390, and beats production at all six windows.
- **Phones.** The canvas may not fit a 16 px line in W8 and F2's 8 px slack (8.1 px at 393 × 659)
  without breaking the 1.5× floor. Then phones keep 13 px, get the door only, and the plan says so.
  The milestone still starts.
- **Sprint 1 reverts** unless my cold read on fresh contexts at 1440 and 390 finds both of these
  on every load:
  - "built by AI agents" read from text of 16 px or more within 5 s;
  - the role and employer within 2 s.
- **A count prints only if it equals Probe's oracle.** Otherwise the keel shows rule 1's words
  alone. A guidance-only rule never appears at rest.
- **The unloft is cut** if it goes over the chunk's budget, reads as a flip card, or delays the
  loft or the replay by a frame. The keel then opens flat, in sprint 3's form.
- **The marks are cut** if 13 marked planks read as texture (sprint 117 saw that at 15).

## Budgets

- 0 B of script on `/` outside the 3D chunk (B2.10).
- The chunk at most +3 KB gzip for the unloft, from its size at sprint 1's start (192,415 B after
  Ld; cap 250,000). There is no override.
- `/`'s HTML at most +3 KB by E23's gzip across the milestone, for the line, the lettering and the
  open keel in both forms. E23 is re-recorded with that reason. Today's live render serves
  34,069 B brotli (251,220 B raw).
- CLS 0, the LCP element still text, INP at most 200 ms on the slow profile, a visible answer
  within 100 ms of a press, and at most 8 draws a frame.
- The contact links' foot within today's budgets: 868.2 at 1440 × 900, 598.1 at 1366 × 625, 751
  at 1024 × 768, 434.3 at 768 × 1024, 662.3 at 390 × 664 and 565.7 at 320 × 568.

## For the owner

- No sprint touches an owner path or edits `content/`.
  - The rules' words are quoted from his files, which `lib/keel.ts` already reads at build.
  - `merge-record.mjs` and the `merge.json` records are under `.crew/sprint/`, which CODEOWNERS
    leaves to the crew.
- No sprint needs an owner answer to start. Every figure is GitHub's or the merge records', so no
  Owner's pick is needed.
- The direction itself is the usual Owner's pick, which can be undone, with the canvas link.

## Out of scope

- Changing any rule or its quote (owner paths).
- Lens's findings as text.
- The layout of `/crew`.
- The makers' marks at 1366 and 1024 (Later).
- Anything above the band.
