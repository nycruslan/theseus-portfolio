# Sprint 102 (Eb): the wash's interface between the 2D and the chunk (Atlas)

Forge owns the markup, the stylesheet and `lib/` outside `lib/model/`; Pixel owns `lib/model/`.
Neither edits the other's files. This is what each side may rely on.

## Forge provides (server HTML and CSS)

- `lib/ship-key.ts` exports `washOf(entries): Map<number, 0 | 1 | 2 | 3>`, sprint to wash, by the
  contract's rule (the existing `mondayOf`, the newest merge's Monday, capped at 3, undated → 0).
- Every seated `path[data-plank]` in both drawings (`.plan-wide`, `.plan-narrow`) carries
  `data-wash="0".."3"`. The pencil's and original planks carry none.
- `app/globals.css` defines `--wash-0` … `--wash-3` on `:root` for light and in the dark block,
  as opaque hex values (computed styles come back as `rgb()`, which the chunk reads). If the gate
  rules dark out, the dark block sets all four to `--card`.
- `.plank-seated[data-wash="n"] { fill: var(--wash-n) }`; forced colours drop it.
- The key: each `[data-week]` row's swatches are `span.swatch[data-wash="n"]`, `aria-hidden`, in
  Off coloured `var(--wash-n)`; in Full (`.sheet > [data-model][data-state] ~ [data-ship-key]`,
  the selector the keel already uses) coloured `var(--wash-lit-n, var(--wash-n))`. "None merged"
  rows get `span.swatch.swatch-none` (dashed, `--muted`).

## Pixel provides (the chunk)

- Reads each plank's `data-wash` with its seat (as it reads `data-sprint`) into a channel of the
  existing state lookup, and its albedo from the computed `--wash-n` tokens (`palette()` in
  `mount.ts`). No new draw.
- The card's lit share at rest tuned to the gate (about 0.25 of today's), light and dark.
- Once at rest, sets `--wash-lit-0` … `--wash-lit-3` on `[data-ship-key]` as the rendered colour of
  each wash (only those present), and removes them on teardown, context loss and Off.
- Dark: the hull's face back to production's luminance (E14), numbers kept at 4.5:1 by their own
  treatment.

## Gate values

Pixel writes the dark (and any light) wash values the gate settles into `decisions.md`; Forge takes
them into the tokens. Until then Forge uses the light values in both schemes.
