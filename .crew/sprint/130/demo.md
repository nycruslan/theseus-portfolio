# Sprint 130: Quill's demo of "Full size" (Le)

**Verdict: the milestone keeps its promise where a visitor looks first, and it can close.** From
768 the whole hull fills the band at rest, every plank is numbered at 16 px, and the newest plank's
face signs it. On phones the crop is framed by the record: the newest seat is wholly in frame at
rest, and so is the pencil's seat during a run. Measured on 48 cold loads at the six windows:
- the title block, contact links and first window held at every window;
- CLS was 0 and the LCP element was text on every load;
- 0 console errors on every live load.

La's stop rule still holds at 1440 and 390: the role and employer are in view at 1 s, and a line
saying an AI crew builds the ship is in view at 2 s.

Five things a visitor would notice fall short, each measured under "The gaps":
1. **Live on a phone, the newest plank's box is cut by the band's edge.** It reads "1" at 390 and
   "12" at 320, on 4 of 4 loads.
2. **A phone's first five seconds are mid-motion.** The hull's only number for the first 3 s is a
   plank no longer aboard, and at 5 s the week's replay is still playing (10 of 10 first visits).
3. **The makers' names cover one window.** 1366 × 625 and 1024 × 768 show one mark each
   ("123 Iris, Quill"), and 768 shows none. 1440 × 900 shows 10 of 21.
4. **"AI" is said only at 13 px.** Every line in the first window saying the crew is AI is in the
   page's smallest type, at all six windows.
5. **At 1024 × 768 the face clips the goal's last glyph** and breaks the band's top rule.

None is a stop rule's failure except gap 1, which breaks the clearance rule ("every number in view
clears … the hull's edges") on phones during a run. It goes to the next sprint that touches the
phone's labels, not this PR (decision 1).

## How I read it

- **The site: production, which is main at fe158c2.** That is #217, Vercel deployment 8893543159,
  status success at 03:11:40 UTC. This branch adds only notes. The PR's preview and the owner's
  domain are refused by this session's network, as in sprint 122.
- **At rest: a saved rest render, with `/api/crew` refused.** Sprint 130's kickoff (03:10:35)
  turned the feed live. At 03:12:33 production still served a rest render:
  - `x-vercel-cache: PRERENDER`, `data-plank-face="rest"`, face 129;
  - 247,139 B raw, saved to my scratchpad.

  For every rest read the browser got those bytes for `/`, with `/api/crew` aborted, and every
  other request went to production. This is sprint 119's method.
- **Live: production as served, 03:13 to 03:35 UTC.** 13 of the 18 live loads logged a feed poll,
  and every one was `live:130`. All 18 showed the pencil 130 face.
- **The browser and contexts.** The suite's Playwright 1.64 Chromium headless shell, with
  SwiftShader WebGL. Every read was a fresh context in Full, the default.
  - 1440 × 900, 1366 × 625 and 1024 × 768: DPR 1.
  - 768 × 1024: DPR 1, with touch.
  - 390 × 664 and 320 × 568: DPR 2, touch and mobile.

  These are the plan's six windows (`.crew/sprint/123/pr.md`, the links row).
- **The loads.** At each window: rest first visit ×3, live first visit ×2, rest return from 128,
  rest return from 122, and live return from 128. That is 8 loads × 6 windows = 48.
  - Each load took a screenshot at 1, 2 and 5 s (the first load of each kind), with DOM reads at
    1, 2, 5 and 8 s.
  - The DOM reads covered: text painted in view at opacity over 0.5, plank numbers and marks in
    view, the hull's 2D box, the links' foot, `data-state`/`data-moment` sampled every 20 ms,
    layout shifts, LCP, console errors and CDP's platform font for the h1.
- **More loads after the 48:**
  - 7 screenshot sequences at 3, 4, 6, 8 and 10 s (390 and 320: rest first, live first, rest
    return from 122; 1440 rest first);
  - 4 loads measuring live phone labels against the band;
  - 8 loads testing the font method;
  - 3 loads of the rest face with the served `Link` header;
  - 2 loads reading the contact links.
