## Sprint 94: the strokes ink in (Uc)

**Goal** (from the roadmap, milestone "name first, the record in its wake", Uc): in Full motion, the wake's strokes ink in from the oldest merge to the newest while the hull lofts, so the record and the ship read as one act. Then Quill's demo of the milestone.

**Size:** S. Brief: `.crew/sprint/94/brief-pixel.md` (Pixel). Plan: `.crew/sprint/91/plan.md`, "Uc". Iris's read (the stop rule): `review-iris.md`. Quill's demo: `demo-quill.md`. Probe's mutants: `mutant.md`.

### What changed
- **The inking** (`app/globals.css`, "The strokes ink in"). From the model's first `lofting` frame, each wake stroke steps from ink to pencil, then inks back in merge order, oldest first. Each stroke takes 200 ms, and their starts spread over 1 s however many strokes there are, so the last one is ink at about 1.19 s. Crests, counts, dates and captions don't change.
  - The selector is `.sheet > [data-model][data-state="lofting"] ~ .wake [data-sprint]`, inside `@supports (sibling-index())` and `prefers-reduced-motion: no-preference` / `forced-colors: none`. It's pure CSS, and `/` adds 0 B of script.
  - Before frame 1, and in `landed`, `settled`, `still`, Calm, Off, a return visit, reduced motion, print and forced colours, the strokes are ink and still. Firefox has no `sibling-index()` yet, so it gets the still wake.
  - No mark ever disappears: an uninked stroke is pencil, which on this sheet already means "not merged yet".
  - While lofting, the shown drawing's svg is at `opacity: 0.999`, so it repaints whole at rest. Without that, the patched raster under the canvas failed U15 (W11) 3 of 3 times. With it, 0 px differ.
- **The order** (`lib/wake.ts`, `components/wake.tsx`): strokes are written oldest first in their own `<g>`, so their place among siblings is their place in the record. `[data-wake]` grows by 28 B (7 B per drawing, 0 per stroke): 26,619 B of 32,768.
- **Ride-along:** Lens's nit, the stale Tab-order comment in `components/sheet.tsx`.

### Checks
- **W6 narrowed (Probe, `e2e/window.spec.ts`).** W6 said nothing in the sheet outside `[data-model]` may animate on a cold Full visit. Uc's plan calls for exactly this animation, so W6 now admits one thing: `wake-ink` on `[data-wake] [data-sprint]`. That animation is bounded by its own scheduled span, at most 1,400 ms (the build's span is 1,184 to 1,189 ms), not by load plus 2 s, which had only 200 to 400 ms of margin. Anything else animating still fails. Its CLS and LCP reads are unchanged. Four mutants are red (`mutant.md`): ink on the crests, a second animation on the strokes, a 3 s ink, and ink keyed to rest states.
- **`settled()` helpers** (`sheet`, `keyboard`, `home-door`, `live-layer` specs) now treat an `AbortError` from a cancelled animation as done and rethrow anything else. Ending the loft mid-ink cancels the CSS animations (Pixel reproduced the rejection).
- **B1.8** (`plan.spec.ts`): a comment only. Its tab opens settled, so the inking never runs there.

### Results
| Check | Result |
|---|---|
| `pnpm verify` on 0e30a2e (Atlas) | Pass |
| Full suite (Probe, port 3341; W6 at its first narrowing) | 495 of 496. T41b (`/log`, 1024 × 768, 24 px font) failed once and then passed 3 of 3 alone. The inking can't reach `/log`. |
| W6 final and mutants M1 to M4 (Probe) | W6 passes. All four mutants are red. |
| Pixel's full suite before the narrowing | 495 of 496 (W6 only) |
| Iris, stop rule (`review-iris.md`) | **Ship, 8.9** at 1440 × 900, **8.6** at 390 × 664. It reads as the record being counted out, not decoration. |
| Quill's demo at 1440 × 900, 1366 × 625, 390 × 664, 320 × 568 (`demo-quill.md`) | The milestone delivers. The name is read first in every window, and the inking reads as counting, not loading. No phone-loft follow-up. |
| Script on `/` | +0 B |

**Not verified:** feel on a real GPU (every frame here is SwiftShader), Safari 26.2+, and the Vercel preview, which this session can't reach.

### Left open
- Quill's demo: on a phone that draws the wake, nothing in the first window says whose merges they are. This rides with the tall-phone wake (Iris).
- The foot's revision line reads as crew jargon to an executive (Quill).
- U15's weight must be settled before about 29 Jan (Quill).
- No positive check that the strokes ink oldest first (Probe).
- Lens's nits, and the `/trials` 390 shift.

### Close-out
- **Lens: ship** on fad75c7, with no findings.
- `retro.json` is written, and the roadmap ticks Uc. The milestone "name first, the record in its wake" is finished, so the next run plans the next milestone.
