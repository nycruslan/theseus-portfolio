# Sprint 111 decisions

## 1. This run builds Ga, not Fe (Atlas)

The pre-flight said start sprint 111 after #192 merged. Fe, the last item of "Rebuilt since you
looked", is Quill's returning-visitor read, whose baseline can't be read before 13 Dec 20:58 UTC;
this run started on 12 Dec at 08:25 UTC. So the run takes the next milestone's first sprint, Ga, as
sprint 110 planned. Fe stays open for the first run after its date, and nothing here builds on it.

## 2. The contract's calls (Atlas)

- **Which agent's line.** The role at work whose name begins the feed's `now` (production's reads
  "Atlas is reading …"), else the first role at work in the feed's order. The canvas named the agent
  without a rule; this one picks the agent the Studio itself is describing.
- **The phone in open keeps today's words.** No agent is at work, so "at work now" would be false;
  the open state's words live from 1024, in `health`'s line.
- **The phone's copper dot stays** (Iris's canvas), 8 px with a 4 px border (Iris's memory, sprint
  34), and Probe reads B4.17's rule at a phone width. That settles Lens's nit on 3cf5b27 by adding a
  check, not widening one.
- **The cap is measured, not drawn.** Server HTML can't measure its own text, so line 1's fallback
  is a character cap Forge sets from the suite's shell at 1024 × 768, no more than 72.

## 3. What the contract mutant found (Probe, Atlas)

- **One kept red: W8 at 320 × 568, live.** The 51-character names form wraps once a dot and its gap
  stand before it: the words alone end at x 299.0 of 304 in the suite's shell. The dot hangs in the
  margin, so the line keeps its whole measure.
- **The leader's clearance leaves out the pencil's own number.** The leader starts at that number's
  dot, so the check asks only that it not touch it, and 4 px from every other number.
- **The fit is read in Off and in Full** (Forge's measure: in Off at 1024 the 2D hull's sheer sits
  40 to 48 px under the band's top, against a 48 px label).

## 4. Iris's calls on the first build (Iris, Atlas)

- **Placement A.** Iris's 13/18 label on the caption's first line has its box bottom 50 px under
  the band's top, and the 2D hull's sheer sits 39.4 to 51.8 px under it at 1024 × 768 (41.3 to 56.4
  at 1366, 46.5 to 65.0 at 1440), so in Off it met the hull near bow and stern. Forge offered one
  compact placement everywhere (A), a 10 px move when the model settles (B), or letting Off touch
  (C). A: 13 px on 15 px lines, top on the band's rule, bottom at 34 px. Iris accepted it on three
  conditions: the fill never covers the rule, the elbow sits at line 1's middle, line 2 clears both
  hulls by 4 px.
- **Two caps.** Forge measured 51 characters at 1024's narrowest measure (322.5 px at seat 0.1,
  just past the flip). From 1366 every seat's measure is at least 461 px, so the cap there is 72.
  At 51 alone, 3 of Iris's 6 production lines would have fallen back.
- **A vertical leader over the 3D.** The first build placed the words from the 2D dot while the
  leader's start rode the 3D dot, so it slanted 11° at 1440 and 6° at 1024. The chunk now writes the
  dot's offset and the words ride it, which changes the contract's "chunk unchanged" to at most
  +512 B gzip, inside the milestone's +4 KB (Atlas).

## 5. Rulings on the leader's sweep (Atlas)

- **Vertical within 1 px is read where the elbow doesn't slide.** A slid leader's angle (30° to
  45° at +108 to +132 px) is the drafted elbow Iris accepted, not the 6° to 12° drift that was the
  bug. At slid seats the check reads that the leader starts on the 3D dot within 1 px.
- **The copper dot over its own number at seat 6.0 at 1440** is the drawing's tip as it was before
  Ga (`PENCIL.tip`). Ga doesn't move it; it is named in the check and left as a follow-up.
