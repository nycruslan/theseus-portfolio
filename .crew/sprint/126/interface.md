# Sprint 126 (Lb2): the phone's frame, the hooks the chunk and the checks read

Forge's interface, settled before the build so Pixel can frame the chunk to it and Probe can write
the PF checks against it. Earlier hooks stand unchanged (Ha's face, Hb's faces and doors, Hc's
unloft, La's band form from 1024). Everything here is below 768 only, on `/`; nothing changes from
768 up, and `/crew`, `/log` and `/read` are untouched.

## The frame rule: `lib/phone-frame.ts`

`frameEnd(seat: string | undefined): "stern" | "bow"`, the contract's rule word for word (committed
with this file). The chunk imports it from there and uses no other rule. Counted on this head: 12
seats frame the stern and 10 the bow, not the contract's 11 and 11 (stern: 0.0, 0.1, 1.0, 1.1, 2.0,
2.1, 3.0, 3.1, 4.0, 5.0, 5.1, 6.0; 4.1's centre is 0.530 of the length). Along `ORDER`, read as a
cycle, the end changes on 14 of the 22 merges, as the contract says.

## The frame hook: `data-frame` on `main > [data-plan]`

- **Values:** `stern` or `bow`, always written on the sheet's `[data-plan]` (never on `/read`'s,
  `/crew`'s or the Log's).
- **Rendered by `LinesPlan`** (view `sheet`) from `frameEnd(pencil?.seat ?? newest)`, its own
  `pencil` and `newest` props, so `renderToStaticMarkup(<LinesPlan … />)` carries it and an E1-style
  laid drawing frames itself. The seat is the contract's: the pencil's while the sheet draws one,
  else the newest merged plank's (`components/sheet.tsx`'s `seat`), which with the feed down is the
  newest record's.
- **Read once:** the server writes it and nothing rewrites it. The chunk reads it, never sets it.

## Why the band's scroller is not the drawing's parent

The brief asks for three things the DOM can't give at once with one native scroller:
- the door inside the scroller (Quill's spike: a sibling link over it blocks swipes, and the arrow
  keys scroll only the focused element's own scroll chain);
- the door where Tab and a screen reader meet it today, after the five notes and the strip and
  before Case studies (Probe's pinned walk; F7's accessibility-tree order; the h1 read first);
- `[data-plan]` and `[data-model]` as main's first children, which 130 reads across `e2e/` select
  (`main > [data-plan]`, `main > [data-model]`), with F7 pinning main's children.

A scroller that contains the drawing has to sit where the drawing does, at main's top, so its door
would be read and tabbed before the name. So the scroller sits where the door does, in the title
block's sky, and the drawing and the canvas follow its scroll by a CSS scroll timeline. No script
runs for it, the door keeps its place, box and name, and main's DOM keeps every child it has.

## The scroller: `main > header [data-pan]`

- **The element:** a `div[data-pan]` in `.title-sky`, after the crew line, wrapping the phone's door:
  `.title-sky > [data-pan] > a.face-door`. It replaces the door as the sky's last child. It renders
  wherever the phone's door does (none before any merge).
- **Shown** (laid out, scrollable) only below 768 where the ship stands between the notes and the
  strip: the subgrid layout, which holds at every W8 window. Elsewhere it is `display: contents`,
  so the door inside it is as it was: hidden from 768, and in a short phone window, where the ship
  follows the links, the sheet's own door after the title block is the one shown, as today. That
  window keeps the served frame and has no swipe (follow-up below).
- **Its box:** the band's full width (the window's), from `[data-plan]`'s top to the strip's foot,
  the door's box today. `overflow: auto hidden`, no scrollbar, `overscroll-behavior-x: contain`.
- **Its range:** with W the band's width, the hull is drawn 1.5 (W − 48) long, its stern 20 px from
  the content's left and its bow 20 px from its right, so the content is C = 1.5 W − 32 wide and the
  range is R = C − W = 0.5 W − 32: 163 px at 390, 128 at 320, 183 at 430. The stern frame shows
  0 to 0.72 of the length at 390 and the bow frame 0.28 to 1.
- **The served end without script:** `stern` lays it out left to right, `scrollLeft` 0 at load;
  `bow` lays it out right to left (`direction: rtl`, its content `ltr`), so the browser opens it at
  its right end, `scrollLeft` 0 there and −R at the stern. So `scrollLeft` is negative in a bow
  frame, as Probe asked: **the offset from the left** is `scrollLeft` for `stern` and
  `R + scrollLeft` for `bow`, and the contract's "0 for stern and scrollWidth − clientWidth for
  bow" is that offset. The direction is set from the hook
  (`main:has(> [data-plan][data-frame="bow"]) [data-pan]`), so it follows a hook that changes after
  load as long as the band hasn't been scrolled.
- **The door inside it:** `[data-pan] > a.face-door`, `position: sticky` at both edges, so its box
  is the band's top to the strip's foot across the band's full width at every scroll, to Z1's
  0.5 px, and its cue and its "Open D" stay where they are. It is the one Tab stop over the
  ship (the scroller has a focusable child, so Chrome makes it none). With it focused, → and ←
  scroll the scroller natively, with or without script; Enter opens D's face. A swipe that starts
  anywhere on it scrolls the band, a tap opens D's face, and a vertical drag scrolls the page.
