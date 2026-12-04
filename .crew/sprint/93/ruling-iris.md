# Sprint 93 (Ub, the wake in plan): Iris's rulings for the contract

I read production (https://theseus-portfolio.vercel.app, sprint 92's build, live with 93 drawing)
on 4 Dec 2026, in Playwright 1.64's headless shell at DPR 1, with WebGL refused and fonts warm, at
30 windows. The counts come from the 91 `merge.json` records in `.crew/sprint/`. The scripts are
in my scratchpad, not the repository. The rulings answer Atlas's four questions; each sub-point is
meant to become one check.

## 1. Links: the wake carries none

1. **The wake has no link, button or other focusable element.** It's `aria-hidden` like the strip,
   lettering included. No sprint number is lettered or linked in it.
2. **plan.md's clause is void.** That's "the five newest sprints' numbers lettered, linking to
   `/log/<n>` with 24 px targets (B2.9)". B2.9's page-wide rules still hold.
3. **The wake's one way in is the foot's existing "All in the Log"**, directly under it. Ub adds
   no Tab stop anywhere on `/`.

**Why:**
- **A stroke's place is its merge time.** The newest week's seven strokes (86–92) share about
  57 px of arm at 1440 × 900, and about 37 px in the 200 drawing (3.6). Five 24 px targets need
  120 px, so the numbers would leave their strokes on leaders, and the marks would stop being a
  scale.
- **The band already letters the newest sprints.** The profile's planks carry 72 to 93. A second
  set of bare numbers on the same drawing competes with them, and a bare number on this sheet is
  a plank.
- **Every drawing on the site is `aria-hidden` with nothing focusable** (the strip; Y7 on `/log`).
  In Full the model's canvas lies over the band.
- **Five more stops would sit between the key plan and the foot,** lengthening the jump in 2.1.
- **A follow-up, not Ub.** If the crew wants per-sprint links on `/`, they belong on the revision
  table's number chips (`/log/<n>`), which are real text with room for targets. They don't link
  today.

## 2. Tab order

1. **From 1024: no change in Ub.** The order stays: bar, then `main > header` (the name, role,
   lead and the contact links drawn at the foot's right), then the key plan's five systems, then
   the foot's Log link, then the revisions. B2.3, B4.49 and B4.24 hold as sprint 92 rewrote them.
   - **Why it stays:** B1.1 keeps the links in the header with the name and lead, and that's what
     gives phones name, lead, links in DOM order. Removing the jump needs one of two things:
     - moving the links out of the header, which on phones needs a CSS `order` on focusable links,
       and my sprint 65 rule forbids that;
     - setting them under the lead from 1024, which costs the band about 38 px. At 1366 × 625
       that takes the band from 250 to about 212, under W16's 240.
   - **Why it's acceptable:** the order means something: who he is, how to reach him, what he
     built, then the crew's record. So WCAG 2.4.3 holds, and every stop shows a ring. The cost is
     one jump up and one down for a sighted keyboard user. Lens's flag is answered with this
     reason.
2. **Below 768: fix it in Ub.** `<Foot>` (Read as page and the motion control) moves in the DOM.
   It sits between the model and the title block today, and goes between the title block and the
   particulars. Where it's drawn doesn't change: the band's head, at the right.
   - Tab then matches the eye: the contact links, Read as page, Full, Calm, Off, the key plan, then
     the Log link.
   - `lib/model/mount.ts` reads `host.previousElementSibling` (the drawing before the model), which
     this doesn't touch.
   - The rules keyed on `main > [data-model] + .foot` (`app/globals.css`, about 2368 to 2405) are
     rekeyed to the new place.
   - B3.16's and W10's "between `[data-model]` and the title block" becomes "between the title
     block and the particulars", with the same assertions otherwise. Sprint 92's W10 exception
     (`.crew/sprint/92/decisions.md` 1.6) closes.
   - From 768 that slot is hidden, so nothing changes there.
   - **Why now:** Ub moves the phone strip under that row anyway (3.2), and it's the one place on
     `/` where Tab and the eye disagree.

## 3. Placement, spacing and lettering

### 3.1 Geometry, as built
- **The apex.** The stern is a transom, so the apex is its foot: station 0 on the half-breadth's
  centreline (x 709, y 794 at 1440 × 900).
- **The arm's radius.** R = min(room astern − 24, 3 × (apex y − band top − 74)). The 24 is half a
  date under the far crest, and the 74 the caption's room. Width binds at 1440 × 790, 1280 × 720
  and 1024 × 768, so "the band's height sets the length" (my direction) is only half true.

| Window | Band | Room astern | R today | Drawing (3.6) |
|---|---|---|---|---|
| 1920 × 1080 | 387–1006 | 664 | 640 | 520 |
| 1536 × 715 | 337–648 | 773 | 615 | 520 |
| 1440 × 900 | 512–826 | 668 | 624 | 520 |
| 1440 × 790 | 357–720 | 553 | 529 | 520 |
| 1280 × 680 | 326–614 | 571 | 547 | 520 |
| 1280 × 720 | 337–653 | 505 | 481 | 360 |
| 1180 × 740 | 387–670 | 484 | 460 | 360 |
| 1366 × 625 | 311–561 | 750 | 441 | 360 |
| 1056 × 630 | 310–560 | 439 | 415 | 360 |
| 1366 × 595 | 307–531 | 812 | 366 | 360 |
| 1024 × 640 | 313–571 | 388 | 364 | 360 |
| 1280 × 800 | 358–730 | 371 | 347 | 200 |
| 1024 × 768 | 390–699 | 267 | 243 | 200 |
| 1088 × 524, 1544 × 510, 1900 × 509 | 180 tall | 639 or more | 240 | 200 |
| 1100 × 900 | 404–830 | **58** | 240 once capped (3.2) | 200 |
| 1024 × 1000 | 498–931 | **40** | 240 once capped | 200 |
| 768 × 1024, 792 × 575, 820 × 1180 | 260 to 277 tall | 26 to 28 (body plan beside) | about 218 to 240 once right-aligned and capped | 200 |
| 412 × 780 | 332–580 | 5 (strip left) | about 150 once right-aligned | phone 96 |
| 390 × 664, 393 × 659 | 339–485 | 4 | about 128 | phone 96 |
| 360 | | | about 98 | phone 96 |
| 320 × 568 | 451–597 | 4 | about 58 | none |

The rows from 768 × 1024 down are arithmetic from today's strip (its ink and lettering are 218 px
wide at 390), not drawn. Forge's sweep confirms them.

### 3.2 Where it draws
1. **The full version from 768.** It has dates, counts, the angle's arc and the caption.
   - **From 1024, today's strip stays where it is.** Its scale gets one more cap: the stern stands
     at least 264 px right of the text edge (R ≥ 240). That changes only the tall 1024 to 1279
     windows, where the strip fills the band today: 1024 × 1000, 1100 × 900, and the iPad Pro in
     portrait. There the strip stays on the band's foot, and what it gives up is empty band above
     the profile.
   - **From 768 to 1023, the body plan leaves the band,** as it has from 1024 since Ua. The strip
     right-aligns, under the same cap.
   - **The fallback for 768 to 1023:** if the contract can't take it in this sprint, the wake draws
     nothing there and the strip stays as it is. Name that in the contract; it isn't a stop.
2. **The phone version from 360 to 767.**
   - **The strip right-aligns on the text edge,** as my canvas drew it. It stays under the controls
     row by the 6 px it keeps today, inside the band's current height.
   - **The Profile caption leaves below 768** if it can't clear Read as page by 4 px; right-aligned,
     it would sit under it. The half-breadth caption stays (W9).
   - **No dates, counts or angle.** One caption, at the band's left above the arm's far end, two
     lines at most: "A crest a week, / a stroke a merge."
   - **A window that can't hold that caption in two lines, 4 px clear of every mark and of the
     controls, draws nothing.**
3. **Nothing below 360.** At 320, R is about 58, which holds two weeks and seven strokes. The band
   stays as Ua built it.
4. **No sky, band or foot height changes at any window.** So the trials' sweep, its soundings and
   W8's links hold, and the first system stays wholly in view at 390 × 664.

### 3.3 Spacing: the legibility floor
1. **Stroke pitch.** Along the arm, every stroke's centre sits at least 3 px from the next stroke's
   and from each crest. Below 768, where screens are 2× or more, the pitch is 2 px. At 55°, 3 px
   leaves about 1.5 px clear between 1 px strokes.
2. **Where a stroke sits.**
   - At its merge time.
   - Where that breaks the pitch, it moves along the arm by the least that keeps it.
   - In merge order, never across its week's crests.

   At 1440 × 900, 54 of the 90 gaps between consecutive merges are under 3 px, so spreading is the
   norm, not the exception.
3. **Crest pitch.** At least 24 px, and 16 below 768, so a run of empty weeks reads as separate
   dashed arcs.
4. **The fold.** The wake draws the newest weeks that keep 1 and 3 at its size, and older weeks
   fold.
   - The arm runs on 24 px past the oldest drawn crest, in the centreline's pencil dash-dot
     (14 3 2 3).
   - In the full version it's lettered "N earlier, from 13 Oct".
   - When nothing folds, the far end is the first merge, dated "13 Oct".
5. **Why fold.** Time that's linear from 13 Oct squeezes every week as the record grows, so a
   fixed scale turns into a hatch.
   - The busiest week (19–25 Oct, 22 sprints) needs 66 px plus its crests.
   - 1440 × 900 has 84 px a week and draws all 91. 1366 × 625 has 60 and can't.
   - On today's pace, 1440 starts folding in about two weeks.
   - A wake that dies out astern is also what a wake does.

### 3.4 Lettering, with today's counts
1. **The count is 91, not 92.** Sprint 16 closed without merging, and 93 is open. 92 is the newest
   number. Every number comes from the records, never from the sprint number.
2. **Ranges become counts.**
   - Sprints merge out of order: 29 merged before 28, and 33 on 25 Oct, before 31. So the week
     ranges overlap ("10–33", then "31–42") and read as a typo. A range also claims numbers that
     never merged (16).
   - Each week with merges is lettered "N merged" at its crest's arm end ("22 merged").
   - The noun stays, since a bare number here is a plank.
   - The week counts plus "N earlier" equal the foot's count.
3. **A week with no merges.**
   - Its crest is the dashed pencil arc (5 4), and its arm end is lettered "none merged".
   - Its Monday is always dated under the centreline. A date within 70 px of it drops.
   - This replaces my two-line label under the centreline, which doesn't fit: at 1440 × 900 the
     centreline is 32 px above the foot's rule.
4. **Dates.** Each crest's foot carries its Monday ("19 Oct"), counting from the newest. A date
   within 66 px of the last one lettered drops.
5. **The newest week's count isn't lettered.** It would sit by the transom and the angle's arc, and
   the foot already names the newest sprint.
6. **The caption, at the band's top left (full version).**
   - "Wake, in plan" in 600 ink.
   - Then "One crest a week, one stroke per merged sprint at its merge time." in graphite.
   - My third line ("89 sprints since 13 Oct …") goes: it repeated the foot's count line one rule
     below.
7. **Type and colour.**
   - Every letter is in the strip's lettering size, `--step-sm`, with nothing new for B4.24.
   - Ink, pencil and graphite are the strip's.
   - No copper anywhere in the wake (4.1).
   - In forced colours, ink is CanvasText and pencil GrayText. The dashes stay, so the no-merge
     week never depends on colour.

### 3.5 The truth checks
- The strokes drawn plus "N earlier" equal the Log's count.
- Each week's "N merged" equals its records.
- The strokes keep merge order, sit inside their week's crests, and hold 3.3's pitch.
- No crest, date or count is set by hand.
- The model's canvas never covers the wake, in Full, Calm or Off.

### 3.6 Without script
The server can't know R, so the wake ships as a few drawings.
- **How they're made.** Each is computed for a floor R and scaled up uniformly to its box, anchored
  at the apex, so the angle stays true. One is shown, by a container query on the wake's box.
  Lettering is HTML at fixed px over it, as the strip's is.
- **The floors and what they draw today:**
  - **520:** all 8 weeks, all 91 strokes.
  - **360:** 6 weeks from 26 Oct; 60 drawn, 31 earlier.
  - **200:** 4 weeks from 9 Nov; 35 drawn, 56 earlier.
  - **Phone, 96:** 2 weeks from 23 Nov; 7 drawn.
- **More floors are Forge's call.** He may add them; none may break 3.3.

## 4. What the built Ua makes untrue in my direction

1. **The live dot at the apex ("91 drawing now") is cut.** The strip's pencil plank already carries
   the copper pen, and the foot says "drawing now" in copper. A sprint in progress hasn't merged,
   so the wake, which draws merges, has nothing to show for it.
2. **The newest five strokes at 1.5 px are cut.** The caption doesn't explain them, and the planks
   already letter the newest by number.
3. **"Linear from the first merge to now"** holds only until a week can't fit: the fold (3.3).
4. **"The band's height sets the wake's length"** is wrong: R is the lesser of width and height
   (3.1).
5. **The apex is a transom's foot, not a point** (3.1).
6. **Ranges become counts, and the no-merge week's label moves to its arm end** (3.4).
7. **The caption loses its third line** (3.4). The phone caption is "A crest a week, / a stroke a
   merge.", not "89 sprints, a crest a week", which claimed a count the phone drawing no longer
   shows.
8. **The built phone strip is left-aligned, with nothing astern of it.** It moves right (3.2).
9. **The band from 768 to 1023 kept the body plan.** It leaves (3.2).
10. **The inking (plan.md's Uc, my direction's Ud)** inks only the drawing that's showing, when it
    lands.

## Not verified
- The chrome-devtools tools couldn't start Chrome here (it refuses to run as root). So everything
  above comes from the headless shell, which is CI's engine and right for fits, but I judged no
  type from it.
- The phone and 768 to 1023 rows are arithmetic, not prototypes.
- I drew no frames: Atlas asked for none.
