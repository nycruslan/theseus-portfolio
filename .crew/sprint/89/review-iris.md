# Sprint 89 (Gc): Iris's read of the plate opening (G23)

Verdict: changes (8.1/10 as built, 8.4/10 with change 1). The move is right as built, and I'd keep
every one of Pixel's calls. What it opens onto isn't. At 1440 × 900, three of the five drawings
settle mostly below the fold. At the window a 13-inch laptop actually gives a browser
(1440 × 790), the same three fly out of the window. One CSS block in `app/globals.css` fixes this:
it moves the case study's figures beside its title from 1024. It's cheap, and I recommend it rides
with this sprint. If Atlas declines it, G23 still passes narrowly, and the head goes first in the
next sprint.

**What I looked at:** `sprint/89-plate-opens` at 5b22d38, using Atlas's build (BUILD_ID
aTWLa2W6FnC31gWAhvmVa) served with `next start` on 3363. I compared it with production
(theseus-portfolio.vercel.app) at the same windows.
- Renderers: Chrome for Testing 158 headless judged the type and the motion; CI's headless shell
  (Chromium 1248) judged the fits. Fonts were warm.
- Frames: I captured them Pixel's way. At the destination's `viewTransition.ready` I paused every
  animation, then sought each time, reading the group's box from
  `::view-transition-group(plate-<slug>)`.
- Where they are: scripts and all frames are in my scratchpad
  (`/tmp/claude-0/-home-user-theseus-portfolio/30b8ca14-d6aa-5b84-ac5c-700e24ef3a53/scratchpad/iris89/`).
  Three are copied to `.crew/screenshots/89/iris-*.png` for the PR.

## First verdict against production (1440 × 900)

Production's press is a plain navigation to the same page. Measured on both, every case study lands
where production's does: same head foot, plate top and spine for all five. So the comparison is the
move alone.

**Better**: narrowly as built, clearly with change 1.
- As built, two systems are clearly better (mcp-servers lands whole, hybrid-rag at 81%).
- For the other three the move says "this is that drawing", but they settle a third in view.

## G23: does it read as the drawing opening, not a crossfade of two pages?

Yes. Frame by frame for hybrid-rag (Chrome, light, 1440 × 900):

| Time | What the visitor sees |
|---|---|
| 0 ms | The page has cut and the bar hasn't moved; it's identical on both pages. The silhouette still sits where it was pressed (1307, 276, 88 × 26). The plate's frame waits, empty, lower down. |
| 0 to 80 ms | A slow lift, 88 to 151 px wide, while the silhouette hands over to the plate's capture. At 40 ms, zoomed 2x, the silhouette's path and stage boxes sit on the plate's spine and stages, so the change reads as detail resolving. Ghost boxes show only inside those 80 ms. |
| 120 to 300 ms | The travel: 280 to 1199 px wide, one diagonal from (1113, 338) to (186, 634). The film makes it a sheet passing over the page; no lines tangle with the text. |
| 300 to 500 ms | The long settle into its frame, at (57, 675), 1326 × 279. |

It isn't a crossfade: the root doesn't animate, and the other four silhouettes leave with `/`. Only
one thing moves, and it's the thing the visitor pressed. That's the "drawn platform" idea paying
off: a key plan that indexes its plates.

Things I checked and would keep:
- **The film's hard edge.** It hides the section's 2 px rule and the frame's top edge for about
  160 to 370 ms. It reads as a sheet laid over the page. An edge or a shadow would turn it into a
  card.
- **Softness in the hand-over.** The silhouette's 88 px raster is soft at 1.4x. On a 2x screen it's
  half as soft, and it's gone by 80 ms.
- **Pixel's calls, confirmed.**
  - Only the elevation moves: the figure's Detail and title block would squash the morph.
  - The move runs only where the plate runs across: a riser plate is a different drawing.
  - Back is a cut.

## The fold (Atlas's question)

The 752 comes from the headless shell, which sets "Hybrid retrieval pipeline" on two lines. Chrome
158 sets it on one, so in Chrome that plate sits at 658. Each system lands differently:

Where each plate lands, as built: elevation top / spine (the widest path) / share of the elevation
above the fold.

| Window | multi-agent | hybrid-rag | mcp-servers | ai-gateway | document-ai |
|---|---|---|---|---|---|
| 1440 × 900, Chrome | 769 / 850 / 47% | 675 / 758 / 81% | 616 / 688 / 100% | 769 / 850 / 35% | 794 / 876 / 38% |
| 1440 × 900, shell | 47% | 47% | 89% | 35% | 36% |
| 1440 × 790, Chrome | 8% | 41% | 61% | 6% | 0% |
| 1366 × 768, Chrome | 3% | 36% | 55% | 2% | 0% |
| 1536 × 730, Chrome | 0% | 20% | 40% | 0% | 0% |

