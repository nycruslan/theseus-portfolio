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
his build, the frames go to Atlas before any tolerance moves. (It didn't: 0 planks off at every
frame on b1f27b3 and on cdef3ab.)

**E20's numbers, for Iris's 3.1 and 3.5 (the contract as amended, section 4).** At rest only "its
number keeps its ink" was read. Now each number is read both ways.
- **3.1 at 1440 × 900** (at 390 only the newest is lettered, so the old clause stays there):
  - **What is read:** every other frame of the moment, 37 in all. Three painted loads give a seat
    map of each frame, as for the planks.
  - **Which numbers:** every number that stands on its own plank at rest, other than N and R:
    16 of them on today's ship.
  - **Hidden:** a number is covered when, on two frames running during the lift, its plank shows
    none of its own pixels in the 5 × 5 px round its middle and the canvas there is opaque. The
    second frame is a frame's slack between the painted edge this reads and the outline the build
    tests. From then until the new plank is home (0.8 of the moment, Pixel's measure of "home")
    it must be hidden.
  - **Kept:** a number whose plank shows round its middle at every frame so far keeps its settled
    colour, opacity and shown state.
  - **Left to the build:** a number in between, partly under a fading plank or held hidden past
    its cover.
  - **Why only the lift:** there the leaving plank is off its seat at full alpha. Later its alpha
    falls through 0.5, the contract's line, and a painted edge can't tell 0.45 from 0.55.
  - **The leaving plank's own pixels:** the paint passes set the drawing's `data-out-wash` to 3,
    which reads as code 63, no seat's. So the leaving plank in its own wash is never taken for a
    seated plank.
- **3.5 at both windows:** N's lettering place is the drawing's span that letters N at rest. It is
  the same element at every frame, by its place in the DOM.
  - From the loft's first frame to done, N's number and R's never show together, whichever element
    carries them.
  - From the rewind's end (240 ms, plus two frames) to 0.92, R's number shows with its middle
    inside that span's box, 1 px out allowed. That holds whether the build letters R in N's span,
    as Pixel does, or lays a copy over it.
- **Red on cdef3ab, as Atlas asked:**
  - **3.1:** 98 is covered 224 ms into the lift and still shown.
  - **Shown together:** "80" and "102" at every frame from 16 to 224 ms, at both windows.
  - **3.5:** "80" stands right of 102's span box by 16 px through the wait at 1440 (x 832 against
    792 to 816). At 390 it sits at the keel plank's middle, 22 px above 102's led-out span.
  - **Still green:** every plank's fill, the newest seat's 32.5 ΔE, and done (0 px off).

## 2. The moment as built, and where it differs from the storyboard's words (Pixel)

**The seat holds the replaced plank before the moment.** Iris's frame 0 is "the seat holds 77 in
its week's wash". But frame 1 must be the drawing as it stands (B3.1's hand-off, B3.7's fills
within 8 levels), and the drawing seats the newest.
- So as the hull leaves the paper, over the loft's first 240 ms (`MOMENT_REWIND`), the newest seat
  cross-fades to the replaced plank in its own wash. Its number cross-fades too: N's span to 0, and
  a span of the chunk's own (`.model-number`) with R's number to 1.
- Every plank is moving fast then (e runs 0 to 0.39), so one plank's tone change reads as part of
  the lift. The moment then plays forward from the ship as it stood one merge back.
- **The server's hook:** the replaced sprint and its wash come from the server, on `[data-plan]`
  (`data-out`, `data-out-wash`; interface.md). The chunk can't know a plank no longer aboard.
  - It sits on the wrapper because phone-window's E1 guard renders LinesPlan from the records and
    compares the drawing's innerHTML.

**Its clock is the loft's.** `playing` comes on the first frame whose u reaches 0.5028 (ease 0.92,
1,207 ms), and the beats are thirds of the loft's remaining 1,193 ms. So `done` comes with the loft's
settled frame, never after it, and B3.2 and B3.17's settled times hold unedited.
- E19 reads playing at landed + 1,216 and done at + 2,400 on the 16 ms clock.

