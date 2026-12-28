# Sprint 130, fix round 1: the hull with 5.0 newest

**Why.** Sprint 130's close-out (`retro.json`, plus 128's and 129's `merge.json`) makes the record
hold the sprints that seat the newest plank at **5.0**, the one led-out seat (`ledOut`,
`lib/hull-layouts.ts`; `.crew/STATE.md` "The fixtures' unmerged sprint 999 pencils the next seat").
The PR is notes only, yet CI's e2e went red in six shards on head da155b7
(run https://github.com/nycruslan/theseus-portfolio/actions/runs/52217729936). Main is green. The
site must be whole when the newest seat is 5.0: visitors will see it the moment #219 merges.

**Failing checks (CI, head da155b7):**
1. `e2e/canvas-replay.spec.ts:900` G3 (shard 1)
2. `e2e/card-light.spec.ts:289` CL1/CL3: shadow run read 4 at seat 2.1, 1024x768 dark; CL3 read 11 at 390 light (shard 1)
3. `e2e/laid-open-motion.spec.ts:1706` Q5: "a point where the 3D picks 5.0" is null; seat 5.0 drawn empty (0 of 0 px) (shard 4)
4. `e2e/loft-arrival.spec.ts:533` MI1: translate at frame 1 is "0px", expected "none", 390x664 DPR 2 (shard 5)
5. `e2e/loft-arrival.spec.ts:1324` MI10: the boxed number's ride from frame 1 to rest is 0 at 390x664 (shard 5)
6. `e2e/plan.spec.ts:1218` B1.8 E12: key swatches more than 0.03 L off their wash, Full at rest 1440x900 dark (shard 10)
7. `e2e/motion.spec.ts:442` B3.16: riders off their place at 390x664, Full at rest (shard 8)
8. `e2e/phone-frame.spec.ts:233` PF2: "the newest record's seat 5.0 frames 'stern'" (shard 9)
9. `e2e/phone-window.spec.ts:1069` W10: plank numbers lettered on the live and open fixtures at 390x664, WebGL refused: 0, expected 1 each (shard 9)

The job logs are saved in
`/tmp/claude-0/-home-user-theseus-portfolio/614e1956-3b1a-571a-8429-0e227086b839/scratchpad/logs/`.

**The question for each:** is the page wrong at 5.0, or does the check assume a lettered, chipped,
deep, pickable newest seat that 5.0 isn't by design (sprint 33 decisions 6, sprint 36 decisions 8,
sprint 41 decisions 9)? Sprint 41 hit the same seat at 40 retros and it was the checks; the checks
written since (card light, phone frame, loft, laid open, replay) never met 5.0 newest.

**Rules.** Never weaken a check to get green: a check that assumed a deep seat is fixed to hold for
5.0 as designed (pin through a merged sprint's own seat, or assert 5.0's led-out form), and the
reason goes in your report for the PR. A product defect at 5.0 is fixed in the product.
Work in your own worktree from branch `sprint/130-the-demo` at 38e68f7; use your own port.

**Owners.** Probe owns `e2e/`. Pixel owns the hull, its 3D and motion (`lib/`, `components/`,
`app/`). Message each other (`probe`, `pixel`) when a failure crosses the line.

**Report.** Per check: page or check, the root cause with evidence, the fix and its commit, and the
spec run that shows it green locally. Memory lines (at most three) cite `.crew/sprint/130`.