- **A return is seeded through `storageState`.** The origin's localStorage gets
  `theseus:seen` = `128` or `122`, the key `lib/model/mount.ts` reads ("Since your visit").
  - Every return read `theseus:base` back as its seed.
  - Every load ended with `theseus:seen` = `129`, the chunk's own write.
- **Where it lives.** Scripts and data are in the session scratchpad (`le/`):
  - `read.mjs` and `results.jsonl`: the 48;
  - `seq.mjs`: the sequences;
  - `cut.mjs`, `font.mjs`, `face1024.mjs` and `links.mjs`;
  - `frames.mjs` and `seats.mjs`: the frame rule over copies of `lib/half-model.ts` and
    `lib/hull-layouts.ts`.

  Screenshots are in `.crew/screenshots/130/` (git-ignored): `<rest|live>-<first|seen128|seen122>-<w>x<h>-<1|2|5>s.png`,
  `seq-*`, `cut-live-*`, `restlinked-*`, `strip-390-*.png` (tiled phone bands over time) and
  `zoom-*.png`.
- **A method error, found and corrected.** Every rest load painted the name in Liberation Sans,
  the fallback, and every live load painted Sofia Sans Extra Condensed (30 of 30 against 18 of 18).
  - The cause is my method. Vercel preloads both fonts in the HTTP `Link` header, and a fulfilled
    document drops it.
  - Fulfilling the saved render painted the fallback 2 of 2 times, and routing it through
    unchanged painted the display face 2 of 2 (`font.mjs`).
  - So I read type only from live loads. Sprint 122's "fallback sans at four windows" was probably
    the same artifact.

**What is measured and what is judgment.** I can't hire a stranger.
- **Measured:** what text is painted in view and when, which numbers and marks are in view,
  boxes, timings and counts.
- **Judgment:** "a visitor reads it as …" is my reading of the 1, 2 and 5 s screenshots as a
  first-time visitor would, with the hiring executive in mind. I mark it as such.

## The visitor's questions, per window

### 1. Can they name the role and employer in 2 s?

**Measured.** "Ruslan Shulga", "VP Engineering, AI Platform" and "JPMorgan Chase" (in the bio's
first sentence) were painted wholly in view at 1 s and at 2 s on 48 of 48 loads. The LCP element
was the h1 from 1024 (24 of 24) and the bio's paragraph at 768 and on phones (24 of 24).

| Window | Name (size, y) | Role (size, y) | "JPMorgan Chase" (y) | Contact links' foot (budget) |
|---|---|---|---|---|
| 1440 × 900 | 150 px, 72 | 21 px, 250 | 287 | 868.2 (868.2) |
| 1366 × 625 | 104 px, 66 | 20.8 px, 192 | 226 | 598.1 (598.1) |
| 1024 × 768 | 106 px, 72 | 19.8 px, 203 | 238 | 751 (751) |
| 768 × 1024 | 76 px, 52 | 19.1 px, 148 | 181 | 434.3 (434.3) |
| 390 × 664 | 60 px, 55 | 18 px, 135 | 168 | 649.9 (662.3) |
| 320 × 568 | 60 px, 55 | 18 px, 135 | 186 | 558.5 (565.7) |

- No sideways scroll anywhere, and `scrollY` stayed 0.
- "Live Studio" is `display: none` below 768 by design. Every other contact link is wholly in the
  window.

**Judgment: yes, at every window.** The name is the largest thing on the page, and the role and
employer sit directly under it. Nothing above the band moved in this milestone, which was its
belief-1 promise.

### 2. Can they say the ship is built by AI agents in 5 s, and name one agent from a plank in view?

**Measured at 5 s (rest, first visit).** Every line in view that says the crew is AI, and every
maker in view on the hull:

| Window | "AI" lines in view at 5 s (all 13 px) | Numbers on the hull | Makers on the hull | Agents named on planks |
|---|---|---|---|---|
| 1440 × 900 | caption "His AI crew rebuilds it…" (y 400); face "signed by his AI crew" (475); foot "128 sprints merged by AI agents…" (836) | 22 at 16 px | 10 of 21 (129 is boxed) | Forge, Iris, Pixel, Quill |
| 1366 × 625 | caption (322); foot (566). The face drops "signed by his AI crew" | 22 | 1: "123 Iris, Quill" | Iris, Quill |
| 1024 × 768 | caption (489); foot (704); no "signed…" | 22 | 1: "123 Iris, Quill" | Iris, Quill |
| 768 × 1024 | strip's line "Since 7 Dec his AI crew replaced all 22" (717) | 22 | 0 | none (the strip says "Drawn Pixel · Checked Lens") |
| 390 × 664 | the same line (586) | 1, from about 6 s | 0 by design | none (strip as above) |
| 320 × 568 | the same line (450) | 1, from about 6 s | 0 by design | none (strip as above) |

