Verdict: ship. 8.9/10 at 1440 × 900. The first verdict passes J9 at every window it names.

# Sprint 96, Ja: Iris's J9 read (the stop rule)

I read the build on `forge/96` at 0d7c4e1 against production
(https://theseus-portfolio.vercel.app, 5 Dec). Both were framed in Playwright's headless shell at
1× with web fonts loaded:
- **The build:** Forge's frames in `.crew/screenshots/96/` (forge/96 worktree), plus my own
  build of 0d7c4e1 in a scratch worktree, which gave the same `[data-plan]` values.
- **Production:** my frames.

Production's frames show the live sprint marker on the hull ("96 … drawing now"). The local build
has no feed, so its frames don't. It's a state both will show after the merge, so I scored both
sheets at rest.

## The first verdict, window by window

| Window | Production | Ja | First verdict | J9 asks |
|---|---|---|---|---|
| 1440 × 900 | 8.7 (8.5 / 9 / 8.5 / 8.5) | **8.9** (9 / 9 / 8.5 / 9) | **Better** | Better: met |
| 1366 × 625 | 8.9 (9 / 9 / 8.5 / 9) | **8.9** (9 / 9 / 8 / 9.5) | **The same: a trade, named below** | Not worse: met |
| 1024 × 768 | 8.4 (8 / 9 / 8 / 8.5) | **8.75** (8.5 / 9 / 8.5 / 9) | **Better** | Better: met |
| 390 × 664 | 8.2 (8 / 8.5 / 7.5 / 8.5) | **8.3** (8 / 8.5 / 8 / 9) | **Better, narrowly** | Better: met |

Scores are design ×2 / originality ×2 / craft / functionality, weighted as in `design/rubric.md`.
They're calibrated to my sprint 95 canvas, which scored production at 8.7 at rest at 1440, 8.9 at
1366 × 625 and 8.2 at 390.

- **1440 × 900: better.**
  - The five notes fill the one weak place on the sheet, the empty space under the lead
    (y 359–512 on production), at y 369–489.
  - The two columns now end on the same line. The last note's underline and the key plan's foot
    rule both sit on pixel row 483.
  - The band gives up 5.6 px of its 8 px budget. The wake keeps every week from 13 Oct.
  - What holds it at 8.9: five underlined lines in a row are heavy, and a list of principles is a
    familiar portfolio form. The drafting "Notes" block keyed to the systems makes it this site's
    own, but originality stays at 9.
- **1366 × 625: the same. Not worse, which is what J9 asks here.**
  - The canvas expected the band to lose 25 px here. It loses nothing: the band top stays at
    311.3, the wake keeps the same weeks from 26 Oct, and the links stay at 598.1.
  - The notes fill the right column's leftover space under the rows. The rows now end at about
    y 293, level with the lead (about 290).
  - **The trade to name in the PR:** in return for his calls beside each system, the rows get
    denser:
    - the compact heads go from 4 px to 3 px;
    - the note sets on a 16.25 px line;
    - the flagship's note wraps to two underlined lines.
    Craft gives up half a point and function gains half a point.
- **1024 × 768: better.**
  - The notes sit under the lead (my pick) and fill the empty strip of the left column.
  - The wake gains three drawn weeks: production starts at 16 Nov with "67 earlier", the build at
    26 Oct.
  - The cost: the band gives 67.1 px (308.4 to 241.3) and the hull draws smaller, at its floor.
    The right column now ends about 70 px above the left, the mirror of production's stagger and
    about the same size.
- **390 × 664: better, narrowly.**
  - Production's first window has two of the three things `PRODUCT.md`'s executive asks for "at
    once", scope and scale. Ja's has all three: scope and scale in the lead ("several thousand
    employees use every day"), and judgment in five decisions, each one tap from its reason.
  - The build is tighter than the canvas: the links end at 460, not 483, the drawing is wholly in
    view, and the key plan's head shows at the fold as a sign there's more.
  - **The cost:** the flagship system's two figures and the Leads row move below the fold. The
    links move 149 px and still end 204 px above it.

## Hard gates: all pass

- **No placeholder:** the diff adds no `TODO` or stand-in text.
- **axe:** 0 serious or critical issues at 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664 and
  320 × 568 in light, and at 1440 and 390 in dark. The tags were wcag2a, wcag2aa, wcag21aa and
  wcag22aa. That includes colour contrast on the muted "Note" labels and the short names.
- **The design detector:**
  - Scans of the built page at 1440 × 900 and 390 × 664 find nothing at error level, only one
    advisory note about the hull's existing hatching.
  - A scan of the changed files has one finding, the trials bracket at `globals.css` line 7665. It
    dates from 13 Nov and is a corner mark, not part of this sprint.
- **Reduced motion:** with reduced motion on, the top 520 px of the page is identical across
  1.5 s. The notes don't move.
- **320 wide:** nothing scrolls sideways (the page is 320 px wide). The flagship's note stands
  alone, as the contract says.
- **The phone budget:** at 390 × 664 on the build, with the CPU slowed 4× and a slow network, the
  largest paint (the lead paragraph, the same element as on production) came at 1.25 to 1.64 s
  over three loads, against production's 1.35 to 1.47 s. CLS was 0 on both.
- **Scripts off:** five notes show at 1440 and at 390. A keyboard focus on the first note draws
  the site's ring, and hover thickens the underline.

## Cheap changes for Forge (none blocks the ship)

1. **Line up the row notes with Leads.** In the rows the "Note" label column is 40 px wide.
   "Leads" above it uses 45 px, and the notes under the lead use 46. So in the left column at
   1366, the flagship note's text starts at x 705 while the Leads text starts at x 710.
   - The fix: give the row note's label the Leads label's width.
   - After it, re-read `[data-plan]` at 1366 × 595. It's at 223.4, only 1.7 px over the wake's
     switch. If any note wraps anew, leave the change out.

## For the PR and a later sprint

- **1280 × 680:** outside J9 and J4, and no budget is set there.
  - Three of the five row notes wrap in the 275 px columns, so the band gives up 19.9 px
    (288.3 to 268.4).
  - The wake draws two fewer weeks: production starts at 13 Oct with seven crests, Ja at 26 Oct
    with five.
  - 1280 × 720 keeps the same weeks as production (from 26 Oct). 1180 × 740 and 1024 × 640 are
    unchanged from production.
  - That window is a 1280 × 800 laptop's browser window, so name it in the PR as a trade.
  - A later sprint could measure the flagship's note alone in the rows from 1280 to 1365 wide
    under 720 tall.
- **The "Notes" label over a single note** (1180 × 740 and the short phones) follows drafting
  convention: a sheet's general-notes block is titled "Notes" whatever the count. Keep it.

## What I couldn't verify

- Real GPU, Firefox and Safari.
- Forced colours and print (J8, Probe's).
- Tab order (J5, Probe's). I checked only the first note's focus ring at 1440.
- The 1.3 px of floor headroom at 1024 × 768, with a fallback face. Forge's item 4 shows a wider
  face wraps the note while the gap holds at 16 px. I didn't re-measure the band in that case.

## Evidence

Each pair is production on the left and Ja on the right, in my scratchpad:
- `j9-1440x900-production-vs-ja.png`
- `j9-1366x625-production-vs-ja.png`
- `j9-1024x768-production-vs-ja.png`
- `j9-390x664-production-vs-ja.png`
- `j9-1280x680-production-vs-ja.png`

The build's own frames are Forge's in `.crew/screenshots/96/`.
