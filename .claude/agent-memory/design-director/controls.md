# Controls, marks and forced colours (moved from MEMORY.md, sprint 102)

Lessons from sprints 27 to 44 about controls, small marks and forced colours, one line each with the reason.

- A scripted-only control whose home differs by width gets a server-rendered slot at its size in each home, one shown by CSS: CLS 0, hidden buttons no Tab stops. A content-sized slot moved Read as page when the buttons arrived (sprints 27 and 44).
- In forced colours Chromium paints a Canvas backplate behind text, so a button filled with Highlight needs `forced-color-adjust: none`, and then its `outline-color` too, or the ring takes the author's ink (sprint 27).
- A canvas pick borrows the site's link grammar, ink and a heavier line on hover with a pointer cursor; never copper (live only), a tooltip card or an accent (sprint 33, 4).
- A status word beside a control must not use the control's verb: "Paused" beside "Pause updates" read as the visitor's own pause, so it became "Between sessions" (sprint 35, 1.7).
- A control beside text of varying length goes at the row's end, top-aligned, with the text's first line centred by `padding-top: calc((H - 1lh) / 2)`, so a content update never moves it (sprint 35).
- Forced colours drop `box-shadow`, so a box drawn with inset shadows (an open table row) vanishes there; draw it with borders or an outline in CanvasText (sprint 30).
- A CSS dot drawn as a border needs whole pixels: 7 px with a 3.5 px border rasterises as a ring; use 8 px with 4 px, as `/crew`'s Working dot does (sprint 34).
- axe in forced colours flags `.da-gateway` (Detail A) `color-contrast` on production itself; judge a sprint's forced-colours axe against production's (sprint 34).
