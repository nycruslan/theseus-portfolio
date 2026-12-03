# Sprint 88 (Gb): Iris's early look at Forge's build

Verdict: changes. Four cheap fixes, and then I expect to call it **better** at all four of G16's windows.

**What I looked at:** `forge/88` at 38b2ef4. I built it in my own worktree, served it with `next start`,
and drove it with the worktree's own Playwright 1.64 headless shell. WebGL was refused, fonts were
warm, there was no feed, and reduced motion was on. I compared it with production
(theseus-portfolio.vercel.app) at the same windows. Screenshots and scripts are in my scratchpad,
not in git.

**The build failed as pushed:** `pnpm build` threw in `lib/trials-fits.ts`. Fit 5's query opened
twice and fit 7's had gone. 928021e fixes both. I checked that only with grep (each query now opens
once); I haven't built it. Everything below is 38b2ef4 with only those two queries patched, which
changes nothing on `/`.

## First verdict against production (G16)

| Window | Verdict | Why |
|---|---|---|
| 1440 × 900 | **better** | The corner reads as A2's frame: "Key plan" sits on the Profile caption's line (both tops at y 131.4; the prototype's 13 px rise is fixed). It names five systems with his figures where the body plan nobody read and four prose facts stood. The links and the band are unmoved (866.3 and 547.3). |
| 1024 × 768 | **better** | Five named systems replace the body plan and the prose facts. The band grows 69.6 px and the links' foot goes from 632 to 701.5, so 66.5 px are spare. |
| 1366 × 625 | **better** | Compact rows in two columns, with no wraps. The links are unmoved (606.5). |
| 390 × 844 | **better** | After the links: "Key plan", Leads, and three systems with their figures in the first screen, where production shows prose facts and the start of Revisions. |

axe (B2.9's tags) is clean in light and dark at 1440 × 900, 1024 × 768, 390 × 844, 1366 × 625 and
1024 × 640. At 320 nothing scrolls sideways (scrollWidth 320). The detector's one finding in
`app/globals.css` (`.trials-bracket`, "side-tab") is already on main, and it's a resize corner, not
a card tab. Nothing in the block animates.

## Changes for Forge (in order)

1. **In forced colours the enlarged tilde wipes out the line above it** (`app/globals.css`,
   `.approx`). The 1.3em span gets a text backplate the height of its font's content area (81 px on
   a plate figure), even with `line-height: 0`. On `/` it cuts the descenders and underline off the
   title above: "Hybrid" reads "Hvbrid", and "Model-agnostic" and "Several thousand" lose their
   lower parts. On `/work/multi-agent-platform` it erases the first 100 px of the ink rule over
   "~55%".
   - Measured fix: `@media (forced-colors: active) { .approx, :has(> .approx) { forced-color-adjust:
     none; color: CanvasText; } }`.
   - Setting it on the span alone isn't enough, because the parent's line backplate still grows.
   - The colour must be named. Under `none` the span inherits the parent's unforced ink
     (rgb(17, 28, 34)), not CanvasText.
   - G14's forced-colours clause needs the links readable, and today they aren't.
2. **Two columns take their sizes from the corner, not the window** (`.key-plan` and the
   `columns: 2 260px` rule). Titles wrap today:
   - 1440 × 700, a 332 px column: the window's 1440 sizes are 15 px titles and an 88 px silhouette;
   - 1920 × 950, a 328 px column: the same;
   - 1280 × 680, a 296 px column: one title and one label.

   Each wrapped title hangs its silhouette between two lines. The fix: put
   `container: key / inline-size` on `.key-plan`, then set the sizes on `.key-rows`:

   | Corner width | Title | Value | Silhouette |
   |---|---|---|---|
   | `@container key (width >= 34rem)` (two columns start at 544 px) | 13 px | 17 px | 64 px |
   | `@container key (width >= 40.5rem)` | 14 px | 20 px | 80 px |
   | 1024 × 640's strip (it's 992 wide but its columns are 298 px) | 13 px | 17 px | 64 px |

   Measured on the shell, it leaves no title wrap at 1440 × 700, 1920 × 950, 1366 × 625, 1536 × 715,
   1440 × 620, 1536 × 640, 1600 × 700, 1680 × 720 or 1280 × 680. Every key plan foot is at or above
   yours, so no band grows: 1440 × 700 goes from 279.2 to 266.9, and 1366 × 625 stays 266.9.
   One-column windows are unchanged (1440 × 900, 1280 × 720, 1024 × 768, 390). Re-check the
   near-wraps in CI's shell.
3. **1024 to 1279 from 960 tall: the drawing gives way so the corner keeps 23rem** (fit 7's block).
   At 1024 × 1000 the corner is 251 px wide, and six lines wrap: the Leads phrase, two titles,
   "firm-/wide" split at its hyphen, "Typical feature ship / time" and the flagship label. That's
   the weakest window in the build. The same regime covers a 12.9-inch iPad in portrait
   (1024 × 1366).
   - Measured fix (each in its own box): `main > [data-plan] > .plan-wide { width: min(100%,
     (100% - 82px - 23rem) / 0.66151) }` and `.key-plan { --key-draw: min(100% - 2px, (100% - 84px
     - 23rem) / 0.66151) }`.
   - Result: no wraps at 1024 × 1000, 1024 × 1366, 1180 × 1000 or 1279 × 1000. At 1024 the
     band's foot is 381.6, as at 768, and the drawing's stations 0 to 10 span 470 px (571 today, 409
     at 768).
   - The key plan's left edge stays on the DWL lettering + 54 px by your own formula, 25 px clear of
     "Base".
   - Fit 7's words change with it (below).
4. **Callout labels and titles balance where they wrap** (`.key-callout > span:last-child`,
   `.key-rows a`: `text-wrap: balance`). At 320, in 1024 × 640's strip and at 1280 × 680, "Manual
   processing cut on the flagship / workflow" leaves "workflow" alone on its line. Balanced, it
   breaks as "…cut on / the flagship workflow".
5. **1024 × 640's strip has a doubled ink rule** (the strip rule, `.key-leads`). The Leads row's
   ink rule sits 13 px under the frame's ink line. The frame's line is the head rule here, so drop
   the Leads row's `border-top` in the strip, as the particulars' strip once did.

Nits; take them if they're free:
- At 1024 × 768 the Leads line sits 3.5 px above the Profile caption's baseline (1366 × 625:
  4.7 px). It's a near-miss my own frame had too. The drawing has 90 px free under it, so a few px
  of its top offset there would align them with no band growth.
