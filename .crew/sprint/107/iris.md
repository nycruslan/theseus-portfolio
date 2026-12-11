# Iris's early read: the week, replayed (sprint 107, `c502394`)

**Verdict: changes.** This is an early read, not the review. The replay plays every beat the
contract names, in order, and it ends right every way. Three craft faults hold it under my canvas's
9.1, and I prototyped all three on this build. With them it reads at 9.1.

All the frames are Playwright's clock on SwiftShader, from my own build of `c502394` (`next start`
on port 3471, now stopped). On today's records the sentence reads "Since 30 Nov his crew has
replaced 21 of the 22", and `data-moment-in` is 86 to 106 against `data-moment-out` 64 to 84.
`playing` starts 16 ms after `settled` and ends `done` at 2,800 ms. The hooks are in
`shots/l1440.json`.

## Scores (`design/rubric.md`, fresh against the owner's calibration)

The criteria are design ×2 / originality ×2 / craft / functionality.

| Frame | Build | Canvas | What holds it |
|---|---|---|---|
| **The replay, 1440 × 900 light** | **8.75** (8.5 / 9.5 / 7.5 / 9) | 9.1 (9 / 9.5 / 8.5 / 9) | Counter fans; a flurry at the out's peak (changes 1 and 3) |
| The replay with changes 1 to 3 (prototyped) | about 9.1 (9 / 9.5 / 8.5 / 9) | 9.1 | |
| The replay, dark, 1440 | 8.5 (8 / 9.5 / 7 / 9) | Open beat 8.8 | The open hull doesn't read (change 2) |
| The replay, 390 × 664 | 8.6 (8.5 / 9 / 7.5 / 9) | Open beat drawn, not scored | 84 sits in the station figures' row (change 4) |
| **The marked still, Calm, 1440 light** | **8.7** (8.5 / 9 / 8 / 9) | 8.75 (8.5 / 9 / 8 / 9.5) | The same; only the legend is missing, which is Fc's by the contract |
| The marked still, dark, 1440 | 8.7 | Not rendered | Reads; the rim is lighter than the dark planks |
| The marked still, 390 × 664 | 8.2 (8 / 8.5 / 7 / 9) | Not drawn | The rims cover the planks (change 5) |

**Against production:** better in what it says, since the week replaces Ec's one plank. In craft it
is the same today and better with changes 1 to 3. I didn't re-read production in this session; Ec's
8.7 comes from my canvas.

**Hard gates (as far as an early read goes):**
- Reduced motion: it never plays. It ends `done` with `data-marked` on the still (`r1440w`, `rd390w`).
- impeccable's detector on the two changed components: `[]`.
- I didn't run axe, read the phone budget or check reflow at 320. Fb changes no HTML layout.

## What to keep (better than my canvas)

- **The crossing.** Old planks leave up and astern, and new ones come down from forward. The ship
  moves through its own planks. My canvas drew no refit motion; this is the replay's best idea.
- **The pencil.** Each plank pencils in its seat before it lifts. Every leaving number rides its own
  plank in pencil, and a seated number hides while another plank passes over it (85 is gone from
  360 to 540 ms).
- **The light open beat:** the inside is `#8c9491`, flat and unlit, exactly the canvas
  (`python3 px.py`: Y 0.288 inside against 0.494 for the oldest plank, 85). It holds 900 to about
  1,300 ms, so the open beat lands.
- **The ink:** each number inks on its own plank as it washes.
- **The ending:** `done` is the settled frame with no rim. A replay cut short (resize, crossing,
  hidden tab, too slow) ends on the marked still. Nobody misses it.

## Changes for Pixel

1. **No roll for the counter's planks.**
   - **The fault:** rolled about the hull's long axis, the stern planks fan into curled, bitten
     shards. That's 66, 67, 74 and 75 going out and 88, 89, 96, 97 and 100 coming in. They read as
     torn paper, not planks, for about 1.5 s of the 2.8 s (`sheets/stern.png`: 360, 540, 2,000 and
     2,200 ms).
   - **The cause:** those strakes run off the x axis and curl under the counter, so the roll swings
     their ends through an arc, and the back faces the build drops leave bites.
   - **The fix:** in `movesAt` (`lib/model/moment.ts`), roll only seats that lie along x. My
     prototype zeroes the roll where the seat normal has x < −0.12 and y < −0.5 (seats 1.0, 2.0,
     3.0, 4.0 and 5.0). Those planks lift and drift as the strip they are (`sheets/P-a.png`,
     `sheets/P-b.png`), and the keel strakes keep the roll they need.
   - A roll about each plank's own chord would be the principled version, if the shader can take an
     axis.
   - **Check:** at 480 to 600 ms and 1,600 to 2,200 ms, no plank aft of station 2 is a fan.
2. **The dark inside below the ground, not between the ground and the oldest wash.**
   - **The fault:** the build's dark inside is `#1b2529`, and the oldest plank is `#222b2f` (1.09:1).
     At 1,100 ms the hull reads as dark planks with white seams, and 85, the one plank left, can't
     be found (`sheets/d-b.png`, `sheets/d390.png`).
   - **The fix:** in `seatColours` (`lib/model/stage.ts`), take the card's dark inside from the
     ground toward black, about 55%. That gives `#080e10` on today's ground: 1.35:1 against the
     oldest plank, and darker than the sheet.
   - **Prototyped:** the holes read as holes, and 85 stands alone (`sheets/P-c.png`;
     `sheets/dark-proto.png` puts it beside a paler try, which read as pale planks, as my sprint 105
     lesson says).
   - Leave the yard's `INSIDE_DARK` alone.
   - This is the third item of my canvas's "What holds the replay at 9.1".
