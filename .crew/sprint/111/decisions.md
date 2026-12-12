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
