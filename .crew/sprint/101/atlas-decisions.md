# Sprint 101: Atlas's decisions (folded into decisions.md at the close-out)

## 2. Phones letter the newest plank only (Atlas, a contract change)

Forge measured the narrow drawing (`--narrow-w` 380 px) at 7.3 px of lift a plank: no number fits
inside with Iris's 3 px of air, and 22 led-out numbers can't clear each other along a 304 px hull.
Iris's own 390 × 664 frame letters "99" alone. So below 768 the shown drawing letters only the
newest merged plank and the pencil, in Off and in Full. `.plan-narrow` keeps one span per seat, so
the records are in the markup either way. E1's "each shown drawing letters every plank" holds from
768; at 390 × 664 it checks the newest merged plank's number (and the pencil's in live).

## 3. A number's box is its ink (Atlas, accepting Forge's reading)

Iris's "the number's box fits with 3 px of air" reads as the digits' ink: the span's width by the
figures' height (9 px at 13 px in the suite's shell), plus 3 px on every side. With the 13 px line
box no plank holds a number at 1366 × 625 or 1024 × 768, which isn't what the canvas draws. Led out,
by geometry: 5.0 always; 6.0 below scale 0.918 (two digits) or 0.955 (three); 6.1 below 0.773; 3.0
with three digits below 0.861. Each meets the underside, so each leads below the hull.

## 4. In Full, the 3D leads out what its turned planks can't hold (Atlas, with Pixel)

The turned hull's stern and keel planks are narrower on screen than the 2D's, and 13 px digits there
cross seams and the outline (their best places score 0.6 to −0.8 px against Iris's 1.7 px bar at
1366 × 625). So in Full at rest a number stands either centred on its plank as the canvas draws it,
or at the foot of a leader the canvas draws straight down from its own plank, off the hull, with no
two numbers meeting. That's Iris's own e-1440 frame, which leads out 89, 97, 86 and 93. E1's Full
clause checks the rule, not a list of planks.

## 5. Half a pixel for the baseline's snap (Atlas, with Forge)

At 1024 wide the scale is 0.7699, a lift is 15.0 px between its seams and the figures are 9 px, so a
number's air is exactly 3.0 px. Chromium snaps each baseline to a whole pixel, so "92" reads 2.4 px
above its ink and 3.6 below. Read strictly, no whole plank holds a number at 1024, and 19 led-out
numbers can't clear each other. So E1 allows 0.5 px for the snap at every window: at least 2.5 px
read by pixels, or 2.9 by geometry. Everywhere else the least air is 3.25 px or more.
