# Sprint 110 direction (Iris): Drawing now, on the canvas

**The canvas:** https://claude.ai/artifact/BUjZE7it1z95LjcgZsHPNB. It has seven artboards, each
showing production beside the change at the same window. Its frames are
`.crew/sprint/110/design/now-*.webp`, listed in `frames.json`.

**Recommended:**
- **The words:** the working agent's own line, lettered in ink in the band's clear strip.
- **The leader:** an ink leader drawn in the page, from just above the copper tip.
- **Phones:** the crew line names who is at work.
- **The rest:** stays today's.

There is no card, pill or glow, and copper stays the pen's alone. All four of decision 4's stop
rules hold, with the numbers below.

## How the canvas was made

- **Read on production** on 12 Dec, 07:36 to 07:48 UTC, during sprint 110's live run. Each render
  took the live render: the script retried until `[data-foot-lead]` read `live`, because the edge
  cache once handed back an older render without the pencil.
- **Browser:** Playwright 1.64's headless shell on SwiftShader, DPR 2, first visits.
- **What I drew over the real page** (`now.mjs` in my scratchpad):
  - The label and leader are an HTML and SVG layer over the canvas.
  - The ticks are /crew's `MARKS` (first 10, pitch 5, length 4 hull units, 1.4 px).
- **The words are the feed's own**, read from `/api/crew` at render. Each frame names the command I
  was running: the role `line` for Iris was my own Bash description.
- **Other seats:** I moved the pencil by re-pointing the server drawing's `path[data-pencil]` and
  remounting (Off, then Full).
- **Rest:** I removed the pencil, the key's copper row and the live foot line. The foot then reads
  production's rest words: "Crew resting. Sprint 109 merged 12 Dec, 07:06 UTC."
- **Scores** are fresh against the calibration. My review chain runs about 0.1 to 0.2 higher, so
  the fresh read is the one I hold to.

## Scores per frame

