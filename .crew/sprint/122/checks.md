# Sprint 122: the checks for next week's washes (Probe)

Contract item 3 and the proof. The checks are kept ones: no test was added, retired or weakened.

## What changed in `e2e/`

- **`lightWashes` reads 36% for wash 3** (`e2e/wash.ts`, b9ecad6). E10 (`B1.4` in
  `e2e/plan.spec.ts`) compares each seated plank's computed fill with it in light and print. B1.4's
  title names 36%.
- **The median is the contract's interface already.** The gate's `median` (`e2e/wash.ts`) sorts
  ascending and takes index `⌊n / 2⌋`: the lighter of a two-plank week, the middle of an odd count.
  E11's swatches and E12's compare in Full (B1.8) both read it. E12 on the Off path (`B2.3` in
  `e2e/sheet.spec.ts`) takes no median: it compares each swatch with the fill its planks carry. Only
  the comment changed.
- **The lighter stays** (Pixel and Probe, agreed over messages). Measured on main's CSS on Pixel's
  stand-in, the darker would read wash 2's gap as 0.042 instead of 0.019 and pass. That would blind
  the gate to the overlap the 36% token fixes: the lighter plank of the oldest week is the one that
  sits inside the week above.
- **M5 found the count inside the date** (`e2e/plan-replay.spec.ts`, 547eb7d). On next week's
  records the sentence reads "Since 14 Dec it has replaced 4 of the 22". `legendRead` took the
  count's first glyph by a bare `indexOf("4")`, which hit the 4 in "14 Dec". So "the swatch before
  the count" failed at every window, on main's CSS and on Pixel's. The check's own bug: the count is
  now its first word matched at a word boundary. No expectation changed. On that stand-in, M5 now
  passes 3 of 3 on main's CSS.

## The repro: the newest merge's week turned over, as on 21 Dec

Washes count weeks back from the newest dated merge, never from the clock, so `CREW_NOW` and
Playwright's clock can't turn them. The repro is a stand-in record dated into next week, in a
scratch worktree (never committed), built, and run on the checks that read the washes. With `$W`
a scratch folder and `$P` a free port:

```sh
git worktree add --detach "$W" <branch>
cd "$W" && pnpm install --frozen-lockfile --offline
# A: Pixel's and Iris's stand-in. 121's merge record dated Mon 21 Dec (copy 120's, pr 206).
node -e 'const f=require("fs"),m=JSON.parse(f.readFileSync(".crew/sprint/120/merge.json"));f.writeFileSync(".crew/sprint/121/merge.json",JSON.stringify({...m,pr:206,mergedAt:"2026-12-21T09:00:00Z"}))'
pnpm build
PLAYWRIGHT_PREBUILT=1 PLAYWRIGHT_PORT=$P pnpm exec playwright test \
  e2e/plan.spec.ts e2e/sheet.spec.ts e2e/hull-replay.spec.ts e2e/plan-replay.spec.ts \
  --grep 'B1\.4 the lines|B1\.8 it needs|B2\.3 the labelled|G3 only|M[1-6] ' \
  --repeat-each 3 --workers 2
```

After the build, `grep -o 'data-wash="[0-3]"' .next/server/app/index.html | sort | uniq -c` should
show a wash 3. Without one, the stand-in doesn't put a plank in the oldest week, and the gap that
breaks can't show.

Stand-in B is the state CI reaches when the default server's week turns. It sets 121's merge
record to its real time (2026-12-20T09:27:15Z). It adds 122's and 123's `retro.json`, as copies of
121's with sprint and pr changed (pr 209 and 210), and their merge records, dated 2026-12-20T22:00Z
and 2026-12-21T12:00Z. Its two extra planks take the oldest seats, so no wash 3 is aboard. Main's
CSS passes it.

## Why no lasting check

