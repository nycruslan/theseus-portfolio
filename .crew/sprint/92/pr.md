## Sprint 92: name first (Ua)

**Goal** (from the roadmap, milestone "name first, the record in its wake", its first build sprint): a visitor on `/` reads Ruslan's name first, then his role and lead with his five systems beside them, before any drawing. The crew's record is one line at the foot, and his contact links are in the first window at every pinned window, 320 × 568 included.

**Size:** M. Contract: `.crew/sprint/91/first-contract.md` (U1 to U8). Plan: `.crew/sprint/91/plan.md`. Iris's direction: `.crew/sprint/91/direction-iris.md` and canvas https://claude.ai/artifact/5Ayt8ZqFMoonUScyCaPCFK. Decisions: `.crew/sprint/92/decisions.md`. Iris's review: `.crew/sprint/92/review-iris.md`.

### What changed
- **The first screen** (`components/sheet.tsx`, `components/title-block.tsx`, `app/globals.css`): from 1024 it has three zones.
  - **The sky:** the h1 at `--step-name` (`min(9.375rem, 10.4vw, 16.7svh)`), set 0.04em into the margin so the R's stem meets the rule. The role and lead sit under it, and `[data-key-plan]` to its right.
  - **The band:** the lines plan as a strip, never under 180 px, with the 3D loft registered on it.
  - **The foot:** the record and the contact links.

  The revisions table opens the second screen unchanged. On phones the order is name, role, lead, links, strip, then key plan. At 320 × 568 Email, LinkedIn and GitHub share a row in view.
- **The foot record** (`components/foot-record.tsx`, a server component):
  - "N sprints merged by AI agents Ruslan directs.", where N is the Log's count, with one 24 px link, "All in the Log".
  - The lead revision line by feed state: the pencil row while live or open (copper only while live), the rest line while resting, the newest merged row when the feed is down.
- **The drawing** (`lib/lines-plan.ts`, `components/lines-plan.tsx`): the body plan's dead station numbers are gone. From 1024 the strip letters stations 0, 5 and 10 and the DWL.
- **The trials** (`lib/trials*.ts`, `components/trials*.tsx`, `proxy.ts`):
  - The sweep is retaken by running `.crew/sprint/63/trials-sweep.mjs`. 320 × 568 is now held (+184.4 px), and 614 of 13,029 grid windows sink, against 2,249 on main.
  - The 320 gap and its label are retired.
  - The named soundings are re-picked as Ua's real close calls: 1088 × 524 (−0.1), 1544 × 510 (+0.5) and 1900 × 509 (−0.3). There are three, not four, because four can't read whole at 320 × 568 with a 28 px font. 1366 × 595 and 792 × 575 stay as pinned, held pages, since W8 now asserts them. The other two retired addresses, 456 × 465 and 1160 × 635, answer 308 to their grid windows.
  - Every window a kept check holds the links in is listed: W8 gains 1920 × 1080, 1366 × 595, 792 × 575 and 768 × 1024. G10 joins with 1280 × 720, 1100 × 900 and 1024 × 1000, which have been missing since sprint 88.

### Contract results
- **U1 to U7:** the rewritten checks hold. The full suite on the build with Probe's specs passed 495 of 496.
  - The one red was T8 (CLS on `/trials/320x568` at 390 × 844, 0.0077), which passed three of three re-runs. It's intermittent, and its cause isn't found.
  - `pnpm verify` passes on the integrated tree (Atlas, this run). Test count: 496, 124 per shard.
- **Measured at 1440 × 900** (WebGL refused): the h1 sits at y 98 to 227 at 149.8 px (production: y 567), the key plan at [879, 98, 1399, 484], the band at 512 to 826, and the links at 842 to 868. Every contact link is inside all 28 pinned windows.
- **Script on `/`:** 0 B added (B2.10). CLS is 0, and the LCP is the h1's text.
- **U8, Iris: ship, 8.4.** The build is better than production at all four windows:

  | Window | Production | This build |
  |---|---|---|
  | 390 × 664 | 7.9 | 8.4 |
  | 1024 × 768 | 7.9 | 8.4 |
  | 1366 × 625 | 8.1 | 8.3 |
  | 1440 × 900 | 8.3 | 8.4 |

  axe is clean at six windows, and with WebGL on the hull lands on the strip at 1440, 1366, 1024 and 390. The stop rule doesn't fire.

### Checks rewritten, narrowed or retired (each with its reason; Lens accepts)
Rewritten to the same assertions on new targets, as the contract lists: B1.1, B4.22, P3, P8's screen, W1/W5, W14, W8 (320 × 568 is now asserted). W2, G4/G13 and H10's baseline are re-read from the build.

