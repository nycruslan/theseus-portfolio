# Sprint 110: the plan for "Drawing now" (Quill)

The milestone is Quill's, with Iris's rules where hers were sharper (`decisions.md` 2 and 3):
- the line that moves is the event, and the marks show the run's stage;
- the label is lettering on the sheet, led out from the copper tip like the hull's numbers, never a
  tooltip, pill or glow.

The outcome, what it serves and the stop rules are in `ROADMAP.md` ("Next: Drawing now"). This
file gives each sprint's contents, the kept checks it touches by spec file, the budgets, and what
the canvas must answer before Ga's contract. The checks take a fresh prefix that Probe picks in Ga's
contract, not G or H (`decisions.md` 5). The suite lists 564 tests (141 × 4) on this branch
(`playwright test --list`, 12 Dec).

## The rules every sprint shares

- **The words are the feed's.** No paraphrase, no invented progress. Each word comes from
  `/api/crew`'s answer:
  - the sprint and goal (`run.sprint`, `run.goal`);
  - the `now` line, or a role and its `line`, as the canvas chooses (question 1);
  - the time, from the answer's clock.

  A run's number is checked against the record as today (`sprintOf`).
- **The states:**
  - **live** names the agent at work.
  - **open** says what the run waits for, in `health`'s words, with no agent at work.
  - **resting** keeps today's rest words and, from Gc, the newest plank's marks.
  - **down** is today's sheet exactly: B4.20's "down equals the default server's HTML" holds
    unedited, so the default server, E23's pin and `/trials`' framed `/` don't move.
- **The stale rule:** an answer older than the feed's 10 minutes (`STALE_MS`) is down, as it is
  today. No word reads "now" from an older answer.
- **The places:**
  - **From 1024,** the label sits in the band's clear strip above the hull, inside `[data-plan]`'s
    box. W2 pins that box at [16, 517.109, 1408, 308.953] in live at 1440 × 900, and W16 wants
    every lettering inside it.
  - **Below 1024,** the crew line (`p[data-crew-line]`, `components/crew-line.tsx`) carries the
    live words. It's below 1024, not 768, so tablets take the phone's rule.
  - **`/read`** is read at build and keeps today's words: a document never says "now".
- **Nothing above the band moves,** and every contact link stays at today's foot in every pinned
  window. A phone gains no line: at 320 × 568 the links end at 549.5, so an added 18 px line would
  end at 567.5 in a 568 window, inside phone-ship's 8 px fold margin.
- **Motion:** in Full and Calm the words swap in place. Off, reduced motion's still frame and no
  WebGL keep the server's words with their time, and nothing polls. A swap never moves a box (CLS 0).
