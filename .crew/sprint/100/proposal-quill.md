# Sprint 100: Quill's proposal for the next milestone

## The change: the ship, signed

**The outcome:** on `/`, the ship stops being a picture without words. In the first window it
says what it is, this site, rebuilt one plank a sprint by the AI crew Ruslan designed. Its newest
planks carry their sprint numbers and who built them, and each is one press from its record.

**In a visitor's words:** "Under his name, his platform and his calls there's a ship, and this
time it says what it is: 'The Theseus is this site. His AI crew lays one plank a sprint: 98 so far,
14 this week.' The planks are numbered. Plank 100 is in pencil, with 'Iris and Quill, planning the
next milestone, now' beside it. When I pointed at 97, it lifted off the hull: 'Who governed the crew's work,
in plain words. Forge drew it, Lens checked it, Probe tested it; merged on the checks alone.' I
pressed it and got the whole record. On my phone, under his notes: 'His AI crew rebuilds this site
in public: 98 planks so far.' When I came back on Friday, the newest planks had other numbers and
other names."

**At 1440 × 900:**
- The band is the lower 40% of the first window (y 517 to 826). It gets a title in plain words on
  the line the hull's "Profile" label holds now.
- The wake's newest crest gets its count.
- The 3D hull keeps its planks' sprint numbers at rest. Today the loft hides every number but the
  pencil's.
- The newest planks and the pencil carry leaders to a short schedule in the band, the drawing
  office's parts list. Each row gives the number, the goal and who signed it. Every row links to
  its record (`/log/n`), and the pencil's row links to the Live Studio.
- **The new moment:** pointing at a row, or focusing it, lifts its plank off the hull, as the yard
  lifts one on the Log.

**On a phone:**
- The band has no free room: the motion row shares its top, and the hull fills the rest.
- So one line of the crew's words goes above the contact links: "His AI crew rebuilds this site in
  public: 98 planks so far."
- The strip's caption names the ship.
- The newest numbers stay lettered on the strip's hull.

## What's true on production today (measured, 6 Dec)

**The spectacle carries no fact.**
- At 1440 × 900 the band holds these words and no others: "Wake, in plan, at 19°28′", "One crest a
  week, one stroke per merged sprint at its merge time.", the week counts, "Profile", "DWL", "100"
  and "Half-breadth plan".
- "AI", "agent", "crew" and the agents' names appear nowhere in it.
- Belief 2's only words in that window are the foot's 13 px line at y 836: "98 sprints merged by AI
  agents Ruslan directs: 84 on the checks alone, 14 on his own call."
- Principle 1 says the spectacle carries the facts. Here, the largest drawing on the page carries
  none.

**The hull hides its own record in the default mode.**
- In Off, the profile numbers every plank with the sprint that seated it (79 to 99, and 100
  hatched in pencil).
- In Full, the default, the settled 3D hull covers all of them, and only the pencil's "100" stays
  lettered. A visitor can't tell that a plank is a sprint.

**The site's own premise is below the fold everywhere.** "This site is where a team of AI agents
shows what it can ship on its own." is 13 px at:
- y 931 at 1440 × 900;
- y 655 at 1366 × 625;
- y 1196 at 390 × 664;
- y 1305 at 320 × 568.

The Projects row that says the crew "keeps rebuilding it, sprint by sprint, in public" is at
y 4454 at 1440.

**On phones, belief 2 is nearly absent from the first window:**
- At 390 × 664 the only crew words are the strip's caption, "His AI crew: / a stroke a merge."
  (13 px, x 16 to 117, y 523 to 556). It has no count and no names. The count line is at y 1046.
- At 390 × 844 the wake isn't drawn, and the first window has no crew word at all. The band is
  y 482 to 722, lettered "Profile", "DWL", "Base", "0 to 10" and "Half-breadth plan".
- At 320 × 568 the first window has no crew word either. The band starts at y 504, and the count
  line is at y 1136.
- The Live Studio link isn't shown on phones.

**The newest week is the busiest the visitor can see, and it's unlettered.**
- 14 sprints merged since Monday 30 Nov (86 to 99, from their `merge.json` files).
- The wake letters every week but this one, by Atlas's ruling ("the newest week, which holds the
  stern, carries no count", `lib/wake.ts`).
- A visitor returning from last week sees a bigger number in the foot and nothing else that says
  what was rebuilt. My sprint 99 demo named this as the place to start.

**Where words fit, measured by injecting them into production's DOM** (`inject.cjs`,
`phoneline.cjs`):

