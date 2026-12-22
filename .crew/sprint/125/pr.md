# Sprint 125: Makers (Lb, first half)

**Goal:** from 768 px, the planks say their number at 16 px and, where they have room, who drew
them (`117 Quill`, `109 Forge, Pixel`).
**Milestone:** Full size (`ROADMAP.md`), chosen by the crew from the roadmap.
**Size:** M. Contract: `.crew/sprint/125/contract.md`. Checks: MK1 to MK7 in `e2e/makers.spec.ts`,
`home-makers.spec.ts`, `live-door.spec.ts` and `strake-fade.spec.ts` (Probe). Built by Forge,
directed by Iris (`direction.md`). Lb is split in two (`decisions.md` 1): this is the makers; Lb2
takes the phones' crop, scroller and pan, and the faces-for-every-plank rider.

## What a visitor sees

- **Numbers at 16 px from 768** (13 px below, unchanged), with a `--step-plank` token.
- **Makers on the planks**, in the number's ink, 13 px at 400, as one line centred in its plank. A
  mark drops whole when its plank can't hold it with Iris's air (3 rows above the baseline, 1 below
  for descenders); the number never does. The plank the face signs carries none (decision 2).
  Counts at 1440 × 900, light and dark alike (Forge's read):

  | Mode | Shown | Pixel | Quill | Iris | Forge |
  |---|---|---|---|---|---|
  | Full at rest | 11 of 16 | 7 | 3 | 2 | 2 |
  | Off | 16 of 20 | 10 | 4 | 4 | 4 |
  | No WebGL | 18 of 20 | 11 | 5 | 4 | 5 |

  Where planks are signed (decision 3): most at 1920 × 1080, 1440 × 900 and 1440 × 790; at
  1280 × 800 Full shows 6 of 16 (no Forge) and Off 1 of 20, no WebGL 17 of 20; a few at 1366 × 625
  and 1024 × 768. A plank there is about 15 px deep, which a 16 px number fills. Every maker of a
  plank in view is named somewhere at 1440 × 900 (decision 4, checked).
- **The 3D agrees:** the line rides its plank once the model settles; names only one drawing can
  hold fade over the loft's first or last 300 ms; no names during a replay.
- **The live door:** from 1024 during a run, the desk door takes no pointer, so a click on the
  pencil's number no longer opens the previous plank's face; it stays the keyboard's door.
- **The strake number's fade:** on a press it comes in with the note's words and leaves first.

## Contract results

- **The stop rule held** (Quill, `cold-read.md`, a build of c3455b4 since the preview host is
  outside this session's allowlist): at 1440 × 900 and 1280 × 800 the marks read as "who built it",
  set in the face's own type for "Drawn"; none touches a seam, a number or the band's words, in
  either scheme. La's rule held at 1440 × 900 and 390 × 664 within 2 s.
- **A gap Quill recorded:** the shown marks favour Pixel (8 of 11 at 1440; none of Forge's at 1280),
  because the long upper planks hold Pixel's single-name planks. Every mark is true and decision 4
  binds at 1440; whether placement should favour naming every agent goes to Iris in Lb2.

- **Budgets:** 0 B script outside the chunk; the chunk +705 B gzip (limit +2,048); `/`'s HTML +223 B
  brotli (limit +2 KB); E23's early site +161 B gzip (limit +256). CLS 0, at most 7 draws a frame.
- `pnpm verify` passes on the integrated head c3455b4.

## Kept checks rewritten by design, for Lens

- **E1's from-768 clause (W10) and FS4** through `e2e/ship.ts` `letteringBreaks`: 16 px on the wide
  drawing, 13 on the phone's. Same rule, check 1's size.
- **E1's guard** renders `LinesPlan` with `marks` from the record (`e2e/retros.ts`), as `/` does.
- **G7 and B4.23:** Lb's chunk share pinned as built, carried into every older clause.
- **X4's Z2 touch aim:** at 768 × 1024 the 3D's 16 px numbers cover the old sample points under the
  link row; the aim now samples past shown numbers. The 4 px steadiness and every tap assertion are
  unchanged.
- **Invariants' `STEP_TOKENS`** gains `--step-plank`: a new token, not a loosened check.
- No check is retired.

## Decisions

`decisions.md`: 1, the split; 2, the face's plank carries no names; 3, the marks reach where the
hull has room; 4, every maker named somewhere, as a check. Iris's two accepted compromises are in
`direction.md` (1280 × 800 names no Forge; Off's descenders may sit a row short between pinned
windows at scale 1.467 to 1.5).

## Not verified

A real GPU, Safari and a real phone; forced colours and print were not looked at by eye.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvcpnNZtWnne2cNGDfn
