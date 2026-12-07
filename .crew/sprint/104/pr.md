## Sprint 104: Quill's demo of the ship (Ed)

**Goal** (from the roadmap): the last sprint of "Every plank a sprint". Quill reads the finished
band on production as a visitor would, and checks it against what the milestone promised.

**Size:** S, notes only. No product code, no tests, no owner paths, nothing in `content/`. It
changes `.crew/sprint/104/`, `ROADMAP.md` and Quill's memory (three lines).

**Verdict** (`.crew/sprint/104/demo.md`): it holds for a visitor, with gaps.
- On a laptop every promise measured true on production (#184's build): the hull paints 839 × 211
  at 1440 × 900 (9.46% of the window, against 3.6% before), 625 × 159 at 1366 × 625 and 546 × 132
  at 1024 × 768. All 22 planks are lettered in Full and Off, the caption and key counts add up, and
  Off's wash matches the key's swatches exactly.
- The moment (81 → 103 now) plays in 1,200 ms when stepped frame by frame. In real time on
  SwiftShader the loft stalled, and the moment was skipped at every window but 320.
- **The returning visit** came 10 h 39 min after Ea: 2 of 22 seats renumbered by name. Ea's frames
  were never kept, so Quill rebuilt Ea's merge locally and kept its seat table as text. The read
  after a few days waits for 13 Dec.

**Gaps, ranked by what a visitor notices** (in `ROADMAP.md` under the milestone):
1. Phones don't get the picture (two numbers at 390, below the fold at 320).
2. Nothing tells a returning visitor what changed.
3. The moment is skipped where the loft stalls.
4. Nothing marks that a plank opens its sprint.
5. The stern's numbers scatter.
6. The key's "3 of 84" is set quietest.
7. The fallback face on cold loads.
8. The dark key's oldest swatch disappears into the background.

**Next:** the milestone is finished, so the next run plans the next one from these gaps.

**Not verified:** a real GPU, phone, Safari or Firefox; CLS, LCP, axe and script bytes weren't
rerun (they rest on #184's checks); production's state with no live feed.

Screenshots are git-ignored, in `.crew/screenshots/104/`. `prod-<window>-<full|off>-<scheme>.png`
shows each window, the `prod-moment-*-sheet.png` files show the moment frame by frame, and the
`ea-*.png` files show Ea's rebuilt baseline.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvcTgssjMazTgbTc27s
