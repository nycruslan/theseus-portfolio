## Sprint 122 (S): the demo, and next week's washes

**Goal (from the roadmap, not chosen by the owner):** "Signed on the inside" gets its demo (Hd).
Sprint 121's due follow-up rides with it: light `--wash-3` at 36% foreground and one median for a
two-plank week. Without them, B1.8 goes red on the first merge on or after 21 Dec
(`.crew/sprint/121/decisions.md` 23 and 24).

**Contract:** `.crew/sprint/122/contract.md`. **Decisions:** `decisions.md`. **Checks:** `checks.md`.

### What changed

- **Light `--wash-3`** goes from #bcc2bf to #b2b8b5: `--card-old` with 36% `--foreground`, mixed in
  linear light. Its L is 0.777 and ink on it is 8.59:1. It changes in `:root` and print, and dark
  is untouched (Pixel, `app/globals.css`).
- **One median:** the key's `middleColour` takes index ⌊n/2⌋ by brightness, the same plank as the
  gate's `median`. For a two-plank week that's the lighter one (`lib/model/mount.ts`; why it's the
  lighter is decision 2).
- **The checks:** `lightWashes` reads 36% for wash 3, and B1.4's title follows. M5 now finds the
  count as a whole word: on next week's records its bare `indexOf("4")` hit "14 Dec" (Probe;
  nothing weakened).
- **Lens's nits from sprint 121:** the `WASH_LIT` comment cites decisions 23 and 24. Pixel's memory
  line on a traversal's `:target` is rewritten, after checking it in Chromium: popstate sees the
  old `:target`, so `popped()` is right.
- **Hd, Quill's demo** (`demo.md`): belief 2 is met at all six windows, at rest and live, with and
  without script. The milestone closes, and the roadmap is ticked.

### Evidence

The stand-in is 121's `merge.json` dated 2026-12-21T09:00Z, which is the week turning over. It
isn't committed.

| | main's CSS | this branch |
|---|---|---|
| B1.8 on the stand-in | red 3 of 3: the 2-to-3 gap is 0.019 at 1440 and 390 | green 3 of 3: the gap is 0.050 |
| B1.4 on the stand-in | red, on the 28% fill | green 3 of 3 |
| B2.3 (E12), M1 to M6 on the stand-in | M5 red (the date bug) | green 3 of 3 |
| G3 on the stand-in | green, 1 run | green 3 of 3 with one worker |
| B1.8, B2.3, G3 and plan-replay on today's records | (main) | green 3 of 3 |

- Under load, some runs went red: M1 at 3,067 ms against 3,000, M2 with 63 of 65 animations, and
  G3 at its 1,200 s timeout. Each passed 3 of 3 on a quiet machine, and M2 fails the same way on
  main.
- **The chunk** is 189,577 B, unchanged. **`/`'s HTML** differs only in hashed asset names.
- **`pnpm verify`** passes on the integrated tree.

### Two fix rounds after CI

- **Q1 and X5's Z3 went red on the close-out's own record** (decision 7). Seating 122 moved the
  first hover hit onto a plank's edge, where hover and press disagree. Probe's checks now aim
  where hover holds 4 px out on all sides, `scanSeats`' rule, with no expectation changed: 3 of 3.
  T37: the goal shortened to 52 characters, so it fits in two lines at 320 × 568.
- **D1, red on main too, fixed in the product** (decision 8, Pixel). The pencil chip's lift
  ignored the 1 px its number paints below its anchor and the pixel snap, so a tick's antialiased
  row touched the chip's margin at 1024.
  - The chip now rises 2 px at 1024 and 1440 and 1 px at 1366.
  - D1 went from 1 of 3 red to 3 of 3 green, and home-tally passed 12 of 12 with its neighbours
    28 of 28.
  - The chunk is 189,585 B (+8 B).
  - Iris hasn't seen the 2 px.

### Not done, and follow-ups

- **At a plank's edge the hover names one plank and the click opens another or none** (Pixel, Iris;
  sprint 33's coarse hover).
- **A lasting week-turn check (Probe):** too costly for a shard today (decision 3). The repro is
  in `checks.md`.
- **M2 under load (Probe):** it reads before every step has started.
- **For the next milestone** (`demo.md`):
  - only the newest 12 planks open;
  - the newest plank has no laid date;
  - the first-press unloft played on 3 of 16 visits on software GL;
  - from 1024 there's no visible cue to press;
  - during a run the door reads 122 and opens 121.
- **Not verified:**
  - the preview, which the session's allowlist refused, so Quill read production (main);
  - a real GPU, Safari, Firefox or a phone, since every colour reading is SwiftShader;
  - Iris hasn't seen the hull at 36%. Her prototype predicted a 0.051 gap, and Pixel measured
    0.050.

No owner path is touched and no Owner's pick is asked.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvam7JuuKuHqnadRL4m
