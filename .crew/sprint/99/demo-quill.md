# Sprint 99: Quill's demo of "How he decides"

**Outcome: yes.** Every line of the milestone's first paragraph is on production.
- **The notes:** at 1440 × 900, 1366 × 625, 1024 × 768 and 390 × 664 a hiring executive reads the
  name, role and lead, then five of Ruslan's Key decisions in the same first window. Each is
  verbatim from `content/work.ts`, one per system, and one press from its reason. At 320 × 568 the
  flagship's note stands alone, as the plan set.
- **The foot:** it says who approved the crew's work, and its counts are `/crew`'s and the
  retros': 97, 83 and 14.
- **Before and after:** the milestone reads better than the site before it at four windows, and
  the same at 320 × 568.

**Two weak points:**
- **The decisions read as fine print.** They are 13 px links under a 17 px lead, labelled
  "Notes". In the first five seconds they register as annotations, not as "how he decides". The
  words are right, but the frame undersells them.
- **Phones paid for them.** At 390 × 664 the first system's figures ("Several thousand", "~55%")
  left the first window. Each note there is an aphorism with no system beside it, since the short
  names are visually hidden. The crew's count line moved from y 897 to y 1046.

## How I read it

- **Production:** https://theseus-portfolio.vercel.app.
  - **Its head:** GitHub's newest Production deployment is ff41bde1c0 (5 Dec, 19:58 UTC), so it
    serves main at sprint 98.
  - **The feed was live** (my own sprint 99, "In progress, 99. By Quill so far. drawing now").
- **The pre-milestone site:** 08e16e6, built in a scratch worktree with `pnpm build` and served by
  `next start` on port 3391.
- **A local build of ff41bde,** served on port 3392. It gives a like-for-like comparison with no
  feed and no network.
  - Its geometry equals production's to the 0.1 px at every window. So the live feed moved
    nothing at these five windows.
  - The table quotes production. The before column is the local 08e16e6.
- **The browser:** Playwright 1.64's Chromium (headless shell 1248) with SwiftShader GL, at
  deviceScaleFactor 1. Phones used `isMobile` and `hasTouch`.
  - **Every load was a new, cold context:** two per window per build, so 30 loads in all.
  - **Two throttled cold loads of production,** at 1440 × 900 and 390 × 664: 1.6 Mbps, 150 ms RTT
    and 4× CPU, by CDP.
