# How I measure, prototype and review: the recipes behind MEMORY.md's one-liners

Iris's detail file, linked from `MEMORY.md`. Tooling that worked, with the traps it hit. Correct an
entry when the toolchain changes.

## Measuring and reviewing

- Measure fits in the browser CI runs: the revision `@playwright/test` pins (1.64.0 → headless shell 1248, Chromium 156; check `--version`), launched through `@playwright/test`. My Wb call came from a stray `playwright` package on shell 1243 (153) checked against Chrome 153, the same engine twice, and Forge found 393 × 659 10 px out in CI (sprint 44).
- To review a PR's build without its preview: `git archive <sha>` into the scratchpad, `pnpm install --prefer-offline`, `node node_modules/next/dist/bin/next build`, then `next start` with `CREW_FEED_URL` on a small server serving `e2e/fixtures/crew/live.json` with fresh times and `current.sprint` 999, and poll until "drawing now" appears (sprint 43 review). Drive it with that copy's own `@playwright/test` (`createRequire` on its `package.json`), so the browser is the one CI pins (sprint 44 review).
- To prove a phone-only sprint left everything else alone, pixel-diff the first window of a base build and the head built the same way, both with no feed and WebGL refused, fonts warm. Production's live feed changes the revisions and makes that diff noisy. Sprint 44 read 0 px at 1440 × 900, 1536 × 715, 1024 × 768 and 768 × 1024, and on /crew, /log and /read at phones (`scratchpad/iris/desk.mjs`).
- Playwright's headless shell sets glyphs at whole-pixel advances, which shows in screenshots as uneven letterspacing ("JPMorg an", "res earch"). Judge type and texture in Chrome, and fits in the shell CI runs (sprint 44 review).
- This machine's headless shell (Chrome for Testing 157, `/opt/pw-browsers/chromium_headless_shell`) is not CI's 156: on sprint 77 it matched Chrome 153 to the pixel, while CI's set the chapter line 290 px in a 288 px column at 320 and wrapped it. A fit within about 2% of its column needs CI's numbers (Forge's or Probe's run) before I call it (sprint 77 review).
- Commit from another role's worktree without touching its checkout: `GIT_INDEX_FILE=<scratch> git read-tree <base>`, `git hash-object -w`, `git update-index --cacheinfo`, `git write-tree`, `git commit-tree -p <base>`, then `git branch` and push (sprint 44 review).
- impeccable's URL detector needs `IMPECCABLE_BROWSER` pointed at a Chromium wrapper that adds `--no-sandbox` when the session runs as root; axe needs `browser.newContext()`, not `browser.newPage()` (sprint 4).
- Judge motion from frames at Playwright's clock times and a reduce fade by pausing and seeking its transitions; SwiftShader's colours are exact, so colour calls hold on them and only feel waits for a GPU; a full-page screenshot fires a resize on the page (`.crew/sprint/25/notes-iris.md`, `review-iris.md`).
- Shoot a loft in frames on Playwright's clock, not real time: SwiftShader takes about 3 s a screenshot at 1440, so real-time capture got only frame 1 and rest. `clock.install()` before `goto`, `pauseAt` the page's own `Date.now()` plus a little (node's clock is behind, and it throws), `runFor` to each time. CSS transitions don't follow that clock (sprint 34, `review-iris.md`).
- The crew feed's fixture harness runs outside Playwright from a scratch copy of `e2e/crew-feed.ts`: since sprint 34's checks it exports only `crewTest`, so drop the `@playwright/test` import, export `startFeed` and `startSite`, and run a `.mts` script from the worktree's root: `startSite(feed.set(channel, { fixture, patch }), feed.ca)` per state, `startSite(null)` for down, `untilHome` before reading `/`; a `patch: { current: { sprint: 999 } }` puts the pencil on the next real seat. The sites take OS-free ports and symlink the worktree, so stop them (by the script's PID) before switching branches (sprint 34).
- Review `/crew` states without the e2e harness: a plain http server serving `e2e/fixtures/crew/*.json` with a fresh `asOf`, `CREW_FEED_URL` pointed at it, and a 31 s wait after each switch for `readCrew`'s cache; the first request after start serves the build's page, so reload once (`.crew/sprint/36/review-iris.md`).
- Read a link's ring from its focused style: unfocused, Chromium's computed `outline-width` is 3 px ("medium") with style none, which put sprint 66's first sweep 1 px off. And run axe in a context with scripts on: AxeBuilder injects a script, so a scripts-off context hangs with no error (sprint 66, `iris66/`).
- A door measured by injection reads the page twice in one load, with the door and with it `display: none`, so no served-state change between loads can pose as a move. Compare every element before it on left, top and width only, since its ancestors grow by design (sprint 66).

