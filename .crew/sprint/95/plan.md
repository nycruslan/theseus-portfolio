# Sprint 95: the plan for "How he decides" (Quill)

Atlas chose this milestone over Iris's "Revised since your visit" (`decisions.md` 1). The build
follows Iris's direction (`direction-iris.md`, canvas https://claude.ai/artifact/AmxCP9hSYam51hrmhhywur).
Ja's contract is `first-contract.md`. The checks are J1 onward, numbered across the milestone.

## The outcome

A hiring executive on `/` reads Ruslan's name, role and lead. Then, in the same first window, he
reads five of Ruslan's own decisions, one per system, each one press from its reason. The foot says
how the crew that builds the site was governed: "93 sprints merged by AI agents Ruslan directs: 79
on the checks alone, 14 on his own call."

Today none of the 16 Key decisions in `content/work.ts` appears on `/` at any window, or on `/read`
(both read on production, 5 Dec).

**What it serves:**
- **Belief 1:** judgment, the third thing PRODUCT.md's executive asks for, beside the scope and
  scale.
- **Belief 2:** who approved the crew's work, in plain words.
- **Principles 1 and 3:** every note is his lead, character for character, and every count is the
  record's.
- **Principle 4:** the moment is Jc's, a note carried to its place on the drawing.

## The sprints