- On the plate the 1.3em tilde reads as "~ 55%", a space wide at 44 px. `margin-inline-end:
  -0.06em` on `.approx` closes it.

## Forge's three calls

1. **"Each opens its case study": confirmed.** It's true in Gb, it has no digit, and it sits on the
   Profile line at 1440 × 900 and over the rows at 390.
2. **Forks drawn as the plate's riser draws them, a rail with rungs: confirmed.** At 3x, every
   fork reads as parallel parts at 88, 80 and 64 px. The multi-agent row's valve and T-bar are
   crisp, and the hatched and outlined ends stay graphite against the ink path. MCP's four-stack is
   the densest, at 64 px, and still separate from its neighbours. Curves would have blurred, as you
   found.
3. **At 1024 × 768 the drawing stays top-aligned: confirmed.** Centred, its Profile caption would
   fall about 45 px below the key plan's first line, leaving an L-shaped void with no shared top.
   Top-aligned, the one void sits at the band's foot on the left and reads as the sheet's margin.

## The other windows Forge asked about

- **Short laptops (1280 × 720, 1366 × 625, 1440 × 700):**
  - 1280 × 720 is one column, unwrapped. The band grows 14.3 px and the links' foot goes from
    673.7 to 688.0, leaving 32 px spare.
  - 1366 × 625 is right as built.
  - 1440 × 700 needs change 2.
  - The compact style has no head and 4 px rows, which is right for these windows. Don't add the
    head where it would grow the band.
- **1024 × 640:** the fallback is right. The particulars stand beside the drawing as on main, the
  links' foot is 632 as on main, and the key plan is a three-column strip under the sheet. Fix
  changes 4 and 5 in the strip.
- **1024 × 1000:** change 3.

## The trials' words (mine, per the contract; for `lib/` and Probe's e2e copies)

The "said" lines lower-case the first word as today.

| Where | Words |
|---|---|
| Fit 2 | "The drawing's plank numbers drop a size to fit its shallower planks." |
| Fit 5 | "The drawing gives way, and his figures stand beside it." (Forge's) |
| Fit 7, with change 3 | "The drawing narrows only as far as his systems need beside it." |
| Fit 7, if change 3 is left out | "The drawing keeps its full width, and his systems take its corner." |
| W1 | "On each laptop window the crew checks, in light and dark and whatever the crew is doing, his name, role, summary, systems and contact links fit the first screen." |
| W13 | "On each tablet window the crew checks, in light and dark and whatever the crew is doing, his name, role, summary, figures and contact links fit the first screen." |
| P3 | "Whatever the crew is doing, in light and dark, his systems fit the first screen with his name, role, summary and contact links, every one on a laptop and the first on a phone, none as large as his name." |

- Fit 6 is unchanged. The contract's "fits 2, 5 and 6" means 2, 5 and 7.
- I wrote "systems", not "key plan": the "Key plan" lettering shows only at A2 windows and on
  phones, so most laptop visitors never see the term.

## Scores (rubric weights; 38b2ef4 as built)

| Window | Design ×2 | Originality ×2 | Craft | Function | Weighted |
|---|---|---|---|---|---|
| 1440 × 900 | 8.5 | 8.5 | 8 | 8.5 | 8.4 |
| 1024 × 768 | 8 | 8.5 | 7.5 | 8.5 | 8.2 |
| 1366 × 625 | 8 | 8.5 | 7.5 | 8.5 | 8.2 |
| 390 × 844 | 8.5 | 8 | 8 | 8.5 | 8.3 |
| 1440 × 700, 1920 × 950, 1280 × 680 | 7.5 | 8.5 | 6.5 | 8 | 7.8 |
| 1024 × 1000 | 7 | 8.5 | 5.5 | 7.5 | 7.3 |

Production's `/` scored 8.1 at sprint 86. G16's four windows average 8.3. 1024 × 1000's craft is
under the 6 floor until change 3 lands. Forced colours (change 1) costs function wherever a "~"
figure stands under a title.

## Re-check on 949239d (Iris, relayed by Atlas)

Every change above is resolved, so the early look reads ship; the formal review comes on the PR.
Built 949239d with `next start`, WebGL refused. Change 1 is replaced by a better fix, a one-glyph
"Figure Tilde" `@font-face` instead of the span: forced colours are clean at 1440 and 390, and
plates G1 keeps its text node. Changes 2 to 5 landed; no title wraps at the eight windows re-shot,
and 1024 × 1000 has a 368 px corner. axe is clean in light and dark at five windows. Accepted:
Forge's type-step sizes (B4.24 wins) and the declined Leads-baseline nit.
