# Jc: where a note lands (Iris, sprint 98)

**The call: (b). A pressed note lands on its own lead in the study's Key decisions, with its reason
right under it. The href stays `/work/<slug>#decisions`. The name joins the pressed note's link on
`/` to that lead's `<strong>` on the study. The move takes 400 ms on Gc's curve, with Gc's film and
handover, and plays only where Gc's does.**

## Why (b), and not the plate

1. **It keeps the milestone's promise.** The roadmap's outcome says each note is "one press from
   its reason". Landing on the plate (a) shows the same words again, at the same 13 px, beside a
   box. The reason is still 700 to 1,000 px further down: at 1366 × 625 the plate's note sits at
   scroll 583 and Key decisions at 1,520. A move that lands on nothing the visitor hasn't just read
   is decoration, and the stop rule cuts decoration.
2. **In (b) the move does a job.** Each study's Key decisions are three or four bold leads, all the
   same size and weight, and the pressed one is anywhere from the 1st to the 3rd. The move picks
   out the line for the visitor, and their eye comes to rest on its reason. Without it, the visitor
   has to scan the list.
3. **(b) is in the first window for every lead at every window, with today's href.** (a) isn't,
   even with a new id (the table below). One lead of the five can't land on the drawing at all:
   "The eval harness is the artifact." has no `NOTED_ON` entry, so the plate puts it in the title
   block's Note row, a table cell and not a stage.
4. **Each press from `/` gets its own landing.** A system's title opens its drawing (Gc, at the
   study's top). His call opens its reason (Jc, at Key decisions). With (a), both presses would end
   on the plate.
5. **It is still "traced to its drawing".** The study is a sheet, and Key decisions is one of its
   schedules (`components/schedule.tsx`: each section is "a drawing's schedule"), the place where
   a drawing keys its notes. The plate's note stays where it is, the same words beside its stage,
   one scroll above the landing.

The default I'm steering away from: landing on the spectacle because it's the prettier place to
arrive.

## Measurements

