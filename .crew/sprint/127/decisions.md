# Sprint 127: decisions

## 1. Lb3 is the walk, the phone's fade and every face; the marks stay (Atlas)

- **The walk is the door's press** (Iris, `direction.md`, "Needs decision"): on a phone an open
  face covers the band, so a pan under it is unseen. The roadmap's "a step pans before a plank
  opens" is built as "a press pans the band to its plank before the face opens"; steps cut under
  the face. The goal in `pr.md` says so.
- **Every face aboard:** Forge measured +3,156 B by E23's gzip on the default server (35,292 to
  38,448, two builds each), inside the rider's 3,584 B. Built, so the promise needn't name the
  newest 12. The early site grows 2,221 B and E23 is re-recorded with that reason.
- **The marks at 1280 × 800 stay as placed** (Iris, call 2): with only Forge's planks trying, none
  fits a line there, so no placement rule would name him without breaking Lb's fit. He is named in
  that window by the face and the foot line.
- **Ride-alongs taken:** the composited follow (Pixel's sprint 126 follow-up, done in CSS by
  Forge, first) and the phone's fade (Iris's rider, Pixel), because the walk lands on both.
- **Left as follow-ups:** the 3D leaders for 6.0 and 6.1, short narrow windows' lettering, and
  reads on Safari, Firefox and a real phone.

## 2. Who builds what (Atlas)

- Forge: `app/globals.css` (the composited follow) and `lib/open-faces.ts` with its comments.
- Pixel: `lib/model/mount.ts` (the walk, the fade on phones), and any new module under
  `lib/model/`.
- Probe: `e2e/`. Forge's CSS lands first; Pixel builds on it.
- The chunk's share is +1,536 B, leaving 2,055 B for Lc and Ld (Iris expects about 600 here).

## 3. A seat already in view moves nothing; PF5 follows Iris's rule 7 (Atlas)

Probe found 125 on 2.1, a seat both ends hold: PF5 picks its face by `frameEnd` alone and wants
the band cut to the stern, while Iris's rule 7 moves the band only when the new seat isn't wholly
in view (8 px inside each edge). Rule 7 wins. A cut under the face that changes nothing a visitor
needs is motion for nothing, and Put it back would land on a frame the visitor didn't leave. PF5
now asserts, for a seat already in view, that the plank lies wholly in view and the band didn't
move; out-of-view seats keep the cut to `frameEnd`.

## 4. The follow stays main's `--pan-x`; the composited follow is dropped (Atlas)

Forge built the per-child composited `translate` and its geometry matched main to 0.00015 px, but
Chromium rasters a layer over about 300k device px² with a running transform animation below the
device scale: at rest the band's svg lines went soft and step-edged (23,314 device px differ at
390 @2, 21,708 at 320 @2; no `will-change`, clip or containment helped). Iris's direction made the
follow conditional on reading as main draws, so it doesn't ship. The walk runs on main's follow,
where one main-thread value keeps the 2D and the canvas registered on every frame. Compositing only
the numbers and canvas would let the svg trail a swipe by a frame, so it isn't taken either.
