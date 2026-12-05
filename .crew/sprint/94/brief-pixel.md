# Sprint 94 (Uc, S): the strokes ink in — Pixel's brief

**What it's for.** `ROADMAP.md`, "Now: name first, the record in its wake", Uc; the plan is
`.crew/sprint/91/plan.md` ("Uc"). Principle 4's moment: a hiring executive who lands on `/` in Full
sees the crew's record (the wake, `components/wake.tsx`, `lib/wake.ts`) ink in, oldest stroke to
newest, in about 1.2 s while the hull lofts, so the record and the ship read as one act.

**The outcome, and how it's checked.**
1. In Full motion, when `[data-model]` goes to `data-state="lofting"`, the wake's strokes (the
   per-sprint marks, `[data-sprint]` in the wake's svg) ink in from the oldest to the newest over
   about 1.2 s. Crests, counts, dates and the caption stay drawn throughout: only the strokes ink.
2. Before the model has a state (frame 1 not drawn yet) the strokes are drawn, so a visitor whose
   3D never loads, or whose WebGL is refused, sees the whole record and nothing ever hides.
   Choose how to avoid a flash (drawn, gone, ink in) and say what you chose: e.g. the strokes hide
   only from `landed`, or the ink is a draw-on via stroke-dashoffset that starts from the state.
3. Calm, Off, `prefers-reduced-motion: reduce`, a returning visit that opens `settled`, print and
   forced colours: the strokes are fully drawn and still. No animation is ever left half-done when
   the model goes straight to `settled`/`still` (skip, Calm switched mid-loft).
4. It's CSS only, keyed to the state the 3D chunk already sets: `/` adds 0 B of script (B2.10; the
   existing budget checks in `e2e/` measure it). If you can't key it without a byte of script on
   `/`, stop and report: the stop rule cuts the inking.
5. The order (oldest first) comes from data the server already renders (e.g. a per-stroke
   `style="--i:N"` or the existing order), not from script. Mind the wake's HTML weight
   (`[data-wake]`, U15's 32 KB budget, crossed near 29 Jan): add as few bytes per stroke as you can
   and report the delta at 91 strokes.

**Files you own:** `app/globals.css` (the wake's and the model's rules), `components/wake.tsx`,
`lib/wake.ts` if needed. Precedent to follow: the plan's planks keyed to `[data-model]` state at
`app/globals.css` ~910–1040, and the reduced-motion block beside it. Read `.crew/STATE.md` and
`.crew/sprint/93/decisions.md` first; the wake's geometry rules there don't change.

**Out of scope:** any change to the wake's geometry, lettering or what it draws; the tall-phone and
768–1023 wake (follow-ups); `e2e/` (Probe's; the existing suite stays green). Ride-along you may take
since you're in `components/sheet.tsx`'s neighbourhood only if it's trivial: Lens's nit, the stale
Tab-order comment at `components/sheet.tsx:107`.

**Proof.** `pnpm verify` passes. `PLAYWRIGHT_PORT=3317 pnpm test:e2e` passes (or report exactly what
fails, with output). In a real browser at 1440 x 900 (Full, a cold context): screenshots at the loft's
start, middle and end showing the strokes inking oldest first; and one each in reduced motion and Calm
showing the whole wake still. Screenshots go in `.crew/screenshots/94/` (git-ignored). Run your own
server on a free port with node itself and kill it when done.

**Report:** the outcome line, what you built, the selector chain and why, how the flash is avoided,
the byte delta on `[data-wake]` and on `/`'s script, the commands and results, screenshots' paths
and what each shows, and up to three memory lines (cite `.crew/sprint/94/`). Commit on the branch
`sprint/94-the-ink` in this checkout (`/home/user/theseus-portfolio`); don't push.
