# Sprint 88 decisions

## 1. Quill's calls on Gb's contract (Atlas)

- **1024 to 1279 wide under 720 tall keeps the particulars rows** beside the drawing, and the key
  plan follows the contact links there (sprint 86's decision 3). W13 at 1024 × 640 stays unedited,
  and a short tablet-landscape window keeps its facts in the first screen. Both blocks are in the
  HTML, one hidden per window; that costs bytes, not script.
- **The suite stays at 496 tests.** The four shards split 124 each, and shard 2 has no margin
  (`.crew/STATE.md`), so the G checks go inside the tests they rewrite.
- **The tilde fix rides along** if it stays presentation-only (a font feature or a glyph swap in
  CSS, never the owner's text): the key plan sets "~" at 17 to 23 px, where it reads as a minus.
- **"Each opens its drawing" is Iris's to reword** on the build: in Gb a press opens the case study,
  not the plate, and Gc is the sprint that makes it true.

## 2. Lens's review: ship, two nits for Gc (Atlas)

Lens said ship on 0d9ea8f (57 turns) and again on the fix round's ea06e58 (67 turns), adding a
stale comment at `app/globals.css:1604` to the nits. They ride with Gc, which touches the key
plan next:
- In forced colours, the hatched and outlined silhouette lines and the hatch keep graphite and
  pencil, because `.key-rows [data-kind]` (0,2,0) outranks the forced rule (0,1,2) at
  `app/globals.css:1854`. They stay visible. The fix is to raise the forced selector above the kind
  rules.
- From 1024 to 1279 under 720 tall, Tab goes from the contact links down to the strip under the
  sheet, then back up to the revision key. The contract asked for this order (G12). Quill and Iris
  decide in Gc whether the strip reads where it tabs.

Iris's G16 is in `review-iris.md`: better at all four windows, averaging 8.3 against production's
8.1. Her formal read on the preview stays open, because the cloud's proxy refuses Vercel previews.

## 3. Fix round 1: B3.1 in CI (Forge)

CI's shard 3 on 1d54d07 failed B3.1: 22,498 pixels outside the profile changed at the model's
hand-off, at 1440 × 900 and DPR 1. The cause is in `.crew/STATE.md`: CI's Chromium composites text
over the model's layer without LCD anti-aliasing. Forge reproduced it to the pixel with fontconfig's
`rgba` set to `rgb`, and fixed it in 9404079:
- the head's note stands 2 px in from its fill's edge;
- from 1024 the key plan gets `will-change: opacity`, its own layer from the first paint, so
  nothing re-rasterizes at the hand-off and the text stays LCD.

`will-change: transform` turned the text grayscale, as sprint 39 found. W2's recorded box is
unchanged.
