# Sprint 98 spike: can a note's press carry it to its place in the study (Pixel)

**Answer: yes, for both landings, in CSS alone with 0 B of script on `/`, but only once the study's
first frame waits for its whole HTML to be parsed.** Iris chose (b), the lead in Key decisions
(`direction-iris.md`), and that is what was built.

## What was measured

A production build (`next build`, `next start`) in Playwright 1.64.0's default headless shell
(Chromium 156.0.8078.4, the suite's browser), deviceScaleFactor 1, cold contexts, touch on phones.
Each note was pressed on `/` and read on both pages: `pageswap` on `/` (which elements carried a
name), `pagereveal` on the study (a transition or not, `readyState`, `scrollY`, the landing's box),
and at `ready` every `::view-transition-*` animation with its first and last keyframes, against the
landing's box once the move was over. Scripts: `spike.cjs`, `jc.cjs`, `across.cjs`, `thresh.cjs`,
`expect-media.cjs`, `paint.cjs` and `frames.cjs` in the session's scratchpad (not in git).

## The four questions

1. **Does a named pair animate across a fragment navigation?** Yes, but the new state is captured
   at the study's first frame, and Chromium only scrolls to `#decisions` once the document is
   parsed: a fragment whose element wasn't there at commit (it never is, on a new document) is
   processed when parsing finishes. Released by `#plate`'s `rel=expect`, that first frame came
   mid-parse in 19 of 25 presses at the five windows where the move plays: in 18, `scrollY` 0 at
   `pagereveal` and `ready` and the group's last keyframe at the lead's place on the unscrolled
   page, y 1,412 to 1,831, far below the window; in one (1440 x 900, Gateway) the lead wasn't
   parsed yet and nothing moved. (The spike's first runs, on a build without the move's markup,
   had every study parsed by its first frame: it's a race.) Holding
   the frame until the lead was parsed (`rel=expect` on `#stack`, the schedule after Key
   decisions) didn't help: 13 of 25 still captured at scroll 0, every one with `readyState`
   "loading". Holding it to the parse's end (an expect whose element never comes, which the spec
   releases when parsing stops) put the capture after the scroll in 25 of 25 at the same windows,
   and in 5 of 5 at 1440 x 900 on a throttled 400 kbps, 150 ms link.
2. **Does the opt-in hold for a note's press?** Yes. `PlateOpens` is in the head on `/` wherever the
   key plan renders, and the study's `STILL` skips Calm, Off, Save-Data and traversals as it does
   for Gc. Measured at 1440 x 900: Calm and Off `ready` rejects with AbortError (skipTransition),
   reduced motion has no transition, and a press by Tab and Enter moves as a click does.
3. **Can only the pressed note carry a name?** Yes: `[data-note]:is(:hover, :focus)` names the
   link the pointer or the key pressed, and `pageswap` on `/` found exactly `root` and that one
   note named, silhouettes cleared by the existing `:has` rule. Name the link itself, not its `li`:
   the `li` spans the column with the short name at its far end (568 px for a 326 px note), and
   the link in `.notes li` is a flex item, so it is a block and never a fragmented inline. Names
   are one per system (`--note: note-<slug>`, inline), so a hovered note and a focused one can't
   share a name: a shared name aborts the move, and a single name lets a focused note fly to a
   hovered note's study wherever a click doesn't move focus (Safari).
4. **What does the landing need?** For (b): a marker on the one lead (`data-noted`), its name
   inline, `width: fit-content` so its capture is its words (236 to 420 px) rather than the
   1,014 px column, and the parse-end wait above. No id; the href stays `#decisions`. For (a): an
   id on the plate's note and a new href, since neither `#plate` nor the note's own id lands it in
   the first window at 1366 x 625 or 390 x 664 (Iris's table), and Retrieval's lead is never on a
   stage (the title block's Note row).

## (a) against (b), as measured at 1440 x 900

| | (a) the plate's note, `#plate` | (b) the lead, `#decisions` |
|---|---|---|
| Moves | 5 of 5 | 5 of 5 |
| Lands | 13 px, 213 to 484 px wide, 1 to 2 lines, beside its stage (Retrieval in the title block) | 17 px, 236 to 420 px, one line, its reason under it |
| Size change | none (13 px to 13 px), the line re-wraps into the stage's column | 13 px to 17 px, 1.3x, the same one line |
| First window at 1366 x 625 and 390 x 664 | no (Iris's table) | yes, all 20 |
| Needs | an id per note and a new href | a marker, `fit-content`, the parse-end wait |

## Where it plays

Only where Gc's does, so the lead takes its name under `@media (height >= 48rem) and (width >=
calc(65em + 82px))`. The plate turns across at its own container's 63em, which nothing outside the
figure can query. Bisected in the window's width at default fonts of 12, 14, 16, 18, 20, 24 and 28
px, it turns at 862, 992, 1122, 1252, 1382, 1642 and 1902 px, which is 65em + 82px to the pixel at
each. At 1121 x 900 no note moves, and at 1122 x 900 all five do. Lightning CSS writes it as
`min-width: calc(65em + 82px)`, which Chromium honours.

## What the parse-end wait costs

`<link rel="expect" href="#page-parsed" blocking="render" media="...">`, with the move's media, so
phones, short or narrow windows and reduced motion paint as before. `expect-media.cjs` (a page
holding its expected element back 1.5 s) shows Chromium honours `media` on an expect link,
`calc()` and `prefers-reduced-motion` included: FCP 24 to 32 ms where the media doesn't match,
held where it does.

Study cold loads, 5 studies x 3 runs (x 2 on slow 4G), median FCP (LCP is the same paint):

| | with | without |
|---|---|---|
| 1440 x 900, `#decisions`, unthrottled | 108 ms | 104 ms |
| 1440 x 900, no hash, unthrottled | 108 ms | 108 ms |
| 390 x 664, `#decisions`, unthrottled (media doesn't match) | 88 ms | 76 ms |
| 1440 x 900, `#decisions`, slow 4G (1.6 Mbps, 150 ms) | 2,792 ms | 2,812 ms |
| 1440 x 900, no hash, slow 4G | 2,792 ms | 2,796 ms |
| 390 x 664, `#decisions`, slow 4G | 2,768 ms | 2,776 ms |

No difference beyond run-to-run noise, in FCP or LCP (the same paint in every run): the whole study
is about 45 KB, 8 KB gzip, and its CSS and fonts hold the first paint longer than its parse does.
The wait is in the study's markup, so at the move's windows it holds every load of a study, a direct
load or shared link (the "no hash" rows) and a title press as much as a note's press; nowhere else.
Without it a `#decisions` load paints one frame at the page's top before the scroll (1440 x 900 on
slow 4G, every run); with it, none. Phones keep that frame, as they do on production today.

Chromium logs a console warning on each study load at those windows, "Did not find element
expected to be parsed from: <link rel=expect href="#page-parsed">": the wait works by expecting an
element that never comes, and nothing can be rendered after Next's closing flight scripts to give
it a real one. A warning, not an error; no kept check reads warnings on /work.

## The move's frames

400 ms on `cubic-bezier(0.5, 0, 0.1, 1)`, captures 80 ms linear on the film. Frames paused at
`ready` and seeked, at 1440 x 900 and 1440 x 790 (flagship and Gateway) and 1280 x 800:

- The browser's default lays both captures at the group's top. Under the lead at 1440 x 900 the
  note's line box is 24 px for 13 px words and the lead's 23 px for 17 px, so through the handover
  the two lines crossed about 3 px apart and read doubled. `object-fit: contain` centred them, but
  where the note's box is relatively flatter (the key plan's rows, 16.25 px lines) it shrank the
  lead's capture sideways and the words no longer started together. Width-fit centred
  (`inset-block-start: 50%; translate: 0 -50%`) keeps both: the words start and end together and
  share a middle. That's what's built.
- A note that wraps in a row (the flagship at 1440 x 790; three of five at 1280 x 800) becomes one
  line: the lead's capture starts at the note's width, its words at about 0.56 to 0.74 of their
  size, between the note's two lines, and grows from there. That re-flow is the move's one rough
  frame range, 20 to 60 ms in; Iris to judge.

## The reason waits for its lead (Iris's change on the frames)

At 1440 x 900 every note starts below its lead (y 369 to 465 on /, leads at 121 to 325), so the
straight path rises through the reason's line, and the curve's slow settle parked the slip's film
on it from about 170 to 290 ms, wiping half a sentence. The reason (the noted lead's
`span.entry-text`) now has its own name, `reason`, under the lead's media, and its new capture is
hidden for 300 ms and fades in over the last 100 (`reason-in 100ms linear 300ms backwards`), so the
move still ends at 400 ms. Frames at 300 to 400 ms (flagship and Gateway, 1440 x 900): the lead is
within a few px of its slot by 300, the reason shows from 320 under it, and the fade never meets the
slip's edge, so the note's group needs no z-index.

Iris asked for `display: block` on the span. It isn't nothing on screen: `.entry-text` carries a
66ch `max-width` that an inline ignores, so as a block two reasons (Retrieval's, MCP servers')
rewrapped onto a second line and the li grew 26 px; with `max-width: none` the lines held but
every li came out 0.157 px shorter. It stays inline: Chromium captures a named inline whole even
when it wraps (three lines, forced in a same-document transition: `ready` resolved, one group of
the lines' bounding box). Against the study with every rest style of Jc's reverted (the lead's
width and both names), at 1440 x 900, 1440 x 790 and 1920 x 1080 for all five: each noted li's box,
the lead's and the reason's every line box, and the section's box are equal to the 1/1000 px, and
the section's pixels are identical (`rest.cjs`, `restdiff.py`).

## What only a real device can confirm

The cloud renders in software. Smoothness at 60 fps on a GPU and a phone; Safari 18.2+, which
doesn't implement `rel=expect`, so its first frame and fragment scroll there are unmeasured; and
Chrome's bfcache Back, which stays a cut through `STILL`.