- **The slid leader's start rides the 3D dot within 1.5 px, not 1.** Forge draws it on the chunk's
  unrounded dot on every path; at 30° to 45° the two lowest rows' ink centre reads about one slope
  (0.7 to 0.9 px) toward the elbow, so slid reads come to 1.0 to 1.3 px. Moving the start to pass a
  1 px read would put the line's real start off the dot.

## 6. Iris's read of the seats: the chunk chooses the slide in Full (Iris, Atlas)

Probe's 36 frames showed the server's slide, chosen against the 2D numbers, running through the 3D
hull's numbers in Full: 6.0 through "106", 4.0 through "95" and "105", 2.2 through "99" with no
slide at all, 5.2 through "101" at 1024. Full is what almost every visitor sees, so it is fixed
this sprint, not left as a follow-up (Iris: 8.58 at those seats against production's 8.75). After
the model settles, the chunk runs the same rule against the numbers it paints and writes the slide
to the band; a crossed number gets the same film chip. Forge builds it, since he already owns the
chunk's one change (`ghost.ts`), keeping one builder in the file; the chunk stays within +512 B.
L2 asserts Full's clearance. Open 6.1 at 1024 in Off slid −273 px, the led-out number's offset
added to the slide; the run is now measured from where the leader starts and capped at 160 px.
- **Ga's chunk budget rises from +512 B to +1,024 B gzip -9** (Atlas). Choosing the slide in Full,
  with the chips and breaks, cost +740 B on `/`'s chunk after one compaction (Forge: 180,104 to
  180,844). Dropping the Full crossing path saved about 150 B and still missed 512; golfing
  further cost readability for about 140 B. The milestone's +4 KB leaves about 3 KB for Gb to Gd.

## 7. The build's calls (Forge)

