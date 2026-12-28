# Sprint 129: decisions

## 1. The work is Ld, the move in, as M (Atlas)

The pre-flight said start (sprint 129, after #216 merged), with nothing open and no owner goal. The
milestone "Full size" has Ld next. It stays M: the visual language is Iris's canvas (sprint 123,
`direction-iris.md` item 11), and what's open is a call inside it, which Iris settles in this
folder's `direction.md` before the build.

## 2. What the move in means now is Iris's call, first (Atlas)

The milestone wrote the move in when frame 1 was the thumbnail: "the first frame is still the whole
lines plan … the loft carries the camera in to full size". La (124) drew the 2D sheet itself at
full size from 768, and Lb2 (126) drew the phone's 2D at 1.5x at the record's seat, so frame 1 is
already the full-size frame. Iris reads the running loft and recommends what the move in is now,
including cutting it under its own stop rule if it has nothing left to do but fly.

## 3. The first-press measurement comes first (Atlas)

Hd's gap 3 (`.crew/sprint/122/demo.md`): the unloft played on 3 of 16 first presses on software GL.
Pixel reads it cold on main before anything is built on the loft, and fixes the cause if it is in
the code. Sprint 127's fix to `glide`'s first-frame clock may already cover it.

## 4. The chunk's share (Atlas)

The milestone had 1,578 B left after sprint 127; Lc built +627 B of its +800 B share, so Ld has at
most +950 B gzip by G7's method.

## 5. The move in is cut under its own stop rule; Ld builds how the settled frame arrives (Atlas, on Iris)

Iris's read (`direction.md`, option c): frame 1 is already the full-size frame and the loft holds
its painted length at every frame (1217, 758 and 514 px at 1440, 1024 and 390), so the only move
left to add is a push in and back, which is the fly-through the stop rule names, or a pan the
visitor didn't ask for. Rest already opens on the full-size frame. Ld builds instead:
- **Call 2:** every settled frame that arrives without the loft (Calm at open, a visit's later
  loads, a Calm press or a skip mid-loft or mid-replay) fades in over 240 ms, as reduced motion's
  already does. The fade from a frame in motion is cut first if the chunk's +950 B won't hold it.
- **Call 3:** the loft's ease starts on its first moving frame, not at frame 1's timestamp, so a
  slow frame 1 no longer starts the move 40 to 84% through (SwiftShader). It belongs in Ld: it is
  the loft's own clock, and the replay still starts 2400 ms after frame 1.
- **Call 4:** the replay doesn't track on phones; the band never moves by itself.

## 6. The roadmap's bullet is rewritten at the close (Atlas, for Quill)

"The move in" becomes: the loft lifts the full-size lines plan into the card hull, once a visit and
skippable; where it doesn't play, the settled frame fades in. The move in is noted as absorbed by La
and Lb2. Product-wise this is no loss to a visitor: what the milestone promised them (the ship at
full size, at the seat the crew last worked) is on the page at rest.

## 7. The mid-fade dip stays; reduced motion's arrival is fixed with it (Atlas, on Iris's early look)

On Pixel's 5b2da34 the 2D planks fade with the canvas, so canvas + fill × opacity dips to 0.80 at
120 ms: 1.9 levels in the overlap box, which Iris can't see, against a second outline for 240 ms if
held at 1. Check 6 is amended to "at least 0.75 at every frame, 1 at both ends" (48ee684). Reduced
motion on main drops the planks to 0.2 on its first frame with the canvas at 0, a 10-level flash
for the visitors who asked for less motion: its plank and outline opacity get the same 240 ms
transition, CSS only, riding along.

## 8. Probe's own new checks hold on load; no kept check loosened (Atlas)

