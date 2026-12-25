# Sprint 125: Makers (Lb, first half)

**Goal:** from 768 px, the planks say their number at 16 px and, where they have room, who drew
them (`117 Quill`, `109 Forge, Pixel`).
**Milestone:** Full size (`ROADMAP.md`), chosen by the crew from the roadmap.
**Size:** M. Contract: `.crew/sprint/125/contract.md`. Checks: MK1 to MK8 in `e2e/makers.spec.ts`,
`home-makers.spec.ts`, `live-door.spec.ts` and `strake-fade.spec.ts` (Probe). Built by Forge,
directed by Iris (`direction.md`). Lb is split in two (`decisions.md` 1): this is the makers; Lb2
takes the phones' crop, scroller and pan, and the faces-for-every-plank rider.

## What a visitor sees

- **Numbers at 16 px from 768** (13 px below, unchanged), with a `--step-plank` token.
- **Makers on the planks**, in the number's ink, 13 px at 400, as one line centred in its plank. A
  mark drops whole when its plank can't hold it with Iris's air (3 rows above the baseline, 1 below
  for descenders); the number never does. The plank the face signs carries none (decision 2).
  Counts at 1440 × 900, light and dark alike (Forge's read):

  | Mode | Shown | Pixel | Quill | Iris | Forge |
  |---|---|---|---|---|---|
  | Full at rest | 11 of 16 | 7 | 3 | 2 | 2 |
  | Off | 16 of 20 | 10 | 4 | 4 | 4 |
  | No WebGL | 18 of 20 | 11 | 5 | 4 | 5 |

  Where planks are signed (decision 3): most at 1920 × 1080, 1440 × 900 and 1440 × 790; at
  1280 × 800 Full shows 6 of 16 (no Forge) and Off 1 of 20, no WebGL 17 of 20; a few at 1366 × 625
  and 1024 × 768. A plank there is about 15 px deep, which a 16 px number fills. Every maker of a
  plank in view is named somewhere at 1440 × 900 (decision 4, checked).
- **The 3D agrees:** the line rides its plank once the model settles; names only one drawing can
  hold fade over the loft's first or last 300 ms; no names during a replay.
- **The live door:** from 1024 during a run, the desk door takes no pointer, so a click on the
  pencil's number no longer opens the previous plank's face; it stays the keyboard's door.
- **The strake number's fade:** on a press it comes in with the note's words and leaves first.
- **An opened plank's number stands alone** (fix round 1, Lens): while a plank's face is open its
  makers' names hide, so the open outline boxes the digits only; they come back on Put it back,
  Back or Escape. In Full the chunk treats the open number as unsigned, so the figures don't move.

## Contract results

- **The stop rule held** (Quill, `cold-read.md`, a build of c3455b4 since the preview host is
  outside this session's allowlist): at 1440 × 900 and 1280 × 800 the marks read as "who built it",
  set in the face's own type for "Drawn"; none touches a seam, a number or the band's words, in
  either scheme. La's rule held at 1440 × 900 and 390 × 664 within 2 s.
- **A gap Quill recorded:** the shown marks favour Pixel (8 of 11 at 1440; none of Forge's at 1280),
  because the long upper planks hold Pixel's single-name planks. Every mark is true and decision 4
  binds at 1440; whether placement should favour naming every agent goes to Iris in Lb2.

- **Budgets:** 0 B script outside the chunk; the chunk +705 B gzip (limit +2,048); `/`'s HTML +223 B
  brotli (limit +2 KB); E23's early site +161 B gzip (limit +256). CLS 0. After fix round 1 the chunk is 191,106 B, +804 B over La's pin (limit +2,048); one redraw per answer (D1 read 12 draws a frame before it).
- `pnpm verify` passes on the integrated head c3455b4.

## Kept checks rewritten by design, for Lens

- **E1's from-768 clause (W10) and FS4** through `e2e/ship.ts` `letteringBreaks`: 16 px on the wide
  drawing, 13 on the phone's. Same rule, check 1's size.
- **E1's guard** renders `LinesPlan` with `marks` from the record (`e2e/retros.ts`), as `/` does.
- **G7 and B4.23:** Lb's chunk share pinned as built, carried into every older clause.
- **X4's Z2 touch aim:** at 768 × 1024 the 3D's 16 px numbers cover the old sample points under the
  link row; the aim now samples past shown numbers. The 4 px steadiness and every tap assertion are
  unchanged.
- **Invariants' `STEP_TOKENS`** gains `--step-plank`: a new token, not a loosened check.
- **G7 and B4.23 re-pinned** at 191,106 B after fix round 1 (+99 B over c3455b4's 191,007 B; still
  inside the contract's +2 KB), as La's pin was after its fix round.
- **G3's cover read** now counts a plank as cover only when it is drawn at alpha 0.5 or more (Iris's
  sprint 103 ruling, `.crew/sprint/103/decisions.md`), read from the screenshots and calibrated at
  1.00 under a full plank; an unreadable strength still counts as cover. Its site label now gives
  the records' real seat count.
- **B4.17** no longer hovers a link whose computed `pointer-events` is `none` (the live desk door,
  by design: contract check 6): the mouse moves to its middle and the copper read runs on what's
  under it. It had been timing out at 300 s.
- **Deployment guards:** `test.skip(Boolean(process.env.PLAYWRIGHT_BASE_URL), …)` at
  `e2e/home-makers.spec.ts` 34 and 87 and `e2e/live-door.spec.ts` 101 is the same guard 26 other
  specs carry; CI never sets it, so MK3 and MK6 run in CI.
- No check is retired.

## Fix round 1

Lens's Important finding (the open plank's box held its names) is fixed in 3beff6b and pinned by
MK8, proven against a mutant with 1c6f9c1's CSS (12 problems in Off and with WebGL refused). Four
CI failures on 1c6f9c1 were traced: D1 (two redraws in one answer) and MK7 (the strake number's
chip painting a darker row when its fade ended) in the product; G3 and B4.17 in the checks, as
above. Lens's nits on `--mark` in print and the unsigned newest are taken; the tally clearance at
`centre` and a mark a resize reveals during the beats are follow-ups. Sprint 124's merge record
was missing, which made the 1-since records replay two seats; it is committed now.

## Fix round 2

Lens on 7b794e9 found that the makers' re-solve could move a led-out number to another via while
its leader stayed drawn at the old one. Led-out numbers now keep their chosen via through the
makers' passes, `chosen()` follows the last solve, and a number whose mark dropped on the last pass
is solved again alone (e249953). FS3 at 1366 × 625 (live, Calm) went red once sprint 124's record
opened a third week in the column's key. The key now stands 5 px over the band's foot
(`decisions.md` 5). The chunk is 191,103 B, inside G7's pin.

## Held after two fix rounds (2026-12-25)

Lens says ship on 53efe08 (fix round 2's code), but CI is red, so this run stops without merging.
- **B3.7** (`e2e/model-landing.spec.ts:720`, shard 6) fails twice on e249953 and its notes head:
  "reached settled on the clock but its replay never ended in 60000 ms: data-moment is playing".
  It passed on 7b794e9, so fix round 2's chunk changes are the lead (`lib/model/pen-live.ts`'s
  single `marks()` and `boxNow`, `ghost.ts`'s held vias and the extra solve, `mount.ts`'s `facing`).
- **Shard 2** hit its cap on 4855c18, 7b794e9 and 53efe08 (rerun once, cancelled again). Every test
  ran about 1.5× its time on 3beff6b (21.3 min), and tests the makers can't reach slowed too. Read
  whether the branch's page is slower before blaming the runner (`.crew/STATE.md`, shards).

The next run resumes here as fix round 3 or cuts round 2's product change back to 7b794e9.

## Resumed: B3.7 was the runner's speed, not the product (2026-12-25, later run)

- **Forge measured three builds side by side** (3beff6b, 7b794e9, the head): the 1440 replay takes
  26.8 s real on each, within 1 to 5%, and JS is 0.6 s of it; the rest is SwiftShader's readback
  per drawn frame. Under a ~1.5-CPU throttle B3.7 fails with CI's exact message on 7b794e9 and on
  the head alike, so fix round 2 isn't the cause and reverting it wouldn't turn B3.7 green. No
  product change.
- **Kept check rewritten, for Lens:** `untilRestPlayed` (`e2e/model.ts`, 6ce5594, Probe) bounds the
  replay by 8 clock steps of 500 ms (4 s of Playwright's clock, past the replay's 2.8 s schedule)
  instead of 60 s of wall time. Stricter, not looser: a fast machine used to allow ~6.5 s of clock.
  It passes at normal speed (2.7 min) and under the throttle (7.4 min), and fails in ~1 min against
  a mutant whose replay never ends. B4.21, the other caller, passes. Wall time is now bounded by
  B3.7's own 600 s timeout (446 s used under the throttle).
- **Shard 2** runs the same 79 tests on every head, 1.4 to 1.5× slower on runners since 4855c18
  whose product matches 3beff6b's; it doesn't fit 30 min at that speed (Owner chores #204). Rerun
  once per STATE.md.

**Still held, on shard 2 alone (2026-12-25, 20:07 UTC).** On 4767b51 Lens says ship, and seven of
eight shards pass, shard 6 (B3.7) among them. Shard 2 was cancelled at its 30-minute cap, and again
on its one rerun. Its 79 tests are the suite's heavy Log specs, the same on every head. On the
rerun J11 (`e2e/home-notes.spec.ts:1731`, "nothing over the lead (hit <html>)") failed once; it
failed on 4855c18 too and passed on 3beff6b, 53efe08, 7b794e9 and d8778fc, so it reads as timing on
a slow runner, not the makers. The cap is the owner's (Owner chores #204, a new line). The next run
reruns shard 2 once on this head and merges if it passes.

## Decisions

`decisions.md`: 5, the fix rounds; 1, the split; 2, the face's plank carries no names; 3, the marks reach where the
hull has room; 4, every maker named somewhere, as a check. Iris's two accepted compromises are in
`direction.md` (1280 × 800 names no Forge; Off's descenders may sit a row short between pinned
windows at scale 1.467 to 1.5).

## Not verified

A real GPU, Safari and a real phone; forced colours and print were not looked at by eye.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvcpnNZtWnne2cNGDfn
