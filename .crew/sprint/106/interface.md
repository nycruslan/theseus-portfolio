# Fa's interface (Probe, sprint 106)

What `e2e/phone-ship.spec.ts` (F1 to F8) and the rewritten kept checks read from the page. No new
data attribute is needed: the sentences are found by their words. These are the shapes the reads
assume.

1. **The crew line's second line** (below 1024 on `/`, and on `/read`): its own element, the next
   thing after `p[data-crew-line]`, never inside it. `p[data-crew-line]` keeps exactly
   "Rebuilt in public by his AI crew, a plank a sprint." (W9's E2 reads its words whole). The second
   line is the deepest element in `main > header` (on `/read`, `main header`) whose text is exactly
   "Since 30 Nov his crew has replaced 20 of the 22." (today's records), shown, under the first,
   13 px, one line at 320 × 568, at least 4.5:1. A `p` with a hook of your choice is fine; the checks
   don't need one.
2. **The key's caption** (from 1024): `[data-ship-key]`'s second `p` holds both sentences, its text
   exactly "His AI crew rebuilds it a plank a sprint, each numbered for its sprint. Since 30 Nov it
   has replaced 20 of the 22." The `p` stays `--muted` (or the first sentence's own element does),
   and the second sentence is an element of its own whose computed colour is the ink
   (`body`'s `color`). The title stays the first `p`, the head the third.
3. **The rows** keep their hooks (`[data-week]`, `data-from`, `data-aboard`, `data-merged`), with
   the amendment: an undated merged sprint counts in the newest row's `data-aboard` (if aboard) and
   `data-merged`, and the newest row exists when only an undated sprint fills it.
4. **The phone's DOM order is main's** (F7): `main`'s children stay `script`, `[data-plan]`,
   `[data-model]`, `header`, `[data-foot]`, `dl[data-particulars]`, `[data-key-plan]`,
   `[data-foot-record]`, `[data-ship-key]`, `section`, `div`; every text node in `[data-plan]` and
   `[data-model]` stays under `aria-hidden="true"`; `/` keeps 33 Tab stops besides the notes at
   390 × 664 and 320 × 568 and 34 at 1440 × 900, with the motion buttons in.
5. **"The band's box"** in F2 and F3 is `main > [data-plan]`'s border box: it ends above the crew
   line's top, and the shown notes end above its top. F1 reads the painted pixels instead: the
   planks (with the hull's clip path) with WebGL refused, the canvas alone in Full.

F6's fixtures: "a base giving a count of 30" is read as 30 merges in the base's week; the count is
then the planks aboard among them, 22, so it says "all 22" (Probe's reading of the contract, since
no count can pass the caption's aboard).
