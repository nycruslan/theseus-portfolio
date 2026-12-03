# Sprint 91 proposal (Iris): Under way, name first

## The outcome a visitor sees

At 1440 × 900 a visitor reads "Ruslan Shulga" first, at 150 px in the top left, with his role and
lead under it. His five systems and their figures sit in the top right, and both are above a
horizon. Below the horizon, the lines plan folds down into its own sea. The white-card hull lands
on the water, under way. The wake behind it is the crew's record, drawn as a scale: one crest a
week and one short stroke per merged sprint at its merge time, 89 strokes since 13 Oct. One line
at the foot names who drew, checked, tested and approved the newest sprint, and the contact links
stay in the first window. On a phone the order is the name, the role, the links, a 120 px strip of
the scene that arrives still, then the systems.

## The belief and the principle

The page's zones follow PRODUCT.md's order of beliefs:
- **Above the horizon, belief 1, read first:** the name, the role and the key plan, which shows
  what he built.
- **Below it, belief 2 as a picture:** the crew's pace.
- **The fold itself, belief 3.**

It also serves three principles:
- **Principle 1:** the spectacle carries a fact. The wake is the record, drawn from
  `.crew/sprint/*/merge.json`, not decoration.
- **Principle 3:** a week with no merges is a missing crest, lettered with its dates.
- **Principle 4:** the fold is the one new moment.

It also finishes the brief's own direction, "rebuild it at sea". After 90 sprints, the hull has
never left the drawing.

## Why it's the boldest change that helps most

**Today,** at 1440 × 900, the eye meets the hull first (1406 × 475 at y 72), then the key plan,
then a 13 px table, and the name last (y 567, bottom right). At 390 × 664 the hull lofts from about
1.4 to 3.3 s above the name (y 228), and one system is wholly in view (`.crew/sprint/90/demo.md`).

**The sketch.** I measured a sketch injected into production's real `/`. Only the fits count: the
hull is a crop of sprint 86's render. The scripts and shots are in my scratchpad:
`/tmp/claude-0/-home-user-theseus-portfolio/d2096d00-3211-504d-b29b-178e99678b27/scratchpad/iris91/`
(`underway.cjs` and `shots/uw-*.png`).

| Window | Today | Under way (sketch) |
|---|---|---|
| 1440 × 900 | name at y 567, 104 px; hull band y 72–547; links end at 880 | name at y 95, 150 px; key plan unchanged at y 95–483; horizon at 548; sea down to 830; links end at 870 |
| 1366 × 625 | name at y 341 | name at y 87; key plan y 83–251; horizon at 380; links end at 600 |
| 390 × 664 | name at y 228; 1 system in view, plus the next title | name at y 118; links y 213–262; 2 systems in view, plus the third title |
| 320 × 568 | no system in view | first system's title from y 550. The links wrap to three lines, which Ua must fix |

**How this answers the four reasons "Under way" lost** (`.crew/sprint/86/decisions.md` 1):
1. **"Belief 2 first again."** Not any more. The key plan that "the platform, drawn" built moves
   whole into the sky, and the name joins it. The reading order becomes name, then platform, then
   ship, which is PRODUCT.md's order. Today's order is ship, platform, table, name. Quill's demo
   called the card (name left, systems right) the milestone's strongest frame; the sky is that
   frame at the window's width.
2. **"About 30 of 74 specs' first windows."** True. But any change that fixes the demo's two gaps
   (the platform read first, and phones) moves the first window as far. Ua takes it all in one
   sprint, after Probe's contract-mutant run.
3. **"A shader fold."** Only Uc needs one. Ua and Ub are 2D and deliver the executive's gains on
   their own. The stop rule cuts the fold, not the milestone.
4. **"Eleven days of flat water."** The sketch also showed that one crest per sprint reads as a
   hatch at 89, and the count keeps growing. So crests are weeks: seven so far, plus one missing
   (the week of 23 Nov), lettered with its dates and set mid-wake, not at the stern. An idle crew
   at the stern shows the rest state the sheet already states in words.

**Defaults it steers away from:** three.js's photoreal Water and foam; an object pinned and turned
by scroll; a camera riding a swell; a kinetic name; an isometric architecture diagram; hero-stat
numbers; a carousel of plates.

**Rejected:**
- **The plates at full size in the first screen.** Five legible plates don't fit one screen, one
  at a time is a carousel, and making the platform the hero demotes the 3D the owner kept (Studio,
  2026-10-12).
