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

- `[data-face-strake]` is no longer in the closed face (`main [data-plan] > [data-plank-face]`), in
  either form or state (Iris's call 6). S3's strake clause retires, as the contract says.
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

Pending Iris's notes: where the open face lies in wide, column and split. Forge adds its place here
when he builds it; the hooks themselves are Hb's and Hc's, unchanged.