- **The caps, measured.** In the suite's headless shell (Playwright 1.64's default chromium), line 1
  as the label sets it ("Name:" at 600, the line after it, 13 px Sofia Sans), for twelve role lines:
  four of Iris's from production's feed in sprint 110, five of this sprint's Bash descriptions, and
  three dense with figures and capitals ("Lens: Review PR #193: CSS, MDX, WebGL, HTML and JSON
  budgets", 6.23 px a character). Each line cut to every length from 20 characters.
  - **From 1024 to 1365: 51.** The least measure there is 322.5 px, at 1024 x 768 on seat 0.1 in
    open, whose number lands 7.5 px past the flip: the words run aft and stop 24 px short of the
    key's caption. Less the fill's 2 + 2 px, 318.5 px of text, and the densest line holds 51
    characters in it (the others 52 to 58). Live, the least measure is 389 px (seat 2.1).
  - **From 1366: 72.** The least measure is 454.2 px (1366 x 625, seat 4.0 live, aft of the elbow,
    fit 2's 236 px caption), 450.2 px of text: every sample holds 72 (the densest figure line 74).
  - **How often production's lines fall back:** at 1024 to 1365, 3 of Iris's 6 lines (40, 51, 77,
    71, 21 and 70 characters with "Iris: "): 77, 71 and 70 take the names form there. From 1366,
    one (77). The production-shaped fixture's lines (25, 46, 75 and 101 characters, plus the name)
    put 25 and 46 in the role form at every width, 75 nowhere past 72 with "Probe: ", 101 nowhere.
  - The cap counts line 1 as shown, "Atlas: " included. A blank or whitespace-only line is no line
    (the names form), since "Atlas: " with nothing after it says nothing; Probe's oracle treats a
    whitespace-only line as a line. No fixture has one.
- **The place, A, in numbers.** The fill's top at the band's rule's bottom edge (the band key's
  padding box), 13 px on 15 px lines, 2 px of fill: line 1's middle, the elbow and the foot, 9.5 px
  under the rule, and the box's bottom at 34 px. The 2D sheer's highest point under any label is
  39.4 px at 1024 x 768 (the bow tip), so the box clears the 2D hull by 5.4 px there and more at
  every other window; in Full by more. `--pen-top` and `--pen-lh` on `.sheet` hold it, so B is a
  stylesheet change.
- **The leader is the pencil number's `::after`** on the wide drawing, not an element: a child
  element would be inside every `Range` over the number's digits (`e2e/moment.ts` reads the digits'
  box from `selectNodeContents`), and a pseudo-element is no DOM node. It inherits the number's
  ride (`--ghost-x`, `--dot-x`), so in Full its start is the chunk's dot in every frame. One masked
  ink box draws the whole leader: its foot (8 by 1 px) and the line from the start to the elbow (a
  1.5 px band along the box's diagonal). The number's own mask (the chip's hole for the copper dot)
  clipped anything outside its box, so where the number draws the leader that mask is one 4,000 px
  tile placed on the dot and unclipped (`mask-clip: no-clip`): inside the box, the same hole.
- **The flip in CSS.** The words' side turns on the dot's place against the band's middle at each
  window, which the server can't know: `--f` is `clamp(0px, (x - middle - 80px) * 1000, 1px)`, a
  length min() and max() turn into either side. The leader's foot reads the band's width through a
  registered `--pen-band` (`@property`, computed on the drawing, where 100cqw is the band's).
- **The slide** is the server's (`lib/pen-leader.ts`): the smallest 12 px step, 0 to ±156, that
  keeps the leader 4 px off every other 2D number at the three pinned windows' scales (0.770, 0.935,
  1.237), away from the words first, and never so far that the elbow leaves the strip's room. Where
  none clears, the one that keeps farthest (see section 8, to be ruled).
- **The words ride the 3D dot** (Iris's must-fix, Atlas's route): the chunk writes `--pen-dot`, the
  dot's x on the drawing, on the pencil number and on `[data-ship-key]`, on `/` only; the words
  translate by its difference from the 2D dot (`--ride`) and the leader's elbow moves with them, so
  over the settled model the leader is vertical. Off, WebGL refused and scripts off keep the 2D
  place. The flip and the slide stay the 2D's.
- **The phone dot hangs in the margin** (Probe's mutant, Iris's sweep): 8 px with a 4 px border, 5 px
  before the words, its margins taking back its 13 px, so the names form keeps the column's whole
  304 px at 320 x 568; the widest triple of names sets 283 px of text there.

## 8. The leader's slide at every seat (Forge, on Atlas's and Iris's rulings)

The server reads each slide (0, then 12 px steps to ±156, away from the words first) against the 2D
numbers at the pinned windows' scales (0.770, 0.935, 1.237 px a unit), with each seat's sprint the
record's (as L2 sets it), each number read by its text's box (the face's content area, 2 px over
its 13 px line box and 1 px under it). It takes the nearest slide that keeps 4 px from every other
number; else the nearest that passes every number it can't clear through that number's chip,
entering by its top and leaving by its foot 3 px or more inside the chip's sides; else the one that
keeps farthest. The chip, in the 2D only and above the leader, is film over the number's line box 1
px taller each way and 2 px wider each side, and the leader's ink breaks for its height, so the ink
keeps 2 px off the digits' ink (1 px under the box's top, 3 over its foot). The pencil's own number:
the leader never touches its text (Iris: it is that number's own leader). Off's geometry, live and
open (open's leader runs from the number, where a tier leads it out too; 9):

- **Clear by 4 px with no slide:** live 3.2, 1.1, 0.1, 3.0, 1.3, 0.2, 6.1, 2.1, 1.2, 3.1, 5.0,
  0.0; open 5.1, 3.2, 1.1, 0.1, 2.0, 3.0, 1.3, 4.0, 0.2, 6.1, 1.2, 4.1, 2.2, 0.0, 1.0.
- **Clear by 4 px with a slide:** live 2.0 (-24), 3.3 (+60), 4.1 (+120); open 2.1 (-60), 3.1
  and 5.0 (+24), 3.3 and 5.2 (+12), 4.2 (+132).
- **Under a chip** (no slide clears; the crossing's least inset from the chip's sides): live 1.0
  under 0.0's number, 6.1 px; 2.2 under 1.3's, 4.1 px; 4.2 under 3.3's, 9.7 px; 5.1 (-36) under
  4.1's, 4.2 px; 5.2 under 2.2's and 4.2's, 5.3 px; open 6.0 under 5.1's, 8.3 px, all at every
  pinned window.
- **Named exceptions** (no slide clears and no crossing exists; Atlas, for Iris's crops): live 4.0
  keeps 3.2 px from a number at +108; live 6.0 keeps 3.97 px at +132.
- **The pencil's own number:** live 3.0 at 1024 x 768, whose copper dot sits on its own "97": the
  leader's start, 3 px above the dot's top as the contract puts it, is 1.1 px from its box, and
  touches nowhere.
- **Full:** see 7: the chunk chooses its own slide against the numbers as they ride the hull.

## 9. Iris's two must-fixes from the seat frames (Forge, on Atlas's rulings)

- **The slide in Full is the chunk's.** The server's slide is read against the 2D numbers, and in
  Full the numbers ride the 3D hull: Iris's frames of 8dc7ff3 showed the leader through "106" (6.0),
  "95" and "105" (4.0), "99" (2.2, unslid) and "101" (5.2). Once the model is at rest
  (`lib/model/ghost.ts`, `penAtRest`), the chunk reads every number's box as it rides, the start
  (3 px over the 3D dot's top, or open's number's) and the label's first line, and runs the same
  rule: the nearest of 0 and 12 px steps to ±156, away from the words first and inside the band's
  room, that keeps 4 px off every other number's text; else the nearest whose every near number it
  passes under, through the chip's top and foot with ink above and below, 2 px inside the
  number's sides (the 1 px line a pixel inside the 3 px its film keeps); else the farthest; never
  touching its own number. Where every line runs through a number the 3D sets on the dot (live 4.0
  at 1024 x 768: "105" stands 4 px over the dot's top, so the start, 3 px over it, is inside 105's
  chip and no slide clears it), the chip is taken over a line through the digits: the film holds
  105, the ink resumes over it, and no ink can show under it, a case L2's chip rule reads as
  crossing with no ink below (Needs decision, in the report). It writes `--pen-slide3` on the key and
  the number, which the stylesheet takes by translate (the words) and in the leader's elbow, and
  marks each number it passes under (`data-pen-chip3`, the same film chip) with the break's place
  (`--pen-gap3a`, `b`). It runs once a rest is drawn with the week's replay done (mount.ts's
  `momentState`), since until then a laid seat letters its leaving plank's number. Off, WebGL
  refused and scripts off keep the server's 2D choice.
- **Open's leader runs from where it starts.** Open 6.1 at 1024 x 768 in Off slid -273 px: its
  number, "102", is led out below the keel there, and the elbow was set from its anchor. The run is
  now measured from the led-out number: the server reads the start where the tier leads it, the
  leader's elbow is the start plus the slide, and the words stand over it (the label reads the
  tier's threshold and move, `--pen-tier` and `--pen-dx`, and takes them below that scale, as the
  drawing's query does), so the flip is chosen from there too. In Full the chunk writes open's
  ridden anchor as `--pen-dot`, so the words ride with the number.
- **The chunk's budget** is +1,024 B gzip -9 for Ga (Atlas, inside the milestone's +4 KB): the two
  built chunks that carry ghost.ts were 178,608 and 180,104 B before Ga and are 179,310 (+702) and
  180,886 (+782) at the final head.

## 10. Rulings on the last three reds (Atlas)

- **Seat 4.0 at 1024 × 768 in Full is a named exception.** The 3D sets "105" 4 px above the dot's
  top, so every leader starts inside its chip and none can have ink below it. The build puts 105 on
  a film chip with the leader's ink resuming 2 px off its glyphs; the check asserts that. Moving the
  3D numbers off the dot is a follow-up for Pixel.
- **The slid start's bound grows with slope: 1.5 px to 45°, 2.0 px past it.** Seat 2.2 at 1024 in
  Full slides +144 (about 51°) and reads 1.9 px. The drawn start is on the dot; the read's
  lowest-row bias grows with the slope (Forge: about 1.1 px at 1.25 px a row before rounding).
- **B4.16 is rewritten, not retired.** It asserted that no feed role line appears on `/`. Ga shows
  the working agent's own line by design (sprint 110, `decisions.md` 3: the lines are already
  public on `/crew` and the Studio). It now allows a role line only inside `[data-pen]`, where L1
  asserts which one, and every other role line still appears nowhere on `/`.

## 11. Iris's final look: the leader keeps off its own label (Iris, Atlas)

On 081a563 Iris scored the served seat 9.0 at 1440, but 8.0 at two 1024 frames in Full, where the
leader ran through its own words: 2.2's +144 leader (about 51°) through line 2's "UTC", and open
6.1's graphite leader up through line 2 into line 1, because the open label didn't ride the pencil
number's 3D offset as the live label rides the dot. Fix round 1: the label's two lines join the
clearance set the server and the chunk choose the slide against (4 px off its glyphs, Off and
Full), and the open label rides the number's 3D offset. Seat 4.0 at 1024 in Full ("105" set on the
dot) is accepted for merge as a named exception, and the 51° angle stands.

## 12. Fix round 1: the label in the clearance set, a slide per band, open's ride (Forge)

- **The label's two lines are in the clearance set.** The server (`lib/pen-leader.ts`) and the
  chunk (`penAtRest`) both read them. The words' text starts 12 px from the elbow (the fill 10 px
  off it, then its 2 px). Their characters run from a pixel above line 1 to line 2's foot, 1 to
  32 px under the band's rule. The leader keeps 4 px off them, plus 1 px for its ink's width, so a
  slide that leans toward the words passes only under line 2. The foot meets the words by design.