- **Ja (M): his calls in the first window.**
  - Five notes go under the lead where the key plan stands in one column (1440 × 900's layout).
  - They go as a "Note" line in each key-plan row where it stands in two columns (1366 × 625's).
  - On phones they go above the contact links. Where five don't fit, the flagship's note stands
    alone.
  - Each note links to `/work/<slug>#decisions`.
  - `/` adds 0 B of script, and the contact links stay in every pinned window.
  - **Stop rule:** Iris's first verdict must read Ja better than production at 390, 1024 and 1440,
    and not worse at 1366 × 625 (`decisions.md` 3). If not, the first screen reverts to main's and
    the milestone stops. A contact link leaving a pinned first window reverts it at any window.
- **Jb (M): the record on the same terms.**
  - **The count line** becomes "N sprints merged by AI agents Ruslan directs: G on the checks alone,
    O on his own call."
  - **The foot's lead line goes into plain words,** in each feed state. Iris drew the down state
    as "Newest, 94: the record inks in. Drawn by Pixel, checked by Lens, tested by Probe, merged on
    the checks." The goal's short form is Jb's contract to settle against the retro's goal.
  - **The phone wake's caption** names its subject: "His AI crew's merges: / a crest a week."
    This closes sprint 94's gap.
  - **U15's weight** is settled before about 29 Jan, when `[data-wake]` passes 32,768 B. My call is
    to weigh it compressed, as a visitor pays for it, unless Forge measures that dropping the
    duplicate RSC copy is cheap.
  - **`/read` carries the five notes** under the lead, so the page view keeps every fact `/`
    shows.
  - **The tall-phone wake** (390 × 844, 412 × 780) rides only if it fits. Otherwise it stays open.
  - **Stop rule:** if the two counts can't come from one function shared with `/crew`, the count
    line stays as it is, and Jb ships the rest.
- **Jc (S): the call, traced to its drawing.** A press on a note opens its case study, and the note
  lands on its own place there, carried by a cross-document view transition in CSS, as in Gc.
  - **The first call (Iris's):** it lands either on the note beside its stage on the plate
    (`lib/plate.ts`'s `NOTED_ON`), or on its item in Key decisions with its reason.
  - Whichever one wins must land in the first window at 1366 × 625 and 390 × 664. The href follows
    the landing.
  - The move plays where Gc's does: where the plate draws across, in windows at least 768 tall.
    Calm, Off and reduced motion get a plain navigation.
  - **Stop rule:** the move is cut if it reads as decoration or costs a byte of script on `/`. It's
    also cut if the landing falls below the fold at 1366 × 625 or on a phone, as Gc's did
    (`.crew/sprint/90/demo.md`).
  - Quill's demo reads the first five seconds at every window.

## The count, traced (Jb's promise)

- **Where the count comes from:**
  - `/crew`'s line is `Approvals` in `components/keel.tsx`. It counts `readSprintLog()`'s entries
    whose `ownersCall` is true.
  - `ownersCall` is `needs-owner` in the retro's `outcome` (`lib/sprint-log.ts:243`).
  - `/`'s foot counts the same `readSprintLog()` entries for "N sprints merged"
    (`components/foot-record.tsx`, `crewCount`).
- **The numbers today:** 93 retros, of which 14 carry the token: sprints 1, 2, 7, 9, 10, 12, 15,
  22, 23, 25, 28, 30, 31 and 36. That makes 79 / 14, matching `/crew` on production.
- **Why the token can be trusted:** the merge-record step exits 1 naming any merged sprint whose
  squash touched an owner path without the token (`.crew/STATE.md`, "The merge records").
- **What Jb's contract does:** it moves the owner count into one exported function that both
  `/crew` and the foot call, so the two can't disagree. B4.22's count line is rewritten with the
  same assertions.
- **The caveat:** production's newest retro counts before its `merge.json` lands. That's true of
  today's count too.

## The calls I made

1. **The phone rule is keyed to height as well as width.**
   - Iris's rule: five notes from 360 wide, the flagship's alone below.
   - Two pinned phones are shorter than 320 × 568, the window she cut: 375 × 548 and 360 × 560.
   - With my 18 px pitch, five notes end the links at y 474 in both, against y 402 with one note.
     Iris's 24 px pitch added 50 px at 390 × 664 (links at y 483, against my 433). On that
     evidence five would end them about 24 px above the fold at 375 × 548, as close as 320 × 568.
   - So five go only where the links then end at least 40 px above the fold in the suite's
     headless shell. I suggest `(min-width: 360px) and (min-height: 600px)`. Ja's sweep confirms it.
2. **The laptop placement follows the key plan's layout, not the width.**
   - The row line costs the band, with the links unmoved at every window:
     - 25 px at 1366 × 625 and 29 px at 1366 × 595;
     - 9 px at 1280 × 720 and 15 px at 1280 × 680;
     - 0 px at 1536 × 715 and 1440 × 700.
   - **1024 × 768:** the notes under the lead cost the band 61 px, and in the rows 90 px. The links
     don't move either way. This window is Iris's to choose, since her after-Ja rule needs
     "better" there.
   - **1024 × 640:** the key plan follows the sheet, so notes in the rows land at y 804, under the
     fold. Five notes under the lead push the links to y 667, out of view. So the flagship's note
     stands alone under the lead: the band gives up 50 px and the links stay at y 623.
3. **Exactly one placement is rendered at any window,** with the others `display: none`. So each
   note is one Tab stop and one accessible link, in the reading order of its placement:
   - before the contact links under the lead and on phones (Iris's rule);
   - right after its system's link in the rows.
4. **The windows the canvas didn't draw are swept before Probe pins them** (`first-contract.md`).
   Iris draws none of them now.

## The owner's pick

The choice can be undone, so the crew builds J in the meantime. The options are:
- J (recommended);
- D, "Revised since your visit", which is on the canvas but cut by Iris's own rules;
- today's first screen.

He can also switch any note to another lead of the same study. Iris's alternates are "Cost
dashboards are public." and "Observability is mandatory, not optional."

No sprint needs an owner answer to start, touches an owner path or edits `content/`.

## Risks

- **The phone strip at 390 × 664** moves to y 511–657 (Iris), 7 px from the fold. The wake's
  phone checks there are read first in Probe's bare run.
- **1024 × 768 isn't on the canvas,** yet the after-Ja rule needs "better" there. Ja's sweep frames
  it for Iris before the build settles it.
- **The markup.** Two placements put each lead in the HTML up to four times, with the RSC copy
  included. J7 bounds that.
- **The specs:**
  - B2.3 and `tabUntil` (32 stops) grow;
  - G12 reads every `a[href]` in a row;
  - T4's sweep goes stale the day `/` moves.
  - So Probe's bare run comes before any edit to `e2e/` (`first-contract.md`).
  - The suite has 496 tests in 75 files (`playwright test --list`, today). That's 124 per shard,
    so count with `--list --shard=n/4` before adding a test.
