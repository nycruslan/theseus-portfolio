## Sprint 129: The settled frame arrives (Ld)

**Goal:** the "Full size" milestone's Ld, chosen by the crew from the roadmap. **Size:** M.

**The move in is cut under its own stop rule.** La and Lb2 already made frame 1 the full-size frame,
and the loft holds its painted length at every frame (1217, 758 and 514 px at 1440, 1024 and 390).
The only move left would be a push in and back, the fly-through the stop rule names, or a pan the
visitor didn't ask for (Iris, `.crew/sprint/129/direction.md`; decision 5). What Ld builds instead:

- **The settled frame fades in wherever the loft doesn't play** (Calm at open, a visit's later
  loads, a Back that mounts, a Calm press or input mid-loft, Calm mid-replay): 240 ms linear, the
  canvas, numbers and leaders in, the 2D out. From the 2D it is CSS under a `--arrive` the chunk
  sets for that one change of state; from a frame in motion the kept frame cross-fades on rAF
  stamps, summed with plus-lighter so the hull never dims.
- **The loft starts from its first moving frame.** On software GL frame 1 took 646 to 783 ms at
  1440, so the first moving frame showed 75 to 81% of the move; it now paints frame 1's height
  (231 to 231 px), and `settled` still lands 2400 ms after frame 1, so the replay isn't delayed.
- **Reduced motion's arrival no longer flashes** (decision 7): its planks dropped to 0.2 with the
  canvas at 0 on the first frame.
- **The first press plays** (Hd's gap 3): 8/8, 6/6 with frames in flight and 4/4 held, at 1440,
  1366 and 1024 on main. Sprint 122's misses were the early-stamped frame that sprint 127's clock
  fix already closed; reverting that one line dropped 19 of 20 such presses (`first-press.md`).

### Contract and results

`.crew/sprint/129/contract.md`; checks `e2e/ship-arrival.spec.ts` (MI1 to MI12), written red first:
MI6, MI7, MI8, MI9 and MI10 failed on main, each for the contract's reason; MI1, MI2, MI5 and MI12
are kept reads, green on main (MI12 proven to bite on the reverted build).
- On the head: `ship-arrival.spec.ts` 27 of 27 (3 repeats), `ship-moment.spec.ts` 18 of 18.
- Kept specs Pixel ran (motion B3.16 to B3.23, model-loft B3.2 to B3.4, model-cost B3.6 and B3.9,
  laid-open-motion, replayed-hull, ship-moment, card-light, full-size, home-merge, home-notes,
  moment-since, since-visit, window with W6): green.
- `pnpm verify` passes on bd2a6c8.
- **Chunk:** 192,377 B gzip -9, +485 over main's 191,892, under Ld's +950 (G7 and B4.23 take the
  share). `/`'s HTML unchanged (E23). Draws at most 5 a frame through the cross-fade.

**Kept checks that moved:** G5 and G6 (`ship-moment.spec.ts`) shot the moment `/` rests, now
mid-fade on the real-time timeline; they wait out the arrival's transition first, no bound changed.
No check retires. Probe also eased two clauses of his own new checks after a correct build failed
them under load (decision 8): Lens, please read `START_MS` and `MORE_RUNS`.

### Fix round 1

Lens's changes on 318b4d9 and three CI reds (decisions 10 to 12):
- An input ending the loft on a first visit let the replay overwrite the hull lines' fade: fixed,
  with MI8's first-visit case reading `--hull-fade` per frame.
- A resize or forced-colours change could strand the kept frame; a Calm press mid-replay blinked
  the numbers: both fixed (from rest only the canvas pair fades).
- B3.3: the loft didn't play on a slow frame 1, from Pixel's own new rule; removed.
- B3.7, G5, G6: shot mid-arrival; they wait through `arrived()`, no bound changed.
- I1: this sprint's retro put the next pencil on seat 5.0, where a live ink would jump 808 px at the
  next deploy (a gap that predates Ld). A merge on a led-out pencil seat now stays pencil until the
  deploy, as a merge in a new week does; I1 reads full strength on seat 3.3 and the exception on 5.0.

### Not verified

A real GPU or phone, Safari and Firefox; a Back that mounts again and a restored WebGL context;
a loft that gives up for `still` still jumps, as on main (decision 9).

### Decisions

`.crew/sprint/129/decisions.md` 1 to 9. No Owner's pick: nothing here is the owner's to decide.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvdG97w67hSwzjUB7hL
