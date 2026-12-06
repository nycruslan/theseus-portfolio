# Sprint 101: decisions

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

## 8. The phone's hull rests inside the band (Atlas, with Pixel and Forge)

CI on 9848472 found the settled phone hull's shadow reaching y 670 at 390 x 844, past the band's
foot on the default server (653) but not on the live fixtures (671, where "100" goes `plan-deep`),
so B4.21 read 20 % of the hull as changed. Two ways out: fit the rest frame inside the band, or
always reserve `plan-deep`'s foot below 768 (+17.7 px, another heights re-read, and the strip's foot
out of the first window at 390 x 664). The window cuts the band at 664 anyway, so the rest frame
fits: `SETTLE_NARROW.dy` 26 → 4 and the shadow tied to the hull (`SHADOW_UNDER`).

## 9. The phone's band is 108 px, not 146 (Atlas, from Forge and Probe)

W11's band heights below 768 were read at a3b98df, a build that failed C9. afeda7f took the strip's
empty head out of the phone's `[data-plan]` box so C9's grid clears the control row; Probe confirmed
no pixel moves (the drawing's and foot's tops within 0.016 px). The rows were re-read on the fixed
build. At 320 x 568 the band grows to 110.3 px, because "100" sinks under the station figures there.

## 10. The trials' sweep is retaken (E5)

E5's crew line puts the links 24 px lower below 1024, which the contract's "Rewritten" list names.
`lib/trials-sweep.json` was retaken on the fixed build, and T3's readings follow it (107.4 at
320 x 568, 193.2 at 390 x 664).

## 11. Checks corrected, not loosened (Probe)

W7 sets the riding numbers and the keel's words aside when it compares Off's layout with Full's (they
follow the 3D by E1), and still requires each to show in every mode. B4.3's copper allows the key's
"Drawing now" row, which E3 makes copper, as B4.17 already did.
B3.15 compares the numbers after a restored context with those shown at rest before the loss (E1 has
every number ride in Full), and B3.7 reads plank fills at the centre of the pixel it samples, so the
narrow drawing's 5.0 is read on its fill, not the outline's anti-aliasing. Neither bound moved.

## 12. Iris's read, E9 (the stop rule): ship after four fixes

Her first read of the fixed build was `changes` (8.6): better at 1440 and 390, level at 1366, level
to worse at 1024. Four fixes followed:
- M1: the keel's words crossed the band's foot rule in Full (by up to 11.7 px). The L's drop now
  shortens by `--keel-cut`, so the words end 6 px over the rule, the leader at least 8 px.
- M2: a number led out "left of its stern end" stood on another plank's face (84 at 1024). That
  option is gone: a number stands on its own plank or hangs below the hull on film.
- M3: numbers on overlapping lines keep 8 px between their boxes, not 4 (ruling 7 raised), and keep
  4 px off other numbers' leaders.
- M4: on phones every led-out number hangs under the station figures, in Off and Full, never in the
  figures' row; its leader stays 4 px off the station lines. The phone's band is 114.6 px at 390.

Her second read: `ship`, 8.7 fresh (8.9 on her chain). Better than production at 1440 × 900 (8.95
against 8.7), 1366 × 625 (8.8 against 8.75), 1024 × 768 (8.7 against 8.67) and 390 × 664 (8.45
against 8.3); Off at 1440 reads 9.0 against the 8.75 bar. FADE_HULL stays 0.8. She accepts the
phone's Full "100" standing 9 to 10 px forward of the 2D's spot (it rides its turned plank) and
86's 3.9 px to a leader at 1280 × 800. To Eb: leaders 4 px from numbers and station lines at every
width (2.7 px at 768 × 1024 and 792 × 575), the stern's density at 1024, "100 86" on one baseline at
1440, ruling 7's mid-strake air, and the dark hull's luminance (ruling 6).

## 13. Lens's first review: two Important bugs, fixed

- Switching numbers lost their led-out move in print and in forced colours after a Full visit,
  since `data-state` outlives the canvas there. The move now applies everywhere and is reset only
  for the lofted states on screen; B3.14 now reads it in both (it failed on aab5504, passes after).
- The hull-fade cache wasn't reset when the canvas crossed to the other drawing, so after a
  phone-to-wide resize the wide outline stayed at full ink. `apply()` resets it now.