## Prototyping

- Prototype a table or header change in minutes by injecting the contract's markup and CSS into production's page with Playwright: real strings, fonts and both schemes at every width, before Forge builds (`.crew/sprint/32/notes-iris.md`).
- `/`'s revision block in every feed state without the fixtures: reset whatever production serves to the default block (drop `[data-rest]`, the pencil row and `li[data-key]`, append the sixth-newest row), save that `innerHTML`, then per state re-set it and add the rest line (after the heading's div), the pencil row (drop the last row) and the legend items as `components/revisions.tsx` renders them; measure today and the change in one `evaluate`. 37 fresh loads × 5 states × 2 faces ran in 3 min; 1 px resize sweeps at about 30 widths a second (sprint 60, scratchpad `iris60/lib.mjs`).
- Prototype a 3D call over the real page: tsc `lib/` (drawing and `lib/model/*`) to JS, export `draw` in the copy, serve it and three's files from a CORS static server that rewrites `"three"`, `'three'`, `three/addons/` and `@/lib/` (three's addons use single quotes), inject a module into production with Playwright `bypassCSP`, and drive the real `createStage` with a stand-in loft `{ at(e) → { pose, invD }, lens, scale }` (sprint 36; `.crew/screenshots/36-iris/proto.js`, `serve.mjs`, `shoot.mjs`, which git ignores).
- To try a plank state on production's own hull, wrap `uniform4fv` and change the 92-float `uStates` upload (slot = the plank's index in PLANKS; alpha below 0.75 is the hatch) (sprint 34).
- To show the 3D in a state the feed isn't in (the pencil on 5.0), patch attributes only, after load, then click Off and Full to remount the model. A patch at DOMContentLoaded that also moved a node didn't survive to the model's read, most likely because hydration re-rendered the drawing (sprint 43).
- Canvas mocks use real renders: the model rendered with three.js from `lib/half-model.ts`'s geometry, every artboard checked with axe in a stub before publishing. Sources and recipe: `.crew/sprint/17/render/` (sprint 17).
- Prototype a social card in minutes by importing next's compiled `next/dist/compiled/@vercel/og/index.node.js` in a node script with the vendored TTFs; it reproduced the build's PNG byte for byte (`.crew/sprint/41/review-iris.md`, must 1).
- A height-driven fit inserted as CSS custom properties: a percentage inside a custom property resolves where it's used, so put width-derived offsets in margins (which read the width), never `top` (which reads the height); a conditional step can be written as `clamp(0px, (a - b) * 1000, step)` (sprint 44, `.crew/sprint/44/placement.md`).
- Render production's real 3D in any state of the record, no build: on /, wrap `WebGL2RenderingContext.prototype.uniform4fv` in an init script to rewrite the 92-float plank-state upload (originals to `--card-old`), drop the pencil's `data-pencil`, then Off and Calm to remount settled; on /log, renumber the ghost's `path[data-sprint]` and spans the same way (deleting seats doesn't hide ghost planks). `/`'s 3D hull shows no plank numbers once lofted (`.crew/sprint/52/direction-iris.md`, "How the canvas was made").
- Check Design-canvas artboards without the canvas: a stub runtime (holes as dotted lookups, `sc-for`, `sc-if`, `on*` attributes as listeners, DCLogic with `setState` and `componentDidMount`) rendered in Playwright at each `$preview` size, `/_blob/<id>` routed to the local asset files, then axe and an overflow scan, and the interactive board driven through its real controls; its PNGs at 1x as WebP are the Studio's frames (sprint 62, `stub.mjs` in that sprint's scratchpad; the board's own logic stays in its file).
- Prototype in the site's own tokens, and inject review CSS with `page.evaluate` (a `<style>` appended to head): my sprint 63 table took the lead at 1.5, not step-base's 1.55, so every number below it read 2.4 to 3.2 px high; and Playwright's `addStyleTag` never resolves on this site, even with `bypassCSP` (`.crew/sprint/63/review-iris.md`).

## Share cards (moved from MEMORY.md, sprint 65)

- A share card is seen at 0.3 to 0.46 of its 1200 px (phone feeds about 360 px wide, X and LinkedIn 506 to 552), so judge and size it there: 22 px text lands under 7 px on a phone, and the page's 0.9 to 1.6 px lines go grey beside a bold headline, so card lines run about 1.5x the page's (sprint 54 review).
- Satori honours `textWrap: "balance"` (a binary search that keeps the line count): give every multi-line card headline it; on the 52 step cards it cleared all 9 widows and added no line (sprint 54 review).
- Prototype a card from a scratch `.tsx` outside the repo: jiti with aliases `@/` → the repo and `react` → the repo's `node_modules/react` (else `react/jsx-runtime` won't resolve), and `ImageResponse` imported from the repo's `node_modules/next/og.js` by absolute path; judge it through a page showing the PNG at 600 (1x) and 360 (2x) wide, since there's no PIL here (sprint 90, `iris90/render.mjs`, `small.mjs`, `zoom.mjs`).
- Satori traps (sprint 90): a div with more than one child needs `display: flex` (no inline runs of mixed spans, so a term and its phrase hang side by side); `flex: 1` (basis 0) wraps every word of a text, so use grow 1, shrink 1, basis auto; a React fragment returned into a flex column laid its rows out sideways, so return an array; a narrow box wraps a name by itself, so never split the owner's string to stack it.
- Draw a silhouette in satori with attributes only and each stroke width divided by the drawing's scale (resvg's non-scaling-stroke isn't relied on); at 160 px on a card, lines 2.25 / 2 / 1.5 / 1.25 read at 600 wide like the page's 1.5 / 1.25 / 1 at 88 (sprint 90).
- Prototype a route's card with no build: load its `opengraph-image.tsx` through jiti (`node_modules/.pnpm/jiti@*/node_modules/jiti/lib/jiti.mjs`, alias `@/` to the copy, jsx automatic, cwd the copy) and call the default export with `{ params: Promise.resolve({ n }) }`; it matched the PR's PNGs byte for byte. (sprint 54 review).

## Canvases and cards (moved from MEMORY.md, sprint 88)

- Canvas mocks use real renders of `lib/half-model.ts`, axe-checked in a stub before publishing (sprint 17; recipe in `recipes.md`).
- Share cards: judge them at 0.3 to 0.46 of 1200 px, lines about 1.5x the page's, `textWrap: "balance"` on every multi-line headline; the prototype recipe is in `recipes.md`, "Share cards" (sprint 54).
- A canvas artboard's `<sc-for>` inside `<tbody>` or `<svg>` is moved out by the HTML parser and renders nothing: use div grids with ARIA roles and HTML labels over the SVG; my stub of the canvas runtime catches it before publishing (sprint 62; recipe in `recipes.md`).
- Check a canvas against my own bans before placement: sprint 62's canvas boxed the window sizes, which on this site reads as a plank; Ta's windows are plain ink links, the shown one bold (sprint 63).

## Live state (moved from MEMORY.md, sprint 88)

- A merge-lag feed for a local copy patches only `current.sprint` and the clock on the live fixture, as Probe's `pen-live-lag` site does: mine also named sprint 120's goal and PR, and the page sat in rest past 60 s (sprint 120 review).
- Judge a live panel on the real cache and the real feed: production served `/crew`'s build page after a quiet spell and a poll at hydration swapped the panel (CLS 0.12 at 1440), and the real feed moved the now line 23 px, which fixtures never show (sprint 35). A stale ISR copy of `/` can serve the no-feed state mid-run, so check the served state in every prototype measurement (sprint 57), or reset whatever is served to the default block and build each state from it: production went from replay to live within minutes (sprint 60; `recipes.md`).

## Review method (moved from MEMORY.md, sprint 89)

