# Sprint 105: Quill's proposal for the next milestone

## The change: since you were here

**The outcome:** a visitor who comes back to `/` watches the ship rebuilt since their last visit.
Every plank the crew replaced in the meantime lifts out in pencil and a new one is seated, and the
caption says it in words: "Since you were here on 30 Nov, his AI crew replaced 19 of the 22." Past
22 merges it says every plank has been replaced, and it's still the Theseus. A first visit gets the
same rebuild for the week to the newest merge, dated. This is the ship of Theseus asked of the
visitor's own memory, and answered from the merge records.

## The gap, measured (production, 7 Dec, serving #185 at d5cdce1)

- **Nothing on `/` is relative to the visitor.** Change shows only in the wash and the key's
  calendar weeks ("Since 7 Dec · 2 of 2"). A returning visitor notices it only by remembering plank
  numbers (`.crew/sprint/104/demo.md`, gap 2).
- **The record moves fast enough to show.** One merge seats exactly one plank (`seatPlanks`, seat
  `ORDER[i mod 22]`), so the planks replaced since a date are min(merges since, 22).
  - From `merge.json`: 19 merges from 3 to 7 Dec (86 to 104), none from 23 Nov to 2 Dec, and 25
    since 20 Nov.
  - **So a visitor from 20 Nov comes back to a ship with no plank they saw,** and nothing says so.
- **The moment is rarely seen.** Ec's one swap is skipped whenever the loft stalls: at 4 of 5
  windows in my demo, and on today's cold loads (`read.mjs`) at 1440 × 900 (`still` at 1,661 ms,
  then `done`) and 320 × 568, while it played at 390 × 664 and 390 × 844. It varies by run, and no
  word names it either way.