- **Live** adds "Drawing now: Atlas and Quill, his AI crew" from 1024. Live from 1440 shows 11
  marks, since 129 isn't boxed and carries "Pixel".
- **The 1440 marks** at 5 s: 117 Quill, 123 Iris, Quill, 114 Pixel, 126 Forge, Pixel, 121 Pixel,
  125 Forge, 113 Pixel, 109 Forge, Pixel, 128 Pixel, 116 Iris, Quill. They were the same on all 8
  loads.
- **Sprint 125's skew is fixed at 1440.** Forge is named on 3 planks there now, against 2.

**Judgment:**
- **1440: yes.** The ship is drawn with names on it, and "signed by his AI crew" sits 30 px above
  the hull. I read "Pixel", "Forge" and "Quill" as the crew's names within 5 s.
- **1366 and 1024: barely.** One plank carries a name, Iris and Quill, while the face names Pixel.
  The claim rests on a 13 px caption beside the band.
- **768 and phones: only by reading the 13 px line under the ship.** The drawing names no one.

A hiring executive skims for "AI" in large type. Here it exists only at 13 px (gap 4).

### 3. Do they read the crop as a ship within a second (phones)?

**Measured at 1 s.**

| Window | Band | Hull's 2D box | In frame | Frame (rest; live) | Newest seat 2.2 in frame (rest; live) | Pencil seat 5.0 in frame (live) |
|---|---|---|---|---|---|---|
| 390 × 664 | 390 × 127 at y 419 | 513 × 113 | 390 of 553 px (70.5%) | bow; stern | 100%; 27% | 100% |
| 320 × 568 | 320 × 104 at y 306 | 408 × 90 | 320 of 448 px (71.4%) | bow; stern | 100%; 31% | 100% |

**Judgment: yes.** At 1 s the band shows the sheer line, the bow's rake and the turn of the bilge,
with one end run off the edge. It reads as a boat hull drawn larger than its frame, not as a
pattern. These are `rest-first-390x664-1s.png` and `live-first-390x664-2s.png`.

But the number it carries in the first 3 s misleads (gap 2):
- **At rest** the only number on the hull at 1, 2 and 3 s is **"85"**, the seat's holder at the
  replay's 7 Dec base. The strip directly below says **129**.
- **Live** the pencil "130" and its copper dot are in frame from 2 s. That reads right.

### 4. Does a return after a merge show a different stretch?

**From 768: yes, always.** The whole hull is in view, so the replaced plank's number changes in
place, and the sentence says so:
- from 1024, "Since your last visit: 1 of 22 replaced." (from 128) and "… 7 of 22 replaced." (from
  122);
- on phones and at 768, "Since you left, his AI crew replaced 1 of 22." and "… 7 of 22.".

The sentence was already swapped at 1 s on 18 of 18 return loads.

**On phones: not for every merge.** The frame is binary (`lib/phone-frame.ts`): the stern or the
bow, whichever holds the newest seat's centre.
- **By the record:**
  - 128 (seat 4.1, centre 331) and 129 (seat 2.2, centre 499) both frame the bow. So a visitor
    who last saw 128 returns to the same stretch, with one plank renumbered.
  - Across the milestone's merges the frame went 122 stern, 123 bow, 124 bow, 125 stern, 126 bow,
    127 stern, 128 bow, 129 bow.
  - Over the whole of `ORDER`, **14 of 22 merges move the phone's frame and 8 keep it**
    (`frames.mjs`). The milestone's "so every merge moves it" holds 14 times in 22.
- **What moves:**
  - each frame shows about 72% of the hull: hull units 174 to 624 at the bow, 0 to 450 at the
    stern;
  - a flip trades the stern's or the bow's last 28%;
  - 130 seats 5.0 (stern), so the next return after this PR merges will flip it.