- **While a face is open** the door goes as today (`display: none`), and the scroller stays laid
  out with its range, so a cut set while the face is open holds when it closes.
- **Its timeline:** `scroll-timeline: --pan inline` on `[data-pan]`, with `timeline-scope: --pan` on
  main. Progress 0 is the served end (the start of the inline axis, the right in a bow frame), 1
  the other end.

## What follows the scroller

- **One length, `--pan-x`** (a registered `<length>`, inherited), on `.sheet > [data-plan] >
  .plan-narrow` and on `.sheet > [data-model]`, runs on the scroller's timeline from the served
  frame's 0 (stern) or −R (bow) to the other end's. `.sheet` is an inline-size container below
  768, so R is `50cqw − 32px` (Pixel on 62ec17e: a translate on `.plan-narrow` itself made it a
  stacking context and sank the numbers under the canvas).
- **The 2D:** `.plan-narrow`'s `svg` children take `translate: var(--pan-x) 0`, and its shown
  spans fold it into their own centring translate. `.plan-narrow`'s own box never moves, so read
  the frame by the drawing's outline (`.ln-outline`), not by `.plan-narrow`. `[data-plan]` keeps
  its box and its `overflow: clip`; the page's `scrollWidth` never grows.
- **The canvas:** `[data-model]` stays where it is, main's child after `[data-plan]`, its box the
  band's grid area (the band and the 12 px of air over it, 138.7 px tall at 390 × 664) with
  `overflow: clip`. Its `canvas` and `svg` children take `translate: var(--pan-x) 0`, and
  `.model-number` folds it into its centring. **For the chunk:** lay the canvas on the drawing's
  layout box, not its painted one (the svg's `getBoundingClientRect()` includes the pan). The
  canvas may be the content's width, C × the band's height, and is cut by `[data-model]`'s clip.
  Nothing redraws on a scroll.
- **Without scroll timelines** (a browser without `timeline-scope`): the translate is the served
  frame's (0, or −R for `bow`) and the band doesn't pan. Chromium 156, the suite's, has them;
  Safari ships them from 26 and Firefox from 159.

## A face's cut (Pixel, check 5)

With the chunk, opening a face whose `frameEnd(seat)` isn't the band's current end sets the
scroller's `scrollLeft` once, with no animation: to the stern end `scrollLeft` 0 in a stern frame
or −R in a bow frame, to the bow end R or 0. Nothing else scrolls it, and no poll, feed change or
merge rewrites `data-frame`.

## The 2D below 768 (Iris's direction, `direction.md`, governs the detail)

- **The drawing:** `.plan-narrow` drawn 1.5× (its box 1.875 (W − 48) wide), the stern on station 0
  at x 20 in a stern frame and the bow on station 10 at W − 20 in a bow frame. The band
  (`[data-plan]`) keeps the height it had (126.7 at 390 × 664, 104.4 at 320 × 568), with the
  outline's box centred in it.
- **No station figures, no led-out tier, no makers' marks** on the phone's drawing: the server
  draws no `.plan-figure` there.
- **The numbers** (the newest's, the pencil's during a run; every other plank's span is
  `.plan-quiet`):
  - **On its plank:** `.plan-plank.plan-middle` at `numberX`/`numberY`. Where the 34 × 19 box
    must move to keep 2 px inside the outline (0.1 and 0.2 down, 3.3 and 5.2 up), its `top` is
    `max(A%, calc(L% + 10.5px))` or `min(A%, calc(H% - 12.5px))`, so the move is the least at
    every width. Every other span keeps a plain `N%`.
  - **In a pocket** (0.0, 1.0, 2.0, 3.0, 4.0, 5.0, 5.1 at 0.12 of the length; 6.1 at 0.95; 6.0 at
    0.20 on the band's foot): `.plan-plank.plan-middle.plan-dot` anchored at the pocket's point.
    The stylesheet centres the box 4.5 px under it, between the outline and the band's foot.
    6.0's carries `.plan-deep`: centred 4.5 px over the foot's point, its outer edge 4 px over the
    foot. With it come `path.ln-leader[data-lead=seat]`, from the dot to the anchor (the box covers
    its end), and `circle.ln-dot[data-dot=seat]` (2.5 px across at 320).
  - **The box:** the newest's boxed (`data-boxed`), the pencil's dashed during a run, filled to its
    1 px outline. The newest's plain number during a run sits on a 2 px film chip and gives way
    (quiet) where its figures come within 8 px of the pencil's or share its pocket.
- **The ring:** while the phone's door has focus, `.sheet::after` draws the ring round the band,
  2 px out above and below and 2 px in at the window's edges. The door's own `::before` ring is off
  there.

## Follow-ups, not in this sprint

- A short phone window (the ship after the links, landscape phones) keeps the served frame with no
  swipe: its door is main's own child, which F7 pins, and making that door the scroller would clip
  its ring.