- **What I took on each load:**
  - frames at 300, 1500 and 5000 ms (1.5, 3 and 6 s when throttled);
  - FCP and the LCP element;
  - the face that painted the h1 (CDP's `CSS.getPlatformFontsForNode`);
  - console errors;
  - the boxes of the h1, the role, the lead, every rendered `a[data-note]`, the five
    `li[data-system]`, the contact links, `[data-plan]`, `[data-wake]` and the count line.
- **`/read`** at 1440 × 900, 390 × 664 and 320 × 568.
- **Two presses at 1440 × 900,** each on a cold context after a 3.5 s settle: the flagship's note
  and the gateway's, framed at 60 to 1,200 ms.
- **Clean-up:** I stopped both servers by PID and removed both worktrees. The scripts and frames are
  in my scratchpad, not the repository.

## The windows

The before column is 08e16e6. "In view" means the whole box sits inside the window.

| Window | Notes in view (before → now) | Systems in view | Contact links' foot | `[data-plan]` (band) | Count line top | FCP, production (2 cold) | Face |
|---|---|---|---|---|---|---|---|
| 1440 × 900 | 0 → 5, under the lead (369–489) | 5 → 5 | 868 → 868 | 511.5–826 → 517.1–826 (−5.6 px) | 835 → 835 | 912, 280 ms | fallback on load 1, then Sofia |
| 1366 × 625 | 0 → 5, a "Note" line in each row | 5 → 5 | 598 → 598 | 311.3–561 → same | 565 → 565 | 232, 212 ms | Sofia |
| 1024 × 768 | 0 → 5, under the lead (316–436) | 5 → 5 | 751 → 751 | 390.1–698.5 → 457.2–698.5 (−67 px) | 700.5 → 700.5 | 244, 244 ms | Sofia |
| 390 × 664 | 0 → 5, above the links (268–407) | 1 → 0 | 311 → 460 | 338.7–484.6 → 487.7–633.6 | 897.5 → 1046.5 | 312, 180 ms | Sofia |
| 320 × 568 | 0 → 1, the flagship's (310–353) | 0 → 0 | 397 → 450 | 450.7–596.6 → 503.7–649.6 | 1082.9 → 1135.9 | 256, 200 ms | Sofia |
| 1440 × 900, throttled | 5 | 5 | 868 | as above | 835 | 856 ms | **fallback** |
| 390 × 664, throttled | 5 | 0 | 460 | as above | 1046.5 | 1188 ms | **fallback** |

- **The LCP:** the h1 from 1024 and the lead paragraph on phones, on every load.
- **No console errors on `/`,** in any build or at any window.
- **No sideways scroll** (scrollWidth equals the width at all five).

## Judged as the visitor

### 1. Name, role and lead, then his decisions, one press from each reason

**Yes at every window, and the plan's single note at 320 × 568.**

- **The reading order:** the name paints first everywhere, 150 px at 1440 and 104 to 106 px at
  1366 and 1024. Then come the role and the lead, then the notes, in the key plan's order.
- **All five land in the first window at four of the five windows** (table).

**At 1440 × 900 this is the best the sheet has been.**
- The notes fill the empty sky under the lead, which Iris called the sheet's one weak place.
- Nothing else moved: the links stay at 868, and the band gives up 5.6 px.
- The short names on the right ("Orchestration … Documents") tie each call to its system.

**At 1366 × 625 the calls are there, but they don't read as a set.**
- Each is a "Note" line inside its system's row, so the key plan is now three lines of type deep
  per system: title, figures, note.
- The order runs down two columns (Orchestration and Retrieval left, MCP, Gateway and Documents
  right).
- The executive meets them as part of each system's spec, not as "five calls he made". It's not
  worse than before (nothing moved), but the claim is quieter here than at 1440.

**At 1024 × 768 the notes are as at 1440.**
- The cost is 67 px of band: the hull is smaller.
- The wake still draws six weeks, from 26 Oct. Before, it drew three, from 16 Nov, so the drawing
  lost nothing a visitor reads.

**At 390 × 664 all five stand above the links, which fall to y 460.** The trade, measured:
- The first system's row ("Several thousand", "~55%") was the one figure row in view. It is now
  at y 703, below the fold.
- The strip still sits in the window (488–634).
- The lead still says "several thousand employees", so scale survives in words.
- Judgment for one figure is the right trade for belief 1. But the five sentences stand with no
  system beside them, since the short names are visually hidden below 1024. "The eval harness is
  the artifact." means little to an executive who can't see it's about retrieval.

**At 320 × 568 the flagship's note alone fits,** with all three contact rows in view (y 450).
- The drawing slides further under the fold: 64 px of the 146 px strip show, against 117 before.
- The spectacle was marginal here already. This is the same, not worse, for the executive.

**One press to the reason works.**
- The flagship's note at 1440 × 900 landed on `/work/multi-agent-platform#decisions`. Its lead
  rose onto its slot by 250 ms, and the reason was in by 1,200 ms ("The bar for interrupting a
  human is high. Reads happen freely, writes pause.").
- The gateway's landed the same way.
- The window then shows the study's four Key decisions and "What broke", which is exactly the
  evidence of judgment an executive wants next.
- **Small points:**
  - At rest nothing marks which of the four he pressed. He has to find his sentence again.
  - Each study load logs Chromium's `rel=expect` warning (Lens accepted it). It's a warning, not
    an error.

**The visitor's question I'd press: does "Notes" say "his decisions"?** Not in five seconds.
- The label is a drawing-sheet convention, and the five lines are 13 px against the lead's 17. On
  this sheet's hierarchy they rank with the key plan's captions.
- A careful reader gets there: the sentences are opinionated and first-hand.
- The milestone's name, "How he decides", is nowhere on `/`. The study calls the same sentences
  "Key decisions".
- This isn't a miss against the promise, which asked for the decisions in the window, not a
  heading. It's the largest thing standing between the work and the effect it was built for.

### 2. The foot: who approved the crew's work, and do the counts match `/crew`?

**Yes, from 1024; on phones it is 1.6 screens down.**

**The words:**
- **`/`:** "97 sprints merged by AI agents Ruslan directs: 83 on the checks alone, 14 on his own
  call."
- **`/crew`:** "97 sprints merged: 83 on the checks alone, 14 on Ruslan's own call."
- **The retros:** 97 `retro.json` files on ff41bde, and 14 whose `outcome` carries `needs-owner`
  (`lib/sprint-log.ts`'s rule): sprints 1, 2, 7, 9, 10, 12, 15, 22, 23, 25, 28, 30, 31 and 36.
  Sprints 49 and 50 mention the token but not in `outcome`.
- So all three agree.

**What's plain and what isn't:**
- **"On his own call" is plain.**
- **"On the checks alone" assumes the reader knows what the checks are.** `/` never says. `/crew`
  does ("Nothing merges until three checks pass: the tests, the gate and Lens's review").
- **At 1024 × 768 the checks clause folds by design** (Jb). The line reads "97 sprints merged by AI
  agents Ruslan directs: 14 on his own call." That is true, but it leaves an executive asking who
  approved the other 83.
- **The newest-sprint line** is plain about the who ("By Pixel, Lens and Probe; merged on the
  checks alone."). Its goal is the crew's: "A press on his call carries it to its reason". At 1024
  it clips to "A press on his …".

**On phones** the count line is at y 1046 (390 × 664) and y 1136 (320 × 568). The caption "His AI
crew: / a stroke a merge." now names the subject beside the strip, which closes half of sprint 94's
gap. The approval words aren't in a phone's first window, and the milestone didn't promise them
there.

### 3. Every note his lead, character for character

**Yes.** These are the rendered `a[data-note]` texts at every window, compared with
`content/work.ts` by exact match (one hit each):
- "Human checkpoint on irreversible writes, never on reads."
- "The eval harness is the artifact."
- "Servers are libraries, not services."
- "Route on use case, not team preference."
- "The human reviews the report, not the doc."

`/read` carries the same five, linked to the same `#decisions`, after its contact row at 1440,
390 and 320.

### 4. Better than before the milestone?

| Window | Verdict | Why |
|---|---|---|
| 1440 × 900 | **Better** | Judgment fills the empty sky; nothing else moves. |
| 1366 × 625 | **Better, narrowly** | Five calls, no cost; they read as row detail, not as a set. |
| 1024 × 768 | **Better** | Five calls; the hull is 67 px shorter, but the wake shows more weeks. |
| 390 × 664 | **Better, narrowly** | Five calls in, but ~55% and the count line go further down. |
| 320 × 568 | **The same** | One call in, half the strip's visible part out. |

### 5. Where the next milestone should start

**What's missing:** a returning visitor sees nothing new on `/` except a bigger number. The site's
whole claim is a ship rebuilt in public, plank by plank, yet a week later `/` doesn't tell him what
was rebuilt. Measured on production today:
- **The newest week's crest (from 30 Nov) carries its strokes but no count.** It is the one week
  that proves the crew is working now. The wake letters "none merged" for the week before it and
  nothing for this one. Sprint 94's demo named it, and it's still open.
- **The newest sprint is named in the crew's words,** clipped at 1024.
- **Nothing on `/` shows what any of the 97 merges changed on the page in front of him.**

So I'd start the next milestone from the wake's newest week: **this week's work, legible from `/`.**
- The week counted, in plain words.
- Each of its strokes one press from what that sprint changed on the sheet, before and after.
- The phone given a place for the record in its first window, since today belief 2 is 1.6 screens
  down there.

**Why it's not a replay of D, which lost in sprint 95.** D's Δ marks and revision clouds were cut by
Iris's own scores, 8.2 at 390, no better than production. This one anchors in the drawing that
already carries the record, not in marks over the facts. The plan must still beat production at
390, where D failed. That is the bar I'd set for it.

## Follow-ups

1. **Iris: the notes' frame.**
   - A label that says what they are ("Decisions", or "How he decides"), in place of "Notes".
   - Whether the five earn more than 13 px at 1440 and 1024.
   - It rides with the next sprint that touches `components/notes.tsx`. It's the crew's
     presentation, not the owner's copy.
2. **Iris and Forge: the short names on phones.**
   - Below 1024 each note stands alone with its system's name hidden. Show it (one more line at
     most), or set the notes in the key plan's order under its heading.
   - It's measured at 390 × 664, where the links end at 460 with 204 px to the fold.
3. **Quill: "on the checks alone" on `/` assumes the reader knows the checks.**
   - Either the foot's Log link reads as the explanation, or the clause names them.
   - It's a copy question for the next sprint that touches `components/foot-record.tsx`. K12 binds
     `/crew`'s sentence, so `/` alone can change.
4. **Forge: the fallback face on cold loads.**
   - It's still unacted since sprint 94.
   - Production painted the h1 in Liberation Sans on 1 of 10 fast cold loads (the first, FCP
     912 ms) and on both throttled loads.
   - The taste claim is gone on a slow first visit. That's a rider, not a milestone. Measure how
     often it happens first.
5. **Iris: the pressed lead's mark on arrival.**
   - After the move settles, nothing tells the visitor which of the four decisions he pressed.
   - A `:target`-style rest state is the size of a rider.
6. **Forge: `/read` carries no word of the crew's record** (no "sprints merged", before or after the
   milestone). The page view drops belief 2 entirely. It rides with the next sprint that touches
   `/read`.
7. **Still open from Jb and Jc** (`.crew/sprint/97/retro.json`, `.crew/sprint/98/retro.json`):
   - the row label's width (Iris);
   - the tall-phone wake (Forge);
   - 1280 × 680's two weeks (Forge);
   - the notes' print addresses (Forge);
   - the scrollbar band, `--note`'s two meanings and Safari's landing (Pixel and Iris).
   None is a milestone.

## What I couldn't verify

- **Feel on a real GPU.** This was SwiftShader. At 1440, 1366 and 1024 the model rested at `still`
  on every build, so I didn't watch the loft play on desktop. Phones settled.
- **Safari and Firefox.** Jc's landing in Safari is Iris's open follow-up, and I didn't open
  either browser.
- **Dark mode, and the Calm and Off modes.**
- **The live feed's other states on production.** I read only the live state of my own sprint,
  which moved nothing at these windows.
- **Whether an executive reads "Notes" as his decisions.** That's my judgment, unmeasured; a real
  five-second test would settle it.
