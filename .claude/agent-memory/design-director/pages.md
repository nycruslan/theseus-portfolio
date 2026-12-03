# Page-specific placement lessons (moved from MEMORY.md, sprint 90)

Iris's detail file, linked from `MEMORY.md`: lessons tied to one route's layout (`/crew`, `/log`,
the Read as page control). Each still holds; correct or delete one when its page changes.

- Below 768 Read as page leaves the bar for the drawing's band on every route with a drawing: beside the control on `/` (one row, at the band's head since Wb), alone on `/crew`, after the count line on `/log`; the owner rules on the move on sprint 31's PR (`.crew/sprint/31/review-iris.md`).
- Merge records land with the next sprint's PR, so production's `/log` leads with an "Undated" revision after every merge until the next; review it as a state, not a bug (sprint 32, decision 10).
- At rest an action belongs in the status cell, not on the list it drives: /crew's table at rest pushes Activity below the fold (sprint 37; `sheet-fits.md`).
- `/crew`'s fold is a panel-width rule: a longer job cell takes its width from the live role lines, so move the fold with the label (`< 90rem`); where a fold hides needed words, repeat them as one sentence shown only in the fold (sprint 40, must 2).
- By spec a grid item's sticky range is its grid area, but Chromium sticks it within the grid container: on `/crew` a one-row drawing stayed stuck along the keel (Probe's read, confirmed by my one-row test). The keel's drawing spans both rows (`grid-area: 1 / 1 / span 2 / 2`) for engines that follow the spec, and K7 can't tell the two apart in Chromium (`.crew/sprint/47/decisions.md`, 6).
