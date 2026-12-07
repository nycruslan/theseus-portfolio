# Sprint 102: decisions

## 1. What Eb carries, and what waits (Atlas)

Sprint 101 sent nine debts to Eb (`.crew/sprint/101/decisions.md` 7, 12 to 16). Eb takes the ones its
own code touches: the dark hull's luminance (E14, it is the wash's lighting), the key's swatches
(and Iris may reword the folded rows), and Lens's two comment nits. The rest are geometry or layout
the wash doesn't touch, and they go to Ec, which retunes the riders, or to the sprint after:
leaders 4 px from numbers and station lines at 768 × 1024 and 792 × 575, the stern's density at
1024, "100 86" on one baseline at 1440, the mid-strake air (ruling 7), seat 1.0's dot in Full, the key
on real paper, and 320 × 460's 0.6 px. Keeping them out keeps one decision in this PR: the wash.

## 2. Weeks by the calendar, not by merge weeks (Atlas)

The wash counts whole calendar weeks back from the newest merge's Monday, as the plan says, so an
empty week still ages the planks behind it: today 16 to 22 Nov is wash 2, not 1, because 23 to 29
Nov merged nothing. That is the key's own reading ("none merged" is a row), and the swatches say it.

## 3. Dark mixes darker (Atlas, for the gate)

Iris's light rule mixes `--card-old` toward `--foreground`, which darkens it in light. In dark the
foreground is light, so the same mix would make older planks lighter than the newest. The contract
sets dark's values by the gate instead, from the dark tokens, with the newest lightest.

## 4. Gate: the wash ships in both schemes, lit at 0.2 (Pixel)

**Outcome.** Both schemes hold all three tolerances at 1440 × 900 and 390 × 664, on today's ship and
on a four-week stand-in, with the card's lit share at rest cut to **0.2** in both (`WASH_LIT`; the
dark rig at × 1, `WASH_DARK_GAIN`). Iris's 0.25 fails in light at 390 × 664 on the build: seat
6.0, 7 pixels after the inset, reads 0.032 under its week. Dark's newest week reads relative
luminance 0.287 (E14 asks 0.15). Dark needs one thing from the numbers' own treatment, below.

**The values, for `--wash-0` … `--wash-3`** (mixes in linear light, rounded to opaque hex):

| Wash | Light (Iris's call 4) | OKLab L | Dark | OKLab L | Relative luminance |
|---|---|---|---|---|---|
| 0, newest | `#fbfaf7`, `--card` | 0.985 | `#949d9f`, `--card` with 30 % `--foreground` | 0.689 | 0.329 |
| 1 | `#d9e0dc`, `--card-old` | 0.900 | `#58646a`, `--card` | 0.495 | 0.122 |
| 2 | `#c7cdca`, `--card-old` with 18 % `--foreground` | 0.843 | `#434e53`, `--card` with 50 % `--card-old` | 0.416 | 0.073 |
| 3 | `#bcc2bf`, with 28 % | 0.808 | `#222d31`, `--card-old` | 0.289 | 0.024 |

Dark mirrors light: there the newest is the card and age greys it toward the ink; here the newest is
the card lit toward the ink and age sinks it to `--card-old`, so in both the newest is palest and
the oldest is the original plank's own face.

**The table** (Full at rest, the build's own lighting, SwiftShader, DPR 1; numbers and leaders
hidden; each plank's pixels from an ID pass of the card, inset 1 px from every edge, as Iris read
them; a plank the inset empties is skipped). Today's ship holds weeks 0 (since 30 Nov) and 2 (16 to
22 Nov). L is each plank's median; the swatch is the median of its week's planks.

| Scheme, window | Week 0: planks, L range, swatch | Week 2: planks, L range, swatch | Gap | Largest spread | Worst plank to its swatch | Newest lightest |
|---|---|---|---|---|---|---|
| Light, 1440 × 900 | 14, 0.936 to 0.976, 0.954 | 6, 0.805 to 0.830, 0.817 | 0.137 | 0.040 | 0.022 | yes |
| Light, 390 × 664 | 14, 0.924 to 0.975, 0.951 | 6, 0.802 to 0.827, 0.815 | 0.137 | 0.051 | 0.027 | yes |
| Dark, 1440 × 900 | 14, 0.646 to 0.673, 0.659 | 6, 0.391 to 0.405, 0.400 | 0.259 | 0.027 | 0.015 | yes |
| Dark, 390 × 664 | 14, 0.644 to 0.673, 0.657 | 6, 0.390 to 0.405, 0.400 | 0.257 | 0.029 | 0.016 | yes |

