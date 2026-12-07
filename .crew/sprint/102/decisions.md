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
