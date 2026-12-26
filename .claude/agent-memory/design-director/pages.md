# Page-specific placement lessons (moved from MEMORY.md, sprint 90)

Iris's detail file, linked from `MEMORY.md`: lessons tied to one route's layout (`/crew`, `/log`,
the Read as page control). Each still holds; correct or delete one when its page changes.

- Below 768 Read as page leaves the bar for the drawing's band on every route with a drawing: beside the control on `/` (one row, at the band's head since Wb), alone on `/crew`, after the count line on `/log`; the owner rules on the move on sprint 31's PR (`.crew/sprint/31/review-iris.md`).
- Merge records land with the next sprint's PR, so production's `/log` leads with an "Undated" revision after every merge until the next; review it as a state, not a bug (sprint 32, decision 10).
- At rest an action belongs in the status cell, not on the list it drives: /crew's table at rest pushes Activity below the fold (sprint 37; `sheet-fits.md`).
- `/crew`'s fold is a panel-width rule: a longer job cell takes its width from the live role lines, so move the fold with the label (`< 90rem`); where a fold hides needed words, repeat them as one sentence shown only in the fold (sprint 40, must 2).
- By spec a grid item's sticky range is its grid area, but Chromium sticks it within the grid container: on `/crew` a one-row drawing stayed stuck along the keel (Probe's read, confirmed by my one-row test). The keel's drawing spans both rows (`grid-area: 1 / 1 / span 2 / 2`) for engines that follow the spec, and K7 can't tell the two apart in Chromium (`.crew/sprint/47/decisions.md`, 6).

## Moved from MEMORY.md (sprint 110)

- A move between pages must land on something the visitor has not just read: Jc lands a note on its Key decisions lead with the reason under it, not on the plate's same 13 px words (plate would be decoration; href stays `#decisions`, whose heading shows at all 20 landings); name a `display: block` text with `width: fit-content` so its capture is the words, not the column (sprint 98, `.crew/sprint/98/direction-iris.md`).

## Moved from MEMORY.md (sprint 126)

- Sprint 90's card: the corner (title block left at today's 128/44, key plan right with 160 px silhouettes), Leads beside the last row on one shared rule, no crew lettering; the three layouts I rendered and why: `.crew/sprint/90/direction-iris.md`.
- /read stays a résumé by lending its own slots: a drawing takes the date's place on the title's line, figures take the meta line under the title (sprint 90).