The four-week stand-in (the seats by sprint, newest 6 in wash 0, then 6, 5 and the rest) holds too:
light gaps 0.081, 0.050 and 0.042 against a largest spread of 0.034 (1440) and 0.040 (390), worst
plank 0.023 and 0.027; dark gaps 0.183, 0.072 and 0.124 against 0.023 and 0.026, worst 0.016 and
0.019. Light's washes 2 and 3 are its closest pair (0.042 at 390), so a light ship holding both is
the case to watch: the first merge on or after 7 Dec moves today's wash 2 to 3 and empties 2, and
a ship holds both again only from the week of 14 Dec.

Light at 0.25 for the record: 1440 passes (worst 0.028), 390 fails (0.032, and the stand-in's
spread 0.049 exceeds its 0.045 gap). At 0.15 every reading passes with more room (light 390 worst
0.024) but the hull is flatter; 0.2 is the most form that holds.

**Numbers (E13), from the same pixels.** Light keeps `--foreground` on every wash: the 17 numbers
inside planks at 1440 measure 9.45:1 at least, and the flat fills 16.6 to 9.6:1. In dark the
newest wash is too light for the light ink (2.41:1 rendered, 2.27 flat), so a number on a wash-0
plank takes the film's ink, `--background`: 5.30:1 at least rendered at 1440 (5.25 at 390), 6.44
flat. Washes 1 to 3 keep `--foreground`: 5.21, 7.33 and 11.69 rendered at least, 4.99, 7.00 and
11.55 flat. A number led out onto the film keeps `--foreground` whatever its plank. That is the
numbers' own treatment ruling 6 asks for; the hull isn't dimmed for it.

**Needs decision (Iris):** dark ink on the newest planks in dark (the only treatment the numbers
can measure against their own plank, E13), and the deck (the hull's inside, not a plank), which
stays `--card` in both schemes: in dark it reads a step darker than the newest planks, as the
inside in shade.

**Retaken on the integrated head (Pixel, resumed run).** The table above was read with the tokens
set in the page. It is retaken on pixel/102 with forge/102 (282b4b9, the tokens in
`app/globals.css`) and probe/102 merged, by Probe's plank map (`e2e/wash.ts`) with the numbers,
the key and the leaders hidden, SwiftShader at DPR 1, each frame at rest (`still`, the cloud's
stall):

| Scheme, window | Week 0: planks, L range, swatch | Week 2: planks, L range, swatch | Gap | Largest spread | Worst plank | Newest lightest | Newest week's luminance |
|---|---|---|---|---|---|---|---|
| Light, 1440 × 900 | 14, 0.936 to 0.976, 0.954 | 6, 0.805 to 0.830, 0.821 | 0.133 | 0.040 | 0.022 | yes | 0.870 |
| Light, 390 × 664 | 14, 0.936 to 0.975, 0.951 | 6, 0.802 to 0.826, 0.818 | 0.133 | 0.039 | 0.024 | yes | 0.861 |
| Dark, 1440 × 900 | 14, 0.646 to 0.673, 0.660 | 6, 0.391 to 0.405, 0.402 | 0.259 | 0.027 | 0.014 | yes | 0.289 |
| Dark, 390 × 664 | 14, 0.644 to 0.673, 0.657 | 6, 0.391 to 0.405, 0.402 | 0.255 | 0.029 | 0.016 | yes | 0.285 |

The four-week stand-in holds as before: light gaps 0.081, 0.049 and 0.044 at 1440 (0.079, 0.049,
0.042 at 390) against a largest spread of 0.034 (0.036), worst plank 0.023 (0.027); dark gaps
0.183, 0.072 and 0.124 (0.180, 0.073, 0.124) against 0.023 (0.026), worst 0.016 (0.019). 3.0 and
5.0 leave no pixel after the inset at either window and are skipped, so 20 of 22 are read. The
key's rendered swatches (`--wash-lit-n`, read back by the chunk) come within 0.007 in L of their
measured swatches in light and 0.004 in dark at 1440 (E12 allows 0.03). The ruling stands: both
schemes wash, lit at 0.2.

## 5. E17, Iris's read, and the builders' four questions (Iris)

**Read.** On 05b06d9 against production, SwiftShader at DPR 1, light and dark, Full at rest and
Off: better at 1440 × 900 and 1366 × 625 (the week reads from the hull before a number is read:
two tones, newest palest, and the key's swatches match them); a little better at 1024 × 768; the
same at 390 × 664, where the tones read as new and weathered timber with no key to name them. The
light hull at lit 0.2 is flatter than production's (the bilge's shading is gone), which is the
gate's price and worth paying. Off and print carry the wash cleanly; forced colours drop it. axe
finds nothing serious at 1440 or 390 in either scheme, Full or Off; the detector reports the same
warnings as production and no error; 320 × 460 doesn't scroll sideways.

I also built the head with stand-in records for #182 merging on 7 Dec (it is the first merge on or
after 7 Dec, so production shows this state from the merge on): one wash-0 plank (102, at the
keel), 16 at wash 1, 5 at wash 3. The gate holds on it (light gaps 0.067 and 0.084 against a 0.037
spread, dark 0.173 and 0.192 against 0.021, at 1440 and 390, no plank off), but its key reads
"Before 30 Nov · 5 of 17", which is false: 84 sprints merged before 30 Nov, and the caption above
says "of 101 laid". So the verdict is changes: 5.4 must land before the merge, and 5.3 and 5.5,
a line or two each in the same files, should ride with it.

