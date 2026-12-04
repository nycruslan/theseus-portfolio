# Sprint 93 (Ub, the wake): Iris's read

Verdict: ship on 7cc5c83. 8.7/10 (8.9, 8.8, 8.6 and 8.6 at the four windows). Both musts are in,
and U16's stop-rule read passes at 1440 × 900 and 390 × 664. One should is left, and it doesn't
block. Probe's gates (axe, CLS, LCP, script) are still to report.

## Addendum: 7cc5c83, the musts confirmed

I read it the same way as before: built in a scratch worktree and served by node on port 3394
(since stopped). I used the headless shell at 2×, with WebGL refused, at 1440 × 900, 1366 × 625,
1024 × 768 and 390 × 664, and at 1× at 1088 × 524, 1280 × 800, 1100 × 900 and 375 × 667.

- **Must 1, every count: in.** The lettered counts plus "N earlier", plus the newest week's 7,
  equal the foot's 91 at every window I read.
  - **1440 × 900:** "9 merged, from 13 Oct" is at x 120.7 to 253.7, y 568.5 to 581.5. That's
    7.4 px above "22 merged" and 13 px under the caption.
  - **1366 × 625:** "10 merged" is lettered (x 377.7). "31 earlier, from 13 Oct" sits on its
    line, at x 212 to 344, 12 px under the caption.
  - **1024 × 768, 1280 × 800 and 1100 × 900:** "56 earlier, from 13 Oct" sits one line above
    "11 merged", 4.0 px clear.
  - **1088 × 524:** on the count's line, 33 px short of "11 merged".
- **Forge's departure is better than my placement, and I accept it.** He puts the fold's words on
  the oldest count's line where there's 184 px or more of room, and above it otherwise. My place
  would have sat 1.7 px under the caption at 1366 × 625. On the line, the run-on's dash-dot reads
  as a leader from "31 earlier, from 13 Oct" to the arm, which is the clearest drawing of "beyond
  this crest" yet.
- **Must 2, the angle: in.**
  - The arc and its label are gone. The newest crest at the apex now stands alone, with nothing
    beside it to read as a count or as a second pencil crest.
  - The caption's head reads "Wake, in plan, at 19°28′" in 600 ink, still one line at 1024.
  - The geometry is unchanged: apex (708.9, 794.2), arm at 19.471°, stroke pitch 3.6 px at least
    on desktop and 2.65 on the phone.
- **Could 5, counts at 500: in.** The arm now reads as a scale, not a run of headings.
- **New should:**
  - **The problem:** "9 merged, from 13 Oct" is all graphite (rgb 85, 92, 97), so the oldest
    week's count is the one count not in ink (rgb 17, 28, 34).
  - **The fix:** split it into two spans. "9 merged" goes in `--foreground` like every other
    count, and ", from 13 Oct" in `--muted` like the fold's words. The box doesn't move.
  - **Why it doesn't block:** it's a hierarchy slip, not a misreading.
- **U16, the stop rule's caption read: passes.**
  - **1440 × 900:** the caption says what a crest and a stroke are. Every crest carries its date
    and its count, the no-merge week reads "none merged" on its dashed crest, and no mark in the
    wedge is anything but a week or a sprint.
  - **390 × 664:** unchanged from fb1a4d4. "A crest a week, / a stroke a merge." sits over three
    arcs and the ticks, and the strokes are distinct at 3×.
- **Against production:** better at all four windows, as before.
  - Craft rises from 8 to 8.5 at 1440, 1366 and 1024.
  - The scores are 8.9, 8.8 and 8.6 there, and 8.6 at 390.
- **Not verified:** the same as below (Probe's gates, dark scheme, forced colours, the live
  fixtures, Chrome proper).

## The early read (fb1a4d4)

Verdict: changes. 8.7/10. It's better than production at all four windows, and the stop rule's
caption read passes at 1440 and 390. Two musts are geometry and lettering only, for Forge.

**How I read it:**
- **The build:** `forge/93` at **fb1a4d4**, built in a scratch worktree and served by node on port
  3393 (since stopped).
- **Production:** https://theseus-portfolio.vercel.app (sprint 92's Ua), read on 4 Dec 2026.
- **The browser:** Playwright 1.64's headless shell at 2× (3× for close-ups), with fonts warm and
  WebGL refused. I read once with WebGL on (SwiftShader) at 1440 × 900.
- **Where the stills are:** my scratchpad, `iris93/r93`, `iris93/r93b`.

Later SHAs may move the numbers below.

## Against production, then the rubric

| Window | Production (Ua, my sprint 92 read) | fb1a4d4 | First verdict |
|---|---|---|---|
| 1440 × 900 | 8.4 | D 9, O 9, C 8, F 9: **8.8** | **Better** |
| 1366 × 625 | 8.3 | D 8.5, O 9, C 8, F 9: **8.7** | **Better** |
| 1024 × 768 | 8.4 | D 8.5, O 8.5, C 8, F 9: **8.5** | **Better** |
| 390 × 664 | 8.4 | D 8.5, O 8.5, C 8.5, F 9: **8.6** | **Better** |

Weighted as (2D + 2O + C + F) / 6. Craft goes to about 8.5 to 9 once the two musts are in.

**Why it's better.**
- **The band's empty left (x 41 to 679 at 1440) is now the crew's record, drawn.** There are eight
  weeks, 91 strokes, the dashed week nobody merged, and dates on the centreline.
- **The two captions share one line**, "Wake, in plan" and "Profile" (y 523 to 539). The wake's
  dates also sit on the half-breadth caption's line (y 800). So the band reads as one sheet with
  two views, not a chart beside a drawing.
