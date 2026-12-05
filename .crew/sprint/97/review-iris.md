Verdict: ship. 9.0/10 at 1440 × 900. The build is better than production at every window I read.

# Sprint 97, Jb: Iris's review (`/`'s foot in plain words)

I read `forge/97` at e65ddef against production (https://theseus-portfolio.vercel.app, 5 Dec, at
82a70ef plus the live feed).
- **The build:** my own production build, served by `next start`, with no feed, so the lead is in
  its down state.
- **The windows:** 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664 and 360 × 560, light and dark,
  and `/read` at 1440 × 900, 390 × 664 and 320 × 568.
- **The browsers:** fits in Playwright's headless shell, the one CI pins; type in Chrome 158.
- **The other states:** I injected the live, open, owner's-call and worst-case (three-digit
  sprint, four names) lead lines into the build's DOM, built as `LeadLine` builds them.
- **Production's state:** its feed is live (sprint 97, "drawing now"), so its lead is the pencil
  line. I compared the words state for state, the build's injected live line against production's.

## The questions in the brief

- **Does the foot read as plain words a hiring executive takes in at a glance?** Yes.
  - Production says "97 · The record on the same terms · Forge · — drawing now", which is a data
    row with a dangling dash for "nobody".
  - The build says "In progress, 97: The record on the same terms. By Forge so far. drawing now",
    and in the down state "Newest, 96: Five of his own decisions, in his words, on… By Forge, Lens
    and Probe; merged on the checks alone."
  - Each part is a sentence an executive can read without the table's key.
- **Do the counts carry the governance claim?** Yes, and it's now the strongest line on the sheet
  for belief 2.
  - "95 sprints merged by AI agents Ruslan directs: 81 on the checks alone, 14 on his own call."
    It gives scale, who did the work and who governed it, in one ink line at the foot of the first
    window at 1440 × 900 (y 826).
  - The lead line under it repeats "merged on the checks alone" for the newest sprint, which ties
    the newest sprint to the count rather than reading as redundant.
- **Is the fold at 1024 honest?** Yes.
  - **What shows:** "95 sprints merged by AI agents Ruslan directs: 14 on his own call. All in the
    Log", 435.9 px in the 478 px column (the same in the shell and in Chrome). Every word on
    screen is true, and the count it leaves out is the difference a reader can infer.
  - **What it keeps:** it keeps the clause the next line doesn't say. In the down state the lead
    under it ends "merged on the checks alone", so both ways of merging stay on screen.
  - **The live state:** the lead names neither way of merging, so only the owner's count shows.
    That's partial, not misleading.
  - **The hidden clause:** it's in the accessibility tree and in a copy of the line, and print
    shows it whole.
  - **Robust to the fallback face:** with the web fonts refused, the whole line is 576.8 px against
    570.1, so it stays one line in every 600 px column. It folds only at 1024 × 768, where the
    container is 478.

## The first verdict, window by window

Scores are design ×2 / originality ×2 / craft / functionality, weighted as in `design/rubric.md`.
They're calibrated to my sprint 96 read, which scored today's production at 8.9 at 1440 and
1366 × 625, 8.75 at 1024 × 768 and 8.3 at 390.

| Window | Production | Jb | First verdict |
|---|---|---|---|
| 1440 × 900 | 8.9 (9 / 9 / 8.5 / 9) | **9.0** (9 / 9 / 8.5 / 9.5) | **Better** |
| 1366 × 625 | 8.9 (9 / 9 / 8 / 9.5) | **9.0** (9 / 9 / 8.5 / 9.5) | **Better** |
| 1024 × 768 | 8.75 (8.5 / 9 / 8.5 / 9) | **8.8** (8.5 / 9 / 8.5 / 9.5) | **Better, narrowly** |
| 390 × 664 | 8.3 (8 / 8.5 / 8 / 9) | **8.4** (8 / 8.5 / 8 / 9.5) | **Better, narrowly** |
| 360 × 560 | 8.25 (8 / 8.5 / 7.5 / 9) | **8.3** (8 / 8.5 / 7.5 / 9.5) | **Better, narrowly** |
| `/read` 1440 × 900 | 8.0 (8 / 7.5 / 8.5 / 8.5) | **8.25** (8.5 / 7.5 / 8.5 / 9) | **Better** |
| `/read` 390 × 664 | 8.0 (8 / 7.5 / 8.5 / 8.5) | **8.1** (8 / 7.5 / 8.5 / 9) | **Better, narrowly** |

