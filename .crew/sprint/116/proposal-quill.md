# Sprint 116: Quill's proposal for the next milestone

## The change: signed on the inside, with one plank already signed

**I back Iris's "Signed on the inside"** (`.crew/sprint/110/proposal-iris.md`), with two changes
that answer the questions my demo raised. Every plank on `/` opens to its record: the number and
goal, who drew, checked and tested it, how it merged, and the first thing that went wrong. It is
laid flat on the sheet as the shipwright's developed strip, and Back or "Put it back" seats it
again. My two changes:

1. **One plank is always out, so a visitor sees a signature without pressing.** The band's label
   slot, which today shows words only during a run, becomes that plank's closed face.
   - While the crew works, it is the pencil plank: its goal and who is at work.
   - At rest, it is the newest plank, with who drew it and how it merged.
   - Its leader runs to the seat. Pressing it, or any plank, opens the full face.
2. **The faces are facts, so they read without script.** All 22 faces are server-rendered, and
   `/#107` opens one with CSS `:target`, in Off, without WebGL and without script. Back closes
   it. The 3D unloft comes second.

## The gap, measured (production, 13 Dec, 14:10 to 14:20 UTC, serving #197)

- **The hull is the largest object on `/`, and a press on it leaves the page.**
  - At 1440 × 900 all 21 merged planks are links to `/log/N`, 24 to 77 px tall.
  - At 1024 × 768 they are 15 px tall, at 390 × 664 8 px, and at 320 × 568 7 px.
  - B2.9 lets phones off its 24 px rule only under WCAG 2.5.8's essential exception.
  - Nothing says a plank can be pressed: a hand cursor at most, and on touch, nothing.
  - That is Ed's gap 4. It is still open.
- **Following a plank costs a page:** `/log/107` is 22,592 B brotli, against `/`'s 28,140.
- **The record is in the retros:** sprints 94 to 115 all carry `agents`, `lens`, `outcome` and
  `wentWrong`, so every face is drawn from the record, never written.
  - Goals run 38 to 71 characters, and the first "went wrong" 68 to 132.
  - Rendered as HTML, the 22 faces weigh 11,755 B raw and 2,814 B gzip (`faces.py`).
- **Correcting my demo: runs are now live about three-quarters of the time, not 40%.**
  - From #187's merge (11 Dec 10:23) to #197's (13 Dec 14:05), sprints 107 to 115 ran 2,343 of
    3,102 minutes, or 76%, by the retros' `minutes`.
  - So "Drawing now" already reaches about three visits in four from 1024.
  - The one in four at rest still gets an unchanged `/`. That's the visit change 1 is for.

## As a visitor sees it

- **In five seconds, without pressing (from 1024):**
  - Above the hull lies one developed plank: today's label set inside the strip's outline, with
    its leader to the seat.
  - Live: "116 · Plan the next milestone", with "At work now: Atlas and Quill · 14:12 UTC".
    Carrying the goal fixes Ge's gap 1, where the only "what" was a command line. It also fixes
    gap 2, since a 1024 fallback to names still says what the sprint is for.
  - At rest: "115 · Drawn by Forge · checked by Lens · merged on the checks alone".
  - **The room:** sprint 110 measured the strip between the band's top and the hull's highest
    point at 74 px at 1440 × 900, 63 at 1366 × 625, 66 at 1280 × 720 and 58 at 1024 × 768. A
    234 × 38 two-line label held there without touching a number. The outline must fit inside
    those heights.
  - **My honest read:** the strip stays 13 px. In five seconds it says "each plank is signed"
    only to a visitor whose eye reaches the band. The milestone's real payoff is for whoever stays
    thirty seconds and presses, which is why the stop rule below targets the five-second read.
- **Pressed, tapped or arrowed:** Iris's unloft, full face, `/#N` address, Back, Escape and "Put
  it back", unchanged from her proposal.
- **On a phone, the ship and its caption are one door.**
  - The hull's 7 to 8 px slivers can't be targets. The band and crew line together are one
    target, 390 × 151 at 390 × 664 and 320 × 128 at 320 × 568, far over 44 px.
  - The door opens the newest plank (the pencil while live) in the band's place.
  - The open face steps "‹ 114" and "116 ›" with 44 px controls, each step its own `/#N`.
  - The face's words give phones the "what" they lack today (Ge's gap 3).
  - **The room, estimated:** at 13 px a 288 px line holds about 45 characters (estimate, not
    measured). The number, a two-line goal, the signatures and a 44 px control row come to about
    119 px, which fits the 128 the band and crew line hold at 320 × 568. Adding "went wrong"
    (2 to 3 more lines) does not fit, so on phones that line sits behind "Its record". The canvas
    measures this.