- At the contract's own window, three of five settle with most of the drawing below the fold.
  document-ai shows none of its stages, only its grid bubbles and first dimension
  (`iris-fold-1440x900-document-ai-as-built.png`).
- At 1440 × 790, three spines land at 850 to 876, under a 790 fold, so the move carries the drawing
  out of the window. Motion that points at nothing is worse than the cut.
- The outcome reads "grows into the full plate … opened to size", and the visitor sees a third of
  it.

**So it isn't acceptable for Gc, and the compact head is worth riding with this sprint.** I served
it into the real pages, and it's change 1 below. Shares of the elevation above the fold at
1440 × 900:

| Renderer | multi-agent | hybrid-rag | mcp-servers | ai-gateway | document-ai |
|---|---|---|---|---|---|
| Chrome, as built → compact | 47 → 91% | 81 → 100% | 100 → 100% | 35 → 68% | 38 → 81% |
| Shell, as built → compact | 47 → 91% | 47 → 91% | 89 → 100% | 35 → 68% | 36 → 76% |

- **The lift.** Plates rise 57 to 122 px (122 for a two-line title).
- **Spines in view.** At every window I measured from 768 tall, in both renderers, every spine lands
  above the fold. The lowest is document-ai's, at 755.
- **1440 × 790.** 52 / 62 / 95 / 38 / 42%, and every spine is in view (728 / 701 / 593 / 728 / 755).
  The flow runs from source to sink in the first screen
  (`iris-fold-1440x900-document-ai-compact-head.png`).

Why it's cheap:
- It's CSS only, about 25 lines, screen only, from 64rem.
- It's scoped to `article > .doc-head`, so `/evals` (`main > header.doc-head`) keeps its row.
- The DOM order doesn't change, so Tab order, reading order and scripts-off reads don't either.
- No e2e clause reads the head's geometry. `one-site` reads the results' text, and G7 wants the LCP
  to be text outside the plate.
- The title and lead stay exactly where they are (40,158 and 40,361 at 1440). Only the figures move,
  to (963, 158), 437 × 292.
- Nothing new wraps. "First-pass compliance review" wraps today too. At 1024 the widest value,
  "3 primary, 4+ models", clears its 299 px column by 11 px in Chrome; if the shell wraps it, the
  column only grows.

Why it's worth having even without the move:
- At 1440 the head's right half is empty today: the lead ends at 795 of 1400.
- document-ai's figure row is ragged: one value wraps and leaves two cells half empty.
- Stacked in the right third, where the row's third figure already stood, the figures read as the
  title block's particulars, as they do on `/`'s sheet.
- The press starts with the silhouette beside its figures, echoing the key-plan row it left
  (`iris-move-1440x900-document-ai-compact-head-160ms.png`). At 0 ms the silhouette covers no
  figure at 1440: the widest, "3 primary, 4+ models", ends at 1289, and the silhouette starts at
  1307.

Why not Gd: Gd is the share card and the read view. Deferring the head leaves this sprint's
signature moment landing out of view on most laptops for a whole sprint.

I rejected one alternative: linking the key plan to `/work/<slug>#system`, so the press lands with
the whole sheet in view. The payoff is bigger, but it skips the title and the summary (the owner's
facts) for every key-plan visitor. Under reduced motion it would also land mid-page with nothing to
explain why.

## Changes for Forge

1. **Must: the case study's figures beside its title from 1024.** In `app/globals.css`, add this
   after the `@media (width >= 64rem)` block that pads `.doc-head` (near line 6384). The
   `justify-self` matters: without it the back link, as a grid item, stretches from 112 to 899 px,
   and its target and focus ring stretch with it (measured).

   ```css
   /*
    * The case study's head from 1024 (.crew/sprint/89/review-iris.md, the fold): its figures stand
    * in the head's right third, beside the title and the lead, where the row's third figure stood,
    * so the plate rises by the figures' row and the drawing a key-plan press opens lands with its
    * path in the first screen from 768 px tall. The rows are the back link, the title and the lead;
    * the figures span the last two, and the lead's 1fr row takes any height they add, so the title
    * and the lead keep their spacing. The DOM order is unchanged, so Tab and reading order are.
    * Screen only: print keeps the row. /evals's head is main's child and keeps its row.
    */
   @media screen and (width >= 64rem) {
     article > .doc-head {
       display: grid;
       grid-template-columns: minmax(0, 1fr) calc((100% - 48px) / 3);
       grid-template-rows: auto auto 1fr;
       column-gap: 24px;
     }

     article > .doc-head > * {
       grid-column: 1;
     }

     /* A grid item stretches: the link would take the column's width as its target and ring. */
     article > .doc-head > .doc-back {
       justify-self: start;
     }

     article > .doc-head > .doc-results {
       grid-template-columns: 1fr;
       grid-row: 2 / 4;
       grid-column: 2;
       align-self: start;
       margin-top: 0;
     }
   }
   ```

