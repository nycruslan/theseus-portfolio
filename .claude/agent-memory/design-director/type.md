# Type: fonts, faces and glyph fixes (moved from MEMORY.md, sprint 126)

Iris's detail file, linked from `MEMORY.md`: lessons about the page's faces and their loading. Each still holds.

- Fonts for CLS 0: `next/font/google` with `display: 'optional'`, preload and the fitted fallback; Chrome holds first paint for a preloaded optional font, so the real face paints first on a normal line and the fallback stays, honestly, on a slow one (sprint 22).
- The root `not-found.tsx` is in every route's tree, so a font it imports ships everywhere: the display face loads only where `/`, `/read` and `/log` set it, and a condensed 404 head would need a route-level not-found (Lens's nit on #77).
- No code face: quotes from files are set in the text face at `--step-sm` under a 1 px rule, since a system mono stack would be the one face outside the Sofia family and differ by OS (`.crew/sprint/47/placement.md`).
- Fix one glyph with a one-glyph @font-face (unicode-range) first in the stack, never a span: a span splits the text node verbatim checks read (plates G1), and a span set larger than its line gets a forced-colours backplate its font's full height that erased the line above (the tilde, sprint 88).
- Sofia Sans Extra Condensed's R carries about 0.043em of left bearing, so a display name over a rule from the same edge looks indented (6.5 px at 150 px): hang it with `text-indent: -0.04em`, which leaves the h1's box where box checks read it (`.crew/sprint/92/review-iris.md`).