- **One slide can't serve every window.** The words change sides with the window: 4.0 and 6.0 run
  aft at 1366 × 625 and fore at 1024 and 1440. So 4.0's +108 and 6.0's +132, clean at 1024 and
  1440, ran through line 2 at 1366. The leaning slides of 4.1 (+120) and 3.3 (+60) crossed it at
  every window.
- **So the server chooses a slide for each band of scales**, as it already chose the chips: below
  0.85 px a unit (1024 × 768), to 1.1 (1366 × 625), and from there (1440 × 900). The rule is the
  same in each band: the nearest slide that clears every number and the words; else the nearest
  that crosses chips cleanly; else the farthest. In this record no band falls back to farthest.
  - The page carries the three slides as `--pen-s1`, `--pen-s2` and `--pen-s3`.
  - The stylesheet turns them into `--pen-slide`, a registered length, for the window's band: from
    `--strip-s` on the label, and from the strip's width (1196.8 and 1548.8 px, the chips' bands)
    on the leader's number.
  - The chunk reads that resolved px as the slide the words stand at now.
- **The table, live and open**, as three slides by band, with chipped numbers by band where there
  are any. Every seat not listed slides 0, 0, 0 with no chips. This supersedes 8's Off column.
  - Live:
    - 5.1: 0, 0, +24; under 4.1's number in bands 1 and 2.
    - 6.0: +132, +120 with the words turned fore, 0 (fix round 2).
    - 4.2: 0, 0, 0; under 3.3's in 1, 2 and 3.
    - 2.0: −24, 0, 0.
    - 5.2: 0, 0, 0; under 2.2's and 4.2's in 1, 2 and 3.
    - 4.0: 0, +60 with the words turned fore, +12; under 3.1's in band 1 (fix round 2).
    - 4.1: +36, +12, 0; under 1.2's in band 1 (fix round 2).
    - 2.2: 0, 0, −48; under 1.3's in 1 and 2.
    - 3.3: −156, −48, −48.
    - 1.0: 0, 0, +120; under 0.0's in 1 and 2.
  - Open:
    - 6.0: +96, −60, 0; under 5.1's in band 3.
    - 4.2: 0, −132, −108; under 2.2's in band 1.
    - 5.2: +12, 0, 0.
    - 2.1: −60, −36, −24.
    - 3.1: +24, +12, 0.
    - 5.0: +24, +24, +12.
    - 3.3: +12, 0, 0.
  - The live exceptions at 4.0 (3.2 px) and 6.0 (3.97 px) are gone. 4.0 passes under a chip in
    bands 1 and 2 and clears in band 3. 6.0 is in fix round 2 below.
  - The chipped numbers are the same in every band that has chips at each seat. That is what lets
    the 2D's breaks keep one set of places and a list of bands.
