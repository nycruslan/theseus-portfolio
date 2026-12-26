# Sprint 128: decisions

## 1. The work is Lc, as M (Atlas)

The pre-flight said start, with nothing open and no owner goal. The milestone "Full size" has Lc
next. It is M, not L: the visual language was set on Iris's canvas in sprint 123 (decision 8 of
`direction-iris.md`); what's left is tuning at full size and in dark, which Iris does in this
folder's `direction.md` before the build.

## 2. Who builds what (Atlas)

- Iris: `direction.md`, today's read and the target values; an early look at Pixel's running build.
- Probe: `e2e/` only, checks first, red on main.
- Pixel: `lib/model/` (the light, the riders in `mount.ts`). No markup, no CSS, no `content/`.
- The chunk's share for Lc is +800 B gzip (the milestone has 1,578 B left after sprint 127).

## 3. A tap mid-walk still stops the walk (Atlas)

Pixel swallowed a second Enter mid-walk (2ad4b5d) but not a tap: swallowing a tap means stopping on
`pointercancel` instead of `pointerdown`, which reverses sprint 127's "a touch on the band stops it"
(WK1's held-touch clause). A touch that stops a moving band is the more honest behaviour, and the
~100 ms stall only follows a tap on the door mid-walk, rare on a 400 ms walk. Kept as built; the
rider counts as done in part.

## 4. Kept checks that move with the light (Atlas, from Pixel's run)

- B1.8's E11 takes plank medians 1 px in from the seams, where the lap and shade now sit; Iris's
  direction check 7 reads the washes off the seams. Probe re-records E11's read window, same
  margins, never looser.
- B4.23 and G7 pin the chunk at Lb3's size; they take Lc's share (+800 B, built +627 B).