**The flight, changed from "lifts clear of its seat" along the normal.** The real newest seat is
6.1, the keel strake, which the settled pose shows edge-on: its normal lies in the screen plane,
pointing down.
- **Along the normal (first build):** the plank fell under the hull into the band's foot, 15 px
  below the keel at 1440, and was clipped. It read as nothing.
- **As built:** a plank leaves its seat up the screen and half as far toward the viewer, and rolls
  about the hull's long axis to turn half of the way to face the viewer (`MOMENT_TURN`, the yard's
  carry also rolls). Every seat's plank then shows its face and its number inside the band. The
  leaving plank drifts astern (−x) as it fades, and the new one comes down from forward (+x) into
  its seat, so the two cross apart, out at the stern and in from the bow.
- **The lengths:** they follow the hull's own rest scale (`byScale`: 14 px up and 72 px astern at
  1440, 6 and 30 at 390), not the drawing's width. The drawing's width is 1,741 px at 1440 since
  the hull took the band, and Iris's yard lengths (`byWidth`, set at 358 to 900) extrapolated to
  79 px.
- **Depth:** off its seat a plank takes the near depth (`gl_FragDepth`). The hull's flare above the
  keel otherwise cut it off, since a plank risen up the screen is behind the planks above it in
  depth. Flush on its seat it tests as the card does, so the seams stay over it.

**Its look.** Pencil is the sprint in progress's own: the film with the 45° hatch, edges in
graphite.
- The open seat shows the hull's inside unlit: the yard's `INSIDE_LIGHT`, and its dark mix.
- The new plank washes from pencil to wash 0 over 0.8 to 0.96 of the moment, and its number inks
  over the last 12%, ending on the settled frame.
- Both planks are one draw with their own edges in the shader, so the moment adds 1 draw: 5 a
  frame, 7 while live.

**A stalling loft skips it.** If the frame that crosses 0.92 is slower than the ladder's stall
(33.4 ms), the moment is done unplayed and the seat goes back to the ship as it stands.
- Such a device would stutter through it, and the loft is on its way to giving up.
- Probe's late-frames E21 needs it in real time: the cloud's SwiftShader frames run 100 to 300 ms,
  so u passed 0.92 before the ladder's sixth slow frame.

**The press.**
- **Full and Calm:** the window hears the pointer, so the layer stays out of hit testing (B3.8,
  B3.13). At rest a plank picks against the drawn hull for a press and a coarse one for hover. A
  led-out number picks by its box and 4 px round its leader, as on the Log. A release within 10 px
  opens `/log/n` with `location.assign`, and a middle press, Cmd, Ctrl or Shift opens a new tab.
  The canvas takes the pointer only while a mouse is over a lettered plank, for the hand cursor.
