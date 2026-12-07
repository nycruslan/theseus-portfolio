# Sprint 103: decisions

## 1. Ec's checks before the build, and what the moment may touch (Probe)

**Where they are.** All six are in `e2e/ship-moment.spec.ts`, one test per check, with reads that
assert nothing in `e2e/moment.ts`. That file also holds the moment's oracle, `momentOf`, which
applies the contract's rule in the suite's own lines: the newest merged sprint, its ORDER seat, and
the merged sprint one turn of ORDER earlier, or `original`. It is never `seatOf` or `seatHolders`.
The checks are a new spec rather than folded into kept ones, because none of them rewrites a kept
check's assertion. They land in shard 4, which ran 17 minutes on sprint 102's last green CI, and
they add about 10 test-minutes there. They read the contract's three hooks and nothing Pixel adds
(`interface.md`, ef8b613).

**Readings that differ from the contract's words, and why:**
- **E18 adds a told site:** the records up to the 16th merged sprint (17), with the feed down.
  - On the default server and the live and resting fixtures the newest is the same sprint, so a
    hook written as a literal would pass all three.
  - The told site moves the newest, and its leaving plank is an original, so the rule's other
    branch is read too.
- **E19 on Playwright's clock**, whose frames are 16 ms apart:
  - The first frame at ease 0.92 is 1,216 ms after the landed frame. `playing` must come on it,
    or at most one frame later.
  - `done` must come 1,200 ms after `playing`, within a frame either way. The lower bound is the
    contract's "playing during the 1,200 ms". Without it, a `done` one frame after `playing`
    passes.
  - "Never twice" also tries a resize across 768, a last-frame open in the rule.
- **E20 reads plank by plank,** by Atlas's amendment: the loft's tail runs under the whole moment,
  so no frame can match the settled one pixel for pixel. Four loads on the clock are stepped alike
  from their landed frame and shot at 1,152 ms (before the moment) and at 1,344, 1,584, 1,824,
  2,064 and 2,304 ms.
  - **The map:** three of the loads paint each plank's code through its own `data-wash` and the
    `--wash-n` tokens. That gives a seat map of that very frame, which follows the loft. Only pure
    paint is classified, so a plank in pencil passing over a neighbour drops out of the
    neighbour's pixels.
  - **The rule:** every seat but the newest's keeps its settled median within 0.02 in OKLab L and
    4 ΔE (CIE76), and stays opaque. The base's loft tail read 0.002 and 0.71 at worst at both
    windows.
  - **The numbers:** every number but N's and R's keeps its ink, effective opacity and shown
    state.
  - **The moment must show:** as written, E20 only says what may not change, so a build with no
    moment passes it. It also asks that the newest seat's settled pixels move more than 4 ΔE in at
    least one playing frame. The base reads 0.0 at 1440 and 0.4 at 390.
  - **At done:** the canvas against a Calm open, at 8 levels on at most 1% of its covered pixels
    (B3.x's settled-load tolerance). The base reads 0 px.
- **E21 reads absent as done** where the chunk never loads (Off, WebGL refused), by Atlas's third
  amendment. It adds two last-frame opens from the rule:
  - a loft the quality ladder gives up, which must never play. Every frame's timestamp comes
    40 ms after the last, and `performance.now()` runs as late (`lateFrames`), so it ends `still`
    before 0.92 however loaded the machine
    is. B3.12's real hog let a loaded run reach u = 1 in four frames and end `settled`.
  - a reload of that tab, which opens settled.
- **E22 reads "lettered" as "seated by a merged sprint".** Below 768 the drawing letters only the
  newest, yet E22 names three planks at 390 × 664.
  - **The aim:** each plank's middle comes from seat maps, painted as above (three Calm loads for
    the 3D; Off's 2D painted in place). The check never relies on the build's own pick.
  - **The named planks:** 6.1 (102, the newest), 1.2 (82, wash 3) and 0.0 (88, the stern).
  - **No-open clicks:** an original plank on the early site and the pencil's on the sprint-999
    live site, aimed by the default server's map, since the band's geometry doesn't change with
    the records.
  - **The press fetches nothing:** Full's presses must fetch no script (E23's 0 B, for the
    press).
  - **The inert read:** no Tab stop in `[data-plan]` or `[data-model]`, and no link or focusable
    element there outside `aria-hidden`. Pixel's `tabindex="-1"` links pass it.