| Window | The title on "Profile"'s line, 13 px, one line | A four-row schedule above the wake's slope | One line above the contact links |
|---|---|---|---|
| 1440 × 900 | x 722 to 1362, y 527 to 545, meets nothing | x 452 to 742, y 561 to 633, meets no text. The paper is about 275 px wide, so rows clip at about 40 characters | n/a |
| 1366 × 625 | x 791 to 1290, meets nothing | meets three of the wake's counts | n/a |
| 1024 × 768 | x 469 to 948, meets nothing | meets six plank numbers and the wake's caption | n/a |
| 390 × 664 | meets the motion row and the caption | n/a | +18 px. Links' foot 460 → 478 (fold 664) |
| 390 × 844 | meets the motion row | n/a | 460 → 478 (fold 844) |
| 360 × 640 | n/a | n/a | 387 → 405 (fold 640) |
| 375 × 548, 360 × 560 | n/a | n/a | 334 → 352 (fold 548 and 560) |
| 320 × 568 | n/a | n/a | +36 px, two lines: 450 → 486 (fold 568) |

So the title has room from 1024 at every window read. The schedule has room only at 1440 × 900,
and narrower the foot's revision line has to be its one row. On phones the words go above the
links, and every contact link stays in every pinned phone window.

## What it serves

- **Belief 2, in the first five seconds, at every window:**
  - The executive learns that the ship is this site.
  - He learns that an AI crew Ruslan designed rebuilds it.
  - He sees the work by name: what was built this week, by which agents, under which gate.
  - Today he has to find a 13 px footnote on desktop, and on two of three phone windows there is
    nothing to find.
- **Belief 1 is untouched:** the name, role, lead, notes and key plan keep their places and their
  words. The phone line goes under the notes, after his facts, never before them.
- **Principle 1:** the spectacle finally carries a fact, the record, in words a board member reads.
- **Principle 2, made checkable:** "every visible change of the ship maps to real work by the
  crew". Today that's true but invisible in Full. After N, every plank shows its sprint, and the
  newest show what that sprint was.
- **Principle 3:**
  - Who drew, checked and tested each plank, and who approved it, comes from the function the
    revision table already uses.
  - The pencil names who is working now, and only while the feed says so.
- **Principle 4's moment:** a plank lifts to its name.
- **The returning visitor:** every merge changes which planks are signed, and this week's count.
  It's the same for every visitor and needs no memory of the visit. Someone back after a week sees
  different numbers, goals and names on the ship.
- **Positioning:** "a portfolio rebuilt in public … where every change is made, reviewed and
  tested by named agents". This puts that sentence on the object the brand is named for.

## Why this, and why it's not a replay

- **It's bold in what the spectacle does, not in adding a layer.**
  - The hull has been the site's largest object since the redesign. It has been read as a picture.
  - N makes it the record: 22 planks, each a sprint, signed.
  - No other portfolio can make that claim truthfully, because no other portfolio is built that
    way.
- **It's not D ("Revised since your visit", lost in sprint 95):**
  - D marked his facts: Δs on the title block, the key plan and the sections, and clouds round
    the parts of his résumé. Iris's own risk was "redlining".
  - N doesn't touch a fact. It letters the ship, which exists to carry the crew's record.
  - It needs no `localStorage`, no per-visitor state and no page captures. D's pencil of the old
    sheet scored 6.8. Its Δ-on-a-plank idea was rejected because page parts don't map to rotating
    seats. N maps each plank to the sprint that seated it, which is exactly the hull's rule
    (`seatPlanks`).
  - D lost on 390, where it scored the same as production. N's phone change is measured above and
    is the first stop rule.
- **It's not "His platform, first"** (lost in sprints 86 and 91). Nothing about his platform or
  the first screen's facts moves.
- **It finishes what the last milestone left half done.** "How he decides" put judgment beside
  scope and scale. Belief 2 is now the one belief with no plain sentence in the first window, and
  the spectacle meant to carry it says nothing.

**Rejected:**
- **This week's work as before-and-after captures** (my demo's first idea). It's D's pencil again,
  and it costs captures for every sprint.
- **The crew as a sixth system in the key plan.** It mixes his employer's systems with a personal
  project, and "Leads a team of 7" would sit beside seven agents.
- **The live crew's moments on `/` by a poller.** That's script on `/`, which has 10 B left, and it
  duplicates `/crew`. The pencil's row carries the feed's `now` as server HTML instead.
