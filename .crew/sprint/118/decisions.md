# Sprint 118: decisions (Atlas)

The run of 14 Dec built Ha (forge/118) and its checks (probe/118) but ended before integrating
them. The run of 18 Dec resumed it: merged origin/main, probe/118 and forge/118 into the sprint
branch (bceb33b, clean), then took Iris's read and Probe's read of CI.

1. **Rule 11's comma reaches the returning forms only.** Iris gave the phone "Since you left, his
   AI crew replaced ▭ 16 of 22." (the comma stops "you left his AI crew" misreading). The
   first-visit form keeps contract question 4's words: "Since 30 Nov his AI crew replaced 21 of 22."
2. **The flat form carries every word the interface names** (Laid, by, the line). Forge's build hid
   them in the flat form; the interface's "in each form" stands, since Off, no WebGL and no script
   are where a visitor sees only the flat form.
3. **A resting, down or failing answer returns the rest face** (V2, V5). Forge's build kept the
   live face when told nothing; the face would then sign a plank as "drawing now" while nobody is,
   which is the one thing the milestone may not say falsely.
4. **The face's type snaps to the existing steps.** No new type tokens for Ha.
5. **The phone's contact links move 16 px lower, as `.crew/sprint/116/plan.md` priced,** so K7, G4,
   W11 and the /trials sweep are re-recorded with that reason. W8's and F2's 8 px margin is not
   relaxed: the strip tightens until the links sit inside it at 390 × 664 and 320 × 568. The stop
   rule's "a contact link moves" is read as leaving the window or its margin, since the plan priced
   this move before the contract was written.
6. **Iris's four must-fixes go in before the merge** (strip colours below 1024, the strake's number
   clipped at 1024, the drawing struck through the face's third line, the wrong plank boxed during
   the replay). Her five ride-alongs (lettered strake, 768 to 1023 placement, Hc timing, the dark
   chip, the phone's lost sentence) go to Hb and Hc.
7. **S4 × 3 must fit CI's 30-minute shard cap** without dropping a seat or a window.
8. **The flat form keeps LCD text over its ellipsis** (B3.1, CI only). CI's runner renders LCD
   text and this cloud grayscale; any clip or fill short of the glyph's font box turned the flat
   line grayscale at the canvas's first frame (5,928 px, reproduced exactly by Forge with an LCD
   fontconfig). The flat form now clips nothing, so a line too long for the face would run to the
   frame. Every record and fixture fits at every desk window today; Iris's Hb item 2 (1024's
   two-line flat form up to 1439) removes the risk for good.
9. **B4.16's allowed place for the agent's line moves from `[data-pen]` (gone) to the face's
   `[data-face-line]`;** a role line anywhere else on `/`, the strip included, still fails (Probe's
   mutant shows it).