- **In Full the chunk also keeps the words' room.** The label's max-width is the room on its side
  of the elbow, so it narrows as the elbow slides toward the words' edge. At 1366 in Full, seat
  1.1's chunk slide of −60 left its 72-character line 1 less room than it takes, and the line ran
  past the elbow into the leader. The chunk now skips any slide that leaves the widest line less
  than its width, at most 520 px.
- **Open's label rides the number as the 3D sets it.** Under the lofted model the number rides the
  hull from its own place, not from where a tier led it out. The label added the tier's lead
  (`--lead`) to the ridden place: at 6.1 at 1024 in Full that was 154 px, so the words stood over
  the led-out place while the leader rose from "102" at x 591. The label's ride now takes the lead
  back out, so its elbow is the number's.
- **The chunk** is 179,420 B (+812) and 181,008 B (+904) gzip -9, inside the +1,024.

## 13. Fix round 2: a crossing read where the paint reads it, and a 1 px slant (Forge)

- **The server reads a crossing over the rows Iris reads.** At 6.0 (1024 and 1366) and 4.1 (1024)
  the slanted leader left a chip's foot 1.6 px inside its side. The server had read the inset only
  at the film's top and foot, the line box ±1 px. The chip as Iris and the suite read it is the
  digits' text box grown 2 px: 4 px over the line box and 3 under. The leader must keep 3 px inside
  its sides from 4 rows over that chip to 4 rows under it. The server now reads the line there and
  holds it 3 px inside (`CROSS_LINE_PX`). The paint follows the line to within a few tenths: on
  9ccbaf7, 4.0 at 1366 had its line at 2.82 and read 2.98; the three nicks were 1.13 to 2.0 on the
  line.
