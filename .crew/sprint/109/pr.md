## Sprint 109: since your visit (Fd)

**Goal (from the roadmap):** a returning visitor's replay, marks and sentence count from their last visit.
**Size:** M. Pixel (the chunk), Forge (the line and `data-merged`), Probe (checks first), Iris (the words, and a read).

A visitor who comes back to `/` where the 3D plays now sees only what the crew replaced since they last looked: the replay moves those planks, the still rims those, and the sentence reads "Since your last visit: ▭ 7 of 22 replaced." (or "all 22", or "no plank replaced."). The browser keeps one integer, `theseus:seen`. A first visit, Off, refused WebGL, no script, `/read` and every other route are today's.

**Contract:** `.crew/sprint/109/contract.md`; decisions in `.crew/sprint/109/decisions.md`; the words in `iris.md`.

| Check | Result |
|---|---|
| N1 seen 101: 7 seats (102–108 in, 80–86 out), only those move | pass (Pixel, port 3447) |
| N2 seen 79: all 22 | pass |
| N3 garbage, unmerged, future, below first: first visit | pass (and on the old head) |
| N4 the write: at last ink or the marked still, never in Off/refused/Save-Data/`/read` | pass |
| N5 one visit, one base | pass |
| N6 none since: no replay, no rim, no swatch | pass |
| N7 CLS 0 and links still at six windows, incl. 1424 × 700 | pass |
| N4b Off or print after the swap: the server's sentence back (Lens round 1) | pass (Pixel, port 3447) |
| N8 `data-merged`, HTML independent of storage, B4.20 | pass |

Kept: B3.2–B3.4, M1–M6, G1–G7, E22 pass on Pixel's integrated build; `phone-ship`, `read`, `plan-replay`, `ship-moment` on Forge's. `pnpm verify` passes on 5c1fa99. The full suite runs in CI.

**Budgets:** the 3D chunk +1,204 B gzip (180,104; milestone total about 2.5 KB of 6 KB); script on `/` outside the chunk unchanged (2,039 B); the early site's `/` 28,808 B gzip against E23's 28,728 pin (+80 of 256, no re-record); at most 5 draws a frame; CLS 0; LCP still text.

**Riders (Lens's nits on #190):** `[style*="--i"]`; the 2D beats end holding nothing. Fixing the second exposed a lightningcss 1.32 bug that drops `translate` beside `transform` (c52d687), which had also turned main's laid-ride cut into a slide.

**Lens round 1:** one Important (Off or print kept the returning words over the first visit's rims), fixed in 1efa3bb with Probe's N4b; the pencil-seat nit is settled in `decisions.md` 10 (left out, as in Fb).

**Retired checks:** none. `replayLoad` moved from `e2e/hull-replay.spec.ts` to `e2e/replay.ts` unchanged.

**Contract changes:** the caption keeps today's line count at each window (3 at 1366 × 625, not 4); none-since has no swatch.

### Owner's pick: may the browser keep one number so the site can say "since your last visit"
- [ ] Yes: it stores the newest sprint the visitor was shown (`theseus:seen`), with no identity and no request (Recommended)
- [ ] No: no storage, and every visit gets the dated "since 30 Nov" sentence

This pick was first asked on #186 and is unanswered, so this PR builds the recommendation. Ticking "No" removes Fd whole.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvcuVQZnduYZzWosGeC
