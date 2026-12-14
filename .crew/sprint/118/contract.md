# Sprint 118: one plank laid out, still (Ha)

**Size M. Builder Forge; checks Probe; Iris reads the running build; Lens reviews.**

## The outcome

A visitor who lands on `/` sees, without a press, one plank already out of the ship and signed:
from 1024 it lies in the band's sky above the stern with its number, its goal, who drew, checked
and tested it and how it merged; during a run it is the pencil plank carrying "Drawing now"'s
words. On a phone a strip in the crew line's place says the same in two lines. Nothing opens yet
(that is Hb), and nothing new moves (that is Hc).

The milestone, its rules and budgets are in `ROADMAP.md` ("Now: Signed on the inside") and
`.crew/sprint/116/plan.md` (section "Ha"), whose kept-check list by spec file is this contract's
starting point. Iris's canvas: https://claude.ai/artifact/YaG6J1ZaXKqdVTuFxnrL9L, with her notes
for Ha's contract in `.crew/sprint/116/direction-iris.md` and frames in `.crew/sprint/116/design/`.

## The plan's open questions, settled (Atlas)

1. **DOM and Tab order (plan Q5): the closed face is lettering inside `[data-plan]`, with no link
   and no Tab stop in Ha.** B2.3's 37 stops, E22's last clause and W3 stay unedited. The face's
   number becomes a link in Hb, with the doors. The phone strip is no link in Ha either.
2. **"Laid" (Q9): from the build's merge records alone.** When the shown plank has no
   `merge.json` (the newest build never has its own), the clause drops, so the face reads
   "Merged on the checks alone · signed by his AI crew". The face in down takes nothing from the
   feed (B4.20 unedited).
3. **`/read` (Q10) takes the phone's since words** through `components/since-sentence.tsx`, and
   nothing else new.
4. **The since line's words (decision 10 and Lens's nit 12):** "Since 30 Nov his AI crew replaced
   21 of 22." and "Since your last visit his AI crew replaced 6 of 22." The rule both the page and
   the oracle follow: it keeps "his AI crew" and "replaced", stays on one line at 320 × 568 in the
   suite's headless shell for the longest form (two-digit count), and the contact links stay in the
   window. If the two-digit returning form wraps, Forge and Iris shorten its words (not the type),
   and Probe's oracle takes the same words.
5. **768 to 1023:** the phone rule holds (the strip), as below 1024 today.
6. **Off and no WebGL:** the flat form, and the hull's number for the shown plank is boxed on the
   2D sheet too.
7. **Decision 4's fallback:** if the pencil form can't hold the live line within the label's caps
   at every seat, the label stays and the face shows the newest merged plank. Forge says which in
   the report.

## The checks (Probe picks the prefix; every one is red on main)

1. **Signed at rest, from 1024.** On the default server (down) at 1440 × 900, 1366 × 625 and
   1024 × 768, the newest merged plank's face lies in the band's sky inside `[data-plan]`: its
   number, its goal, `Drawn · Checked · Tested` and "Merged on the checks alone" (the Approved cell
   in words), each equal to the record's (`signatures()` in `components/revisions.tsx`, the oracle
   reading the records itself), and "Laid …" only when the record has a date. The hull's number for
   that plank is boxed. The "signed by his AI crew" clause shows from 1366 and drops at 1024.
2. **Signed while live.** On the live and open fixtures, the face is the pencil plank's: the run's
   goal (null-safe, as B4.32), "Drawing now: <names>, his AI crew · HH:MM UTC" with only "Drawing
   now" in copper, and the agent's own line at 72 characters from 1366 and 51 at 1024, dropped (not
   fallen back) past its cap. `[data-pen]`'s separate label and its leader are gone. Gb's poll
   rewrites the face in place (V1 to V5's promises, retargeted; V4 unedited).
3. **Two forms, one held box.** The full form (with the strake developed from the plank's seams,
   `lib/half-model.ts`) shows only once the loft has settled; the flat form shows in Off, without
   WebGL, without script and before the settle. The switch is visibility only, keyed on the
   settled-state attribute the chunk already sets: CLS 0 across it.
4. **Clear of the drawing.** Both forms clear every plank number and the sheer by at least 4 px at
   every seat (all 22 as the newest, and the pencil), at 1440 × 900, 1366 × 625 and 1024 × 768.
5. **The phone strip.** At every pinned window below 1024 the strip takes `p[data-crew-line]`'s
   place: a 24 px number in a 1 px box, and two 13/17 lines (at rest `Drawn · Checked` and "Merged
   on the checks alone[, date]"; live, the goal and "Drawing now: names"). Every contact link stays
   inside the window at rest and live, 320 × 568 included, measured in the suite's shell. The since
   line reads as settled in 4 above.
6. **Costs.** 0 B of new script on `/` (B2.10 unedited); no new Tab stop; nothing above the band
   moves at rest or live; every new word at least 13 px and 4.5:1 in both schemes (dark labels
   `#b9c2c5`); axe clean; LCP still text in `main`.

## Budgets

- `/`'s HTML: Ha's share at most +2.5 KB brotli as served over 28,140 B (the milestone's +6 KB,
  counted twice for the RSC payload). E23 is re-recorded with that reason and the measured figure.
- Only the shown plank's strake is in the HTML.
- The suite's count stays a multiple of 4; new checks go inside the specs this sprint rewrites where
  they can. Read shard times before the label.

## Kept checks this touches

`.crew/sprint/116/plan.md`, "Ha", "Touches", is the list, narrowed by question 1 above (B2.3, E22
and W3 stay unedited). Probe's contract mutant names every red the bare change turns before the
build, and that list is appended below as "Reds named before the build". Every retired or narrowed
assertion is named in the PR with its reason, for Lens.

## Out of scope

Any plank opening, `/#N`, the 22 faces in the HTML, the doors, the stepper (Hb); the unloft, the
proud cue, any new motion (Hc); the demo (Hd); the foot's "Newest, N" line (kept, plan Q4).

## Stop rule after the build

Quill reads the preview cold at 1440 × 900 and 390 × 664: if he can't name who drew and who
approved the newest plank, or a face's word differs from the record, or a contact link moves, Ha
reverts and Hb and Hc don't start.
