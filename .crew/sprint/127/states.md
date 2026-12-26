# Sprint 127: the chunk's open states the walk and the phone's fade touch (Pixel)

STATE.md's "Table a stateful chunk's states" lesson, written before the third patch. Everything here
is below 768, on `/`'s narrow sheet. From 768 up `endOf` returns nothing, so neither the walk nor
the cut runs there, and the rider's layers are added only on the narrow sheet.

## The rules the table follows (`lib/model/mount.ts`)

- **In view:** the seat's 2D plank (`.plan-narrow path[data-plank]`, as painted at the band's
  present scroll) lies 8 px or more inside each edge of `[data-pan]`'s box. `endOf` returns nothing
  in these cases:
  - the plank is in view;
  - the band has no range (`display: contents` in a short window);
  - scroll timelines are missing;
  - the sheet is the wide one;
  - the face has no seat.
- **Walk:** only from `walkClick`, from the closed page, in Full. It needs a stage, no still
  (lost context or forced colours), no busy (loft or replay), and an `endOf`. It runs
  200 + 200 d / R ms on smoothstep from the press, at least 1 px from its first frame. It lands on
  the frame its whole-pixel scroll reads the end, sets the address in that frame by `show`, and the
  face then opens by its usual path.
- **Cut:** sets `scrollLeft` to the end once, only on a frame where the face is opaque:
  - at once where the face shows at once (a step, Back/Forward, a landing, busy, no stage);
  - on the fade's last frame (`glide`) where it fades in (a Calm press, or a Full press with D in
    view, whose cut does nothing).
- **The rider:** below 768 the strip, the since line and the door (`.title-block
  [data-plank-strip]`, `[data-since]`, `.face-door`) are layers on the fade's clock, `1 → 0 by 0.4`.
  The face is `0 → 0 at 0.6 → 1`. A close runs the same clock down. The door is `display: none`
  under an open face, so its layer shows only on a close, where its "Open" comes back with its strip
  line (Iris's optional polish on 6f0d63b).

## The table

| Entry | Full | Calm (reduced motion by default) |
|---|---|---|
| The door's press (a tap, a click, or Enter on the focused door), at rest, D not in view | **walks** to frameEnd(D)'s end; `#D` on the landing frame; then the fade with the rider; the cut at its end changes nothing | no walk; the fade with the rider; **cut on its last frame**, when the face is opaque |
| The same press, D in view | no walk; fade with rider; no cut | the same |
| The same press during the loft or the week's replay (`busy`), or before the stage is built | no walk; the face at once by `:target` (no layers, so no hole); cut at once | the same |
| The same press, no scroll timelines | no walk, no cut; fade with rider | the same |
| The same press, lost context or forced colours (`still`) | no walk; the face at once; cut at once | the same |
| A step (‹ N, N ›) or ← → from an open face | the new face at once (u 1); cut in that task if its seat isn't in view | the same |
| Back or Forward onto a face | at once; cut in that task | the same |
| A landing on `/#N`, or a mount under an open face (a mode's change) | cut at mount (`cut(opened())`) | the same |
| A crossing to the narrow sheet with a face open | cut (`cross`) | the same |
| Put it back, Escape, Back | the fade runs down with the rider reversed; no cut | the same |
| Pressed again on its way home (the same face) | the clock turns up where it stands; cut at its end, a no-op (the band is on that end) | the same |
| A press on the door within a close's 200 ms (D's own face or another's) | walks if D isn't in view; the close finishes on its own clock under the walk's first 200 ms (its face going, its strip coming, `glide` drawing each frame), and a close still running at the landing turns up (D's) or is cancelled (another's) | the fade |
| **During a walk:** a pointerdown anywhere (a finger on the band, a mouse) | stops where it stands; no face, no address. A tap's own click then walks again from there, or opens at once if D is now in view: one face | — |
| During a walk: a wheel | stops; nothing opens | — |
| During a walk: a key but Enter (Escape included) | stops; nothing opens. Enter's own click walks again | — |
| During a walk: a change of width (`resize` with a new `innerWidth`) | stops; opens the face at once by `show`, so it fades, and cuts on its last frame as any open does | — |
| During a walk: a height-only resize (the address bar) | ignored | — |
| During a walk: a crossing to 768 or more | a width change: opens at once; from 768 nothing cuts | — |
| During a walk: Full → Off | teardown (`unwalk` in `stop`); nothing opens. The press that pressed Off has already stopped it | — |
| During a walk: Full → Calm (`settle`, no remount) | lands and opens, now with Calm's fade | — |
| During a walk: the tab is hidden | rAF pauses; on return the next frame is past its time and lands | — |
| Off, WebGL refused, scripts off | no chunk: the door is a plain link, a CSS cut; the band stays where it was | the same |
| 768 to 1023, and from 1024 | no walk, no cut, no rider (unchanged) | the same |

## Found while tabling it

- **`glide` read a frame with no elapsed time as home (F1).** It ended a motion on `u` 0 as well as
  1. A press handled inside the frame it draws (rAF-aligned input) gets a first frame stamped before
  the press's `performance.now()`. That frame left `u` at 0, so the motion ended as if it had gone
  home: no fade, no layers, the face at once by `:target`.
  - Before this sprint that silently dropped a fade or an unloft.
  - With the cut deferred to the fade's end, it also dropped the cut. Calm's door press at 390 in
    real time left the band at the stern under the face, 3 of 3 runs, so Put it back would show
    the plank cut off.
  - The fix: a motion ends only at the end it runs to (`o.dir > 0 ? o.u < 1 : o.u > 0`).
- **A short window's scroller has no range (F2).** `[data-pan]` is `display: contents` there, so
  `scrollWidth - clientWidth` is 0 and its box is empty. `endOf` now returns nothing for a range
  under 1 px, rather than walking 0 px over NaN ms.
