# Sprint 126: the chunk's states the phone's crop touches (Pixel)

STATE.md's "Table a stateful chunk's states" lesson, before the first patch. Below 768 only; from
768 nothing here runs (`cut` returns off the narrow sheet, and `reach` is the narrow sheet's).

The band's frame is CSS's (`data-frame` on `main > [data-plan]`, `[data-pan]`'s served scroll,
interface.md). The model registers end to end on the 1.5× drawing (yaw −32, pitch 16, length held,
centred in `[data-plan]`), so neither end needs the chunk: the chunk's one scroll is a face's cut.

| State | Entry | The band (`[data-pan]`) | The canvas |
|---|---|---|---|
| Rest, newest merged | first visit (loft, then the week's replay), returning, Calm, a Back from the Log | not scrolled: the served frame | over the band's reach, C × the band's height, on the drawing's layout box; slides with `--pan` |
| Live, the pencil's seat | the same, `data-frame` from the pencil's seat | not scrolled; a poll or a merge-while-you-look rewrites no hook and scrolls nothing | the same |
| Feed down, the newest record's seat | the same | not scrolled | the same |
| A swipe, or → ← on the door | native scroll | the visitor's | nothing draws: the slide is CSS's |
| A face opens (door, step, ← → walk) | `show` → popstate → `faceMoved` | cut to `frameEnd(seat)`'s end in that task, under the face | hidden under the face's film |
| A Back or Forward onto a face | popstate → `faceMoved` | cut | hidden |
| A landing on `/#N` | mount with `:target` set | cut at mount | hidden |
| A face closes (Put it back, Escape, Back) | popstate with no face | left where the face put it: that seat's end | the plank in frame |
| A face with no seat on the hull | | not cut | |
| Off | chunk not mounted | the served frame, or where a face's cut or a swipe left it | the 2D only |
| Off → Full or Calm under an open face | mount | cut at mount | hidden |
| Full → Off | teardown | left as it is | gone |
| A width change below 768 | ResizeObserver → `refit` | not scrolled (the browser clamps it) | re-measured over the new reach |
| A crossing to the narrow sheet | `cross` | cut if a face is open | re-registered on the narrow drawing |
| A crossing to the wide sheet | `cross` | `[data-pan]` is `display: contents`; nothing | the wide drawing's band rule |
| A short phone window (the ship after the links) | `[data-pan]` is `display: contents` | none to scroll: the served frame by its translate | the same reach, on the served slide |
| A lost context, restored | `restore` | not scrolled | re-fit |
