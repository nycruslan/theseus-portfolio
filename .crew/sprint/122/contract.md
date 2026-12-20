# Sprint 122 (S): the demo, and next week's washes

**Goal:** "Signed on the inside" gets its demo (Hd), and the hull's week washes hold when the week
turns over. Chosen from the roadmap. The goal isn't the owner's.

**Why both ride together:** Hd is notes only. Sprint 121's decision 23 left a follow-up due
before the first merge on or after 21 Dec. Without it B1.8 goes red on that week's records. This
PR is today's last merge (2 of 3), so the follow-up has to ride with it.

## The build (Pixel, then Probe)

1. **Light `--wash-3` at 36% foreground.** The light washes become 0 `--card`, 1 `--card-old`,
   2 `--card-old` with 18% `--foreground` and 3 the same with **36%** (was 28%), mixed in linear
   light. Change it everywhere the light value is written in `app/globals.css`: `:root` and print.
   Dark is untouched. Iris's prototype measures the 2-to-3 gap at 0.051 L, up from 0.035.
2. **One median for a two-plank week.** The key's `middleColour` (`lib/model/mount.ts`) takes index
   `(n - 1) >> 1`, the darker of two. The gate's `median` (`e2e/wash.ts`), which E11 and E12 read,
   takes `⌊n / 2⌋`, the lighter. For odd n they agree. **The interface:** both take the plank at
   index `⌊n / 2⌋` of the week's planks sorted by lightness, ascending. That's the lighter of two,
   and odd n is unchanged. Pixel and Probe may switch both to the darker if it measures better
   against B1.8 at 1440 and 390, but they switch together and record why in `decisions.md`.
3. **Probe:** `lightWashes` in `e2e/wash.ts` reads 36% for wash 3, and E12's own median follows
   item 2 if it changes.
4. **Ride-alongs:** the `WASH_LIT` comment in `lib/model/calls.ts` credits 0.17 to decision 23,
   but it's 24 (Lens's nit). Pixel's memory line on a traversal's `:target` contradicts `popped()`
   and Q2 (Lens's nit): correct or delete it.

**Proof:** B1.8 (`e2e/plan.spec.ts`), E12 (`e2e/plan.spec.ts`, `e2e/sheet.spec.ts`), G3
(`e2e/hull-replay.spec.ts`) and plan-replay all pass, three times each, on records dated into next
week. Use `CREW_NOW` or the suite's own clock, whichever the specs use, so the newest merge's week
turns as it will on 21 Dec. Show this with a record that fails on main. No test is weakened.

**Out of scope:** dark washes, `WASH_LIT`'s value, the leaders' veil, the proud cue.

## Hd (Quill, notes only, on the preview)

The milestone's demo, live and at rest: cold five-second reads and an unaided find, open, read and
put back at six windows (1440 × 900, 1366 × 625, 1024 × 768, 768 × 1024, 390 × 664,
320 × 568). Then scripts off on `/#107`. Written to `.crew/sprint/122/demo.md` with the gaps
measured, so the next run can plan the next milestone.

**Budgets:** 0 B of new script on `/`. The chunk can't grow past 189,577 B plus 64 B. `/`'s HTML
can't change: E23 stays as pinned.
