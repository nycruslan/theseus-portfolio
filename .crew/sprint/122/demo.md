# Sprint 122: Quill's demo of "Signed on the inside" (Hd)

**Verdict: the milestone keeps its promise for belief 2, and it can close.** At rest and live, with
and without script, at all six windows:
- a visitor finds a plank, opens it, reads who drew, checked and tested it and how it merged, and
  puts it back;
- every word I compared equals its `/log/N`;
- no contact link moves while a face is open;
- one Back closes a face.

Every stop rule I could read held.

It misses three lines of its own promise, each measured below:
1. **"Any plank" is the newest 12.** 10 of the 22 planks aboard (100 to 109) leave `/` for
   `/log/N` when pressed. `/#107`, the milestone's own example address, opens nothing at any
   window, with or without script.
2. **The newest plank never says when it was laid.** That is the one plank `/` shows at rest.
3. **On this machine's software GL, the unloft mostly didn't play on the first press of a visit.**
   It played on 3 of 16 first presses from 1024, but on 4 of 4 second presses.

## How I read it

- **Preview unreachable, so production.** The PR's preview
  (`theseus-portfolio-cuqdqawle-ruslans-projects-72be696f.vercel.app`, deployment 8704235965,
  d4cd1bc) was refused by this session's network allowlist (HTTP 403 at the proxy). I read
  https://theseus-portfolio.vercel.app instead: production deployment 8702250665, b708910
  (sprint 121, #206), which is main. This branch only adds notes and Pixel's light `--wash-3`, so
  nothing I read is in this PR's diff.
- **At rest.** Sprint 122's kickoff (12:09:51 UTC) turned the feed live. Production still served
  its rest render at 12:12:30 (`x-vercel-cache: HIT`, age 4, `data-plank-face="rest"`,
  `data-plank-n="121"`), and I saved those bytes. For every rest read, the browser got that `/`,
  with `/api/crew` refused so nothing could flip it live. Every other request went to production.
  This is sprint 119's method.
- **Live.** Production as served, untouched, 12:24 to 12:28 UTC. The feed was live on sprint 122
  at every poll the pages logged.
- **The browser.** The suite's Playwright headless shell (Chromium, Playwright 1.64) with
  SwiftShader WebGL, a fresh context per read, and Full, the default.
  - From 768: DPR 1, with touch below 1024.
  - Phones: DPR 2, touch and mobile.
- **The press.** From 768, I pressed where the drawing letters the plank I wanted (116, a faced
  plank, and 107, a faceless one), as a visitor aims at what is drawn. Below 768, I tapped the
  door.
  - A `requestAnimationFrame` sampler logged the address, the face's opacity and `scrollY` every
    frame for 2.2 s after each press and each put-back.
  - The scripts are in the session scratchpad (`hd/`):
    - `demo.mjs`: the six-window find, open, read, walk, put back and Back, rest and live;
    - `unloft.mjs` and `unloft2.mjs`: first and warm presses;
    - `nojs.mjs` and `addr.mjs`: scripts off, and `/#107`;
    - `live2.mjs`: the live door and the pencil plank;
    - `scrolltap.mjs`: phone taps from a scrolled page;
    - `type.mjs`: type sizes and the cursor.
- **Screenshots** are in `.crew/screenshots/122/` (git-ignored):
  - `rest-` and `live-<w>x<h>-5s`, `-armed`, `-open-350ms`, `-open`, `-walked` and `-put-back`;
  - `nojs-<w>x<h>-107`, `-115` and `-door`;
  - `strip-<w>-<i>`: three frames per press;
  - `unloft2-<w>-<i>-second`;
  - `live2-1366-*`.
- **The record.** `/log/115`, `/116`, `/117`, `/120` and `/121` were fetched from production and
  compared word for word with their faces.

## Five seconds, cold, at rest (the face is 121's)

| Window | What the band says, and where | Who drew? | What approved it? | Laid? | Cue to press | Contact links' foot |
|---|---|---|---|---|---|---|
| 1440 × 900 | "121 / Press a plank and watch it come out of the ship and lie flat / Drawn Pixel · Checked Lens · Tested Probe / Merged on the checks alone · signed by his AI crew", y 518 to 592. Number 36 px, goal 17 px, the rest 13 px | Pixel | the checks alone | no | the goal's words (by chance); a pointer over the hull | 868.2 of 900 |
| 1366 × 625 | same words, y 312 to 379, goal 16.9 px | Pixel | the checks alone | no | same | 598.1 of 625 |
| 1024 × 768 | same, but **no "signed by his AI crew"**, y 458 to 516, goal 13 px | Pixel | the checks alone | no | same | 751 of 768 |
| 768 × 1024 | strip under the band: "121 / Drawn Pixel · Checked Lens / Merged on the checks alone", with **"Open"** at the right (door 768 × 44 at y 672), **no goal** | Pixel | the checks alone | no | "Open" | 434.3 (above the band) |
| 390 × 664 | strip under the ship, y 552 to 586, same words, "Open", no goal. Door 390 × 166.7 | Pixel | the checks alone | no | "Open" | 649.9 of 664 |
| 320 × 568 | strip at y 416.5 to 450.5, same. Door 320 × 144.4 | Pixel | the checks alone | no | "Open" | 558.5 of 568 |

- **Sprint 119's stop rule still holds** at 1440 and 390: who drew (Pixel) and what approved it
  (the checks alone) are in the first window without a press.
- **The contact links equal sprint 119's** (868.2 and 649.9).
- **No sideways scroll** at any window.

**What a hiring executive takes from it.** Name, role, JPMorgan lead and the key plan come first,
as before. The band's face is the first thing on the ship that reads as a record: a number, a
sentence, three names and how it merged.
- The signatures are 13 px, the page's smallest type, so they are found by a reader who looks,
  not by a glance.
- "Pixel, Lens, Probe" read as AI agents only beside "signed by his AI crew" (1440, 1366) or the
  since line (phones). At 1024 that phrase is gone, and the reader must connect the caption to
  the left.
- "Merged on the checks alone" says what approved it. The contrast that makes it mean "not his
  call" is the foot ("106 on the checks alone, 14 on his own call"). That sits in the first window
  from 1024 (y 844, 574 and 713) and below it on phones.

## Five seconds, live (the face is the pencil 122)

| Window | What the band says | A merged plank signed? |
|---|---|---|
| 1440, 1366, 1024 | "122 / The demo, and next week's washes (Hd) / Drawing now: Atlas and 3 others, his AI crew · 12:25 UTC / Pixel: Count finished tests and failures so far" | no |
| 768, 390, 320 | "122 / The demo, and next week's washes (Hd) / Drawing now: Atlas and 3 others", then **"Open 121"** | no, but the door names the plank it opens |

- **Ge's gaps 1 and 3 are answered.** The live words gained the goal, and the phone's words now
  carry it.
- **The tool line is still a log line.** I saw three:
  - "Pixel: Count finished tests and failures so far";
  - "Quill: Run the live demo at all six windows on production as served";
  - "Quill: Press after 20 s, then a warm second press, at 1024 and 1440" (my own commands, on
    `/`).
- **The since line says "21 of the 22"** while a run is live (1366, after a poll), and "all 22"
  at rest.

## Find, open, read, put back: per window

The answer is the first frame with the face's `:target` shown. Done is the face fully opaque.
Every run kept `scrollY` at 0 throughout and kept the contact links' foot unchanged.

| Window | The press | Opened | Answer / done (rest; live) | Walk | Put back (rest; live) | Focus after | One Back after a door open |
|---|---|---|---|---|---|---|---|
| 1440 × 900 | drawn 116 | `#116` | 98 / 344 ms; 134 / 609 ms | → `#117` | 135; 256 ms | the door | `/`, closed |
| 1366 × 625 | drawn 116 | `#116` | 39 / 255 ms; live: my first press missed (below) | → `#117` | 181 ms | the door | `/`, closed |
| 1024 × 768 | drawn 116 | `#116` | 29 / 908 ms; 102 / 268 ms | → `#117` | 136; 368 ms | the door | `/`, closed |
| 768 × 1024 | drawn 116 | `#116` | 29 / 242 ms; 75 / 608 ms | → `#117` | 169; 91 ms | the door | `/`, closed |
| 390 × 664 | tap on the ship | `#121` | 92 / 343 ms; 43 / 379 ms | tap "‹ 120" → `#120` | 102; 107 ms | the door | `/`, closed |
| 320 × 568 | tap on the ship | `#121` | 57 / 155 ms; 36 / 334 ms | tap "‹ 120" → `#120` | 87; 72 ms | the door | `/`, closed |

- **The 1366 live miss was mine.** The drawing letters planks in different places in its `still`
  frame and its `settled` frame: 116 is at (1108, 522) in one and (1021, 497) in the other. My
  coordinate from the rest load hit no plank. Re-aimed (`live2.mjs`), it opened `#116`.
- **Every face I compared equals its record:** the goal; Drawn, Checked and Tested; the date
  (115 13 Dec 14:05, 116 13 Dec 16:11, 117 13 Dec 22:37, 120 19 Dec 17:16); and "went wrong",
  the record's first sentence. "Approved Gate" reads "Merged on the checks alone".
- **The open face sits wholly in the window** at every width:
  - from 1024, at the band's face (y 518, 312 and 458);
  - at 768, it replaces the ship (y 447 to 734);
  - on phones, it replaces the ship and strip (y 419 to 573 and 306 to 460).
- **Hb's ship-as-button rule holds.** Six phone taps from `scrollY` 0, 120 and 200 at 390 and 320
  all opened `#121`, and none moved the page (`scrolltap.mjs`).
- **The answer budget (a visible answer within 100 ms).** 4 of 24 answers landed after 100 ms:
  134, 102, 137 and 172 ms. These come from a 1-frame sampler on software GL with screenshots
  being taken, not the slow profile the budget is set on. So they are a lead, not a verdict.
- **Console:** 0 errors live. The rest reads' 1 or 2 errors are my own refused feed.

**The unloft, first press against warm press (1440, 1366, 1024, rest render):**
- **First presses:** 3 of 16 showed the plank out of its seat (the seat filmed dark, the strake
  laid above the hull).
  - Split: `demo.mjs` 1 of 3; `unloft.mjs` 1 of 9, at 1366 load 2; `unloft2.mjs` 1 of 4, at 1024
    load 2, after waiting 20 s for `settled`.
  - In the other 13, the words faded in and plank 116 stayed in its seat (`strip-1440-1.png`,
    `rest-1440x900-open.png`).
- **Second presses on the same pages,** after Escape: 4 of 4 played (`unloft2-<w>-<i>-second.png`).
  Dark seat pixels rose from 5,345 to 9,519 at 1440 and from 3,986 to 5,658 at 1024.
- **When it plays, it reads as a drawing's detail, not a flip card.** The plank lies as a 200 px
  strake in the band's sky, and its seat goes dark under the film. So Hc's stop rule holds.
- **The cause is unread.** It may be this machine's software GL alone. The visitor who matters is
  the one on a first press.

## Scripts off (`nojs.mjs`, `addr.mjs`)

| Window | `/#107` cold | `/#115` cold | Door → face → step → Put it back → Back → Back | Door, then one Back |
|---|---|---|---|---|
| 1440, 1366, 1024, 768, 390, 320 | **nothing opens**: no element has id 107, the page is `/` at `scrollY` 0, and the hull's two 107 links go to `/log/107` | opens with CSS alone, wholly in the window (y 518, 312, 458, 447, 419 and 306) | `#121` → `#120` → `#ship` (closed) → `#120` → `#121` | `/`, closed (1440 and 390) |

- **The same `/#107` with scripts on** (Full, 1440 and 390): nothing opens.
- **Without script, "Put it back" is a history entry.** After a put-back, Back reopens the face
  just closed. A visitor who opened, stepped once and put back sees two faces reopen on the next two
  Backs, `/` closed on the third, and leaves on a fourth.
  Hb's stop rule is about one Back closing a face, which holds. This is the next thing a
  no-script reader would trip on.
- **The look:** the 2D sheet boxes the plank's number and fills its seat dark, as the chunk's
  open seat does.

## Against the stop rules

- **After Ha** (name who drew and approved the newest at 1440 and 390; words equal the record;
  links don't move): **held.** Pixel; the checks alone; 5 of 5 faces equal their records; the
  links didn't move at any of six windows, open or closed.
- **Hb** (one Back gets a fact back; face facts equal `/log/N`; a tap on the ship neither scrolls
  nor misfires): **held**, with scripts on and off and from scrolled pages.
- **Hc** (a flip card, the chunk budget, a frame of delay to the loft or the replay): **it doesn't
  read as a flip card.** The chunk overran, 189,577 B and about +4.6 KB across the milestone
  against 3 KB, an override made openly in sprint 121's decisions 8, 10 and 11. The frame-delay
  clause is unread here.

## Against "What it serves"

- **Belief 2, as governance:** met for the newest plank at rest at every window. Live, no merged
  plank is signed on desk until a press. Phones say "Open 121".
- **Principles 2 and 3:** every word I read is the record's. The live tool line is the record too,
  but it reads as a log.
- **Principle 4:** the unloft is one new moment. On this machine it is mostly seen on a second
  press.
- **Accessibility:** faces are HTML, and `:target` opens them without script, except planks 100 to
  109, which have no face.
- **Belief 1:** nothing above the band moved, and the links held at all six windows.

## The gaps, ranked by what a visitor would notice

1. **Half the hull is still a link out (Forge, with Quill on the budget).**
   - Planks 100 to 109, 10 of the 22 aboard, have no face. A press on one at 1440, 1366, 1024
     and 768 lands on `/log/107`, at rest and live.
   - This is the same cue-less exit Ed's gap 4 named, now for 45% of the hull. The ←/→ walk and
     the steps stop at 110.
   - The window moves with every merge, so it never shrinks: the HTML budget holds 12 faces.
   - `/#107` fails because the roadmap's example aged out, not by a defect. The promise should
     name the window, or the older faces should arrive some other way.
2. **The first press on desk mostly shows no unloft here (Pixel, Probe).** 3 of 16 first presses
   against 4 of 4 warm ones. On real GPUs this is unverified. Whether sprint 121's checks make
   their first press on a cold page is unread, so Probe should confirm a check covers it.
3. **No cue to press from 1024 once the goal changes (Iris).**
   - From 1024, the door's visible text is the bare number, with "Open" `sr-only`. The only cue is
     a pointer cursor over the canvas.
   - Today the goal happens to say "Press a plank…". After this PR merges, the band's 17 px
     headline reads "The demo, and next week's washes (Hd)".
   - Phones and 768 say "Open".
4. **Live, the number you'd press says 122 and opens 121 (Forge, Iris).**
   - From 1024, the door (45 to 51 × 32 to 40 px) sits under the painted pencil number "122" and
     is named "Open 121".
   - A press on the copper-marked pencil plank in the hull does nothing: the page stays at `/`
     with no face, 1366 live. That plank is the one the eye is drawn to during about 76% of
     visits.
5. **The newest plank never says when it was laid (Atlas, the close-out).** 121's face and
   `/log/121` carry no date at any window, while 120's says "Laid 19 Dec, 17:16 UTC". The merge
   time lands with the next run, after the deploy that would show it. The milestone's line "when
   it was laid" is unmet for the one plank `/` shows at rest.
6. **The words are the crew's to themselves (the crew's habits).**
   - The face's headline is the sprint's goal. The live tool line is a command description,
     including mine.
   - Both are true, and neither is written for an executive: "next week's washes (Hd)", "Count
     finished tests and failures so far".
7. **Smaller, measured:**
   - At 1024 the rest face drops "signed by his AI crew".
   - The rest strip at 768, 390 and 320 gives no goal (sprint 119's gap 4).
   - Without script, a put-back is a history entry (above).
   - A cold load painted the fallback sans for the name at 1440, 1366, 1024 and 320 (the 5 s
     screenshots). The display face painted at 768 and 390. That is `display: optional`, not this
     milestone's.

## What a next milestone should answer

The ship is now the index of the record for its newest 12 planks. A visitor who presses learns who
built a plank and how it merged. The milestone proved belief 2 is legible. What it can't yet show
is why an executive should care beyond "agents signed it":
- what "the checks" are;
- what "his rules" on the keel say;
- what the 14 "on his own call" were;
- whether a rule ever stopped a plank.

Those are the governance facts belief 2 rests on, and the drawing already labels the keel "his
rules" without opening it. A next milestone should answer:
1. **Can the keel open the way a plank does:** his rules as the record states them, with the
   planks each one held or sent back, and the 14 he called himself? It would be one new moment
   (principle 4), built on the same faces, steps and `:target` this milestone made.
2. **Should every plank aboard open, not only the newest 12?** Either the older faces fit the HTML
   budget (as words only, 4,850 B for 22 in both forms, sprint 116), or the promise names the
   window.
3. **What does the first press show on an ordinary laptop?** Measure the unloft on a cold first
   press before planning more motion on it.
4. **Who writes the words `/` shows?** Goals and tool lines are copy on the first screen now, so
   a rule for how the crew phrases them (a goal a stranger can read) costs no code and changes
   every visit.

I'd bring (1) to planning, with (2) and (4) as its first sprint's riders, and (3) as a measurement
the plan starts with.

## What I couldn't verify

- **The PR's preview.** The session's network refused it. Production equals main, and this branch
  changes only the light `--wash-3`, which I didn't read.
- **A real GPU, Safari, Firefox or a real phone.** Every unloft count above is SwiftShader's.
- **CLS, INP and LCP** on these reads. **The chunk's and the HTML's sizes** were not re-measured:
  the served rest render was 222,296 B raw and 34,921 B gzip -9, not against E23's pin.
- **Calm, reduced motion, Off with script, forced colours and the dark scheme.** I read Full and
  scripts-off only.
- **Whether a stranger gets "the checks alone" without the foot.** That is my judgment, not a
  test with a stranger.
- **The merge-lag state and the rest render after this PR's merge.**
