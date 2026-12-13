# Sprint 116: the plan for "Signed on the inside" (Quill)

Atlas chose the direction with one plank always laid out, merging the two proposals
(`decisions.md` 2 to 8):
- **Iris's:** the drawing, the sequence and the phone's way in through the ship.
- **Mine:** every face is server-rendered, and `/#N` opens one without script.

The outcome, what it serves and the stop rules are in `ROADMAP.md` ("Next: Signed on the inside").
This file gives each sprint's contents, the kept checks it touches by spec file, the budgets, and
what the canvas must answer before Ha's contract.

The checks take a fresh prefix that Probe picks in Ha's contract, not G or H (`decisions.md` 8).
The suite lists 588 tests (147 × 4) on this branch (`playwright test --list`, 13 Dec).

## The rules every sprint shares

- **The words are the record's, or the feed's.**
  - **A merged plank's face:** its number and goal, then `Drawn · Checked · Tested · Approved` from
    `signatures()` (`components/revisions.tsx`). That is the reader B1.5 pins and the Log reads, so
    a face, the revision row and `/log/N` can't disagree.
  - **"Laid":** the merge record's date.
  - **"Went wrong":** the retro's first `wentWrong.what`, on the open face only (decision 6, an
    Owner's pick that can be undone).
  - **The pencil plank:** "Drawing now"'s words. That is `run.goal` (null-safe, as B4.32), the
    feed's roles so far as `lib/live-layer.ts`'s `signaturesOf` reads them, and the agent's line
    under Ga's caps.
  - No word is the crew's own: no paraphrase, and no digit the record doesn't hold.
- **Which plank lies out:**
  - **Resting and down:** the newest merged plank.
  - **Live and open:** the pencil plank, with "drawing now".
  - **After a press:** the pressed plank.
  - **Stale (the 10-minute rule):** reads as down.
  - **B4.20 holds unedited:** the down page equals the default server's HTML, so the face in down
    takes nothing from the feed. The newest build has no `merge.json` for its own sprint (the next
    run writes it). So down's "Laid" either uses the build's records alone, or the canvas drops
    "Laid" when the record has no date (question 9).
- **Facts read without script.**
  - Every face is in `/`'s HTML.
  - `/#N` opens one by CSS `:target`, with no script and no WebGL. Back closes it, since a hash
    change is a history entry.
  - The 2D seat stands open by `:has(:target)`, at 0 B.
  - With script, the chunk takes the same addresses. It never invents a second set.
- **The places:**
  - **From 1024:** the band's sky above the stern, inside `[data-plan]`'s box. W2 pins that box at
    [16, 517.109, 1408, 308.953] in live at 1440 × 900, and W3 and W16 want every lettering inside
    it.
  - **Below 1024:** the phone strip takes the crew line's place (`p[data-crew-line]`). The since
    sentence stays under it and keeps "his AI crew".
  - **`/read`** is read at build and keeps a document's words. Whether it carries the newest
    plank's signature is question 10.
- **Nothing above the band moves at rest or live,** and every contact link stays at today's foot
  in every pinned window. At 390 × 664 and 320 × 568 that holds while a plank is open too
  (decision 7).
  - Iris's sketch left 1.1 and 0.5 px of slack there (links at 662.9 and 567.5).
  - CI's headless shell sets glyphs wider than Chrome 153, so every phone fit is measured in the
    suite's shell first.
- **Motion:**
  - Ha and Hb change words and shapes in place.
  - Hc's unloft is the one new motion. Calm and reduced motion get a 200 ms fade, and Off gets a
    cut.
  - Nothing moves a box (CLS 0).
- **Budgets:**
  - **Script:** 0 B on `/` outside the 3D chunk. B2.10's 10 B stay untouched, since `:target`
    needs none.
  - **The chunk:** at most +3 KB gzip -9 across Hb and Hc, over Ha's base, measured by G7's
    method. It stays under the 250,000 B cap.
  - **`/`'s HTML:** at most +6 KB brotli as served over today's 28,140 B. That is the 22 faces'
    2,814 B gzip, counted twice for the RSC payload. Ha's share is Iris's estimate of about 1 KB
    raw. E23's pin is re-recorded in each sprint with that reason. If Hb exceeds the budget, faces
    past the newest eight aren't served on `/`, and those planks keep `/log/N` without script.
  - **Paint:** LCP stays text in main. Something visible answers a press within 100 ms, INP is at
    most 200 ms on the slow profile, and Hc keeps to at most 8 draws a frame (B3.6).
  - **Type:** every new word is at least 13 px and 4.5:1 in both schemes. Dark labels take their
    own value (`#b9c2c5`, 4.8:1, Iris), since dark graphite is 3.8:1.
  - **The suite:** its count stays a multiple of 4, with new checks inside the tests each sprint
    rewrites where it can, and shard times read before each build (shard 4 has hit its
    30-minute cap).

## The sequence

**Before any build: Probe's contract mutant** (`.crew/STATE.md`, Contracts). On a scratch build he
lays a bare face with fixed words in the band's sky from 1024, and a phone strip in the crew line's
place. He runs the unedited suite and names every red in Ha's contract. The greps below are where I
expect them, not a fence.

### Ha (M, Forge, 0 B of script): one plank laid out, still

**Ships:**
- **The newest (or the pencil) plank's closed face, server-rendered:**
  - the strake developed from its two seams (`lib/half-model.ts`), never hand-drawn;
  - the number in the display face, the goal, and `Drawn · Checked · Tested · Approved`;
  - "Signed by his AI crew" and "Laid" as the canvas sets them.
- **The hull's number for that plank,** boxed to match.
- **The phone strip,** with "AI" kept in the phone's first window.
- **Live and open:** the pencil form takes "Drawing now"'s label words (decision 4). Gb's poll
  rewrites the plank rather than the label, so the label and its leader go. If the pencil form
  can't hold the live line within Ga's caps at every seat, the label stays, and the plank shows the
  newest merged one (Iris's stop rule).
- **The face's number links to `/log/N`,** and that is the only new Tab stop.

**Touches, assertions kept unless named:**
- `home-pen.spec.ts`, **L1 to L5:** Drawing now's label (`[data-pen]`, `[data-pen-line]`,
  `[data-pen-crew]`). These are rewritten onto the pencil plank with the same words and caps, or
  kept whole if the fallback holds. L2's sweep of 22 seats becomes the plank's clearance sweep: 4 px
  from every number and the sheer at 1440 × 900, 1366 × 625 and 1024 × 768 (decision 7).
- `pen-live.spec.ts`, **V1 to V5:** the swap, the ends, the old render, nobody else asks, nothing
  moves. Their target becomes the plank's words; V4 (no poll in Off, Calm or off `/`) is kept
  unedited.
- `home-tally.spec.ts`, **D4:** nothing collides at the 22 seats with the label at its cap. It
  now reads the plank. **D1 to D3** are kept: the ticks stay on the hull's pencil plank.
- `live-layer.spec.ts`:
  - **B4.17 (copper only while live):** its allowed set gains "drawing now" on the plank, a
    narrowed rewrite for Lens.
  - **B4.21:** kept, if the boxed number and the plank are drawn in the page layer, not the canvas.
  - **B4.22 and B4.24:** kept.
  - **B4.23 (server-rendered):** its scripts-off list swaps "the pen's label" for the plank.
  - **B4.15 and B4.16:** kept; the pencil path and the pencil row stay.
- `window.spec.ts`:
  - **W2:** the 1440 live boxes; the plan box is unchanged, and the label's box becomes the
    plank's.
  - **W3:** every lettering inside `[data-plan]`.
  - **Wa rider:** the pencil chip at seat 5.0.
- `phone-window.spec.ts`: **W8** (the links in every phone window); **W9**; **W12** (the copper
  dot shows); **E1** (the newest number's place at every seat, which now also boxes it); **E2's
  crew-line clause**.
- `phone-ship.spec.ts`:
  - **F1 and F2:** the ship and the links.
  - **F4:** the phone caption at 51 characters, rewritten for the strip.
  - **F5 and F6:** kept.
  - **F7:** order, tree and Tab stops at 1440.
  - **F8:** axe and costs.
- `e2e/ship.ts`: **`CREW_LINE_WORDS`** gains the strip's oracle. `e2e/first-screen.ts` stays
  unedited (the h1, headline, lead and links stay in `main > header`).
- `keyboard.spec.ts`, **B2.3:** Contact's first link is the 37th Tab stop today. The face's number
  link adds one stop. By today's list, the band falls after the key plan's fifth note and before
  the foot's link to `/log`. The count and the list are rewritten with that stop named.
- `invariants.spec.ts`, **B2.9:**
  - **Targets:** the face's number link meets 24 × 24 from 1024 and 44 below, which is decision
    7's 44 px phone rule.
  - **Axe, tokens and overflow:** kept.
- `ship-moment.spec.ts`:
  - **E22's last clause:** "nothing in `[data-plan]` or `[data-model]` is a Tab stop or a link
    outside aria-hidden". If the face sits inside `[data-plan]`, this narrows to allow the face's
    one link (question 5).
  - **G7's E23:** re-recorded with the reason.
- `sheet.spec.ts`: **B1.1** (the first screen) and **B1.5** (the revision block) are kept. If the
  foot's "Newest, N" line yields to the plank (question 4), `sheet-foot.spec.ts`'s K-checks on the
  lead are rewritten.
- `since-visit.spec.ts`, **N8:** `data-merged` stays on `main > [data-plan]`.
- `home-notes.spec.ts`, **J3 and J4:** the notes and links in the first window, kept.
- `/trials`: the framed `/` moves on phones, so `trials.spec.ts`'s T4 sweep, `lib/trials.ts`'s
  check sentences and `lib/trials-fits.ts`'s fit words are read and re-measured (STATE.md,
  Contracts).