3. **Fewer planks in the air at the out's peak.**
   - **The fault:** at 21 seats, each leaving plank's 440 ms with starts 23 ms apart puts about 19
     in flight at once. From 420 to 600 ms that is a flurry of overlapping hatch, close to the
     blanket my amendment ruled out (`sheets/out-c.png`).
   - **The fix:** `OUT_PLANK`'s least goes from 440 to 300. At 21 seats that is 30 ms apart, about
     10 in flight. The out still ends at 900, and counts under about 9 are unchanged.
   - **Prototyped:** each plank reads alone, with holes opening between them (`sheets/P-a.png`).
   - Leave the refit as it is; its inking already sequences it.
4. **The phone's led-out number never sits in the figures' row.**
   - **The fault:** at 390 the newest seat's 84 drops its leader at the lift. It sits alone in pencil
     beside station 5 for about 60 to 90 ms (frames 600 to 660 ms), where it reads as a station
     figure. Then it jumps 40 to 50 CSS px in 60 ms onto its plank (`sheets/p84-a.png`,
     `sheets/p84-b.png`). It breaks my rule in `hull.md`: a led-out number never takes a scale's
     figure row.
   - **The fix:** hand it over as a hard cut at the lift's first frame. The leader and the number go
     together, and the number letters on the plank's face.
   - At 1440 the led-out 64 hops only about 12 px, from 180 to 240 ms, with no figure row near
     (`sheets/n64.png`). So only the phone needs the cut, though one rule for both is fine.
5. **The rim at the phone's scale.**
   - **The fault:** at 390 the replayed planks are 7 to 14 CSS px tall. A rim 1.5 px wide and
     2.25 px in leaves 1 to 6 px of each plank's own wash, so most planks read as two grey lines
     (column profile of `shots/c390-still.png` at x 280). At 1440 the clear middle is 17 to 19 px of
     a 23 to 26 px plank, which is right.
   - **The fix:** below 768, make the rim 1 px wide and 1 px in (or scale `RIM` by the drawing's px
     per hull unit, with a 1 px floor), so the middle keeps about half of each plank.
6. **Write `decisions.md` 2 and 3.**
   - The code cites them (`components/lines-plan.tsx`, `lib/model/mount.ts`), and the contract asks
     for the server's attributes and the too-slow rule there. At `c502394` the file holds only
     Atlas's decision 1.
   - Today's rule: six replay frames in a row over 33.4 ms at 1x end on the marked still. I agree
     with it.

My prototype's diff (not for merging, a scratch build only): `proto/prototype.diff`.

## Frames read (all under `/tmp/claude-0/-home-user-theseus-portfolio/ed2475d5-217b-5732-8047-ba202c651cb5/scratchpad/iris107/`)

- **1440 × 900 light, 0 to 3,200 ms**, every 60 ms through the out and every 100 ms through the
  refit:
  - the frames: `shots/l1440-*.png`;
  - the band sheets: `sheets/out-a.png` to `out-d.png` and `sheets/in-a.png` to `in-e.png`;
  - the zooms: `sheets/stern.png` and `sheets/mid.png`;
  - the loft, rewound: `sheets/loft.png`.
- **1440 dark:** `shots/d1440-*.png`, `sheets/d-a.png` and `sheets/d-b.png`.
- **390 × 664 at 2x, light and dark:**
  - the frames: `shots/l390-*.png` and `shots/d390-*.png`;
  - the sheets: `sheets/p-a.png` to `p-c.png` and `sheets/d390.png`;
  - the riding 84: `sheets/p84-a.png` and `sheets/p84-b.png`.
- **The marked still:**
  - Calm, 1440 at 2x, light and dark: `sheets/calm2x.png` and `sheets/calmdark2x.png`;
  - Calm, 390, light and dark: `sheets/calm390.png`;
  - reduced motion, with fades finished in real time: `shots/r1440w-still.png` and
    `shots/rd390w-still.png`.
- **The prototypes:** `proto/P1440-*.png`, `proto/Pd1440-*.png`, and `sheets/P-a.png` to `P-c.png`.
- **Pixel's own:** `pixel/sheet-a.png`, `sheet-b.png` and `sheet-c.png` under the same scratchpad.

## What I couldn't read

- The one-replayed-seat fixture (Ec's case of one) and the 22-seat fixture. They need Probe's
  fixture sites. By the schedule, 22 seats start 22 ms apart, or about 29 with change 3.
- The stalled loft (E21's 40 ms frames) ending marked. I read Calm and reduced motion only.
- Production side by side, axe, the phone budget, a real GPU or phone, Safari and Firefox. Feel and
  frame rate are unread.
- 1366 × 625, 1024 × 768, 320 × 568, forced colours and print.
- My first reduced-motion frame (`shots/r1440-still.png`) caught the hull's CSS fade mid-way,
  because the page clock doesn't drive CSS. The real-time retake is clean.
