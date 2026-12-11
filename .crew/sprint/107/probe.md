# Probe on sprint 107 (Fb, the week replayed)

The checks are G1 to G7 in `e2e/ship-moment.spec.ts`, with the oracle and readers in
`e2e/moment.ts`. They were written before the build, from `contract.md`, on branch `probe/107` off
`d375af1` (the contract on main's code).

## The oracle

`replayOf(retros, last, pencil)` in `e2e/moment.ts` follows the contract's rule word for word. It
is built on `e2e/ship.ts`'s `shipOf` (the key, base and count) and `seatsOf`, and nothing from
`lib/`:

- **Seats.** The replayed seats are the seats aboard (with the pencil's taken out) whose plank
  merged on or after the base, or is undated.
- **Order.** Merge time ascending, undated last. Equal times go lower sprint first: the contract
  doesn't say, and no record has a tie.
- **Leaving planks.** `seatsOf` over the retros dated before the base Monday, or `original`.
- **Self-check.** `seats.length` equals Fa's count, and G1 asserts it.

On today's records the base is 30 Nov and the count 21. The replayed sprints are 86 to 106, in
order, and their leaving planks are 64 to 84. Sprint 85 on 2.2 is the one plank that doesn't move.
Once 107's retro lands undated it counts, so the default server reads all 22.

The live fixture draws sprint 31 in pencil on its own retro's seat, 5.2. That seat holds sprint 98,
which is replayed, so live's count is 20 and the pencil's seat is left out.

## Fixtures

- **The default server.** The checkout's records, with the feed down.
- **The live and resting fixtures.** `reachHome`'s kept sites.
- **One replayed seat.** `recordsSince(1)`, F6's records: the newest merge alone in the base's week.
  Its times are moved four weeks before the newest merge, so every time is in the past.
- **22 replayed seats.** `recordsSince(22)`.
- **The early site.** The records up to the 16th merged sprint, kept so the `original` branch is
  read.

The since sites are kept per worker (`crew.once`, `keep = true`), so G1, G3, G4 and G6 share them.
They seat every plank as the default build does, so they're waited on by the sentence: `/`'s
`[data-since]` must carry the oracle's `data-base` and `data-count`, since the build's prerender is
served first.

Readings of "times computed from now": no fixture here depends on the clock. The key and the
sentence read the merges' own weeks (`e2e/ship.ts`), and every fixture is in the feed's down state,
so the 10-minute stale rule can't move them. That is why nothing is computed from now.

## The checks

| Check | What it asserts |
| --- | --- |
| G1 | `data-moment-in` and `data-moment-out` equal the oracle's lists. Their length equals the shown sentence's `data-count`. Read on the default server, live, resting, one-since and the early site. |
| G2 | On the clock at 1440: `waiting` through the loft. `playing` comes no earlier than the first rest state and at most 200 ms after it. `done` comes at most 3,000 ms after `playing`. The loft settles. One `playing` per page through E19's wheel, resize, theme, focus and 768 crossings. Each list hook is set once. |
| G3 | Frame by frame from the loft's last 96 ms to done, at 1440 and 390 on the default server and at 1440 on one-since. Untouched planks keep their settled fill, read on each fourth frame's own seat map with E20's 0.02 L and 4 ΔE. Every replayed seat leaves the rewound frame. The seats leave in the order. A still open comes before any seat is refitted. Refits come in the order. The numbers keep Iris's 3.1 and 3.5 per seat. |
| G4 | At 1440, on one-since, the default server and 22-since: from the open's last still frame to every replayed seat at its done fill with nothing moving is at most 1,600 ms plus one 16 ms frame. The last seat leaves within 900 ms of `playing`. |
| G5 | At 1440 and 390, 4 frames past done, the canvas is within 8 levels of the same tab reloaded (a settled open) on all but 1% of covered pixels. `data-marked` is absent there and was never set on the page. |
| G6 | Calm, reduced motion and the 40 ms stalled loft end `done` with `data-marked` equal to `data-moment-in`. Calm and reduced motion never play and draw nothing for 1.5 s after rest. The sentence is shown with the oracle's words. Off and refused keep E21's reading. Calm's marked frame differs from the reload of a played tab only inside the replayed seats (at most 1% of covered pixels outside them), and inside each one (at least 3% of its mapped pixels and 10 px). This is read on the default server and on one-since. The reload opens `done` with no `data-marked`. |
| G7 | E23 as written, stepped to done instead of to Ec's 92% plus 1,200 ms. The 3D chunk (B3.6's method, gzip -9) is at most main's figure plus 6,144 B, under 250,000 B. |

E22 stands as written.

## Readings I chose where the contract can't be checked as written

1. **"The loft's last frame"** is the time of the first rest state (`settled`, or `still` for a
   loft that gives up). Pixel's message confirms `data-state` turns `settled` on that frame and
   `playing` comes on the next one.
2. **"The seats start leaving in the order."** A seat has left when 75% of its settled pixels are
   more than 16 levels off the last `waiting` frame. Three quarters, not a half, so a pencil plank
   drifting over part of a later seat can't start it early. The order allows ties: the clock's
   16 ms grid can put two seats of a ripple in one frame.
3. **"The first refit starts only after the last leaving plank is gone."** There must be an open
   frame: still since the last frame (at most 24 covered pixels moved more than 8 levels), with
   every replayed seat left and none at its done fill. No seat may be refitted (at its done fill
   to the end) before the open's last frame. G3 also checks that refits come in the order. Beat 5
   says "in the order", and G3's title is "in the order".
4. **G4's "first new plank's start"** is the open's last still frame. **"The last seat's settled
   pixels"** is the first frame from which every replayed seat stays at its done fill and nothing
   moves. Each end is read to a frame, so the bound is 1,600 ms plus one frame (16 ms). G4 also
   bounds the out: the last seat leaves (by reading 2) within 900 ms of `playing`. That is the
   beat 3 cap. It reads the start of the last plank's leaving, not its fade, so it is weaker.
5. **G5's "a settled open".** Calm is now the marked still, so it can't be the reference. The
   reference is the same tab reloaded after the played replay. The contract says that reload opens
   `done`, and Pixel's message says it has no `data-marked`. G6 asserts that `data-marked` is
   absent on it.
6. **G6's "unmarked settled open"** is the same reload. A seat's inside is its mapped pixels in a
   Calm seat map (where the rims don't map), plus 3 px, without pixels mapped to another seat. "Differs
   inside each" means at least 3% of the seat's mapped pixels and at least 10 px are more than
   8 levels off. A rim 1.5 px wide around a plank is 13% to 30% of it at 1440. "Only inside" means
   at most 1% of the canvas's covered pixels outside every replayed seat differ (E20's level).
   The pixel clause runs on the default server, where 21 seats must each differ, and on one-since,
   where 21 untouched planks must not.
7. **The stalled loft** may turn `playing`. G6 lists it among the opens that end marked, and Pixel's
   rule plays six slow frames and then marks. So G6 asserts `done` and `data-marked` within 15 s,
   not "never playing". That is the change in E21's meaning that the contract names.
8. **"6 KB"** is 6,144 B, as `trials.spec.ts`'s `64 * 1024`.
9. **The stalled loft's still frame** (a stepped-down pixel ratio) isn't compared in pixels.
   Reduced motion isn't either, since its hooks are Calm's. G6 reads the marks' pixels on Calm alone.

## Retired, for Lens

- **E19's start at the loft's 92%, and its `START_E` and `START_MS`.** The replay starts on the
  settled frame by the roadmap's rule (contract, "Rewrites and retirements").
- **E20's per-frame read against the loft's tail.** The replay now plays on a hull at rest. The
  per-frame seat map is kept for the untouched planks, since moving planks pass over them.
- **E20's cover read "hidden until the new plank is home (0.8 of the moment)".** That was Ec's rule
  for one lift. For Fb the contract says "no number stands on a moving plank that isn't its own", so a
  covered number must be hidden while covered, not until a fixed share.
- **E21's "a loft that gave up never plays and ends done, and its reload opens done".** A loft that
  gives up now plays on the settled frame or ends marked (Ed's gap 3; G6). G6's reload is the one
  after a played replay.
- **`seatMedian` in `e2e/moment.ts`.** `seatMedians` reads every seat in one pass, as a frame-by-frame
  read needs.

## The hook interface (Pixel, by message)

Pixel's plan agrees with the contract and these checks, so I asked for no change:

- **The wrapper** (`main > [data-plan]`), as of 2199534, so that E23's bytes hold:
  - `data-out` is runs ("64-84"), or one `original` standing for all.
  - `data-out-wash` is one value when the washes all agree.
  - `data-in` appears only when merge order differs from sprint order. No check reads the
    wrapper's `data-in`.
  - A single wash value applies to every entry, so `paintSeats`' `"3"` still codes every leaving
    plank 63.
- `data-marked` holds `data-moment-in`'s string. It is absent after a played replay and on later
  opens in that tab session.
- `playing` comes one frame after `settled`.

## Kept checks the change turns red

`grep -rn "data-moment\|MOMENT_\|moment" e2e/` finds no kept check outside `ship-moment.spec.ts` and
`moment.ts` that reads `data-moment*` or the moment's timing. The other hits are /crew's feed
moments, a different thing. The change still reaches every kept check that reads `/` in Full at
"rest", because `settled` no longer means still: the replay plays up to 3.2 s after it.

**Red:**

- **B3.6** (`model-cost.spec.ts`). Its "0 frames drawn in 3 s at rest" window starts 200 ms after
  REST in real time, so it holds the replay's frames. It is red wherever the replay plays rather
  than marks.
- **B3.7** (`model-landing.spec.ts`). On the clock, `until(["settled"])` and then a scheme switch
  "while settled" lands mid-replay. "Exactly one frame on the switch" and "0 frames in the 3 s
  after" are both broken. The switched frame against a settled load in the other scheme differs too.
- **B4.21** (`live-layer.spec.ts`). Its "0 frames in the 2 s after rest" is `step(2000)` on the
  clock right after `settled`, which is the replay.
- **B1.8's Full reads** (`plan.spec.ts`, `readers`). In Full at REST in real time it reads:
  - E13: the `data-wash` of the planks the numbers stand on. The chunk re-washes replayed seats'
    spans to their leaving planks while rewound.
  - The numbers' contrast on the bare view.
  - E11's wash gate at the phone's windows, from pixels.
  All of these are read mid-replay.
- **E23** as written (now G7). It stepped to `START_MS + MOMENT_MS` and read `done` from the log. On
  Fb's timing `done` is later, so "frames drawn while playing" filters to none. G7 steps to the
  first rest state plus 3,200 ms, which keeps E23's assertions on the new timing.

**At risk** (they act or read at REST, which is now mid-replay; whether they break depends on
the build):

- F1 and F8 (`phone-ship.spec.ts`). F1's painted box may meet the window's edge if a plank drifts
  astern past it. F8 runs axe on numbers mid-fade.
- B3.8 (`model-teardown.spec.ts`). Read as page is clicked at rest, mid-replay, and Back must reopen
  settled.
- B3.14 and B3.15 (`model-fallback.spec.ts`). Forced colours, and a lost context then restore, act
  "settled", which is now mid-replay. B3.15 wants exactly 1 frame after the restore.
- B3.17 (`motion.spec.ts`). It presses "Calm at rest". By Pixel's plan that cuts the replay short,
  marked. Its assertions read `data-state` only, so it is likely green.
- W5 and the Wa rider (`window.spec.ts`). They read boxes and the pencil number at REST.

**The amendment (Atlas's call).** `e2e/model.ts` now has `restPlayed` (real time) and
`untilRestPlayed` (Playwright's clock). Each waits for the rest state and then for `data-moment` to
be neither `waiting` nor `playing`. An absent `data-moment` reads as at rest. The clock helper:

- runs the clock to the loft's end in one `runFor`;
- steps the replay 500 ms at a time;
- gives the replay a timeout of its own, because each clock frame still costs a SwiftShader draw.

The amended checks keep their assertions; only when they read changes. On main this is a no-op.

| Check | Why it was amended | Evidence |
| --- | --- | --- |
| B3.6 (`model-cost`) | Its "0 frames in 3 s at rest" window held the replay. | Red by the list; green on 2199534 once amended. |
| B3.7 (`model-landing`) | The scheme switch "while settled" landed mid-replay. | Red by the list. Its first amendment ran out of a 60 s budget on 2199534 with `data-moment` still `playing`. |
| B4.21 (`live-layer`) | Its "0 frames in the 2 s after rest" was the replay. | On c502394 it never reached `settled`: 50 ms ticks, each with a SwiftShader readback, ran out of 90 s. On 2199534 the replay was still playing at 90 s. Both are fixed by the one `runFor` and the replay's own budget. |
| B1.8's Full reads (`plan`) | E13 and the numbers' contrast at 1440 and 1024, and E11's gate at the phone, were read mid-replay. | Red by the list. |
| B3.1's canvas-size part (`model-landing`) | It read the canvas mid-replay, and the replay's own ladder steps the ratio down a rung. | Pixel's run on 2199534: 340 × 227 against the cap at 320 × 568 DPR 2, and 1084 × 366 at 1024 × 768 DPR 2. |
| B3.15 (`model-fallback`) | It read the numbers "at rest" mid-replay and compared them with those after the restore. | Red on c502394: the 21 replayed seats' numbers differed. Green on 2199534 once amended. |
| B3.11 (`model-quality`) | Its rest frame's ratio was read mid-replay, after the replay's ladder had stepped it down. | Red on d93ffa8: 1x against the cap at 390 × 844 and 768 × 1024, DPR 2. Green on the same head once amended. |

These at-risk checks were green on c502394 and 2199534 unamended, so they're left as written:
F1, F8, B3.8, B3.14, B3.17, W5 and the Wa rider.

## Shards

`playwright test --list --shard=n/4` (with `PLAYWRIGHT_BASE_URL` set, so no build):

| | Shard 1 | Shard 2 | Shard 3 | Shard 4 |
| --- | --- | --- | --- | --- |
| Before (d375af1) | 182 | 117 | 118 | 130 |
| After (probe/107) | 182 | 118 | 119 | 130 |

ship-moment's tests are all in shard 4: 6 before, 8 after. The split moved one test each into
shards 2 and 3, and shard 4's total is unchanged.

Shard 4 still has to carry G3 and G4, which are new and heavy. On main's code they are short:
there is no replay after the settle, so each plain load stops 4 frames after done. On Fb's build
the plain load reads about 200 frames at 1440. That makes the cost:

- **G3:** 3 windows, each with 3 map loads and 1 frame-by-frame load.
- **G4:** 3 sites, each with 3 Calm loads and 1 frame-by-frame load.

Shard 4's time must be read on the PR's first CI run with Pixel's build, before the label
(`.crew/STATE.md`, shard 2's cap). I couldn't measure it here because there is no build yet.

## The red run on main's code

Run on `probe/107` against main's code (`d375af1`):

```
PLAYWRIGHT_PORT=3347 npx playwright test e2e/ship-moment.spec.ts --workers=2
```

After the fixes in the second commit, G3, G6 and G7 were rerun with `-g "G3|G6|G7"`, then G2, G5,
G6 and G7 with `-g "G2|G5|G6|G7"`, both with `--workers=3`.

| Check | On main | The red, and its reason |
| --- | --- | --- |
| G1 | red | The default server reads in "106", out "84". The oracle wants 21 seats, "86 … 106" in and "64 … 84" out, against a sentence count of 21. Live reads "106" against 20 seats (97 under the pencil left out). Resting reads "106" against 21. The early site reads "17" and "original" against 16 seats, all original. The one-since records read "106", "84" and count 1 on main too: the case of one reads as today, as the contract says. |
| G2 | red | `playing` comes 1,184 ms before the loft's last frame ("never before it": received -1184). The log is waiting@-2424 > playing@-1184 > done@0 against settled@2400. Each list hook is set once, but to "106" and "84", not the oracle's lists. |
| G3 | red | At all three windows there is no `waiting` frame in the loft's last 96 ms: main's moment plays during the loft. So every replayed seat "never left the rewound frame" (21, 21 and 1 seats), there are no open frames, and "refitted before the open" fails. At 1440 on the default server, 124 seat frames after the rewind show no leaving number in its new number's place (64 isn't shown on 5.0 from 272 ms, and so on), since main rewinds only the newest seat. The one-since site's untouched planks hold their fill (worst ΔE 0.00), and no number was covered. |
| G4 | red | No open on the one-since records, the default server or the 22-since records. The refit span and the out's end read NaN: nothing replays after the settled frame. |
| G5 | green, by design | Main's moment ends on the settled frame. 0 of 153,398 covered px at 1440 and 0 of 26,603 at 390 are more than 8 levels off the reload, and `data-marked` is never set. This is E20's done clause kept, plus the hook's absence, which main trivially meets. It can't be red on main for a contract reason. G6 catches a rim left on after a played replay, since it reads the reload as the unmarked frame. |
| G6 | red | Calm and reduced motion end `done` with no `data-marked` ("null" against the 21 sprints) and `data-moment-in` "106". The stalled loft ends waiting > done with no `data-marked`. The marked still is identical to the reload's open on both sites (0 px), so every replayed seat fails "differs inside each". 5.0 maps 0 px at 1440 and is named as too small. The sentence is shown with the oracle's words in all four. Off and refused read [] (the chunk never loads), as E21 did. |
| G7 | green, by design | A budget. Main's chunk is 178,427 B gzip -9 (`/_next/static/chunks/2h5t4u87ysxbd.js`), now `MAIN_CHUNK`. E23's assertions hold on main with the clock stepped to done: script bytes, HTML weight, CLS 0, boxes above the band, draws and triangles. The first run (`MAIN_CHUNK = 0`) failed only on the chunk's growth, which is how the figure was read. |
| E22 | green | As written. |

**One harness observation, not a red of the change.** E21's 40 ms stalled loft rested `still` on
two runs and `settled` on the third. That third run had 3 workers on 4 cores, with G3 and G7
loading the machine. `lateFrames` holds every frame at least 40 ms late, so a `settled` rest
means the loft ran its 2,400 ms in fewer than six slow frames in a row. Real frames that far
apart may read as a hidden tab rather than slow frames. CI runs 2 workers. If G6's "the rest
state … still" goes red on CI with this message, that is the cause, not Fb.

## Against Pixel's build

The checks ran on c502394, de71f1f and 2199534 (scratch copies of Pixel's tree with my `e2e/`),
then on the integrated head `d93ffa8` (whose product is 317e39a's) on `probe/107-r2`.

### Tunings, each with its evidence

1. **Too small to read.** A seat that maps fewer than 60 px is named, not read (`TOO_SMALL`). On
   c502394, 5.0 and 3.0 mapped 0 px at 1440, marked or not: they are the counter's edge-on
   strakes. So "every seat left", the open and "every seat settled" could never hold.
2. **`restMap` is unmarked.** It seeds the model's played-this-visit flag
   (`sessionStorage theseus:model = "2"`, Pixel's), and throws if a load comes up marked. Calm is
   now the marked still, and its rims ate the thin planks: 1.0 kept 1 of 114 px at 1440, and 6.0
   kept 2 of 331. E22 found no place to press at 390 for 4.1 and 6.0.
3. **Stillness over 4 frames.** Against only the frame before, a new plank fading in under
   8 levels a frame read as still. On de71f1f the one-seat refit then measured 272 ms where
   Pixel's schedule is about 800. Over 4 frames (64 ms) it reads 592 ms.
4. **G4's end is per seat.** It is every read seat at its done fill to the end, not "nothing moves
   to the end". On de71f1f every frame the replay drew differed from the settled frame at 1,011 px,
   because the card drew both faces. Pixel fixed that in 317e39a, but a seat's settled pixels are
   its own either way.
5. **The leaving order (Atlas's call (b)).** A seat's leave time is its first frame 75% off the
   rewound frame. Each seat may come 9 frames (144 ms) before its predecessor. From 10 read seats
   on, the last must come more than 9 frames after the first.
   - **Why the slack.** A plank passing over a seat reads as that seat leaving, since both are
     pencil hatch. On d93ffa8, 5.1's plank 68 drifts astern over 4.0. 4.0 read frame 28 against
     1.3's 34 at 1440, and frame 25 against 34 at 390. The thin 1.0 read frame 21, after 5.1's
     18. The chunk starts seat i at i × 30 ms.
   - **Readings tried and dropped.** "Stays left until the open" dated a seat's last return into
     the band: 63 inverted pairs on 317e39a. The riding numbers' lifts are noted, not asserted: a
     number hidden while covered (Iris's 3.1) reads as lifted, so they aren't monotone (4.1 at
     2688 ms).
   - **The mutant.** A scratch build of d93ffa8 with the out ripple reversed
     (`(plan.n - 1 - i) * plan.outStep` in `beatAt`, not committed) leaves 4.1 first at 2464 ms
     and 3.3 last at 3024. G3 goes red on the spread: -35 frames at 1440 and -36 at 390, against
     "more than 9". Every reversed step is about 2 frames, inside the 9-frame slack, so the
     spread is what catches a reversed ripple.
6. **The refit order** allows 1 frame (Atlas's call). 1.0 at 4144 ms comes one frame before
   0.0 at 4160.
7. **The stalled loft's rest.** It may be `settled` or `still`. Under load (main on 3 workers, and
   Pixel's 2-worker runs), real frames over about 400 ms apart run the 2.4 s loft out before six
   slow frames, and `tick` checks u ≥ 1 first. The claim G6 makes is that it ends marked, and it
   does.

### Results on the integrated head (d93ffa8, with probe/107-r2's e2e)

- **G1 to G7 and E22.** G1, G2, G4, G5, G6, G7 and E22 pass (13.9 min on 2 workers).
  - G4's refit: 592 ms with 1 seat, 1,408 with 21, 1,456 with 22.
  - The open runs 3376 to 3680 ms.
  - G7's chunk is 179,720 B, +1,293 B over main's.
  - The early site's HTML is within E23's 256 B.
- **G3 under the final reading** passes on its own run (8.1 min).
- **The home and model specs.** model-landing, model-loft, model-cost, model-quality,
  model-off, model-fallback, model-teardown, model-touch, model-harness, motion, plan, window,
  phone-ship, live-layer and read ran as whole files: 63 of 65 passed (17.4 min). The 2 reds:
  - **B3.11.** A wait, now amended; it passes on the head.
  - **B1.8's E11 and E14 at 390 × 664 in Full. Still red, and not a wait.** In real time on
    SwiftShader every open of / ends on the marked still, at 390 × 664 and 1440 × 900 alike, in
    both schemes: the loft rests `still`, and the replay plays, gives up for slow frames and ends
    with `data-marked` set (a scratch read on d93ffa8). At 390 the phone's rim (1 px wide, 1 px
    in) takes the thin planks' insides, so E11's 1 px inset map measures 1 plank of 22 (it needs
    15), and E14's newest-week luminance reads 0. At 1440, E11 passes on the marked still.
    Whether the phone's marked still must keep E11's wash gate is Iris's call. Whether E11 should
    read an unmarked view is Atlas's. I haven't changed it.

### B1.8's colour reads: the settled hull after a played replay (Atlas's call, r3)

B1.8's Full reads (E11's wash gate, E12's swatches, E13's washes under the numbers, E14 and the
numbers' contrast, at 1440, 1024 and 390) and `e2e/wash.ts`'s `plankMap` (E11's map) now open in a
tab whose replay played. They seed the played-this-visit flag, as `restMap` does, and keep every
assertion. The reason, for Lens: these are claims about the washes' colours, and the marked still's
rim doesn't change them. The marked still's legibility stays with G6 (it differs only inside the
replayed seats, and inside each) and with Iris's read of d93ffa8 (each plank's own colour across
about half its height at 390).

Evidence on 9d75eef (product unchanged since d93ffa8), `plan.spec.ts` whole:

- **Seeding only the phone's gate** didn't move it: 1 plank of 22. `plankMap` itself loaded / at
  REST, where each replayed seat shows its leaving plank unpainted or ends rimmed. So its map held
  1 plank.
- **Seeding the map too** cleared 390, then turned 1440 red: 1.0 and 6.0 read 0.773 and 0.770
  against 0.872. The unmarked map now holds the thin counter planks, and the unseeded 1440 view
  rimmed them.
- **Seeding the 1440 and 1024 reads as well:** 6 of 6 pass, with E11 at 390 measuring 5 + 14 planks
  in both schemes.

## Fix round 1 (CI on the close-out head ea53391)

With the close-out, sprint 107's retro lands undated and counts, so the default server replays all
22 seats ("all 22").

### Triage

| Red | Where | Product or check | Cause and evidence | Fix |
| --- | --- | --- | --- | --- |
| B3.14 | shard 3 | **Product** (Pixel, 574dd11, decision 9) | Forced colours switched on mid-replay left every replayed seat's number hidden, and data-moment stayed `playing`. On the clock, at settled + 0, 300 and 1,500 ms, 390 × 844 showed only the station figures 0, 5 and 10 (107 missing), and 1440 showed none of the 22 plank numbers. After done (+4,000 ms) both showed them all. | Pixel's fix: forced colours end a waiting or playing replay. B3.14 kept as written. |
| B4.21 | shard 2 | Check (not a hang) | On the live and open fixtures the replay ends at playing + 2,800 ms (done@5216) at both sizes. But a replay frame costs about 200 ms on SwiftShader at 1440: 500 ms of clock is 5 to 7 s real here, and over 90 s on CI. Six replays (default, live and open at two sizes) would cost shard 2 minutes it doesn't have (25.5 of its 30). | The images and the chip are read on the settled frame, where they were read before Fb (the replay hasn't drawn yet). The 2 s of stillness is read on the tab's reload, which opens at rest with no loft and no replay. Assertions kept. Green here. |
| E22 | shard 4 | Check | Sprint 999 in pencil takes the next seat, which walks the hull a seat a merge (`.crew/STATE.md`). With 107's retro it reached 5.0, the counter's edge-on strake, which maps no pixel: "no place to press". | The pencil site draws a merged sprint in pencil on its own seat, the seat both maps show most of at 1440 (the layer's rule). Assertion kept. Green here. |
| E1 (`phone-window`) | shard 4 | Check | After pressing Full it read the newest's number at REST, mid-replay, while the new planks' numbers wait for ink ("91 isn't shown"). | `restPlayed` after the press. Green here. |
| Shard 4's cap | shard 4 | Check (time) | ship-moment's 8 tests took 28.3 worker-minutes on CI: G3 12.9, G4 5.9, G6 2.9, G7 2.0, E22 1.5, G5 1.4, G2 1.2, G1 0.5. The shard was cancelled at 29.5 min with 12 tests left. | Below. |

### Shard 4's time

- **G3 skips its clocked map passes where every seat replays.** On the default server since 107,
  there is no untouched plank and no untouched number for the passes to read. Its rest map is
  `restMap`'s unmarked settled hull, the frame the passes' rests read. The one-since window keeps
  its passes, for its 21 untouched planks.
- **G4 reads each count once.** The default server's 22 seats are the 22-since records' count, and
  the chunk's schedule is the count's, so the 22-since read is noted and skipped while the counts
  agree.
- **G3 and G4 moved to `e2e/hull-replay.spec.ts`,** which sorts into shard 1 (17.5 min on the same
  run). What the two files share (the sites, the tolerances, the clocked load) is in
  `e2e/replay.ts`.
- No assertion changed.
- On ea53391 with the first two cuts alone, all 8 tests passed locally in 11.1 min wall on
  2 workers: G3 8.0, G4 3.7, G6 3.0, G7 1.8, G5 1.4, E22 1.3, G2 1.0, G1 0.4. That is against
  28.3 worker-minutes on CI. The tests both runs timed came within about 10% of CI's: G2 1.0
  against 1.2, G5 1.4 against 1.4, G6 3.0 against 2.9, G7 1.8 against 2.0, E22 1.3 against 1.5.
- **Measured on probe/107-r5** (72c6189, on the sprint head 6a35659 with Pixel's 574dd11), CI's
  way: `PLAYWRIGHT_PREBUILT=1 … --shard=n/4 --workers=2`, the build first.
  - **Shard 4:** 137 of 137 passed in 19.8 min. It was cancelled at the 30-minute cap on CI.
  - **Shard 1:** 138 of 138 passed in 19.6 min, against CI's 17.5-minute job. G3 took 6.6 min and
    G4 3.2 min in it.
  - Local times have come within about 10% of CI's for the same tests (above), so both shards
    should land near 20 min, about 10 min under the cap.
- **A note on the one-since fixture.** Since 107's retro is undated, Fa's amendment counts it in
  the newest row, so `recordsSince(1)` now replays 2 seats (106 and 107): G4 read 2, refit 688 ms.
  The checks hold, since the oracle counts the same way. "The one-replayed-seat records" read as
  Ec's case of one again once 107 merges and its merge.json dates it. Until then the case of one
  is read on these records as two.

## Fix round 2 (Lens on 1a9da83)

- **G3 at 390 on the one-since records** (Lens, Important). Since 107's retro every seat replays
  on the default server, so the 390 read had no untouched plank or number left. The one-since
  records (now 2 replayed, 20 untouched) are read at 390 too, as E20 read the phone. Green on
  d381a2f's product: at 390, 4.1 left at 2512 and 2.2 at 2576, home at 4080 and 4192, and
  19 open frames.
- **G5 counts frames after done** (Lens, nit on B4.21). No frame in the 2 s of clock after a
  replay played to its last ink: 0, at both sizes, on 1a9da83 and on d381a2f.
- **G5 with sessionStorage blocked, at 1440** (Lens, Important; Pixel's fix). A replay played to
  done must end with no data-marked, never set, on the unmarked settled frame (8 levels, 1%,
  against the reload's open read just before).
  - **Red on 1a9da83:** data-marked was set to all 22 sprints at done, and 20,635 of 153,398
    covered px (13.5%) were off the unmarked frame.
  - **Green on d381a2f's product** (913d80b): data-marked never set, 0 px off, 0 frames after
    done.
- **The oracle's leaving planks** (Lens, nit). `replayOf` walks the record in order and seats only
  the sprints dated before the base, each on its own place in ORDER, as Pixel's `lib/ship-key.ts`
  now does. Filtering first re-indexed the list. G1 is green on both heads; nothing changes on
  today's records.
- **Shard 1** (CI's way, 2 workers, on 913d80b's build with these checks): 138 of 138 in
  19.6 min. G3 now takes 7.6 min (6.6 before the 390 window) and G4 3.0.

## Fix round 3 (Lens on 60b198e, decision 13)

- **G7 reads the replay with the copper tip** (Lens, Important). The live fixture (31 in pencil
  on 3.0) at 1440 x 900 runs through G7's clocked loop after the default server's two sizes, with
  the same reads: CLS 0, no box above the band moves, and on every frame from playing to done at
  most 8 draws and the level's triangles plus the tip's (`TIP_TRIANGLES`, now shared from
  `e2e/live-layer.ts` with B4.21). Its canvas 4 frames past done is compared with the default
  server's at 1440: they differ (the pencil's plank and tip), within one plank's share (B4.21's 5%).
  - **Green on 60b198e:** 176 frames while playing, 6 or 7 draws each (the default's 4 or 5, plus
    the tip's run and dot), at most 26,373 triangles (the default's 26,299). At done, 153 of
    153,398 covered px are off the default's, about 0.1%.
  - **The mutant bites:** the tip drawn twice (a twin of the run and dot added to the model in
    `lib/model/stage.ts`'s pencil setter, built and reverted, never committed) reads 8 or 9 draws
    a frame, and G7 goes red on "draws in a frame while playing, 1440 x 900, the live fixture":
    expected <= 8, received 9. Its peak triangles went 26,373 to 26,391, the tip's 18 twice.
  - Live's peak triangles sit 74 over the default's, only 18 of them the tip's. So the bound is
    the level plus the tip, as Lens and decision 13 wrote it. A bound of the default's peak plus
    the tip would compare two different replays (live replays one seat fewer), not a cost.
- **The one-since records replay one seat** (Lens, nit). `recordsSince` takes the n newest from
  MERGED, the undated close-out sprint included, and dates them all in week W. An undated one gets
  the newest merge record's copy under its own PR. G1 now reads "107" in, "85" out, count 1 on
  2.2, and G4 reads 1 replayed seat with a 592 ms refit (688 ms on two). G3 reads 21 untouched
  planks there. The fix round 1 note that the case of one read as two until 107 merges no longer
  holds. F6's undated case drops the newest's record as before.
- **Nits:** the stray doc block above `playOut` is deleted, and `e2e/replay.ts`'s header is
  reflowed to 100 columns.
- **Run** (`PLAYWRIGHT_PREBUILT=1 PLAYWRIGHT_PORT=3341`, 2 workers, after `pnpm verify` passed):
  ship-moment, hull-replay and phone-ship, 16 of 16 passed in 10.4 min. G7 took 1.8 min (2.2 alone
  with 1 worker, against 1.8 to 2.0 before), G3 7.0, G4 2.9, G6 1.9, G5 1.8, E22 1.1, G2 0.8,
  G1 0.3, and F6 0.3. Shard 4 measured 19.8 min last round, so it keeps about 10 min under the
  cap, and nothing moves.

### Fix round 3: B3.16 and W4 red on b1c7728 (CI run 48880470530)

- **The checks, not the product.** Both read "at rest" right after `data-state` reached a rest
  state in real time, which since Fb is the replay's start. They read mid-replay, so decision 5's
  wait was missing here: neither was on its list.
  - B3.16 (`e2e/motion.spec.ts`, Full at rest): a replayed plank's number waits for ink, so at
    390 the newest (107) is hidden while the replay plays.
  - W4 (`e2e/window.spec.ts`): the replay keeps the loft's ladder (decision 3) and steps the
    ratio from 2 to 1.5 on slow frames. The buffer was 1.5 times CSS until the replay ended.
  - Both pass or fail on how far the replay has got by the read: on CI's runner it had not ended.
- **Evidence.** A scratch probe (deleted, never committed) repeated each check's read on
  b1c7728's build and logged `data-moment` there.
  - W4 at 1536 x 715, DPR 2: `playing`, buffer 2634 x 890 on CSS 1756 x 593.34375, CI's exact
    message.
  - B3.16 at 390 x 664: `playing`, numbers `[]` at 4x CPU throttling (CI's message), and `["85"]`
    (the leaving plank's) without throttling.
  - After `restPlayed` both read right: `done`, `["107"]` (marked under throttling), and buffer
    3512 x 1187.
  - The old checks at `--repeat-each=3 --workers=4` on 4 cores: 2 failed of 6. B3.16 read `[]`,
    and W4 read "buffer 1974 x 667 isn't CSS 1316 x 444.671875 x 2" at 1366 x 625.
- **Not `recordsSince`.** Both checks read the default server, which never reads it.
- **Fix, decision 5's way.** `restPlayed` replaces the two waits. No assertion changed.
  - The fixed checks at the same load: 6 of 6.
  - The motion and window specs whole: 17 of 17 in 4.4 min.
  - `pnpm verify`: passes.
