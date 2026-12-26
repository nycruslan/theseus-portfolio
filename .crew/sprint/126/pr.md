# Sprint 126: Full size on phones (Lb2, first half)

**Goal (from the roadmap):** On a phone, the ship is drawn full size where the crew works.

**Size:** M. Lb2 ships in two: this PR is the phone's crop, framed by the record and scrolled
sideways. The walk's pan, faces for every plank and the marks at 1280 go to Lb3
(`.crew/sprint/126/decisions.md` 1).

## What a visitor sees

Below 768, the home page's hull is drawn 1.5× in the server's 2D sheet and in the 3D, at an
unchanged band height. The band crops it at the end away from the seat the crew last worked
(`frameEnd` in `lib/phone-frame.ts`): the newest merged seat at rest, the pencil's live, the newest
record's with the feed down. A swipe moves the band, → and ← on the focused door move it with no
script, and the page never scrolls sideways. A face for a seat out of frame cuts the band to that
seat, and Put it back leaves it there. Phones number 13 seats on their plank and lead 9 out to
pockets under the hull (Iris's `direction.md` 3). Short phone windows (landscape) have no scroller, so they keep main's whole 1.25× drawing. Nothing changes from 768.

## Contract and results

`.crew/sprint/126/contract.md` (Quill), following `direction.md` (Iris). Probe's checks, in
`e2e/phone-frame.spec.ts`, were pushed red first (26a7706: 6 of 8 red on main; PF3's Tab walk and
PF4 pass on main by design).

| Check | Result |
|---|---|
| PF1: the hull painted at least 1.5× today's | 42,665 px² at 390 × 664 against a floor of 40,467 (today 26,978); 27,692 at 320 × 568 |
| PF2: the record sets the frame, 2D and 3D, at rest, live, feed down, every seat | pass |
| PF3: the band scrolls on its own; the page doesn't; no new Tab stop | pass |
| PF4: W8 and F2 unedited; links' foot 649.9 at 390 × 664, 558.5 at 320 × 568 | pass |
| PF5: a face for an out-of-frame seat opens wholly in the window and leaves the band on its seat | pass |
| E1 in dark: every phone number's ink against its fill at 4.5:1 (new, after Iris's review) | pass |

**Budgets:** the chunk is 190,781 B by G7's method, 325 B under Lb's 191,106 (share +1,024). B2.10's
script over a 404 is unchanged (2,039 B). The early site's `/` is 218 B smaller by E23's gzip.
At most 5 draws a frame. CLS 0.

**Iris:** `Verdict: ship`, 8.5 on 8459c7a, after `changes` on a444a89 for dark-on-dark numbers.
axe clean at 390, 320 and 1440 in light and dark; 1440 matches main to 0 px.

## Kept checks rewritten or retired (for Lens)

Each commit carries its reason; the contract mutant's reds are in `.crew/sprint/126/mutant.md`.
- **B1.4** (eadb9d3): "uncropped" at 320 and 390 retires, since the band crops the 1.5× hull by
  design; W9 now holds every plank wholly inside at one of the band's two ends. "Letters stations 0,
  5 and 10 below 768" becomes "letters none", since Iris's direction drops the figures' row. No
  expect removed.
- **B3.1, W4, W5, B3.8** (f5f7de3): below 768 the canvas is held to the band's reach and its buffer
  to the content width × the band's height at the 1.5 cap. `recordMotion` leaves out scroll-driven
  animations, which the pan starts.
- **B3.2** (7c325f9, 0e3d0a1): the phone's loft law is the width's (Pixel's 939ea7b), read end to end;
  the settled pose (yaw −32) is read on the stitched whole hull.
- **F1, B3.16, E22** (513d42c): the far end of the hull may meet the window's edge where the band
  does; B3.16's scale rule takes the 1.5×; E22 names its planks among those wholly in frame.
- **W9, E1, W10's lettering** (cf9f7c2): W9's "whole" moves from the frame to the hull's two ends;
  E1 checks Iris's phone rule as properties at all 22 seats; the led-out tier's clauses retire with
  the tier.
- **F1** (2ed659e): the Full read waits for the week's replay to end, as every other Full read does.
- **Fix round 2** (after Lens's ship, CI red on the close-out's bow frame): **B3.5, B3.8** (e9b182b)
  read the slide from the canvas's own translate under one phone canvas rule; **B3.2** (a8ef03d)
  reads the camera at the stitched frame's origin; **B4.21** (9688f98) reads both sites at one pan,
  leaving which end each frames to PF2; **E22** (3db8e6b) taps face words over a mapped plank, or
  records the clause as not exercised.
- **Fix round 3:** Lens's Important (the pan's animation inverted the frame without scroll
  timelines) is fixed in 83755ba; **B3.2** reads its side columns again (f469a2d);
  `hull-replay.spec.ts` is renamed `replayed-hull.spec.ts` (f4a7cbf, no line changed) to move G3 and
  G4 off the capped shard 2.
- **Fix round 4:** with a face open the scroller is hidden, so it is no Tab stop (9446359);
  **PF3** walks the Tab order with a face open (af171af, red on 9455e0c, green after).
- PF2's live block has a `test.skip(` only under `PLAYWRIGHT_BASE_URL` (deployed runs), as 30 specs
  do; CI never sets it, so nothing is weakened.

## Decisions

`.crew/sprint/126/decisions.md`: Lb2 split (1); the chunk's share and the floor as a check (2); the
scroller wraps the door and the drawing follows it by a CSS scroll timeline, with no scroll where
timelines are missing, and short windows uncropped (3); the lettering rule frozen after five amendments (4); the fix rounds (5 to 8).

## Not verified

Real phones, Safari and Firefox (the pan rides scroll timelines; without them the band holds the
served frame), a real GPU, the cold one-second read of a bow frame, and the 3D leaders' crossing
angles (6.0 and 6.1 sit under 15°, an Lb3 follow-up).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvbWhuhhWXFn5pZXARk
