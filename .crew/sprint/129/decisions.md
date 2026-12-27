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