Added by `decisions.md` with the same cause:
- **The foot's one `/log` Tab stop:** B2.3, B4.49, B4.24's order and the forced-colours ring bound.
- **New targets:** G11's 1024 × 640 box, re-read; B1.11, now on `--step-name`; B4.24's token list, which gains `--step-name`; and P13/W12's chip and dot, which now meet at 960, since on the strip they miss by 0.5 px at 1024.

Narrowed or retired:
- **H10's door clause is retired:** the door leaves the first screen with the table (`.crew/sprint/91/plan.md` call 4).
- **G10's "key plan inside `[data-plan]`" is retired:** the key plan has left the drawing's corner. U2's clause takes its place at the same windows.
- **U2 is narrowed to 1024 × 768 and up:** from 1024 to 1279 under 720 tall, a key plan, a 240 px band and the foot don't fit, so W13's corner holds unedited (decision 1.5).
- **W9 is narrowed at 320 × 568 only:** the strip follows the links there by design (U3), and it can't end above the fold without breaking W9's own 149 px floor. Its "inside the viewport" clause is read with the strip scrolled into view.
- **The trials:** the gap's checks (GAP, the "gap" kind, T39a's `GAP_TEXT`) are retired with the gap, since 320 × 568 now holds. T38a and T39b read the soundings' numbers. The soundings' checks are re-pointed to the three new names.
- **T4 is corrected:** "the sweep is in the server bundle only" has been untrue since sprint 64. Its sample straddled a line break and never matched. It now asserts that the sweep reaches the client only in `/trials`' controller chunk, and in no chunk another route loads.

### Fix round 1 (Lens: changes on b645960)
- **Fit 5's words:** reworded to be true at 1024 to 1279 under 720 tall too, where his figures, not his systems, stand beside the name.
- **W8 and G10's windows:** added to `/trials`, above. The sweep is retaken.
- **B3.1, red in CI's shard 3** (120 px in the contact links changed at the hand-off, 1440 × 900): the canvas runs past the band, so the links lost LCD anti-aliasing when the model's layer arrived. Forge reproduced it under an `rgb` font config: 120 px, the same as CI. An opaque `var(--background)` fill reaching 2 px past the links brings it to 0 at 1440, 1366, 1024, 1920 and 1280.
- **Nits:** the dead `title-first-contact` class is removed, and T16's title now says three named windows.
- **Left for Iris in Ub:** from 1024, the Tab order goes from the foot's contact links up to the key plan and back down to the record's Log link.
- **The intermittent 0.0077 CLS on `/trials` at 390** (T8, T21) is on main too: production shifts 0.0142 under 6x throttling. It comes from the parser painting mid-figure while CSS order draws the figure above the answer. It's not from Ua, and it's a follow-up: render-block until the figcaption is parsed.

### Fix round 2 (CI's B3.9 on 20b02c5)
- **A shift of 0.199 on `/` at 390 × 844 under a slow CPU, from Ua's layout.** The sky and the foot come after the drawing in the DOM, but stand above and beside it. A paint mid-parse showed the drawing alone at the top, then the header pushed it down. At 8x CPU: 3 of 10 runs shifted at 390, and 4 of 8 at 1440 (up to 0.323). Production showed 0 of 10.
- **Fix:** `<link rel="expect" href="#revisions" blocking="render">` in `components/sheet.tsx`. It holds the first paint until the sheet's first screen is parsed, with 0 B of script.
- **After the fix:** 0 of 48 runs shifted across six windows at 8x. B3.9 and B1.8 passed 20 of 20 (`--repeat-each=10`), with the LCP still the title block at 284 to 556 ms. The first-screen specs passed 105, and trials passed 9.

### Decisions
All are in `.crew/sprint/92/decisions.md`. Iris accepted Forge's four calls:
- the name is 60 px only below 768, so it stays the largest text;
- the key plan's columns follow the fits' queries, not the 820-tall switch;
- at 320 the contact trio has its own row, keeping visual order and Tab order the same;
- at 390 × 664 one system is wholly in view.

### Not verified
- **The words:** Iris hasn't read Forge's sentences for P8, W14 and H10, or fit words 1, 5 and 7. That's a follow-up.
- **The font:** how often the name paints in its fallback face on slow cold loads.
- **The loft on phones:** how it feels; that's Quill's Uc demo.
- **The preview:** not read yet.

### Owner's pick
The owner's pick from sprint 91 still stands. The owner can switch to B ("His platform, first") or today's layout; changing back is a revert of this PR.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvdWT6RX4nodqFkxTc5
