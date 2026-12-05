# Sprint 98 decisions (Jc)

1. **The landing is the lead in Key decisions, not the plate's note** (Iris, `direction-iris.md`).
   The plate's note repeats the words the visitor just pressed, with the reason still 700 to
   1,000 px below; Retrieval's lead has no place on the drawing at all; and a title press already
   opens the plate (Gc). The href stays `/work/<slug>#decisions`, which lands all 20 lead × window
   cases in the first window, 1366 × 625 and 390 × 664 included. No id is added.
2. **The reason under the noted lead is named and held until 300 ms** (Iris, mid-build, on Pixel's
   frames). An exception to her "the root cuts": at 1440 × 900 every note rises onto its slot from
   below, so the settling lead parked on its own reason ("…never on reads.happen freely, writ").
   A curve can't fix it; holding the reason can. It fades in from 300 to 400 ms, so the move stays
   400 ms.
3. **The reason stays inline** (Pixel, accepted by Iris). `display: block` let `.entry-text`'s
   `max-width: 66ch` apply and rewrapped two reasons; inline is captured whole. At rest the study
   matches the page without Jc's styles to 0.001 px at 1440 × 900, 1440 × 790 and 1920 × 1080
   (`spike-pixel.md`).
4. **The study holds its first frame until it's parsed, where the move plays** (Pixel's spike).
   Chromium scrolls to `#decisions` only after the parse ends; waiting for `#plate` let 19 of 25
   presses capture the lead unscrolled, up to 1,831 px below the window. A
   `rel=expect href="#page-parsed" blocking=render` with the move's media holds the frame; no
   element has that id. Median FCP moved within noise (`spike-pixel.md`). Cost: a console warning
   on each study load at those windows. **Lens:** please weigh that warning.
5. **The hold keeps its media scope** (Atlas). Without it phones would lose a top-of-page frame
   before the fragment scroll, but that frame is production's behaviour today, and holding every
   study's first paint on every device is a wider change than Jc needs. A follow-up, not this
   sprint.
6. **The move's windows are where the plate runs across:** at least 48rem tall and at least
   65em + 82px wide (Pixel bisected it at default fonts of 12 to 28 px). Below that, with reduced
   motion, Calm or Off, it's the plain navigation it was.
