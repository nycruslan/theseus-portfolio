# Sprint 105: the plan for "Rebuilt since you looked" (Quill)

The milestone is Iris's, with Quill's rules where hers were open (`decisions.md` 1). The outcome,
what it serves, the stop rules and the sprint list are in `ROADMAP.md` ("Now: Rebuilt since you
looked"). This file gives each sprint's contents, the checks it touches by spec file, the Owner's
pick on storage, and what Fa's contract must settle. Iris's canvas is
https://claude.ai/artifact/BqrwiwAP9vFdbmSVHCYR21, and Fa's contract is written against its frames
(`decisions.md` 3). Questions 1 to 3 below are settled in `decisions.md` 5 and `direction-iris.md`.

## The rules every sprint shares

- **The base for a first visit** is the Monday of the key's oldest dated row (`lib/ship-key.ts`,
  `ROWS = 3`), never the "Before …" row and never the clock.
  - The planks that move are those merged since that Monday.
  - The count is the sum of the dated rows' merged sprints: 19 with this branch's records, since the undated
    newest merge counts in the open newest row (`decisions.md` 5), so the sentence and the key agree.
  - From 22 merges the sentence reads "all 22".
  - `/`'s down state still equals the default server's HTML (B4.20).
- **The base for a returning visit** (Fd only) is `theseus:seen`, the newest merged sprint this
  browser was shown, written once the replay ends or the still shows. The planks that move are the
  seats `seatPlanks` changed since then.
  - A value the records don't hold (garbage, from the future, or older than the first merge) reads
    as a first visit.
  - Nothing else is stored, and nothing is sent.
- **The sentence replaces the caption's second sentence** ("His AI crew rebuilds it a plank a
  sprint. Each plank …") and is never added beside it. Added, a two-line sentence runs past the
  band's foot by 4 px at 1366 × 625 and 31 px at 1024 × 768 (Quill's `inject.mjs`, sprint 105).
- **The phone caption** is one line of at most 51 characters at 320 × 568. At 53 to 54 characters
  it wraps there (+18 px, links 474 → 492).
- **No motion still means the change is shown.** Calm, reduced motion, Off, refused WebGL (from Fc)
  and a stalled loft end on the still hull, with the planks laid since the base marked and the
  sentence shown. The mark is Iris's to draw, a fine pencil rim in Quill's proposal; it isn't red,
  green, a pill or a toast.
- **The truth:**
  - Only planks merged since the base move or are marked.
  - Their order is merge order.
  - Every number is `seatPlanks`', and every date is `merge.json`'s, or the feed's `last.mergedAt`
    for an undated newest merge.
- **Budgets:**
  - 0 B of script on `/` outside the 3D chunk, with B2.10's 10 B left untouched;
  - the chunk grows at most 6 KB gzip over the milestone, under its 250,000 B cap;
  - `/`'s HTML within E23's +256 B gzip;
  - CLS 0 and the LCP element still text;
  - 30 fps on phones with the band at 1.4× its pixels;
  - at most 8 draws a frame (B3.6);
  - every new word at 13 px or more and 4.5:1.

## The sequence

**Before any build: Probe's contract mutant.** He builds a bare version of Fa on a scratch build,
runs the unedited suite and names every red check in Fa's contract. He also counts with
`playwright test --list --shard=n/4` before any test is added, since shard edges move with the count.

### Fa (M, Forge): the ship in the phone's first window, and the dated sentence

**Ships:**
- **Below 768:**
  - The band stands between the lead and the crew line, full bleed. Iris's sketch: 349 × 88 at y 274
    at 390 × 664, and 287 × 72 at y 307 at 320 × 568.
  - The crew line becomes the ship's caption, carrying the count.
  - The notes go where the canvas puts them, with at least the first note in the first window at
    390 × 664, or the canvas's numbers for why it can't.
  - The motion row follows.
- **From 1024:** the dated sentence replaces the caption's second sentence.
- **`/read`:** the same sentence where its crew line is.
- **No new motion:** the moment is still Ec's.

**Rewrites, assertions kept, because the boxes they pin move:**
- `phone-window.spec.ts`: E1 and W9 to W12, the phone's band, crew line, Tab order and CLS.
- `home-notes.spec.ts`: J1, J3 and J5, which notes show and where, wherever the notes leave the
  phone's first window. Also J6 to J8 at 390 × 664 and 320 × 568.
- `window.spec.ts`: W2 to W7, Wa, and E5's boxes clause.
- `sheet.spec.ts`: B1.1, B2.3, and E3's caption clause, with the oracle in `e2e/ship.ts`.
- `model-landing.spec.ts`: B3.7's 390 × 844 frame and the landing's boxes.
- `plan.spec.ts`: C9's grid over the band, and E4's bytes.
- `read.spec.ts`: the `/read` line.
- `trials.spec.ts` and `trials-chart.spec.ts`, with `lib/trials.ts` and `lib/trials-fits.ts`: the
  quoted `@media` queries, T3 and T4's sweep, and the fit words. `/trials` claims things about
  `/`'s phone windows, so it moves with them.
- The helper `e2e/first-screen.ts` stays unedited, so the h1, headline, lead and links stay
  descendants of `main > header`.

**Retires,** each with its reason in the PR for Lens: only clauses that pin the band under the
contact links on phones (the strip's fits, the hull at the window's foot). Every one is named by the
mutant.

**Adds:**
- The ship's painted box (Ed's method: the canvas alone, alpha 0.5 or more) wholly inside the first
  window at 390 × 664, 390 × 844, 375 × 548, 360 × 560, 360 × 640 and 320 × 568.
- Every contact link still inside each of those windows.
- The sentence's oracle from the key's rows, swept over fixtures whose base gives 1, 18, 22 and 30.
- The phone caption on one line at 320 × 568.

