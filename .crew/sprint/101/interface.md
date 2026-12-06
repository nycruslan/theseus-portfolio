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
  lower end, and the span hangs centred under it.
  - Each leader is its own `<path class="ln-leader" data-lead="k.j" d="M x y1 V y2">`. It starts
    at the number's end (the span's anchor x) and ends inside the plank, as readPlan reads it.
  - A plank led out at every scale (5.0) has `plan-below` and its below place inline.
  - A plank that leads out only below a scale is a "switching" span. Its inside place is inline
    (`plan-middle`), its below place is `--out-left` / `--out-top`, and its threshold class is
    `plan-out-<tier>`. A container query on `.plan-wide`'s width moves it below and shows its
    leader while `[data-model]` is not lofting, settled or still. So from the first lofting frame
    its box is back at the inline place, which the chunk's `--ghost-x` / `--ghost-y` are relative
    to.
- **The keel's lettering**, "Keel: his rules", is `[data-keel]` inside `[data-ship-key]` (outside
  `[data-plan]`). Its top-left is the 2D hull's lowest point, 0.52 of the length along the keel,
  where its L leader starts. In Full the chunk sets `--keel-x` / `--keel-y` on it, and
  `.sheet > [data-model][data-state] ~ [data-ship-key] [data-keel]` translates it by them.
- **The stylesheet rides every number** on `/` from the first lofting frame (Pixel's ask 1), except
  `.plan-quiet`. The 2D's leaders stay hidden in Full (ask 2). A `.plan-pencil.plan-below` that
  rides in takes the film chip (ask 3), and no number fades under reduced motion (ask 4).