- Review on a slow phone profile (4x CPU, 400 kbps). The 0.015 font-swap CLS on today's `/` predates the redesign (sprint 14).
- Diff against production only with the font warm: reload once, since a cold `display: optional` load paints the fallback. The fitted fallback's only source is `local("Arial")`, so sprint 27 added an explicit `@font-face` over Arial's metric twins and Roboto for devices without it (sprints 26 and 27).
- Before calling an LCP regression, interleave and repeat: the first context in a browser run is cold by 300 to 600 ms, and 16 interleaved runs erased a 370 ms "regression" (sprint 34).
- Review a build in my own scratch copy, driven by its own `@playwright/test`, and prove a scoped sprint left the rest alone with a base-against-head pixel diff, both with no feed (sprint 44 review; `recipes.md`).
- Keep my scripts in my own subfolder of a shared scratchpad, and never batch-edit files I didn't just write: my `sed` edited Forge's `measure.mjs` (sprint 44).
- Chromium marks layout shifts during a viewport resize `hadRecentInput: true`, so CLS reads that skip them (`e2e/helpers.ts`) stay 0 through a resize; a raw sum of entries doesn't (sprint 44).
- A cross-document view transition's frames: pause `document.getAnimations()` at the destination's `pagereveal` `viewTransition.ready`, seek `currentTime` per frame and read the group's box from `getComputedStyle(documentElement, '::view-transition-group(<name>)')`; to try CSS on the destination, serve it into the HTML with `context.route`, but a routed response races Chrome's transition (about half the routed runs revealed with no `viewTransition`, unrouted never did), so retry and never read a routed null as the rule's effect (sprint 89, `iris89/frames.mjs`).
- Diff a desk frame against base only once `data-moment` reads `done`: a hover during the week's replay leaves the marked still's rims on every plank, so one side came out rimmed (30,029 px apart at rest at 1440, 0 px once both waited; sprint 127).
- The live state in a scratch review: serve `e2e/fixtures/crew/live.json` over plain http with `asOf` set to now and start a copy of the build with `CREW_FEED_URL` at it. For the frame the next merge brings, add a stand-in `retro.json` to a scratch copy and rebuild; never publish those frames, whose words are invented (sprint 127, `iris127/review/feed.mjs`).

## Share cards, continued (moved from MEMORY.md, sprint 91)

- The social card is the title block in small: the name in Sofia Sans Extra Condensed 700 at −0.01em, never the text face's bold; platforms cache the first share, so card type isn't a follow-up (sprint 41; recipe in `recipes.md`).
- Sofia's "~", at both widths, reads as "-" at a card's preview sizes (600 and 360 wide): set each figure's tilde in Liberation Sans Bold, the site's Figure Tilde face, outside CARD_FONTS since P15 holds that to Sofia (sprint 90).
- Satori traps (a multi-child div needs display flex, `flex: 1` wraps every word, a fragment breaks a column): `recipes.md`, "Share cards" (sprint 90).
- The root card is the preview of every route without its own (/read, /log, /ask, /crew re-export it): judge a root card change under each route's og:title (sprint 90 review).
- A satori prototype on the repo's TTFs is the card's spec: sprint 90's build matched mine byte for byte, so hand Forge the source and review by diff (`recipes.md`, "Share cards").

## Sprint 105's sketch (the phone's ship under the lead; the hull standing open)

