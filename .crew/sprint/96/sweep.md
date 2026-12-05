# Sprint 96: the sweep of Ja's windows (Forge)

The contract's "The windows to sweep" (`.crew/sprint/95/first-contract.md`), all 27, read in
Playwright's headless shell. That's the suite's browser: `chromium.launch()` with
`devices["Desktop Chrome"]`, web fonts loaded, scripts on, the feed down.
- **"Ja"** is a local production build of `forge/96` at db07118, the final CSS, with the rows' 3 px heads
  (`decisions.md` 9).
- **"Main"** is https://theseus-portfolio.vercel.app read in the same shell on 5 Dec. Its contact
  links and `[data-plan]` match Probe's reads of main 691a563 to 0.1 px where he quoted them: links
  868.2 at 1440 × 900, 598.11 at 1366 × 625, 568.11 at 1366 × 595 and 691.34 at 1280 × 720;
  `[data-plan]` top 511.52 at 1440 × 900.

All values are CSS px from the window's top:
- **Notes:** the shown `a[data-note]`s' top and bottom.
- **Links:** the shown contact links' bottom.
- **Band:** `main > [data-plan]`'s top. Below 1024 that's the drawing's top.
- **Fold − links:** how far above the window's foot the links end.

| Window | Placement | Notes, top to bottom | Links' bottom, main → Ja | Band top, main → Ja | Band cost | Fold − links' bottom |
|---|---|---|---|---|---|---|
| 1920 × 1080 | five in the rows | 163.6 to 302.6 | 1048.2 → 1048.2 | 387.4 → 387.4 | 0.0 | 31.8 |
| 1920 × 950 | five in the rows | 163.6 to 302.6 | 918.2 → 918.2 | 387.4 → 387.4 | 0.0 | 31.8 |
| 1536 × 715 | five in the rows | 154.2 to 293.2 | 686.6 → 686.6 | 336.9 → 336.9 | 0.0 | 28.4 |
| 1512 × 865 | five in the rows | 161.9 to 300.8 | 833.8 → 833.8 | 378.0 → 378.0 | 0.0 | 31.2 |
| 1470 × 840 | five in the rows | 160.6 to 299.5 | 809.3 → 809.3 | 371.2 → 371.2 | 0.0 | 30.7 |
| 1440 × 900 | five under the lead | 369.2 to 489.1 | 868.2 → 868.2 | 511.5 → 517.1 | 5.6 | 31.8 |
| 1440 × 790 | five in the rows | 158.0 to 297.0 | 760.2 → 760.2 | 357.5 → 357.5 | 0.0 | 29.8 |
| 1440 × 700 | five in the rows | 153.5 to 292.4 | 671.8 → 671.8 | 332.8 → 332.8 | 0.0 | 28.2 |
| 1366 × 625 | five in the rows | 149.6 to 288.6 | 598.1 → 598.1 | 311.3 → 311.3 | 0.0 | 26.9 |
| 1366 × 595 | five in the rows | 149.6 to 288.6 | 568.1 → 568.1 | 307.0 → 307.6 | 0.6 | 26.9 |
| 1280 × 800 | five in the rows | 158.5 to 330.0 | 769.9 → 769.9 | 358.3 → 358.3 | 0.0 | 30.1 |
| 1280 × 720 | five in the rows | 154.5 to 325.9 | 691.3 → 691.3 | 336.8 → 349.8 | 13.0 | 28.7 |
| 1280 × 680 | five in the rows | 152.4 to 323.9 | 652.1 → 652.1 | 325.7 → 345.7 | 19.9 | 27.9 |
| 1180 × 740 | the flagship's alone under the lead | 329.0 to 353.0 | 723.0 → 723.0 | 387.3 → 387.3 | 0.0 | 17.0 |
| 1024 × 768 | five under the lead | 316.0 to 435.9 | 751.0 → 751.0 | 390.1 → 457.2 | 67.1 | 17.0 |
| 1024 × 640 | none | – to – | 623.0 → 623.0 | 312.5 → 312.5 | 0.0 | 17.0 |
| 792 × 575 | the flagship's alone above the links | 262.9 to 286.9 | 305.9 → 339.9 | 318.9 → 352.9 | 34.0 | 235.1 |
| 768 × 1024 | five above the links | 261.3 to 381.3 | 304.3 → 434.3 | 317.3 → 447.3 | 130.0 | 589.7 |
| 430 × 746 | five above the links | 268.4 to 388.4 | 311.4 → 441.4 | 339.6 → 469.6 | 130.0 | 304.6 |
| 412 × 780 | five above the links | 268.4 to 388.4 | 311.4 → 441.4 | 331.8 → 461.8 | 130.0 | 338.6 |
| 393 × 659 | five above the links | 268.3 to 407.3 | 311.3 → 460.3 | 338.7 → 487.7 | 149.0 | 198.8 |
| 390 × 844 | five above the links | 268.3 to 407.3 | 311.3 → 460.3 | 333.3 → 482.3 | 149.0 | 383.8 |
| 390 × 664 | five above the links | 268.3 to 407.3 | 311.3 → 460.3 | 338.7 → 487.7 | 149.0 | 203.8 |
| 375 × 548 | the flagship's alone above the links | 291.4 to 334.4 | 334.4 → 387.4 | 361.9 → 414.9 | 53.0 | 160.6 |
| 360 × 640 | five above the links | 291.4 to 430.4 | 334.4 → 483.4 | 373.9 → 522.9 | 149.0 | 156.6 |
| 360 × 560 | the flagship's alone above the links | 291.4 to 334.4 | 334.4 → 387.4 | 373.9 → 426.9 | 53.0 | 172.6 |
| 320 × 568 | the flagship's alone above the links | 310.0 to 353.0 | 397.0 → 450.0 | 450.7 → 503.7 | 53.0 | 118.0 |