- **Phones get no picture of the change.** At 390 × 664 the band is y 545 to 660, the hull letters
  two numbers (104 and the pencil's 105), and the crew's only words are a 13 px line at y 413. At
  320 × 568 the band starts at y 553, under the links (474).

## As a visitor sees it

**At 1440 × 900, returning (last here after sprint 85, 22 Nov):**
- **After the loft** (nothing above the band moves): the 19 planks laid since that visit lift off together in pencil, still
  lettered 64 to 82, and drift astern. The new ones are seated and inked 86 to 104 in merge order,
  in about 2.5 s. No other plank moves.
- **The caption's second sentence** (today y 563 to 631) reads: "His AI crew rebuilds it a plank a
  sprint: since you were here on 22 Nov, it replaced 19 of the 22."
- **After the motion,** the replaced planks keep a fine pencil rim until the visitor leaves.

**At 1440 × 900, first visit:** the same rebuild for the week to the newest merge, with "… in the
week to 7 Dec it replaced 19 of the 22." It's server HTML keyed to the records, not the clock.

**At 390 × 664:**
- **The crew line becomes the count:** "His AI crew rebuilt 19 of 22 planks in a week." A returning
  visitor's dated version stays within 51 characters.
- **At the window's foot,** the hull comes apart and goes back together: the phone's picture, which
  reads at a quarter of the size where 22 numbers never could (7.3 px of lift a plank, sprint 101's
  decision 2). At 320 × 568 the words carry it, as today.

**Calm, reduced motion, Off, no WebGL or a stalled loft:** the settled hull with the replaced planks
rimmed, and the same sentence. The change is never skipped to nothing.

## What it serves

- **Belief 2, as evidence an executive weighs:** a week's throughput by agents he directs, and the
  paradox the brand is named for, played on the visitor's own memory.
- **Belief 3:** the signature transition gets a second act that changes with every merge. The site
  is visibly different on each visit, and for a true reason.
- **Principles 2 and 3:** every plank that moves is one the records replaced, and the count and
  date come from `merge.json` and `seatPlanks`.
- **Principle 4:** the one new moment is the rebuild. Ec's swap becomes its smallest case, so the
  novelty budget doesn't grow.
- **Belief 1 and principle 1 are untouched:** no box above the band moves.

## Sequence (letter V), each sprint leaving the site whole

1. **Sprint 105 (notes):** the proposals and Atlas's choice; Iris's storyboard at 1440 and 390, for
   19 planks, 1 plank and "every plank"; Quill's plan and Va's contract.
2. **Va (S to M, Forge): the week in words.** The caption's second sentence, the phone's crew line
   and `/read` give the dated count. The 2D drawing rims the week's planks for Off, no WebGL and
   print. 0 B of script.
3. **Vb (M, Pixel): the rebuild.**
   - In Full, from the loft's 92%, at most 2.5 s. A stalled loft, Calm and reduced motion end on
     the rimmed frame instead of skipping.
   - Ec's E19 to E23 are rewritten with their assertions kept: only replaced planks move, a covered
     number hides until home, and nothing starts before 92%.
4. **Vc (S to M, Pixel with Forge): since you were here.** The chunk keeps one number in
   `localStorage`, the newest merge this browser was shown, written when the rebuild ends. A later
   visit rebuilds from it, and the date phrase swaps in its own box (CLS 0). Off keeps Va's words.
5. **Vd (S, Forge, then Quill's demo): the Log.** `/log` marks the records since the visit, and its
   riffle starts there. `/log` already mounts the chunk.

## Costs and risks

- **No owner path and no `content/` change.** Every word is the crew's presentation of its records.
- **Fit, measured by injecting into production (`inject.mjs`).**
  - An added two-line sentence moves the key's foot 44 px. That passes the band's foot at
    1366 × 625 (565 against 561) and 1024 × 768 (730 against 699), so the sentence replaces the
    second one rather than adding to it.
  - A 53-character phone line holds one line at 390, 375 and 360. At 320 it wraps, adding 18 px
    (links 474 → 492, fold 568), so the line is capped at 51 characters.
- **Decoration.** Nineteen planks in flight can read as confetti. Iris's storyboard settles whether
  they lift together or in a ripple.
- **The executive's eye.** The rebuild runs at about 2 to 4.5 s, while the name is still being read.
  A throttled cold read must show it holds neither the first paint nor the loft.
- **Storage.** One integer, never sent, no cookie. It is still per-visitor state, which sprints 95
  and 100 avoided. So it's an Owner's pick that can be undone: build Vc, and if he turns it off,
  everyone keeps Va's dated week.
- **Two weeks.** The wash and the key count calendar weeks, and the sentence counts the 7 days to
  the newest merge. Iris either words them apart or aligns the sentence with the key's rows.
- **Spec churn (Probe greps before Va):** `ship-moment.spec.ts` (E19 to E23); `sheet.spec.ts`,
  `ship.ts` and `wash.ts` (the caption's counts); `phone-window.spec.ts` (the crew line).
- **Budgets:** 0 B of script outside the chunk, which grows at most 6 KB gzip (cap 250,000); CLS 0
  and the LCP element unchanged; 30 fps on phones during the rebuild, at most 8 draws a frame.

## Stop rules

- **Va:** the milestone stops if Iris reads the band as worse at 1366 × 625 or 1024 × 768 with the
  dated sentence in place.
- **Vb:** it falls back to Ec's one swap if the rebuild moves a plank the records didn't replace,
  reads as decoration on Iris's frame sheet, delays the loft's settle, or a stalled device ends
  without the rim.
- **Vc:** cut if the date's swap shifts layout, or if the owner turns storage off.

## The test that tells us it worked

1. **Two visits on production.** Visit, then return after three or more merges, at 1440 × 900 and
   390 × 664, in real time on SwiftShader.
   - The first window must name the visit's date, with a count equal to the merges since.
   - The rimmed seats must equal those `seatPlanks` changed.
   - The change must show, played or rimmed, at 1440 × 900, 1366 × 625, 1024 × 768 and 390 × 664.
     Ec's moment was skipped at 4 of 5 windows in my demo.
2. **My owed week-later read (13 Dec, after 20:58 UTC).** With the stored visit set to Ea's 101,
   the count must match the seat table in `.crew/sprint/104/demo.md`.
3. **A cold five-second read** at 1440 and 390 must answer "what changed since I was here, and who
   changed it?" with the count and "his AI crew".
4. **No regressions:** nothing above the band moves at 1440 × 900 or 1366 × 625, and every contact
   link stays in every pinned first window.

Measured with Playwright's headless shell (SwiftShader, DPR 1) on cold contexts, with touch for
phones. The scripts and frames are in my scratchpad: `read.mjs`, `inject.mjs` and `prod-*.png`.
