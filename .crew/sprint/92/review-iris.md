# Sprint 92 (Ua, name first): Iris's early read and U8

Verdict: ship on 4515f44, once the branch builds. 8.4/10. My must and should are in and confirmed.
U8 passes at all four windows. The original verdict was changes at 8.3/10 on 0b414b6.

## Addendum: the fixes, confirmed on 4515f44

I read these on `next dev`, because `next build` of 4515f44 fails. It stops while prerendering
`/trials/390x844`, with "320 × 568 is pinned and sinks: every pinned window must hold its links".
That's 8c3a6ea's guard in `lib/trials`, and 8c3a6ea is where origin `forge/92` points now. I've told
Forge that the sweep has to land in the same push. Probe or CI confirms the build.

- **The name's optical edge (must).** The R's ink starts 0.5 px right of the rule's at 1440 × 900,
  1366 × 625, 1024 × 768 and 390 × 664. That's one device pixel at 2×, so it reads as quantisation.
  Measured from Chrome screenshots; see `fixcrop-title-1440.png`.
- **The foot's baselines (should).** Each record line sits on its link row's baseline at 1024 × 768
  and 1180 × 740 (`fixcrop-foot-1024.png`).
- **The new score.** Craft at 1024 goes from 8 to 8.5, so that window is 8.4. Every U8 window is now
  8.3 to 8.4 against production's 7.9 to 8.3.

## The early read (0b414b6)

Verdict: changes. 8.3/10. Better than production at all four U8 windows, so U8 passes on 0b414b6.
I want one must and one should, both CSS, before the merge.

Read on `forge/92` at 0b414b6, built and served by node on port 3392. Production is
https://theseus-portfolio.vercel.app, read on 4 Dec 2026 while sprint 92 was live. I used Chrome
153 at 2×, with fonts warm and WebGL refused. Then I read once with WebGL on, in Playwright's
headless shell with SwiftShader. The screenshots are in `.crew/screenshots/iris92/` (git-ignored).

## U8: first verdict against production, then the rubric

| Window | Production | Ua at 0b414b6 | First verdict |
|---|---|---|---|
| 390 × 664 | D 8, O 8, C 8, F 7.5: **7.9** | D 8.5, O 8, C 8.5, F 9: **8.4** | **Better** |
| 1024 × 768 | D 8, O 8, C 8, F 7.5: **7.9** | D 8.5, O 8, C 8, F 9: **8.3** | **Better** |
| 1366 × 625 | D 8.5, O 8, C 8, F 7.5: **8.1** | D 8, O 8, C 8.5, F 9: **8.3** | **Better** (the narrowest) |
| 1440 × 900 | D 8.5, O 8, C 8.5, F 8: **8.3** | D 8.5, O 8, C 8.5, F 9: **8.4** | **Better** |

Weighted as (2D + 2O + C + F) / 6. Each production score is my sprint 88 G16 read of production
(8.3), re-read at that window.

**Why it's better.** The reading order is now PRODUCT.md's.
- The name comes first, at 150 px at 1440 (y 98–227), 104 px at 1366 × 625 and 106 px at 1024.
  On production it's third, at y 567, 341 and 402.
- Then come the role and the lead, with his five systems beside them, and the contact links in the
  foot. Every window I shot has all six in view.
- The sheet's three zones (sky, band, foot), separated by 1 px ink rules, are calmer than
  production's four cells.
- The record as one line in the foot carries the crew's proof without the 13 px table.
- At 1024 it's the best composition of the four: the strip fills about three quarters of the band.
- On phones the name moves from y 228 to 64, and the links from about y 475 to 290.

**What holds the scores down.**
- **Design, at desktop widths.** The band's left is empty. The strip is right-aligned by my own
  rule, so Ub's wake can run astern of it. The empty area runs from x 41 to:
  - 679 at 1440 (with 166 px of sky under the lead, a 640 × 480 field);
  - 768 at 1366 × 625;
  - 653 at 1920.
- **The spectacle is smaller than production's.** With WebGL on, the hull lands on the strip at
  every window (1440 and 1366 settled within about 1.5 s on SwiftShader; the phone fades in
  settled). It's about 30% smaller than production's at 1366.
- **Originality stays at 8.** Without the wake, the name top-left reads nearer the big-name
  portfolio pattern. The drafting sheet, the key plan's silhouettes and the lofted hull keep it
  ours. The canvas's 8.7 included the wake (originality 9), and Ua alone isn't that.

**I tried filling the void, and I'm not asking for it.** I injected the half-breadth centreline
running astern in pencil dash-dot to the text edge
(`.crew/screenshots/iris92/half-astern-1366x625.png`). It sits 29 to 32 px above the foot's ink
rule (794 against 826 at 1440, 532 against 561 at 1366), so it reads as a second, doubled rule, not
as a track. Without Ub's crests and dates it's half a gesture. The space stays empty for Ub.

## Changes

