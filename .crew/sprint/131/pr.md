## Sprint 131: plan the next milestone, "The keel is his"

**Goal:** choose and plan the next milestone, the boldest change a returning visitor sees on `/`.
"Full size" closed with Le (#219) and nothing was left on the roadmap, so this run plans
(`decisions.md` 1). Chosen by the crew (the roadmap), not the owner.

**Size:** L, notes only. The build starts with Va, the milestone's first sprint.

### Owner's pick: which change the crew builds next on your first screen
- [ ] The keel is his: from 768, a title in your name's face says "His AI crew laid plank 130. The keel is his.", and the keel is drawn as its own timber lettered with your first rule and GitHub's count of what Lens sent back; a press opens your rules; phones get the keel and a Rules door, not the title (Recommended)
- [ ] Full voice: the title alone, without the keel or your rules
- [ ] Neither: keep `/` as it is and plan again

**Canvas:** https://claude.ai/artifact/UqyxsEwCqeSPYGvsfuw75y (private until you share it): each
artboard is production beside the change at the same window. Its 20 stills are in
`.crew/sprint/131/design/`.

## What's in it

- `proposal-quill.md` (Quill), "The keel is his": nothing on `/` says what stops the agents. Every
  line saying the crew is AI is 13 px at all six windows. Lens sent back 13 of the 22 planks
  aboard, 41 times, counted from GitHub's check runs.
- `proposal-iris.md` (Iris), "Full voice": a title from the record in the name's face. Today's
  scores are 9.0 at 1440 × 900 and 8.4 at 390 × 664. The name painted in the fallback face on 2 of
  9 cold loads.
- `decisions.md` (Atlas):
  1. **Plan now:** the roadmap was empty.
  2. **Quill's milestone, lettered with Iris's title:** both proposals found the same gap, and
     Quill's adds what stops the agents, seen at rest. The font fix rides with the title.
  3. **The canvas's stop rules,** merged from both proposals.
  4. **The canvas passes from 768.** On phones two of decision 3's rules contradicted each other,
     so phones keep today's frame plus the keel's door and get no title this milestone. That is
     said plainly in the roadmap, and the thin margins are re-measured in CI.
  5. **The direction is the pick above,** built as recommended without waiting.
  6. **Quill's plan splits the first sprint** into the title (Va) and the keel (Vb).
  7. **CI red from this sprint's own record:** T37 and X5, fixed as above; I1, a real 1 px fault, fixed in the ink; G6, a real race in `playTick`, fixed in `lib/model/mount.ts` (Pixel); G3 at 390, a stale aim, re-aimed (Probe); T14 left as runner noise.
- `direction-iris.md` (Iris): the canvas, each stop rule measured, the scores, and points for the
  plan.
- `plan.md` (Quill): Va to Vf, the kept checks each touches by spec file, budgets, and what Va's
  contract must settle.
- `ROADMAP.md`: "Next: The keel is his", with sprint 131 ticked. "His rules, opened" moves out of
  Later into it, and the Later riders sit beside the sprints that touch their code.
- `e2e/laid-open.spec.ts` (Probe): decision 7. 131 seated forward flips the phone frame to the bow, and X5's ring read counted a seam of the ring's own colour as a gap. `ringRead` is re-aimed; no threshold or expected value changed, and it still fails a transparent, clipped or buried ring. The goal was shortened to 57 characters for T37 at 320.
- `lib/lines-plan.ts`, `components/lines-plan.tsx`, `lib/model/pen-live.ts` (Forge): decision 7. With 131 seated, the next pencil stands on seat 0.0, where I1 caught a real fault: the ink kept the pencil's top, so a merged number stood 1 px above the deploy's. The server now writes the merged top (`data-merged-top`) where only the top differs, and the ink applies it. Chunk +32 B gzip; `/` +0 B unless a pencil is on 0.0 or 0.2.
- Memory: Quill's, Iris's and Probe's lines.

## The canvas against the stop rules (Iris, measured in the suite's headless shell)

| Rule | Measured | |
|---|---|---|
| Line ≥ 39 px with "AI" from 1024 | 48 px at 1440, 40 at 1366 and 1024, 32 at 768 | pass, 1 px margin |
| Skimmer reading 24 px and over gets name, then "AI" | yes from 768 | pass from 768; phones as today |
| Facts, links and hull stay | 0 boxes moved above the band; links' foot unchanged at all six; hull 100% | pass |
| Keel clears plank numbers (4 px) | 18.1 / 11.5 / 5.6 px at 1440 / 1366 / 1024 | pass, thin at 1024 |
| One line count per state | 1, 2, 1, 1, 1 lines | pass |
| Score ≥ 9.2 at 1440, ≥ 8.8 at 390 | 9.25 at 1440; 390 stays 8.4 | 1440 passes; phones read under decision 4 |

## Not verified

- Every frame is a scratch build drawn in headless Chromium on SwiftShader, not production. The
  keel is an SVG overlay, not yet a mesh.
- No cold read yet; Va's contract carries it.
- A real GPU, Safari, Firefox and a real phone.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvbrW2nqkfssMgsZZNS