**Adds:**
- The face's words equal the oracle's (records, then `signatures()`) for every seat as the newest,
  and for the pencil on the live and open fixtures.
- Clearance of 4 px at every seat.
- The phone fits at every pinned phone window, at rest and live.
- CLS 0 across a state switch.

### Hb (M, Forge with Pixel): any plank opens

**Ships:**
- **All 22 faces in `/`'s HTML,** each with its words, "went wrong", "Its record" (`/log/N`),
  "Put it back", and the steps to the planks before and after it in merge order. Each step is a
  link to its `/#N`, so keyboard and screen readers walk without a gesture (decision 5).
- **The doors:**
  - `/#N` opens the face by `:target`.
  - The 2D planks' `tabindex="-1"` links point to `#N`, not `/log/N`.
  - The chunk's presses (`lib/model/mount.ts`'s `sheetUp` and the ghost's up) assign `#N`, and a
    modifier key still opens `/log/N` in a new tab.
- **Below 1024 the ship is one button** (328 × 83 at 390 × 664, 263 × 66 at 320 × 568). The
  canvas settles what it opens and how a phone steps (question 3).
- **With script,** the hull is one Tab stop and the arrows walk merge order. Escape closes a face,
  and focus returns to what opened it.
- Calm's fade only; the motion is Hc's.

**Touches:**
- `ship-moment.spec.ts`, **E22 (a press opens the sprint):** rewritten with the same three
  planks, modes, windows and touch drag. The press now lands on `/#N` with that face shown, still
  fetching no script. The original and pencil planks go nowhere, as today. The last clause allows
  the hull's one Tab stop. This is for Lens, with Ed's gap 4 as the reason.
- `invariants.spec.ts`, **B2.9 (targets):** the essential exception reads
  `a[href=/log/n][tabindex=-1]`, and it moves to `#n` with the same rule. The phone button and
  the face's controls are 44 px.
- `model-touch.spec.ts`, **B3.13:** the page scrolls through the canvas, and a drag over the ship
  still scrolls. The phone button must not take the drag (Iris's stop rule cuts the button if it
  does).
- `keyboard.spec.ts`, **B2.3:** one more stop for the hull. **"Tab visits every link"** and the
  forced-colours ring cover the faces' links when shown.
- `read.spec.ts`, **B2.10:** 0 B, unedited. **G7:** the chunk's share, and E23 re-recorded for the
  faces.
- The Log's own press (`lib/model/yard.ts`, the `log-press`, `log-hand`, `log-yard` and
  `log-pick` specs): unedited, since `/log` keeps its yard.
- `home-door.spec.ts`, **H9 and H10:** the door and the first screen, kept. A shown face must not
  push the contact links at 1380 to 1440 × 900.

