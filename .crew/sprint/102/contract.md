# Eb's contract: the wash (Atlas, sprint 102)

**The outcome.** A visitor on `/` sees the Theseus's planks washed by the week they went in, the
newest palest, and the key at the band's left gains a swatch for each week, so the ship's age reads
from the picture before a number is read. In Full the wash is the lit model's own colour; in Off,
with no WebGL and in print it is the 2D's fill. The numbers still carry the record wherever the wash
can't (forced colours, and dark if dark fails its gate).

The direction is Iris's (`.crew/sprint/100/direction-iris.md`, call 4 and "The wash, measured"), the
plan is Quill's (`.crew/sprint/100/plan.md`, Eb, "Budgets" and "Stop rules"), and the interface
between the 2D and the chunk is `interface.md` beside this file.

## The rule

- **A plank's week** is the Monday (UTC) of its sprint's merge time (`merge.json`, the rule
  `lib/ship-key.ts` already keys by). Its **wash** is the number of whole weeks from that Monday to
  the newest merge's Monday, capped at 3: never counted from the clock, so a prerender never ages.
  An undated plank (no `merge.json` yet) takes wash 0, since it is newer than every dated one. The
  pencil's plank and an original plank take none: they keep their own faces.
- **The washes, light** (Iris's call 4): 0 `--card`; 1 `--card-old`; 2 `--card-old` with 18 %
  `--foreground`, mixed in linear light; 3 the same with 28 %.
- **The washes, dark:** set by the gate (below), from the sheet's dark tokens and mixes of them,
  the newest the lightest against the dark card and each older week darker.

## The gate, before the build (Pixel, with Iris's ruling)

At 1440 × 900 and 390 × 664, in Full at rest, OKLab L as the median of each plank's own pixels,
inset from its seams, and each week's swatch as the median of its planks:
- each week's spread (its planks' max L − min L) is under the gap between adjacent weeks' swatches;
- every plank is within 0.03 in L of its week's swatch;
- the newest week is the lightest.

Light is measured too on the build's own lighting (Iris's 0.25 of today's lit share was measured on
her patched prototype). If dark can't hold the three, the wash ships in light only and dark keeps
one card fill (the numbers carry the record). If light can't hold them, no wash ships, the key stays
text, and the sprint ships notes only. Each outcome is recorded in `decisions.md` before Probe pins
dark.

## The checks (as a visitor notices them)

The PR carries screenshots at 1440 × 900, 1366 × 625, 1024 × 768 and 390 × 664, light and dark,
Full and Off, and the gate's table.

- **E10. Every plank carries its week, from the records.** On the default server and on the live,
  open and resting fixtures, every `path[data-plank]` seated by a merged sprint carries `data-wash`
  equal to the oracle's wash for its sprint (the rule above, read from the merge records); the
  pencil's and original planks carry none. In Off, with WebGL refused, and in print, each plank's
  computed fill is its wash's colour, in light and in dark (or one card fill in dark if the gate
  says so).
- **E11. The wash reads from the picture.** In Full at rest, light, at 1440 × 900 and 390 × 664,
  the gate's three tolerances hold on the shown planks, measured from screenshots (the planks a
  1-px inset leaves no pixel of are skipped, as Iris skipped 97 and 86). The same in dark unless
  the gate ruled it out.
- **E12. The key gains its swatches.** From 1024, each `[data-week]` row with planks aboard shows
  one swatch per wash its planks hold, newest first (a folded "Before" row can hold two). A swatch's
  colour is its wash's: the fill in Off, and in Full the planks' rendered colour at rest, within
  0.03 in L of that week's measured swatch. A "none merged" row shows a dashed swatch in `--muted`.
  The pencil's row keeps its hatch. Swatches are `aria-hidden`, add no text and no Tab stop, and
  the key's foot stays over the band's foot rule at 1024 × 768 and 1366 × 595 (B2.3's read).
- **E13. The numbers stay readable on every wash.** Each lettered number inside a plank measures at
  least 4.5:1 against its plank's own pixels, in light and dark, Full and Off, at 1440 × 900.
- **E14. The dark hull keeps its face** (Iris's ruling 6, `.crew/sprint/101/decisions.md`): in dark
  Full at rest the newest week's planks' median relative luminance is at least 0.15, with E13 held
  by the numbers' own treatment, not by dimming the ship.
- **E15. Forced colours and print.** In forced colours the wash drops (every seated plank takes one
  system fill) and every number still shows. Printed (`emulateMedia print`), the planks carry their
  2D washes.
- **E16. It costs nothing new.** B3.6 unedited: at most 8 draws a frame, and the 3D chunk at or under
  250,000 B gzip -9. B2.10 unedited: 0 B of script on `/` outside the chunk. The wash's markup
  (`data-wash`, the swatches) adds at most 512 B gzip to `/`'s HTML as served. CLS stays 0 and no
  box above the band moves at 1440 × 900 or 1366 × 625.
- **E17. Iris's read.** Not worse than main's band at 1440 × 900, 1366 × 625, 1024 × 768 and
  390 × 664, and the wash read as the week from the picture alone.

## Riders (they touch the same code)

- Lens's two comment nits from sprint 101 (decision 16): `app/globals.css`'s comment near the
  lettering's lead and `lib/model/ghost.ts`'s at the riders still name the removed "left of its stern
  end" lead.
- Iris may revise the folded key rows' provisional words (decision 15).

## Out of scope (to Ec or later, recorded in `decisions.md`)

The moment and the press (Ec); leaders at 768 × 1024 and 792 × 575; the stern's density at 1024;
the mid-strake air; seat 1.0's dot in Full; the key on real paper; 320 × 460's 0.6 px.

## Kept checks this likely touches (Probe confirms on a bare build)

B3.6 (draws, bytes), B3.7 (plank fills: it reads `--card` and `--card-old`), B1.4 and B4.x reads of
plank fills, the forced-colours riders, W6/B1.8/W11 stillness (the wash adds no motion). A check
retired or rewritten is named in the PR with its reason.
