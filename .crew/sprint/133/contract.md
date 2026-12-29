# Sprint 133: The keel (Vb of "The keel is his")

**Size M.** Forge builds the 2D: the timber as a path in the sheet, the lifts, and the keel's words
in each form. Pixel builds the 3D: the timber as one mesh under the planking, and the stern rider.
Probe writes the checks first and runs the contract mutant. Iris's canvas governs the visual detail
(`.crew/sprint/131/direction-iris.md` points 3 and 4, frames in `.crew/sprint/131/design/`), and she
reads the branch early and scores 1440 against 9.2. Lens reviews. The plan is
`.crew/sprint/131/plan.md` ("Vb"); where the two differ, this file governs.

**The checks' prefix: VB** (VB1 to VB8). A grep of `e2e/` finds no `VB`.

## The outcome

Under the planks of the ship on `/` lies a timber in ink, the one the crew never replaces. From 1024
it is lettered "His rules: nothing merges until the tests, his gate and Lens pass.", at 768 the
words follow the since line, and on phones the timber is drawn but not lettered. Nothing a visitor
already uses moves: no contact link, no box above the band.

## Today

Main at 9d4f03b (this branch's base), a local `next start`, the feed down, read by Probe on 29 Dec
(`e2e/ship.ts` `keelRead` and `bottomRun`, Iris's painted-ink metric `e2e/face.ts` `paintedInk`,
and G7). The 2D reads are with WebGL refused; the 3D reads are Full at rest.

- **The hull's bottom run (2D)**, superseded by decision 7's garboard (see VB1), by the literal reading (Atlas's decision 2: |Δy| at most 0.55 px a
  px over the 12 px chord centred on each column): 1440 × 900 from x 40.5 to 1133.5, lowest
  y 743.5 at x 648.5; 1366 × 625 from 40.5 to 823.5, lowest 517.75 at 483.5; 1024 × 768 from 28.5 to
  710.5, lowest 641.75 at 407.5; 768 × 1024 from 16.5 to 677.5, lowest 616.0 at 379.5. On phones
  the run reaches the window's right edge (the crop): 390 × 664 from 19.5, lowest 532.25 at 276.5;
  320 × 568 from 19.5, lowest 398.0 at 223.5. Aft the run is the transom's foot: the stern's
  bottom never rises past 0.55.
- **The band's drawing and model** (`[data-plan]`, `[data-model]`; [left, top, width, height]):
  1440 × 900 [16, 387.19, 1408, 438.88], the canvas [16.16, 387.48, 1407, 438]; 1366 × 625
  [16, 311.3, 1334, 249.7], the canvas [16.41, 312.16, 1333, 248]. The 2D hull as drawn (its clip
  path's box) starts at y 513.3 at 1440 and 352.23 at 1366; the settled 3D hull's painted box is
  [40, 467, 1217, 331] at 1440, [39, 321, 860, 236] at 1366 and [27, 483, 760, 191] at 1024.
- **The foot at 1366 × 625 and 1024 × 768:** `[data-foot-record]` is 48 and 53.47 px tall (the
  contract's "48 and 53.5" are the foot's box, not each line's): its two lines, the count and the
  "Newest, 132: …" lead, are 19.5 and 19.5 px at 1366, 25.73 and 25.73 px at 1024. At 1440 it is
  57.94 px (two 19.5 px lines).
- **The contact links' foot:** 868.2, 598.1, 751, 434.3, 649.9 and 558.5 at the six windows, 519.4
  at 375 × 548 and 514.6 at 360 × 560, as the contract says.
- **The 1366 bow tip:** the settled hull's painted top is row 321, 9.7 px under the band's top rule
  read from the rule's top (`.band-key`'s top, 311.3; 8.7 from its foot). That is Iris's
  production figure, so VB3's 4 px (design 4.7) is read from the rule's top.
- **Draws a frame (the harness's count) at 1440, 1366 and 1024:** 3 on the landed frame, 4 lofting,
  5 while the replay plays, 4 at rest; Calm draws 4.
- **E23:** the pin was 37,841 B gzip (Lb3's) with a 256 B budget. The early site's `/` reads
  38,089 B gzip on main (+248 B), so Vb's +1,000 B can't fit the old pin: Probe re-records the base
  at 38,089 B and the budget at Vb's +1,000 B (`e2e/ship-moment.spec.ts`, `BASE` and
  `HTML_BUDGET`). The default server's `/` reads 38,521 B gzip (246,925 B raw); the script bytes
  over a 404's are 2,039 B, as pinned.
- **The chunk (G7):** 193,136 B gzip -9, Va's close, as the contract says; Vb's +1,200 B is taken
  into G7's older clauses and B4.23's as each sprint's was.

Nothing on main contradicts a number in this contract, apart from the foot heights' wording above.

## The hooks (Probe's, declared before the build)

- `[data-keel-timber]`: the 2D timber in the shown drawing of `main > [data-plan]`, one per view.
- `[data-keel-words]`: rule 1's words, with `data-keel-form` set to `wide` (1440), `foot` (1366 and
  1024) or `since` (768).
- `[data-keel-leader]`: the foot form's leader, any element whose box runs from the keel's low point
  down to the words.
- The 3D keel is read as the suite reads the model: the harness's draws a frame and the canvas's
  own pixels, shot alone.

## The checks

Every check runs in the 2D sheet (WebGL refused, and without script) and in Full, unless named. The
windows are the six of the milestone (1440 × 900, 1366 × 625, 1024 × 768, 768 × 1024, 390 × 664,
320 × 568), plus 375 × 548 and 360 × 560 where named.

1. **VB1, the timber.** One `[data-keel-timber]` lies under the hull's bottom run, from the stern's
   turn to the forefoot (where the bottom is within 0.55 of level over 12 px), at every window. Its
   top is never above the hull's lowest ink in any column it spans, nor more than 1 px below it.
   Its depth is 6 px at 1440, 5 at 1366, 4.5 at 1024 and 768, and 3.5 on phones (± 0.5). It is ink
   with no week wash, square-ended, with a lit edge (the film at 45%) under its top. It covers no
   plank number.
   - **Contract change (Atlas, decision 7, replacing decision 2's literal run):** the keel runs the
     garboard's length, `ends(seamDepth(6))` in `lib/half-model.ts` (hull x 180.83 to 514.66): each
     end within 1 px of where the garboard's top seam meets the outline, and plumb. Probe reads the
     ends off the garboard's planks (seats 6.j) on the page; on main they are x 393.2 to 1043.4 at
     1440, 293.5 to 759.5 at 1366, 247.6 to 652.9 at 1024, 229.3 to 623.1 at 768, 168.6 to 443.1 at
     390 and 138.2 to 356.5 at 320 (where the crop cuts an end, the window's edge is the end).
2. **VB2, the timber in 3D.** In Full and Calm the keel is one mesh, one draw, and a frame stays at
   8 draws or fewer. Along the bottom it lies within 2 px of where the 2D sheet draws it, at 1440,
   1366 and 1024. Off cuts to the 2D sheet as today.
   - **Contract change (Atlas, decision 1):** the 2 px is read on the first lofting frame,
     registered as B3.1 is, not at rest (at rest the turned hull's bottom sits 20 to 30 px under
     the flat 2D's at 1440). At rest the 3D keel hangs under the settled hull's lowest ink in each
     column it spans (its top not above that ink, and within 1 px of it), one draw, at most 8
     draws a frame. The 3D keel starts at the first lofting frame and the 2D timber shows through
     frame 1, so B3.1 is unchanged (against `.ln-outline` alone); the 2D timber fades with the
     hull's lines on `--hull-fade` and `--arrive`.
   - **Contract change (Atlas, decision 6):** the keel may ride in an existing draw (Pixel puts its
     triangles in the card's own). A frame draws at most one more than today's (4 lofting, 4 at
     rest, 4 in Calm) and never more than 8: today's worst frame, a press while the crew is live
     with the flyer unlofting, already holds 8, so a ninth would break B3.6.
3. **VB3, the lifts.** The band's drawing and model sit 22 px higher at 1440 × 900 and 5 px higher
   at 1366 × 625 (± 0.5), together, set by `top` and `bottom`: no transform on the canvas, the sheet
   or any ancestor in the band. Their boxes keep their sizes (FS1's area floor holds). Nothing moves
   at 1024, 768 or on phones. The 1366 bow tip stays at least 4 px under the band's top rule
   (design: 4.7).
   - **Contract change (Atlas, decision 4, replacing decision 3):** (a) the 2D sheet and frame 1
     don't move at any window: `.plan-wide`, `[data-plan]`, `[data-model]` and the canvas keep
     their boxes; (b) in Full and Calm the settled 3D hull stands 22 px higher at 1440 × 900 and
     5 px higher at 1366 × 625 than on main's settle (± 0.5; Probe reads its painted top in whole
     rows, so ± 1); (c) no transform on the canvas, the sheet or any band ancestor; (d) the 1366
     settled bow tip stays at least 4 px under the band's top rule (read from the rule's top, as
     production's 9.7 is), and the settled hull's size doesn't shrink. Lifting the 2D 22 px at 1440
     left the stern's sheer 3 px under the face's signature (FS3 and S4's 4 px), and Iris's canvas
     never lifted Off.
   - **Contract change (Atlas, decision 11):** the 1440 lift is 11 px (± 1, whole rows), not 22;
     1366 keeps 5. At 22, S4 (the face's ink within 4 px of the settled hull at 1440) and VA7 (the
     title over hull ink at 1280 × 800) went red on 2f40e03. Pixel caps the lift by the unlifted
     bow's air, so at roof-bound wide windows it falls to about 5.
4. **VB4, the words per form.** Rule 1's words are exactly "His rules: nothing merges until the
   tests, his gate and Lens pass.":
   - **1440:** two 16 px lines under the keel toward its fore end, 100 px clear of any led-out
     plank number. **Contract change (Atlas, decision 7):** one 16 px line, ending at the keel's
     fore end (± 2 px). **Decision 8:** the 100 px is read in Off and with WebGL refused; in Full,
     where the words ride down only under the 3D keel and the 3D leads 115 out at 91.8 px, it holds
     90 px. **Decision 12:** in Full and Calm at rest the wide words are swept over the wide form's
     windows (1920 × 1080, 1440 × 900, 1280 × 800, 1300 × 900, 1600 × 1000 and 1680 × 1050, each read
     where the band takes the wide form): 90 px or more from every led-out number whose digits share
     their rows, and VB5's 4 px from the key and every number. Iris found "115 His rules" at
     1280 × 800, 11.3 px apart, which the 1440 read missed.
   - **1366 and 1024:** the foot's first line at 16 px, with a leader up from the keel's low point.
     The foot's "Newest" line goes; the foot keeps its box heights (48 and 53.5 px, Probe's
     "Today"),
     and how the newest plank merged keeps a place in the face (sprint 132's follow-up, Iris).
     **Decision 5:** the foot's lead line leaves in every state at these two windows. **Decision
     7:** in split (1024) the face keeps "Merged on the checks alone" and drops "· Laid …" (FS6's
     1024 clause is retired; VB4 and FS6 pin how it merged there).
   - **768:** after the since line, at 13 px.
   - **Phones:** not lettered.
   - Each form holds one line count at its window. The words are not a link (the open keel is Vd's),
     and "Keel: his rules" with its leader is gone from `/`.
5. **VB5, the clearances.** The keel's words clear every plank number, the title and the key by 4 px
   or more at every window (design: 5.6 px from 115 at 1024, 18.1 at 1440, 11.5 at 1366).
6. **VB6, nothing a visitor uses moves.** The contact links' foot stays at 868.2, 598.1, 751, 434.3,
   649.9 and 558.5 at the six windows, and doesn't move at 375 × 548 or 360 × 560. No box above the
   band moves. CLS 0, the LCP element stays text, and `/` ships 0 B of script outside the chunk.
   `/crew`'s hull grows no keel.
7. **VB7, ink and contrast.** The words pass WCAG AA in light and dark. In dark the timber is one
   step darker than the outline's light ink, if Iris keeps that on the branch; otherwise the
   outline's ink. **Contract change (Atlas, decision 7):** in dark the timber is #bec7c6
   (`color-mix(in oklab, foreground 85%, background)`); in light it is the outline's ink. The words'
   contrast is read in Full over the hull's shadow, where they now have no film box.
8. **VB8, readers.** The words are read once, in reading order after the ship's caption; the timber
   is `aria-hidden` and adds no stop for the keyboard. axe stays clean at every window.

## Budgets

- The chunk: Vb's share is at most +1,200 B gzip -9 from 193,136 B (G7, Va's close), out of the
  2,597 B the milestone has left. Over it, the keel is cut back to the 2D sheet.
- `/`'s HTML: by E23's gzip, at most +1,000 B for Vb; Probe re-records E23 with the reason.
- CLS 0, INP at most 200 ms on the slow profile, LCP text.

## Riders

- **The stern's lead at 1024** moves about 6 px right, to align with the title's left edge at x 39
  (Iris, `.crew/sprint/132/decisions.md` 18). Pixel's, since the keel reworks the stern.

## Out of scope

The keel's record and its count (Vc), the open keel `/#keel`, its doors and the phone's Rules door
(Vd), the unloft (Ve), and any change to `lib/keel.ts`'s sentences or to `content/`.

## The contract mutant

Probe builds a bare keel on a scratch tree (the timber only, no lifts, no words moved) and runs the
unedited suite against it. Every red is named below by spec and test, as kept-and-updated, retired
with a reason (in `retired.md`), or a fault of the mutant.

**The mutant.** Forge's first commit, 001458b: the 2D timber alone, two strokes on the outline's
path clipped under it, in both drawings, with no lifts, no words moved and no 3D. That is the bare
keel this section asks for, so Probe ran the unedited suite (001458b's `e2e/`, which is main's)
against its build rather than a second scratch tree. It was a scratch copy with its own build, on
port 3352 with fixture sites, 3 workers, 29 Dec, load 13 to 23 with Forge's and Pixel's runs beside
it.

**Run.**
- **Batch 1, the plan's kept-check table:** `plan`, `full-size`, `sheet-foot`, `home-merge`,
  `phone-window`, `window`, `card-light`, `makers`, `home-makers`, `laid-open`, `model-cost`,
  `crew-hull`, `crew-model`, `phone-ship`, `sheet`, `keel`, `keel-ways`, `title` and `title-fit`.
  126 tests: 123 passed and 3 failed, in 42 min.
- **Batch 2, the other 82 spec files:** stopped after 19 tests (all green: `agent-record`,
  `band-walk`, `bar-landing`). At load 23 it would have taken about four hours beside the builders.
  CI's twelve shards on the build read the rest.

**The reds, by spec and test:**

| Spec › test | What failed | Label |
|---|---|---|
| `plan.spec.ts` › B1.4 (E4) | `/`'s HTML in raw bytes, at most 248,099 (20,000 under the pre-Ea 268,099): 253,674 on the mutant, 254,684 on 5baebc5; main reads 246,925 | **Kept, the change's to fix.** The timber's markup costs about 6.7 KB raw: two `path`s carrying the outline's whole `d` in each drawing, a clip path, and their RSC copies. Forge's to slim (one path drawn twice, or a `<use>`). Re-recording E4 would loosen a kept budget, so it waits for Atlas's call, not Probe's |
| `makers.spec.ts` › MK1/MK2/MK4 | "a read inside the replay, WebGL refused, the beats, 1440 x 900 (5 loads)" false | **Load, not the change:** green when re-run alone on the same mutant (9.5 min) and on 5baebc5 |
| `laid-open.spec.ts` › X4 (Z1's short window) | "face 132 shown 125 ms after the tap", scripts off, 752 × 460, the live fixture | **Load, unconfirmed:** it needs the fixture sites, and under `PLAYWRIGHT_BASE_URL` it skips. The timber moves no door or face box (VB6, FS2 and K7 green). CI's run on the build reads it |

**Green, the guards:** FS1 to FS7 (the hull's box and area, the title block, the forms and the 2D),
K1 to K12, W6, W7, W9 and W11, B1.5, B1.8, B2.3, CL1 to CL7, B3.6, MK5 and MK6, the crew hull and
model, F2 to F6, and the title's VA checks. They all held against the bare timber.

**What the mutant can't show.** A bare timber moves no words, so the reds from the words' forms
and the label's leaving came from the contract and Forge's build instead. They are in
`retired.md`:
- W9's E2, B1.8, FS3, FS6 at 1024 and K3 in column and split, plus `makers.ts` and `card-light.ts`;
- W7's rider;
- E23's re-record, and G7's and B4.23's chunk share.

On 0c7dabc (Forge's c919bc2 with these checks) VB1, VB7 and VB8 pass, and VB4's and VB5's 2D
halves pass, the leader included. The 3D halves wait for Pixel. At 1440 in Full on 0c7dabc, the 3D leads 115 out 98.1 px from the
words, and its glyphs touch them (VB4 and VB5 red). Pixel's lift and ride are expected to clear
this.