- **E23 pins the base (71ae241), both by E23's own method:**
  - `/` fetches 2,039 B of decoded script over a 404's with WebGL refused;
  - the early site's `/` is 28,410 B gzip as served.

  The early site's records are frozen, so merges never move its pin. A later sprint that changes
  `/`'s client code or markup re-records both on its own base and says so.
  - **On the clock:** CLS, the boxes above the band and the draws while playing are read on the
    clock at 1440 × 900 and 1366 × 625. In real time headless Chromium stalls the loft to `still`
    before 0.92, so B3.6 never sees the moment.

**C9 rewritten (`plan.spec.ts`, Atlas's second amendment).**
- **Why:** its 3 × 3 hit grid runs right after `goto`, before the chunk gives the host a state.
  Off's press is an SVG `<a href="/log/n" tabindex="-1">` that takes the pointer exactly then. So
  "nothing in the drawing is hit" can't hold, and the drawing's only purpose there is the press.
- **What it allows now:** those links, each inside the aria-hidden drawing and wrapping the plank
  n seats, and their planks, and nothing else, hit or interactive.
- **What it adds:** an assertion that the drawing holds no other link.
- **What it keeps:** the Tab walk ("no stop inside the drawing") and axe, unedited.
- The rewrite passes on the base.

**B1.4 rewritten (`plan.spec.ts`, with `e2e/plan.ts`'s read).** The contract mutant below found
it.
- **Why:** it counts every `a[href]` and `[tabindex]` in `/`'s drawing as focusable, and it
  hit-tests each plank's centre with WebGL refused, which is exactly when Off's links take the
  pointer.
- **Now:** the read counts the press links apart. B1.4 still asserts 0 other focusables, and a hit
  is allowed only on a merged plank inside its own press link.
- **B2.5 (`/read`) gains a check:** no press link there, where Pixel draws none.

Both pass on the base and on the mutant.

**Three more rewrites, which Pixel's build (b1f27b3) found:** each fails on the same press links,
and each now excludes only the press shape: an `a[href=/log/n][tabindex=-1]` inside an
aria-hidden ancestor.
- **`keyboard.spec.ts`, "the skip link moves focus to main…":** the first link in main is now a
  press link, since the drawing leads main. It reads the first shown link that isn't one, and it
  adds that the next stop isn't in the drawing.
- **`keyboard.spec.ts`, "Tab visits every link in DOM order…":**
  - The expected stops leave the press links out. The real walk would still list any of them that
    took focus.
  - "Only main is focusable off the Tab order" now also allows each press link that wraps its own
    number's plank. That is the contract's "no focusable element" in the form Atlas accepted.
- **`sheet.spec.ts`, B1.6 on /:**
  - The underline rule reads word links only, and a new assertion holds that no press link
    carries words.
  - Ink is still read on every link.
  - The hover loop skips the press links. They take no pointer while the model has a state, so
    `hover()` waited out the test's 180 s. The plank under a pointer is E22's.

**E21's late frames move `performance.now()` with the frames.** On Pixel's build a loft timed by
`performance.now()` saw real intervals and ended `settled`, not `still`.

**On Pixel's build (b1f27b3) with these specs overlaid:**
- E18 to E23 pass:
  - E20: 0 planks off at every frame; the seat moves 32.5 ΔE at 1440 and 32.4 at 390; 0 px off a
    settled open at done.
  - E21: the late-frames loft ends `still` and never plays.
- B1.4, C9, both keyboard tests and B1.6 on / (light and dark) pass. Content's TODO check passes.

On the base the five rewrites stay green, and E21 stays red.

**Two more, from Pixel's wider run (21 specs that read `/`'s links, 163 of 167 green):**
- **`invariants.spec.ts`, B2.9's 24 × 24 targets at 390:** Atlas's decision under WCAG 2.5.8's
  essential exception. The plank is the drawing, it is out of the accessibility tree and the Tab
  order, and every sprint keeps a full-size link in the Log.
  - It exempts exactly the press shape: `a[href=/log/n][tabindex=-1]` inside an aria-hidden
    ancestor, wrapping the plank n seats. The narrow drawing's planks are 7.3 to 23.4 px tall.
  - Every other link and button keeps the rule.
  - A new clause holds that no route but `/` has a press link to exempt.
- **`live-layer.spec.ts`, B4.17's hover over every link:** skips the press links, as B1.6 does.
  `nth(6)` was `/log/88`, which main intercepts in Full, so `hover()` waited out the test.

Both pass on Pixel's b1f27b3 and on the base.

**Pixel's note on B2.9's axe tests (`invariants.spec.ts:92`, light and dark):** they timed out at
90 s with 4 workers on his machine and pass alone in 1.6 minutes. That is load, not a violation,
but it is close to their limit. I didn't change them. Watch CI's shard for them.

**Red on the base (71ae241), `PLAYWRIGHT_PREBUILT=1 PLAYWRIGHT_PORT=3321 pnpm exec playwright test
e2e/ship-moment.spec.ts`, final run with B1.4, B2.5 and C9:** 6 failed, each on its own clause,
and the three kept checks passed.
- **E18:** in and out are null at all four sites.
- **E19:** data-moment never set.
- **E20:** never `playing`, and the seat moves 0.0 and 0.4 ΔE.
- **E21:** Calm and reduced motion have no `done`. Off and refused pass, as absent.
- **E22:** all 12 merged-plank clicks open nothing. The originals, the pencil, the drags and the
  inert read pass.
- **E23:** no frame while playing. The pins pass once filled.

**The contract mutant: the bare change a lazy build would make.** It was built from e35c59d in a
scratch copy by a script in Probe's scratchpad.
- **The hooks:** at mount, data-moment-in is the drawing's highest data-sprint, data-moment-out
  the literal 80, and data-moment `waiting`.
- **The timing:** `playing` from the first frame at ease 0.92. The loop is kept 1,200 ms past it,
  past u = 1 if need be, then `done`. Nothing of the moment is drawn.
- **The press:** Off's press as SVG `<a href="/log/n" tabindex="-1">` around `/`'s merged planks,
  `pointer-events: auto` while the host has no data-state. There is no press in Full.

The kept checks it was run on, with 3 workers:
- B1.4, B1.8 (E11's plank maps, E8's axe), C9 (rewritten), W6, W10, W11 (E7, E16) and K8;
- B2.3, both tests, and keyboard's B2.3 (tabUntil's 37) and B2.10;
- B3.1 to B3.8, B3.13 and B3.16 (E1, E6).