On the head, MI6 and MI9 failed once each because a correct CSS fade started 33 to 50 ms after the
first frame with the new state (the 2D stood whole meanwhile), and MI10 once because all three 1440
loads rested at frame 1 under Pixel's slow-frame rule. Probe moved the start rule to within 100 ms
and lets MI10 take up to three more loads; the fade's line, its floor and the 2.5% bound are
unchanged. These are this sprint's own checks, not kept ones. G5 and G6 (kept) now wait out the
arrival's transition before their shots, with no bound changed (bd2a6c8). Lens sees both.

## 9. A loft that gives up for `still` still jumps (Atlas)

On SwiftShader at 1440 the loft gives up for the still frame about 1.1 to 1.7 s in, as on main.
Iris's calls don't name it, and fading it would set off W6. It stays as main has it; a follow-up.

## 10. Fix round 1 (Atlas, on Lens's changes on 318b4d9 and CI)

- Lens's important: an input mid-loft on a visit with a replay waiting lets the replay's draws
  overwrite the cross-fade's `--hull-fade`, so the lines jump to 0.2. Pixel fixes; Probe adds the
  first-visit MI8 case.
- Lens's nits: a resize or forced-colours change the frame after a Calm press mid-replay leaves the
  kept frame stuck (fixed in the round); a Calm press mid-replay blinks the numbers and leaders,
  which don't move. My call, for Iris to overturn: a settle from rest fades the canvas pair only.
- CI red: B3.3 (the loft didn't play at 1440 with sessionStorage throwing: `landed`, `still`), B3.7
  and I1. Each cause is found before anything changes.

## 11. A merge on a led-out pencil seat stays pencil until the deploy (Atlas, on Pixel's I1 read)

I1 went red because this sprint's own retro seats 999's pencil on seat 5.0, the stern wedge, where
the server letters a pencil (led out below the hull) differently from a merged plank (in its
middle). The live ink only strips the pencil class (`lib/model/pen-live.ts`), so a merge there
would show the number jump 808 px at the next deploy, on main from the next merge on. The chunk
can't letter the merged form (the solver, `lib/lines-plan.ts`, isn't in it). Of Pixel's two
options I took B: no live ink where the pencil's number is led out, as a merge in a new week
already waits for the deploy (I3's exception); about 30 B. A, the server serving the merged
lettering for the live ink, is markup past Ld's scope: a follow-up for Forge. B is a proxy:
a seat whose lettering differs without being led out isn't proven covered.

Pixel first gated every led-out number, the switching tiers (`plan-out-*`) included; on 3.0, 6.0
and 6.1 those letter about 1 px apart seated, against losing the merge moment on three more seats.
I narrowed it to `plan-below` and `plan-end` (e75b5cd). Today that gates seat 5.0 only. The 1 px
tiers, 0.0 and 0.2's 0.04 px, and any tally-driven difference go with option A to the follow-ups.

## 12. Fix round 1's result (Atlas)

Lens's important and both nits are fixed (Calm mid-replay fades the canvas pair only, decision 10);
B3.3's cause was Pixel's own slow-frame-1 rule, now gone (a slow frame 1 shortens the move, past
the loft's length it settles as on main); B3.7, G5 and G6 wait for the arrival through `arrived()`
in `e2e/model.ts`; I1 reads full strength on seat 3.3 and the led-out exception on 5.0. Chunk
192,377 B, +485 over main.

## 13. B1.8 and M4 admit the arrival fade, and only it (Atlas, on Pixel's shard 7)

B1.8 (a later load opens settled with nothing animating) and M4's Calm clause (nothing in the
drawing animates) pinned the jump that call 2 removes. Probe narrows each to admit the arrival
alone: opacity, fill, stroke and visibility on the model's canvas and leaders and the drawing's
planks, outline and marks, 240 ms linear from the first frame with a state, none running after
240 ms and a frame, nothing else ever. B1.8's later and scroll reads stay at 0, and W6 (a first
visit, no animation) is unchanged. Re-implementing the fade on rAF to keep both unedited costs
+100 to 150 B and re-records MI6 and MI7 for the same pixels. Named in the PR for Lens.