## What the table shows

- **The links never move from 1024.** From 1280 their bottom equals main's to the tenth (J4: within
  1 px).
- **The band's budgets.** 1440 × 900 loses 5.6 px (budget 8). 1366 × 625 loses 0 and 1366 × 595
  loses 0.6 (budget 30).
  - Two calls keep 1366 × 595's `[data-plan]` at 223.4 px: the row note's 16.25 px line and the
    compact rows' 3 px heads (`decisions.md` 6 and 9).
  - The wake keeps its 360 floor and six weeks from 221.7 px.
  - The wake's dates clear the centreline from about 217 px.
- **`[data-plan]`'s height, main → Ja, from 1024:**
  - 1440 × 900: 314.5 → 309.0
  - 1366 × 625: 249.7 → 249.7
  - 1366 × 595: 224.0 → 223.4
  - 1280 × 800: 371.4 → 371.4
  - 1280 × 720: 315.8 → 302.8
  - 1280 × 680: 288.3 → 268.4
  - 1180 × 740: 282.8 → 282.8
  - 1024 × 768: 308.4 → 241.3
  - 1024 × 640: 258.0 → 258.0
  - The rest are unchanged. W3's and W16's 240 px floor holds wherever they read it.
- **Nothing scrolls sideways** at any of the 27 windows. All five systems are wholly in view at every
  window from 1180 wide.

## Five notes at 24 px where the table shows one or none (for a later sprint)

Atlas kept the contract's phone table. These were read by forcing all five on with injected CSS on the
same build:

| Window | Notes, top to bottom | Links' bottom | Fold − links' bottom | Band top |
|---|---|---|---|---|
| 375 × 548 | 291.4 to 430.4 | 483.4 | 64.6 | 510.9 |
| 360 × 560 | 291.4 to 430.4 | 483.4 | 76.6 | 522.9 |
| 320 × 568 | 310.0 to 468.0 | 565.0 | 3.0 | 618.7 |
| 792 × 575 | 262.9 to 382.9 | 435.9 | 139.1 | 448.9 |
| 1024 × 640 (10 px over them) | 307.8 to 427.7 | 674.9 | links out of the window | 442.4 |

- **Iris's 24 px pitch measures tighter than the canvas's estimate.** The links end at y 460 at
  390 × 664, where Iris's frame put them at 483. So five would clear Quill's 40 px margin at 375 × 548
  and 360 × 560, and at 792 × 575 easily.
- **320 × 568 is the only phone window where five don't fit.**

## 1024 × 768, framed both ways for Iris (deviceScaleFactor 1)

These were framed before her pick, with 10 px over the notes. The links' bottom is 751 every way.

| Way | Band top | `[data-plan]` | Frame |
|---|---|---|---|
| Main | 390.1 | 308.4 | `.crew/screenshots/96/production-1024x768.png` |
| Under the lead (her pick) | 459.2 | 239.3 | `.crew/screenshots/96/j-1024x768-lead.png` |
| In the rows | 477.9 | 220.6 | `.crew/screenshots/96/j-1024x768-rows.png` |

Built with 8 px over them, the band's top is 457.2 and `[data-plan]` is 241.3.

## The thresholds from 1024 to 1279 (W16's 240 px floor, `decisions.md` 5)

`[data-plan]`'s height was read with no note, the flagship's alone and all five under the lead, 8 px
over them. The first pass stepped every 10 px of height, 600 to 1000, at 1024, 1180 and 1279 wide.
Each threshold below is the lowest height from which every height swept above it keeps 240.

- **Five**, read 762 to 800 by 2, at 16 widths:

  | Width | 1024 | 1036 | 1040 | 1056 | 1072 | 1088 | 1120 | 1152 | 1184 | 1216 | 1248 | 1279 |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|
  | Five from | 768 | 768 | 770 | 772 | 772 | 776 | 778 | 782 | 786 | 790 | 794 | 796 |

  No note wraps at any of them.
- **The flagship's alone**, read 650 to 674 by 1, at 11 widths. It needs 657 at 1024, 663 from 1168
  to 1216, and 657 at 1279. From 720 tall the key plan stands beside the name and one note costs the
  band nothing: 264.8 px at the least.
- **Under 720 five never fit.** `[data-plan]` with five is at most 190.9.
- **At 960 tall and up** (fit 7's full key plan), five cost nothing.
