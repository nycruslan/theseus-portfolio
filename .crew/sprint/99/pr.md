## Sprint 99: Quill's demo of "How he decides"

**Goal** (from the roadmap, milestone "How he decides", its last item): read the first five seconds at every window as a hiring executive, on production against the site before the milestone, and say whether the milestone delivers.

**Size:** S, notes only. Brief: `.crew/sprint/99/brief-quill.md`. The demo: `.crew/sprint/99/demo-quill.md`.

### Outcome: the milestone delivers
- At 1440 × 900, 1366 × 625, 1024 × 768 and 390 × 664 the executive reads the name, role and lead, then five of Ruslan's Key decisions in the same first window, one per system. All five match `content/work.ts` character for character, and each is one press from its reason. At 320 × 568 the flagship's note stands alone, as the plan set.
- The foot's 97 / 83 / 14 equals `/crew`'s line and the retros.
- Better than the site before the milestone (08e16e6) at four windows, the same at 320 × 568.
- Two weak points: the decisions read as fine print (13 px links labelled "Notes" under a 17 px lead), and on phones they cost the first window: at 390 × 664 the contact links moved from y 311 to 460 and the one row of figures left it.

### How it was read
Production served ff41bde (sprint 98). Quill compared it with 08e16e6 and a local build of ff41bde (geometry within 0.1 px of production), in Playwright Chromium with SwiftShader, cold contexts, two loads per window per build, plus a throttled load at 1440 and 390. No console errors on `/`. Not verified: a real GPU, Safari, Firefox, dark mode, Calm and Off.

### Changes
Notes only: the demo, the brief, `ROADMAP.md` (the milestone is finished), and Quill's memory (three lines; 15 lines moved to `feed-and-routes.md` to keep `MEMORY.md` under 25 KB).

### Next
The next run plans the next milestone. Quill's suggestion: this week's work, legible from `/`.