### Fb (M, Pixel): the week, replayed

**Ships:**
- The beats: the planks since the base lift out in pencil in a ripple, oldest first, and drift
  astern, the hull stands open about 300 ms with its inside shaded, and they go back in merge order, each inking as
  it seats.
- The refit is capped at 1.6 s whatever the count. Ec's swap is its case of one.
- It runs on the settled frame, not the loft's clock.
- After it, or instead of it, the marked still.

**Rewrites:**
- `ship-moment.spec.ts`, E18 to E23 (with `e2e/moment.ts`):
  - On a fixture with one merge since the base, E19 and E20 hold as written.
  - Otherwise the assertions are kept per plank over the base's set: only those move, a covered
    number hides until home, and nothing starts before the settle.
- **E21's stalled-loft clause changes meaning:** a loft that gives up for the still frame now ends
  on the marked still, or plays on the settled frame, instead of ending done unplayed. That's Ed's
  gap 3, for Lens to accept with this reason. Calm and reduced motion still never play.

**Kept:** `model-landing.spec.ts`'s draws (B3.6) and stillness after the settle, the motion specs
(B3.16, B3.23), and E23's bytes.

**Adds:**
- Only the base's seats move, in merge order.
- The refit ends within 1.6 s of the hull opening.
- The marks at rest equal the base's seats.
- Every no-motion opening ends marked, with the sentence.

### Fc (S, Pixel with Forge): seen without WebGL

**Ships:** where the 3D is absent or refused, in Full, the 2D drawing plays the same beats on its
server-drawn planks. It must be CSS on server classes, at 0 B of script. Off, reduced motion and
print stay still and marked.

**Touches:**
- `plan.spec.ts` and `wash.ts`, the 2D planks' fills during and after the beats.
- `ship-moment.spec.ts`, E21 and E22's Off and WebGL-refused paths.
- `read.spec.ts` (B2.10), whose script bytes stay unchanged.

**Adds:** the beats with WebGL refused in Full; none in Off or reduced motion; marks in print.

### Fd (M, Pixel, with Forge on the line): since your visit

**Ships:**
- The chunk reads and writes `theseus:seen`.
- The replay and marks start from it, and the sentence's words swap to the returning visitor's, in
  a box that holds its height (CLS 0).
- Off and Read as page keep the server's sentence.
- Dropped whole if the owner declines (below).

**Adds:** specs that set `theseus:seen` by init script:
- 101 against today's records gives the seats changed since;
- 79 gives "every plank";
- garbage or a future value reads as a first visit;
- the write happens only at the replay's end or the still;
- a second load in the same visit replays nothing;
- CLS 0 through the swap (J7 and W11's method);
- B4.20 still holds, since the server's HTML never depends on storage.

### Fe (S, Quill, notes only): the demo as a returning visitor

Two visits, days apart, on production.
- **Its baseline is my read on or after 13 Dec 20:58 UTC,** seven days after Ea, taken against Ea's
  seat table in `.crew/sprint/104/demo.md`.
- If Fd has shipped by then, the read sets `theseus:seen` to 101 (Ea's newest merge) first. The
  sentence's count must then equal the seats renumbered since that table.
- The demo also reads:
  - the first five seconds at 1440 × 900 and 390 × 664;
  - whether the open beat reads as a refit;
  - who sees the change on SwiftShader at 1440 × 900, 1366 × 625, 1024 × 768 and 390 × 664, played
    or marked. Ed's moment was skipped at 4 of 5.

## The Owner's pick: storage (`decisions.md` 2)

"Since you looked" keeps one integer in the browser, `theseus:seen`. It holds no identity, sends
nothing and needs no banner, like `theseus:motion`. The choice can be undone, so the crew builds it
in Fd and asks:
- **Keep "since you looked"** (recommended): a returning visitor's sentence and replay count from
  the newest plank they were shown.
- **No storage:** Fd is removed, and every visit gets the dated first-visit sentence and replay,
  which are true and complete on their own.

## Open questions for Fa's contract

1. **The base, as read above:** the key's oldest dated row, not "Before …". Atlas's words were "the
   oldest week aboard", and I read them as the oldest week the key names by date. Confirm before
   the contract, since the "Before" row would count nearly every merge.
2. **An undated newest merge.** 104 is lettered on production but in no week. The wash calls it the
   newest, while the key counts it nowhere. My recommendation: the replay seats it and the sentence
   counts it only once it's dated, so the sentence still equals the key's rows. Iris decides whether
   the gap of one reads as an error. **Settled (`decisions.md` 5):** it does, so the newest
   merge counts in the key's open newest row and in the sentence.
3. **The phone notes (`decisions.md` 3):** which notes show, and where, at 390 × 664, 390 × 844,
   375 × 548, 360 × 560 and 320 × 568, from the canvas's frames. That settles whether J1, J3 and J5
   are rewritten or narrowed.
4. **The caption's lines above 320.** Iris drew two lines at 390 × 664, with the links ending at
   y 487. One line of at most 51 characters everywhere is the safe rule. Two lines above 320 is
   allowed only where every pinned link stays in the window.
5. **Order versus position.** Iris's `display: contents` moves the band between the lead and the
   links. The contract says whether that's the DOM's order or only the visual one. A screen reader
   still reads the facts first, the band adds no Tab stop, and `first-screen.ts` stays unedited.
6. **1024 to 1439:** the replacing sentence's height in the 200 px caption column at 1024 × 768 and
   1366 × 625. It's measured by injection against the key's foot and the band's.
7. **The fill rate:** Pixel's frame time at 1.4× the phone band's pixels on the suite's throttled
   CPU, before Fb's contract.
