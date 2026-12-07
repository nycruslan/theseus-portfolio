# Sprint 103: the interface between Ec's build and its checks (Pixel)

The contract's hooks hold as written: `data-moment`, `data-moment-out` and `data-moment-in` on
`[data-model]`. This note adds what the build puts on the page beside them, so the checks can read
it, and what the hooks do where the chunk never loads.

## Where the chunk never loads

Off and WebGL refused never import the 3D chunk, and `components/model.tsx` can't grow (B2.10's
0 B). So there, `[data-model]` carries none of the three hooks: read absent as `done` (Atlas's
call). Pressing Off after a Full or Calm visit tears the model down and removes all three.

## The hooks, by when they're set

- **At mount** (the chunk's `start`, before frame 1):
  - `data-moment-out`: the replaced plank's sprint, or `original`.
  - `data-moment-in`: the newest merged sprint.
  - `data-moment`: `waiting` on a visit that may loft, `done` on a settled open (Calm, reduced
    motion's Calm, a bfcache restore).
  - With no merged sprint, no out or in, and `data-moment="done"`.
- **Frame 1:** a visit that doesn't loft (the once-a-visit flag, not on screen, hidden) rests at
  once, and `data-moment` turns `done` in the same task as its settled frame.
- **In the loft:** `playing` from the first frame whose u reaches `MOMENT_U` (0.5028, ease 0.92).
  `done` on the loft's settled frame, at u = 1. The moment plays the loft's last 1,193 ms on the
  loft's own clock, so it ends with the loft's settled frame, never after it.
- **Cut short:** an input (B3.3's), a resize, a crossing of 768, a hidden tab, a lost context, the
  quality ladder giving up (`still`) or Calm pressed. Each one rests the loft, and the moment is
  `done` with the rest frame. It never plays again on that page; only a press of Full, which
  replays the loft, plays it again.

## What the server adds (components/lines-plan.tsx, components/sheet.tsx)

- **The moment's source:** on `/`'s `[data-plan]` wrapper (not inside it, so the drawings are the
  markup E1's guard renders from the records):
  - `data-out`: the sprint the newest merged plank replaced on its seat
    (`seatHolders(merged).get(seat)`'s previous entry), or `original`;
  - `data-out-wash`: that sprint's wash, by `washOf`, when it is a sprint.

  The chunk reads both at mount, and the hooks above copy them. It finds the newest seat itself:
  the plank with the highest `data-sprint` that isn't in pencil (the contract's "highest merged
  sprint").
- **Off's press:** each merged plank's path in both of `/`'s drawings (`.plan-wide` and
  `.plan-narrow`) is wrapped in `<a href="/log/<data-sprint>" tabindex="-1">`. The pencil's plank
  and the originals are not wrapped. The links sit inside the aria-hidden `[data-plan]`, so they
  add no Tab stop and nothing to the accessibility tree.
  - app/globals.css gives them `pointer-events: auto` and the hand cursor only while
    `[data-model]` has no `data-state` (Off, no WebGL, before the chunk lands), and always in
    forced colours.
  - /read, the Log and /crew draw no links.
- **No `$undefined` props:** a plank path's unset props (`data-current`, `data-pencil`,
  `data-live`, `fill`, `stroke-dasharray`, and `data-sprint` on an original) are no longer sent as
  `$undefined` in the flight data. The HTML is unchanged.

## What the chunk adds on `/`

- **`.model-number` inside `[data-model]`:** a span whose text is the replaced sprint (none for an
  original).
  - It is shown while the seat rewinds and the moment draws the leaving plank, and has the
    `hidden` attribute otherwise.
  - It takes `data-wash` (the replaced sprint's wash) and, once its plank has turned to pencil,
    `data-pencil`.
- **N's own span:** the drawing's `.plan-plank` span for the newest seat gets an inline `opacity`
  while the moment hides it. That runs from the rewind (the loft's first 240 ms) to its inking at
  the moment's end. The inline opacity is removed at rest, and the span's leader is left out of
  `.model-leaders` while it is under 0.5.
- **The seat in the 3D:** from the first lofting frame the newest seat cross-fades over 240 ms to
  the replaced plank in its own wash (or the original's face). In the moment:
  - the seat shows the hull's inside in shade (unlit) until the new plank is home;
  - its two planks are one extra draw (5 a frame, 7 while live).
- **The press in Full and Calm** (`/`'s window listens; the layer stays out of hit testing):
  - At rest, a primary or middle press on a lettered merged plank opens `/log/<n>` with
    `location.assign`. A plank picks as the canvas draws it, and a led-out number picks by its
    box or 4 px round its leader. A release within 10 px is a press; a middle press, or Cmd, Ctrl
    or Shift held, opens a new tab.
  - Further travel, a `pointercancel` (a touch scroll) or a press during the loft opens nothing.
  - `data-pick` on `[data-model]` holds the seat under a mouse at rest, as on the Log, while the
    canvas takes the pointer there for the hand cursor. Touch never sets it.
