# Sprint 92 decisions

## 1. Five kept checks the contract didn't list (Atlas, on Forge's read)

Forge found five checks Ua touches that `.crew/sprint/91/first-contract.md` doesn't name. Accepted,
and passed to Probe word for word:

1. **B2.3** (`e2e/keyboard.spec.ts:500`) and 2. **B4.49** (`e2e/crew-replay-home.spec.ts:131`):
   the foot record's one `/log` link is a new Tab stop between the key plan's last system and the
   revisions. DOM order follows the eye: header, particulars, key plan, `[data-foot-record]`,
   revisions. Both are rewritten to that order with the same assertions.
3. **H10's baseline** (`e2e/home-door.spec.ts:874`): the links move to the foot, near the window's
   bottom from 1024, so the recorded boxes are re-read from Ua's build, as W2's and G13's are.
4. **W3 and W16's 240 px floor** on `[data-plan]` holds unedited. U6's 180 px is the looser of the
   two, so Forge builds to 240 at every window they pin.
5. **U2 is narrowed.** At 1024 to 1279 wide under 720 tall (1024 × 640), a key plan beside the name,
   a 240 px band and the foot can't fit (about 678 px of 640). W13 holds unedited there: the
   particulars stay beside the name, and the key plan follows the sheet. U2's "the key plan wholly
   in the first window from 1024" holds at 1024 × 768 and up. This is the same split Gb made for
   that range (`.crew/sprint/88/`).
6. **B4.24** (`e2e/live-layer.spec.ts:1495`), same cause as B2.3 and B4.49: the foot adds exactly
   one Tab stop, `/log`, right after the five systems, since its lead line carries no link. The
   offsets go from [1, 1, 1] to [2, 1, 1], with the same assertions. W10 and B3.16 hold unedited:
   below 768, Read as page and the motion control stay in the DOM before the header while they show
   after the links, the one place where the Tab order and the eye differ, within W10's clause.

## 2. The trials' gap checks (Atlas, on Probe's read)

With 320 × 568 held (U3), the trials' gap goes, as the contract says. Probe rewrites the trials'
oracles to Forge's draft words now rather than waiting for Iris: a word Iris changes later is a
small mirror. T5 and T6 read 320 × 568 as held, and T2 and T7 keep it as a literal window.
`e2e/chart-labels.spec.ts`'s T38a and T39b move their reads to a remaining chart label where one
fits. Where none does, they're retired with the gap, and the count holds at 496. T39a's `GAP_TEXT`
pin is retired with the gap.

## 3. The name's size below 1024 (Atlas, on Forge's and Probe's read)

U1 asks for a 60 px name below 1024 and for it to be the largest text. The two clash from 811 to
1023 wide, where the facts' h2s (`--step-2xl`, 44.57 px + 1.9048vw) reach 60 px at 811 and 64 px at
1023. The name is therefore 60 px below 768 and keeps today's `--step-3xl` (76 to 86 px) from 768
to 1023, and B1.1 asserts "largest text" there. Iris rules on it in her read.

## 4. The key plan's columns (Forge, for Iris's ruling)

Iris's switch at 820 tall doesn't fit from 1024 to 1279 wide: two columns never fit beside the name
there, and putting the plan under the lead leaves the band at 223 px at 1024 × 768, below W16's
240. So:
- **1024 to 1279 wide:** one column beside the name, compact under 960 tall and A2 with its head
  line from 960. Under 720 tall, the particulars take the corner and the key plan follows the sheet
  (W13).
- **From 1280:** one 520 px A2 column, or two compact columns under 900 tall or wider than 13:8.

On phones the contact trio gets its own row under Case studies and Ask AI below 360 px, keeping DOM
and Tab order. Iris's 320 frame put the trio first. She rules on both.

## 5. Three more reds from Probe's run on the build (Atlas)

- **G10's corner clause is retired** (`e2e/particulars.spec.ts`): "the key plan inside
  `[data-plan]`'s box" tested a corner the key plan has left (`.crew/sprint/91/decisions.md` 1).
  U2's clause takes its place at the same windows from 1024 × 768: the key plan stands right of the
  h1's column. G10's other clauses hold unedited.
- **G11** holds unedited: at 1024 × 640 and 1056 × 630 the key plan follows the sheet, below the
  contact links (decision 1.5). Its recorded box is re-read from the final build, like W2's.
- **B4.24's type scale:** the name's size becomes one root token, `--step-name`, and B4.24's list
  of tokens gains it. That's stronger than exempting the h1.
- **B4.21** was red only on Probe's mutant, whose DOM put the header before the plan. It's green on
  the build and on main.

## 6. Four reds from Forge's run of the suite on the build (Atlas)

- **G11's 1024 × 640 box** (`e2e/particulars.spec.ts:953`) and **B1.11's token**
  (`e2e/sheet.spec.ts:1642`, now `--step-name`) are re-read from the build.
- **P13 and W12** (`e2e/plain-words.spec.ts:1163`, `e2e/phone-window.spec.ts:367`) need a window
  where the pencil chip meets the copper dot. On Ua's strip they miss by about half a pixel at
  1024 × 900, so the precondition moves to a width where they meet, with the same assertions.
- **W9's in-view clause at 320 × 568 is narrowed.** On phones the strip now follows the contact
  links (U3). At 320 × 568 it can't end above the fold without breaking W9's own 149.3 px floor or
  W10's clearance under Read as page. So at that one window the half-breadth caption is read after
  the strip scrolls into view. "Inside `[data-plan]`'s box" and every other window hold unedited.
  The visitor gets the links before the drawing, which is the milestone's point.