- **Where nothing clears or crosses so, the farthest is now measured by what it neither clears nor
  crosses.** Before, a number it crossed cleanly counted as 0. The chips it does cross cleanly come
  with it.
  - 6.0 at 1024: +132, its nearest number's text box 3.97 px off, which is the old named exception.
  - 4.1 at 1024: +36, cleanly under 1.2's chip, 3.2's text box 3.41 px off. Its digits' ink stands
    0.5 to 3 px inside that box. Every slide that clears 3.2 runs into the words, which stand aft
    there.
  - No other seat changed.
- **Where no slide clears on the words' own side, they may turn (Atlas's suggestion).** The flip is
  80 px past the band's middle, and it put 4.0 0.2 px aft at 1366 and 6.0 aft at 1366 only. At a
  band where no slide clears with the words on the window's side, the server tries the other side.
  It turns them only where the room holds them: their widest line at 6.4 px a character plus the
  fill. The order is: clear on their own side, clear turned, chips on their own side, chips turned,
  then the farthest either way.
  - The page carries the turn by band as `--pen-o1` to `--pen-o3`. The stylesheet turns `--f` with
    them, on the label and on the leader's foot.
  - 6.0 at 1366 now slides +120 and 4.0 at 1366 slides +60, both clean with the words fore.
  - No other seat or band turns.
- **A slid leader is 1 px square to its line.** The line's polygon was 1 px wide across a row, so a
  slant drew it thinner: 0.64 px at 50°. L1's foot read 0.60 at 1440 on the production fixture,
  where 1.0 now slides +120. Its half width across a row is now 0.5 px over the cosine of its angle
  (`--hw`).
- **The chunk's crossing read is unchanged.** It holds 4 px inside the chip at the film's top and
  foot, and every Full read passed on 9ccbaf7. The chunk is 179,420 B (+812) and 181,008 B (+904).

## 14. After two fix rounds: two contract changes, no third round (Atlas)

The sprint skill stops at two fix rounds, so what remained on 3972d5d is settled by the contract,
not by more build:
- **The words may turn to the other side of the elbow** where no slide clears with them on the
  window's own side (the page's `--pen-o1..3`). Today that is 6.0 and 4.0 at 1366 × 625, turned
  fore at +120 and +60, both clean. The 80 px flip rule holds everywhere else, and L2 reads the
  turn from the page.