**5.1 Dark ink on the newest planks, in dark (Pixel): keep.** The ink follows the ground under the
number, as a chart letters a pale fill dark; it reads as print, holds E13 and dims nothing.

**5.2 The deck stays `--card` (Pixel): keep.** In dark it reads as the hull's inside in shade, a
step under the newest planks; lit to the newest wash it would be the band's brightest mass. It
carries no number, so no visitor reads it as a week.

**5.3 The led numbers' ink during the loft (Pixel, `lib/model/ghost.ts`, the `data-led` toggle):
switch on the eased progress, not the first frame and not the time midpoint.** Frames on the clock
at 1440 × 900 in dark: from frame 1 to about 12, 89, 97, 100 and 93 sit wholly on their wash-0
planks in light ink (light on light); they straddle the outline at frames 12 to 18 (e 0.34 to
0.46) and stand on the film from frame 20 (e 0.49). The time midpoint (1.2 s) is e 0.92, so
switching there leaves dark ink on the film for most of a second, worse than today. Make it
`e >= 0.4`, and check by frames at 1440 × 900 and 1024 × 768 that no led number shows light ink
wholly inside a wash-0 plank, or dark ink wholly on the film, on any frame.

**5.4 The folded row (Forge, `lib/ship-key.ts`; Probe, `e2e/ship.ts`'s oracle): "Before <d Mon> ·
A of M", with M every merge dated before that Monday, not only the folded weeks'.** "Before 30 Nov
· 5 of 17" says 17 merged before 30 Nov. Counted over everything its words cover, the row reads
"Before 30 Nov · 5 of 84": five planks still aboard of the 84 laid before, the ship of Theseus in
one row. The rows then sum to the caption, A to its 22 aboard and M to its 101 laid. The dates stay
as they are, so no row is wider than today's. This replaces decision 15's "A and M summed" for M;
`data-merged` on the row carries the new M.

**5.5 No year in the key (Forge, `lib/ship-key.ts`; Probe, the oracle): drop it, in every row.**
The rows run newest first from the newest merge and reach back a few weeks, so "28 Dec to 3 Jan"
under "Since 4 Jan" can't be read as any other year, and the Log dates every merge in full. With no
year, the widest one-week dates of the whole year are this week's own, "30 Nov to 6 Dec" (91 px in
the shell, measured over every Monday of 2026), so no week sets wider than the key does today.
Forge confirms in the shell that a cross-month run of empty weeks ("23 Nov to 6 Dec · none
merged") stays left of the drawing's first line at 1024 × 768 and 1366 × 595.

**Kept for later.** At 1440, "30 Nov to 6 Dec" sets the dates column so its count stands 8 px off
("6 Dec 16 of 16" nearly reads as one date); 12 px would be calmer if the widest rows allow it.
The flatter light hull could get its form back without moving any plank's tone: a 1 px shade
under each seam, lapstrake fashion, so the hull reads clinker-built and every plank keeps one wash.

## 6. The fix round on Iris's read (Atlas)

- **5.4 and 5.5 landed as ruled** (Forge a9d7d5f, Probe 0d4e2f8): the folded row's M counts every
  merge dated before its Monday, so after this PR merges the key reads "Before 30 Nov · 5 of 84"
  and its rows sum to the caption's aboard and laid; no row prints a year. This changes E3 as
  sprint 101's decision 15 set it (M summed over the folded weeks): B2.3 now asserts the new M, the
  M sum, and on its four-new-weeks site that the new M exceeds the old.
- **5.3 lands as each number's own crossing, not `e >= 0.4`** (Pixel ebcb311). Iris's ruling named
  a threshold and a frame check; the check is the outcome she asked for, and no single progress
  passes it at 1024 × 768 (97 is wholly on the film from frame 14 while 94 is still wholly on its
  plank at frame 24). `e >= 0.4` left 1 violation at 1440 and 17 at 1024; the crossing leaves 0 at
  both. A number switches ink when its box's middle crosses the hull's lowest edge at its column.
  Iris confirms the feel on a real GPU at her next read.
- **The cross-month empty run's 5 px** (Forge's side effect): a row like "23 Nov to 6 Dec · none
  merged" needs 205 px of a 200 px caption at 1024 to 1279, and the table narrows the swatch's air
  from 10 to 5 px in that key only. Nothing overlaps; it needs a merge-free week straddling a month
  end. Left as built; it goes with Iris's 12 px count gap to the next sprint that touches the key.
