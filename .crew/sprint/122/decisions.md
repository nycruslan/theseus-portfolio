# Sprint 122: decisions

1. **Hd and sprint 121's due follow-up ride in one PR** (Atlas). Hd is notes only. Light
   `--wash-3` at 36% and one two-plank median were due before the first merge on or after 21 Dec
   (`.crew/sprint/121/decisions.md` 23 and 24), and this PR is 20 Dec's last merge (2 of 3).
   S, since it fits one sentence. Pixel builds it and Probe writes the checks, in parallel, on the
   contract's written interface.
2. **The two-plank median is the lighter, `⌊n/2⌋`, in the key and the gate** (Pixel and Probe agreed,
   `checks.md`). The darker would have read main's stand-in gap as 0.042 and passed. It does that
   by dropping the oldest week's lighter plank from the swatch, the very plank that overlaps the
   week above, which is the overlap the 36% token fixes and the gate exists to catch. The gate's
   `median` already took `⌊n/2⌋`, so only `middleColour` moved.
3. **The fix is proven on a stand-in, not a lasting check** (Probe). The week turns only when the
   records hold a newer dated merge, not by the clock. So a lasting check needs its own site,
   a regeneration of `/` and about ten WebGL loads, near B1.8's 174 s. With 121's `merge.json`
   dated 21 Dec 09:00Z:
   - main's CSS: B1.8 red 3 of 3 (the 2-to-3 gap is 0.019 at 1440 and 390);
   - this branch: green 3 of 3 (the gap is 0.050).
   The repro is in `checks.md`, and the lasting check is a follow-up.
4. **M5 fixed, not weakened** (Probe, 547eb7d). On next week's records the caption reads "Since 14
   Dec …", and M5's bare `indexOf("4")` hit the date. It now matches the count as a word, and no
   expectation changed.
5. **Quill read production, not the preview.** This session's allowlist refused the preview
   (403). Production is main, and this branch adds only notes and a 36%-vs-28% wash no visitor
   reads apart.
6. **The milestone closes** (Atlas, on Quill's demo). Belief 2 is met at all six windows, at rest
   and live, with and without script. Three of its promise's lines are short, and they become the
   next milestone's inputs, not new sprints of this one (`demo.md`):
   - "any plank" opens the newest 12 only;
   - the newest plank has no laid date;
   - the first-press unloft played on 3 of 16 visits on software GL.
   The next run plans the next milestone, with Quill's keel proposal as one input.
7. **CI red on 1466bd7, from the close-out's own record** (Probe; same three failures on main plus
   122's `retro.json` alone, so not the washes):
   - **Q1 and X5's Z3:** seating 122 moved each check's first hover hit onto a plank's edge, where
     the coarse hover pick and the drawn press pick disagree. Probe's 899c1d7 aims only where
     hover holds 4 px out on all sides, `scanSeats`' rule, with no expectation changed: 3 of 3 on
     the head.
   - **T37:** the goal at 73 characters wrapped to three lines past 320 × 568's fold. It's now 52
     ("The demo, and the hull's shading kept true next week"), which is two lines.
   - **D1** in shard 2 is sprint 120's antialiasing flake, also on main.
   Follow-up for Pixel and Iris: at a plank's edge the hover and the click can name different
   planks (sprint 33's coarse hover).
8. **D1 fixed in the product, not called a flake again** (Pixel, b0babd1). D1 was red on main's
   b708910 and on both of this PR's heads, at 407.5, 590.5 at 1024 each time.
   - The pencil chip's lift (`pointOf`, `lib/model/ghost.ts`) treated the chip as centred on its
     point. On `/` it paints 1 px under its anchor (sprint 101's `.plan-middle`), and `place` snaps
     up to 0.5 px more.
   - So its 2.5 px clearance over the tick slots was 1.1 px, and the tick's antialiased top row
     read 8 to 9 levels against D1's threshold of 8. That is the 1 in 6 sprints 120 and 121
     recorded.
   - The lift now adds `INK_DROP` (1) and the snap. The chip rises 2 px at 1024 and 1440 and 1 px
     at 1366, and still doesn't move with the tick count.
   - D1 went from 1 of 3 red to 3 of 3 green, and `home-tally` passed 12 of 12. Pen-live,
     home-plank-pencil, live-layer and home-plank passed 28 of 28. The chunk is 189,585 B (+8).
   - Iris hasn't seen the 2 px. It meets her sprint 113 must (clear by 1 px as painted) better than
     before, and it's offered to her as advice, not a hold.
9. **G7's chunk caps take sprint 122's 64 B share** (Probe, a5ae527). D1's fix is +8 B. Hc's
   caps had 7 B of room, and G7 went red by 1 B on f076bb4. The contract allows 64 B, so G7 now
   pins it as each earlier share was pinned. It adds one expect and removes none. The chunk is
   189,585 B.
