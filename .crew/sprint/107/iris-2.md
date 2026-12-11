# Iris's second read: the week, replayed (sprint 107, `d93ffa8`)

**Verdict: ship. 9.1/10 for the replay at 1440, level with my canvas.** It's up from 8.75 at
`c502394`. All six of my changes landed and hold in the frames, and better than production, which
plays one plank. No round needed. Two nits for follow-ups are at the end.

All the frames are Playwright's clock on SwiftShader, from my own build of `d93ffa8` (`next start`
on port 3471, now stopped).
- **The hooks:** the sentence reads "Since 30 Nov his crew has replaced 21 of the 22".
  `data-moment-in` is 86 to 106 against `data-moment-out` 64 to 84.
- **Timing:** `playing` starts 16 ms after `settled` at 1440, 1366, 390 and 320, in light and dark.
  It ends `done` at 2,800 ms at 1440. The coarser reads at the other windows put it between 2,600
  and 2,900.
- **Calm and reduced motion:** both are `done` and marked from the first read, at every window I
  read.

## First verdict: against production

**Better.** I read production at 1440 × 900 on the clock (`theseus-portfolio.vercel.app`, `sheets2/prod.png`). It
plays Ec's one plank (84 out of 106's seat) inside the loft and settles at about 5 s. The head
plays the week: 21 planks out in pencil, the hull open, then back in merge order, inking. At rest
the two pages are the same.

## Scores (`design/rubric.md`, fresh against the owner's calibration)

The criteria are design ×2 / originality ×2 / craft / functionality.

| Frame | `d93ffa8` | `c502394` | Canvas |
|---|---|---|---|
| **The replay, 1440 × 900 light** | **9.1** (9 / 9.5 / 8.5 / 9) | 8.75 | 9.1 |
| The replay, 1440 dark | 9.0 (9 / 9.5 / 8 / 9) | 8.5 | Open beat 8.8 |
| The replay, 1366 × 625 | 9.0 (9 / 9.5 / 8 / 9) | — | — |
| The replay, 390 × 664 | 8.7 (8.5 / 9 / 8 / 9) | 8.6 | — |
| The replay, 320 × 568 | 8.5 (8.5 / 8.5 / 8 / 9) | — | — |
| **The marked still, Calm, 1440 light** | **8.7** (8.5 / 9 / 8 / 9) | 8.7 | 8.75 (its legend is Fc's) |
| The marked still, 390 | 8.5 (8.5 / 8.5 / 8 / 9) | 8.2 | — |

## The six changes, as read

1. **The counter's planks lift as strips.** Seats 1.0 to 5.0 no longer fan, going out (66, 67,
   74, 75 from 240 to 600 ms) or coming in (88, 89, 96, 97 from 1,400 to 2,400 ms):
   `sheets2/out-a.png`, `out-b.png`, `in-a.png` and `in-b.png`, and the same at 1366, 390 and 320.
2. **The dark inside is `#080e10`**, against `#222b2f` for 85, the oldest plank (1.35:1; the build
   before was 1.09:1). The open hull reads as holes, with 85 alone, at 1440 and 390
   (`sheets2/d-a.png`, `sheets2/dp.png`).
3. **The out's peak is a ripple:** about 7 planks in the air at 420 to 600 ms, each with its
   number, and holes opening between them (`sheets2/out-b.png`). The last is gone by 900.
4. **The phone's 84 holds its leader in ink through 690 ms, then cuts to its plank at 720**
   (30 ms steps, `sheets2/p84.png`). It never stands in the station figures' row. At 1440 the
   led-out 64 cuts from its leader to its plank by 120 ms (`sheets2/zoom-a.png`).
5. **The phone's rim is 1 px.** A column profile at x 280 of the 390 Calm still gives clear middles
   of 10 of 14, 5.5 of 10, 4 of 8 and 3.5 of 7 CSS px; before, they were 6, 1.5, 1.5 and about 1.
   The wash reads again, light and dark (`sheets2/calmphone.png`).
6. **`decisions.md` 2 to 4** record the server's hooks, the clock, the too-slow rule and the draw.

## Hard gates

- **Placeholders:** none added. Fb's only HTML is the `data-*` hooks on `[data-plan]`.
- **axe:** no serious or critical issues at 1440 × 900 and 390 × 664, in light and dark, in Full
  and in Calm, each read after `done`.
- **The detector:** `[]` on the changed components (my early read).
- **Reduced motion:** it never plays and ends on the marked still (`r1366`, `rd390`).
- **Reflow at 320:** `scrollWidth` stays 320 from load through the replay (16 reads, 400 ms apart).
- **The phone budget:** not measured by me. Fb leaves LCP as text and adds no layout box; CLS 0
  and the chunk's bytes are Probe's G7.

## Nits (follow-ups, not worth a round)

- **The far side shows below the stern's outline.** During the open beat, two small arcs of the far
  side's lines show under the near outline at the counter, where 78's leader meets the hull: about
  12 × 7 px at 1440, from about 900 to 1,300 ms (`px/oval-1100.png`). They read as a stray pencil
  mark. Clip both faces' far-side lines to the near outline, or leave it.
- **Two numbers sit close for a moment.** At 240 ms the riding 64 (pencil, on its chip) sits about
  8 px from the inked led-out 75 (`sheets2/zoom-a.png`). Tone keeps them apart, and it lasts about
  150 ms.
- **Roll about the plank's own chord.** Pixel's follow-up, the principled form of change 1. It
  isn't needed for the look.

## Frames read (all under `/tmp/claude-0/-home-user-theseus-portfolio/ed2475d5-217b-5732-8047-ba202c651cb5/scratchpad/iris107/`)

- **1440 light, 0 to 3,200 ms** (60 ms steps through the out, 100 ms through the refit):
  `shots2/l1440-*.png`, `sheets2/out-a.png` to `out-c.png`, `sheets2/in-a.png` and `in-b.png`.
- **1440 dark:** `shots2/d1440-*.png`, `sheets2/d-a.png` and `sheets2/d-b.png`.
- **1366 × 625:** `shots2/l1366-*.png`, `sheets2/m-a.png` to `m-c.png`.
- **390 × 664 at 2x:**
  - light: `shots2/l390-*.png`, `sheets2/p-a.png` and `p-b.png`;
  - dark: `shots2/d390-*.png` and `sheets2/dp.png`;
  - the number cut: `shots2/p84-*.png` and `sheets2/p84.png`.
- **320 × 568 at 2x:** `shots2/l320-*.png`, `sheets2/s-a.png` and `s-b.png`.
- **The marked stills:**
  - Calm, 1440 at 2x, light and dark: `sheets2/calm1440.png`;
  - Calm 390, and reduced motion 390 dark: `sheets2/calmphone.png`;
  - Calm 320, and reduced motion 1366: `sheets2/still-small.png`.
- **Production, 1440:** `prod/prod1440-*.png` and `sheets2/prod.png`.
- **Pixel's own:** `.crew/screenshots/107/` in Pixel's worktree (the sheets and stills).

## What I couldn't read

- **The replay beside a live pencil plank.** Production shows 107 in pencil with its copper tip on
  85's seat today. My server has no feed, so I never saw the replay play around a drawing-now plank.
  The hooks are Probe's G1 (the live fixture), but the look is unread. Worth one look on the
  preview while a sprint is live.
- The one-seat and 22-seat fixtures, and the stalled loft's marked ending.
- A real GPU, phone, Safari or Firefox. Feel and frame rate are unread.
- 1024 × 768, forced colours and print.
