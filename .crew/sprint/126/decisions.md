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
