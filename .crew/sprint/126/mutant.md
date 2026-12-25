# Sprint 126: the contract mutant (Probe)

The contract's method step 2: a bare version of the change, the unedited phone-touching kept specs
run on it, every red listed with whether the contract already named it.

## The mutant

A scratch build of e5ef49b (main's product, the sprint's records) with one appended CSS block below
768, as Quill's stand-in did: `main > [data-plan]` at its served height, `overflow: auto hidden`, no
scrollbar; `.plan-narrow` 1.5x wide, its stern held at x 20; `[data-model]` held to the band's
height with `overflow: clip`; the figures' row (`.plan-figure`) and the led-out tier (`.plan-below`)
hidden. No frame hook, no door move, no chunk change: the served frame is the stern (125 on 2.1).

The specs were the unedited e2e/ of e5ef49b (the scratch tree's own), in two batches with 2
workers on a machine at load 7 to 27 (other agents' suites and builds), PLAYWRIGHT_PREBUILT=1:

- Batch 1, 16 specs, 91 tests (47.8 min): phone-window, ship-moment, plan, model-landing, window,
  model-teardown, model-loft, model-cost, phone-ship, keyboard, invariants, model-touch, home-door,
  makers, home-plank, motion. 13 red, 78 green.
- Batch 2, 15 specs, 86 tests (53.6 min): laid-open, laid-open-motion, strake-fade, newest-clear,
  home-plank-pencil, sheet, live-door, trials-side, large-font, large-font-hint, plain-words,
  home-notes, model-off, model-quality, live-layer. 6 red, 80 green.

Every red was re-run on the base build (the same 13 tests, 29.2 min) and on the builders' heads
(forge/126 3fe69c1 merged with pixel/126 fa5ffa6, tree 970ee1e) to tell the change's from the
mutant's and the machine's.

## The reds

**Named by the contract, the change's own** (rewritten, each with its reason in its commit):

| Check | Spec | Red on the mutant | Contract |
|---|---|---|---|
| W9 | phone-window | planks and the newest's lettering cut by the band | listed |
| E1 | phone-window | the tier's one box top, the vertical and 45 to 75 degree leaders | listed |
| B1.4 | plan | "planks cropped" at 320 and 390; stations 0, 5 and 10 gone | listed |
| B3.1 | model-landing | the phone's canvas box; the hand-off's pixels outside the profile's box | listed (box only) |
| B3.2 | model-loft | the phone's height law and pose (Pixel changed both: 939ea7b) | listed |
| E22 | ship-moment | the goal tap's "over a plank of the seat map" at 390 | listed (other clauses) |

**Not named by the contract, the change's own** (rewritten too, each with its reason):

- **B3.16** (motion.spec.ts, E6 inside it): "the drawing's scale 1.6442 against the rule's 1.0962
  at 390 x 664" (1.3077 against 0.8718 at 320 x 568): the narrow drawing is 1.5x by design, and its
  rule takes the factor. Its E1-in-Full clause still read the old phone rule (45 to 75 degrees under
  the figures' rule), green today only because the newest letters on its plank. The contract lists
  B3.16 as unedited.
- **F1** (phone-ship.spec.ts): "the ship's painted box wholly inside the first window" at all six
  windows, in Full and WebGL refused (`right 389` at 390): the crop runs the far end off the
  window's edge. Forge found it on his build too.
- **W10's lettering clauses** (phone-window.spec.ts, the E1 lettering windows inside W10's test):
  letteringBreaks and "the newest's place" read the tier's rule below 768. Forge found them too.
- **E22's goal tap**: below 768 the 1.5x hull stands at the band's middle, under the open face's goal
  line, so the goal lies over no mapped plank (390 x 664: the goal at y 436, the hull from about 450).
- **B3.1's motion record**: "animationstart on <div> in the model" as the canvas appears: on the
  builders' heads the band's pan is a scroll-driven animation on `.plan-narrow` and `[data-model]`
  (interface.md, `--pan-x`), which starts with the element and moves only on a scroll. Not on the
  mutant (no pan); found on the builders' heads.

**The mutant's own, green on the builders' heads:**

- MK1, MK2 and MK4 (makers): "plank numbers shown" at every phone window, and W10's "the plank
  numbers lettered ... one each": the mutant hid `.plan-below`, which took the newest's number with
  the tier. The build letters it on its plank or in a pocket.
- J5 (home-notes): "the first Tab stops in main" at 390, 360 and 320 met a `<div>`: the mutant made
  `[data-plan]` a scroller with nothing focusable in it, which Chrome makes a Tab stop. Forge's
  `[data-pan]` holds the door, so it isn't one (PF3's Tab walk is green on his head). A lesson for
  the follow-up's short phone window: a scroller with no focusable child adds a Tab stop.

**The machine's** (red on the base build too, or at windows the mutant didn't touch, under load):

- B3.17, B3.21 (motion, 1440 x 900): "the first states after Off then Full (all: landed > settled)":
  the loft skipped under load, on the base too.
- B3.20 (motion, 1440): the same states read with localStorage throwing; green on the base rerun.
- MK1 on the base rerun: "browserContext.close: Target page, context or browser has been closed".
- J12 (home-notes, 1440), Q1 and Q3 (laid-open-motion, context closed under the test), X4 (laid-open,
  a tap at 640 x 460 shown 171 ms after), X5 (laid-open, 1024 x 768 timing): windows from 640 up,
  which the mutant doesn't change; timing reads on a loaded machine.

## Not run

The specs that never load `/` below 768 (the Log's, /crew's, /read's, the trials' but its side
sweep), and hull-replay, plan-replay, crew-replay-home, sheet-foot, keel, since-visit, moment-since,
home-tally, home-merge, home-makers, pen-live, the large-font steps and bar, particulars, plates,
headings, one-site, smoke and full-size (from 768). CI's full run is their read.