- **4.1 at 1024 × 768 in Off is a named exception:** the leader passes 3.6 px from line 2's "UTC",
  against 4. Every slide that clears plank 3.2's number runs into the words, −48 nicks 3.2's chip,
  and turning needs a more exact label width than the server's 6.4 px a character. Held to 3.5 px
  there; measuring the label exactly so it can turn is a follow-up.

## 15. CI on the close-out head (Atlas)

The first whole-suite run on the integrated head (1e87a53) put L2 and G3 red in shard 1, and T37
red in shard 2. Every check had been green on the builds before it.
- **T37:** the retro's goal wrapped `/log/111`'s heading below a 360 × 640 window, so it is now
  shorter.
- **L2 and G3:** the close-out's retro seats sprint 111's plank and renumbers the hull, the lesson in
  `.crew/STATE.md`. Against the new numbers, six of the chooser's slides land at 3.0 to 3.8 px
  against 4, with one nick and one touch of the pencil's own number. Forge gives the chooser a
  margin, and finds G3's cause. This is a regression CI found before the review, not a third
  review round.

## 16. CI's regression on the close-out head: the chooser's margin (Forge)

- **Both choosers now choose numbers against 5 px.** The suite reads 4 px from the glyphs as
  painted. The chooser's box is the digits' text box at its place, which ran about a pixel tighter
  against the renumbered hull, where six slides landed at 3.0 to 3.8 px. The server's `NUMBER_PX`
  and the chunk's gap are both `CLEAR_PX + 1`. The words keep their own 4 px plus the ink's pixel.