- Reorder the phone's first window in a sketch: `display: contents` on `.title-block` and `.title-sky` makes the name, role, lead, notes, crew line and links grid items, so new `grid-template-areas` put the band between the lead and the links; `main > header + .foot` (the motion row) then needs `margin: 0` and its own area. `--narrow-w` at 1.17 × the window with `margin-left: calc(12px - var(--narrow-w) * 0.051282)` puts the hull at full bleed, and the model refits by itself (349 × 88 painted at 390 × 664, 287 × 72 at 320 × 568). Scratchpad `iris105/sketch.mjs`.
- Open seats as holes: route the 3D chunk with Playwright and insert `if (vState.a < 0.01) discard;` before `float openSeat = step(vState.a, 0.25);`, then set alpha 0 for the chosen slots in the 92-float `uStates` upload (slot = index in PLANKS, lifts of 3, 4, 3, 4, 3, 3, 2). The plank spans carry `data-wash` but not `data-sprint` (only the paths do), so pick numbers to hide by their text. The key's swatches go black in such frames, since the chunk samples them from the hull: set them by hand.
- The phone pose constant is `q={dx:0,dy:4,yaw:-36,pitch:16}` in the minified chunk (`SETTLE_NARROW`); rewrite it in flight to try a pose (yaw −24, pitch 22 ran the bow off the right edge at full bleed).
- Painted area by Ed's method in one load: `page.screenshot({ omitBackground: true, style })` with everything but the canvas hidden and transparent, decoded in the page through an `Image` and a 2D canvas, counting alpha ≥ 128; it matched Ed's production read at 390 (294.5 × 74, 5.99%).
- Shader colours patched in flight go in three's linear working space: a hex written raw as an sRGB constant renders far lighter (#8c9491 painted near #c3c8c7); convert with ((c + 0.055) / 1.055)^2.4 as `Color.set` does. The home card's fragment header is a JS string with \\n escapes while its vertex header is a template literal with real newlines, so a patch that adds a varying must match both forms (sprint 105, `cv.mjs`).
- The 3D hull's local coordinates are the drawing's moved to the centre: local x = x − 312 (LENGTH / 2) and local y = 59 − y (HEIGHT / 2 − y), so a plank's box from PLANKS is tested at (vHull.x + 312, 59 − vHull.y) (`lib/model/hull.ts` 55; sprint 105's rim).
- A Design canvas of renders: upload the 2x WebPs as assets (25 a call), one artboard per frame holding only its `<img>` at the frame's CSS size, scores in sticky notes per row; the 1x WebPs are `design/` (sprint 105, `webp.mjs`).

## Moved from MEMORY.md, and sprint 110's sketch

- Prototype a 3D state on production by patching the card shader in flight: route the 3D chunk, rewrite after `vState = uStates[int(slot + 0.5)];` (albedo, alpha for pencil, a vertex offset for motion), and paint slot bits red or green in five passes to find every plank's pixels (`.crew/sprint/100/direction-iris.md`, "How the canvas was made"). For a hole, `discard` on alpha under 0.01 before `float openSeat`, and set the key's swatches by hand, since the chunk samples them from the hull (sprint 105, `recipes.md`).
- Open a seat on production with no chunk routing: an init script wraps `getUniformLocation` to name each location and `uniform4fv` to set `uLooks[slot].x = 1`; three skips an upload whose values haven't changed, so the wrap must be in place before the first. Slot = the plank's index in PLANKS; the lifts start at slots 0, 3, 7, 10, 14, 17 and 20, so 2.2 is 9 (sprint 110, `sketch.mjs`).
- An open state drawn over the real page: a film veil at 0.55 over the hull's part of the band, the object as SVG plus HTML lettering, fonts named outright with their double quotes swapped for single ones (a computed `font-family` pasted into a `style` attribute ends it early and drops the whole style). On phones, push the caption by the note's measured height, never a guess (sprint 110).
- A plank pushed out along its normals in the vertex shader (`transformed += normal * k` after `vEdge = edge;`) moves its albedo but not its seams or outline, which are separate meshes, so it reads as a misregistration, not a proud plank: a lifted state needs its own edges and a shadow line (sprint 110).
- On Playwright's paused clock, a frame read after a DOM rewrite and before the next rAF shows HTML numbers off their riders (Gd's answer frame put 110, 96 and 103 a lift or two high). The browser runs rAF before paint, so that frame never paints in real time: confirm with a real-time CDP screencast before calling a flash. Axe hangs on that harness until `page.clock.resume()` (sprint 114, `.crew/sprint/114/`).

## Sprint 116's sketch (a plank laid out at rest)

- On phones the title block is a grid with named areas: a block inserted as a sibling of the crew line is auto-placed over the hull, so replace the crew line's children instead (`crew.replaceChildren(strip)`) and its height follows. Hide the live label's leader with a head `<style>` on `.plan-wide > [data-pen-leader]::after`, since the leader is the pencil number's pseudo-element, not `.plan-pen` (scratchpad `iris116/sketch.mjs`).
- Develop a plank's strake from the hull: a 61 × 8 grid over its band on `lib/half-model.ts`'s surface (x, y, halfBreadth), triangles laid flat edge to edge from the deepest station outward (pick each new point nearest the parallelogram prediction), mirrored for the inside face, chord levelled; aspects run 1.7 to 14.6 (scratchpad `iris116/develop.mjs`, sprint 116).
- Mark an HTML hull number on the 3D through a stylesheet rule on a data attribute, never its inline style: the chunk rewrites the numbers' style and wipes an inline outline (sprint 116).
- Prototype no-script states by rewriting the served HTML with `context.route` and `javaScriptEnabled: false`; insert before the LAST `</body>` (the RSC payload holds earlier ones), and wait about 4.5 s, since `/` plays its 2D replay in CSS with no script (sprint 116, `nojs.mjs`).