A lasting check would run E11 and E12 on a told site whose records hold one more merge, dated in
the week after the newest (`e2e/ship.ts` `recordsWithNext`, one week, and `crew.site` with
`records`). That's a `next start` with the build copied, a wait for `/` to regenerate, three plank
maps of three Calm loads at 1440 and 390, and Full loads at both windows in both schemes. That's
about ten SwiftShader loads, near B1.8's own 174 s measured here. `plankMap` and `openModel` take
no base URL today, so the gate's helpers would need one too. So it isn't cheap within a shard's
budget. Instead, this file documents the repro, run before any change to a wash token, `WASH_LIT`,
or the key's median. Proposed for the retro: the forecast as its own spec, sized against the eight
shards' times.

## The runs

The runs were made on one 4-core machine, with Pixel's runs alongside (load 12 to 17), two
workers. "Main's CSS" is `probe/122` (the sprint branch, product untouched, plus the checks).
"Pixel's" is that plus dadc0f1.

| Stand-in | CSS | Result |
|---|---|---|
| A | main's | B1.8 red, M5 red. B1.4 red as expected. B2.3, G3, M1-M4 and M6 green. Then M5 green 3 of 3 with 547eb7d |
| A | Pixel's | B1.8, B1.4, B2.3, M1 to M4 and M6 green 3 of 3. M5 red 3 of 3 on the spec before 547eb7d, then green 3 of 3 with it. G3 green 1 of 3 at load 12 to 17 (both reds the 1,200 s timeout), then green 3 of 3 with one worker on the quiet machine |
| B | main's | B1.8, B1.4, B2.3 and M1 to M6 green, one pass. Stopped before G3 to free the machine |

On stand-in A with Pixel's CSS, E11's gap is 0.050 where main's read 0.019:

- **1440 × 900, light:** wash 2 at L 0.821, spread 0.027; wash 3 at 0.771, spread 0.022.
- **390 × 664:** wash 2 spread 0.034 and wash 3 spread 0.025, against the same gap. Wash 2 at
  390 is the thinnest margin left, 0.016.
- **G3's default-server reads** were identical in all three runs.
  - At 1440, 2.0 leaves at 2528 ms, 5.2 at 2640 and 1.3 at 2704. They come home from 4224, 4416
    and 4496.
  - On main's CSS, 5.2 and 1.3 leave one frame earlier (2624, 2688), and the refits are the same.
  - The darker wash 3 moves the frame the leave is first read on. G3's slack is 9 frames for
    leaves and 1 for refits, so no margin it asserts moved.

On stand-in A with main's CSS:

- **B1.8** went red on E11 alone, the gate's spread-against-gap read:
  - at 1440 × 900, light: "wash 2: spread 0.027, gap 0.019", and wash 3 spread 0.023 against the
    same gap
  - at 390 × 664: spread 0.034 and 0.024, gap 0.019
  - the swatches: wash 2 at L 0.821 over 15 planks, wash 3 at 0.802 over 2 (0.2 and 4.0)
  - dark passed: gaps of 0.073 and over
- **B1.4** went red on E10: 0.2 and 4.0 fill rgb(188, 194, 191), main's 28%, against the oracle's
  36%, rgb(178, 184, 181). That's light, Off, WebGL refused and print.

**M2 flaked under load on stand-in A**, in Pixel's runs only, on main's CSS (1 of 3) and on
Pixel's CSS. Mine passed 4 of 4.

- **The messages:** "replayed seats not showing their leaving plank's face at the beats' start:
  2.0, 3.0", and the leaves read "2.0 1900, 3.0 1900".
- **Pixel's tell:**
  - Every red run counted 63 CSS animations in `main > [data-plan]`, and every green one 65.
  - So 2.0's and 3.0's beats weren't running yet when the read began.
  - It passed 3 of 3 again at load 5.5.
- **What it is:** the harness reads before every beat exists, at load 12 to 17. It isn't the
  token.
- **Follow-up for Probe:** M2's reader should wait until all the beats it counts are running.
