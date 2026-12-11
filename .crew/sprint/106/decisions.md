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