- **The replay on a return plays on phones** (`strip-390-seen122.png`): the replaced planks come
  in hatched from 3 to 6 s, then 129 is boxed.
- **The rims after it** were not distinguishable by eye at DPR 2 on SwiftShader (unverified).

## The counts

| Measure | Result |
|---|---|
| Console errors | **0 on 18 of 18 live loads.** Rest loads 1 each, 30 of 30, all `net::ERR_FAILED`: my aborted `/api/crew` |
| CLS (layout-shift entries, excluding input) | **0 on 48 of 48** cold loads; no shift entry at all |
| LCP element | text on 48 of 48: the h1 from 1024, the bio's `p` at 768 and below |
| Plank numbers from 768 | 16 px at every window (22 in view at rest, 21 live) |
| Contact links' foot | in budget at all six windows (table above) |
| Script outside the chunk, draws, INP, 30 fps | not read here (B2.10, CL6 and Lc's checks hold them in CI) |
| Chunk | not re-measured. 192,415 B after Ld (sprint 129's PR, G7's method), +2,838 B over the milestone's 189,577 (cap +6 KB) |
| `/`'s HTML | the saved rest render: 247,139 B raw, 38,116 B gzip -9, against 222,296 and 34,921 at sprint 122. The live render as served: 33,577 B brotli, against 32,404 on 20 Dec. That is within the makers' +2 KB and the faces' +3.5 KB by the sprints' own E23 reads (+223 and +3,154) |
| Display face (live loads only) | Sofia Sans Extra Condensed painted the name on 18 of 18 |

**The moment on cold loads** (`data-state` path; "done" is `data-moment="done"`):

| Window | First visits (5) | Returns (3) | Moment done |
|---|---|---|---|
| 1440 × 900 | lofting at 1.6–2.2 s, then **still** 5 of 5 | still 3 of 3 | 2.6–3.4 s |
| 1366 × 625 | still 5 of 5 | still 3 of 3 | 2.6–3.3 s |
| 1024 × 768 | still 5 of 5 | still 3 of 3 | 2.5–3.0 s |
| 768 × 1024 | still 4, **settled** 1 | still 2, settled 1 | 2.4–3.9 s |
| 390 × 664 | **lofted to settled** 5 of 5 (lofting 0.95–1.4 s to 3.0–3.5 s) | settled 3 of 3 | 5.0–6.0 s |
| 320 × 568 | settled 5 of 5 | settled 3 of 3 | 5.0–6.1 s |

- **Overall:** from 768 the loft gave up for the still frame on **30 of 32** loads. On phones it
  played to settled on **16 of 16**.
- **Desktop.** On this software GL a desktop visitor sees the settled frame fade in, never the
  lift. Sprint 129 saw the same at 1440 ("all 1440 visits rested `still`").
- **Real GPUs** are unread, so this count says what a slow device shows, not what most visitors
  see.

## The returning-visit seat table (the baseline for the next read)

At rest on 28 Dec 03:12 UTC, the newest is 129 (seat 2.2). Live, the pencil is 130 (seat 5.0).
From 768 all 22 seats are in view in both states.

The phone frames below are computed from the measured 2D hull boxes and `PLANKS` (`seats.mjs`):
- 390: 513 px for 624 hull units, x −143 at the bow frame and x 20 at the stern;
- 320: 408 px, x −108 and x 20.

"in" means wholly in frame.

| Seat | Holder | Hull x | 390 bow (rest) | 390 stern (live) | 320 bow | 320 stern |
|---|---|---|---|---|---|---|
| 2.2 | 129 | 393–605 | in | 27% | in | 31% |
| 4.1 | 128 | 231–431 | in | in | in | in |
| 3.1 | 127 | 125–293 | 71% | in | 76% | in |
| 1.2 | 126 | 312–537 | in | 61% | in | 65% |
| 2.1 | 125 | 206–393 | in | in | in | in |
| 6.1 | 124 | 281–515 | in | 72% | in | 76% |
| 0.2 | 123 | 437–624 | in | 7% | in | 12% |
| 4.0 | 122 | 101–231 | 44% | in | 51% | in |
| 1.3 | 121 | 537–612 | in | out | in | out |
| 5.2 | 120 | 362–558 | in | 45% | in | 50% |
| 3.0 | 119 | 70–125 | out | in | out | in |
| 2.0 | 118 | 28–206 | 18% | in | 23% | in |
| 0.1 | 117 | 168–437 | 98% | in | in | in |
| 4.2 | 116 | 431–581 | in | 13% | in | 19% |
| 6.0 | 115 | 181–281 | in | in | in | in |
| 1.1 | 114 | 87–312 | 61% | in | 65% | in |
| 3.2 | 113 | 293–499 | in | 76% | in | 80% |
| 5.1 | 112 | 162–362 | 94% | in | 99% | in |
| 1.0 | 111 | 0–87 | out | in | out | in |
| 0.0 | 110 | 0–168 | out | in | 2% | in |
| 3.3 | 109 | 499–595 | in | out | in | out |
| 5.0 | 108, pencil 130 | 136–162 | out | in | out | in |

- **Wholly in frame:** 12 seats at 390's bow and 13 at its stern; 13 and 13 at 320.
- **Replaced since 122 and wholly in frame:**
  - in the bow frame, 6 (123, 124, 125, 126, 128, 129);
  - in the stern frame, 3 (125, 127, 128).
- **The words by base** (rest, 1 s and 8 s alike):

  | Base | From 1024 | At 768 and on phones |
  |---|---|---|
  | first visit | "Since 7 Dec it has replaced all 22." | "Since 7 Dec his AI crew replaced all 22." |
  | 128 | "Since your last visit: 1 of 22 replaced." | "Since you left, his AI crew replaced 1 of 22." |
  | 122 | "… 7 of 22 replaced." | "… 7 of 22." |

  Live, the first-visit base is 21 Dec ("6 of the 22").
- **The next read:** after 130 merges, seat 5.0 holds 130 and phones frame the stern. A visitor from
  today's rest (seen 129) should then see the stern stretch and "1 of 22".

## Against the promise and the stop rules

- **Whole hull, full size, from 768: met.**
  - The 2D hull's plank paths span 1215 × 269 at 1440.
  - With the deck, the hull reads about 1216 × 333 in the screenshot (x 40 to 1256, y 467 to 800,
    read off the image, not pixel-measured). The promise is 1204 × 335.
- **Numbers at 16 px and the maker in the number's ink: numbers met, makers partly.** There are 10
  of 21 marks at 1440, 1 at 1366 and 1024, and 0 at 768. Lb accepted fit by room (sprint 125,
  decision 3). For a visitor it is gap 3.
- **The full signature on the newest face: met at 1440.** At 1366 and 1024 the face drops "signed
  by his AI crew".
  - "When laid" is absent in the saved rest render: `data-undated="128 129"`, since their
    `merge.json` files ride with this PR, as 126's and 127's rode with sprint 128's.
  - Whether a between-runs render dates 129 is unread.
- **The title block is unchanged: met.**
- **Phones, the record sets the frame: met.** The newest seat is wholly in frame at rest and the
  pencil's during a run. But the boxed newest number is cut live (gap 1), and a merge moves the
  frame 14 times in 22, not every time.
- **The card in light: judgment, met in the light scheme.** The lit lap edges under each seam and
  the soft film shadow are visible at every window. The plank faces keep their washes, and the
  week key's three swatches read apart. The dark scheme is unread.
- **The loft, once a visit: plays on phones (16 of 16), gives way to the settled frame from 768 (30
  of 32) on this GL.**
  - Decision 9's open item is visible in the DOM. Plank 122's label is at (366, 663) at 1 s while
    lofting at 1440 and at (274, 738) by 2 s in the still frame, which is 118 px.
  - The screenshots can't say whether that reads as a jump.
- **The phone pan, Calm, reduced motion, Off and no WebGL:** not read in this demo.
- **La's stop rule (role and employer within 2 s, AI built within 5 s, at 1440 and 390): holds.**
- **"The marks are cut if a cold reader reads them as noise": they stay** (judgment, 1440). They
  read as names beside numbers, taught by the face above.

## The gaps, ranked by what a visitor would notice

1. **Live on phones, the newest plank's box is cut by the band's edge (Pixel, with Iris on the
   rule).**
   - With the frame at the stern for the pencil, 129's boxed number is drawn at x 379 to 407 at
     390 (11 of 28 px in the band) and x 304 to 332 at 320 (16 of 28).
   - It reads "1" and "12", on 4 of 4 loads (`cut.mjs`; `cut-live-*.png`,
     `seq-live-first-*-8s.png`).
   - It breaks Ha's clearance rule. A run lasts hours, so this is the phone's live state most of
     the day.
   - Either the number hides when its seat is under a third in frame, or it leads in to the edge.
2. **A phone's first five seconds are the replay, not the record (Pixel, Iris; Quill on the
   promise).**
   - On 10 of 10 phone first visits the moment ended at 5.0 to 6.1 s, so the 5 s frame is
     mid-replay: hatched planks crossing (`strip-390-rest-first.png`).
   - Before it, from 1 to 3 s, the only number on the hull is the seat's holder at the replay's
     base ("85" at rest) while the strip below says 129.
   - The executive's five-second read lands on motion and a stale number.
   - A next sprint could start the phone's replay after the strip has been read, or letter the
     newest from frame 1.
