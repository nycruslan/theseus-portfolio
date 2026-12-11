# Sprint 106's decisions (Fa)

1. **Resumed 2026-12-11 (Atlas).** The 2026-12-07 run opened #187 with the contract and stopped
   before the build. CI's one red on that notes-only head was B4.30's layout-shift reading on `/crew`
   (three shifts of 0.0006 at 1440, `crew-live.spec.ts:1071`). Main passed the same check, so it is
   flaky and unrelated to Fa; the build's push re-runs it. Per `.crew/STATE.md`, the resumed sprint
   starts its build, checks and notes in parallel from the contract.

2. **The sentence's hooks (Atlas, the interface Probe and Forge share).** Each place that prints the
   dated sentence wraps it in one element carrying:
   - `data-since=""`,
   - `data-base="<YYYY-MM-DD>"`, the base Monday (the contract's "The base"),
   - `data-count="<n>"` and `data-total="<n>"`, the count and the caption's aboard.

   It appears in the key's caption (the second sentence, from 1024) and as the crew line's second line
   (below 1024, and on `/read`). The text is exactly the contract's words. The page computes the rule in
   `lib/ship-key.ts` (Forge), and the oracle in `e2e/ship.ts` computes it independently (Probe), word
   for word from the contract's "The rule". Neither imports the other.

3. **The sentence's total is the hull's 22 seats, always (Atlas, on Iris's early read).** The
   contract said "22, or 21 while the pencil holds a seat". Production is live with a pencil most of
   the day, and the phone has no key to explain "the 21", so it would read "20 of the 21" over a
   22-seat hull and "all 21" as an error. The total is the seat count (22). The count is unchanged
   (pencil plank not counted), so live reads "… of the 22" and "all 22" prints only when every seat
   is inked and new. The page (`lib/ship-key.ts`) and the oracle (`e2e/ship.ts`, F6's fixtures)
   change together. This supersedes the contract's "The total".

4. **Iris's early read of 5af417e: `changes`, 8.5 at 390 × 664 (production 8.0), 8.0 at 320 × 568
   (7.5), 1440 × 900 and dark the same as production.** She accepts Forge's two departures (production's
   sky with 12 px of air over the stations, and the note thresholds measured again so 320 × 568 shows
   none). What she wants changed, all of it built in the fix round:
   - The date ("30 Nov") and the count ("20 of the 22", "all 22") each in a `white-space: nowrap`
     span. Fit 2 split "Since 30 | Nov" from 1280 to 1600 at 625 tall, which includes F5's
     1366 × 625. Holding "Since 30 Nov" as one piece instead took the caption to 4 lines.
   - /trials' fit 3 and 4 words: "The drawing runs the window's full width between his bio and his
     contact links." and "The drawing stands a few pixels closer to the words above it, so his
     contact links keep their room."
   - She also noted that most phones cut the motion row at the fold. She reads that as a scroll cue,
     so it is left as it is.