- **The geometry is true.**
  - The apex is at (708.9, 794.2), station 0's foot.
  - The arm runs at 19.471°.
  - At 1440 the far end is 74.0 px under the band's top.
  - Stroke pitch is 3.6 px at the least on desktop and 2.65 on the phone; crest pitch is 48 px at
    the least.
- **The model's canvas stays on the strip in Full.** It never reaches the wake (the 900 and
  4000 ms frames).
- **Tab on the phone now matches the eye (U14):** the links, Read as page, Full, Calm, Off, then
  the key plan.

## Musts

1. **Every week with merges except the newest carries "N merged" (U12). Three don't.**
   - **The missing counts:**
     - At 1440 × 900 the oldest week (13 to 18 Oct, 9 sprints) has only "13 Oct".
     - At 1366 × 625 the oldest drawn week (26 Oct, 10) is missing.
     - At 1024 × 768 the oldest drawn week (9 Nov, 11) is missing.
     - So the lettered counts, with "N earlier", come to 75, 74 and 73. Add the newest week's
       unlettered 7 and it's 82, 81 and 80, against the foot's 91. The reader's check on the drawing
       fails.
   - **Unfolded far end (1440):** letter "9 merged, from 13 Oct" where "13 Oct" stands (x 120.7,
     y 568.5 to 581.5). It runs to about x 250, 7 px above "22 merged" (top at 588.9).
   - **Folded:** the oldest drawn crest takes its count at its arm end like every other crest. The
     fold label moves off that spot:
     - **Where the height binds (1366 × 625, the 180 px bands):** right-align it to end 6 px left
       of that count, at about x 240 to 372, y 360 to 373. That's 5 px under the caption, which
       ends at 354.9 (today it's 3.6 px under it), and 4 px above the run-on, whose top is at
       about 377.
     - **Where the width binds (1024 × 768, 1280 × 800, the capped windows):** keep it
       left-aligned at the run-on's end and raise it one line, so it sits at least 4 px above
       "11 merged" (about y 545 to 558 at 1024).
     - A container query on the wake box's aspect can choose between the two, with no script. Any
       placement passes that keeps 4 px from every mark and letter.
   - **Check:** the lettered counts plus "N earlier" equal the foot's count at every window.
2. **"19°28′" reads as the newest week's count, and its arc as an extra crest.**
   - At 1440 the label (x 660.9, y 759.2 to 772.2) sits 5 px right of and 4 px above the 30 Nov
     crest's arm end (about 656, 776). At 1366 it touches it (742.7, bottom at 510, against 742.9,
     515). That's exactly where every count sits (`crop`: `apex-1440.png`).
   - Its pencil arc, about 36 px from the apex, reads as a second pencil crest beside the dashed
     "none merged" one.
   - Both muddy "what a crest is", which is the stop rule's question.
   - **Fix:**
     - Take the angle's arc and label out of the drawing.
     - Letter the angle in the caption's head, on its line: "Wake, in plan, at 19°28′" (600 ink).
     - The phone draws no angle already, so it doesn't change.
   - **Needs decision (Quill):** this changes U12's caption words.

## Shoulds

3. **Dates are chosen at the drawing's floor, not at its size on screen.** At 1366 × 625 the 360
   drawing is shown at R 440. Its crests are 77.7 px apart, yet 2 Nov, 16 Nov and 30 Nov are
   dropped, because at the 360 floor they're 63.4 px apart.
   - That's the safe choice, since a drawing shows from its floor up. Keep it.
   - **Needs decision (Quill):** U12's "within 66 px" should be measured at the floor, so Probe's
     oracle agrees with the page.
4. **Tall phones (390 × 844, 412 × 780): no cap this sprint. They draw no wake, as U13 says.**
   - A cap at 390 × 664's scale would leave about 94 px of empty band at 390 × 844, or reflow the
     key plan. Either is bigger than Ub.
   - It also shrinks the phone's hull, which the owner keeps as the hero.
   - Android Chrome at about 412 × 800 therefore shows no wake. That's the most important follow-up
     for the next sprint: a tall-phone composition with the wake in its own row under the strip.

## Could

5. **The counts are 600 ink.** At 500 they'd sit between the caption's head (600) and the dates
   (500 graphite), and the arm would read less like a run of headings. This is taste; leave it if
   Forge is short of time.

## The stop rule's caption read, so far

- **1440 × 900: passes.**
  - The caption says what each mark is: "One crest a week, one stroke per merged sprint at its
    merge time".
  - Each crest carries a date at its foot and a count at its arm end, and the strokes are the ticks
    between.
  - A reader can say what a crest and a stroke are.
  - The one thing that confuses it is the angle's arc and label (must 2).
- **390 × 664: passes, narrowly.**
  - "A crest a week, / a stroke a merge." sits above three arcs (one dashed) and the ticks, 4 px or
    more clear of Read as page.
  - At 3× the strokes are distinct (`band-390.png`).
  - There are no dates, so the reader relies on the caption. That's the intended phone version.
- **375 × 667 draws. 360 × 740, 320 × 568, 390 × 844 and 412 × 780 draw nothing**, as U13 says.

## Not verified

- axe, CLS, LCP and the script budget: Probe's specs are running.
- Dark scheme, forced colours, and the live and open fixtures: my local server has no feed, so it
  shows "92 · …" as the newest merged row.
- Type in Chrome proper: the chrome-devtools tools can't start Chrome as root here. All of this is
  from the headless shell.