2. **Should, and only with change 1: a height floor on the move.** In `app/globals.css`, "The plate
   opens", wrap the `@container plate (width >= 63em)` rule that names the plate in
   `@media (height >= 48rem) { … }`.
   - **Why:** with change 1 the lowest spine is at 755 px. Below 768 tall the drawing would settle
     with its path at or under the fold: at 1536 × 730 two spines land at 728, 2 px above it. There
     the press becomes the plain cut a riser already is.
   - **Measured on the prototype:** 1536 × 730 cuts, with no plate group. 1440 × 790 moves, and at
     200 ms the gateway's whole fork is in view.
   - **The comment:** add "and where the window is at least 48rem tall, so the drawing's path lands
     in view".
   - **The contract's checks are unaffected:** G17 runs at 1440 × 900, and Back is a cut everywhere.
   - **Not without change 1:** without it the floor would need about 56rem, and the move would be
     cut on nearly every laptop.

Checks for Probe, if Atlas takes them:
- **With 1:** at 1440 × 900, in CI's shell, on each case study the results' left edge is at or
  right of the lead's right edge; the plate's widest path is above the fold; and `.doc-back` is no
  wider than its text plus 1 px.
- **With 2:** at 1440 × 700 the sheet's plate computes `view-transition-name: none`.

## Scores (rubric weights, G23 at 1440 × 900)

| Build | Design ×2 | Originality ×2 | Craft | Function | Weighted |
|---|---|---|---|---|---|
| As built | 8 | 8.5 | 7 | 8.5 | 8.1 |
| With change 1 (and 2) | 8.5 | 8.5 | 8 | 8.5 | 8.4 |

- **Design:** one sheet moves and the page holds still. That's restraint in the site's own drawing
  language. As built, the landing composition for three systems holds it at 8.
- **Originality:** a key plan opening its plates is this site's grammar, not a page-swap effect.
  Pixel steered away from the browser's default root crossfade.
- **Craft:** the hand-over is tuned (under 2x size, paths on paths, the film). As built, the payoff
  lands below the fold for three of five.
- **Function:** reduced motion, Calm and Off make no move. Back returns with the title in view. `/`
  ships no new script.

## Hard gates

- **No placeholder** is added.
- **axe** (wcag2a, 2aa, 21a, 21aa, 22aa) finds 0 serious or critical issues on `/`,
  `/work/hybrid-rag` and `/work/ai-gateway`, light and dark, at 1440 × 900 in Chrome 158.
- **The detector** found one warning, `.trials-bracket` (side-tab, `app/globals.css` 6720). It's
  on main already and it's a resize corner. Nothing is at error level, including my change 1.
- **Reduced motion and modes:** under reduced motion `pagereveal` has no `viewTransition`. Under
  Calm and Off it's skipped (`ready` rejects). Back returns to `/` with the document-ai title in
  view at y 462 in all four modes.
- **320 reflow and the phone budget:** below 1090 px the sprint adds only the case study's 194 B
  inline script (G21 is Probe's). Change 1 starts at 64rem.

## What I couldn't verify

- Smoothness at 60 fps on a GPU, and Safari 18.2+ (Pixel's list).
- Change 1 under 24 and 28 px default fonts. The switch moves to 1536 and 1792 px, and a value may
  wrap in the third-width column, which only grows it. The large-font sweep should include one case
  study at 1920 × 1080.
- Change 1 in print. It's screen only, so print keeps the row, but I didn't render it.
- Change 1 in the shell at 1024. "3 primary, 4+ models" may wrap there.
- Prototype frames came only from retries. Serving CSS into the destination with `context.route`
  races Chrome's cross-document transition: about half the routed runs revealed with no
  `viewTransition`, and unrouted runs never did. So every prototype frame comes from a retry, and
  every as-built frame is unrouted.
