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
