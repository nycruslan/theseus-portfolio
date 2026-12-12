# Sprint 109 decisions (Atlas)

1. **Storage builds without waiting.** The Owner's pick on #186 ("may the browser keep one number")
   is unanswered; it can be undone, so Fd builds the recommendation and repeats the pick on #191.
2. **The words are Iris's, not the canvas's** (`iris.md`): "Since your last visit: ▭ 6 of 22
   replaced.", "… all 22 replaced.", "Since your last visit: no plank replaced." (no swatch), the same
   in the key and on the crew line. The canvas's "it has replaced 6 of the 22" set four lines at
   1366 × 625 and the placeholder phone line ran 293 px in a 288 px column at 320 (Forge's measures).
3. **Contract correction:** the key's caption sets 3 lines at 1366 × 625 today, not 4. The check is
   "keeps the first visit's line count at each window" (N7).
4. **The caption holds its height through the swap** (Atlas, on Iris's question): at in-between
   widths (1424 × 700, 1456 × 711) the returning words set fewer lines than the server's; the
   paragraph keeps its old height, leaving a blank line until reload, so CLS stays 0. Forge sets it
   only when the swap shortens the paragraph.
5. **One visit, one base** (Pixel): the first load of a visit keeps what it read in
   `sessionStorage` as `theseus:base`; later loads in that visit read it, never `theseus:seen`.
   `localStorage` holds only `theseus:seen`.
6. **A leaving plank no longer on the page** (86 at seen 101) leaves unnumbered in its newer
   neighbour's wash (Pixel; Iris reads it). No number rides a plank that isn't its own.
7. **N1 reads the rewound hull,** not G3's moving-seat read, which can't tell a replayed seat from
   an untouched one (Probe; calibrated at ≥0.99 kept for untouched seats, 0.00 for replayed).
8. **Rider found a minifier bug** (Pixel, c52d687): lightningcss 1.32 drops `translate` from a block
   that also sets `transform`. Fixing Lens's fill-mode nit exposed it (M1, M2 red); the same bug had
   turned main's laid-ride cut into a slide. With WebGL refused, main ends the 2D beats holding 88
   animations at 1440; this branch holds 0 and is pixel-identical to the server's drawing.
9. **Iris's read: ship, 8.9** (`/tmp` evidence named in her report; summary in the PR). She accepted
   Pixel's two calls: 86 leaves unnumbered rather than in a guessed wash, and the words swap at
   the loft's first frame, when the chunk commits to the 3D, so a late WebGL refusal keeps the
   server's sentence.
10. **Lens round 1 (54a07c1): changes.** Important: after the swap, Off or print leaves the
    returning words over the 2D drawing's first-visit rims. Pixel restores the server's sentence
    when the model stops for Off and around print; Probe adds the check. Nit, settled here: while
    the crew has a sprint in pencil, its seat is left out of the returning count, as Fb leaves it
    out of the first visit's, so a visitor 22 or more merges back reads "21 of 22" then. The pencil
    seat holds a plank in progress, not a replaced one.
11. **Lens round 2 (5812f2e): ship,** with two nits carried to the next sprint on this code
    (`retro.json` followUps): the restore keyed on the mount leaves two short windows, and the swap
    at large reader fonts is unread.
