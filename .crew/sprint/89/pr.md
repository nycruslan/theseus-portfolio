## Sprint 89: Gc, press a system and its drawing opens to full size

**Goal:** Press a system and its drawing opens to full size. This is the roadmap's next sprint in "The platform, drawn"; the crew chose it, not the owner.

**Size:** M. The contract is `.crew/sprint/89/contract.md`, checks G17 to G25. Pixel built the move and Probe wrote the checks before the build. Iris read the running build, and her two fixes are in this PR.

### What a visitor sees
- At 1440 × 900, pressing a system on `/`'s key plan grows its small silhouette into the full plate on the case study.
- It's one 500 ms move. The rest of the page cuts, so the text is readable at once.
- `/` adds 0 B of script. It's a cross-document view transition set in CSS: `@view-transition`, with each system's silhouette and its plate's elevation sharing `plate-<slug>`.
- Under reduced motion the move never starts. In Calm and Off, a 318 B inline handler on the case study skips it (and skips every exit, and every Back or Forward onto it). Every page but `/` carries a 159 B guard for a skipped transition's abort.
- Back is a plain cut and lands on `/` with the title in view.
- From 64rem wide, a case study's figures stand in the header's right third, so the plate lands in the first screen.
- The move runs only where the plate is drawn across (about 1090 px and wider) and the window is at least 768 px tall. Elsewhere the press is a plain navigation.

### Contract results
- **G17 to G21:** each of the 5 presses moves in at most 600 ms. Names are unique on both pages. Reduced motion, Calm and Off make no move. Back returns at 1440 × 900 and 1024 × 768. B2.10 is unedited, and a case study adds 477 B of inline script over main (handler and guard).
  - In `e2e/plates.spec.ts`'s G1 and G4 tests.
  - Red on main for G17 and G21's length. G18 to G20 are guards, each shown to catch a broken stand-in.
- **G22:** Lens's sprint 88 nits. In forced colours, every silhouette line is stroked in CanvasText (P5, red on main at 1440 and 390). The stale tablet comment in `app/globals.css` is corrected.
- **G23 (Iris):** "changes" as first built, 8.1, because three of five drawings settled mostly below the fold. Her two CSS fixes became G24 and G25, which she scored 8.4. Her read is in `.crew/sprint/89/review-iris.md`.
- **G24 and G25:** at 1440 × 900 every stage is above the fold. At 1440 × 700 nothing is named. Both were red on the head before the fix.
- `pnpm verify` passes. On the integrated tree, plates, particulars and keyboard pass 18 of 18.
  - Pixel ran 190 tests across 22 more specs that navigate by link, all passed, and 78 across the /work and large-font specs, all passed.
- **Fix round 1** (CI shard 2 on abc9ad7): the view-transition opt-in now renders only on `/` and the case studies, because the global one threw on the Log's pick (B5.24). This sprint's own record, the first newest one to open a chapter, set its heading 0.17 px under the fold at 320 × 568 (T37); the newest chapter record now sits 10 px closer to its chapter line on short phones. Pixel: log-*, large-font and plates specs, 175 of 175 passed. `decisions.md` 5.
- **Fix round 2** (CI shard 1 on d241e0c, B4.38 on /crew): an opted-in page handed any page it left a transition that was aborted unhandled. Every page but `/` now carries a 159 B guard that prevents only that abort, and the case study skips every transition out of itself and every Back/Forward onto itself (Lens's Forward nit). `/` adds 0 B; a case study 477 B inline. Pixel's whole-suite run: 496 passed. `decisions.md` 6.
- The suite stays at 496 tests, and no check is retired or weakened. Test titles grew to name what they now assert.

### Decisions
In `.crew/sprint/89/decisions.md`:
1. A CSS-only transition.
2. Pixel's four calls: only the elevation moves, the move runs only where the plate is drawn across, the page cuts, and Back is a cut.
3. The strip's Tab order stays as G12 set it.
4. Iris's fixes ride with this sprint.

### Not verified
- Safari.
- A real GPU and a phone.
- Chrome's back-forward cache on Back (headless reloads).
- The compact header at 24 and 28 px default fonts at 1920 wide, and in print. large-font.spec passed.
- The Vercel preview, since the cloud's proxy refuses previews.

Frames mid-move, kept in the run's git-ignored `.crew/screenshots/89/`:
- `move-1440x900-hybrid-rag-{000…500}ms.png`: the silhouette hands over to the plate in 80 ms and travels in one diagonal.
- `move-1440x900-document-ai-compact-500ms.png`: the plate lands with its stages in the first screen.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvZrrpMt4BVkHBENzSB
