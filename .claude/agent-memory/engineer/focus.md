# Focus and scrolling under the sticky bar

Moved here from MEMORY.md in sprint 109, when it neared its 25 KB load limit. One line each, with
the reason.

- `html`'s scroll padding equals the sticky bar's height in the bar's own unit (`max(52px, 2.75rem + 1px)`, `3.5rem` from 1024 for `lg:h-14`), and so do the sticky tops under it (/crew's drawing `3.5rem + 16px`, the trials' side `max(52px, 3.5rem) + 32px`): a px copy of a rem height is right at 16 px and leaves 14 to 42 px under the bar at 20 to 28 (`.crew/sprint/81/`). A target lands flush under the bar; `.keel h2`'s scroll-margin-top adds its 2 px rule, padding and 16 px, so `/crew#keel` lands 16 px under the bar, where the drawing sticks (`.crew/sprint/48/`).
- Focus scrolling counts the border box, not the ring (2 px outline, 2 px offset), so a link Shift+Tabbed onto at the padding's edge hid its ring's top under the bar at every font: `:focus-visible` carries `scroll-margin-top: 4px` and `#main:focus` takes it back to 0, or the skip link's landing moves 4 px. A plain Tab walk rarely shows it; scroll a link 6 px under the bar, focus the next with `preventScroll`, then Shift+Tab (`.crew/sprint/81/`).
