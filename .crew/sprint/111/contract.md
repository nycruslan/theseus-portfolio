# Ga's contract: the pen's words (Atlas, sprint 111)

**The outcome.** A visitor who lands on `/` while the crew is at work reads, where the eye already
is, who is working and what they're doing, in the crew's own words: from 1024 two lines lettered in
the band's clear strip above the hull, led out in ink from the copper tip; below 1024 the crew line
names who is at work. It is server-rendered, with 0 B of script, and the rest of `/` is unchanged.
At rest and with the feed down, `/` is exactly today's.

The milestone is "Drawing now" (`ROADMAP.md`). The plan is `.crew/sprint/110/plan.md` ("Ga"), and
the design is Iris's canvas, https://claude.ai/artifact/BUjZE7it1z95LjcgZsHPNB, with her answers in
`.crew/sprint/110/direction-iris.md` (taken as they are, `.crew/sprint/110/decisions.md` 6).

**Size: M.** Probe runs the contract mutant and writes the checks first; Forge builds; Iris reads
the running build.

## The rule (briefed word for word to Forge and Probe)

From the server's read of the feed (`readCrew`, so the stale rule is today's `STALE_MS`):

- **Names.** lead Atlas, product-owner Quill, engineer Forge, creative-engineer Pixel,
  code-reviewer Lens, qa-engineer Probe, design-director Iris.
- **At work** are the run's roles whose `state` is `working`, in the feed's order (`run.roles`).
- **The agent** is the role at work whose name begins `run.now` followed by a space (production's
  "Atlas is reading …"); if none does, the first role at work. Its line is its `line`, verbatim.
- **The names form:** one name "Atlas"; two "Atlas and Iris"; three "Atlas, Forge and Iris"; four
  or more "Atlas and 3 others" (the first, then the count of the rest).
- **Live** (`crew.state === "live"` and the layer is `pencil`), with at least one role at work:
  - **From 1024, line 1:** "**Atlas:** Read the live layer and feed exports" (the name and colon
    at weight 600, the line in ink). When the agent has no line, or line 1 is longer than the
    character cap, line 1 is "At work now: " + the names form + ".".
  - **From 1024, line 2:** "His AI crew, sprint 111 · 08:25 UTC" in graphite: the run's sprint
    and the answer's clock (`feed.asOf`) as HH:MM UTC.
  - **Below 1024, the crew line** reads "His AI crew is at work now: " + the names form + ".",
    after a copper dot, in ink. At most 51 characters, which three five-letter names meet exactly.
- **Live with no role at work:** today's words everywhere.
- **Open** (`crew.state === "open"`, the layer is `pencil`): from 1024, line 1 is `health.line`
  verbatim (today's words if it is null or past the cap), line 2 as above, and the leader is
  graphite from the pencil's number, not copper. Below 1024 the crew line keeps today's words.
- **Resting, down, and live or open past the stale rule:** today's words and markup exactly, so
  `/`'s down HTML is unchanged and E23 and B4.20 hold unedited.
- **`/read`** keeps today's words in every state.

**The character caps** (Iris's call, `decisions.md` 4): line 1's role form holds up to 72
characters from 1366, and up to 51 from 1024 to 1365, Forge's measure at 1024 × 768 in the suite's
shell at the narrowest measure the flip leaves (322.5 px). When the role form is 52 to 72
characters, both forms are in the server's HTML and the one not used at that width is
`display: none`, so line 1 is read once.

## The place (Iris's notes, `direction-iris.md`, "Notes for Ga's contract")

- 13 px on 15 px lines, the box's top on the band's rule, never covering it (placement A,
  `decisions.md` 4): line 2 clears the 2D and 3D hulls by 4 px or more. Its measure is min(520,
  the room to the band's edge less 24). Line 1 never wraps and is never clipped.
- A film-coloured fill reaching 2 px past the glyphs (STATE, Specs), the ground's own colour: no
  card, pill, border, shadow or glow.
- The leader is 1 px ink in the page layer (an SVG beside the drawing, not the WebGL canvas). It
  starts 3 px above the copper dot's top, runs straight to an elbow at line 1's middle, then 8 px
  toward the words. The elbow slides along the strip in 12 px steps, up to 160 px, until the leader
  clears every plank number by 4 px. Over the settled 3D the leader is vertical within 1 px: the
  chunk writes the 3D dot's offset on the band and the words ride it by a transform (CLS 0), at
  most +1,024 B gzip on the chunk. Past 80 px from the band's middle toward the bow, the words run
  aft, right-aligned.
- No link and no new Tab stop. The label is in the accessibility tree once, as text.
- The foot's "In progress" line stays (K3 unedited).

## Checks (Probe writes them failing first, with a fresh prefix he picks)

1. **The words.** On the live, open, resting and down fixtures, plus a new live fixture shaped like
   production's (`now` begins with an agent's name; role lines of 25, 46, 75 and 101 characters,
   so both the role form and its fallback are read), the label's two lines and the crew line equal
   the oracle's words from the rule above, and are absent in resting and down. Scripts off reads
   the same (B4.23's list gains the label).
2. **The fit.** At 1440 × 900, 1366 × 625 and 1024 × 768, live: the label is one box inside
   `[data-plan]`, line 1 on one line, clear of the hull's painted pixels and of every plank number
   and leader by at least 4 px, at **every one of the 22 pencil seats** (fixtures, as sprint 41's
   sweep), with the slide and the flip.
3. **The links and the first window.** At every pinned window (1440 × 900, 1366 × 625, 1024 × 768,
   the tablet widths, 390 × 664, 375 × 548, 360 × 560, 390 × 844, 320 × 568), live and open, every
   contact link is where it is on the down server, nothing above the band moves, and CLS is 0.
4. **The phone line.** Below 1024 on the live fixtures the crew line is one line of at most 51
   characters at 320 × 568 in the suite's shell, its copper dot shows only while live (a phone-width
   read of B4.17's rule, settling Lens's nit on 3cf5b27), and W12's dot stays uncovered.
5. **The sweeps.** axe, contrast at 4.5:1 or more for both lines in both schemes, no overflow, at
   1440 and 390, live and open.

## Budgets

- 0 B of script on `/` outside the 3D chunk (B2.10 unedited); the chunk at most +1,024 B gzip (`decisions.md` 6).
- `/`'s down HTML unchanged (B4.20, E23).
- CLS 0; LCP is still the h1's text.
- The suite's count stays a multiple of 4; shard 2's time is read before the label.

## Out of scope

The poll and the in-place swap (Gb), the marks (Gc), a merge while you look (Gd), `/crew`, `/read`'s
words, `/api/crew`'s answer, and anything in `content/`.