| Frame | Production | Drawing now | D ×2 / O ×2 / C / F |
|---|---|---|---|
| 1440 × 900, live | 8.75 | **9.1** | 9 / 9.5 / 8.5 / 9 |
| 1366 × 625, live | 8.6 | **9.0** | 9 / 9.5 / 8 / 9 |
| 1024 × 768, live | 8.6 | **8.8** | 8.5 / 9.5 / 8 / 9 |
| 390 × 664, names form | 8.1 | **8.5** | 8.5 / 8.5 / 8 / 9 |
| 320 × 568, names form (two or three names) | 7.7 | **8.0** | 8 / 8 / 7.5 / 8.5 |
| 1440 × 900, dark | 8.6 | **9.1** | 9 / 9.5 / 8.5 / 9 |
| 1440 × 900, Off (the server's words) | 8.6 | **8.9** | 9 / 9 / 8.5 / 9 |
| 1440 × 900, rest with 109's tally in ink | 8.75 | 8.7, **cut** | 8.5 / 9 / 8 / 9 |
| Bow seat 0.2, 1440 | (no such frame) | 9.1 | 9 / 9.5 / 8.5 / 9 |
| Low seat 6.0, 1440 | (no such frame) | 8.75 | 8.5 / 9.5 / 7.5 / 9 |

**Better at every live window.** The crew's work becomes the first thing on the sheet after his
name and platform, in the drawing's own grammar. No other portfolio letters its builders' current
command on its hero.

**What holds it down:**
- At 1024 the label sits only 13.8 px clear of the hull.
- A low seat's leader crosses five lifts.
- The tally's 5 px ticks are small at 1x.

## Decision 4's stop rule: it holds

**1. The label sits in the clear strip without touching a plank number.**

| Window or seat | Label | Clear of the hull below | Hull painted under it | Numbers within 4 px |
|---|---|---|---|---|
| 1440 × 900 | 402 × 36 at (526, 530) | 39.9 px | 0 px | none |
| 1366 × 625 | at y 324 | 27.2 px | 0 px | none |
| 1024 × 768 | at y 470 | 13.8 px | 0 px | none |
| Bow seat, 1440 | (flipped aft) | 26.4 px | 0 px | none |
| Low seat, 1440 | (elbow 48 px aft) | 28.4 px | 0 px | none, after the slide |

- Every label is inside `[data-plan]`, W2's box (16, 517.1, 1408 × 309.0 at 1440).
- No number lies within 4 px of a leader. At the low seat that holds only after its elbow slides
  48 px aft to clear 106.

**2. The phone line holds within 51 characters.** The names form is 43 characters with two agents
and 50 with three, one 18 px line at 390 × 664 and 320 × 568. At 320 the three-name line ends at
x 290 of 304, so 14 px (4.8%) is left. CI's shell sets 1 to 5% wider, so Ga measures that case in
the suite's shell.

**3. Every contact link stays in its pinned window,** unmoved to the tenth:
- 868.2 at 1440 × 900;
- 598.1 at 1366 × 625;
- 751.0 at 1024 × 768;
- 640.9 at 390 × 664;
- 549.5 at 320 × 568.

**4. Nothing above the band moves.** At 1440 × 900 and 1366 × 625 every box above `[data-plan]`
read the same before and after (`aboveUnchanged`). The label is lettering inside the band.

## Answers to the plan's nine questions

1. **The words below 1024: (c), the names form, always.**
   - **What it reads:** "His AI crew is at work now: Atlas and Iris.", after a 7 px copper dot that echoes the
     pen's, in ink rather than today's graphite. With four or more agents it reads "Atlas and 3
     others".
   - **Why not (a):** the role form drops "AI". "Iris: Crop the …" reads as a person. It also fit
     51 for only 3 of the 6 role lines the feed served for me this session (40, 51, 77, 71, 21 and
     70 characters with "Iris: ").
   - **Why not (b):** it takes the since-sentence off the phone during 40% of visits, against
     Fd's own stop rule.
   - **What the phone loses:** the action. It lives from 1024 and on `/crew`.
2. **From 1024: the role form, verbatim and whole.**
   - **Line 1:** "**Iris:** Crop the 1440 frame around the bow" (the name at weight 600, the agent's line in
     ink).
   - **Line 2:** "His AI crew, sprint 110 · 07:38 UTC", in graphite.
   - **Why not `now`:** at 07:25 the feed's `now` was the Studio's own cut, "Iris is on “Count the
     signed rows and plank links in produc…”", which is clipped mid-word.
   - **The cap:** line 1 holds one line at its measure. A line that doesn't fit falls back to
     "At work now: Atlas and Iris." The two-line cap holds 1024's 13.8 px of clearance: a third
     line (18 px) would touch the hull.
3. **Ink words beside the copper tip.** B4.17 and K3 stay unwidened. Contrast:
   - light: ink 15.1:1, graphite 5.9:1;
   - dark: 14.6:1 and 7.8:1.
4. **The leader is drawn in the page layer**, 1 px ink, like the led-out numbers' leaders.
   - It starts 3 px above the dot's top edge, so the dot stays whole (W12).
   - It runs straight to an elbow at the first line's middle, then 8 px toward the words.
   - The elbow slides along the strip in 12 px steps, up to 160 px, until the leader clears every
     number by 4 px.
   - Once the dot is more than 80 px past the band's middle toward the bow, the words run aft, right-aligned.
5. **The foot's "In progress" line stays,** so K3 is unedited. It carries the revision's signatures
   ("By Iris and Quill so far") and the copper "drawing now". The label carries this minute's
   command. The label's second line leaves out the goal, so the goal isn't said twice.
6. **Every seat:** the canvas shows today's stern seat 0.0, a bow seat 0.2 (the words flip aft) and
   a low seat 6.0 (a 257 px leader).
   - All three hold the stop rule. The low seat costs craft.
   - Probe sweeps the 22 seats at 1440 × 900, 1366 × 625 and 1024 × 768 on fixtures, with the
     slide and the flip.
7. **No link in the label**, and no new Tab stop. The foot's pencil row already links to `/crew`,
   and "Live Studio" is in the links row.
8. **The time is the answer's own clock**, as Quill's rules say: when the feed said it.
   - Not `lastEventAt`: moments come hours apart and would date "now" falsely.
   - Poll at load only when the served words are over 60 s old. Pixel measures that against the
     stillness reads.
9. **Open (not drawn):**
   - Open has no copper tip, so the label leads out from the pencil's number with a graphite
     leader.
   - Line 1 is `health`'s line, verbatim and on one line. Line 2 is unchanged.

## Notes for Ga's contract

- **Type and place:**
  - 13/18 px. The label's top is the caption's first-line top (530.1 at 1440, 324.3 at 1366,
    470.2 at 1024), so the two share a line.
  - Its measure is min(520, the room to the band's edge less 24).
  - A film-coloured fill reaches 2 px past the glyphs, for LCD text over the model's layer
    (STATE, Specs). It is the ground's own colour, so it is not a card.
- **Fallbacks:**
  - Line 1 never wraps; past one line it takes the names form.
  - Phones take the names form only. Resting and down keep today's words. The since-sentence is
    untouched.
- **Gc's tally:**
  - It uses /crew's `MARKS`, in graphite and only from 1024. At 390 its pitch would be 2.6 px,
    which reads as a smudge.
  - Its ticks hang 4 units below the seam (5.4 px at 1440), past B4.21's 5 px reach. Either draw
    them in the page layer or have Lens accept a measured reach.
  - **Rest keeps no marks:** ten ink ticks under 109 read as a scale mark without the pen that made
    them, so they are decoration by decision 2's rule.
- **What isn't verified:**
  - a real GPU, Safari or Firefox;
  - CI's shell for the 320 three-name fit;
  - the open state;
  - every seat other than the three drawn;
  - 768 to 1023.

  Below 1024 the canvas follows the plan: the crew line's rule.
