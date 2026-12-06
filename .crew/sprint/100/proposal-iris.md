# Sprint 100 proposal (Iris): Every plank a sprint

## The outcome a visitor sees

**At 1440 × 900.** The top of the sheet doesn't change: "Ruslan Shulga" at 150 px, his role, his
lead, his five decisions and the key plan, with nothing above the band moving by a pixel. Below them
the Theseus takes the whole band, about 830 px of hull where today's is 540. Every one of its 22
planks is lettered with the sprint that laid it, from 79 to 100. Each plank is washed by the week it
went in: the 14 laid since 30 Nov are fresh card, and the 7 from 16 to 22 Nov are a step toward ink.
Plank 100 is in pencil, with its copper tip, because the crew is drawing it now. On the band's left a
caption and a three-row key say it in plain words: every plank is a sprint his AI crew merged, the
palest went in most recently, and the oldest goes next. Along the bottom of the hull, the keel is
lettered "Keel: his rules", the rules every plank is built under. The foot is unchanged.

**On a phone (390 × 664).** The name, role, lead, decisions and contact links come first, as they
do today. Then the strip shows the hull across the full width, 314 px of it where today's is 177,
with the patchwork of washes, the newest plank lettered and the pencil plank live. The phone wake's
sliver and its "a stroke a merge" caption give way to a caption that names the crew's planks.

**For a returning visitor, every week.** The ship he saw last week is visibly not the same ship.
The planks that were pale are now washed. New pale planks with higher numbers sit in new seats,
scattered by the shipwright's order. The oldest he saw have gone to the Log's ghost hull. At this
crew's pace (10 to 22 merges in each week it merged since 19 Oct) about half the hull turns over in a
week, and all of it in two or three. No storage, cookie or script on `/` is needed: the wash follows the merge records, so every
visitor sees the same true picture. A visitor who comes back after a stand-down sees the same hull,
and the key's dates say so.

**The new moment (principle 4): one plank out, one plank in.** Once a visit, as the loft settles,
the newest merge is replayed on the hull. The plank it replaced, the one laid 22 merges earlier, lifts
off its seat in pencil with its old number and leaves astern. The new plank is fitted into the same
seat and inks. It takes 1.2 s, as follow-through on the loft. It is the ship of Theseus question in
one motion, played on the record's own newest event.

## The beliefs and principles it serves

