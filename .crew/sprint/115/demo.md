# Sprint 115: Quill's demo of "Drawing now" (Ge)

**Verdict: it holds for a visitor from 1024 while the crew works, with gaps.** I read production in
real time during this sprint's own run. Its promise held at every window:
- the words came from `/api/crew` within one poll;
- they changed without a reload;
- the leader ran from the copper tip;
- the tally equalled the run's moments;
- no contact link or anything above the band moved.

On a laptop a visitor who stays half a minute sees an agent he directs, named, doing a stated
thing, and sees it change. "Drawing now" can close.

**The gaps are what the words say, and where they say it:**
- **The "what" is a command log line.** It names a real action ("Quill: Check for the watch's
  result files"), but that is the crew's own housekeeping, not a purpose an executive can weigh.
- **At 1024 it often falls back** to "At work now: Atlas and Quill." (2 of 4 answers).
- **Phones get who, never what,** and their words don't change while you look. That is by design
  (the 51-character cap), but it means the phone visitor's version of the milestone is one static
  line.
- **Rest and Gd's merge ink were not read in real time,** and the crew's cadence makes both rare
  (below). I leave a watcher for Atlas to run across this PR's merge.

## How I read it

- **Production:** https://theseus-portfolio.vercel.app, 13 Dec, 09:54 to 10:03 UTC, serving #196
  (the foot read "113 sprints merged …", the key "Since 7 Dec · 13 of 13", the pencil 115 at
  seat 6.0, on the keel).
- **The feed was live throughout:** sprint 115, three moments, Atlas ("Waiting on Quill's demo
  report.") and me at work. My own commands moved the feed's line, so I kept working while the
  pages watched.
- **The browser:** Playwright's Chromium headless shell, DPR 1 (2 for the close crops), with
  SwiftShader WebGL and a fresh context per read. Full is the default; Off is set by
  `localStorage["theseus:motion"]`.
- **Three passes**, with scripts in the session scratchpad (`ge/`):
  1. **`watch.mjs`, the live watch.** Five cold contexts, one per window, watched for 110 s at
     once. Each logged its page's own `/api/crew` responses, and every 2 s it sampled:
     - the label's shown lines, the crew line, `.plank-marks` ticks and the leader;
     - the contact links, the h1 and the band's boxes;
     - layout shifts (PerformanceObserver) and LCP.

     A sixth page fetched the feed every 5 s as the truth to compare against. `report.mjs`
     summarises the logs.
  2. **`cold.mjs`, one window at a time:**
     - Full at 5 s after commit: a screenshot, every first-window phrase naming the crew with its
       size, and the h1's painted face by CDP `CSS.getPlatformFontsForNode`.
     - Off, held for 40 s while counting requests to `/api/crew`.
     - `/read`.
  3. **`zoom.mjs`:** 2x crops of the label, the leader and the copper tip at 1440, 1366 and 1024
     after 14 s.
- **Screenshots** are in `.crew/screenshots/115/` (git-ignored):
  - `live-<w>x<h>-early.png` and `-late.png`;
  - `cold-<w>x<h>-full-5s.png` and `-off.png`;
  - `zoom-<w>x<h>-pen.png` and `-tip.png`.

## During a live run, per window

**The feed against the page.** The side page saw the feed's answer change at 09:54:18, 09:54:48,
09:55:19 and 09:55:50. Every page asked at load (its served render was from 09:52, past Gb's 60 s)
and then every 30 s: at about 2, 32, 62 and 92 s, which is 09:54:19, :49, 09:55:19 and :49.
- From 1024, each poll's words were on the label at the next 2 s sample.
- Every answer's line 1 equalled the working role's `line` from that same answer.
- Line 2 took the ask's minute.

So the label trailed the feed by at most one poll, here by about a second, since the edge cache
(`MISS`/`HIT`, age 0 to 1) turned over in step with the polls.

| Window | Line 1 over 110 s (each a poll) | Changes | Leader, tip, ticks | Contact links (bottom / window) | h1 and band | CLS |
|---|---|---|---|---|---|---|
| 1440 × 900 | "Atlas: Commit the sprint skeleton and push the branch" (served, 09:52) → "Quill: Read one live crew feed answer" → "Quill: Watch production in five windows for two minutes" → "Quill: Read how the poll handles another sprint's answer" → "Quill: Check for the watch's result files" | 4 | 1 px ink from the label at y 518 to the copper dot on the keel. The leader is 264 px long, 52 px off vertical (about 11°), and passes behind 106's chip. 3 ticks aft of the dot, for 3 moments. | 868.2 / 900 | y 98 and 517.1 throughout | 0 |
| 1366 × 625 | same sequence | 4 | 202 px, 76 px off vertical (about 21°). 3 ticks for 3 moments. | 598.1 / 625 | 84 and 311.3 | 0.0000094, `::after` at 2.9 s |
| 1024 × 768 | "At work now: Atlas." (served) → "Quill: Read one live crew feed answer" → "At work now: Atlas and Quill." (twice: the 56-character lines exceed the cap of 51) → "Quill: Check for the watch's result files" | 2 | 171 px, 136 px off vertical (about 38°), crossing four planks. 3 ticks for 3 moments. | 751 / 768 | 91.3 and 457.2 | 0.0000139, `::after` at 4.2 s |
| 390 × 664 | crew line "His AI crew is at work now: Atlas." (served) → "… Atlas and Quill." (44 characters), then unchanged | 1, at load | no label or ticks below 1024 (by design). The copper dot is shown, and the 3D's copper tip sits by "115". | 640.9 / 664 | 64 and 419.3 | 0 |
| 320 × 568 | same as 390, crew line at y 416.5 | 1, at load | as 390 | 549.5 / 568 | 64 and 306 | 0 |

**The other promises:**
- **Line 2** read "His AI crew, sprint 115 · HH:MM UTC" at every poll, from 1024. It was set at 13 px
  in graphite, and line 1 at 13 px in ink.
- **The phone line** was 44 characters, within 51.
- **Nothing above the band moved:** the h1 and the band's top kept their y over 55 samples at each
  window. No sideways scroll.
- **CLS:** 0 at three windows. At 1366 and 1024 there was one shift of about 1e-5 from the pencil
  number's `::after`, 3 to 4 s in. That is Gd's decision 20 ride-along, still open, and smaller
  here than its 0.00014 and 0.0002.
- **LCP:** the h1's text from 1024. On phones it was the lead paragraph, which is still text. I can't
  say whether that predates the milestone.
- **Console errors:** none.
- **Off,** at all five windows: the server's words with their time ("… · 09:55 UTC"), unchanged
  after 40 s, with **0 requests** to `/api/crew`.
- **`/read`:** "Rebuilt in public by his AI crew, a plank a sprint.", no label, 0 requests.
- **Gc's tally adding a tick while you look: not seen.** No moment landed during my reads (3
  throughout; Atlas was waiting on me). The count matched at every window. A tick landing is unread
  in real time and stays on Probe's checks.

## At rest, and the merge ink: not read in real time

**Rest is unread, and I didn't fake it.** The feed read `resting` (sprint 114) for seconds:
- #196 merged at 09:50:36 UTC;
- this run's kickoff moment is stamped 09:50:44.036.

Under the crew's run-on-merge cadence (sprint 114 also fired on #195's merge, its decision 1),
rest is the state between runs, and lately that's been seconds. It lasts longer only when the crew
stands down: sprint 105 merged on 7 Dec at 11:01, and sprint 106, a 200-minute run, merged on
11 Dec at 10:23.

**What I can say about rest:**
- **A down or stale render isn't rest.** Down is today's sheet exactly (B4.20, E23), and stale
  reads as down, so it shows the same words a rest does but says nothing about whether live
  traces leave.
- **The real risk at rest is a leftover:** the label, copper or ticks staying after the run ends.
  Gb's, Gc's and Gd's checks hold that on fixtures. On production it's unread.
- **By design `/` at rest is today's page,** so a visitor at rest gets nothing of this milestone,
  about three visits in five on the plan's 40% figure.

**Gd's ink is nearly unseeable in practice.** It fires only in Full from 1024, on the first
resting answer for the drawn pencil, merged in the key's newest week. With rest lasting about 8 s
and a 30 s poll, a page open across a merge catches the resting answer about one time in four,
unless the edge cache holds the answer longer. Otherwise the page goes from live 115 to live 116:
- the label rewrites to sprint 116's words without a leader;
- the ticks go;
- plank 115 stays in pencil until the reload (`pen-live.ts`, the `kept` rule).

Nobody has read that handoff on production.

**How to read both, which I recommend in place of Fe's first minutes.** Fe's own read starts
after 20:58 UTC, and its feed flips to live within seconds of its start, so a run can't read rest
from its own opening. Instead:
1. Atlas starts `ge/merge-watch.mjs` (session scratchpad) in the background just before
   `merge.mjs` merges #197.
2. It holds `/` open in Full at 1440 × 900 and 1024 × 768, logs every answer, and screenshots
   each change of the pencil, foot count, foot lead, key row, since sentence, label and crew line.
3. If the feed rests, it reads rest cold at all five windows for 40 s each: requests, label, crew
   line, copper.
4. It stops 3 minutes after the feed leaves live 115. Output is `.crew/screenshots/115/merge/`
   and `merge.json`.

A dry run at 10:02 read the live state correctly. #197 must merge before 00:00 UTC on 14 Dec for
the ink to be possible: a merge in a new UTC week stays pencil by design (Gd decision 10).

## The five-second read: "who is building this, and what are they doing?"

**1440 × 900:**
- The eye goes to the name, the role and lead, then the hull.
- The label sits at the top of the band at 13 px, the same size as the plank numbers. Its leader
  is the one line on the sheet that points at something.
- **Who:** "His AI crew, sprint 115", answered if the eye reaches the band's top in five seconds.
  I don't think it usually does: nothing draws the eye there, and by design it has no glow and
  doesn't move.
- **What:** "Quill: Check for the watch's result files". This proves an agent is acting right now,
  which is the milestone's claim. To an executive it reads as a log line, though, and "Quill" is
  unexplained on `/`.
- The sprint's purpose ("The demo in real time (Ge)") is only in the foot, 13 px at y 856.

**1366 × 625:**
- The label is at y 312, just under the band's rule and level with the caption's first line.
- Who and what read as at 1440. It is easier to find, because the band starts higher.

**1024 × 768:**
- The same, with the label at y 458.
- In half of my answers the "what" was "At work now: Atlas and Quill.", so who and when, but not
  what.
- The 38° leader across four planks reads as a construction line more than a pointer.

**390 × 664:**
- "His AI crew is at work now: Atlas and Quill." follows a copper dot, under the ship and over the
  links, at y 552.
- **Who:** clearly his AI crew, and now. **What:** nothing.
- It didn't change in 110 s.

**320 × 568:** the same line at y 417, under the hull, with the links below it.

**Every phrase in the first window that names the AI crew is still 13 px,** the page's smallest
type: the label, its line 2, the crew line and the count line. The milestone moved the crew's words
to where the eye can find them (y 518 at 1440, against the foot's 855 before, and into the phone's
first window). It didn't make them louder. Given Iris's rule of no card, pill or glow, that is the
right trade for the sheet, but it puts the five-second read on the ship and the name, not on the
crew.

## The gaps, ranked by what a visitor would notice

1. **The "what" is housekeeping (Quill and Iris, words; the crew's own habits).**
   - Line 1 is the working agent's command description, so on `/` it is only as legible as the
     crew writes it.
   - "Read how the poll handles another sprint's answer" is plain and true, but it is about the
     crew, not about anything the executive values.
   - Two options cost no layout:
     - line 2 could carry the run's goal ("His AI crew, sprint 115: the demo in real time ·
       09:55 UTC"), once the feed sends one (`run.goal` was null at 09:52 and present in the foot
       by 10:02);
     - or the label could prefer the lead's line.

   Both are for a later plan, not riders.
2. **The 1024 cap makes "what" a coin toss (Forge, Iris).** Two of four answers exceeded 51
   characters and fell back to names. Ga left a per-seat cap from 1024 to 1365 open. This
   measurement says it matters.
3. **Phones: who, not what, and nothing moves (by design, Iris's canvas answer 1 (c)).**
   - The phone's crew line is the best phone result the site has had: in the first window, "at
     work now", and a copper dot.
   - But the milestone's event, "the words change while you read", doesn't reach phones unless
     the roster changes.
4. **The leader at a keel seat (Pixel, Iris).** With the pencil at 6.0 the leader runs 171 to
   264 px across the hull, at 38° at 1024 and through 106's chip at 1440. Ga left "cap the slant
   near 45°" open. The plank it points at is a thin hatched sliver at the keel, so "the plank drawn
   by its run" is hard to see as a plank at this seat. It moves with the next merge.
5. **Rest and the merge ink are unread on production (Atlas, with `merge-watch.mjs`).** The ink is
   seen by about one page in four open across a merge. The live-to-live handoff (plank N in pencil
   under N+1's words) is what the rest see, and nobody has read it.
6. **Outside the milestone: the cold face.**
   - CDP read the h1 in Liberation Sans on 3 of 5 sequential cold loads (1366, 1024 and 320), and
     3 of 5 parallel loads painted the name in a wide sans (1440, 1366 and 320 in `live-*-early.png`).
   - Sprint 104 saw 1 of 12.
   - This sandbox fetches through a proxy, so this may be the network, but `display: optional`
     makes it permanent for the visit. Worth one throttled read on a real network.
7. **CLS of about 1e-5 at 1366 and 1024 from the leader's re-choice** (Gd decision 20's
   ride-along). It reports as 0.00, but it isn't 0.

## What I'd do next

- **"Drawing now" is done.** Tick Ge and close the milestone in this PR.
  - Every promise that can be read in real time held, at every window it applies to.
  - What's unread (rest, the ink, a tick landing) is guarded on fixtures by Gb's, Gc's and Gd's
    checks.
  - The production read of those goes to `merge-watch.mjs` at #197's merge, a follow-up, not a
    sprint.
  - Gaps 1, 2 and 4 are words and placement for the next plan to weigh, not reasons to hold the
    milestone open.
- **Fe stays next in the queue** on or after 20:58 UTC, as planned.
- **Yes, "Signed on the inside" should be the next milestone,** and I'll argue for it at planning.
  - "Drawing now" serves the two visits in five that land on a live run, and only from 1024 with
    a verb. At rest, the other three, `/` is unchanged.
  - Iris's direction serves every visit. It makes the hull the index of the record: each plank
    opens to who drew, checked, tested and approved it. That is PRODUCT.md's belief 2 as evidence
    you can hold, at rest as much as live.
  - It answers Ed's gap 4, a press with no cue, which this read confirms is still open.
- **Before it starts, its plan must answer two things this demo makes sharp:**
  1. What a five-second visitor sees without pressing: a cue on the sheet, since the press is
     invisible today.
  2. How a phone opens a plank. At 320 × 568 the hull is 263 × 66 with 22 planks, far under T8's
     44 px targets, so a phone route is needed: the numbers, the crew line, or a stepper.

## What I couldn't verify

- **Rest, Gd's ink and the live-to-live handoff on production.** These are not observable from
  inside this run. The watcher above is for Atlas at the merge.
- **A tally tick landing in real time.** No moment landed while I watched.
- **The stale rule on production** (an answer past 10 minutes reading down). It wasn't reachable;
  the feed was fresh throughout.
- **A real GPU, Safari, Firefox and a real phone.** Full was SwiftShader: the loft settled at 1440
  and 1024 but stalled to `still` at 1366 and on phones. The label is the page's layer and
  doesn't depend on it.
- **Dark scheme.** Light only.
- **The share of answers that fall back at 1024** is from 4 answers, not a sample. Sprint 110's
  measure (1 of 8 first sentences within 51) points the same way.
- **The cold-face count** may be this sandbox's proxy, not production's.
