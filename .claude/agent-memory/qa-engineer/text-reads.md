# Reading text as a visitor sees it

Moved from MEMORY.md at sprint 97, when that file neared 25 KB. Read before a check on shown, clipped or hidden text.

- Read truncation and overflow as painted: computed `text-overflow: ellipsis` is inert where `overflow-x` is visible (the Log keeps the sheet's rule), and a visually hidden table head's cells report boxes past 320 px inside their clipped 1 px box; cut each box by its clipping ancestors (.crew/sprint/30/).
- A word check over an element's whole `textContent` misses words in adjacent links: the bar reads "WorkCrewLog", so `/\bcrew\b/` never matched and B5.1's "no Crew in the bar" passed with Crew in it; count per text node with a TreeWalker (.crew/sprint/31/, the merge with #77).
- Find a line with no hook by its fixed words, innermost element, skipping script, style and template: Next's flight scripts carry the page's text too, so a body-wide count doubles it (.crew/sprint/32/, B5.14).
- Bare `checkVisibility()` calls an element at `visibility: hidden` or `opacity: 0` shown: read "shown" with `{ opacityProperty: true, visibilityProperty: true }`, since a held line (the Log's hint since sprint 59) hides by visibility.
- innerText keeps a visually hidden span's words (the 1 px clip), so it can't read a fold: e2e/foot-record.ts's paintedText cuts each text node's ranges by every clipping ancestor (overflow, `clip`, an inset clip-path) for the shown text and its lines, and `locator.ariaSnapshot()` (ariaText) gives the accessible text that must keep the folded words (K2, .crew/sprint/97/).
