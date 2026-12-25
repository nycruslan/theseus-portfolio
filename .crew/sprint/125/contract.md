# Sprint 125: Makers (Lb, first half)

**Size M.** Forge builds. Iris directs where the marks stand in each form and looks at the running
build early. Probe writes the checks first, in a prefix he picks. Quill does the cold read. Lens
reviews. The plan is `.crew/sprint/123/plan.md` ("Lb"), with La's settlements
(`.crew/sprint/124/contract.md`, "Settled here" 5) and decisions 8 and 9 there.

**The split (Atlas, `decisions.md` 1).** Lb as planned carries two outcomes that share no code: the
makers from 768, and the phone's crop, scroller and pan. This sprint ships the first. The second
(the crop framed by the record in the 2D and the 3D, the band's scroller, the walk's pan, and the
faces-for-every-plank rider) is the next sprint, "Lb2".

## The outcome

From 768 px wide, a visitor who lands on `/` reads who built the ship without pressing anything:
the planks in view carry their number at 16 px, and the planks with room carry beside it, in the number's ink, the agent who
drew it (`117 Forge`). During a run, the number on the door and the plank it opens are the same.

## The makers' rule (La's settlement 5, unchanged)

- The mark is the plank's Drawn list from `signatures()` (`components/revisions.tsx`): every name,
  in Drawn's order, joined by ", " (`109 Forge, Pixel`).
- A led-out number, an original plank, or a plank with no Drawn carries none.
- The pencil carries the feed's names so far, or none.
- Marks appear from 768 only, and no word is added beyond the names.

## The checks a visitor would notice

1. **Numbers at 16 px from 768.** At every pinned window from 768 (`HEIGHTS`), in Full at rest, Off,
   no WebGL and scripts off, every plank number shown on `/` is 16 px. Below 768 it stays 13 px.
2. **Makers on the planks.** At those windows, every plank that shows its number in its plank (not
   led out), has a Drawn list and is not the plank the face shows (`decisions.md` 2) shows its mark by the rule, in the number's ink, as one line with
   the number. Where a mark can't fit its plank with Ha's air, Iris's rule in `direction.md` says
   what gives way (the number never does), and at 1440 × 900 at least half the marked planks show
   their mark, and every agent named on a markable plank in view is named on at least one shown
   mark, in Full at rest and in Off (`decisions.md` 4). The marks are in the server's HTML, so they read without WebGL, script or motion.
3. **Clear.** Every number and mark in view clears the others, the hull's edges and the band's words
   by Ha's rules, with each of the 22 seats as the newest, live with the pencil, and in both
   schemes.
4. **The 3D agrees.** In Full, once the model settles, each number and mark rides its plank as the
   number does today, and B3.1's registration holds.
5. **Nothing else moves.** No Tab stop is added (B2.3, E22's last clause); the marks stay where the
   numbers are in the accessibility tree today; every contact link stays in the window at every
   pinned window; below 768 nothing changes (E1, S5, W9 unedited).
6. **The live door (rider).** During a run, the plank number a visitor reads on the door and the
   face it opens name the same plank (`.crew/sprint/122/demo.md`, gap 4). Iris picks which side
   changes.
7. **The strake number's fade (rider, La's decision 8).** On a press the landed strake's number
   comes in with the note's words (540 to 700 ms) and leaves first on the put-back (0 to 114 ms),
   out of the accessibility tree, moving nothing. Proved by pixels on Playwright's clock.
8. **The open plank's number stands alone (fix round 1, Lens on 1c6f9c1).** From 1024, at
   1440 × 900, in Off, with WebGL refused and in Full at rest, open the face of a plank that shows
   its mark, by pressing it and by landing on `/#N`. While it's open its mark is gone
   (`[data-n="N"]::after` computes `display: none`), its box rings the digits alone (the span's
   width is its digits', 0.5 px) with a 1 px outline, and in Full its digits move 1 px or less from
   before the press. After Put it back, Back, or Escape, the mark shows again at its line, in Full
   and in the 2D (MK8, `e2e/makers.spec.ts`).

## Budgets

- 0 B of script on `/` outside the chunk (B2.10).
- The chunk: at most +2 KB gzip over 190,302 B (G7 re-recorded).
- `/`'s HTML: at most +2 KB brotli for the marks in both forms; E23 re-recorded with the reason.
- CLS 0, the LCP element still text, INP at most 200 ms on the slow profile, at most 8 draws a
  frame.

## Stop rule

The marks are cut if Quill's cold read on the preview, at 1440 × 900 and 1280 × 800 (`decisions.md` 3), reads them as
noise; the 16 px numbers stay. La's stop rule still holds: role and employer within 2 s, "built by AI
agents" within 5 s.

## Out of scope

- Phones' crop, scroller and pan, and the faces-for-every-plank rider: Lb2.
- The light (Lc), the move in (Ld), owner paths, `content/`, `/read`, `/log`, `/crew`, `/work`.
- The column's 2D/3D length gaps and Iris's 8 px caption aim (La's decision 9): Lb2, with the
  re-laid column, unless the marks' placement needs them.