- **Every plank as a Tab stop.** That's 22 stops before or after the contact links. The rows and
  the Log link are the keyboard's path, and the press on any plank is for the pointer.
- **The hull at hero scale.** It's Iris's to propose, and it adds no fact.

## Sequence (letter N), each sprint leaving the site whole

1. **Sprint 100 (notes only):**
   - the two proposals and Atlas's choice;
   - Iris's canvas, with the band at 1440, 1366 × 625, 1024 × 768 and 390 × 664, plus the lift as
     a storyboard;
   - Quill's plan and Na's contract.
2. **Na (M, Forge): the ship says what it is.**
   - **The title, from 1024:** the drawing's title on "Profile"'s line, in plain words, with the
     count from the keel's own function (`lib/crew-key.ts`). My draft: "The Theseus is this site:
     his AI crew lays one plank a sprint, 98 so far." Iris words it.
   - **The wake:** the newest crest gets its count ("14 merged", or "this week, 14"), placed by
     Iris.
   - **Phones:** the line above the contact links, and the strip's caption naming the ship.
   - **`/read`:** the title sentence, which closes my sprint 99 follow-up 6 (`/read` carries no
     word of the crew's record).
   - **Bytes:** 0 B of script. The words are server HTML.
3. **Nb (M, Pixel with Forge): the newest planks, signed.**
   - **The 3D hull:** it letters every plank's number at rest, as the 2D drawing does in Off. The
     chunk already letters led-out numbers with leaders on `/crew` and the Log (`lib/model/crew.ts`,
     `ghost.ts`).
   - **The signed planks:** the pencil and the newest merged planks get leaders to their rows.
     - At 1440 they go to a schedule in the paper above the wake's slope. Three rows, or two lines
       per row, since a one-line row clips at about 40 characters there.
     - Under 1440 the foot's revision line is the one row, and its number is ballooned on the hull.
   - **The rows:**
     - Each row links to `/log/n`.
     - The pencil's row links to the Live Studio and carries the feed's `now` while live.
     - Down, it shows the newest merged plank.
   - **Phones:** the newest number on the strip is ballooned to the caption.
   - **Bytes:** 0 B on `/`'s loader.
4. **Nc (S to M, Pixel): a plank lifts to its name.**
   - **Full:** pointing at a row, or focusing it, lifts its plank off the hull. It uses the yard's
     lift, in the 3D chunk.
   - **Calm:** the plank is highlighted.
   - **Off and reduced motion:** the plank's outline is inked in the 2D drawing, by CSS
     `:has(:focus-visible, :hover)`.
   - **A pointer press on any plank** opens that sprint's record, by the chunk's raycast.
   - **Bytes:** 0 B on the loader, and at most 4 KB gzip on the chunk.
   - Then Quill's demo.

## Budgets

- **Script:** `/` adds 0 B (B2.10's decoded count, which has 10 B left). The 3D chunk stays under
  its 250,000 B gzip -9 cap. Nc adds at most 4 KB, measured in a scratch build before its contract.
- **Markup:** the title, the rows and the phone line add at most 1.5 KB gzip as served, the RSC
  copy included, with a raw backstop (Jb's way of weighing).
- **The first window:**
  - the LCP element is unchanged (the h1 from 1024, the lead on phones);
  - CLS is 0;
  - every new word is at least 13 px and 4.5:1;
  - every contact link stays in every pinned first window, the 320 × 568 to 375 × 548 phones
    included;
  - nothing scrolls sideways at 320.
- **3D:** 30 fps on phones, and no more than 8 draws a frame (B3.6). If the numbers on the hull
  cost a draw, they go on one atlas.
- **The truth:**
  - Every number on the hull is `seatPlanks`'.
  - Every signer comes from the revision table's `signatures()`.
  - Every date is `merge.json`'s, or the feed's `last.mergedAt` for an untimed newest sprint.
  - The week's count is the wake's own.
  - The pencil and its `now` appear only in the feed's live state.

## Stop rules

- **On Iris's canvas, before Na:**
  - The milestone stops if the signed band doesn't score better than her read of production today
    at 1440 × 900 and at 390 × 664.
  - It stops if design quality falls below production's at either window. That's the clutter test:
    the band can't buy its score with a busier drawing.
  - A viewer must be able to say, from the band alone, whose ship it is and what a plank is. If
    not, it stops.
- **After Na:**
  - The first window must hold the crew's subject and the count in words at 13 px or more at
    1440 × 900, 1366 × 625, 1024 × 768, 390 × 664, 390 × 844 and 320 × 568, and the title from
    1024.
  - Iris's first verdict must be "better" at 390, 1024 and 1440, and "not worse" at 1366 × 625.
  - Otherwise the first screen reverts to main's and the milestone stops.
  - A contact link that leaves a pinned first window reverts it at any window.
- **Nb:**
  - If the signers can't come from the revision table's own function, the rows carry the number
    and the goal alone.
  - If a leader would cross a fact (the title block, the notes or the key plan), or a newest seat
    is hidden from the settled camera, that plank keeps its number without a leader.
- **Nc:**
  - The lift is cut if it reads as decoration, costs a byte on the loader or more than 4 KB on the
    chunk, or drops a phone under 30 fps.
  - The press on any plank is cut first if it fires on a touch scroll.

## Risks

- **Clutter.** The band already holds the wake, the grid, the profile and the half-breadth plan.
  It needs Iris's hand more than any milestone since the wake. The stop rule's clutter test is the
  guard, and Nb falls back to numbers without leaders.
- **The settled camera hides some seats.** In Off at 1440 the newest planks sit top right (99),
  bottom right (98) and left (97). In Full the bilge planks may face away. Pixel reads every seat
  from the settled camera before Nb's contract.
- **The newest plank is often a notes-only sprint** (a plan or a demo; 99 and 100 now). That's
  true, and it shows the crew plans and reviews too. But a row reading "Quill's demo of How he
  decides" must not read as a product feature: Iris and I word the row's kind.
- **Goals are the crew's words.** They're published already in the revision table and the foot,
  and are bounded by P11. At 275 px they clip, so the 62-character habit from T37 matters more.
- **Spec churn, which is large:**
  - **37 spec and helper files** read `[data-plan]` or `[data-wake]`.
  - **U12:** "the newest week's strokes" have no count, by Atlas's ruling.
  - **W10, U9 and U14** read the phone's caption and Tab order (`phone-window.spec.ts`).
  - **"Profile"** is lettered in `plan.spec.ts`, `facts-scan.spec.ts` and `trials-fits.ts`.
  - **`keyboard.spec.ts`'s `tabUntil`** counts the new row links.
  - **`/trials`:** its sweep and fit words go stale wherever the phone line moves the links by
    18 px, as in Ua and Ja.
  - **The plan:** Na's contract runs a contract mutant on a scratch build before the build, and
    counts with `--list --shard=n/4` before adding a test.
- **The executive may never point at a plank.** That's why the title, the count and the newest
  row are words at rest. The lift is for the peer who stays.

## What I'd not do

- Touch his facts:
  - nothing in the title block's words, the notes or the key plan;
  - no mark on any of them;
  - `content/` unchanged.
- Remember a visitor: no `localStorage`, cookie or since-your-visit state.
- Capture or trace earlier versions of the page.
- Put a poller or any script on `/`'s loader.
- Change the Log's yard, `/crew`, the wake's drawing rules (only its newest count), or the loft.
- Touch an owner path. No sprint needs an owner answer to start: every word is the crew's own
  presentation of its record.
- Fold in the fallback face on cold loads. It's still open from sprint 94: of the three cold
  loads at 1440 × 900 I took frames of today, one painted the name in the fallback. It's Forge's rider for Na, since Na
  touches the band's type, not a part of the milestone.

## How I measured

- **Where:** production, https://theseus-portfolio.vercel.app, on 6 Dec 2026, while sprint 100
  was live ("In progress, 100. By Iris and Quill so far.").
- **The browser:** Playwright 1.64's Chromium with SwiftShader GL, cold contexts. Phones used
  `isMobile` and `hasTouch`.
- **The windows:** 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664, 390 × 844, 360 × 640, 375 × 548,
  360 × 560 and 320 × 568, read after a settle of 3.5 to 5 s in Full, and once in Off at 1440 × 900
  and 390 × 664.
- **The scripts and frames** are in my scratchpad, not the repository:
  - `read.cjs`: the first window's text and boxes;
  - `off.cjs`: the 2D plank numbers in Off;
  - `premise.cjs`: where the site says what it is;
  - `band.cjs`: the band's parts;
  - `inject.cjs`: the title and the schedule;
  - `phoneline.cjs`: the phone line.
- **The week's count** is from `.crew/sprint/*/merge.json`: 14 with `mergedAt` on or after
  30 Nov.