What turned red:
- **B1.4 alone among the kept checks:** 44 focusables, and planks hit at their centres, at every
  width. It is rewritten above.
- **The stillness reads stay green:** W6, B1.8 and W11, CLS and getAnimations. The moment draws
  only on the canvas and the hooks are attributes.
- **B3.6 stays green:** 4 draws while playing, 0 frames at rest. B3.2's settled time is measured
  from the first lofting frame, so the mutant's 16 ms overrun lands inside its frame.
- **B2.3's 37 stops, C9's Tab walk and axe stay green.** Pixel's `tabindex="-1"` links are no Tab
  stop and sit inside the aria-hidden drawing.

So the moment may legitimately touch:
- the canvas's pixels, on the newest seat and along the leaving plank's path;
- the three hooks;
- N's lettering span and a copy for R.

The copy must not be animated by CSS or the Web Animations API outside `[data-model]` (W6 reads
`getAnimations`), must not be shown at rest (B3.16's E1 and W10's E1 count the numbers lettered),
and must add no frames after rest (B3.6). Off's links are allowed only in the shape C9 and B1.4
now accept.

The new checks on the mutant show they bite and can pass:
- **E19 passes.**
- **E18:** red on the literal out: the early site wants `original`.
- **E20:** red on "the moment shows": 0.0 ΔE at 1440, 0.4 at 390.
- **E21:** red on `waiting` written before a settled open in Calm, reduced motion and the reload.
  The late-frames loft ends `still` and never plays.
- **E22:** red on the six Full presses. The six Off presses open `/log/n`.
- **E23:** red on the HTML, 557 B gzip over the base for unstripped links. The script delta is the
  base's 2,039 B.

**What I couldn't check before the build:** Pixel's own moment. On his seat (6.1, the keel strake),
the leaving plank drifts astern over 6.0 and the 5.x planks. E20's map drops a pencil plank's
pixels from a neighbour's, but a fading blend can still shift a neighbour's median. If it does on
his build, the frames go to Atlas before any tolerance moves.