These are from production (https://theseus-portfolio.vercel.app, with Ja and Jb), measured
2026-12-05 in Playwright's headless shell 1248 at deviceScaleFactor 1. y values are window
coordinates on landing. The bar ends at 52 (phone) or 56. The scripts and 84 screenshots are in
`/tmp/claude-0/-home-user-theseus-portfolio/6d0e5821-fe31-5d92-ae19-03944d5b44be/scratchpad/iris98/`
(`measure.cjs`, `ends.cjs`, `measure.json`, `shots/`).

**(b), today's `#decisions`**: the lead, then the bottom of its reason. "Key decisions" is in view
at all 20 landings.

| Lead (item) | 1366 × 625 | 390 × 664 | 1440 × 900 | 1440 × 790 |
|---|---|---|---|---|
| Orchestration (3 of 4) | 220–243, reason to 266 | 316–359 (2 lines), to 405 | 249–271, to 294 | 221–243, to 266 |
| Retrieval (2 of 3) | 171–194, to 217 | 267–289, to 334 | 222–245, to 268 | 171–194, to 217 |
| MCP servers (1 of 3) | 68–90, to 113 | 120–141, to 187 | 121–144, to 167 | 68–91, to 114 |
| Gateway (1 of 3) | 68–91, to 114 | 120–141, to 187 | 320–343, to 366 | 210–233, to 256 |
| Documents (3 of 3) | 220–243, to 266 | 365–387, to 433 | 325–348, to 371 | 221–244, to 267 |

**(a), the plate's note**: in view (yes) or below the fold (BELOW) at each window.

| Lead | 1366 × 625, at top | same, elevation at top | 390 × 664, at top | same, elevation at top | 1440 × 900, at top |
|---|---|---|---|---|---|
| Orchestration | 876 BELOW | 293–332 yes | 1425 BELOW | 592–644 yes | 885–924 cut |
| Retrieval (title block's Note) | 1085 BELOW | 502–532 yes | 1660 BELOW | 881 BELOW | 1094 BELOW |
| MCP servers | 763 BELOW | 300–318 yes | 791 BELOW | 170–187 yes | 769–786 yes |
| Gateway | 951 BELOW | 368–386 yes | 1207 BELOW | 428–463 yes | 960 BELOW |
| Documents | 928 BELOW | 317–352 yes | 1402 BELOW | 673–726 BELOW | 934 BELOW |

- **Is the plate's note drawn?** Four of five, at every window: 13 px, under their stages where the
  plate runs across and under the stage's parts on the phone's riser. Retrieval's lead is never on
  a stage: it's the title block's Note at every window.
- **(a) with an id on the note itself** brings the note to the window's top but leaves its stage
  behind. The stage ends at y 25, −30, −68 and 24 behind the 56 px bar at 1366 × 625
  (Orchestration, MCP servers, Gateway, Documents), and at 44 and −97 on the phone. The note lands
  with no stage beside it.
- **An id on the Key decisions item** lands exactly where `#decisions` does at 1440 × 900, where
  the page's end caps the scroll for all five. At 1366 × 625 and 390 × 664 it scrolls a third
  item 152 to 301 px further, which takes "Key decisions" off the window.

## The href

The href stays `/work/<slug>#decisions`, and no id is added. That href already follows the
landing: the heading is in view at all 20 landings (its top between y 52 and 308), and the pressed
lead sits among its siblings with its reason under it. An id on the item would leave a bold line
with no heading over it at the short windows, which are exactly the windows where no move points
the line out. Ja's checks on the href stay as they are.

## The move

- **On `/`:** the pressed note's own link, the visible `a[data-note]`. At 1440 × 900 that is the
  title block's Notes, at (87, 369 to 465), 13 px regular, underlined, one line, 186 to 326 px wide.
  At 1440 × 790 it is the key plan's row, at x 715 or 1089 and y 158 to 281. There the flagship's
  note wraps to two lines (310 × 33). The link carries a name only while it's hovered or focused,
  the same test that already strips the silhouettes' names. Never name all five at rest: a press on
  a title would then fly a lead in from 1,300 px or more below the study's top. One name per slug
  (e.g. `note-<slug>`), and one class (e.g. `note`).
- **On the study:** only the matching `li.point > strong`, never the reason or the whole item. The
  reason isn't on `/`, so it can't be the same thing, and it's already in place when the lead
  arrives. The `<strong>` is `display: block` and spans the column, 959 to 1,014 px, while its words
  take 236 to 420 × 20 (17 px, weight 650). Give it `width: fit-content`, which changes nothing on
  screen, so the capture is the words. Otherwise the 326 px note would be stretched to a 1,014 px
  strip, three times its width.
- **Feel:** 400 ms on Gc's `cubic-bezier(0.5, 0, 0.1, 1)`. The lead's capture shows from the first
  frame, and since it only ever shrinks, it never blurs. The note hands over to it in the first
  80 ms, linear, as in Gc. Gc's film stays: the page's background behind both captures, so the slip
  crosses the large "Key decisions" heading as paper, not as text tangled with text. The root cuts.
  The handover is the point: in 80 ms the underlined 13 px link becomes his 17 px statement.
- **Why 400 ms, not 500:** Gc opens an 88 px glyph into a plate about 1,300 px wide, roughly 15×.
  This move carries one line 300 to 700 px at 1.3×. At 500 ms the slot above the reason sits empty
  too long.

## Where it must not play (a plain navigation, landing as today)

- **Wherever Gc doesn't:** windows under 48rem tall (1366 × 625, 1280 × 720) and wherever the
  study's plate is a riser (phones, and up to about 1,090 px). It's one rule a visitor can learn:
  where the silhouette moves, the note moves; elsewhere neither does.
- **Calm, Off, Save-Data, Back and Forward:** the study's `STILL` handler already skips these.
  Reduced motion never opts in.
- **A press on a key plan title or a Case studies row** carries no note.
- **A press on a note** carries no silhouette. Keep the existing `:has([data-note]…)` rule. The
  study's plate is then unpaired and cuts.
- **`/read`'s notes:** `/read` doesn't opt in, so keep it that way. Every move out of a study also
  stays a cut.

## For Pixel's spike

- The study's first frame waits only for `#plate` (`SHEET_ID`, `rel=expect`), and the landing comes after it.
  Check that the new state is captured after the scroll to `#decisions` and with the named lead
  parsed. If it isn't, expect `#decisions` too.
- I review the move in a frame sequence at 1440 × 900 and 1440 × 790, for the flagship and for
  Gateway, the longest moves.