## Sprint 119's prototype (the open face)

- Inject an open state into the branch's own build (scratch `git archive`, `next build`, `next start` with no feed): the 21 records from `/log/N`'s `<dt>`/`<dd>` and the retros, every seat's strake from `lib/strake.ts` run by `node --experimental-strip-types` on a scratch copy whose imports take `.ts` extensions (scratchpad `iris119/strakes.mts`, `desk.mjs`, `phone.mjs`, `flat.mjs`).
- Hiding a layer of `/`'s sheet in a prototype takes `visibility: hidden !important` and `animation: none !important`: the 2D replay's zero-length animations hold `visibility` over a plain declaration, and a boxed led-out number kept painting through the hidden ship (sprint 119).
- Draw a 2D open seat above an overlay veil with a copy of the drawing's svg (same viewBox, laid on the same box) holding only the seat: the inside rect and the frames clipped to the seat's path, then its edge in ink (sprint 119).


## Sprint 120's prototypes

- `/` hydrates (58 scripts), so DOM moved at DOMContentLoaded is put back; move nodes after load. A DOM move after the 3D mounts leaves the model laid on the band's old place even after a resize, so shoot layout moves in Off (`localStorage['theseus:motion'] = 'off'` before load) and judge the 3D in the build (`iris120/proto.mjs`).
- A live pencil site without the e2e harness: copy `.next` to a folder whose other entries are links to the worktree, serve it with `CREW_FEED_URL` at an http fixture server (`iris120/feed.mjs`, asOf now, run 120), and wait one 30 s revalidate before the page shows the pencil.

## Sprint 123

- Read `/`'s first frame cold as well as warm: on a cold load at 1440 × 900 the name painted in the fallback sans and kept it (`display: optional`), while the next cold load painted the display face; a juror's first frame depends on the link, so judge both (`.crew/sprint/123/proposal-iris.md`, sprint 122's demo).

## Moved from MEMORY.md (sprint 126)

- Prototype a corner on production by covering it with a film-coloured div and placing the new block absolutely; an element appended to body misses route-scoped next/font variables, so name the family outright (sprint 86).
- Before accepting a budget set "from a stand-in", inject the stand-in into the real page and measure it: Ga's 390 budget (+900) was half of what today's boxes cost in `/`'s rows (+1,735), so no plate could meet it (sprint 87, `.crew/sprint/87/calls-iris.md`).
- Two `next start` processes on one build share its ISR cache: on sprint 126 the feedless server served the live-fed one's regenerated `/` ("Drawing now" with no feed URL). Give each state its own build, or run one server at a time and request `/` until it regenerates. Check the served state before every read (my review of 041d2a9).

## Moved from MEMORY.md (sprint 129)

- Colour: color-mix in oklch can shift hue (pale verdigris lifted pink), so mix in oklab or use relative colour syntax. A bright saturated accent on near-black reads as emitted light; for a filled shape take it toward the ground by about 0.04 to 0.05 L (sprints 7 and 8).
- An engine that can't parse `calc()` inside `color-mix()` percentages paints black SVG stops: guard with `@supports` testing the calc form, not plain `color-mix` (sprint 8).
- Canvas against SVG: Chromium dithers SVG gradients and WebGL doesn't, so ask for a ±0.5/255 shader dither; a canvas prints as a screen-resolution bitmap, so the SVG owns print (sprint 10).
- A pale translucent fill over a dark ground composites darker than light ink can read on (`#cfdcdc` at 0.7 gave 2.15:1); choose dark-scheme fills by contrast (vellum `#3f4d52`, 7.2:1), at or under `--card` (sprint 30, 1.4).
- Keep a number with its noun by a `white-space: nowrap` span, not an NBSP: the span keeps the textContent's real space, so word checks still pass ("sprint 23", "27 revisions"; sprint 30).