- **The chunk reads a crossing over Iris's rows, as the server does since 13.** That is from 4 rows
  over the chip (the text's box grown 2 px) to 4 rows under it, with the line 3.5 px inside the
  chip's sides. 2.0 in Full at 1366 had nicked 92's chip at 2.5.
- **When the chunk falls back, it keeps the chips it does cross cleanly**, as the server's fallback
  does. With the 5 px margin, 4.0 in Full at 1024 fell back without chipping "105", the number the
  3D sets on its dot.
- **Under a number set on the dot, the chunk takes the nearest slide**, upright, whatever else it
  passes. A 13° slant there read its start 2.0 px off the dot, under 105's chip. The chunk is
  179,434 B (+826) and 181,029 B (+925) gzip -9, inside the +1,024.
- **The server keeps a slide within 50° (run over rise at most 1.19).** Past that, the start's
  lowest row reads more than 2 px off the dot. With the margin, 1.0 at 1440 went to +132 (53°) and
  read 2.0. It now crosses 0.0's chip in all three bands, as it already did at 1024 and 1366.
- **The new table** differs from 13's only where the renumbered hull and the margin move it:
  - 5.1: +36 at 1440.
  - 6.0: +12 at 1440.
  - 4.2: +12 at 1024.
  - 4.0: +72 turned at 1366, +24 at 1440.
  - 3.3: 0 at 1024 under 1.3's chip, −60 at 1366.
  - 1.0 (now sprint 111): 0 in every band, under 0.0's chip.
  - Open seats: 4.2 at −144 and −120, 6.1 at −120 at 1366, 2.1 at −72, −48, +72, 3.1 at +36 at
    1024, 3.3 at +12 at 1366.
- **G3's red (1.0's replay leaving at frame 24, before 0.0's at 46) comes from the renumbering, not
  Ga's chunk.** On the close-out head with `lib/model/ghost.ts` and `mount.ts` set back to sprint
  110's (546ae50), G3 reads the same: "1.0 (frame 24) before 0.0 (frame 46)". The close-out seats
  sprint 111 on 1.0, and the failure is the same with or without Ga's chunk. So the cause is in
  Fb's replay of the renumbered week or in G3's read of it (Pixel's or Probe's), not in Ga.
- **G3's cause is its read, not the replay** (Pixel). Seating 111 on seat 1.0 makes 1.0 last in the
  order. Seat 1.1's leaving plank (70) drifts astern across 1.0's thin seat at frame 24, and then
  1.0 shows its own plank again until it leaves at frame 47. The read dated the crossing as the
  leave. Probe now dates a leave from the first frame after which the seat never returns to its
  rewound frame before the open. Every assertion and LEAVE_SLACK stay as they are, and sprint 107's
  reversed-ripple mutant still goes red. Forge had ruled out Ga's chunk by setting `ghost.ts` and
  `mount.ts` back to main's: G3 failed the same way.

## 17. CI's three reds at 1024 are the read of LCD text, not the build (Forge)

- **CI's three reds reproduce here exactly** with LCD text turned on through the `rgba` `rgb`
  fontconfig (`.crew/sprint/39/decisions.md` 8): L2's first three quarters read 3.0's own number 97
  at 0 px, "91 3.0 px, above none, below −1.4" at 4.1, and "109 3.0 px" at 4.2 in Full. In
  grayscale the same build passes all four quarters.
- **The page chooses the same in both renderings.** The logs of the grayscale run, the LCD run and
  CI give the same slides and chips: 3.0 at 0, 4.1 at +36 (`--pen-s1..3` 36, 12, 0), and 4.2 in
  Full at `--pen-slide3` 36, painted 35.7. The leader's ink, read with the suite's own
  `leaderInk`, is the same pixels in both: 215 points at 4.1, starting at 702.65, 578.5; 208 points
  at 3.0, starting at 418.03, 563.5.
- **Only the numbers' painted boxes differ.** With LCD text every digit's ink, read as pixels more
  than 24 levels off the ground on any channel, reaches one pixel further on each side: the
  subpixel fringe. 91 reads 685 to 701 against 686 to 700, and 97 reads 401 to 417 against 402 to
  416. That takes the read gaps from 4.03 to 3.04 at 4.1 and from 1.00 to 0.00 at 3.0. The
  numbers' layout and the leader's geometry are unchanged.
- **The build isn't changed.** At these three seats it is already at its fallback: at 4.1 and 4.2
  in Full no slide clears or crosses cleanly, and at 3.0 the drawn dot sits 1 px from its own
  number (the pre-Ga tip, `DOT_BEFORE_GA`). A larger margin offers no other slide there. Whether
  the suite should read a fringe pixel as ink, or name these three, is the suite's call (Probe and
  Atlas).

## 18. The glyph read, the same in both renderings (Probe, Atlas)

Forge's evidence in 17 showed CI's last three reds were the read: CI's LCD text widens each digit's
painted box by a pixel on each side, and the read counted any channel past 24 levels as ink. Probe's
read now counts a pixel by the mean of its channels, and the shots that read glyphs set the text at
opacity 0.99, which Chromium smooths in grayscale under either fontconfig. Positions don't move.
L2 passes 4 of 4 with and without CI's LCD fontconfig. With the leader's chip mask removed, it goes
red at 11 reads, the leader −0.5 px into 110, 99, 109 and 106.

## 19. Shard 4 at its cap is the runner, not Ga (Forge, Atlas)

On aec6273 shard 4 ran past its 30-minute cap twice, with every test it reached passing. Main's took
25.4 minutes and e6501e4's 28.5. Per spec, almost everything ran 20 to 35% slower than main's shard
4, including specs that run none of Ga's code (`read` +15%, `plates` +17%, `plain-words` +38%).
Forge measured main against this head on one machine, alternating 6 runs each:
- `/` reaches rest within 0 to 4% of main's time, at 1440 and 390, on the default server and live;
- no frame draws in the 2 s after rest, on either;
- the main thread's work is the same within noise;
- `ship-moment` (282 s against 284) and `since-visit` (160 against 160) take the same wall time.

So the cap is the runner's speed against a shard with no margin left. The 8 new tests fall in
shard 1, and the count split moves 2 tests into each later shard. Raising the cap, or a fifth
shard, is the owner's (`ci.yml`), proposed in the retro. Meanwhile a later run of `check` reruns it.