3. **The makers' names cover only 1440 (Iris, Forge).**
   - 1366 × 625 and 1024 × 768, two of the plan's three laptop windows, name one plank: "123 Iris,
     Quill". 768 names none.
   - A visitor there sees one pair of names, and they are not the newest plank's maker. Sprint
     125's lesson was to cover names, not count marks.
   - The face's signature drops "signed by his AI crew" at both windows too.
4. **"AI" is said only at 13 px (Iris, with Quill for the next milestone).**
   - At every window, every line in the first window that says the crew is AI is 13 px: 1 to 3
     lines, against a 60 to 150 px name.
   - The drawing gives the crew's names but never says they are agents.
   - This is the belief-2 gap Full size didn't set out to close, and the next milestone should
     weigh it.
5. **At 1024 × 768 the face clips its goal and breaks the band's top rule (Forge, Iris).**
   - The goal is `nowrap` with an ellipsis, and its box is exactly its text's width (341 px), so
     the last glyph is cut: "jumping" ends "jumpinc", and live "(Le)" ends "(Le]".
   - It happens in both faces (`zoom-1024-face-linked.png`, `zoom-1024-face-live.png`).
   - The face's top (458.2) sits on the band's (457.2), and its backdrop erases about 685 px of the
     band's top rule.
6. **The first screen shows the crew's command descriptions (Atlas, as a crew habit).** Live from
   1024, the tool line read "Quill: Collect the chunk sizes each sprint reported" and "Quill: Check
   the cold reads' progress": mine, on `/`, in a jury's first window. This is sprint 122's gap 6,
   still open.