**Adds:**
- Every merged seat's `/#N` shows its face with scripts off and on.
- One Back returns to the closed `/`.
- Every face's facts equal `/log/N`'s (Probe's oracle over all 22 seats and the pencil).
- The phone walk: three planks read and returned, with the links in the window throughout.
- A landing on `/#107` keeps the name in the first window (question 6).

### Hc (M, Pixel): the unloft

**Ships:**
- The plank lifts, turns inside up and flattens into the face's place in about 700 ms. "Put it
  back" runs about 500 ms.
- The open seat in the 3D in Fc's look.
- The proud cue under the pointer or the focus, with its own seams and a shadow line.
- Calm and reduced motion get a 200 ms fade; Off gets a cut.

**Touches:**
- `model-landing.spec.ts` **B3.6** (draws);
- `ship-moment.spec.ts` **G2, G5 and G6** (the replay starts and ends unchanged, and the unloft
  waits for it);
- `live-layer.spec.ts` **B4.21**, at rest without a press;
- the stillness reads (**W6**, **W11**, **J7**, **B3.16**, **B3.23**): nothing animates without a
  press;
- **G7:** the chunk's share.

**Cut** if it reads as a flip card, overruns the chunk budget, or delays the loft or the replay by
a frame. The proud cue alone is cut if it reads as a misregistration in my demo.

### Hd (S, Quill, notes only): the demo

On production at the six windows (1440 × 900 light and dark, 1366 × 625, 1024 × 768, 390 × 664,
320 × 568), live and at rest. Rest is read with `merge-watch.mjs` across a merge.
- **A cold five-second read:** does it name who built a plank and how it merged?
- **A timed walk:** find, open, read and put back a plank unaided, by mouse, by keyboard and by
  touch.
- **With scripts off:** `/#107`, then Back.

## Measured for this plan (production, 13 Dec, serving #197)

- **The planks as links,** each to `/log/N` (`read.mjs`, my scratchpad): 24 to 77 px tall at
  1440 × 900, 18 at 1366 × 625, 15 at 1024 × 768, 8 at 390 × 664 and 7 at 320 × 568. Phones pass
  B2.9 only under its essential exception.
- **The room under the hull on phones:**
  - At 320 × 568 the band and crew line take y 306 to 434 (128 px), and the links end at 549.5.
  - At 390 × 664 they take y 419 to 570 (151 px), and the links end at 640.9.
- **The weights:**
  - `/log/107`: 22,592 B brotli.
  - `/`: 28,140 B brotli.
  - The 22 faces as HTML: 11,755 B raw and 2,814 B gzip (`faces.py`).
  - Goals run 38 to 71 characters, and the first "went wrong" 68 to 132.
- **Runs are live about 76% of the time:** sprints 107 to 115 ran 2,343 of the 3,102 minutes
  between #187's and #197's merges, by the retros' `minutes`. So the pencil form is what most
  visits see, and the rest form is what about one visit in four sees.

## What the canvas must answer before Ha's contract

1. **The plank's place and form at 1440, 1366 and 1024,** with 1024's own form (the sketch only
   matched production there). The strake is developed from the seams, and 4 px is kept from every
   number and the sheer at a bow seat, a stern seat and a keel seat.
2. **The pencil form:** its words within Ga's caps, which line carries the agent's line, and the
   third line off the strake's lower edge. Whether "drawing now" is copper (B4.17 and K3) is also
   the canvas's call.
3. **The phone:**
   - the strip at 390 × 664 and 320 × 568 in the suite's shell, against 1.1 and 0.5 px of slack;
   - whether the number's link fits as a 44 px target;
   - stepping: Iris's tap-walk or my "‹ 114" and "116 ›". Each must be an address and reachable
     without a gesture (decision 5).
4. **The foot's "Newest, N … merged on the checks alone."** It repeats the rest plank in the same
   window at 1440. Does it stay, or yield to the plank?
5. **The DOM and Tab order:** whether the face is inside `[data-plan]` (E22's clause, W3) or a
   sibling placed over it, and where its stop falls in B2.3's list.
6. **A landing on `/#107`:** `:target` scrolls to the face. At 1440 × 900 the band starts at
   y 517, so the anchor needs a `scroll-margin` that keeps the name and role in the first window,
   or an anchor at the band's top.
7. **The open face:** its size at 1440, 1366 and 1024, and whether it covers hull numbers (facts)
   while open. On phones, where "went wrong" goes: I estimate it doesn't fit the 128 px at
   320 × 568, so it sits behind "Its record" there.
8. **Dark:** the face's values on vellum, the boxed number, and the hatched pencil form.
9. **"Laid" for an undated newest** (no `merge.json` in its own build), in down and at rest.
10. **`/read`:** the newest plank's signature as a sentence, or nothing new.

## Open, not the canvas's

- **Whether the 3D chunk loads with WebGL 2 refused.** With WebGL refused, `/` loads no chunk
  (sprint 110, `bytes.mjs`). So arrows and the unloft are Full's, and `:target` serves everyone
  else. Hb's contract states that split.
- **The Owner's pick (decision 6):** "went wrong" on the open face is built printed, and it
  drops if the owner declines.
