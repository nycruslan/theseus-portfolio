# Sprint 90: Iris's G31 read (recorded by Atlas from her report)

**Verdict: ship, 7.7/10.** The card and `/read` are both better than main by the rubric's first
verdict. She built fe2547d in a scratch worktree, served it on port 3391 and compared it with
production (https://theseus-portfolio.vercel.app).

## The card
- The build's `/opengraph-image` (200, image/png, 104,663 B) is byte for byte her prototype (a3).
- It keeps main's name (128) and lead (44), and adds the five named, drawn systems with each figure
  on its own row. At 600 wide it reads: name 64 px, role 22, titles 12, figures 15, labels 10.5.
  The labels shrink from main's 15 px rows: worth it, since titles and figures carry the scan.
- The tilde reads as a wave at 600 wide, and at 360 wide on a 2× screen.
- `/log`, `/ask` and `/crew` re-export the root card, as on main: right, it is the owner's card on
  every page. (Lens adds `/evals` and the five case studies, which also re-export it: a follow-up.)

## /read
- Light at 390 and 1440: each entry gains its drawing in the date slot and its figures in the meta
  slot. It costs 183 px at 390 and 181 at 1440. Drawings are 80 × 24 below 64rem, 88 × 26 from it.
- Dark: ink `#e2eae9` for the path and own stages, graphite `#a3adb1` outside, the dark pencil
  `#6a7377` for the hatch. axe is clean in light and dark at 390 and 1440.
- Forced colours, light and dark: every stroke, value and label takes CanvasText.
- Print, from light and dark: ink, graphite `#3d4549` and pencil `#878d91`, meeting G29. Entries
  don't break; the PDF stays four pages, as production's does.
- No overflow at 320.

## Scores (`design/rubric.md`)
| Criterion | Score |
|---|---|
| Design quality | 8 |
| Originality | 7 |
| Craft | 8 |
| Functionality | 8 |

Forge's two departures from her frames (88 px at 1440; pencil hatch in print) follow her written
direction and are right. No cheap changes asked.

Not verified: /read's LCP and CLS on a slow phone (Probe's B2.10 covers script and LCP), a pixel diff
of `/`, real platform unfurls. Evidence:
`/tmp/claude-0/-home-user-theseus-portfolio/2e8cef21-626c-521d-8ad7-3c47691e4fa7/scratchpad/iris90/`.
