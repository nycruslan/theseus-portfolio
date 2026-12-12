# Sprint 112: the contract mutant (Probe)

**Outcome: no kept check reads Gb's request.** On a bare build of the change, 66 of 66 kept checks
that could read it passed, the stillness reads among them. The contract's stillness exception (the
load request on the down server) needs no amendment.

## The mutant

A scratch copy of the branch head (33aa863) with one change in `lib/model/mount.ts`'s `mount()`: on
`/` with `open !== "settled"` (Full), `fetch("/api/crew")` once at mount, then again every 30 s while
the answer is live or open and the tab is shown (a failed request asks again in 30 s). Nothing is
swapped. Both built chunks that carry `mount` hold the fetch. The one `/` fetches is 181,895 B
gzip -9 by Node's zlib, the e2e's own measure: +105 B over the head's 181,790 B.

The kept specs ran from the copy's own unedited `e2e/` on the mutant's build
(`PLAYWRIGHT_PREBUILT=1`, 2 workers), in two batches.

## Batch 1: whole files, 52 of 52 passed (21.6 min)

- `live-layer.spec.ts`: B4b harness, B4.15 to B4.24, B4.32. That includes **B4.21**, the 0 frames
  in 2 s after rest on the live and open sites (the reload opens at rest, and the mutant asks there),
  and **B4.23** unedited.
- `crew-live.spec.ts`: B4c harness, B4.25 to B4.31, B4.42 (`/crew`'s poller, its 16,384 B budget).
- `crew-model.spec.ts` (B4.36, B4.37, B4.40) and `crew-model-off.spec.ts` (B4.39).
- `home-pen.spec.ts`: L1, L2 (4 of 4), L3, L4, L5. L2's and L3's Full reads load the
  production-shaped site 5 minutes old, which the mutant asks at load.
- `ship-moment.spec.ts`: G1, G2, G5, G6, G7, E22.
- `plain-words.spec.ts`: P8 to P13.

## Batch 2: the named reads, 14 of 14 passed (6.0 min)

B3.16 and B3.23 (`motion.spec.ts`), W11 (`phone-window.spec.ts`), W17 (`tablet-window.spec.ts`),
B2.10 (`read.spec.ts`), Y18 at 1440 and 390 (`log-press.spec.ts`), B5.23 on `/log` and `/log/13`
(`log-model-cost.spec.ts`), B3.6 and B3.9 (`model-cost.spec.ts`), N8 (`since-visit.spec.ts`, which
lists every request the visit sends that isn't a GET), T2 (`trials.spec.ts`, no `/api/crew` from the
frame) and B4.49 (`crew-replay-home.spec.ts`).

## What the bare mutant can't show, and the checks that will move

- **G7's Ga clause will go red on Gb.** G7 (`ship-moment.spec.ts`) holds the chunk to at most
  +1,024 B gzip -9 over Ga's base, 180,954 B. The head reads 181,790 B (+836) in CI and here, so
  188 B are left. The bare mutant's +105 B passed with 83 B to spare, but a Gb within its own share
  (+2,048 B, decisions.md 8) will not. The contract names B4.23's rewrite for the chunk and not
  G7's. Before the build, G7's `GA_BUDGET` clause needs the same rewrite: retire it in favour of
  B4.23's milestone budget, or raise it to Ga's and Gb's shares together (1,024 + 2,048 over
  180,954).
- **B4.23 as it was couldn't see the chunk grow.** Its "same 3D chunk" clause compares the live
  site with the default server, two servers of one build, so it passed the mutant unedited. The
  rewrite (probe/112) holds the chunk on the live site to +4,096 B over 180,954 B, and to Gb's
  +2,048 B over 181,790 B.
- **A contract-shaped mock spends most of the share.** A scratch Gb (the server's `data-pen-as`, the
  poll's rules, the swap of an existing label and the crew line, importing `lib/pen-words.ts`'s
  `atWorkOf`) is 183,181 B: +1,391 B, before it builds the down render's label and places it.
- The mutant swaps nothing, so the DOM side of the swap is read by V1 to V5 (`e2e/pen-live.spec.ts`)
  on that mock: V1, V2, V4 and V5 at 390 pass. V3 and V5 at 1440, 1366 and 1024 red only on the down
  render's label, which the mock doesn't build.
- The kept Full reads on live sites, on that mock (whose swaps write the label and the crew line):
  L2 (4 of 4), L3, B4.17 and B4.21 passed, 7 of 7 (8.4 min).