## 14. Fix round 2 (Atlas, on Lens's changes on 804f15c)

A real-time mouse or touch Calm press mid-loft on a first visit: the pointerdown starts the
cross-fade, then the click's deferred settle took over its handle, so the hull lines fell to 0.2 for
a frame. Pixel gives the deferred settle its own handle; Probe adds MI8's mouse-down, mouse-up case,
which Playwright's clock otherwise folds into one frame. CI's shards 7 and 8 hit the 30-minute cap
on 804f15c (B1.8 and M4 red with retries in 7); Probe times both locally and trims only cost.

## 15. A key ends the loft whatever the fade's copy does (Atlas, on CI's B3.9)

On 06d4509 (Lens: ship on 872d21e) B3.9 at 4x CPU read the loft still `lofting` 30 s after a key.
Pixel couldn't reproduce it in about 160 visits, and the trace's host is refused by this session's
network, so the cause is likely, not proven: `input` now calls `keep()` (a draw and a 2D copy)
before setting `skip`, so a throw there would leave the loft running with no next tick. Call 3's
clock can't hold a loft (u reaches 1 by frame 1 + 2400 ms). `input` now sets `skip` first, as
`settle` already did, which gives back main's guarantee that any input ends the loft. Not covered:
a renderer stall, which only the trace would show.

## 16. The run stops without merging; the next run continues #217 (Atlas)

Lens says ship on 3e744a0 (and on aa8f670, notes only). CI is red on three kept checks that fail
only on this branch, on more than one head, and pass on main's recent runs:
- **J11** (`home-notes.spec.ts`, shard 2): a note's press at 1440 lands with "nothing over the lead
  (hit `<html>`)": on 064be9a and aa8f670; green on 804f15c and earlier heads, and on main.
- **G5** (`ship-moment.spec.ts`): its 300 s timeout, every read 0 px off, on 064be9a, 3e744a0 and
  aa8f670.
- **G6**'s late-frames visit: `settled`, then an unmarked replay end, on 064be9a and aa8f670.
Plus M2 once (no script, seat 5.0) on 3e744a0, which this branch's JS can't reach.

Pixel couldn't reproduce G5, G6 or B3.9 locally (about 160 visits under throttle), Probe saw J11 fail
2 of 3 locally on 064be9a and pass 3 of 3 on 804f15c, and the CI traces sit on a host this session's
network refuses. After three fix rounds I won't change code on a guess (AGENTS.md: the root cause
first). The next run continues this PR: first bisect J11 between 804f15c and 064be9a (only Pixel's
`settling` handle and Probe's check moves changed product or test behaviour there), and time G5 on
main against the branch. If the mid-motion cross-fade (call 2's second half) is the cause, it is
the piece the contract cuts first.

## 17. J11's cause is its own read, not the arrival; the fix is in the check (Atlas, run 2)

Merged main's twelve-shard CI (#218) into the branch (735c9cd): J11 failed again, in shard 3, so
shard load wasn't the cause, and Lens held the PR on it. Pixel found the cause: J11 waits for the
study's `load`, then `moveDone`, and Chromium can fire `load` before the move's `ready`, when no
`::view-transition` animation exists yet. `moveDone` then passes at once and the read lands about
300 ms into the 400 ms move, where `elementFromPoint` hits the overlay and returns `<html>`. It
fails on main too (6 of 104 locally, 4 workers); the branch's arrival fade adds compositor frames
under software compositing and makes it likelier (21 of 92). Probe added `landingOf` before
`moveDone` in J11, as J10 and J12 already do; no bound changed: 40 of 40, against 12 of 40 failed
unpatched on the same build. No product change: the fade runs on a page the visitor has left.
Probe kept B1.8 and M4's `getComputedTiming().easing` clause, because in this Chromium it is the
half that rejects `ease` (Lens's keyframe clause alone admitted a forced `ease` arrival, 51 of 51),
and added the keyframes' easing beside it. G5 and G6 passed on 735c9cd.
