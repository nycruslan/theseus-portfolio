## Sprint 98: the call, traced to its reason (Jc)

**Goal** (from the roadmap, milestone "How he decides", Jc): a press on one of his notes on `/` carries that line to its own lead in the case study's Key decisions, by a cross-document view transition in CSS.

**Size:** S, one builder (Pixel), with Iris's first call and Probe's checks. Contract: `.crew/sprint/98/contract.md` (J10 to J13). Iris's call: `.crew/sprint/98/direction-iris.md`. Pixel's spike: `.crew/sprint/98/spike-pixel.md`. Decisions: `.crew/sprint/98/decisions.md`.

### What changed
- **Where it lands (Iris's call):** on the pressed note's own lead in Key decisions, its reason right under it, at today's href `/work/<slug>#decisions`. The plate's note would repeat the same words with the reason still 700 to 1,000 px below, and one of the five leads isn't on the drawing at all. All 20 landings (5 leads × 1366 × 625, 390 × 664, 1440 × 900, 1440 × 790) are in the first window.
- **The move:** 400 ms on Gc's curve, with Gc's 80 ms handover and film. Only the hovered or focused note on `/` carries a name (`--note`, `components/notes.tsx`, `components/key-plan.tsx`, `lib/notes.ts`); on the study the matching `li.point > strong[data-noted]` carries it, at `width: fit-content` (`app/work/[slug]/page.tsx`, `app/globals.css`, "His call lands").
- **The reason waits for its lead** (Iris, mid-build): it fades in from 300 to 400 ms, so the settling lead never reads into its own reason.
- **Where it plays:** where the plate runs across, at least 48rem tall and 65em + 82px wide. Everywhere else, and with reduced motion, Calm or Off, it is the plain navigation it was. A title press still plays Gc's plate move and carries no note.
- **The study's first frame waits for its parse, at those windows only** (`rel=expect`, media-scoped): Chromium scrolls to `#decisions` only once parsing ends, and without the wait 19 of 25 presses flew the lead to where it sits unscrolled. Median FCP moved within noise (`spike-pixel.md`). **Lens:** this logs a Chromium console warning on each study load at those windows ("Did not find element expected to be parsed…"); `decisions.md` 4 says why. Please weigh it.
- At rest nothing moves: the study matches the page without Jc's styles to 0.001 px at 1440 × 900, 1440 × 790 and 1920 × 1080. `/` adds 0 B of script. No `content/` edits, no owner paths.

### Checks
- **New:** J10 (the pair), J11 (lands in the first window; a guard, green on main), J12 (plays where Gc's plays and nowhere else, ends by 400 ms, the lead in the window when the move is ready), J13 (CLS 0 on `/` through hover and focus), in `e2e/home-notes.spec.ts`. J10 and J12's note moves were red before the build.
- **Rewritten:** G18's `WORK_ALSO_NAMED` (`e2e/plates.spec.ts`) lists the noted lead and its reason, which now carry names on a study. J10 holds that only the matching lead is named.
- **Retired:** none.

### Results
| Check | Result |
|---|---|
| `pnpm verify` on the integrated tree | passes |
| `e2e/home-notes.spec.ts` and `e2e/plates.spec.ts` on Pixel's build (J1 to J13, G1 to G25) | 15 passed |
| Iris on the motion (frames 0 to 400 ms at 1440 × 900 and 1440 × 790, a real-time recording) | ship |
| The full suite, CI on 908801f (four shards) | passes |
| Lens on 908801f | ship, 4 nits (follow-ups in `retro.json`); accepted the console warning |

### Not verified
Motion on a real GPU or phone (the cloud renders in software), and Safari, which lacks `rel=expect`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvbYYoDScQ51NuympTn
