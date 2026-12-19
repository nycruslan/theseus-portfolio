# Doors, rings and touch on /

Moved from MEMORY.md at sprint 120. Read before a check on a door, a focus ring, a tap or a drag.

- A focus ring the design draws round another box (a `::before` round the band or the strip, Iris's Hb2) is invisible to an outline read: read it as painted, the window shot focused from the keyboard against the same shot blurred, then refocus with `focusVisible`; whole = each side 2 px thick changed along 90%+, and place = Iris's outer box to 1 px (e2e/laid-open.spec.ts `ringRead`, .crew/sprint/120/).
- A touch drag of d px scrolls about d − 15 anywhere (Chromium's slop, `TOUCH_SLOP`), so "scrolls by its distance" can't pass: compare the drag over the new thing with the same drag on plain words (Z1, sprint 120). And Chrome's touch adjustment snaps a tap beside a big link onto it (a tap on the since line opened the door's face): a "tap here opens nothing" check meets it, and the fix is the page's (a no-op `:active` makes the line its own target).
- A curved plank's box centre can lie off its path: press at the point in its fill nearest the centre (`isPointInFill` in the path's user space via `getScreenCTM().inverse()`), never the box centre (Z2, sprint 120).
- Before relying on a contract's "unedited" byte pin, read main's own CI annotation for it: E23's early-site pin was Forge's pre-fix-round read, and main was already +159 of the next sprint's 256 (.crew/sprint/120/decisions.md 4).
