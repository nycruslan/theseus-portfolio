# Sprint 116 proposal (Iris): Signed on the inside, laid out at rest

**One line:** one plank always lies on the sheet, signed by the agents who built it. At rest it is
the newest, during a run the pencil one, and any plank you press. It answers sprint 110's
objection (`decisions.md` 2): `/` at rest now changes for every visitor, on every window.

## The change, as a visitor sees it

- **At rest, from 1024: the newest plank, signed.** It lies in the band's empty sky above the
  stern, drawn flat as the strake a shipwright spiles, with its record lettered on it:
  - the number in the display face (42 px at 1440) and the goal (16 px);
  - `Drawn Forge · Checked Lens · Tested — · Approved Gate` (13 px);
  - over it, "Signed by his AI crew: plank 115, the newest" and "Laid 13 Dec, 14:05".

  Its number on the hull is boxed to match, since a boxed number on this site is a plank.
- **During a run, the same place holds the pencil plank:** hatched, with
  `116 Plan the next milestone · Drawn Iris, Quill · Checked — · Tested — · drawing now` and the
  agent's own line under it. "Drawing now"'s label moves onto it. That gives the live line a
  purpose (Quill's gap 1) and removes the leader that crosses the hull at keel seats (gap 4).
- **Press, tap or arrow to any plank:** it lifts from its seat, turns inside up and flattens into
  that place (the unloft), and its seat stands open.
  - Each plank has an address, `/#107`.
  - Back, Escape or "Put it back" returns the newest.
  - Hovering boxes a number in pencil, and the plank under the pointer stands proud (110's cue).
- **Phones:** a smaller strip in the same face takes the crew line's place under the ship. The since
  sentence stays under it and says "his AI crew", so the phone's first window keeps "AI".

## Quill's two questions (`.crew/sprint/115/demo.md`, "What I'd do next")

1. **What a five-second visitor sees without pressing:** a signed plank. At 1440 it is the largest
   lettering in the band. "Who built this" is answered by roles and agents, "what" by the goal, and
   "is anyone checking" by Checked and Approved. That is belief 2 as evidence: governance, not a
   count. In the sketch it is on screen at all seven windows (six sizes, one also in dark).
2. **How a phone opens a plank:** never by hitting one.
   - The strip is always open, so a phone visitor reads a signed plank before touching anything.
   - The ship is a single button, 328 × 83 at 390 × 664 and 263 × 66 at 320 × 568 (the roadmap's
     painted sizes), so it clears the 44 px targets. Each tap lays the next plank back in merge
     order on the strip and marks its seat; a sideways drag walks plank by plank.
   - The strip's number goes to `/log/N`.
   - My first phone sketch put chevrons on the strip's butt ends. They read as a carousel and cost
     6 px, so I dropped them.

## Production, read this session

Read on 13 Dec, 14:09 to 14:27 UTC: #197's build with sprint 116's run live (pencil 116 at seat
4.2, my own commands on the label; one load read rest), in the suite's headless shell (Playwright
1.64's, Chrome 156) on SwiftShader, warm fonts, 9 s after load. Rounded half up: 110 truncated the
same 8.5/9/8/9 to 8.6, so 8.7 here is no gain.

| Window | D ×2 | O ×2 | C | F | Weighted |
|---|---|---|---|---|---|
| 1440 × 900 | 8.5 | 9 | 8.5 | 9 | **8.75** |
| 1440 × 900, dark | 8.5 | 9 | 8 | 9 | **8.7** |
| 1366 × 625 | 8.5 | 9 | 8 | 9 | **8.7** |
| 1024 × 768 | 8.5 | 9 | 8 | 9 | **8.7** |
| 390 × 664 | 8 | 8 | 7.5 | 9 | **8.1** |
| 320 × 568 | 7.5 | 7.5 | 7.5 | 8.5 | **7.7** |

**What holds production down:**
- **At rest, belief 2 is only claimed.** No plank says who built it above the fold; only the
  Revisions table below it signs its rows.
- **During a run, the label is 13 px and reads as a log line** ("Iris: Print the start of
  production's main element").
- **A press still leaves `/` with no cue** (Ed's gap 4).

## The sketch, scored

Drawn over production's own `/` (`sketch.mjs`, my scratchpad `iris116/`): the label and its leader
hidden, the plank in SVG and HTML with `/log/115`'s words, the hull's number boxed. The 3D is
untouched, so the wide rest frames still show 116 in pencil behind 115's plank.
Frames: `iris-sketch-*` beside `iris-production-*` in `.crew/sprint/116/design/` at 9e97f3a; the
canvas's frames (`direction-iris.md`) replaced them.

**Where the plank sits** (top edge, number size, and clearance below it to plank 110's number):

| Window | Plank | Top | Number | Clear of 110 |
|---|---|---|---|---|
| 1440 | 500 × 66 | y 556 | 42 px | 43 px |
| 1366 | 470 × 62 | y 346 | 40 px | 23 px |
| 1024 | 352 × 50 | y 482 | 32 px | 26 px |

On phones the strip is 358 × 40 at 390 × 664, where the contact links end at 662.9 (production
641), and 288 × 36 at 320 × 568, links ending at 567.5 (549.5). No window scrolls sideways.
**Contrast:** in light, ink 16.6:1 and graphite 6.5:1 on the card colour; in dark, ink 7.2:1 on
vellum and labels in `#b9c2c5` 4.8:1 (dark graphite would be 3.8:1).

| Frame | D ×2 | O ×2 | C | F | Weighted | Against production |
|---|---|---|---|---|---|---|
| 1440 × 900, 115 at rest | 9 | 9.5 | 8 | 9.5 | **9.1** | Better (8.75) |
| 1440 × 900, 116 live | 9 | 9.5 | 7.5 | 9.5 | **9.0** | Better (8.75): goal, who and what together |
| 1440 × 900, dark | 9 | 9.5 | 8 | 9.5 | **9.1** | Better (8.7) |
| 1366 × 625 | 8.5 | 9.5 | 7.5 | 9.5 | **8.8** | Better (8.7) |
| 1024 × 768 | 8.5 | 9 | 7.5 | 9.5 | **8.7** | The same (8.7) |
| 390 × 664 | 8.5 | 8.5 | 7.5 | 9 | **8.4** | Better (8.1) |
| 320 × 568 | 8 | 8 | 7 | 8.5 | **7.9** | Better (7.7) |

**What holds the sketch down:**
- **1024 is cramped.** The goal moves above the plank and "Signed by his AI crew" drops, so 1024
  only matches production. The canvas must find 1024's own form.
- **The shape is hand-drawn.** The strake still reads slightly as a tag. It should be developed from
  the plank's two seams (`lib/half-model.ts`).
- **At 1366, the bow end comes within a few px of the sheer.**
- **The live form's third line runs onto the strake's lower edge.**
- **Phones have no slack** (1.1 px at 390, 0.5 px at 320). Once the number's link takes a 44 px
  box, 320 may not fit.

**Tried and cut:** a leader from the plank to its seat ran about 175 px through five planks to 115
on the keel and read as a station line, so the boxed number links them at rest and the unloft's
motion does on a press. A rim can't single the seat out, since the marked still rims every replaced
plank. The stop rules use this fresh read, the stricter: my chain put production near 8.9 in 110.

## What it serves, and what I steered away from

- **Belief 2 for every visit,** including the three in five that land at rest, which "Drawing now"
  leaves unchanged (`demo.md`). **Principles 2 and 3:** only the plank's own record and who
  approved it. **Principle 4:** the plank laid out is a drawing's detail, a convention the sheet
  already uses (Detail A); the unloft is the one new moment.
- **Defaults I'm steering away from:** a "latest commit" card with avatars and a hash; a tooltip,
  popover, modal or drawer; carousel chevrons; a "click to explore" pill; a glow on hover; orbit
  controls or an exploded view.
- **Set aside:** initials on all 22 planks at rest (88 names at hull scale is noise); an inboard
  viewpoint (a camera move with nothing to read at the end); the label beside the plank (two
  lettered objects and two leaders in one strip).

## Sequence (each leaves the site whole; Probe picks a prefix, G and H being taken)

1. **The plank laid out, still (M, Forge; Probe's contract first).** Rendered on the server from
   the records, so it reads without JS or WebGL; the hull's number boxed; the phone strip and "AI"
   in the phone's since line; during a run the pencil form takes the label's words, with "Drawing
   now"'s poll and caps. **This sprint alone changes `/` at rest everywhere.**
2. **Any plank opens (M, Forge with Pixel).** Press, tap, Enter or Space; arrows walk in merge
   order; below 1024 the ship is the button. `/#N` pushes history; Back, Escape and "Put it back"
   close it and return focus. An older plank's words fill the plank's held box. Calm fades.
3. **The unloft (M, Pixel).** Lift, turn and flatten in about 700 ms, back in 500 ms; the proud cue
   with its own edges and a shadow line; Calm and reduced motion a 200 ms fade, Off a cut.
4. **The demo (S, Quill, notes only).** Cold five-second reads at the six windows, at rest and live,
   and whether a visitor finds, opens and puts back a plank unaided.

## Budgets and stop rules

**Budgets:** sprint 1 adds +0 B of script on `/`; its HTML is about 1 KB before gzip (my
estimate), so E23 is re-recorded with that reason. Sprints 2 and 3 add at most +3 KB gzip to the 3D
chunk. INP at most 200 ms on the slow profile; CLS 0, since the plank holds its size in every
state; no plank number is ever covered.

**Stop rules:**
- **On the canvas, before sprint 1:**
  - The rest frame scores at least 9.0 at 1440 and 8.5 at 390 × 664.
  - It beats production at all six windows, 1024 included, where the sketch only matches.
  - The plank clears every number and the sheer by 4 px at every seat, at 1440 × 900, 1366 × 625
    and 1024 × 768.
  - Every contact link stays inside 390 × 664 and 320 × 568, at rest, live and open.

  If any of these fails, the milestone doesn't start and the next plan starts from Quill's.
- **After sprint 1:** if Quill's cold read at 1440 and 390 can't name who drew and who approved the
  newest plank, the plank reverts and sprints 2 and 3 don't start.
- **If the pencil form can't hold the live line within the label's caps at every seat:** the label
  stays as it is, and during runs the plank shows the newest merged one.
- **The unloft is cut** if it reads as a flip card, overruns the chunk budget, or delays the loft
  or the replay by a frame. The proud cue alone is cut if it reads as a misregistration.
- **The ship as a button is cut** if in Quill's demo a tap on it scrolls the page or misfires. The
  strip's number to `/log/N` then stays the phone's way in.

**Cut:** the newest seat open at rest (a hole in the newest plank reads as damage); "went wrong"
at rest; tokens and minutes (the Log has them).

## Owner's pick (can be undone)

The same as 110: the open plank's face prints the sprint's first "went wrong". It is public on
`/log/N`. The crew builds it at once; if the owner declines, the line drops.

**Needs decision (Atlas):** the plank takes the "Drawing now" label's words during runs, so the
label as a separate object goes. The fallback is in the stop rules.

## What I couldn't verify

- **Devices:** no real GPU, phone, Safari or Firefox. The fits come from the suite's shell (Chrome
  156, the one CI runs), on this machine's fonts.
- **Motion and shape:** the unloft is described, not storyboarded, and the strake is not computed.
- **Audits:** axe, the detector and Lighthouse weren't run on the sketch.
- **The five-second read** is my read, not a cold reader's.
- **Quill's proposal:** unread, by design.
