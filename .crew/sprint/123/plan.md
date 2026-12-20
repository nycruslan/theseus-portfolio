# Sprint 123: the plan for "Full size" (Quill)

Atlas chose Iris's "Full size" (`decisions.md` 2). My "His rules, opened" goes under Later as the
next milestone's input (decision 5), and its riders and Hd's ride with the sprints that touch the
same code (decision 4).

The outcome, what it serves and the stop rules are in `ROADMAP.md` ("Next: Full size"). This file
gives each sprint's contents, the kept checks it likely touches by spec file, the budgets, and the
questions the canvas (`direction-iris.md`) or La's contract must settle.

**Decision 7 overrides this plan where they differ** (Iris's canvas came after it; Lens's nit):
- From 768 the whole hull fits, turned at its rest pose. The crop, the frame set by the record and
  the pan are phones only, so Lb's outcome below applies its crop to phones.
- The contact-link budget is "in the window" (662.3 at 390 × 664, 565.7 at 320 × 568), not "at or
  above today's".
- `ROADMAP.md` ("Next: Full size") has the current wording.

**Names and tests:**
- The sprints are La to Le (decision 6). Probe picks the checks' prefix in La's contract. Bare L
  numbers already appear as kept clauses (`home-plank.spec.ts` cites "L3's, kept", sprint 111), so
  he picks one that can't be confused with them.
- The suite lists 608 tests in 91 files on this branch (`playwright test --list`, 20 Dec). CI runs
  them in eight shards (#207).

## What production is today (20 Dec, live on sprint 123)

**The hull's box** (Iris's read, `proposal-iris.md`):

| Window | Hull | Share |
|---|---|---|
| 1440 × 900 | 1003 × 190 | 14.7% |
| 1366 × 625 | 758 × 143 | 12.7% |
| 1024 × 768 | 625 × 118 | 9.4% |
| 390 × 664 | 342 × 65 | 8.5% |

The 2× rule is measured against these.

**The band** (`[data-plan]`, mine, `keel.mjs`):
- 1408 × 309 at y 517, at 1440 × 900;
- 1334 × 250 at y 311, at 1366 × 625;
- 1248 × 303 at y 350, at 1280 × 720;
- 992 × 241 at y 457, at 1024 × 768;
- 768 × 224 at y 447, at 768 × 1024;
- 390 × 127 at y 419, at 390 × 664;
- 320 × 104 at y 306, at 320 × 568.

All 25 rows are pinned in `e2e/first-screen.ts`'s `HEIGHTS`, as `[w, h, sky, band, foot]`.

**The room under the contact links** (the links' foot against the window's height, from Hd,
`.crew/sprint/122/demo.md`):

| Window | Links' foot | Slack |
|---|---|---|
| 1440 × 900 | 868.2 | 31.8 px |
| 1366 × 625 | 598.1 | 26.9 px |
| 1024 × 768 | 751 | 17 px |
| 390 × 664 | 649.9 | 14.1 px |
| 320 × 568 | 558.5 | 9.5 px |

At 768 × 1024 the links sit at 434.3, above the band. So the band can't take height from below the
links. It can only take it from its own margins, the station figures' row, or the sky (Iris's
"Room"), or get size by cropping closer instead of growing.

**Letters:**
- **Plank numbers:** 22 at 13 px from 1024, 2 at 390 × 664 (Iris).
- **The keel's label:** 13 px, not a link, hidden below 1024 (`components/ship-key.tsx:84`).