10. **The strip's number stays a literal 24 px** (Lens's nit, `app/globals.css` `.plank-strip-n`):
    contract check 5 and Iris's frames fix it at 24 px at every phone window, where `--step-xl`
    runs 26 to 28 px from 768 to 1023. The contract's figure is the exception to decision 4; Hb's
    768 to 1023 placement (Iris's item 4) revisits it.
11. **Forced colours and print after a settled load** (Lens's Important): the settled switch moves
    under `@media screen and (forced-colors: none)`, and B3.14 and the print check read the face's
    shown form, so the full form can't stand over the 2D sheet there again.
12. **The run of 18 Dec stops after two fix rounds on Lens's findings, unmerged** (the sprint
    skill's rule). Lens on 0f023c5 found a third Important: from 1024 the live words (who is at
    work, the agent's line, the clock) sit inside `aria-hidden` `[data-plan]` and the strip is
    `display: none`, so screen readers lose what main read to them (sprint 111, WCAG 1.3.1).
    Contract question 1 weighed Tab order and not assistive tech; the contract was short there.
    **The next run starts here**, as one fix round with fresh eyes:
    - Forge: from 1024 hide `[data-plank-strip="live"]` with the visually-hidden clip instead of
      `display: none` (the rest strip stays `display: none`, the foot says the same), and carry the
      role line and clock in the strip as sr-only text (`stripLinesOf`, PlankStrip; pen-live.ts
      already rewrites the strip).
    - Probe: read that text at 1440 on the live fixture in S2 or S6; and Lens's nit on decision 8:
      compare the shown form's glyph rects with the plan's box, with an S2 answer carrying the
      longest goal on record and a 72-character role line at 1366 and 1440. If that reds, the
      flat form takes 1024's two-line form up to 1439 now (Iris's Hb item 2) instead of in Hb.
    - Probe: CI on 0f023c5 cancelled shards 1 and 2 at the 30-minute cap (shards 3 and 4 passed in
      21.5 and 25.6 min); round 6's restored L3 reads (S2's three loads, S5's longer run) pushed them
      over. Bring both under 27 minutes without dropping a read: rebalance which specs sit in
      which shard, or share page loads between S2's and S5's reads.
    If that round's review finds another Important, cut scope: ship the rest face only (the live
    face reverts to Ga's label) and move the live face to Hb.

13. **The run of 18 Dec, 15:09 UTC: decision 12's round, with Lens's a558633 review** (three
    Importants and a nit). Atlas's calls, so Forge and Probe build to one interface:
    - **Live words from 1024 (Important 1).** From 1024 `[data-plank-strip="live"]` is hidden with
      the visually-hidden clip, not `display: none`; the rest strip stays `display: none`. The live
      strip's text (sr-only spans included) carries every word the face's shown form says and
      nothing twice: the names, the clock "HH:MM UTC" and `[data-face-line]`'s text when there is
      one (open: the health line and "His AI crew"). The added words are sr-only spans, so the
      phone strip looks as it did. PlankStrip and pen-live.ts's live strip build the same text.
    - **The strip's number (nit).** An sr-only "Sprint " before `[data-strip-n]` and an sr-only
      ". " after it, both outside `[data-strip-n]`, in PlankStrip, `restHtml` and the live strip.
    - **The flat form fits (Important 2).** Decision 8's fallback, taken now (Iris's Hb item 2): at
      every width from 1024 every glyph of the shown form lies inside `[data-plan]`'s box, with
      S4's live answer (the longest goal on record, three names, a 72-character role line) at
      1024, 1366 and 1440 and the longest rest record. Forge picks the means (1024's two-line flat
      form up to 1439 and beyond, a measured goal with its own ellipsis on a fill that keeps LCD
      text), keeping B3.1 (LCD at hand-off), CLS 0 and the held box.
    - **CI under the cap (Important 3).** Every shard under 27 minutes with no read dropped: Probe
      shares page loads between S2's and S5's reads or splits the long tests so Playwright's
      even split spreads them. `playwright.config.ts` and the workflow are the owner's, untouched.
    If Lens finds another Important on this round's head, decision 12's cut follows.

14. **Round 7 shipped** (bd59216): Lens ship with one nit (the poll can leave two hull numbers
    boxed if the feed drops a run's number mid-run and restores it; `lib/model/pen-live.ts:442`,
    rides with Hb). Iris ship, 8.8 at 1440 × 900 and 8.7 at 1366 × 625, no must-fixes. Her items
    for Hb: end the 2D station lines at the sheer under the flat form's fill (they leave 1 px nubs
    at 1366 × 625); one 18 px pitch for the flat form from 1024; a 120 to 160 ms crossfade at the
    settle (none under reduced motion, B3.1 checked first); the strake's number on its face from
    1366. Quill's cold read at 1440 and 390 ("After Ha") comes before Hb. Iris's memory lines
    wait in `iris-memory.md` for the next sprint to carry.

15. **CI's I1 red on the close-out head (30164cc), fixed in the product** (77df787, Forge). The
    close-out's `retro.json` made 118 a merged sprint with no merge time; the server paints undated
    laid planks last (`replayOf`), but the poll's ink appended the merged plank after them, so in Off
    the later plank's rim covered a shared edge (a 2 px band, 107 to 174 px). The ink now inserts
    before the first undated link, named on `[data-plan]`'s `data-undated`. I1 unchanged. Shards on
    30164cc: 25.2, 21.8, 23.8 and 26.2 min, all under the cap.
