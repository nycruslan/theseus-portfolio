# Type: fonts, faces and glyph fixes (moved from MEMORY.md, sprint 126)

Iris's detail file, linked from `MEMORY.md`: lessons about the page's faces and their loading. Each still holds.

- Fonts for CLS 0: `next/font/google` with `display: 'optional'`, preload and the fitted fallback; Chrome holds first paint for a preloaded optional font, so the real face paints first on a normal line and the fallback stays, honestly, on a slow one (sprint 22).
- The root `not-found.tsx` is in every route's tree, so a font it imports ships everywhere: the display face loads only where `/`, `/read` and `/log` set it, and a condensed 404 head would need a route-level not-found (Lens's nit on #77).
- No code face: quotes from files are set in the text face at `--step-sm` under a 1 px rule, since a system mono stack would be the one face outside the Sofia family and differ by OS (`.crew/sprint/47/placement.md`).
- Fix one glyph with a one-glyph @font-face (unicode-range) first in the stack, never a span: a span splits the text node verbatim checks read (plates G1), and a span set larger than its line gets a forced-colours backplate its font's full height that erased the line above (the tilde, sprint 88).
- Sofia Sans Extra Condensed's R carries about 0.043em of left bearing, so a display name over a rule from the same edge looks indented (6.5 px at 150 px): hang it with `text-indent: -0.04em`, which leaves the h1's box where box checks read it (`.crew/sprint/92/review-iris.md`).
- A number set at display size takes proportional lining figures: Va's 48 px title in tabular figures read "1 3 1", its box 79.5 px against the canvas's 65; a swap that writes new nodes moves no existing box, so tabular buys no CLS there (sprint 132 early look).
- A film backdrop behind display type over the band is a knockout: Va's title film erased 91 px of the settled 3D sheer at 1024 × 768 live, glyphs 2 px from it, while the 2D cleared by 15 px. End a backdrop at the glyphs' baseline and read a title's clearance in settled Full and Calm, never in the 2D alone (sprint 132 early look).
- Since sprint 132 the display face ships one weight, 700 (latin woff2 40,336 to 15,884 B, for the font rider), so any new use of it is set at 700: Detail A's boxes moved from 600 and grew 2 to 4 px a box, with no wrap change at 320 or 390.
