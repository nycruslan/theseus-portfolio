# Sprint 126: decisions

## 1. Lb2 ships the phone's crop; the walk's pan and the faces rider go to Lb3 (Atlas)

Lb2 as listed is still three outcomes: the phone's hull at 1.5×, framed by the record and scrolled
sideways; the walk's animated pan before an unloft; and faces for every plank aboard. La took
1,050 minutes and Lb 611, each with two or three fix rounds, so one PR carrying all three would put
three risky reviews behind each other. This sprint ships what a phone visitor sees at rest:

- below 768, the hull drawn 1.5× in the server's 2D sheet and in the chunk, cropped by the band's
  edge at the end away from the record's seat (Iris's canvas, `.crew/sprint/123/direction-iris.md`
  9): the newest merged seat at rest, the pencil's seat live, the newest record's seat feed down;
- one frame rule for the 2D and the chunk, briefed word for word to the builders and Probe's oracle;
- the band scrolls sideways on its own (a swipe moves it, and without script it scrolls in CSS),
  while the page never does, with no new Tab stop on the planks;
- a face whose seat is outside the frame still opens, wholly in the window, with its seat brought
  into frame (a cut is enough here; the 400 ms pan is Lb3's).

Lb3 takes the walk's pan, faces for every plank aboard (or the promise names the newest 12), and
Iris's call on the marks' placement at 1280 × 800 (`.crew/sprint/125/cold-read.md`).

## 2. The chunk's share is +1,024 B; the 1.5× floor is a check, not a revert (Atlas, on Quill's asks)

- The chunk takes at most +1,024 B over Lb's 191,106 B, leaving 3,591 B of the milestone's 6,144
  for Lb3, Lc and Ld. Lc and Ld carry the light and the move in, which need more than a frame.
- Quill's bare 1.5× stand-in painted 1.345× in Full, because the turned model's stern sat at x 54.
  That is a framing fault Pixel fixes by framing the settled model to the crop, so PF1's floor
  (40,467 px² at 390 × 664) holds the build rather than reverting it. Only if Pixel can't reach it
  within the budget does the sprint stop and say so.
- The roadmap's crop fallback ("the whole hull at 1.5× its height") can't be drawn at 390 (513 px
  long). If Probe's cold reader doesn't read the crop as a ship, the sprint stops for a decision
  rather than building it, as the contract says.

## 3. The scroller wraps the door, and the drawing follows it by a scroll timeline (Forge, accepted by Atlas)

A scroller round `[data-plan]` would carry the door ahead of the name and the notes in Tab and
reading order, and 130 kept reads select `[data-plan]` and `[data-model]` as main's children. So
`div[data-pan]` wraps the phone's door in the title block's sky, and the 2D and the canvas follow
its scroll by a CSS scroll timeline (`timeline-scope` on main), with no script. Where timelines
are missing, `[data-pan]` doesn't scroll at all (041d2a9), so the band holds the served frame and a
swipe never moves an unseen layer. Short phone windows (landscape under 768) have no scroller, so
there the crop is off (`--crop: 0`, 97382fd): they keep the 1.25× uncropped drawing, as on main
(Lens's nit on 6c9ba24).

## 4. The lettering rule froze after its fifth amendment (Atlas)

Iris's phone numbering (`direction.md` 3) changed five times as Forge's 2D and Pixel's 3D measured
seats the preview never shows (2.1 at rest, 1.2 live). Atlas froze it at the 6.1 ruling; later
faults went to fix rounds only where a check was red (5.1's butt, the 3D dots), and the 3D
leaders' shallow crossings for 6.0 and 6.1 are Lb3's. E1 checks the rule's properties at every seat
rather than pinning pocket coordinates, so further tuning doesn't churn the check.

## 5. The fix round (Atlas)

- Iris's `changes` on a444a89: dark-on-dark numbers. Forge's 041d2a9 fills an on-plank number with
  its plank's colour in every mode; Probe's "E1 in dark" reads ink against fill at 4.5:1. Iris then
  said ship (8.5) on 8459c7a.
- Probe's reds on the integrated head: E1 in Off (5.1's leader 0.1 px from a butt; Forge moved 5.1
  into 6.0's pocket, 8459c7a, Iris accepted), E1 in Full (Pixel's 0faaa1e and bc1b345 put each 3D dot
  on its painted plank and slide the 0.20 pocket aft where the 3D underside needs it), B3.2 (the read
  was wrong: Probe's 0e3d0a1 stitches the cropped frame) and F1 (read during the replay: 2ed659e
  waits for rest).

## 6. Fix round 2, after Lens's ship on 6c9ba24 (Atlas)

CI went red on the close-out, which seats 126 on 1.2 and so frames the bow: every phone read had
only been run in a stern frame. Probe's e9b182b (B3.5, B3.8: the slide read from the canvas's own
translate, one phone canvas rule), a8ef03d (B3.2: the camera read at the stitched frame's origin)
and 9688f98 (B4.21: both sites read at one pan; which end each frames stays PF2's), and 3db8e6b for
Lens's E22 nit. Forge's 97382fd takes Lens's short-window nit. The `--pan-x` compositing nit goes to
Lb3, where the walk's pan builds on it (Pixel's note: animate `translate` per child).

## 7. Fix round 3, on Lens's changes for 2f20e00 (Atlas)

- Lens's Important: without `animation-timeline` the pan's 1 ms animation ran on the document
  timeline and held its far end, inverting the frame. Forge's 83755ba declares it only inside
  `@supports (animation-timeline: --pan)`; emulated in Chromium, both frames then hold the served end.
- Lens's nit on B3.2's edges: Probe's f469a2d reads the layer's side columns at each end again.
- Shards 2 and 3 hit the 30-minute cap with nothing failing: shard 3 lost 12.3 min installing
  Chromium's dependencies, and shard 2's specs ran 4 to 30% slower on that runner; none of this
  sprint's checks is in either. Probe's f4a7cbf renames `hull-replay.spec.ts` to
  `replayed-hull.spec.ts` (no line changed) so G3 and G4 move to shard 7.
- E22 failed once in a loaded 3-worker local run and passed 5 of 5 alone on the head and on main.

## 8. Fix round 4, the last on Lens's findings (Atlas)

Lens on 9455e0c: with a face open, the door goes and the scroller keeps its range, so Chromium made
the scroller a nameless Tab stop under the face. Forge's 9446359 hides `[data-pan]` (visibility)
while a face is the target, keeping its scroll for the chunk's cut. Probe's af171af adds the
face-open state to PF3's Tab walk: red on 9455e0c in all 8 cases, green on 9446359. Lens's nit on
short narrow windows (the lettering solved for the 1.5x hull) goes to Lb3.
