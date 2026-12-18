## Sprint 118: one plank laid out, still (Ha)

**Goal (roadmap, "Signed on the inside"):** a visitor who lands on `/` sees one plank already out
of the ship, signed by the agents who built it: the newest at rest, the pencil plank while the crew
works, and a two-line strip on phones. Nothing opens yet.

**Size:** M. Forge built, Probe wrote the checks first, Iris read the running build twice, Lens
reviews. Contract: `.crew/sprint/118/contract.md`; hooks and word rules:
`.crew/sprint/118/interface.md`; decisions: `.crew/sprint/118/decisions.md`; every retired,
narrowed and re-recorded check, with its reason: `.crew/sprint/118/checks.md` (rounds 1 to 6, and the reds named before the build).

The run of 14 Dec built Ha and its checks on `forge/118` and `probe/118` and ended before
integrating them; the run of 18 Dec merged them with main, took Iris's read and CI's, and ran fix
rounds (`forge/118-r2`, `probe/118-r2`, `probe/118-r3`; then CI's two reds, B4.16 and B3.1, in
`probe/118-r4` and `forge/118-r3`).

### The contract's checks

| # | Check | Spec | Result |
|---|---|---|---|
| 1 | Signed at rest, from 1024 | S1, `e2e/home-plank.spec.ts` | green locally (Forge, 8deebe6) |
| 2 | Signed while live; `[data-pen]` and its leader gone | S2 | green locally |
| 3 | Two forms, one held box, CLS 0 | S3 | green locally |
| 4 | Clear of the drawing at every seat | S4 × 3, `e2e/lines-clear.spec.ts` (moved for the shard cap) | green locally |
| 5 | The phone strip; links in the window | S5 (now reads painted colour) | green locally |
| 6 | Costs: 0 B script, axe, 13 px, 4.5:1, LCP | S6 | green locally |

The full suite's result is CI's on the head.

### Retired, narrowed and re-recorded (for Lens)

- **Retired with Ga's label and leader (behaviour gone from `/`):** L1, L2 and L4 of
  `home-pen.spec.ts`, replaced by S1 to S6 as `checks.md` maps. L3 and L5's behaviour stays (contract
  check 6) and their reads live on whole in S2, S5 and S6 (round 6, on Lens's review): boxes equal to
  the down server at all ten of L3's windows to 0.5 px, CLS over load + 2 s with WebGL refused, and
  L5's sweep on the production-shaped fixture; the leader clauses of V1, D4 and D's Full read.
- **Narrowed or retargeted:** V1, V2, V3, V5, D4, B4.3, B4.16 (the agent's line may stand only in the face's
  `[data-face-line]`, where `[data-pen]` stood; a mutant line elsewhere still fails), B4.15, B4.17, B4.20, B4.23, F4, N6, N7, W9,
  F2, F7, E1, B2.7, B1.4 (a number with its own opaque ground is read against it), the hex-colour
  invariant (skips `url(#…)`).
- **Re-recorded with the plan's priced move** (`.crew/sprint/116/plan.md`: the strip adds 16 px,
  tightened to 9 px below 768): W11, K7, G4, T3, and `lib/trials-sweep.json` (748 windows, as
  before). W8's and F2's 8 px margin is not relaxed: links end at 649.94 of 656 (390 × 664) and
  558.47 of 560 (320 × 568).
- **Strengthened:** B3.14 now reads the face's shown form (flat) in forced colours mid-visit and
  in print after a settled Full load from 1024, Lens's Important on b377e7b (red there, green after
  Forge's fix, decision 11).
- **E23** (G7): the HTML base re-recorded with Ha's measured share.

### Budgets

- `/`'s HTML: about 26,873 B brotli as served (Forge, local brotli matched to Vercel within 4 B on
  main), +605 B over main and under the 28,140 B baseline's +2.5 KB.
- Chunk: 184,781 B gzip -9, within Gd's +239 B budget. 0 B of new script on `/`.

### Iris's read

First read of bceb33b: changes (four must-fixes, all CSS, and the phone's since words). Second read
of 644e230: **ship, 8.8**, better than production at every scored window, rest and live, both
schemes (1440 9.2 against 8.75; 1024 8.9 against 8.7; 390 8.5 against 8.1; 320 8.0 against 7.7);
axe clean in 16 runs, CLS 0 through the loft. Her five for Hb and Hc: letter the strake's number on
its face; 1024's two-line flat form up to 1439; the phone contact rule's air; the strip under the
band from 768 to 1023; the full form keyed on the replay's end. Screens were taken outside git.

### Decisions

In `.crew/sprint/118/decisions.md`: the comma in the phone's returning since words (Iris), the flat
form carrying every word, a resting answer returning the rest face, type on the existing steps,
the priced 16 px move with W8's margin kept, Iris's four must-fixes before merge and her five
ride-alongs for Hb and Hc. Decision 4 of the plan: the pencil form holds the live line; the label
fallback wasn't needed. B3.1 (CI only): CI renders LCD text, and the flat line turned grayscale at
the canvas's first frame; the flat form now stands on its film and clips nothing, so it keeps LCD
text and gives up its ellipsis (decision 8; Iris's Hb item 2 removes the long-line risk). The full form keys on `[data-model]`'s `data-state` "settled" or "still".

### Status: held, not merged

Lens on 0f023c5: changes, one Important (from 1024 the live words are hidden from screen readers)
and one nit (nothing reads the flat line's glyphs against the frame). The run of 18 Dec stopped
after two fix rounds on Lens's findings, as the sprint skill rules; CI on 0f023c5: shards 3
and 4 pass, shards 1 and 2 hit the 30-minute cap after round 6's restored reads. Decision 12 is the
next run's fix round and its scope cut if that round fails.

Also carries the merge records the pre-flight writes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvaGd4fU2WSjufqoLXe