Light and dark read the same at every window. axe passes contrast on the muted lead in both.

- **1440 × 900: better.**
  - The foot carries the governance claim in plain words.
  - Its two lines end at the left column's measure: the lead at x 909, level with "New York, NY"
    and the notes' short names over it.
  - What holds craft at 8.5: the 96 goal clips mid-phrase ("in his words, on…"), and the ellipsis
    leaves up to a glyph's gap before "By". That's text-overflow's behaviour, the same as
    production's down state.
- **1366 × 625: better.**
  - The foot gains as at 1440.
  - My sprint 96 row-label ask rode in: the row notes' words now start at x 710 with the Leads
    row's, where production's start at 705.
  - `[data-plan]` is unchanged on both: 249.7 at 1366 × 625, 223.4 at 1366 × 595 and 371.4 at
    1280 × 800.
- **1024 × 768: better, narrowly.**
  - The count names his 14 calls where production names none. The lead is in words.
  - **The cost is the goal's stub:**
    - 91 px in the shell and 103 in Chrome when down ("Five of his own d…");
    - 91 when open;
    - 53 at the worst case ("In progress, 104: The cre… By Forge, Pixel, Lens and Probe so far;
      waiting for his call.").
  - The live goal fits whole (180 px).
  - The band stays at 241.3 and the foot at 53.5.
- **390 × 664 and 360 × 560: better, narrowly.**
  - The first window changes only in the wake's caption. "His AI crew: / a stroke a merge." names
    whose merges the strokes are, and implies no rate. I accept Atlas's call over the contract's
    words, which ran into the strip at 360 × 560.
  - The caption's second line is production's own. Its full stop touches the profile's DWL dash at
    360 × 560 (Forge's 0 px); production draws the same, so it isn't this sprint's.
  - Below the fold the foot reads whole: two lines each, 78 px at 390 and 97.5 at 360.
  - The phone's caption no longer explains the one crest the phone draws. That's an accepted loss:
    the full version's caption still does.
- **`/read` 1440 × 900: better.**
  - The page view now carries his judgment, as `/` does.
  - The block's 600 px cap puts the short names' right edge at x 800, the bio's own box edge.
  - The rhythm holds: 10 px from the bio to the notes, 10 from the last note to the contact row.
- **`/read` 390 × 664: better, narrowly.**
  - The short names give each note its system, which `/read` has nowhere else near the head.
  - Two notes wrap beside them. The contact row's bottom moves from 380 to 548 and stays in the
    window.

## Hard gates: all pass

- **No placeholder.** The diff in `app/`, `components/` and `lib/` adds no `TODO`, owner stand-in
  or seed text.
- **axe** (wcag2a to wcag22aa): 0 serious or critical issues, and 0 of any impact, on:
  - `/` at 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664, 360 × 560 and 320 × 568;
  - `/read` at 1440 × 900, 390 × 664 and 320 × 568;
  - every one in light and in dark.
- **The design detector.** It finds nothing at error level on `/` or `/read`. Its 13 warnings and
  one advisory are the same 14 findings, by selector, as production's, so nothing is new.
- **Reduced motion.** At 1440 × 900, 1024 × 768 and 390 × 664, two frames 1.5 s apart are
  byte-identical, and CLS is 0.
- **320 wide.** Nothing scrolls sideways: `/` and `/read` are both 320 px wide.
- **The phone budget.** I took three interleaved loads each at 390 × 664 (4× CPU, 1.6 Mbps,
  150 ms):
  - the largest paint is the lead paragraph on both: production at 1376, 1844 and 1920 ms, the
    build at 1752, 1864 and 1796 ms;
  - CLS is 0 on both;
  - CLS is also 0 on `/read` at 1440 × 900 and 390 × 664.

## Also read

- **`/read`'s keyboard path:** Skip link, Back to the ship, Print, then the five notes, then Email,
  LinkedIn and GitHub. The focus ring on the first note is the site's.
- **`/read`'s targets:** each note is 24 px tall, or 43 px where it wraps.
- **`/read` in print media:** the notes print in order, with their short names, between the bio
  and the contact row.

## Changes for this PR

None. Nothing I found is worth a round. What follows is for later sprints.

## Follow-ups (for Quill and Atlas, not this PR)

1. **`/read`'s contact row on short phones.** The notes push it out of the first window:

   | Window | Production | Jb |
   |---|---|---|
   | 375 × 548 (an iPhone SE in Safari) | 380 | 567.2, cut by the window's edge |
   | 360 × 560 | 402 | 626.8 |
   | 320 × 568 | 427 | 670.6 |

   Every window 630 px tall or more keeps the row in view.
   - **The cheap fix:** hide `/read`'s short names below 48rem, the same visually-hidden clip `/`
     uses. That gives 529.2 at 375 × 548 and 550.8 at 360 × 560; 320 × 568 stays out at 594.6.
     It costs each note its system on phones, against Forge's reading of call 5.
   - **The other fix:** put the notes after the contact row, which rewrites K5.
   - **My pick:** the second, in a later sprint. A résumé's contact belongs under its summary.
2. **The goal's stub at 1024.** Below about 60 px ("The cre…") a clipped goal is noise.
   - The fix: a container query at the fold's own width could drop the goal and close the head
     with a full stop ("In progress, 104. By Forge, …").
   - That needs the head's colon in its own span, and its own check.
3. **"Newest, 96" under "95 sprints merged"** can read as a mismatch to a careful reader, since
   sprint 16 closed unmerged. Production's bare "97 ·" had the same gap. It's worth a word in
   Quill's next copy pass, not a fit change.
4. **The count line's terms.** "On the checks alone" is the keel's owner-approved phrase.
   - "On his checks alone" would make the governance claim stronger still: the checks are his
     rules, and the keel says so.
   - That changes `/crew`'s K12 sentence too, so it's Quill's call.
5. **In print,** the notes keep their underlines with no address, so on paper they look like links
   that go nowhere. The contact row prints its addresses.

## What I couldn't verify

- **Not measured myself, taken from Forge's decisions:**
  - U15's gzip weight (4,045 B);
  - the live, open and resting states on the fixture feeds (I injected them instead);
  - W11's phone foot heights other than at 390 × 664 and 360 × 560.
- **Not seen:** a real GPU, Firefox, Safari and forced colours.
- **Not read:** the accessible name's reading order in a real screen reader. The folded span is
  absolutely positioned, and VoiceOver may read it as its own item.

## Evidence

All in my scratchpad, `/tmp/claude-0/-home-user-theseus-portfolio/842be207-69cf-57f0-a343-b439b67a8368/scratchpad/iris97/`:
- **The windows,** viewport and foot crops:
  `shots/{prod,build}-{1440x900,1366x625,1024x768,390x664,360x560}-{light,dark}[-foot].png`
- **`/read`:** `shots/top-{prod,build}-read-*.png`
- **The lead's states at 1440 and 1024:** `shots/states-sheet.png`
- **The foot in Chrome 158:** `shots/chrome-foot-sheet.png`
- **The phone captions,** production over build: `shots/caption-sheet.png`
- **The row note against Leads at 1366:** `shots/rownote-sheet.png`
- **The reads:** `shots/reads.json`, `detect-build.json` and `detect-prod.json`
- **The scripts:** `capture.mjs`, `states.mjs`, `gates.mjs`, `lcp.mjs`, `read-phones.mjs`,
  `rownote.mjs` and `read-focus.mjs`