- **Budgets:**
  - 0 B of script on `/` outside the 3D chunk (B2.10's 10 B untouched);
  - the chunk at most +4 KB gzip -9 over today's 180,954 B, under its 250,000 B cap;
  - `/`'s down HTML unchanged, so E23 holds;
  - LCP still the h1's text;
  - at most 8 draws a frame (B3.6), and 30 fps on phones while a mark draws;
  - every new word at 13 px or more and 4.5:1 in both schemes;
  - the suite's count held at a multiple of 4, with new checks in the tests each sprint rewrites
    where it can, and shard 2's time read before the label.

## The sequence

**Before any build: Probe's contract mutant** (`.crew/STATE.md`, Contracts). He builds a bare Ga on
a scratch build: a label with fixed words from 1024 and the live words in the crew line below it,
on the live and open fixtures. He runs the unedited suite and names every red in Ga's contract. The
greps below are where I expect it, not a fence.

### Ga (M, Forge): the pen's words, server-rendered, 0 B of script

**Ships:**
- The label from 1024 and the crew line's live words below it, in live and open, from the server's
  read.
- The fit rule and the fallback the canvas settles (question 1).
- The stale rule as above.
- Whether the foot's "In progress" line yields to the label (question 5).

**Touches, assertions kept:**
- `live-layer.spec.ts` (12 tests):
  - **B4.17, copper only while live:** its allowed set gains the label's copper, if the canvas
    gives it any (question 3). Lens accepts this as a narrowed rewrite.
  - **B4.21, the canvas differs only within 5 px of the pencil seat:** kept unedited if the leader
    is drawn in the page, not the canvas (question 4).
  - **B4.22, the first screen in every state:** kept; the label moves no link.
  - **B4.23, server-rendered:** gains the label in its scripts-off list.
  - **B4.24, the sweeps on the layer** (axe, tokens, contrast, overflow): kept unedited, and it
    reads the label for free.
- `sheet-foot.spec.ts`:
  - **K3, the foot's lead line, copper only on "drawing now":** rewritten only if the foot yields
    or the label is copper.
  - **K7, nothing on the first screen moves:** kept.
- `window.spec.ts`:
  - **W1:** the first window on the live, open and resting fixtures.
  - **W2:** the 1440 × 900 live boxes, plan box unchanged.
  - **W16:** lettering inside `[data-plan]`.

  All three are kept unedited if the label stays inside the band.
- `tablet-window.spec.ts`, **W13 and W14** (the fixtures' pass): the crew line from 768 to 1023 on
  the live fixture.
- `phone-window.spec.ts`:
  - **W8:** the links in every phone window.
  - **W12:** the 3D label leaves the copper dot showing, on the live fixture at 1024 and below.
    The new words must not cover the dot.
  - **E2's crew-line clause:** `crewLineRead`, on the live fixture.
- `phone-ship.spec.ts`:
  - **F2:** the links stay.
  - **F4:** at most 51 characters a line below 1024, which now also reads the live fixture.
  - **F6:** the live fixture with sprint 999.
  - **F7:** order and the accessibility tree, where the crew line is named.
- `e2e/ship.ts`: **`CREW_LINE_WORDS`** gains the live words' oracle for the live and open
  fixtures. `e2e/first-screen.ts` stays unedited.
- **The fixtures:** `e2e/fixtures/crew/live.json`'s `now` reads "Briefing Probe on the fixtures,
  then the harness." It has no agent's name, while production's does ("Quill is …. One other is at
  work too."). Ga's contract adds a fixture shaped like production's, with lines of 46, 75 and
  101 characters (the range measured below).

**Adds:**
- The words equal the oracle's in live and open, and are absent in resting and down.
- The label is inside the band and clear of every plank number and leader at every pencil seat
  (question 6). Probe sweeps the 22 seats on fixtures, as for the pencil's seats in sprint 41.
- The links don't move at every pinned window, and CLS is 0 across a state switch.

### Gb (M, Pixel with Forge): live while you look

**Ships:**
- The chunk polls `/api/crew` every 30 s on `/` only, while the run is live or open and the tab is
  shown, as `/crew` does (B4c). It stops on hidden, in Off and once the run has ended.
- It swaps the words in place.
- A server render that reads down while the answer is live (the prerender after a quiet spell,
  B4c's open note) takes the live words at the first poll.
- The chunk is shared with `/log` and `/crew`, so its poll is keyed to `/`.

**Touches:**
- **`live-layer.spec.ts` B4.23,** "with WebGL on the same 3D chunk": rewritten to "the 3D chunk
  within the milestone's +4 KB", for Lens with this reason. Its WebGL-refused clause (the same script
  files and bytes) is kept unedited.
- **`read.spec.ts` B2.10** and **`crew-live.spec.ts`** (`/crew`'s poller, its 16,384 B budget,
  B4.25 to B4.32): kept unedited. If the poller's code is shared, `/crew`'s bytes are measured.
- **Stillness reads** (B4.21's 0 frames in 2 s, B3.16, B3.23, W11, W17): kept, since a word swap
  draws no WebGL frame and the first poll is at 30 s. A poll at load for the stale case is the one
  exception, measured against them (question 8).
- **The `/log` and `/crew` specs that mount the chunk** (Y18's frames and bytes, the crew-model
  specs): they must see no poll.

**Adds**, on `page.clock` (crew-live's method, 10 fake minutes in a few real seconds):
- the swap within one poll of the fixture's change;
- no poll while hidden, in Off or after rest;
- live to resting while you look gives today's rest words;
- CLS 0 through each swap.

### Gc (M, Pixel): the plank drawn by its run

**First:** read the Studio's live and resting answers for how many moments each carries. The site
keeps 10 of a live run (`MAX_MOMENTS`) and up to 60 of a resting replay. That sets the mark rule.

**Ships:**
- One mark per moment on the pencil plank, with the copper tip at the newest.
- At rest, the newest plank's marks in ink, in resting only, never in down.
- What a mark is (a tick, a scribed station, a hatch stroke) is Iris's. It follows the plank's
  curve and is never a dot row or a progress bar.

**Touches:**
- **`live-layer.spec.ts` B4.21:** kept, if the live marks stay within the pencil plank.
- **`hull-replay` and `ship-moment` specs:** Fb's replay ends before the rest marks show.
- **`plan.spec.ts` and `wash.ts`:** if the 2D drawing draws marks for Off.
- **`model-landing.spec.ts` B3.6:** the draws.

**Adds:** marks equal to the answer's moments in kind and count, at live, resting and 10 or more
moments.

### Gd (S, Pixel): a merge while you look

**Ships:** when the poll reads the run merged (resting, with `last.sprint` equal to the pencil's),
the pencil plank inks in its seat with Fb's refit for one plank. The foot's count and the key's
newest row say one more, until the deploy that follows serves the same from the records.

**Touches:** `sheet-foot.spec.ts`'s record line (B4.22's N, G and O), on a live-to-resting switch.

**Cut** if the inked seat or the count could disagree with the next deploy (the pencil keeps a
merged sprint's own seat, sprint 34's rule).

### Ge (S, Quill, notes only): the demo

On production, in real time, at 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664 and 320 × 568:
- once during a live run, the words against `/api/crew` within one poll, changing at least once
  in 90 s;
- once at rest;
- a cold five-second read asking "who is building this, and what are they doing?".

## Measured for this plan (production, 12 Dec)

The feed's `now` lines over 5 minutes (`now.mjs`, my scratchpad) ran 72 to 101 characters whole,
with "One other is at work too." on each. Their first sentences ran 46 to 75, and only 1 of 8 was
within 51. So at the phone's 51-character cap with a names-only fallback, a phone would show the
fallback about 7 times in 8.

## What the canvas must answer before Ga's contract

1. **The words below 1024.** Atlas's rule falls back to names only past 51 characters, which the
   measure above makes the usual case. The canvas picks one, with its frames at 390 × 664 and
   320 × 568:
   - (a) the role's own `line`, the short command description ("Quill: List non-log sitemap URLs",
     25 characters of line);
   - (b) the live words take both of the crew line's lines while live, so the dated count waits
     for rest;
   - (c) names only as the usual phone case.
2. **The words from 1024:** `now` whole (up to about 101 characters, so two lines in the strip), its
   first sentence, or the role form. Whatever is chosen is read verbatim, never clipped mid-word.
3. **Copper or ink.** Copper means "live now" (the redesign's call 2), so copper words widen B4.17's
   and K3's allowed sets. Ink words with a copper tip widen nothing.
4. **The leader** is drawn in the page's layer, not the canvas, or B4.21's "within 5 px of the
   pencil seat" changes meaning. It must leave W12's copper dot showing.
5. **The foot's "In progress" line** stays (two mentions in one window) or yields to the label
   (K3 is rewritten).
6. **Every pencil seat.** The pencil walks the hull one seat a merge (`ORDER[i mod 22]`), and today
   it's at the stern. The canvas draws the rule for a bow seat and a seat low near the keel too.
   The clear strip measured 74, 63, 66 and 58 px at 1440 × 900, 1366 × 625, 1280 × 720 and
   1024 × 768, and the label is 38 px.
7. **A link or not.** The pencil row in the revision block already links to `/crew`. A link in the
   label adds a Tab stop in live and open, while keyboard.spec's 37 stops are read on the down
   server and don't move. The Studio's run page (`run.studio`) is the other candidate.
8. **The time** shown: the answer's `asOf` or the run's `lastEventAt`. Also whether Gb polls once at
   load when the server's render reads down, at the cost of the stillness reads' first 2 s.
9. **The open state's words**, with no agent at work: `health`'s line, or the pencil row's
   "waiting for his call".

## Open, not the canvas's

- **The Studio's moment counts** (Gc's first step). Read the Studio's repository read-only, or
  production's answers at rest and during a run.
- **Vercel's edge-request usage** from a poll on `/`. `/api/crew` answered from the edge cache
  (`HIT`), and the feed read revalidates at 30 s, so the Studio's load is unchanged. The plan's
  usage is the owner's to read; it's not a pick.
