# Sprint 110: Quill's proposal for the next milestone

## The change: drawing now

**The outcome:** a visitor who lands on `/` while the crew is at work sees the work happening on
the ship. A copper pen sits on the pencil plank, and beside it, in the crew's own words, is who is
at work and what they're doing now: "Sprint 110 · Quill is reading production at four windows ·
07:21 UTC". The line changes while they read, about every 30 s. The pencil plank gains one mark for
each real step of the run (a ticket, a contract, a verdict, the gate), and the visitor watches a
plank being drawn by AI agents. At rest, the newest plank keeps its run's marks in ink, with when it
merged and who approved it. A returning visitor never lands on the same `/` twice during a run.

## The gap, measured (production, 12 Dec, 07:10 to 07:25 UTC, serving #191 at c0f4642)

- **`/` never says what the crew is doing, and it doesn't change while you look.**
  - At 1440 × 900, `/` sent 0 requests to `/api/crew` in 93 s, and its live words were identical
    at the end.
  - Meanwhile the feed's `now` line changed 7 times in 5 minutes (`now.mjs`, polled every 10 s),
    for example "Iris is rewriting the sketch's plank" and then "Quill is fixing pencil
    selector…". Its moments stayed at 5 throughout.
  - `/crew` polls every 30 s (2 polls in 60 s) and shows each agent's line. `/` shows none of them.
- **What `/` says about now is a 13 px foot line:** "In progress, 110: Plan the next milestone. By
  Iris and Quill so far. ● drawing now". It names who, never what.
  - It sits at y 855 at 1440 × 900, y 585 at 1366 × 625, and y 726 at 1024 × 768.
  - At 390 × 664 it is at y 1151 (1.7 screens down), and at 320 × 568 at y 1152 (2.0 screens). The
    phone's first window has a hatched "110" with a copper dot (y 454 at 390 × 664) and no word for
    it.
- **Belief 2 is set in the page's smallest type.** Every phrase in the first window that names the
  AI crew is 13 px: the caption, the phone's crew line (muted, rgb 85 92 97) and the foot. The name
  is 150 px at 1440 and 60 px at 390. The site's one claim no neighbour can copy is the one a
  five-second read is least likely to take in.
- **How often a visitor could see it:** runs were in progress for 5,400 of the 13,386 minutes from
  3 Dec to sprint 109's merge, or 40.3% (the retros' `minutes`, sprints 86 to 109). So two visits
  in five land during a run, and today those visits see a frozen foot line.

This is not B4 again. B4b (sprint 34) drew the pencil plank and the copper tip, which say only that
a run is open. B4c made `/crew` live. Principle 3's "what it's doing" has never reached `/`.

## As a visitor sees it

- **From 1024, during a run:** the copper tip gets a leader to a two-line, 13 px label in the
  band's clear strip above the hull. The first line carries the sprint and its goal, the second the
  agent and their line, with its UTC time. It links to `/crew`, with the Studio's run page one
  click on.
  - **The room, measured:** the label is 234 × 38 px. Between the band's top and the hull's
    highest painted point there are 74 px at 1440 × 900, 63 at 1366 × 625, 66 at 1280 × 720 and
    58 at 1024 × 768 (each band top is the caption's top less its 13 px inset).
  - Injected over the pencil's number (`inject.mjs`), it touched no text at those four windows. At
    1366 it crossed the sheer, so it belongs in the strip. Iris places it.
- **Below 768, during a run:** the crew line under the ship becomes the live line: "Now, Quill:
  reading production at four windows".
  - **The fit, measured:** a 41- and a 49-character line each held one 18 px line at 390 × 664,
    375 × 548, 360 × 640 and 320 × 568. The contact links' foot stayed at 640.9, 510.4, 558.6 and
    549.5.
  - **The cap:** 51 characters, my sprint-105 measurement. Agents' lines run to about 140 (B4c's
    note), so a longer one falls back to "His AI crew is at work now: Quill and Iris."
- **At rest (60% of visits):** the newest plank carries its run's marks in ink. The words are
  today's rest line ("Newest, 109 … merged on the checks alone").
- **Off, no WebGL, no script:** the server's words, with their time and no polling. A `now` older
  than the feed's 10-minute stale rule is never shown as now.

## What it serves

- **Belief 2, as evidence in seconds.** Agents he directs are rebuilding this page as you read it,
  and you can see what they're doing. Nobody can truthfully copy that.
- **Principle 3's missing part.** "What it did" is the record, and "who approved it" is the keel.
  "What it's doing" has never reached `/`.
- **"One experience":** the portfolio shows the crew at work from the Studio's data, and the label
  is the door to the Studio's live run.
- **Principle 4:** one new moment, the plank drawn by its run. The copper tip already exists; it
  gets its words and its marks.
- **Belief 1 and principle 1 are untouched:** nothing above the band moves at 1024 and up, and on
  phones the new words replace the crew line's words rather than adding a line.

## Sequence (letter G), each sprint leaving the site whole

