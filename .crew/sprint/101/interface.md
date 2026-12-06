# Sprint 101 (Ea): the 2D drawing's interface with the 3D chunk (Forge, for Pixel)

What changes in the markup and the stylesheet that `lib/model/` reads on `/`. Pixel's asks came
through Atlas; this file is the record.

## Unchanged

- `WIDE` and `NARROW` (`lib/hull-layouts.ts`): box, `ox`, `oy`, `s` and `hbY` as on main. The strip
  is still the whole `.plan-wide` box, cropped by its margins and `[data-plan]`'s clip, so the
  chunk's registration on `.plan-wide` / `.plan-narrow` holds. Only the CSS scale `--s` changes.
- A plank's number is a `span.plan-plank` as a direct child of `.plan-wide` / `.plan-narrow`, with
  its anchor as `style.left` / `style.top` in % of the layout's box, and an alignment class. The
  pencil's span keeps `.plan-pencil`, its "100", and its copper tip in live.
- `path[data-plank][data-sprint]` for every plank, `[data-pencil]` and `[data-live]` on the pencil's.

## Changed

- **The scale from 1024:** `--strip-s: min((100cqh - 64.5px) / 196, (100cqw - 256px) / 891)`, the
  contract's `min((H - 66.5) / 196, (right - 53 - 269) / 891)` in the band's container units. The
  strip hangs from the band's top (station tops 30 px under its rule) and stands on its right
  (the DWL lettering's end 28 px in from the text edge).
- **Every seat is lettered in both drawings**, one span per seat that `seatPlanks` (or the pencil)
  names. A seat the records can't name has none.
- **`.plan-narrow` carries spans now.** Below 768 the 2D shows only the newest merged plank's and
  the pencil's. Every other narrow span carries `plan-quiet`, which hides it.
- **Led-out numbers go below the hull** (Iris's rule): `plan-below`. The anchor is the leader's
  lower end, and the span hangs centred 1 px under it.
  - The number hangs at least 8 px past the outline, between the hull and the base line, with 3 px
    over the line, where the hull leaves room for it (5.0, 3.0). Otherwise it hangs under the
    station figures' line, 4 px clear of the figures, and carries `plan-deep` (6.0 and 6.1). The
    phone's strip grows at its foot to hold a shown `plan-deep` number. It never sits on the rule.
  - On the phone (Iris's E9 read) every number led out below is `plan-deep` at every width: its
    inline anchor is its place, the top of its box 9.14 units under the figures' line, and it
    hangs 0 px from it (`translate: -50% 0`), so the leader ends 1 px over its digits. Its x keeps
    the leader 4.5 px and its box 4 px off the station lines and figures, read at 320 px wide.
  - On the phone a plank that meets the underside nowhere clear of the station lines (Iris's ruling
    on Lens's review) letters its number in that same tier from a dot on its own face:
    `<circle class="ln-dot" data-dot="k.j" cx cy r>` (r 1.52 units, 2.5 px across at 320, filled
    `--foreground`), and its leader `path.ln-leader[data-lead="k.j"]` is `M dot L top`, from the
    dot's centre to the number's box top centre, leaning 45 to 75 degrees. The span is
    `plan-plank plan-below plan-deep plan-dot`; no phone span is `plan-end`. The strip keeps the
    tier's room at every phone width, so the band's height never turns on the newest seat.
  - Each leader is its own `<path class="ln-leader" data-lead="k.j" d="M x y1 V y2">`. It starts
    at the number's end (the span's anchor x) and ends inside the plank, as readPlan reads it.
  - A plank led out at every scale has `plan-below` and its below place inline. None is today:
    5.0 stands in from s 1.9.
  - A plank that leads out only below a scale is a "switching" span. Its inside place is inline
    (`plan-middle`), its threshold class is `plan-out-<tier>`, and `--dx` / `--dy` (in the
    strip's `cqw`) are the offsets to its below place. A container query on `.plan-wide`'s width
    shows its leader and moves it there with the individual `translate` property, never
    left/top/margin and never `transform` (the riders' rule owns transform). That move holds only
    while `[data-model]` isn't lofting, settled or still, so the first lofting frame shifts no
    layout (CLS 0) and the span rides from its inline place.
- **The keel's lettering**, "Keel: his rules", is `[data-keel]` inside `[data-ship-key]` (outside
  `[data-plan]`). Its top-left is the 2D hull's keel at 0.53 of the length (0.1 units over the
  lowest point), where its L leader starts. The leader runs down past the base line to the words,
  5 px under it. In Full the chunk sets `--keel-x` / `--keel-y` on it, and
  `.sheet > [data-model][data-state] ~ [data-ship-key] [data-keel]` translates it by them.
  `[data-ship-key]` paints over the model's layer, every word on a film fill, so the 3D's shadow
  never greys the keel's words.
- **The stylesheet rides every number** on `/` from the first lofting frame (Pixel's ask 1), except
  `.plan-quiet`. The 2D's leaders stay hidden in Full (ask 2). A `.plan-pencil.plan-below` that
  rides in takes the film chip (ask 3), and no number fades under reduced motion (ask 4).
