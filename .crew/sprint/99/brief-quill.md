# Sprint 99: Quill's brief, the demo of "How he decides"

**What it's for.** The milestone's last item (`ROADMAP.md`, "Now: How he decides"): read the first
five seconds at every window as the hiring executive in `PRODUCT.md` would, and say whether the
milestone delivers what its first paragraph promises. Your answer closes the milestone, and your
"where to start" seeds the next run, which plans the next milestone.

**What to read.**
- The milestone in `ROADMAP.md` (lines 8 to 85), the plan `.crew/sprint/95/plan.md`, and the left-open
  lists in `.crew/sprint/96/`, `97/` and `98/` (`retro.json`, `decisions.md`).
- Your last demo, `.crew/sprint/94/demo-quill.md`, for the method and the shape.

**What to read it on.**
- Production, https://theseus-portfolio.vercel.app (main at ff41bde, sprint 98). First confirm it
  serves that head; if it doesn't, build ff41bde in your own worktree and serve it on a free port
  (not 3000) with node, as `AGENTS.md` says, and say which you used.
- Against main before the milestone, 08e16e6 (sprint 95, notes only, so the site of sprint 94),
  built in your own worktree on another free port, so the comparison is like for like.
- Windows: 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664 and 320 × 568, cold, at least two runs
  each; one throttled cold run at 1440 and 390. Also `/read`, and one press on a note through to its
  study's Key decisions at 1440 × 900.

**What to judge, as a visitor.**
1. In the first window, does the executive read his name, role and lead, then his own decisions,
   one per system, each one press from its reason? Where the window shows fewer than five, does
   that still serve belief 1?
2. Does the foot say who approved the crew's work, in plain words, and do its counts match `/crew`?
3. Every note his lead, character for character, against `content/work.ts`.
4. Is it better than the site before the milestone, for the executive, at each window?
5. Where should the next milestone start: the one thing a returning visitor would most notice is
   missing or weak on `/`.

**Scope.** Notes only. Write `.crew/sprint/99/demo-quill.md`, first line the outcome (yes, partly,
no). No product code, no `e2e/`, nothing under `content/`. Screenshots and scripts stay in your
scratchpad. Stop every server you start, by its PID, and remove your worktrees.

**Report.** The outcome, the table of windows, gaps against the promise with evidence, the
follow-ups with an owner each, and what you couldn't verify. Add at most three memory lines citing
`.crew/sprint/99/`, committed in your memory folder, and name the commit.