- **The name-first sky alone, with no sea.** It's the cheapest win for the executive, but it's
  2025's poster grammar and brings no new moment. It's the stop rule's fallback.

## What changes on `/`, and its script cost

**The first screen:**
- **The sky:** the name, the role and the lead on the left; the key plan on the right, its
  silhouettes growing from 88 px toward the card's 160 px where the horizon allows.
- **A scene band:** its top line is the DWL, which is also the horizon.
- **A foot:** the count line, the newest revision with its four names, and the contact links.

**What moves or stays:**
- The revisions table moves, unchanged, to open the second screen.
- The bar, Read as page, the motion control and everything below the sheet stay as they are.

**States:**
- **First paint and Off:** the band shows the lines plan as a strip, with the wake drawn in plan on
  the half-breadth, in server SVG and HTML.
- **Full, from 1024 wide:** the half-breadth folds down about the DWL into the sea, the hull lofts
  onto it, and the DWL never moves (Monge's folding line).
- **Calm and reduced motion:** a fade to the folded still.
- **Below 1024:** the still, with no loft and no fold, which ends the phone's two seconds of motion.

**Script and budgets:**
- Ua, Ub and Ud add 0 B to `/`, so B2.10 doesn't change. The wake is server SVG from the merge
  records, refreshed by the ISR read `/` already makes.
- Uc lives in the 3D chunk that loads after first paint, under its 250,000 B gzip cap. The target
  is at most +12 kB, measured on Pixel's spike, with no textures.
- The largest paint stays text, likely the name. Layout shift stays 0, since the band's box never
  changes.

## Sequence

1. **Ua (M, Forge): name first.** Ua recomposes the first screen in 2D around the sky, the band and
   the foot, and moves the revisions table to open the second screen. It also sets the phone order
   and fits the links at 320. It rewrites the first-window checks and runs the trials' sweep again.
2. **Ub (M, Forge): the record, drawn in plan.** Ub draws the week crests (lettered) and one stroke
   per merged sprint on the half-breadth. The five newest sprints get numbers that link to their
   records, and the caption says what a crest and a stroke are.
3. **Uc (M–L, Pixel): the fold.** Uc moves from the registered plan into the sea, with one plane of
   procedural lines and the wake carried on that plane. It plays once a visit and can be skipped.
   It includes the still for Calm, reduced motion and phones.
4. **Ud (S–M): under way, live.**
   - The sprint in progress is a pencil stroke at the stern, from the live layer `/` already reads.
   - Full adds a few px of line drift, which can be paused.
   - Quill's demo runs at 1440 × 900, 1366 × 625, 390 × 664 and 320 × 568.

## Stop rule

- **On the canvas (phase 2):** the sea is cut if a viewer can't say from the caption what a crest
  and a stroke are at both 1440 and 390, or if my score for the sea is under 8.3 (today's `/`, my G16
  read in sprint 88) or originality under 8. The milestone is then Ua alone, and the next run plans again.
- **After Ua:** if it isn't better than production at 390, 1024, 1366 × 625 and 1440, or a contact
  link leaves a pinned first window, the first screen reverts to main's and the milestone stops.
- **Before Uc:** if Pixel's spike reads as stock or kitsch in the real renderer, or drops below
  30 fps, Ub's sea drawn in plan is the end state.

## Risks

- **Kitsch.** It's one slip from a maritime poster. The sea stays drawn: ink on film, pencil
  construction lines and white card. There's no painted water, sky gradient, foam or bob, and the
  brief's bans hold.
- **The name in its fallback font at 150 px.** `display: optional` keeps a slow cold load in the
  fitted fallback, and my cold 1440 capture here painted it that way. At poster scale that shows,
  so Ua measures when the face arrives on the slow phone profile.
- **Honesty.** A long stand-down shows as missing crests. That's principle 3, and the crests are
  dated.
- **Accessibility.**
  - The wake is drawing; its facts are HTML: the count line and the five newest sprints as links.
  - Labels on the sea get film knock-outs, checked from pixels.
- **Spec churn.** About 30 specs' first windows change. `lib/trials-fits.ts`'s seven quoted
  `@media` queries are mine to keep true. Any new 3D checks are measured against shard 2's time.

No sprint edits `content/` or touches an owner path. The facts keep their words, and only their
placement changes.
