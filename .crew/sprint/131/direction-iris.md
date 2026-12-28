# Sprint 131 direction (Iris): The keel is his, lettered with the title

**Verdict: the canvas does not pass decision 3.**
- **From 768:** every rule holds, and the rest frame scores 9.25 at 1440 × 900.
- **On phones it fails rule 6.** 390 × 664 scores 8.4 with phones at 13 px, and 8.7 with a 26 px
  title that fits by only 3.1 px. Both are under 8.8. At 320 × 568 the title doesn't fit, so the
  frame is no better than production.
- **With phones at 13 px, rule 2 fails there too.**
- **"Full voice" alone has the same phone problem.** Its one phone change is this title. My
  proposal's "today's 66 px number box" was measured in device pixels; the box is 34 CSS px. So
  decision 3's fallback doesn't escape the failure. Atlas's call: point 1 under "For Atlas".

**The canvas:** https://claude.ai/artifact/UqyxsEwCqeSPYGvsfuw75y. It holds nine artboards, each
with production beside the change at the same window, and a note with the rules measured. Its 20
frames are `.crew/sprint/131/design/keel-*.webp`, listed in `frames.json`. It is private until the
owner shares it from its page.

## How it was made

**The build and its feed.**
- Every frame is the real page with the change injected (`proto-page.js`), never a mock-up. The page
  is a scratch build of HEAD 1586d32 (main at #219 plus this sprint's notes), served by
  `next start`.
- At rest the feed is down: newest 130, holding seat 5.0, led out and boxed.
- Live uses a local fixture with the pencil on 131 and Atlas, Quill and Iris at work.

**The browser.**
- The suite's Playwright 1.64 headless shell on SwiftShader, in Full unless named.
- Desktop windows at DPR 1, phones at DPR 2.
- Each frame is shot 8 s after load, settled, before and after the change.

**The keel timber is an overlay.** It is scanned from the render: per 2 px column, the hull's lowest
ink with every label hidden, smoothed by a 30 px running median. It is drawn under the planking as
an SVG overlay, not as a model mesh.

**What is measured, and what isn't.**
- **Measured in the same load, before and after the change:**
  - every box above the band;
  - every text wholly in the window;
  - the links' foot;
  - each title form's line count;
  - the gaps between labels.
- **Not measured:** the cold read (Probe or Quill, before sprint 1).

Scripts and frames are in the session scratchpad, `iris131c/`.

## Decision 3, measured

| Rule | Measured | Result |
|---|---|---|
| 1. The line: at least 39 px with "AI" from 1024, 26 px on phones (or phones keep 13 px and get the door) | 48 px at 1440 (3.7×), 40 px at 1366 and 1024 (3.1×), 32 px at 768 (2.5×). At 390 a 26 px title puts the links' foot at 660.9 of 664 (3.1 px spare, 1.4 under Full size's 662.3). At 320 it puts them at 569.5 of 568 and cuts the strip's "Merged on the checks alone". Phones keep 13 px and get a Rules door. | **Pass, by its phone clause.** 1 px over at 1366 and 1024 |
| 2. A skimmer reading only type of 24 px and over gets the name, then "AI" | From 768: "Theseus · Ruslan Shulga · His AI crew laid plank 130. The keel is his." A 36 px "130" the DOM still lists is the face's keyboard door, which paints no pixels (checked by screenshot). Phones at 13 px: "Theseus · Ruslan Shulga · 130". | **Pass from 768. Fails on phones** (passes at 390 only with the 26 px title) |
| 3. Facts, no word above the band moves, every contact link in the window, the hull keeps 95% or more | 0 of 71, 71, 74, 50, 35 and 17 boxes above the band move. The links' foot is unchanged at all six windows: 868.2, 598.1, 751, 434.3, 649.9 and 558.5. Every owner fact and link wholly in the first window stays there. Only the crew copy the milestone replaces leaves: the caption's "His AI crew rebuilds it…" and the "Keel: his rules" label, and at 1366 and 1024 the foot's "Newest, 130" line, whose goal and signature stand in the band. The model's canvas keeps its box and fit (0 px change). It rises 22 px at 1440 and 5 px at 1366, so its painted area is 100%. | **Pass** |
| 4. The keel's lettering clears every plank number by Ha's rules (4 px) | Nearest number: 18.1 px at 1440, 11.5 at 1366, 5.6 at 1024 (115 over the foot's first line), 14.5 in Off. At 768 rule 1 follows the since line, more than 30 px from any number. Phones don't letter the keel. | **Pass, thin at 1024** |
| 5. Each state's form holds one line count at every window | Rest, live and down, at 130, 888 and 111: 1 line at 1440, 1024, 768 and 390; 2 lines at 1366, broken before "The keel is his." | **Pass** |
| 6. Rest at least 9.2 at 1440 × 900 and 8.8 at 390 × 664, and better than production at all six windows | 1440: 9.25. 390: 8.4 with phones at 13 px, 8.7 with the 26 px title. 320: 8.0 against 8.0. | **Fails on phones.** 1440 passes by 0.05 |

## Scores (fresh against the calibration; my chain runs 0.1 to 0.2 higher, and the rules are held to these)

| Frame | Production (D/O/C/F) | The keel is his (D/O/C/F) |
|---|---|---|
| 1440 × 900 rest | 9.0 (9 / 9.5 / 8.5 / 8.5) | **9.25** (9.5 / 9.5 / 8.5 / 9) |
| 1440 live | 9.0 | **9.25** (9.5 / 9.5 / 8.5 / 9) |
| 1440 dark | 8.9 | **9.1** (9 / 9.5 / 8.5 / 9) |
| 1440 Off | 8.9 | **9.2** (9 / 9.5 / 8.5 / 9.5) |
| 1366 × 625 | 8.9 | **9.1** (9 / 9.5 / 8.5 / 9) |
| 1024 × 768 | 8.7 | **9.0** (9 / 9.5 / 8 / 9) |
| 768 × 1024 | 8.7 | **8.9** (9 / 9 / 8.5 / 9) |
| 390 × 664 | 8.4 | **8.4** at 13 px (the same); **8.7** with the 26 px title (9 / 8.5 / 8 / 9) |
| 320 × 568 | 8.0 | **8.0** (the same; the title doesn't fit) |
| Open keel, 1440 | (none) | 9.0 (9 / 9.5 / 8 / 9) |

**Why it is better from 768.**
- **The first window gets a hierarchy.** Today the size jumps from the name to 13 px. Now it reads
  name, then the crew's line in the name's face, then the ship, then its rules.
- **It speaks for the drawing.** The title tells the visitor what the drawing is, and says it from
  the record.
- **The keel finishes the hull.** In ink it is the one timber with weight, which gives the hull a
  base and the paradox its answer.

**What holds it down:**
- **1440's margin is 0.05.** The four-line block over the stern is busy: caption, title, goal,
  signature. The signature line ends 7 px above the lifted sheer.
- **1024 is tight in every direction:**
  - the key ends 3.3 px above the band's rule;
  - rule 1's line is 5.6 px from 115;
  - the title clears the sheer by about 9 px.
- **The dark keel** (light ink) reads near a rim light.

## Where the canvas differs from the proposals (the canvas governs)

1. **The words (mine to set, decision 2).**
   - At rest: **"His AI crew laid plank [130]. The keel is his."**
   - Live: **"His AI crew is drawing plank [131]. The keel is his."**
   - The number is boxed as the hull boxes it: ink at rest, a dashed pencil box live.
   - The face's big grey number goes, because the title carries it. Its words stay at text size
     under the title at 1440 (goal 17 px, signature 13 px), and in the column at 1366 and 1024.
   - The caption keeps "The Theseus is this site" and the since count at 13 px. Its "His AI crew
     rebuilds it…" sentence goes, since the title says it.
   - The crew's command line leaves `/` (sprint 130's gap 6). Who and when stay.
2. **Sizes:**
   - 48 px at 1440, on one line in the band's top-left;
   - 40 px at 1366, on two lines in the column, broken before the close (a break after "The"
     strands it);
   - 40 px at 1024, on one line over the stern, where the clipped flat face was (gap 5 goes);
   - 32 px at 768, in the strip.

   Quill's floor of 28 px is exceeded everywhere from 768.
3. **The keel is a timber below the planking, not a line inside it.**
   - **Depth:** 6 px at 1440, 5 at 1366, 4.5 at 1024 and 768, 3.5 on phones.
   - **Its run:** the hull's bottom, from the stern's turn to the forefoot, wherever the bottom is
     within 0.55 of level over 12 px.
   - **Square ends, and a lit edge** (the film at 45%) under its top.
   - **Why below, not inside:** drawn inside the outline, it covered 124's number.
4. **The keel's lettering varies by window.** Quill's "along it, at 16 px, rule 1 and its record"
   holds only at 1440 and in Off:
   - **1440:** two 16 px lines under the keel toward its fore end, 100 px clear of any led-out
     number. Closer, "115 His rules" reads as a list number. To make the room, the hull rises
     22 px, moved but not shrunk. Off has room without the lift.
   - **1366:** no room under the keel.
     - Rule 1 takes the foot's first line at 16 px, with a leader up from the keel's low point.
     - The count follows at 13 px, shortened to "13 of 22 sent back, 41 times." so it ends before
       the links.
     - The record moves to the second line, and the "Newest" line it replaces goes.
     - The hull rises 5 px, which leaves the bow tip 4.7 px under the band's top rule (production: 9.7).
   - **1024:** the same, without the count. There is no room for it at rest, so it lives in the
     open keel.
   - **768:** rule 1 follows the since line at 13 px.
   - **Phones:** not lettered. The timber is drawn on the cropped hull.
5. **Rule 1's words at rest are Quill's:** "His rules: nothing merges until the tests, his gate and
   Lens pass." The open keel quotes `lib/keel.ts`'s sentence.
6. **The open keel (`/#keel`) is a drawer over the band's sky,** with the keel lying flat as its
   foot (stern square, stem turned up). The hull veils.
   - **Rule 1's record, pressed,** marks its 13 planks as "129 ×9": the number in ink over a film
     chip, the count after it, never boxed (a box is the newest plank). Without the space and the
     "×" first, "114" and "1" read as 1141.
   - **At 1440** the drawer holds all six rules in three columns, 177 px deep, with all 13 marks
     below it.
   - **At 1366 and 1024** six rules would cover about 70% of the band. So a pressed record folds
     the drawer to that rule (93 px), leaving 12 of 13 marks in view, with "All six rules" one
     press back.
   - **The records** (rules 4 to 6 have none):
     - rule 1: GitHub's count;
     - rule 2: "14 sprints waited for him, none since 31 Oct.";
     - rule 3: "His facts changed only in his own pull requests.";
     - rules 5 and 6 are labelled "Guidance only".
7. **Phones keep 13 px, with a "Rules" door left of Open.**
   - At 390 it is a 44 px target, 70 px clear of the strip's words and 16 px from Open.
   - At 320 the first row has no room, so it takes the second row's end at 24 px. That is WCAG's
     minimum, under the crew's 44.

## For Atlas

1. **Decide the phone rule.**
   - **The physical limit:** 14.1 px at 390 and 9.5 px at 320 separate the contact links from the
     window's edge. A 26 px line costs 11 px.
   - **Decision 3's fallback:** it lets phones keep 13 px. Rules 2 and 6 then can't hold on phones
     for this milestone or for "Full voice".
   - **My recommendation:** read bullet 1's phone clause as covering rules 2 and 6 on phones, and
     write the phone bar as "no worse than production, the keel's door added". Then the milestone
     starts on its desktop result, 9.25 at 1440 and better at every window from 768.
   - **If not:** neither milestone can start as written, and the next plan has to find phone room
     first. The notes column and the bio are the only places big enough, and both are facts above
     the band.
2. **Margins to hold in CI if it starts:**
   - 1440's 9.25 against 9.2;
   - 1366 and 1024's 40 px against 39;
   - 1024's 5.6 px clearance, 3.3 px key and about 9 px sheer;
   - the 1366 bow tip's 4.7 px.

## Points for Quill's plan

- **Sprint 1 (the title):**
  - The title is server HTML in reading order after the title block, in the h1's face at 700, so
    it needs no new font file. It replaces the face's `aria-hidden` number.
  - The chunk's live swap writes the same markup.
  - Pin each window's form and line count (1, 2, 1, 1) at the widest digits.
  - The font rider (decision 2) rides here: the title doubles what a fallback paint costs.
- **The keel's timber** is a model mesh (one draw) under the planking in the 3D, and a path in the
  2D sheet.
  - It follows the hull's bottom run.
  - In dark, try it one step darker than the outline's light ink.
  - The 1440 and 1366 lifts (22 and 5 px) move the band's drawing and model together by `top` and
    `bottom`. A transform makes the canvas a stacking context and paints it over the plank numbers.
    I hit this on the first try.
- **The keel's words, as server HTML in each form** (point 4 above). Kept checks to name:
  - the foot's two lines at 1366 and 1024: their box heights are unchanged (48 and 53.5 px), so the
    links don't move;
  - the 1024 key's rows close from 21 to 19 px.
- **The count prints only if it equals Probe's oracle.** The canvas used Quill's for the 22 aboard
  at rest (109 to 130): 13 planks, 41 runs.
- **The open keel and the marks:**
  - the open state hides the title block;
  - the marks use the "N ×k" form;
  - at 1366 and 1024 the drawer folds to the pressed rule.
- **Phones:** whichever way point 1 goes, measure 375 × 548 and 360 × 560 before any line is added
  above the contact links (my sprint 97 lesson).

## What I couldn't verify

- **Not tried:** a real GPU, Safari, Firefox and a real phone.
- **The cold read:** decision 3's sprint 1 revert rule is Probe's or Quill's to read, not mine.
- **Production:** the frames are HEAD's scratch build, with the feed down at rest and a fixture
  live.
- **Live words:** the live face's at-work words are my fixture's. Production's will differ in
  length, so its live form needs the widest-clock check (STATE.md).
- **Not run:** axe on the canvas artboards, the detector, and the slow phone profile.
- **The keel in 3D:** it is an overlay scanned from one render. A model keel will differ by a pixel
  or two along the bottom.
