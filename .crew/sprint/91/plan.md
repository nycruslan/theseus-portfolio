# Sprint 91: the plan for "Name first, the record in its wake" (Quill)

Atlas chose Iris's "Under way, name first" (`decisions.md` 1) and cut the fold (`decisions.md` 2).
What's left has no sea. So the milestone takes its name from what the visitor gets: **his name
first, and the crew's record drawn as a wake.** Iris's canvas is
https://claude.ai/artifact/5Ayt8ZqFMoonUScyCaPCFK, with its frames in `design/`, and her drawing
rules are in `direction-iris.md`. Ua's contract is `first-contract.md`, and its checks start at U1.

## The outcome

A hiring executive who lands on `/` reads "Ruslan Shulga" first, at 150 px in the top left at
1440 × 900. His role and lead sit under the name, and his five systems with their figures stand
beside it. Then comes the drawing: the lines plan as a strip, with the crew's record drawn astern
as a wake, one crest a week and one stroke per merged sprint. One line at the foot says how many
sprints AI agents he directs have merged, and who drew, checked, tested and approved the newest
one. The contact links are at the foot. On a phone the name, role, lead and links come before
the drawing.

**What it serves:**
- **Belief 1:** the name, role and platform are read first, which is PRODUCT.md's order.
- **Belief 2, as a picture:** the record is drawn, not left as a 13 px table.
- **Principle 1:** the wake is drawn from the merge records.
- **Principle 3:** a week with no merges is lettered "none merged".
- **Principle 4:** the strokes ink in as the hull lofts.

## The sprints

Each sprint is one PR, and the site stays whole after each.

**Ua (M, Forge; Pixel only if the loft misregisters): name first.**
- **Outcome:** the first screen is recomposed in 2D into three zones:
  - the sky: the name, role and lead, with the key plan beside them;
  - the band: the lines plan as a strip, with the 3D loft registered on it;
  - the foot: the count line, the lead revision line and the contact links.
- The revisions table opens the second screen, unchanged.
- On phones the order is name, role, lead, links, strip, then key plan.
- At 320 × 568 the three contact links get a row of their own, in view.
- **Script:** none added to `/`. Every first-window check it moves is rewritten in this PR,
  listed in `first-contract.md`.
- **Stop rule (Iris's, kept):** Ua must beat production on Iris's read at 390, 1024, 1366 × 625
  and 1440. If it doesn't, or a contact link leaves any pinned first window, the first screen
  reverts to main's and the milestone stops.

**Ub (M, Forge): the record, drawn in plan.**
- **Outcome:** a wake astern of the half-breadth plan, drawn by `direction-iris.md`'s rules, in
  server SVG with no script.
  - Time runs from the first merge to now.
  - One crest per UTC Monday: ink for a week with merges, a dashed pencil arc for a week with none,
    lettered with its dates and "none merged".
  - One stroke per merged sprint, at its merge time.
  - The five newest sprints' numbers are lettered and link to `/log/<n>`, with 24 px targets (B2.9).
    `direction-iris.md` draws the strokes without links; Ub's contract settles it with Iris
    (`decisions.md` 3).
  - A caption says what a crest and a stroke are.
  - On phones it's the strip's version: no dates, one caption.
- **Sources:** the merge records `/log`'s dates figure reads, plus the live layer's newest merge
  for a sprint whose record the next sprint writes.
- **Truth rules, checked against the records:**
  - the strokes equal the Log's count;
  - no crest or date is set by hand;
  - copper is the live dot only.
- **Stop rule:** if at 1440 or 390 the caption doesn't let a reader say what a crest and a stroke
  are (Iris's read on the preview), or the wake can't be drawn true from the records, Ub ships no
  wake. The count line Ua put in the foot stands as the record, and the milestone goes to Uc's demo.

**Uc (S, Pixel, then Quill): the strokes ink in, and the demo.**
- **Outcome:** in Full, the wake's strokes ink in from the oldest to the newest in about 1.2 s
  while the hull lofts.
  - It's CSS keyed to the state the 3D chunk already sets on `[data-model]`, so `/` adds 0 B.
  - Calm, Off, reduced motion and WebGL refused get it fully drawn and still.
- **Then my demo** at 1440 × 900, 1366 × 625, 390 × 664 and 320 × 568, on cold contexts. It
  reads the first five seconds: what's read first, whether the facts are in reach, and what makes
  a visitor leave.
- **Stop rule:** cut the inking if Iris reads it as decoration on the preview, or if keying it
  needs a byte on `/` (B2.10). The demo still runs.

## The calls I made

1. **Ua keeps today's loft on phones.** "No loft below 1024" moves out of Ua so its contract fits
   one sprint. After Ua the strip sits under the name and links, so the loft no longer plays above
   the name, which was the reason in `decisions.md` 1. My Uc demo judges whether a phone's loft
   still pulls the eye. It's built only if the demo says so.
2. **The foot's second line follows the revision block's lead state:**
   - the pencil row while the crew is live or open;
   - the rest line while it rests;
   - the newest merged row when the feed is down.

   So the live layer stays in the first window, and copper still shows only while live.
3. **The crew's key (`p[data-crew-key]`) stays with the table, where P8 places it.** The foot's count
   line carries the honesty in the first window: "N sprints merged by AI agents Ruslan directs.",
   where N is the Log's own count.
4. **The door ("Rebuild it yourself") and "All N revisions in the Log" leave the first screen with
   the table.** The foot has one link to `/log`. Lens accepts H10's narrowed clause with this
   reason.
5. **The test count holds at 496,** split 124 × 4 (`--list --shard=n/4`, 3 Dec). The U checks
   live in the tests Ua rewrites, so no shard's edge moves.

## The owner's pick

This choice can be undone, so it doesn't stop the work. The canvas keeps:
- **B, "His platform, first":** the flagship plate in the corner, carrying his checkpoint decision,
  his judgment. Iris scored it 7.2 with today's plate grammar, because it doesn't fit at 1440.
- **Today's layout,** as production shows it.

The owner can switch to either. Changing back after Ua is a revert of Ua's PR.

## Risks

- **The 3D gets smaller.** At 1440 the profile goes from about 810 to about 565 px wide, and the
  hull from about 695 to about 485. The owner can switch through the pick.
- **The name in its fallback face.** At 150 px, `display: optional` shows the fallback on slow
  cold loads. Ua reports how often, by CDP's platform fonts on Slow 4G; it doesn't fail on it.
- **390 × 664 has 2 px of slack** for the second system. If the sweep loses it, W8 still asks only
  for the first system.
- **The trials' published words** about `/`'s first screen and its 320 gap go stale with Ua, so
  Ua rewrites them and retakes the sweep (`first-contract.md`).
- **Shard 2's time:** Ub's wake checks go in tests Ub rewrites. Ub reads shard 2's time before the
  label.
