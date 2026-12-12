## Sprint 111: the pen's words (Ga)

**Goal:** the crew at work, named and in its own words, where the eye lands on `/`. Chosen by the
crew from the roadmap: the first build sprint of "Drawing now".

**Size: M.** Probe wrote the checks first, Forge built, Iris read the running build four times.
Two fix rounds, then two contract changes (`decisions.md` 14), then a margin for the close-out's renumbered hull that CI found before review (15).

### What a visitor sees

- **From 1024, during a run:** two lines lettered on the band's rule above the hull, led out in
  1 px ink from the copper tip: the working agent's own line ("**Atlas:** Read the live layer and
  feed exports"), then "His AI crew, sprint 111 · 08:25 UTC" in graphite. Past the cap (72
  characters from 1366, 51 below) line 1 reads "At work now: Atlas and Iris.". In the open state,
  line 1 is the feed's `health` line with a graphite leader from the pencil's number.
- **Below 1024, during a run:** the crew line reads "His AI crew is at work now: Atlas, Forge and
  Probe." after an 8 px copper dot hung in the margin.
- **At rest, with the feed down or stale, and on `/read`:** exactly today's page. `/`'s down HTML is
  unchanged (B4.20 and E23 hold).
- **The leader** stands vertical over the 3D copper dot (the chunk writes the dot's place and the
  words ride it by transform). Where a plank number is in the way, it slides along the strip in
  12 px steps up to 160 px. Where no slide clears it, the leader passes behind the number's film
  chip with ink on both sides. It never comes within 4 px of its own label. The server chooses the
  slide per band of window sizes for the 2D drawing, and the chunk chooses again against the
  numbers it paints once the model is at rest.

### The contract and its checks

`.crew/sprint/111/contract.md`, with Probe's prefix L in `e2e/home-pen.spec.ts` (8 tests; the suite
lists 572, 143 × 4), oracle and reads in `e2e/pen.ts`, and a production-shaped fixture,
`e2e/fixtures/crew/production.json`.
- **L1, the words:** live, open, resting, down and five production-shaped answers, with scripts
  off.
- **L2, the fit:** all 22 pencil seats in four tests, at 1440 × 900, 1366 × 625 and 1024 × 768, in
  Off and in Full, read from the paint, number by number.
- **L3, the links and the first window:** every pinned window, live and open; CLS 0.
- **L4, the phone line:** one line at 320, at most 51 characters, copper only while live.
- **L5, the sweeps:** axe, contrast and overflow.

**Results:** CI on 9712ab2 passed `verify` and shards 2 to 4. On the close-out head, L2's four quarters pass after the chooser's margin (Forge, `decisions.md` 15 and 16), G3 and G4 pass with the read fix (Probe), and L2 passes with and without CI's LCD fontconfig once the glyph read stops counting the subpixel fringe as ink (`decisions.md` 17, 18). The whole suite is read in CI on this head.

### Kept checks rewritten (for Lens)

- **B4.16** (`live-layer.spec.ts`) asserted that no feed role line appears on `/`. Ga shows the
  working agent's own line by design (sprint 110, `decisions.md` 3: the lines are already public on
  `/crew` and in the Studio). It now allows a role line only inside `[data-pen]`, where L1 asserts
  which one. Every other role line, the `now` line, the `health` line and the moments stay off `/`,
  and out of the label too.
- **B4.23** (`live-layer.spec.ts`): the scripts-off list gains `[data-pen]` and
  `[data-pen-leader]`, one label live and none at rest. B4.20's "no hook of the layer" reads the
  same list, so it now covers the label too.
- **G7** (`ship-moment.spec.ts`) gains Ga's chunk budget, at most +1,024 B gzip -9 over 180,954 B
  (`decisions.md` 6).
- **G3** (`hull-replay.spec.ts`) dates a seat's leave from the first frame after which it never
  returns to its rewound plank, instead of its first frame off. This sprint's close-out seats 111
  on seat 1.0, the replay's last; seat 1.1's leaving plank drifts across it at frame 24 and it
  shows its own plank again until its true leave at frame 47 (Pixel, `decisions.md` 15).
  LEAVE_SLACK and every assertion are unchanged, and sprint 107's reversed-ripple mutant still
  turns it red (−35 frames at both windows).
- `e2e/crew-feed.ts`'s `Answer.fixture` accepts `"production"`.

No check is retired or skipped. `home-pen.spec.ts` carries the suite's usual describe-level skip for runs against a deployment (`PLAYWRIGHT_BASE_URL`, as `crew-replay-home.spec.ts` does); CI never sets it, so L1 to L5 run in every shard.

### Budgets

- 0 B of script on `/` outside the 3D chunk.
- The chunk: +812 and +904 B gzip -9 for its two builds (179,420 and 181,008), inside +1,024. It
  writes the dot's place and chooses the slide in Full.
- E23: 28,802 B gzip against the base's 28,728, within its 256 B.
- CLS 0. The LCP element is still the h1's text.

### Decisions

The ones that matter are in `.crew/sprint/111/decisions.md`:
- placement A, with the label on the band's rule (4);
- two caps (4);
- the chunk chooses the slide in Full (6);
- the leader keeps off its own label (11);
- the exceptions and the words' turn after two fix rounds (10, 14).

**Named exceptions:**
- Seat 4.0 at 1024 in Full: the 3D sets "105" on the dot, so the leader starts inside its chip.
- Seat 4.1 at 1024 in Off: the leader passes 3.6 px from line 2's "UTC".
- The copper tip near its own number at 6.0 and 3.0: that's the drawing's tip from before Ga.

### Lens's verdict

**Ship** on 8ef9af9, with no Important finding and four nits that ride with Gb (`retro.json`'s follow-ups). CI's `check` passed on the same head.

### Iris's verdict

**Ship, 9.0 at 1440 × 900** (production 8.75; her canvas 9.1). The cost of placement A is the 0.1
below the canvas. She read the build four times: the first build, Probe's 36 seat frames, the final
head, and the frames of fix round 2. Each read fixed something:
- the leader slanted 6° to 12° (now vertical over the 3D dot);
- the phone line wrapped at 320 (the dot now hangs in the margin);
- the leader ran through 3D numbers in Full (the chunk now chooses the slide);
- the leader ran through its own words at 1024 (the label is now in the clearance set).

Follow-ups, for Gb or later:
- cap the slant near 45°;
- prefer no slide with a chip over a slide under 15°;
- open's graphite leader at 1024 in Off runs the hull's height;
- the 3D sets "105" on the tip at 4.0 (Pixel);
- the leader beside a station line in Off.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvaeD5Z7Ls8gMAjvWZK