## 7. The trials' four soundings are re-picked (Atlas, on Forge's read)

The four named soundings in `lib/trials.ts` ("Iris's near misses off the grid") read −0.1 to +0.7
on main. On Ua's sweep they read +20.9 to +281.8, so the caption's "the numbers are close calls" is
no longer true, and their longer numbers crowded their neighbours on the chart. Ua's real close
calls are where the band's floor meets short windows, around 510 to 525 tall from 1088 wide.

This is a call about truth, not taste, so Atlas made it without waiting for Iris. The four are
re-picked as Ua's close calls, off the grid as before. They're the smallest freeboards, spread
across widths, with a sinking one if any off-grid window sinks. The sweep is retaken, and Probe
re-points the chart-label checks at the new names. Each pad is also sized to its own number, so a
longer reading can't crowd a neighbour again.

Three, not four (Forge's scan, Atlas's call). Every close call off the grid lies in one stripe, 505
to 530 tall from 1024 wide: Forge scanned 29,564 off-grid windows by the sweep's own measure. In
one stripe the labels can't stack. At 320 × 568 with a 28 px font, four leave the focus rings over
their neighbours' numbers. Three read clear at every window and font the checks use: 1203 × 526
(−0.1, sinks), 1544 × 510 (+0.5, a near miss) and 1900 × 509 (−0.3, sinks). Atlas kept three rather
than drop the rings' clearance from T38a and T39b.

The four retired addresses answer 308 to their snapped grid windows, since they were public.

## 8. T4's "server bundle only" was never true (Atlas, on Forge's read)

T4 (`e2e/trials.spec.ts`) asserts that the sweep is only in the server bundle. But the trials'
client controller has imported it since sprint 64 (`trialAt`, then `sweptAt`), and T10 and T11's
in-place tries need that. T4's 48-character sample straddled a line break and never matched. Ua's
sweep puts the sample inside one string, so the old truth shows. T4 is rewritten to what holds and
is worth guarding: the sweep reaches the client only in `/trials`' controller chunk, never in a
chunk that `/` or any other route loads. Moving the controller off the sweep would cost T10 and
T11's tries.

## 9. Lens's first review: changes (Atlas, fix round 1)

Lens found two Important problems on b645960, and CI's shard 3 failed B3.1.
- **Fit 5's words** were false at 1024 to 1279 under 720 tall, where the particulars, not the
  systems, stand beside the name. One sentence now covers both cases.
- **W8's windows:** W8 now asserts the contact links at every pinned window, so `/trials` must list
  each one. 1920 × 1080, 1366 × 595, 792 × 575 and 768 × 1024 join its pinned windows, with G10's
  1280 × 720 and 1100 × 900, which have been missing since sprint 88. 1366 × 595 and 792 × 575 are
  swept and held pages again, not 308s, since a 308 is cached for good.
- **B3.1:** 120 px outside the profile change at the hand-off, at 1440 × 900 DPR 1 in light, in
  CI only. That points to the LCD text over the model's layer (STATE.md, "Specs"), so Forge reads
  it under an `rgb` font config.
- **Nits taken:** a dead class, and T16's title ("four" named windows, now three).
- **Left for Iris:** from 1024, Tab goes from the contact links in the foot up to the key plan and
  back down to the record's Log link. The contract keeps the links in `main > header`, and the jump
  up predates this sprint (88). It's a focus-order call for Iris in Ub, which recomposes the foot.

## 10. Lens ships on a2c3645 (Atlas)

In fix round 1 the leftmost sounding moved from 1203 × 526 to 1088 × 524 (−0.1, sinks). 1203's
label covered 1366 × 595's pin at 320 wide with a 28 px font, once W8 pinned that window again. So
the named windows that ship are 1088 × 524, 1544 × 510 and 1900 × 509. G10's 1024 × 1000 joined its
1280 × 720 and 1100 × 900. Lens's five nits ride along with Ub, which touches the same CSS
(`retro.json`, followUps).

## 11. Fix round 2: a layout shift on `/` at 390 (Atlas)

The close-out's head (20b02c5, notes only) failed B3.9 in CI's shard 3. At 390 × 844 at 4x CPU,
the layout shifted 0.199 from load to the model at rest, where it should be 0. a2c3645 passed the
same code, so the shift is intermittent. But 0.2 on `/` is what a visitor on a slow phone sees, so
the merge waits for its root cause rather than a re-run. Forge reads it the way it read `/trials`'
shift, which came from the parser painting mid-figure.

Fixed (a55d07c). The cause is Ua's own. The sky and the foot stand above and beside the drawing but
come after it in the DOM (B3.16's order). Under a slow CPU, Chromium painted the drawing alone at
the top, and the header then pushed it down: 0.1987 at 390 × 844, and up to 0.323 at 1440 × 900, at
8x. Production showed 0 of 10 at 390 × 844 at 8x. `<link rel="expect" href="#revisions"
blocking="render">` holds the first paint until everything that places the drawing is parsed, and
adds 0 B of script. After the fix: 0 of 48 runs shifted across six windows at 8x, and B3.9 and B1.8
passed 20 of 20 at `--repeat-each=10`. On `/trials`' frame (Pages Router) the link lands in the body,
where it's harmless but not valid. `/trials`' own shift has the same mechanism and is a follow-up.