1. **Must: the name's optical edge.** Sofia Sans Extra Condensed's R carries about 0.043em of left
   side bearing, so the stem sits inside the text edge that the rule, the role and the lead share.
   - Measured R stem against the rule, in ink: 47.5 against 41 at 1440 × 900 (6.5 px); 45.5 against
     41 at 1366 × 625 and 1024 × 768 (4.5 px); 18.5 against 16 at 390 × 664 (2.5 px).
   - At 150 px, right over a rule from the same edge, it reads as an indent
     (`crop-title-1440.png`).
   - The fix: `.title-name { text-indent: -0.04em; }` at every width. Using `text-indent` leaves the
     h1's box where it is, so U1 and B1.1's box reads don't move.
   - Target: the stem within 1 px of the rule's left end at all four windows.
2. **Should: the foot's baselines from 1024 to 1279.** The six links wrap to two rows there: at
   1024 × 768 they sit at 699–725 and 726–752.
   - The record's two 13 px lines run at 19.5 px, so neither shares a baseline with the link row
     beside it. They're off by about 5 and 10 px (`crop-foot-1024.png`).
   - The fix: set the record's line pitch to the link rows' pitch (about 26 px) and tune its top, so
     each record line's baseline is within 1 px of its link row's, at 1024 × 768 and 1180 × 740.
   - The foot's height stays.
   - From 1280 the links take one row, centred on the record as in my frame. No change there.
3. **Could: the lead's last word on phones.** In Chrome at 390 the lead ends with "day." alone on
   its fifth line, as production's does. `text-wrap: pretty` on `.title-lead` would fix it, but only
   if every pinned phone window keeps its line count, since W8 and U3 read those heights. Otherwise
   leave it.

## Rulings on Forge's four calls

1. **The name at 60 px only below 768, `--step-3xl` from 768 to 1023 (decisions 3): accepted.**
   - My 60 px came from phones. "The largest text" is the rule that matters.
   - Measured: 75.8 px at 768 × 1024, 76.8 at 792 × 575 and 78.0 at 820 × 1180. The facts' h2s are
     about 59 to 64 px there, so the name stays the largest.
   - It steps from about 86 to 106 px at 1024. Nobody sits on that line, so no change.
2. **The key plan's columns (decisions 4): accepted as written. They replace my 820-tall switch.**
   - Measured:
     - 1440 × 900 has one A2 column with its head (879–1399 across, 98–484 down).
     - 1366 × 625, 1440 × 790, 1280 × 800 and 1536 × 715 have two compact columns.
     - 1024 × 768 has one compact column.
     - 1024 × 640 puts the particulars in the corner (W13).
   - **The 13:8 clause.** At 1920 × 1080 it gives two compact columns, so I checked whether one A2
     column would be better there. The strip is capped at 1.34 px a unit, so one column would cost
     it only about 4% at 1080 tall. At a real monitor's 1920 × 960 it would cost about 27% (s 0.95
     against 1.30). Keep the clause.
3. **The contact trio on its own row under Case studies and Ask AI below 360: accepted.**
   - My 320 frame put the trio first. That needs a visual order that differs from the DOM's for
     focusable links, which my sprint 65 rule forbids.
   - Measured at 320 × 568: Case studies and Ask AI at 309–353; Email, LinkedIn and GitHub at
     353–397. Each row is 44 px, and all are inside 568.
4. **Only the first system wholly in view at 390 × 664: accepted.**
   - My direction named this fallback: "the lead stays and the second system goes".
   - Production also shows one.
   - Getting the second back costs about 32 px of the strip or the lead.
   - **Where my canvas's "two" came from.** Its 4-line lead was the headless shell's. Chrome sets the
     lead in 5 lines at 390. In neither renderer is the second system wholly in view.

## Hard gates (0b414b6, WebGL refused, Chrome)

- **axe:** no serious or critical violations at 390 × 664, 1024 × 768, 1366 × 625, 1440 × 900,
  320 × 568 and 1920 × 1080.
- **Reflow:** `scrollWidth` equals the window at every width, 320 included.
- **CLS:** 0 at all six.
- **LCP:** text everywhere. It's the h1 from 1024 (88 to 584 ms unthrottled) and the lead on phones.
- **The impeccable detector:** one finding, `side-tab` on `.trials-bracket`, which is on the base
  branch too. It's the trials' 20 px corner mark, not a card. Nothing new.
- **Placeholders:** none added. The words are verbatim as far as I read them; B1.2 and B1.7 are
  Probe's.
- **WebGL on:** the hull lands registered on the strip at 1440, 1366, 1024 and 390 (contact sheets
  in `.crew/screenshots/iris92/`).

## What I couldn't verify

- The foot in its live, open and feed-down states. My local server has no feed, so it showed the
  resting line ("91 · …"). U4's fixtures are Probe's.
- The phone budget on a 4x CPU profile, and reduced motion. Neither was re-run, and the sprint adds
  no motion.
- The loft's timing. My frames are real time on SwiftShader, which is enough for where the hull
  lands but not for how the loft feels.