- B3.1's hand-off at 390 read 386 px changed on CI's LCD text: the phone's number, under the figures
  since M4, overlapped the canvas at frame 1. The canvas is clipped under the hull at frame 1.

A known gap, for Eb: real paper (Letter, A4) lays `/` out under 64rem, so a printed page shows the
crew line but not the caption, key or keel's words. E8's print read emulates a 1440 px page. The key
needs a designed place in the one-column print, which is Iris's call.

## 14. The phone's dotted leader (Iris's ruling, from Lens's second review)

Lens found that on phones, where only the newest plank is lettered (decision 2), 15 of the 22 seats
have no underside stretch clear of the station lines and figures, so the number fell back to "left
of its stern end" on a neighbour's face, the place M2 and M4 removed. The close-out's own retro makes
0.2 the newest seat, one of the 15. Iris's rule, below 768, Off and Full:
- The number always hangs in the tier under the station figures, so the band's height never depends
  on which seat is newest (114.6 px at 390, 99.3 at 320).
- Where its plank meets the underside at a clear column, the leader drops straight from there.
- Otherwise a dot on its own plank's face (3 px at 390) and a straight leader inclined 45° to 75°,
  which may cross strakes, the outline and station lines but never a butt, and keeps 3 px from the
  figures. A vertical line through the planking would read as a station line or a butt; a drafting
  leader into an area is inclined and ends in a dot.
Rejected: a vertical drop across other planks, narrower figure zones, and the room above the sheer
(the 3D's deck fills it in Full).

In Off all 22 seats hold it at 390 and 320. In Full 14 of the 15 dotted seats do; seat 1.0's turned
plank is too thin for the dot at any column, so its number leads straight out of its underside, 44 px
above Off's tier at 390. Accepted for Ea (1.0 is the newest seat only at sprint 111) and sent to Eb.

## 15. The key holds three rows (a contract change to E3, after Lens's third review)

E3 wrote one key row per week, unbounded, and the band holds about one more 21 px row: at 1024 × 768
the key's foot is 8 px over the foot rule. The first merge on or after 7 Dec opens a fourth week while
16 to 22 Nov still holds planks aboard, which in live state puts "Drawing now" past the rule at
1024 × 768 and 1366 × 595. Past two fix rounds, this is taken as a scope cut, not another round: the
key shows at most three week rows. A run of empty weeks folds into one "… · none merged" row, and
past three rows the newest two stay and every older week folds into "Before <d Mon> · A of M", so the
counts still sum as E3's truth clause wants. B2.3 now reads the rows' foot against the band's on a
fourth-week fixture. The words are provisional; Iris may revise them in Eb.

## 16. Lens ships; two nits ride with Eb

Lens's fourth review on 5aad60b: `ship`. Two nits ride with Eb, which retunes this code:
- The retaken sweep turns 320 × 460 (a first-generation iPhone SE in Safari with both toolbars) from
  afloat to sunk by 0.6 px: the crew line's 24 px pushes the contact links just under that window's
  foot. Every pinned window holds, and laptop windows 460 tall sank on main already. Accepted for
  Ea, so the contract's "no contact link leaves a first window" holds at every window it pins but
  not at 320 × 460. Eb can take a pixel back under 331 px wide and retake the sweep.
- Comments in app/globals.css (:661) and lib/model/ghost.ts (:762, :1126, :1189) still describe
  the "left of its stern end" lead that M2 and decision 14 removed.

## 17. The close-out's own retro, read by the suite (Probe)

The close-out's retro made 0.2 the newest seat and sprint 101 a closed record with no merge.json yet.
Two checks failed on it, both in the check, not the product: B2.3's fourth-week site invented a
sprint 101 (now the next sprint past every retro, copied from the newest merged record), and B1.4's
floor read exempted only vertical leaders, so it flagged 0.2's dotted leader, which runs under the
figures by decision 14 (now exempt only where the seat shows a dot).
Then CI on f3a3f58 found three more: B3.7 sampled 0.2's fill on its dot, and B3.16 knew only vertical
leaders in Full (both now read decision 14's dotted form); and T37 found /log/101's three-line goal
pushing its heading under the fold at 320 × 568, so the retro's goal is shorter (70 characters fit).