- **Belief 2, as a picture you can't miss.** Today the crew's record is a chart beside a small ship.
  Here the ship is the record. "He runs an AI org" becomes a hull visibly built of his agents'
  numbered work, and the keel line adds the governance claim: his crew replaces every plank, and
  every plank is built under his rules. `/crew` already says this ("The crew replaces the planks
  sprint by sprint; the keel stays"), and `/` never has.
- **Belief 3 and "spectacle first."** Three milestones in a row (the platform drawn, name first, how
  he decides) put facts first, and they were right to. The cost is that the spectacle shrank. On
  production today the 3D hull paints 3.6% of the window at 1440 × 900, 3.2% at 1366 × 625 and 1.8%
  at 390 × 664 (measured, below). This milestone takes it to 9.0%, 7.5% and 6.3%, and makes the
  sheet simpler, not denser, since the wake's 25 KB of drawing and its 20-odd labels leave the band.
- **Principle 2, made literal.** "Every visible change of the ship maps to real work by the crew."
  Today that mapping is invisible on `/`: the 3D hull covers the 2D's plank numbers and letters only
  the pencil's "100". With this milestone, every plank names its sprint.
- **Principle 3.** The wash is the week the plank went in, from the merge records, the same source as
  `/log`'s dates. A week with no merges has no planks, and the key says "none merged" for it as the
  wake does today. The pencil plank is the sprint in flight, as now.
- **Principle 4:** one plank out, one plank in (above). The loft stays as the signature transition.
- **Belief 1 is untouched.** The title block and the key plan keep every box at 1440 × 900 and
  1366 × 625. The contact links stay at y 868 and 598.

## Production today, scored

I read https://theseus-portfolio.vercel.app on 6 Dec, 03:00 to 03:30 UTC. Main was at 3aa9d2d
(sprint 99) and the feed was live (sprint 100 drawing). The browser was Playwright 1.64's headless
shell, Chromium 156, with SwiftShader GL at deviceScaleFactor 2. I loaded each page twice to warm the
fonts and shot it settled. The hull's painted area comes from an ID pass: the card shader was patched
in flight to paint every plank pure green, and the green pixels were counted.

| Window | Measured | D ×2 | O ×2 | C | F | Weighted |
|---|---|---|---|---|---|---|
| 1440 × 900 | h1 y 98–227 at 150 px; band y 517–826; 3D hull 542 × 126 px, 3.6% of the window; links end at 868 | 9 | 9 | 8.5 | 9.5 | **9.0** |
| 1366 × 625 | band y 311–561; hull 418 × 97, 3.2%; notes as row lines | 9 | 9 | 8.5 | 9.5 | **9.0** |
| 390 × 664 | strip y 488–634; hull 177 × 40, 1.8%; the count line at y 1046 | 8 | 8.5 | 8 | 9.5 | **8.4** |
| 1440 × 900, Off (the 2D, no WebGL) | the wake and the profile with plank numbers | 8.5 | 9 | 8.5 | 9 | **8.75** |

These scores continue my review chain: 9.0, 9.0 and 8.4 are where sprint 97 left production, and
sprint 98 changed nothing at rest.

**A calibration note.** Read fresh against the owner's examples rather than against my last review,
I put 1440 × 900 at 8.75 (8.5 / 8.5 / 9 / 9.5). The chain has crept up about 0.1 a sprint. Oryzo
(9.0) is one object at hero scale under confident type. We have the type, but our object is a
thumbnail. Below, I hold my direction to the chain's 9.0, which is the stricter bar.

**What holds it down:**
- **At 1440:**
  - The spectacle is a quarter of the band and 3.6% of the window. At rest nothing on the hull
    says what it is: the planks are unlettered except the pencil's "100".
  - The band holds two drawings, the wake and the ship, with about 25 labels between them at 13 px,
    under a title block that the notes have already made dense.
- **At 390:**
  - The hull is 177 px wide and the spectacle is nearly gone. The wake is an arm and one crest.
  - "His AI crew: a stroke a merge." is the only crew sentence in the first window.
- **For a returning visitor:** nothing on `/` changes but numbers (Quill's demo, sprint 99).

## The sketch, scored

I drew it on production's own `/`, in my scratchpad's `iris100/` (`sketch3d.cjs`, `phone2.cjs`,
`area.cjs`; frames in `sketch3d/`, with production beside them in `compare-1440.png` and
`compare-1366.png`):
- **The band:** I hid the wake and raised the strip's own scale (`--s`) so the profile alone fills
  the band, from 0.76 to 1.24 px a unit at 1440. The live model refit itself through its
  ResizeObserver, so this is the real 3D at the new size, not a scaled bitmap.
- **The wash:** the card shader's state lookup was patched in flight. Each slot mixes its colour 30%
  toward ink in albedo when its sprint went in from 16 to 22 Nov.
- **The lettering:** five ID passes painted each slot's bits red or green. The median pixel of each
  plank placed its number, at 13 px in the sheet's ink, as `/log`'s "Theseus today" letters them.
- **The caption and key:** my words, which Quill would rewrite. The key reads "Since 30 Nov, 13". It
  should say 14, since plank 98 is still undated on the Log (see "Truth" under the stop rules).

| Frame | D ×2 | O ×2 | C | F | Weighted | First verdict |
|---|---|---|---|---|---|---|
| **1440 × 900, at rest** | 9 | 9.5 | 8 | 9.5 | **9.1** | **Better** |
| **1366 × 625, at rest** | 9 | 9.5 | 8 | 9.5 | **9.1** | **Better, narrowly** |
| **390 × 664, at rest** | 8.5 | 8.5 | 7.5 | 9 | **8.4** | **The same** |
| 1440 × 900, Off (the 2D at hero scale, grey fills) | 8 | 8.5 | 7 | 9 | 8.2 | **Worse: redraw it** |

**The painted hull, measured the same way as production:**

| Window | Production | Sketch | Gain |
|---|---|---|---|
| 1440 × 900 | 542 × 126 px, 3.6% of the window | 833 × 206 px, 9.0% | ×2.45 |
| 1366 × 625 | 418 × 97, 3.2% | 619 × 156, 7.5% | ×2.31 |
| 390 × 664 | 177 × 40, 1.8% | 314 × 74, 6.3% | ×3.40 |

**Why 1440 is better:**
- **One object instead of two drawings.** Under the 150 px name it's the calibration's best formula,
  one rich object in a calm frame, built from our own subject.
- **The patchwork reads at a glance.** The washed planks (79, 82, 81, 85, 83, 84 and 80) sit among
  the fresh ones like the repairs on a real hull, and the numbers make it a record you can check.
- **It holds as built.** The lofted hull sits forward of the 2D profile, so the lines plan stays
  visible behind it as the drawing it came from.

**What holds the sketch at 9.1:**
- **The craft of my lettering:** "89" sits on the stern's edge, and "93" crowds "90".
- **The shadow** is clipped at the band's foot.
- **The caption column floats** at the band's left.

The canvas fixes all three. Built to the canvas, I'd expect 9.2 at 1440 (9 / 9.5 / 9 / 9.5). That's
Oryzo's company, still under Lando's 9.3, and I'd say so on the canvas.

**Why 390 only ties, honestly:**
- **The hull is the object at last:** 314 px against 177.
- **But my frame has no good place for words.** The control row (Read as page, Full / Calm / Off)
  sits over the strip, so my caption fell under the hull, with its second line past the 664 fold.
  "99, newest" sits on the 2D's deck line.
- **This is the same failure that cut D in sprint 95.** So it's the canvas's first job, with its own
  stop rule (below). At 390 × 844, the caption fits in the window.

**The Off state at hero scale reads as a Gantt chart.** Flat grey rectangles at 1,100 px are bars,
not planks. Off, no-WebGL and print need their own drawing at this scale, with a lighter wash, no
heavy keel stroke and numbers clear of the outline. The canvas draws it, and a stop rule holds it.

## Why it's the boldest change that helps most

- **It puts the site's idea where the eye already goes.** The Theseus paradox (every plank replaced:
  is it the same ship?) is the brand, and `/` tells it in a 13 px count and on another page's ghost
  hull. This makes it the hero image: a ship whose planks are visibly this crew's numbered sprints,
  aged by the week, that a visitor can watch being replaced. No portfolio can truthfully copy the
  record under it (PRODUCT.md, Positioning).
- **It answers Quill's demo.** "A returning visitor sees nothing new on `/` but a bigger number."
  Here, half the ship is new each week. The demo's other ask, "this week's work, legible", is the
  pale planks, lettered.
- **It isn't "a bigger hull",** which I rejected myself in sprint 95. That rejection was of a
  re-proportion that added no moment and no meaning. This one makes the hull carry the record and
  adds the moment.
- **It doesn't replay D ("Revised since your visit").** D put marks and clouds over his facts, and a
  cloud round a résumé read as redlining. Its phone had no room to say what a Δ meant. This marks
  nothing over his facts: the record lives in the crew's own object. I'm naming the phone as the
  same risk, with the same bar.
- **It isn't "His platform, first",** which lost in sprints 86 and 91. His platform stays in the key
  plan, unmoved.

**Directions I weighed and set aside:**
- **"The paradox in one number."** The Log's "33 of 30,147 lines are still original" at display
  size in the band.
  - *Its case:* one sentence a board would repeat.
  - *Why not:* a number isn't a spectacle, and it's the "bigger number" the demo criticised. It's
    also computed at one commit (git blame at d067f19), so it goes stale between builds. It could
    ride as the caption's last line if Quill wants it.
- **"The drawing set."** The lower 80% of `/` (Work, Case studies, Projects, Stack) redrawn as
  numbered sheets.
  - *Its case:* below the first window, `/` is still the template's two-column résumé.
  - *Why not:* the executive and the jury judge the first window, and a returning visitor lands on
    it and sees nothing new. It's a good later milestone.
- **Timber planks**, weathering amber or silver.
  - *Its case:* Oryzo's material weight.
  - *Why not:* it's nautical decor next door to the brief's banned anchors and rope, and it brings
    a hue family the sheet doesn't have. The wash stays in paper and ink.

**Defaults I'm steering away from:**
- a scroll-driven camera flight round the hull;
- hover cards or tooltips on planks;
- a colour per agent;
- a red-to-green "git blame" heat map;
- NEW badges;
- a timeline scrubber;
- the hull reassembling from particles;
- a "Powers of Ten" zoom into a plank.

## What changes on `/`, and its cost

- **The band, from 768 px wide:**
  - The profile alone, scaled to the band's height. The half-breadth plan and the wake leave `/`.
  - The 3D refits, as it did in the sketch.
  - Each plank is lettered with its sprint in HTML at a fixed px, in `/log`'s grammar, with leaders
    for planks too short to hold a number (5.0 and 3.0 today).
  - The caption and the key sit at the band's left from 1024. The key is one row per week with
    planks on the hull, with its count, a "none merged" row where a week is empty, and the pencil.
  - The keel is lettered at the hull's bottom.
- **The phone strip:**
  - The hull at the band's width.
  - A caption of at most two lines inside the first window at 390 × 664 (the canvas finds its
    place).
  - The newest plank and the pencil lettered.
- **The wash:** one state per plank, by the week it went in.
  - *In the 3D:* a channel in the existing state lookup, so no new draw call.
  - *In the 2D:* a fill class rendered on the server, so Off, no-WebGL, print and forced colours get
    it without script.
  - *In forced colours:* the wash drops and the numbers carry the record.
- **The script and the budgets:**
  - `/` adds 0 B of script outside the 3D chunk (B2.10). The wash, the lettering and the key are
    server HTML.
  - The moment and the press live in the 3D chunk, under its 250,000 B cap.
  - `/`'s HTML loses the wake's 25 KB (raw, in production's served page) and gains under 2 KB of
    lettering and key.
- **What stays:**
  - the title block, the key plan, the foot and their boxes;
  - LCP as text (the h1, and the lead on phones);
  - CLS 0;
  - the loft;
  - the live pencil;
  - Calm, Off and reduced motion, each with a composed still;
  - the 3D's quality ladder.

## Sequence (letter E)

1. **Ea (L, Forge and Pixel; Probe's contract mutant first): the ship is the record.**
   - **Forge:**
     - the band's new layout at every width;
     - the 2D at hero scale, with its wash classes and lettering;
     - the caption and key, and the phone strip;
     - the wake's retirement from `/` (whether it gets a place on the Log is Quill's call).
   - **Pixel:**
     - the wash in the state lookup, light and dark;
     - the rig tuned so the lighting's range inside one wash step stays under the gap between steps
       (stop rule);
     - the loft at the new scale.
   - **Probe's mutant names every kept check that goes red.** Expect the wake's (U9 to U15 and the
     wake's weight), W16's band floor where it reads the wake, `/trials`' fits and soundings, and
     the drawing's lettering checks. The first-window checks should stay green, since nothing above
     the band moves.
2. **Eb (M, Pixel): one plank out, one plank in.**
   - The moment, in Full, once a visit, after the loft's 92%.
   - Calm, Off and reduced motion show the still.
   - A pointer press on a plank opens its record (`/log/<n>`), through the Log's press code. The
     lettering stays plain text, so `/` gains no Tab stop; the keyboard's way in is the foot's "All
     in the Log", as today.
3. **Ec (S, Quill, notes only): the demo, read twice, a week apart.** It measures the returning
   visitor's change on production instead of asserting it, at 1440 × 900, 1366 × 625, 1024 × 768,
   390 × 664 and 320 × 568.

The site stays whole after each sprint: after Ea every visitor sees the dated ship, and Eb only adds
the moment. No sprint edits `content/` or touches an owner path.

## Stop rules

- **On the canvas, before Ea:**
  - **The lit hull at rest beats production:** at least 9.1 at 1440 × 900 and at 1366 × 625, against
    9.0.
  - **At 390 × 664 it beats production's 8.4.** It needs a phone frame whose caption and newest-plank
    lettering sit inside the first window without crossing the drawing's lines. If no frame does,
    the milestone doesn't start: a desktop-only gain is what cut D, and I won't ask for it twice.
  - **Design quality doesn't fall** below production's (9 at 1440, 8 at 390).
  - **Originality is at least 9.5 at 1440.**
  - **The Off still** at 1440 scores no lower than production's Off (8.75).
  - **The wash is legible from the picture alone.** Each key swatch matches its planks' rendered
    pixels within 0.03 in L. On the lit hull, the lighting's spread across one wash step stays under
    the gap between steps, measured on the settled frame at 1440 and 390, light and dark.
- **After Ea:**
  - It reads better than production at 390, 1024 and 1440, and not worse at 1366 × 625.
  - No box above the band moves at 1440 × 900 or 1366 × 625.
  - Every contact link stays in every pinned first window.
  - The LCP element is unchanged at every pinned window, and CLS is 0.
  - The 3D holds 30 fps at 390 on the throttled profile, with its ladder stepping down by itself.
  - Otherwise the band reverts to main's and the milestone stops.
- **Truth:**
  - A plank's number is the sprint the merge records seat there, by the shipwright's order.
  - Its wash is the week of its merge time, from the same records the Log dates by.
  - An undated plank (98 today, written up by the next sprint's record) takes the newest wash only
    because it's newer than every dated plank. It's counted in the key only once dated.
  - A seat the records can't name stays unlettered.
- **Eb:** the moment is cut if any of these hold:
  - it shows any plank but the one the newest merge replaced;
  - it starts before the loft's 92%;
  - it costs a byte on `/` outside the 3D chunk;
  - on the canvas's storyboard or in Quill's demo it reads as decoration.

## Risks

- **It retires my own wake from `/`.** Four sprints (91 to 94) built it, and it scored well. My answer
  is one record, not two: the weekly rhythm survives in the key's week rows, "none merged" included,
  and the full history is the Log's. If Atlas reads the loss as churn, the fallback is the wake on
  the Log, not on `/`'s band.
- **Light against wash.** A lit hull shades its lower strakes darker, which reads as "older". The
  sketch holds at a 30% wash: 84 reads darker than 90, and 80 darker than 98. But it's the stop rule's
  measurement, not my eye, that settles it. The dark scheme needs its own mapping, with the newest
  planks lightest against the dark card, and I haven't drawn it.
- **Numbers over the canvas.** axe can't read text over a canvas, so each wash's number contrast is
  measured from pixels, light and dark. In sprint 55 a lit gain put numbers at 2.1:1 (`hull.md`).
- **The phone,** above: the stop rule settles it before any build.
- **Spec churn.** The wake's checks, `/trials`' fits and soundings (its pinned frame draws the band),
  the drawing's lettering and leader checks, the hero-3D register checks, and the band's floor. These
  are exactly what Probe's contract mutant is for, per STATE.md's lesson from sprints 48 and 92.
- **Fill rate.** The hull paints 2.3 to 3.4 times the pixels. On phones that's the quality ladder's
  job, but the 30 fps rule measures it, since the brief designs for 30 fps on phones.
- **The keel line is the crew's metaphor, not the owner's fact.** It's true: his rules live in his
  files, and a change to them waits for him (`/crew`'s keel). Quill words it, and it stays plain
  lettering, not a new link.

No sprint edits `content/`, touches an owner path or adds script to `/` outside the 3D chunk.

## What I couldn't verify

- **A real GPU's feel.** This was SwiftShader.
- **The moment.** I haven't storyboarded it yet; that's the canvas's job.
- **Other renderers and states:** Safari and Firefox, and the dark scheme.
- **Windows I didn't draw:** 1024 × 768, 1366 × 595, 375 × 548, 360 × 560 and 320 × 568.
- **Frame rate** on the throttled phone profile.
- **The Off still,** which I drew only as grey fills.
