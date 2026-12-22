# Sprint 124 (La): the hooks the checks read

Forge proposes these, so Probe can write the failing checks before the build lands. Earlier hooks
stand unchanged: Ha's face (`.crew/sprint/118/interface.md`), Hb's open faces and doors (119, 120)
and Hc's unloft hooks on `[data-model]` (121). Anything not named here is the builder's to choose
and report.

## The band's form: `--band-form`

- **Values:** `wide`, `column` or `split`, a plain custom property (not registered), so read it
  trimmed: `getComputedStyle(el).getPropertyValue("--band-form").trim()`.
- **Where to read it:** `main [data-plan] > .plan-wide`, the strip's drawing, which `/` renders at
  every width and every state. The same value is set on every child of `main [data-plan]` and of
  `main [data-ship-key]` (the face, the caption, the keel's words), since each places its own words
  by it.
- **What sets it:** a container query on the band's own box, with the contract's thresholds,
  r = width / height:
  - `wide` when r < 17/5;
  - `column` when r ≥ 23/5;
  - `split` in between.
- **Which box:** from 1024, `[data-plan]` keeps its place and size (the band's grid area, as
  today), and its content box is its border box: it carries no padding or border of its own, so the
  query's aspect ratio is exactly the r a check reads from `[data-plan]`'s `getBoundingClientRect()`.
  The band's two ink rules are still drawn where they are today, 1 px inside the box's top and
  foot, by an element laid on the same box.
- **Below 1024 it is unset** (`""`): `[data-plan]` is no size container there, and the band holds the
  drawing alone, its words in the strip, as today. Paper from 1024 takes the form its page box gives
  (E8's emulated print reads the same rules).

## The words in each form

The elements are today's; only their places change by form (check 3). Each is one box Probe can read
with `getBoundingClientRect()` or a Range over its text:

- **The caption:** `[data-ship-key] .band-caption`, its title `.band-title` and its sentence (the
  `p` after it, holding `.band-since` when the records give a since).
- **The week key:** `[data-ship-key] .band-head` and `[data-ship-key] .band-weeks` (one `li` a
  week, plus `li[data-pencil]` while live).
- **"Keel: his rules":** `[data-keel]`, its words in its `span`.
- **The newest face:** `main [data-plan] > [data-plank-face]`, its two forms
  `[data-face-form="full"]` and `[data-face-form="flat"]` as Ha made them.
- **Reading order and the accessibility tree:** unchanged; nothing moves in the DOM, so B2.3's Tab
  order is the same.

## The closed face drops its strake

- The closed face (`main [data-plan] > [data-plank-face]`) shows no strake, in either form or state
  (Iris's call 6). S3's strake clause retires, as the contract says.
- **Changed in the build (Forge):** `[data-face-strake]` stays in the closed face's DOM, inside
  `[data-face-form="full"]`, with `visibility: hidden` at every state, and is placed at the band's
  landing box: the chunk reads the landing from it, as it read the shown strake
  (`lib/model/mount.ts`, Hc's unloft). A check that the strake is gone reads it hidden
  (`checkVisibility({ visibilityProperty: true })` false, or computed `visibility: hidden`), not
  absent.
- The open faces (`[data-open-face]`) keep what Hb and Hc gave them.

## The 2D drawing from 768

- **The station figures and the DWL label leave the band from 768:** every `.plan-figure` span in
  `main [data-plan] > .plan-wide` is `display: none` from 768. The grid lines stay.
- **The plank numbers** keep their spans, classes and 13 px size (`.plan-plank`, the boxed one with
  `data-boxed`), placed by the drawing's own scale as today.

## The rider: when the newest plank was laid

- **Where it reads:** the newest merged plank's face, `[data-face-merged]`, carries
  `" · Laid <d Mon>, <HH:MM> UTC"` in its `.face-laid` span, and the strip below 1024
  (`[data-plank-strip="rest"]`'s second `[data-strip-line]`) carries `", <d Mon>"` in a `.face-g`
  span, both as older planks' faces already read (Ha's word rule 2).
- **The instant:** the sprint's `merge.json` `mergedAt`; failing that, the feed's `last.mergedAt`
  when `last.sprint` is that sprint (the rule `lib/ship-key.ts` already uses for the wash, E10).
  With neither, the span is absent: no placeholder.
- **Down:** the feed isn't read, so `/` down equals the default server's (B4.20).
- **While live:** the pencil's face says who is at work, as today; the newest merged plank's words
  it keeps for the poll (`data-face-rest`'s `laid` and `day`) carry the same instant.

## The open face in each form

Iris's places (`.crew/sprint/124/direction.md`), the hooks Hb's and Hc's, unchanged:
- **The face** opens where the closed face stands (its box: `--face-l`, `--face-t`, `--face-r` on
  the band's children). Wide and column take the full form over a settled model; split keeps the
  flat form over both drawings.
- **The caption and the week key** hide where they stand (`.band-caption`, which holds them both,
  `visibility: hidden`).
- **The note** (`[data-open-face] > div:last-child`) stands on a fixed foot: wide in the key's
  corner (240 px wide, right edge on the band's content edge, foot 14 px over the band's foot),
  column in the column (foot 9 px over the foot), split in the caption's column (foot 62 px over
  the band's foot). Its links are one row in wide and column, two in split.
- **The strake lands** at the closed face's hidden strake (above): wide from the words' left plus
  the measure plus 32 px, 0.35 of the hull's length less 30 px long, its centre 0.122 of the
  settled hull's height under the band's top; column from the column's words' left, centred
  halfway down to the face; split in the foot's right corner, 238 px, centred 28 px over the
  band's foot.

- **The landed strake's number** (Iris on 2edfdb1): the open face's `::after`, its content the
  face's own number with empty alt text (`attr(data-open-face) / ""`), 13 px in ink at 600 on the
  film, led out 6 px past the landed strake's end and centred on the landing's line; shown only
  over a settled or still model. Each `[data-open-face]` carries its strake's share of the longest
  as `style="--w:…"`.
- **Column (Iris on 2edfdb1):** the face's goal takes two balanced lines at most, its other lines
  wrap and are never cut, and the flat form takes the full form's lines; neither form shows
  "signed by his AI crew" there (`.face-by` hidden, the open face's `::after` clause off).
- **Wide's note** is the key's box: from `.band-head`'s left to the band's content edge, its links
  in two rows.

## The loft from 768 (Forge's change to B3.2's law)

- **The settled model holds the drawing's length:** from 768 px the loft holds the framed width,
  frame 1's, at every frame (`lib/model/calls.ts`, `WIDE_HOLD`), and centres the framed box across
  over the drawing's (`SETTLE.dx` 0). Its height grows as the turn shows the deck. B3.2's wide law,
  `(1 + 0.1 e) × frame 1's height`, no longer holds; the wide drawing's framed width equals frame
  1's (to the 2% B3.2 allows, in practice to 0.01 px). Below 768 nothing changes.
- **The settled offset down** is `SETTLE.dy` 24 (was 40), in the drawing's units.
- **The canvas** from 768 is the part of the drawing's box the band shows (`[data-model]`'s box
  meets `.plan-wide`'s), never the drawing's box.