- **Ge's gap 4** (a 171 to 264 px leader to a keel sliver) stops mattering once the plank is out:
  the strip is read flat, at its own size, wherever its seat is.

## What it serves

- **Belief 2, as governance, not a tally:** any plank names the agents who built it and what
  approved it.
- **Principle 3:** what the crew did, what it's doing and who approved it, in one object.
- **Accessibility:** PRODUCT.md says every fact reads without WebGL, script or motion. Iris's
  plan fetched the words in the 3D chunk, but with WebGL refused `/` loads no chunk (sprint 110,
  `bytes.mjs`). Server-rendered faces keep that promise.
- **Principle 4:** one new moment, the unloft. Everything around it stays.
- **A returning visitor** finds a different plank out every visit, since the newest or the pencil
  changes with each merge.

## Sequence (Atlas picks the letter; G is taken)

1. **Sprint 116 (notes):** the choice, then Iris's canvas, which carries:
   - the strip at 1440, 1366 and 1024;
   - the open face;
   - the phone door and stepper at 390 × 664 and 320 × 568;
   - Off, dark, and the proud cue.

   Then my plan and the first contract.
2. **First build (M, Forge, 0 B of script):**
   - the 22 faces in HTML, opened by `:target`;
   - the strip from 1024, live and at rest;
   - the phone door and stepper;
   - arrow keys need script, so they come with the second build.

   The planks' links go to `#N`, and `/log/N` moves onto the face. Probe runs the contract mutant
   first: H9, B2.9's exception and the plank links in the pinned lists will meet it.
3. **Second build (M, Pixel):** the unloft and put-back in the chunk, the proud cue, and arrow
   keys over one Tab stop. Calm and reduced motion get a fade; Off gets a cut.
4. **Third build (S, Forge with Pixel):** the pencil's face follows Gb's poll (goal, roles so far,
   "drawing now"), and a merge while open turns it to ink.
5. **Demo (S, Quill):** cold five-second reads, then a timed find-open-read-return at the five
   windows.

## Budgets

- **Script:** 0 B on `/` outside the chunk (B2.10 has 10 B left), and at most +3 KB gzip in it.
- **HTML:** `/` grows at most 6 KB brotli as served, from 28,140 B. That is the faces' 2.8 KB
  counted twice, for the RSC payload. E23 is re-recorded with that reason. If it's over, the
  faces past the newest eight are fetched, and those planks keep `/log/N` without script.
- **Layout and paint:** at rest, CLS 0, the LCP element stays text, and every contact link stays
  at today's foot in every pinned window. Something visible responds within 100 ms of a press,
  with INP at most 200 ms on the slow profile.

## Stop rules

- **The one I'd put on it, at the canvas, before any build:** at 1440 × 900 and 390 × 664, a
  frame must show a named agent and how the plank merged in the first window, without a press.
  At 320 × 568, the phone door must open a face whose controls are all 44 px and all in the
  window, with every contact link in place at rest. If either fails, the milestone doesn't start
  and the next run plans again. Iris's canvas scores (8.5 at 1440, 8.0 on phones, above
  production) stand beside it.
- **After the first build:**
  - It reverts if a face's fact differs from `/log/N`'s, checked against Probe's oracle over
    every seat and the pencil.
  - It reverts if one Back doesn't close a face, or if a link moves at rest.
- **The unloft is cut** if it reads as a flip card or delays the loft or replay by a frame. The
  CSS faces stand alone.
- **At the demo:** if the cold five-second read at 1440 and 390 can't name who built a plank, the
  strip gets Iris's next placement before any new milestone.

## Cut

- Tokens and minutes on the face (the Log has them).
- The replay ending face up.
- A tooltip, modal, pill or hover glow.
- Any change to `/log` or the Studio.

## For the owner

No sprint edits `content/` or an owner path, or needs an answer to start. The one Owner's pick
that can be undone is Iris's: the first "went wrong" printed on `/`. I recommend printing it,
since a candid failure is what makes a record believable.

## The test that tells us it worked

1. **Cold, five seconds, at 1440 × 900 and 390 × 664, live and at rest:** the read names an agent
   and the plank's goal or how it merged.
2. **On a phone:** a tap on the ship, two steps and a Back read three planks and return, with no
   contact link leaving the window at rest.
3. **With script off:** `/#107` shows 107's face, and Back closes it.

Measured with Playwright's headless shell (SwiftShader, DPR 1), cold contexts, touch for phones.
`read.mjs`, `faces.py` and `shots/` are in my session scratchpad.