- **Off and no WebGL:** svg links with `tabindex="-1"` inside the aria-hidden drawing, live only
  with no `data-state` (Atlas's amendment 2).
- **What Off can't do:** a mouse drag that starts and ends on the same plank still opens it, since
  a link's click is the browser's and no script runs there to cancel it. A touch scroll opens
  nothing.

**The cost, measured on this build (prebuilt, SwiftShader, Probe's E23 and B3.6):**
- **3D chunk:** 177,058 B gzip -9, one file, against Eb's 173,103 (+3,955; budget 250,000).
- **Script outside the chunk:** 0 B (2,039 over a 404's, the base's).
- **`/`'s HTML:** smaller. The early site is 27,922 B gzip against the base's 28,410 (−488). The
  links cost about +317 B gzip, and dropping the plank paths' `$undefined` props from the flight
  data, and the inner path's duplicate key, paid for them and more.
- **Draws:** at most 5 and 26,259 triangles in any frame while playing (75 frames at 1440 × 900 and
  1366 × 625), 4 at rest.
- **CLS:** 0, and no box above the band moves.

**Kept checks the press links turn red, for Probe's rewrite with the C9 reason:**
- keyboard.spec.ts's "the skip link moves focus to main" and "Tab visits every link in DOM order";
- sheet.spec.ts's B1.6 on `/`.

Each enumerates every `a[href]` on `/` as a Tab stop or an underlined link. The wider run (21
specs that read `/`'s links and markup, 163 of 167 green) added two more:
- live-layer's B4.17, which hovers every link;
- invariants' B2.9 target size: the narrow drawing's planks are 7.3 px tall at 390.

Atlas ruled B2.9 under its "essential" exception (option a): the plank is the drawing, each press
link sits outside the a11y tree and the Tab order, and every sprint keeps a full-size link in the
Log. Probe rewrote all five on probe/103 (8b282d3, 0afdee0).

**Read on the head (50991f2), prebuilt, PLAYWRIGHT_PORT=3323:**
- E18 to E23, B3.8 (with the hand cursor's canvas), B3.13, C9, B1.4, keyboard's walks and B2.3 all
  pass.
- E21's late-frames loft ended `settled` once under 3 workers. The moment held there (never
  played, ended done), but the harness's own precondition failed: real frames over 600 ms let u
  reach 1 before the ladder's sixth slow frame. Alone it passes twice (`still`). The two B2.9 axe
  runs time out at 90 s under 4 workers for the same reason and pass alone. Both are for CI to
  watch.

**The moment's frame cost, SwiftShader only (CDP's TaskDuration per 16 ms clock frame):**
- 1440 × 900: 61.3 ms waiting, 67.8 ms playing.
- 390 × 664: 16.4 ms waiting, 20.1 ms playing.

That's the one extra transparent draw, which writes `gl_FragDepth` and so loses early-z, rasterised
on the CPU. The moment's own script per frame is a handful of uniforms and one span's offset. A
real GPU and phone are unmeasured.

## 3. E24, Iris's read of the moment and the press (Iris)

**Verdict: changes, 8.4/10** (design quality 8.5, originality 9, craft 7, functionality 8.5; a
fresh read against the owner's calibration gives about 8.3). Better than production. The moment is
the record, not decoration, once 3.1 lands. Before that, at 1440 it reads a false record for about
650 ms: the plank that moves carries sprint 98's number in ink. That's a fix, not a cut. The flight,
the beats, the grammar (ink to pencil to gone, then pencil to wash to ink) and the real merge are
right. 3.1 and 3.5 must land before the merge. 3.3 should ride with them if it's only constants.
With 3.1 and 3.5 in, I'd expect 9.0.

**What I read.** The head (5c8134d) built in my worktree, `next start` on 3331:
- SwiftShader at DPR 2 on Playwright's clock, at 1440 × 900 and 390 × 664, light and dark:
  - every other frame of the moment;
  - each of the loft's first 18 frames (the rewind);
  - the full window on the beats.
- A real-time pass with video at both windows.
- The press in Full at rest and in Off, at both windows and in both schemes (8 of 8 opened
  `/log/91` at 1440 and `/log/102` at 390, each landing on its record).
- Production (theseus-portfolio.vercel.app) on the same clock.
- E21 and E22 rerun on the head: 2 passed.

At rest the head matches production except for production's live pencil, 103 on seat 1.x. So the
side by side is the moment and the press, and the press alone already makes the band better: every
lettered plank now opens its sprint, with no Tab stop added.

**In real time.** At 390 the moment plays (dark: playing at 1,670 ms of the page's clock, done at
2,787; light: 1,710 and 2,827). The video's frames read as the record: 80 lifts in pencil on its
chip, fades, a pencil plank comes in and seats, and 102 inks on its leader. At 1440 SwiftShader
stalls the loft to `still` at 1.5 s, so the moment is skipped, as Probe found. Its feel at 1440
waits for a GPU (Quill's Ed).

### 3.1 Other planks' numbers over the risen plank (84, 98): must. Pixel, Atlas, Probe

**What the frames show.** At 1440, from frame 12 of the moment to about frame 52 (200 to 870 ms):
- 98 sits wholly on the leaving plank, then on the new plank while it stands proud. 98's box
  (x 933.6, y 769) and 80's (x 800.5, y 770.1) share one baseline, 113 px apart.
- 84 straddles the plank's top edge, and 90 sits at its stern end.
- 98 is ink (6.96:1 in dark, 8.80:1 in light), and 80 is graphite. So the clearest number on the
  thing that moves is 98's.
- Until 102 inks, the new plank carries no number but 98.

A visitor reads "98 out", which names the wrong sprint. At 390 nothing changes, since only the
newest is lettered below 768.

**The ruling: the yard's rule, applied to the moment.** It is my sprint 55 rule for the flying
plank (`.crew/sprint/55/press-iris.md`, call 5), which `occlude()` in `lib/model/mount.ts` already
applies.
- A drawing's number whose middle lies inside the leaving or the new plank's projected outline is
  hidden: a hard cut, as occlusion is, with no fade. It applies while that plank is off its seat
  and drawn at alpha 0.5 or more.
- Once hidden in the moment, a number stays hidden until the new plank is home or no longer covers
  it, so nothing blinks between the two planks.
- **The prototype:** my composites, with 98 hidden on the frames its middle is on pencil, read as
  "80, lifted out of the keel" in both schemes.

**The contract.** This is occlusion, not another plank fading or changing ink. 98's plank is
untouched, and its number returns when the plank in front of it leaves, so the plan's stop rule
(no plank but R and N shown) is unaffected.
- **Atlas** amends the beats line ("No other plank moves, fades or changes ink") to say that a
  number under a plank off its seat is hidden, as in the yard.
- **Probe** narrows E20's numbers clause in the same way: a number whose middle is on a pencil
  plank's pixels in that frame's map must be hidden, and every other number keeps its ink and
  opacity. That checks the rule both ways.

### 3.2 "80" in pencil reading faint in dark at 1440: keep. Pixel, no change

**Measured from pixels at frame 18:**
- In dark, 80 is graphite (#a3adb1) on its film chip at 7.79:1.
- In light it is #555c61 at 5.93:1.

Both clear 4.5:1. It reads faint only beside 98 and 84 in ink on the same plank. Graphite under ink
is the sheet's grammar: pencil means not aboard. Ink would say it's still aboard. Once 3.1 hides the
neighbours, 80 is the plank's only number, and it reads.

### 3.3 80 and 102 overlapping in the crossing: should. Pixel, constants in `lib/model/moment.ts`

**What the frames show.** In frames 26 to 36 (about 170 ms), both hatched planks lie over the same
strake at comparable alpha, so the crossing reads as one plank dissolving into another with a shear,
not one plank out and one in.
- **Why:** the leaving plank's alpha is `1 − smoothstep(0, 0.75, cross)` and the new plank's is
  `smoothstep(0.15, 0.6, cross)`, so both pass 0.5 at cross 0.375.
- **How far apart they are then:** 15 px astern and 18 px forward, 33 px of a 340 px plank at 1440.
  It's the same at 390.

**The ruling: sequence them.**
- The leaving plank finishes most of its drift and falls under 0.2 alpha before the new one passes
  0.2.
- The open seat with nothing over it for 2 to 4 frames is the storyboard's "its seat is open", and
  the plainest proof of "out".
- Keep the thirds: lifted by 400 ms, crossed by 800, inked at 1,200.
- 3.1's hold keeps 98 hidden through the gap.

**Should, not must:** with 3.1 the record already reads (80 out, 102 where 80 was), and this makes
it read as two planks. It lands with 3.1 if it's only the constants. Otherwise it goes to the sprint
after Ed.

### 3.4 The newest seat's 240 ms cross-fade at the loft's start: staging, not the moment starting. Atlas: keep

The stop rule protects the loft's lead, since a secondary act inside the move competes with it
(sprint 94). The rewind passes that test:
- **It moves nothing.** No plank leaves its seat, and nothing changes between 240 ms and ease 0.92.
- **It plays while every plank moves** (ease 0 to 0.39), as the hull leaves the paper and every tone
  already turns from the 2D fills to the lit card.
- **It honestly sets the replay's first frame:** the seat as it stood one merge back. The moment
  itself, a plank off its seat, starts at 0.92, and E19 holds that.

**One condition: the swap happens in place (3.5).** As built at 1440, "102" and "80" stand side by
side on one baseline for frames 3 to 12 (50 to 200 ms), and read as "102 80". Two numbers that close
read as one (sprint 101, "100 86").

### 3.5 The replaced number takes the newest's place while seated: must. Pixel, `lib/model/mount.ts`

**What the frames show:**
- At 390, from 240 ms to the lift (about 1.2 s of the visitor's first look, in the real-time video
  too), "80" sits at the keel plank's middle and straddles the hull's outline. At rest, 102 on the
  same plank is led out below on a leader.
- At 1440 there is the "102 80" pair from 3.4.

**The ruling: one rule for both windows.**
- While its plank is seated (the rewind and the wait), R letters where N letters: inside the plank
  at 1440, and led out on N's leader at 390.
- R swaps with N in one frame, when `rewound` passes 0.5. No cross-fade: two numbers dissolving in
  one box is a smear.
- From the lift, R rides its plank as built. It crosses the outline only in passing and never rests
  on it.

### 3.6 Anything else, cheapest first (none before the merge)

- **No hover mark on `/`:** in Full, a mouse over a plank gets the hand cursor and `data-pick`, with
  no mark drawn; the Log inks the plank's edges. That would cost frames at rest (B3.6, W11), so
  it's a contract question for the sprint after Ed. For Quill.
- **Nothing on `/` says a plank opens its sprint.** Quill's demo (Ed) says whether visitors find the
  press. If not, the caption could say so in its own words, if the key's fit allows. For Quill.
- **With the feed live,** production's pencil (103 on seat 1.x, with its copper tip) and the
  moment's pencils share the hull for 1.2 s. They are on different seats and use one grammar (pencil
  means not aboard, yet or anymore). Quill sees it on production in Ed.
- **Off's mouse drag** that starts and ends on one plank opens it (Pixel's note): accepted, since
  it's the browser's own link.
- **The 72 px drift** on a 1,741 px drawing reads as astern on frames. Whether it reads at speed
  waits for a GPU (Ed).

### Gates and evidence

**The gates:**
- **Placeholders:** none added.
- **The detector:** one warning, the same side-tab rule on main (`app/globals.css:7871`) and the
  head (`:7918`); nothing added, nothing at error level.
- **Reduced motion:** E21 passes on the head (my run, with E22: 2 passed).
- **320 px reflow:** the layout is untouched.
- **axe:** Probe's B2.9 runs. I didn't rerun them.
- **CLS:** 0 (Pixel's E23).

**My scratch** is in `/tmp/claude-0/-home-user-theseus-portfolio/7b000f57-13b3-58c3-b63c-13a0a4251312/scratchpad/iris103/`:
- `frames/` and the `seq-*`, `rw-*`, `z80-1440` and `cross-1440-light` grids;
- `occ/` (3.1's composites);
- `realtime/` (videos and states);
- `press/` (hover and landing);
- `prod/` (the side by side).

## 4. Atlas's calls

- **E20 is read plank by plank** (Pixel's point, accepted before the build): the loft's tail runs
  under the whole moment, so no frame compare can hold. No plank but the replaced and the new one
  changes fill, alpha or ink while `playing`; at `done` the frame matches a settled open.
- **Off's press is markup:** `a[href=/log/n][tabindex=-1]` around each merged plank inside the
  aria-hidden drawing, live only while the model has no state. Where the chunk never loads, an
  absent `data-moment` reads as done.
- **B2.9's 24 × 24 targets exempt exactly the press links,** under WCAG 2.5.8's essential exception:
  the plank is the drawing, it's out of the accessibility tree and the Tab order, and every sprint
  keeps a full-size link in the Log. Every other link keeps the rule.
- **Kept checks rewritten for the press links, each setting aside only that link shape** (section 1
  has each one's reason): C9, B1.4, B1.6 on `/`, B2.9's targets, B4.17's hover, and the two keyboard
  link walks. No check is retired.
- **Iris's 3.1 amends the rule:** a number whose middle lies inside a moving plank is hidden as a
  hard cut until the new plank is home. It hides lettering, moves no plank, and so leaves the stop
  rule where it was. 3.1 and 3.5 land before merge; 3.3 lands if it is constants only.

## 5. The fix round on Iris's read (Pixel)

**3.1, landed as ruled.** The drawing's other numbers under a moving plank are hidden: middle
inside the leaving or new plank's projected outline, the plank off its seat at alpha 0.5 or more.
- **How:** a hard cut (`visibility`, as the yard's `occlude`), held until the new plank is home.
  Each number's middle is read once at the moment's first frame and follows its riding offset after.
- **At 1440:** only 98 is ever covered, hidden from landed + about 1,367 ms to + about 2,150. Probe's
  E20 reads it covered at 224 ms of the moment and hidden.
- **At 390:** nothing is covered, since only the newest is lettered.

**3.5, landed as ruled.** While the replaced plank holds the seat, the newest's own span letters
it: its text and its data-wash become the replaced sprint's from the rewind's midpoint (frame 7,
about 117 ms) until the lift. That's inside the plank at 1440 and led out on the newest's leader at
390. The swap is one frame with no fade.
- **At the lift** the span gives back its own number, hidden until it inks. The replaced number's
  own span takes over from that place and rides up to its plank's middle as the plank lifts.
- **The pair is gone:** "102" and "80" never show together at either window (E20's swap clause).

**3.3, landed, beat schedule only** (`lib/model/moment.ts`, no new mechanism).
- The leaving plank drifts and fades out by 45% of the crossing; the new one fades in from 58%,
  from its way out, whole by 90%.
- That leaves 52 ms of open seat with nothing over it (3 frames at 60 Hz).
- The thirds hold: lifted by 400 ms, crossed by 800, inked at 1,200.

## 6. B3.7's red at 390 after the close-out: frame 1 hid the phone's dotted lead (Pixel)

**The cause is the records, not the fix round.** The close-out (5b958b5) adds 103's `retro.json`, so
the drawing seats 103 as the newest, on 2.1 (replacing 81, wash 3).
- **What the 2D draws there:** at 390 the newest is the only lettered plank, as a dotted lead
  (sprint 101's case b), and its dot and inclined leader lie on 2.1's face.
- **What frame 1 drew:** the canvas's opaque card over the 2D, and nothing in the leaders' layer,
  which stays empty at e 0 because "the 2D draws its own".
- **So:** frame 1 hid the dot and the leader's start on every phone landing since sprint 101. It
  showed only now because B3.7's point for 2.1, (167, 587), sits on the painted leader.
- **Why B3.7 vets that point clear:** it reads the stroke in svg units, but Chromium paints the
  drawing's svg root at whole CSS px (x 0.5 to 1, y 507.31 to 507). The drawing reads 145 there and
  frame 1 read the wash, 251.
- **Proof:** 5c8134d's code with the close-out's records fails B3.7 the same way.

**The fix, in `lib/model/mount.ts` (`frameOneLeaders`), B3.7 unedited.** At frame 1 only, an svg
of its own, styled as `.model-leaders` and placed after that layer, draws a copy of the drawing's
shown leaders and dots. It uses the drawing's own units and ink, clipped to the hull path, so it
covers only what the canvas covers. The first lofting frame removes it.
- **The svg takes the hull's box and `will-change: transform`.** Without its own compositing
  layer, the svg over the canvas took the key plan's glyphs below the hull into its layer. They
  changed at the hand-off: B3.1 at 390, DPR 2, 116 px outside the profile.
- **Its corner keeps the drawing svg's sub-pixel phase,** whole CSS px from the svg's own, since
  both svg roots snap alike. At whole px the copy sat 0.5 px off and read 175 against 145.
- **It comes and goes but never moves.** A first build reused the leaders' layer and moved it from
  the hull's box back to the canvas's at the first lofting frame. E23 counted that as layout shift
  through the moment: CLS 0.024 at 1440 x 900, 0.018 at 1366 x 625.
- **Tried and dropped:** a CSS mask on the canvas under the marks. B3.1's registration then saw edges
  inside the hull (Hausdorff 3.16 px at 1440, 12 at 390).
- **Measured at 390:**
  - at DPR 1, 2.1's point reads 146,149,152 against 145,149,151 in light and the same 157,167,171
    in dark;
  - at DPR 2 the dot's device pixels are within 1 level of the drawing's;
  - the key plan has 0 changed px.
- **Costs:** E23's CLS is 0 at both windows. B3.6 reads the chunk at 178,394 B gzip -9, under its
  250,000 B budget.
- **Not verified:** WebKit and Gecko may snap an svg root differently. There the copy could sit up
  to half a pixel off the 2D's leader for the one frame.
