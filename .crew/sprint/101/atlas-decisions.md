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

## 6. Iris's early look: what the lettering must also hold (Atlas, from Iris)

Iris looked at forge/101 with pixel/101 merged (verdict changes: better at 1440, level at 1366,
worse at 1024, 390 and 320). Her rules, now part of E1 and E8:
- No number on the base rule: a led-out number hangs between the hull and the rule with at least
  3 px of air on both sides, or below the rule, at least 4 px clear of it and of the station figures.
- A leader is at least 8 px long.
- In Full a number may stand anywhere on its own plank: the 3D slides it along toward amidships
  before leading it out, and an inside number's ink plus 3 px lies within its plank's projected face.
  E1's "the 3D's own place for its seat" means its own plank, not the seat's centre.
- "Keel: his rules" reaches 4.5:1 in Full, dark included.

Her rulings: the 2D hull fades to 0.8 as the 3D settles (`FADE_HULL` 0.8, `FADE_FROM` 0.75), since
at 0 the ink outline reads as a second hull and at 1 the waterline stubs read as stray marks. Pixel's
dark lamp is accepted for Ea (numbers' worst 4.96:1), on a condition for Eb's dark gate: the hull's
face back to production's luminance (0.15 or more on the upper strakes), with the numbers kept at
4.5:1 by their own treatment, not by dimming the ship.

## 7. Mid-strake numbers that fit nowhere stay (Iris's ruling, a known debt)

In Full the turned hull's mid strakes are thinner on screen than 13 px figures plus 6 px of air, and
a mid plank has no underside and no stern end of the hull's to lead out from. At 1366 × 625, 83 and
84 stay on their planks with 2.2 and 2.1 px; at 1024 × 768 seven stay with 0.9 to 2.3 px. Iris
accepts them on three conditions: the ink lies wholly inside its own plank's projected face, crosses
no seam and not the outline, and keeps 4 px from every other number and leader. Nothing under 2 px
at 1440 or 1366, the E1 windows. Leading them down across other strakes, or aft onto 3.0 and 4.0,
or a smaller or different pose at 1024, each costs more. The debt goes to Eb's contract, which
retunes the lighting and may revisit the pose: read the mid-strake air at 1024 in Full and lift it
to 2 px, or rule on it.