7. **The loft gives up for the still frame on desktop on this GL (Pixel, measured on a real GPU
   first).** It did so on 30 of 32 loads from 768, with labels moving up to 118 px between 1 and
   2 s (decision 9). Until a real GPU is read, the milestone's one moment is unverified for desktop
   visitors.
8. **The phone's "every merge moves it" is 14 of 22 (Quill, the wording).** Say "the frame follows
   the newest seat's end" in the finished milestone's text, rather than change the rule.
9. **A rest render built in a run's first minutes is a week stale (Atlas, the close-out).** With
   128 and 129 undated, the newest face has no date. The first-visit base also anchors on 7 Dec
   ("all 22") where the live render says 21 Dec ("6 of the 22"). The two `merge.json` files ride
   with this PR. Atlas should confirm they're in it.

## What I couldn't verify

- **The PR's preview, the owner's domain, a real GPU, Safari, Firefox and a real phone.** Every
  moment count is SwiftShader's.
- **The dark scheme, Calm, reduced motion, Off, no WebGL, forced colours and no script.**
- **The phone's swipe and walk, and any press.** I read the first window only.
- **INP, draws a frame and phone fps.** The chunk wasn't re-weighed.
- **A between-runs rest render.** Mine was the deploy's prerender from the run's first minute
  (128 and 129 undated).
- **Whether the rims after a return read on screen.**
- **A stranger's read.** Every "reads as" above is my judgment from screenshots, marked as such.
