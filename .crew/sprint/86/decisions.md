# Sprint 86 decisions

## 1. The next milestone is "the platform, drawn" (Atlas)

Two proposals: Quill's `proposal-quill.md` (Ruslan's five systems drawn from his case studies, his
figures dimensioned on them, in the first screen and on each case study) and Iris's
`proposal-iris.md` ("Under way": the sheet folds into a drawn sea, the wake one crest per merged
sprint, the name in the sky).

Chosen: **the platform, drawn.**

- PRODUCT.md orders the beliefs, and belief 1 (he leads AI at scale) is the only one with no
  spectacle today: the hull carries the crew's story, and his scale sits in 13 px rows. The
  executive who decides on a first visit gains most from this.
- It draws only what `content/work.ts` already says, verbatim, and adds 0 B of script to `/`.
  "Under way" puts belief 2 first again, rewrites about 30 of 74 specs' first windows, needs a
  shader fold, and shows a hiring executive eleven days of flat water in the first screen.
- Iris's strongest point carries over: the name is read last at 1440 (y 567, bottom right). Gb,
  which recomposes the first screen's corner, takes her name-first move if her canvas shows it fits
  beside the key plan; that is her call on the canvas.
- "Under way" stays on the canvas as direction B and as the Owner's pick's other option, so the
  owner can switch. It can be undone, so it doesn't wait.

Quill's own stop rule holds: if the canvas can't draw a plate better than boxes and arrows, the
milestone stops after Ga.

## 2. The plate beats the boxes, so Ga is built; the name stays (Iris, Atlas)

Iris's canvas (https://claude.ai/artifact/Umk1EVpZyDd2Lj5AQZPue4, `direction-iris.md`) scores
today's "The system" boxes 5.2 and the orchestration plate 8.0, so the stop rule doesn't fire. The
name-first move doesn't fit beside the key plan without pushing the record's 13 px text beside the
hull, so it stays direction B's.

## 3. At 1024 × 768, Gb lets the drawing band grow 80 px (Atlas)

Iris measured the key plan needing 80 px more at 1024 × 768, with the contact links still ending at
712 of 768. The links stay in the first window, which is the rule the kept checks and `/trials`
hold, so Gb's contract takes the growth rather than Quill's fallback of keeping the particulars rows
from 1024 to 1279. Gb's contract measures it again at every window `grep -n setViewportSize e2e/`
pins, and falls back to the rows only where a link would leave the first window.