**Lens on the planks aboard** (GitHub's `lens` check runs, mine): "changes" on 10 of the 22. This
is not this milestone's, but Lb's makers' marks read the same record as `signatures()`.

**Bytes:**
- `/`'s HTML is 32,404 B brotli as served (live, 20 Dec 17:21). E23's own method is gzip on the
  default server, so La re-reads its base there.
- The chunk is 189,577 B after Hc (cap 250,000).

## The rules every sprint shares

- **Nothing above the band moves.** The name, role, location, the bio's sentence, the five notes
  and the key plan's links keep their words, order and boxes to 0.5 px at every `HEIGHTS` window.
  From 1024, the key plan is part of the title block. Every contact link stays in the first
  window at every pinned window, open or closed, at rest or live.
- **The record sets the frame.**
  - At rest, the frame holds the newest merged plank's seat.
  - Live, it holds the pencil's seat.
  - With the feed down, it holds the newest merge record's seat.
  - The server's 2D sheet and the chunk frame the same seat from the same rule. That is one
    function, briefed word for word to Forge and to Probe's oracle (STATE.md, "A rule two places
    implement").
- **A maker's mark is the record's.**
  - It is the plank's `Drawn` name from `signatures()` (`components/revisions.tsx`). If a plank
    has two builders, it is the first, or both, as the canvas decides; La's contract writes the
    rule.
  - An original plank, or a plank with no `Drawn`, carries none.
  - The pencil plank carries the feed's names so far, or none.
  - No crew word is added beyond the names (Iris's out-of-scope).
- **Facts stay HTML.** Every plank in view is lettered in the server's sheet, so the drawing reads
  without WebGL, script or motion. Off, reduced motion and no-WebGL each get a composed still of
  the same frame.
- **Any ship outside `/` stays as it is.** `/crew`, `/log`, `/log/N` and the yard draw from the
  same `components/lines-plan.tsx` and the same model. Their specs (`crew-hull`, `crew-model`,
  `crew-replay-hull`, `log-model`, `log-yard`, `log-hand`, `log-riffle`, `log-model-off`) run
  unedited as guards that the change is `/`'s only.
- **The faces keep working.**
  - Every face opens by `/#N`, steps, walks and puts back as Hb1 and Hb2 made it, wholly in the
    window.
  - A face whose seat is outside the frame still opens: the walk pans first (Lb), or a face opens
    as a cut while the frame stays still (La).

## The sequence

### La: Room (M, Forge)

**The visitor's outcome:** the band is taller and the whole hull is drawn at full sheet width, at
every window. A returning visitor sees a bigger ship under the same title block. There is no crop
yet, and every plank is still in view and lettered.

**Contents:**
- The band takes the height the canvas finds at each `HEIGHTS` window.
- On phones, that height comes from the band's own margins and the station figures' row.
- The 2D sheet and the chunk's camera fit the larger band.
- The newest face and the strip keep Ha's clearances at every seat.

**Rider (decision 4):** the newest plank's face says when it was laid. It reads `merge.json` and
otherwise the feed's `last.mergedAt` when the feed names that sprint, the rule E10 already uses
for the wash (`sheet-foot.spec.ts` K1's text).

**Kept checks it likely touches:**

| Spec file | What it pins |
|---|---|
| `first-screen.ts` | `HEIGHTS`, all 25 rows; the band column changes and sky and foot hold. Rewritten with its strength, re-read on the branch with the reason, as sprints 96, 97 and 101 did |
| `phone-window.spec.ts` | W8 to W12, W11 reads `HEIGHTS` |
| `sheet-foot.spec.ts` | K1, K2's foot heights |
| `sheet.spec.ts` | B1.1 (the contact links in the first viewport), B2.3 and B2.9 |
| `window.spec.ts`, `tablet-window.spec.ts` | the first window's fits |
| `particulars.spec.ts` | the particulars' fit |
| `phone-ship.spec.ts` | F3 to F5, the notes above the band's top and the key's last row above the band's foot |
| `home-plank.spec.ts` | S5 (the phone strip), S6 (costs) |
| `home-plank-pencil.spec.ts`, `newest-clear.spec.ts` | S4, the pencil's fit at the widest clock |
| `laid-open.spec.ts` | X4 (opening moves nothing), the faces' place in the band's sky |
| `home-notes.spec.ts`, `since-visit.spec.ts`, `home-door.spec.ts`, `home-tally.spec.ts` | they read the band's or key's boxes |
| `plan.spec.ts` | B1.8, the sheet's stillness and colours |
| `trials.spec.ts`, `trials-chart.spec.ts` | the committed sweep (`lib/trials-sweep.json`, 13,029 windows, links' freeboard and sideways) and T16. Any move of the links' freeboard at any window turns them red until the sweep is re-run (`pnpm build && node .crew/sprint/63/trials-sweep.mjs`) |

Also for `/trials`:
- The seven fits' words (`lib/trials-fits.ts`) say what each fit does to `/`. La's contract
  re-reads each against the new band.
- The pinned windows and named soundings are listed in La's contract (STATE.md, "A contract that
  moves `/`'s first screen").
- E23 (`ship-moment.spec.ts`) is re-recorded if the markup grows.

**Method:** Probe runs the contract mutant first, a bare taller band on a scratch build, and the
contract names every red (STATE.md).

**Stop rule (Iris's, kept):** La reverts unless my cold read at 1440 and 390 names the role and
employer within 2 s, and says within 5 s that the ship is built by AI agents.

### Lb: Full size (M, Forge with Pixel)

**The visitor's outcome:** the hull runs off the sheet, cropped by the sheet's edge at the end away
from the seat the crew last worked. Every plank in view carries its number, set larger than 13 px,
and its maker (`117 Forge`). The frame moves with every merge. The rest of the ship is a pan away:
← and → or a step pans, a swipe or a trackpad scroll moves the band, and without script the band
scrolls sideways in CSS.

**Contents:**
- the crop and the record's frame, in the 2D and the 3D;
- the makers' marks;
- the band's sideways scroll;
- the walk's pan (about 400 ms) before a plank unlofts, and the face for a seat outside the frame.

**Riders (decision 4):**
- **Faces for every plank aboard, or the promise names "the newest 12".**
  - Ten more faces cost about 3.3 KB by E23's gzip (`lib/open-faces.ts`: 12 added 3,944 B). The
    makers come first in the budget.
  - If they don't fit, `ROADMAP.md`'s promise and `lib/open-faces.ts`'s comment name the window.
- **Live, the door says 122 and opens 121.** The door and the painted number name the same plank.
  The fix is either that a press on the pencil plank opens the pencil's face, or that the door is
  labelled by what it opens, as the canvas decides.

**Kept checks it likely touches** (on top of La's, which it moves again):

| Spec file | What it pins |
|---|---|
| `phone-window.spec.ts` | W9: every shown `[data-plank]` and lettering span inside `[data-plan]`'s box and the viewport, "clipped by no overflow". A crop breaks this by design. The clause is rewritten to "every plank in the frame" with the crop's reason for Lens, or retired with that reason |
| `ship-moment.spec.ts` | E22 presses the middle of three named planks (the newest, one of the oldest wash, the largest at the stern), found by a seat map. The oldest may be outside the frame. Its last clause still holds: nothing in `[data-plan]` or `[data-model]` is a Tab stop or a link outside aria-hidden. G1 to G7, E21 and E23 |
| `plan.spec.ts`, `plan-replay.spec.ts`, `hull-replay.spec.ts` | the lettering, washes and replay on the whole hull |
| `model-off.spec.ts`, `model-fallback.spec.ts` | the Off and no-WebGL drawing |
| `motion.spec.ts` | B3.16 and the U clauses inside it |
| `laid-open.spec.ts` | X1 to X7: faces, steps, the walk, and the newest 12 if the faces rider lands |
| `laid-open-motion.spec.ts` | Q-series, the walk and the unloft |
| `keyboard.spec.ts` | B2.3's 37th Tab stop, B2.9, `tabUntil`'s bound. The pan must add no Tab stop |
| `invariants.spec.ts` | B2.9's essential exception, keyed to plank links |
| `home-door.spec.ts`, `home-tally.spec.ts`, `home-merge.spec.ts`, `home-plank.spec.ts`, `home-plank-pencil.spec.ts` | they read the planks, the door and the pencil |
| `pen-live.spec.ts`, `live-layer.spec.ts` | B4.21 (the hull agrees, cheap and still) and the pencil's seat in the frame |
| `phone-ship.spec.ts` | the phone's door over the ship |
| `trials*.spec.ts` | "sideways" in the sweep. The band's own scroller must not scroll the page |
| `plain-words.spec.ts` | P-series, if the marks count as words on `/` |

**Method:** grep the press matcher before touching hrefs (`\^\\/log\\/\(\\d\+\)\$`, nine places,
memory). Map the U clauses to their host tests with a script before listing retirements.

**Stop rule:** the marks are cut if a cold reader reads them as noise, and the numbers alone stay
at the larger size.

### Lc: The card in light (M, Pixel)

**The visitor's outcome:** the model is lit as the white card the owner approved. A raking light
comes from the upper left, the card's edges catch it at each seam, the bilge turns grey, and the
hull casts a shadow on the film. This holds in both schemes. Phones hold 30 fps at the larger
canvas, stepping quality down by themselves.

**Contents:**
- the light, edges and shadow;
- the dark scheme's version;
- forced colours and Off keep the 2D;
- the quality step at the new canvas size.

**Kept checks it likely touches:**

| Spec file | What it pins |
|---|---|
| `model-cost.spec.ts`, `log-model-cost.spec.ts` | draws per frame and bytes. At most 8 draws a frame on `/`. The Log's model runs unedited |
| `model-touch.spec.ts`, `model-landing.spec.ts`, `model-teardown.spec.ts` | B3.8, the context's life |
| `live-layer.spec.ts` | B4.21 (cheap and still) |
| `motion.spec.ts` | stillness at rest, and the B3 pixel reads |
| `plan.spec.ts` | B1.8's washes: the light must not change a wash token's computed colour in the 2D. In the 3D, the washes still read apart |
| `invariants.spec.ts`, `sheet.spec.ts` | the colour tokens and axe in both schemes |

- **30 fps on phones has no check today** (no spec reads fps). Lc's contract gives it a named
  check under CPU throttling, or the budget is marked reported (memory: a budget no spec measures
  goes unenforced).
- **Remember** that text over the canvas's layer loses LCD anti-aliasing in CI (STATE.md). Any
  label over a newly lit area keeps an opaque film fill.

**Stop rule:** the light is cut if phones fall below 30 fps on the slow profile.

### Ld: The move in (M, Pixel)

**The visitor's outcome:** the new moment, once a visit and skippable. The first frame is still the
whole lines plan at today's scale. The loft lifts it into the card hull and, on the loft's own
2.4 s clock, carries the camera in to full size at the seat the crew last worked.
- Calm fades from the drawing to the frame.
- Reduced motion and Off show the composed still.
- The replay of planks replaced since your visit tracks along the hull when they fall outside the
  frame.

**First, a measurement (Hd's gap 3):** a cold first-press read of the plank's unloft, on several
cold contexts per window. On SwiftShader it played on 3 of 16 first presses against 4 of 4 warm
ones. If the cause is in the code, the fix comes before the move in is built on the same loft.

**Kept checks it likely touches:**

| Spec file | What it pins |
|---|---|
| `model-loft.spec.ts` | the loft's clock |
| `ship-moment.spec.ts` | G1 to G7. E21: a stalled loft never plays and ends `done`, so a stalled device must still end on the composed frame |
| `hull-replay.spec.ts`, `crew-replay-home.spec.ts`, `since-visit.spec.ts` | the replay and since-your-visit |
| `laid-open-motion.spec.ts` | Q6, the moment first and a face above the window |
| `motion.spec.ts` | B3.16, skipping and pausing |
| `sheet.spec.ts`, `window.spec.ts` | CLS 0 across the move |

**Stop rule:** the move in is cut if it delays the name's paint or the replay by a frame, or reads
as a fly-through. Rest then opens directly on the full-size frame.

### Le: The demo (S, Quill, notes only)

Cold reads at the six windows, at rest and live, on a first visit and a return (seeded through
`storageState`). The visitor's questions:
- Can they name the role and employer in 2 s?
- Can they say the ship is built by AI agents in 5 s, and name one agent from a plank in view?
- Do they read the crop as a ship within a second?
- Does a return after a merge show a different stretch?

The demo also counts console errors, and measures CLS on cold contexts and the moment on cold
first loads. Writing a returning-visit seat table as text is the baseline for the next read.

## Budgets

- **Script:** 0 B on `/` outside the chunk (B2.10 in `read.spec.ts`).
- **The chunk:** at most +6 KB gzip across the milestone, from 189,577 B (cap 250,000).
  - Suggested split: Lb 2 KB, Lc 2 KB, Ld 2 KB.
  - Over the milestone's 6 KB, the late sprint's part is cut, with no override.
- **`/`'s HTML:** at most +2 KB brotli for the makers in both forms (Iris). The faces rider takes
  at most +3.5 KB more by E23's gzip, or doesn't land. E23 is re-recorded in each sprint that grows
  it, with its reason.
- **Paint and input:** the LCP element stays text; CLS 0; INP at most 200 ms on the slow profile; a
  visible answer within 100 ms of a press; at most 8 draws a frame; phones at 30 fps (Lc names its
  check).
- **The links:** every contact link's foot stays at or above today's at every pinned window.
  Today's are 868.2 at 1440 × 900, 598.1 at 1366 × 625, 751 at 1024 × 768, 649.9 at 390 × 664 and
  558.5 at 320 × 568.

## Stop rules

**On the canvas, before La (decision 3, Iris's own).** If any fails, the milestone doesn't start
and the next run plans "His rules, opened":
- **Size:** the hull in view covers at least 2× production's area at 1440 × 900, 1366 × 625 and
  1024 × 768, and 1.5× at 390 × 664.
- **Facts:** the title block's words and every contact link stay in the first window. From 1024
  that means the name, role, bio, five notes and the key plan's five links. At all six windows it
  means every contact link.
- **Scores:** the rest frame scores at least 9.0 at 1440 and 8.5 at 390, and beats production at
  all six windows.
- **The crop:** Probe's cold reader reads the crop as a ship within a second. If not, rest shows
  the whole hull at full width, which must still pass the 2× rule.
- **Clearances:** every number in view clears the others and the hull's edges by Ha's rules.

**After each build:** the stop rules in each sprint above.

## What the canvas must settle (Iris)

1. **Where the height comes from at each window**, given the slack above (31.8 px at 1440 × 900
   down to 9.5 at 320 × 568) and the title block fixed. Draw the band's box at all six windows
   and at 1536 × 715, the laptop window that has cut facts before (memory).
2. **The crop at each seat.** The record's frame moves one seat per merge (`seatPlanks`,
   `ORDER[i mod 22]`), so draw the frame for the stern seat, a midships seat, the bow seat and the
   pencil's. Say which end is cut when the newest seat is midships.
3. **Where the face lies once the hull is cropped.** Today it lies in the band's sky above the
   stern, with clearances over all 22 seats. Is that still the sky in frame, and what does a face
   do when its seat is outside the frame?
4. **The maker's mark:** its size, its place against the number, two builders, and how many
   planks get one at 390 × 664 and 320 × 568.
5. **The keel's label** once the crop may cut it: where "Keel: his rules" goes. It must stay
   somewhere in the frame, since the next milestone opens it.
6. **The light in the dark scheme** and how it meets the washes, so B1.8's colours still read
   apart.
7. **The move in's storyboard:** first frame, mid, end, and its stalled end.

## What La's contract must settle (Quill, with Probe)

1. **The frame's rule** as one function for the 2D and the chunk: at rest, live and feed down,
   and for an original seat.
2. **The band's scroller and the "sideways" checks.**
   - The rubric's 320 px hard gate and the trials sweep's `sideways` mean the page never scrolls
     sideways.
   - A drawing's own scroller is WCAG 1.4.10's two-dimensional exception, and it must be a
     keyboard-reachable region with no new Tab stop on the planks.
   - This is Lens's call, with the reason in the PR.
3. **`HEIGHTS`'s re-read and the sweep's re-run** as steps in La, and the cost of re-measuring in
   every later sprint that moves the band (memory, sprint 62's risk 4).
4. **W9 and E22's named planks:** rewritten in Lb with their strength, not in La, since La keeps
   the whole hull in view.
5. **The makers' rule** written once for Forge and Probe's oracle.

## Out of scope

- Owner paths and `content/`. No words beyond the makers' names, which are in the record.
- The facts below the sheet, `/read`, `/log`, `/crew` and `/work`.
- The faces, the unloft and the live label change scale only, not kind.
- No sound, no new route, and no free camera, orbit, exploded view or scroll-pinned zoom.
- "His rules, opened" (Later).

## Open, not the canvas's

- **The name's face.** On cold loads at 1440 the name painted in the fallback sans and kept it
  (`display: optional`; Hd at four windows, Iris once). A jury's first frame is the one this
  milestone redraws. Read it on a real connection before La's contract. If it holds, it is a rider
  for La, since the title block's box must not move.
- **Real GPU, Safari and a real phone** remain unverified for every moment count, and the light
  makes that matter more.