1. **Sprint 110 (notes):** the proposals and Atlas's choice; Iris's canvas (the label at 1440,
   1366 and 1024, the phone line, rest, Off, and the mark); Quill's plan and Ga's contract.
2. **Ga (M, Forge): the pen's words, server-rendered, 0 B of script.**
   - The label from 1024, the phone's live line, the fit rules and the fallback.
   - The stale rule, and the same words in Off and `/read`.
   - Ga's contract measures 768 to 1023 and says whether the foot's "In progress" line yields to
     the label.
3. **Gb (M, Pixel with Forge): live while you look.**
   - The 3D chunk polls `/api/crew` every 30 s while a run is live and the tab is shown, as `/crew`
     does. It swaps the words inside a fixed box (CLS 0).
   - A run that ends while you look turns to the rest words.
   - It also corrects the stale prerender after a quiet spell, B4c's open note on `/crew`.
4. **Gc (M, Pixel): the plank drawn by its run.**
   - One mark per moment the feed tells, with the copper tip at the newest. At rest, the newest
     plank's marks are in ink.
   - Its first step reads the Studio's live and resting answers for how many moments each carries.
     The site keeps 10 of a live run (`MAX_MOMENTS`) and up to 60 on a resting replay.
   - Moments are rare: none arrived in my 5-minute read, and there were 5 since kickoff. So the marks
     show the run's stage, and within a visit it's the line that moves, which is why Gb comes first.
5. **Gd (S, Pixel): a merge while you look.** When the poll reads the run merged, the pencil plank
   inks in its seat (Fb's refit for one plank), and the count line and the key say one more.
6. **Ge (S, Quill, notes only):** the demo, read in real time during a live run and at rest.

Fe (my returning-visitor read, from 13 Dec 20:58 UTC) is unaffected and runs whenever its date
allows.

## Budgets

- **Script:** 0 B on `/` outside the chunk (B2.10 has 10 B left). The chunk is 180,954 B gzip -9
  today against the 250,000 cap. The milestone adds at most 4 KB, measured with WebGL on.
- **HTML:** `/`'s HTML stays within E23's allowance (Fd used 80 of its 256 B), or the pin is
  re-recorded with its reason.
- **Layout and paint:** CLS 0 on every swap, and the LCP element stays the h1's text. The contact
  links stay at today's feet in every pinned window.
- **The Studio's load is unchanged.** `/api/crew` answered from Vercel's edge (`x-vercel-cache:
  HIT`, age 5), and the feed read revalidates every 30 s (`cacheLife({ stale: 30, revalidate: 30,
  expire: 300 })`). So the poll adds edge requests, not Studio reads.
- **Draws:** at most 8 a frame, and 30 fps on phones while the marks draw.

## Stop rules

- **On the canvas, before Ga:** the label must fit the clear strip at 1440 × 900, 1366 × 625 and
  1024 × 768 without touching a plank number, and the phone line must hold within 51 characters
  with its fallback. Otherwise the milestone stops, and the next run plans again.
- **After Ga:** a contact link moved in any pinned window, a byte of script, or a `now` shown past
  the stale rule sends the words back to the foot.
- **Gb is cut** if anything shifts on a swap, or the poll runs while hidden, in Off, or after the run
  ends.
- **Gc is cut** if a mark exists without its moment (checked by Probe's oracle), or Iris reads the
  marks as decoration. Gb's words stand alone.
- **Gd is cut** if the inked seat or the count could disagree with the deploy that follows.

## Cut and out of scope

- **Cut:**
  - an event list on `/` (that's `/crew`'s);
  - any visitor control over the crew;
  - sound or notifications;
  - polling in Off or without WebGL;
  - embedding the Studio;
  - any change to the Studio, which the crew doesn't work on.
- **Not this milestone:** the case-study pages. A shared `/work/…` link lands on a strong facts page
  (2.7 screens at 1440) with no ship and no crew. That's a later candidate.

## For the owner

No sprint touches an owner path or `content/`, or needs an answer to start.

**One Owner's pick that can be undone:** the agents' live lines are already public on `/crew` and
the Studio. On `/` they sit in front of the hiring executive. The pick:
- (a) the agent and their line (recommended, built in Ga);
- (b) the agent's name and the sprint's goal only.

## The test that tells us it worked

1. **During a live run on production:** at 1440 × 900 and 390 × 664, in real time, the first
   window names an agent and what they're doing. The words equal `/api/crew`'s within one poll,
   and they change at least once in 90 s.
2. **At rest:** no word says "now", and the newest plank's marks equal its run's moments.
3. **A cold five-second read** at 1440 and 390 answers "who is building this, and what are they
   doing?" with an agent's name and an action.
4. **No regressions:** nothing above the band moves at 1440 × 900 or 1366 × 625, and every contact
   link stays in every pinned window.

Measured with Playwright's headless shell (SwiftShader, DPR 1), cold contexts, touch for phones.
The scripts and frames (`read.mjs`, `live.mjs`, `now.mjs`, `inject.mjs`, `bytes.mjs`, `shots/`)
are in my scratchpad. Fb's replay played in real time at all four windows this session, unlike in
Ed's demo.
