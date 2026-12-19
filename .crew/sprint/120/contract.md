# Sprint 120: the phone's door and the keyboard's walk (Hb2)

**Size M. Forge builds the doors and the layout below 1024, Pixel takes the chunk's walk, Probe
writes the checks, Iris gives the direction and reads the build, and Lens reviews.**

## The split, and what this half takes

Hb1 (sprint 119, #203) opened every face by its address, without script. Hb2 is the rest of the
plan's Hb (`.crew/sprint/119/contract.md`, "The split"):
- **the phone's door:** below 768 the ship and the strip are one 44 px target to the shown plank's
  face;
- **768 to 1023:** the strip and the since line stand under the band (Iris's direction 2, deferred
  by decision 5), and the strip is a door there;
- **with the chunk:** the door is the hull's one Tab stop at every width, the arrows walk merge
  order, Escape closes and puts focus back, and steps replace their history entry;
- **three riders on the same code:** a scripted open keeps `scrollY`, and the state where the feed
  pencils a sprint that has already merged gets one door and one boxed number.

**Cut order, if the sprint runs long** (scope, not a revert): 768 to 1023 (Z2) goes first, then the
arrows (Z3's ← and →). The phone's door, Escape and focus return, replaced steps and the riders
are the sprint.

## The outcome

A visitor on a phone taps the ship, or the strip under it, anywhere, and the shown plank's face
opens in their place without the page moving. A keyboard or screen-reader visitor meets the hull
once in Tab order at any width. Enter opens it, ← and → walk the planks in merge order, and Escape
or one Back closes from any step, with focus back on the hull.

**Today** (measured on 6329696, records to 119, `next start`, the suite's headless shell):
- **A phone has no door.** Below 1024 no shown link opens a face: Hb1's door is hidden there, and
  the drawing's links are `tabindex=-1` inside `aria-hidden`. Its planks are 6.5 to 20.9 px tall at
  320 × 568 and 8.2 to 26.3 at 390 × 664 (2D link boxes). Without the address `/#N`, a keyboard
  visitor below 1024 can't open any face.
- **A tap on the phone's ship misfires.** At 390 × 664 in Full (model settled), scrolled 120 or
  200 px, a tap at plank 119's middle or at the band's centre left `/` for a case study
  (`/work/mcp-servers#decisions`, `/work/multi-agent-platform#decisions`): 6 of 6 taps over two
  runs.
  - **The probable cause:** `sheetUp`'s `location.assign('#N')` scrolls to the top on pointerup,
    and the click that follows lands on the notes now under the finger.
  - At scroll 60 the tap opened a face (118, 113) and still jumped to 0. At scrollY 0 taps opened
    118 and 113, planks the visitor can't tell apart at that size.
- **Every open from a scrolled page jumps to the top.** That is Lens's nit, reproduced: with
  scripts off, a press from scrollY 150 ends at 0 at 320, 390, 768 and 1023. In Full at
  1440 × 900, a press from 120 ends at 0.
- **768 to 1023 leaves a hole.** The strip stands above the contact links, 118 px over the ship
  (768 × 1024: strip y 387.3, since line 421.3, links 448.3, band 505.3 to 729.1). Hb1's open face
  covers the band and hides the strip and since line, so 52 px goes blank above the links at
  768 × 1024 (y 387.3 to 439.3) and at 1023 × 768 (302.9 to 354.9).
- **Arrows and Escape do nothing** with a face open (Full, 1440 × 900). A step is a history entry,
  so Back walks back one face at a time.
- **The merge-lag door** (Lens on `components/sheet.tsx:154`, traced, not reproduced). While the
  feed still pencils a sprint N that has merged:
  - the door is `#<N−1>`, and once the chunk rests the face on N, the door boxes N and opens N−1;
  - nothing is boxed after the rest (decision 22).

  This happens on production for minutes after every merge, and on every PR preview.

## Rules both the page and Probe's oracle follow (brief both word for word)

1. **Which planks have a face:** Hb1's rule 1, with one change. A merged plank on the pencil's
   seat keeps its face when the pencil is that plank's own sprint: the feed still pencils a
   sprint that has merged. Every other pencil seat's plank still has none. Faces stay the newest
   12 (`lib/open-faces.ts`), so the count doesn't change.
2. **Which plank a door opens: D.**
   - D is the plank the closed face or strip shows, where it has a face.
   - Otherwise D is the newest plank with a face. During a run on an unmerged sprint, the pencil
     has no face, so D is the newest merged plank.
   - Each door links to `#D`. Its accessible name is "Open D" (decision 9, Lens on 1ec8411, WCAG
     2.5.3: the shown cue, "Open" at rest and "Open D" during a run, is then an unbroken run of the
     name; until then "Open sprint D", as Hb1's door's was).
   - Rule 1 keeps D right through the chunk's swaps between live and rest, so the chunk never
     rewrites a door.
3. **Where the doors are.** One shown door at every width. Each lies outside every face,
   `[data-plan]`, `[data-model]` and every `aria-hidden` ancestor (E22's last clause unedited).
   - **Below 768, where the ship stands over the strip (Fa's order):** the door's box runs from
     the band's top to the strip's foot, the band's full width. That is 320 × 144.5 at 320 × 568
     (y 306.0 to 450.5) and 390 × 166.6 at 390 × 664 (y 419.3 to 585.9). It doesn't cover the
     notes, the since line or any link outside the drawing. The planks under it no longer take
     presses (the roadmap's reason: 7 to 8 px planks).
   - **Below 768, where the ship follows the links** (F2's short and landscape windows): the door
     is the band's box alone.
   - **From 768 to 1023:** the strip, then the since line, stand 6 px under the band, as below 768.
     - The door holds the strip's box and is at least 44 px tall. It meets no plank's painted box
       and no other link.
     - The ship keeps Hb1's per-plank presses. Planks there are 15.8 to 68.6 px tall, against 15.0
       to 48.0 at 1024, where each plank opens its own face.
     - An open face takes the band's, the strip's and the since line's place, and nothing above
       the band hides or moves.
   - **From 1024:** Hb1's door, unchanged.
4. **Tab meets the door where the eye does.** It comes right after the last stop drawn above it
   and right before the first one drawn below. Below 768 that is just before the first contact
   link. From 768 to 1023 it is after the last contact link and before the key plan's first
   link. From 1024 it is Hb1's place (B2.3: 38). There is one hull stop per width, and no link in
   `[data-plan]` takes focus.
5. **With the chunk** (Full or Calm, WebGL 2, no forced colours: where `lib/model/mount.ts` runs).
   Every open (a plank press, a door, a step, an arrow) and every close (Escape, Put it back, Back)
   leaves `scrollY` where it was, but one:
   - **A door's open from a scrolled page** (fix round 1, Iris on 1ec8411): on a click or Enter on
     a door, never a plank's pointerup press, if the opened face's number would stand above 72 px
     in the window, the page scrolls up just enough to put its top at 72, and never down. At
     768 × 1024 from scrollY 520 the strip's door had put the number at −61.
     - **Only an open from a closed page reveals** (fix round 2, Lens's nit on dd0d55b, decision
       11): a step or an arrow from a face already open keeps `scrollY`, as every other open does.
   - **Opening:** focus moves to the opened face, whose accessible name is "Sprint N", without
     scrolling. A landing on `/#N` moves no focus, and stays still as X3 has it.
   - **Walking:** while a face is open and focus is in it, on the door or nowhere, ← opens the
     face before it in merge order and → the one after.
     - At the ends nothing changes. ↑ and ↓ don't walk.
     - Each walk, and each step link however it is followed, replaces the current history entry.
       So one Back closes from any step.
   - **Closing:** Escape anywhere on `/`, or Put it back, closes the open face.
     - If this document opened the face, it goes back one entry. After a landing it replaces the
       entry with `/` closed. Either way, no entry is left that reopens the face.
   - **Focus return:** if focus was in the face when it closed, by any of these or by Back, it
     goes to the door of the current width. The door is what opened it from the keyboard. After a
     pointer press or a landing the door is still where the next Tab should start.
6. **Without the chunk** (scripts off, Off, no WebGL 2, forced colours), Hb1's links stand:
   - the door opens D's face, and the next Tab is the face's first link (the fragment's focus
     start);
   - steps push entries, and Back walks back;
   - ← → and Escape do nothing.
   B2.10 keeps 0 B of script outside the chunk, so this is the plan's split (`.crew/sprint/116/plan.md`,
   "Open, not the canvas's").
7. **Hooks.** Hb1's hooks (`.crew/sprint/119/interface.md`) are unchanged. A door is found by
   rule 3's place and rule 2's href, like Hb1's. Any new hook goes in
   `.crew/sprint/120/interface.md`, proposed by Probe and approved by Atlas before the build.

## The checks (prefix Z, unused in `e2e/`; every one but Z6 red on main)

1. **Z1, the phone's door.**
   - **Where:** W8's phone windows (`e2e/face.ts`, `PHONE_WINDOWS` below 768), on the default
     server and the live fixture, with scripts off and in Off with WebGL refused. The touch reads
     are also run in Full at rest at 390 × 664.
   - **The door:** exactly one shown, by rules 2 and 3. Its box equals the band's top to the
     strip's foot to 0.5 px, at least 44 × 44, and overlaps no note, since line or link outside
     the drawing.
   - **Taps,** at 320 × 568 and 390 × 664 with touch:
     - a tap at each of nine points (the box's corners 4 px in, its edges' middles, its centre)
       opens D's face: the address `/#D`, one new entry, the face shown within 100 ms, no other
       face, and no navigation away;
     - one Back closes it as X2 reads;
     - in Full, the same nine taps from scrollY 120 keep `scrollY` and never leave `/` (today's
       misfire);
     - a tap on the since line, on each shown note and on the first contact link (its navigation
       caught) opens no face.
   - **A drag:** a 60 px vertical touch drag from the door's centre scrolls the page by its
     distance (±2 px), and leaves the address and every face as they were.
   - **With a face open:** each of its links does its own work when tapped, and a tap on its goal
     or "went wrong" opens nothing else (E22's clause, now with scripts off and in Off too).
   - **The short windows** (640 × 460, 752 × 460, 667 × 375, 740 × 360, 568 × 320): the door is
     the band's box, and a tap at its centre opens D's face.
   - **Keyboard, without script,** at 390 × 664 and 320 × 568: the door is one Tab stop, just
     before the first contact link. Enter opens D's face, and the next Tab lands on its first link.
   - **Shown by:** Probe's sweep, and screenshots for Iris at 390 × 664 and 320 × 568, at rest
     (the cue) and with the door focused, light and dark.
2. **Z2, 768 to 1023.**
   - **Where:** 768 × 1024, 792 × 575, 800 × 600, 820 × 1180, 834 × 1112, 900 × 700, 1000 × 700
     and 1023 × 768, on the default server and the live fixture, with scripts off and in Off with
     WebGL refused.
   - **The order:** the contact links, the band, the strip 6 px (±0.5) under the band, then the
     since line under the strip.
     - Every box above the contact links equals main's to 0.5 px.
     - The contact links are wholly in the first window.
     - The strip is wholly in the first window at 768 × 1024, 820 × 1180, 834 × 1112, 900 × 700,
       1000 × 700 and 1023 × 768 (Iris: 800 × 600 puts it 8 px under).
   - **The door** follows rules 2 to 4, and a click or tap at its centre opens D's face.
   - **The ship keeps its presses:** at 768 × 1024, in Off and in Full, a click at the middle of
     the largest stern plank opens that plank's face, or `/log/N` where rule 1 gives it none.
   - **Open:** the face lies inside the band's, the strip's and the since line's place. Nothing
     above the band hides, and every other box equals the closed page's (X4's read).
   - **Stillness:** CLS is 0 over load plus 2 s.
   - **Shown by:** screenshots at 768 × 1024 and 1023 × 768, closed and open, for Iris, and T4's
     re-recorded sweep: the freeboards from 768 to 1023 rise by about the strip's and since
     line's 58 px, measured.
3. **Z3, the keyboard's walk with the chunk.**
   - **Where:** Full at rest, at 1440 × 900, 1024 × 768 and 390 × 664, on the default server.
   - **Open:** Tab to the door, then Enter. The address is `/#D` with one entry pushed, D's face
     shows within 100 ms, focus is on it, and `scrollY` is unchanged.
   - **Walk:** ← three times opens the three faces before D in merge order (the oracle's steps).
     Each time the address follows, `navigation.currentEntry.index` is unchanged, focus is on the
     new face, and `scrollY` is unchanged. Then → once goes forward one.
     - At the newest face → changes nothing, nor does ← at the oldest (address, face, focus).
     - ↑ and ↓ open nothing.
     - A step link followed with Enter replaces the entry too.
   - **Back:** one Back from there gives `/` closed, the entry index before the open, focus on
     the door, and `scrollY` as before.
   - **Escape:** again Enter, ←, then Escape. The face closes in one, at the entry index before
     the open, with focus on the door and its ring whole (2 px or more). Put it back, followed with
     Enter, closes the same way.
   - **A landing:** a cold load of `/#M` with the chunk running, then Escape, gives `/` closed with
     the entry replaced, not added, and focus on the door.
   - **A pointer press:** a press on a plank (1440) or the door (390) also moves focus to the
     face, and Escape returns it to the door.
   - **Screen readers:** after each walk the focused face's number, goal, signatures and "went
     wrong" are in the accessibility tree (X5's read).
   - **Without the chunk** (Off with WebGL refused, scripts off): ←, → and Escape change nothing,
     and X5's Hb1 reads hold.
   - **Shown by:** Probe's annotated key log (address, entry index, focused element and `scrollY`
     after every key), and screenshots of the focused face at 1440 × 900 and 390 × 664 for Iris.
4. **Z4, every scripted open keeps the page where it is** (Lens's nit, the chunk's half).
   - **Where:** Full at rest, from scrollY 120, at 1440 × 900 and at 390 × 664 with touch.
   - **What:** each of these leaves `scrollY` at its value before, to 0.5 px:
     - a press on E22's newest plank (1440), or a tap on the door (390);
     - a step, ←, Escape, Put it back and Back.
   - **Unchanged:** X3's cold landing at scrollY 0. Without the chunk the jump from a scrolled
     page stays, named (out of scope).
   - **Shown by:** E22's annotations.
5. **Z5, the merge-lag state** (Lens's door nit and decision 22).
   - **Where:** a site whose records end at merged sprint N and whose feed answers live on N (E22's
     "merged sprint in pencil on its own seat"), at 1440 × 900 and 390 × 664, in Off with WebGL
     refused (the server's render) and in Full through V1's answers.
   - **As served:** N has a face (rule 1), `/#N` opens it with the record's words (X1's oracle),
     every door goes to `#N`, and the faces are N−11 to N.
   - **After the feed answers resting:** the closed face and strip are N's rest face (V2).
     - Exactly one hull number is boxed, and it reads N.
     - Every door still goes to `#N`, and Enter on it opens N's face.
   - **The ordinary live fixture** keeps Hb1's: its pencil has no face, and the door goes to the
     newest plank with one (X1 unedited).
6. **Z6, the costs** (guards, as Hb1's X6).
   - **Script:** 0 B on `/` outside the chunk (B2.10 unedited).
   - **The chunk:** at most +768 B gzip -9 over the base, by G7's method, and under 250,000.
   - **HTML:** E23 unedited, at most +256 B on the early site.
   - **Paint:**
     - CLS is 0 across open, walk and close at 390 × 664 and 1440 × 900.
     - LCP is still text in `main`.
     - A tap or key is answered within 100 ms (Z1, Z3).
     - T14 is unedited.
   - **Targets and rings:**
     - every door is at least 44 × 44 below 1024, with a whole ring of 2 px or more in the window
       when focused, in light and dark;
     - in forced colours, no door paints over the strip or the ship. X5's forced-colours pixel
       read runs on the phone's door at 390 × 664 and the strip's door at 768 × 1024, since Hb1's
       Important was this pattern.
   - **Axe** is clean with the door focused and with a face open, at 390 × 664 and 768 × 1024,
     light and dark (X5's axe, with Hb1's narrowing).
   - **Type:** every new shown word is at least 13 px and 4.5:1 in both schemes.

## Budgets

- **`/`'s HTML:** Hb2 may add at most 256 B gzip on E23's early-site read, so E23 holds unedited.
  - That leaves 356 B of the milestone's 612 for Hc.
  - The default server's `/`, 35,042 B as served gzip on this build, is noted against the base
    (G7's X6 note), not gated.
- **The chunk:** at most +768 B gzip -9 over the base, of the 3,022 B the milestone's +3 KB has
  left after Hb1's +50.
  - That leaves about 2.25 KB for Hc's unloft.
  - If the walk overruns, the arrows are cut before anything else (the cut order).
- **Script outside the chunk:** 0 B (B2.10).
- **Paint and input:** CLS 0, LCP text, and a visible answer within 100 ms. INP is gated by T14,
  unedited.
  - **Style recalc is reported, not gated:** `checks.md`'s CDP method (40 resizes of
    `/trials/frame` at 4x CPU, medians of 9), against the base. Hb1 left +10% (decision 19), and
    new `:has()` rules stay anchored on `.sheet`.
- **The suite:** no new test, so the count stays 596 (149 × 4).
  - The Z checks live in tests this sprint rewrites:
    - Z1 and Z2 in X4;
    - Z3 in X5;
    - Z4 in E22;
    - Z5 in V1 and X1's oracle;
    - Z6 in G7 and X5.
  - **Estimated cost:** about 3.3 test-minutes. That is +2.2 in shard 2 (X4, X5: about +1.1 min of
    wall time on two workers), +1 in shard 3 (V1) and +0.3 in shard 4 (E22).
  - **The cap:** Owner chores #204 (the 30-minute cap) is still open, so Probe reports every
    shard's estimate (`--list --shard=k/4`, CI's per-test times) in `checks.md` before the label.
    None may pass 27 minutes at Ha's speed. If one does, Z1's tap grid drops to its corners and
    centre before any check moves.
  - T4's sweep is a one-time run (`node .crew/sprint/63/trials-sweep.mjs`, run, not edited), not
    test-minutes.

## Iris's calls (her answers go in `.crew/sprint/120/direction.md`; Forge builds to them)

- **A. The phone's door at rest:**
  - the cue that says the ship opens, which moves nothing and is in the first window at
    320 × 568;
  - what the cue says while the strip shows the pencil, since the door then opens the newest
    merged plank (rule 2);
  - its focus ring round a 320 × 144.5 box.
- **B. 768 to 1023:**
  - the strip's and since line's place under the band, against her direction 2's figures;
  - the strip's door: its 44 px box, which meets no plank, and its cue (A's).
- **C. Focus on an opened face with the chunk:** how it shows at every width (the site's ring
  round the face, or on its number). The ring shows only from the keyboard.
- **D. The short and landscape phone windows:** the door is the band alone (rule 3), unless she
  places it otherwise.

Her Hb1 follow-ups are not in Hb2 unless one touches a door: "went wrong" past three lines from
1024, the station-line nubs, the strake's number from 1366, and the 2 px box.

## Calls this contract makes (for `decisions.md`)

1. **768 to 1023 keeps per-plank presses, and the strip is the door there** (rule 3). Planks there
   are as tall as at 1024, where each opens its own face, so one door would misfire on a 40 px
   plank. This departs from Iris's direction 2 and the roadmap's "one door there too".
2. **The since line moves with the strip from 768 to 1023,** so an open face leaves no blank above
   the links. Hb1 leaves 52 px. Iris places it.
3. **Rule 1 keeps a merged plank's face while the feed pencils its own sprint.** This is Lens's
   option b over hiding the door in `toRest`: one door and one box from the server's render
   onward, and a keyboard visitor never loses the door.
4. **The walk is the chunk's.** Off, no WebGL, forced colours and scripts off keep Hb1's complete
   link path, since B2.10 is 0 B. This follows the plan.
5. **The scroll rider rides for the chunk's path only.** The no-script fix, an id on a fixed
   anchor, rewrites the 12 seat rules' `:has()`, the rules sprint 119 held its merge to make cheap
   (decisions 18 and 19). So the jump from a scrolled page with scripts off stays, named in a
   comment and the PR, as Lens offered.
6. **Focus always returns to the door of the current width,** and Put it back with the chunk closes
   as Escape does.
7. **The riders ride:** the scroll keep, the merge-lag door and decision 22's box. Each touches the
   press, the door or `toRest`, which Hb2 rewrites. Two of them reach every visitor whose page is
   open across a merge, and the scroll jump causes today's phone misfire.

## Kept checks this touches

Every rewrite keeps its assertions' strength and is named in the PR for Lens. Probe's mutant
decides the rest.
- **E22** (`ship-moment.spec.ts`), rewritten.
  - **At 390** a press anywhere on the ship opens D's face, not the pressed plank's. That retires
    the per-plank press below 768; the reason is the roadmap's 7 to 8 px planks and today's
    misfire.
  - **In Full** a step followed by one Back closes to `/`, since steps replace. Off keeps Hb1's
    "Back returns to the face before it".
  - **Hosts Z4.** Its touch drag at 390 now starts on the door and must still scroll.
  - **Unedited:** its last clause (rule 3 keeps every door outside the drawing) and the pencil's
    and original's "goes nowhere".
- **X1:** the oracle's rule 1 gains rule 1's change, and its assertions are unedited.
- **X4:** hosts Z1 and Z2. Its below-1024 "the band and the strip's place" reads the since line
  too, from 768 to 1023.
- **X5:** hosts Z3, and its title grows to "without script, and with the chunk". Its Hb1 reads
  are unedited.
- **V1** (`pen-live.spec.ts`): hosts Z5. X7's branches stay.
- **G7:** the chunk clause, "since Hb2 at most 768 B over the base". E23 is unedited.
- **F7** (`phone-ship.spec.ts`), at 390 and 320: the tree gains the door between the strip and the
  contact links, and the Tab stops besides the notes gain one. 1440's 35 are unchanged.
  `MAIN_CHILDREN` follows Forge's DOM, with the reason.
- **U14** (in W10): at 768 × 1024 the door comes between the contact links and the key plan's.
  The phones' walk from the first contact link is unedited.
- **W9's E2 clause:** "6 px under the shown notes from 768" becomes 6 px under the band's box at
  every width below 1024.
- **T4** (`trials.spec.ts`): the sweep is retaken by running `.crew/sprint/63/trials-sweep.mjs`,
  since the freeboards from 768 to 1023 change. `/trials`' fit words are unchanged: fit 3 reads
  "Under 768 px wide".
- **Expected unedited, which the mutant confirms:**
  - S5, if the strip keeps its DOM place and the door is its own element. If the door sits inside
    the strip, "no link or Tab stop in it" narrows to that one link.
  - F4 at 768 × 1024: the since line stays under the strip.
  - W8 and the trials' PINS: the contact links only rise.
  - F1, F2 and F3 (phones' layout unchanged);
  - T3 (no window from 768 to 1023);
  - B2.3, B1.1, H9, H10, B2.9, B2.10, X2's Off half, X3 and S6;
  - B3.13: its drag at 390 × 844 now starts over the door and must still scroll and settle.

**Probe's contract mutant comes before the build** (STATE.md, Contracts). It is a scratch build of
the base with:
- a transparent link to `#D` laid over the band and the strip below 768, and over the strip from
  768 to 1023;
- the strip and since line placed under the band from 768 to 1023 by grid areas;
- the faces given `tabindex="-1"`;
- `facedOf` keeping the pencil's own merged sprint;
- in `mount.ts`, a bare keydown listener (← → by `location.replace`, Escape by `history.back()`),
  with step clicks replaced.

He runs the unedited specs that load `/` and appends every red below. The list above is where I
expect them, not a fence.

## Stop rule

- **Hb's own rule:** it reverts if a fact can't be got back with one Back (Z3's one Back from any
  step), or a face's fact differs from `/log/N`'s (X1).
- **The ship as a door is cut if a tap scrolls or misfires.**
  - **Scrolls:** in Full and Calm, from any scroll. Without the chunk, from scrollY 0, where F1
    keeps the ship.
  - **Misfires:** any of Z1's nine points opens anything but D's face, or a drag opens a face or
    fails to scroll by its distance.
  - **Then** the door shrinks to the strip and the since line (51 px at 320 × 568), and the ship
    keeps Hb1's per-plank presses below 768. The phone keeps a door either way.

## Out of scope

- **Hc:** the unloft and put-back motion, the 3D open seat, the opened strake, the proud cue,
  Calm's fade, Off's cut and the settle crossfade. Hb2 opens, walks and closes as a cut.
- **The no-script jump from a scrolled page** (call 5).
- **Faces for 97 to 106** (the HTML budget), and Home, End, ↑ and ↓ as walks.
- **Tap-to-walk on phones:** cut by sprint 116's decision 9.
- **Arrows and Escape without the chunk.**
- **Iris's Hb1 follow-ups** (above), and the last 10% of the recalc cost (Forge's follow-up).
- **The owner's:** CI's shard count and cap (Owner chores #204).
- **Hd:** the demo.

## Reds named before the build

(Probe appends them here.)

**Probe's contract mutant.** A scratch build of the base's product code (a01e152, main at dbd4715)
with the contract's bare change:
- a transparent link to `#D`, named "Open sprint D", as the title block's last sky child, placed by
  the phone subgrid from the band's top to the strip's foot (the ship over the strip), and one as
  `main`'s child after the header, on the band in F2's short windows and on the strip (44 px) from
  768 to 1023 (as forge/120 placed them since);
- from 768 to 1023 the title block as a row subgrid, the strip and the since line under the band;
- the faces given `tabindex="-1"`, `facedOf` keeping the pencil's own merged sprint, D by rule 2;
- in `mount.ts` a bare keydown listener (← → by `location.replace`, Escape by `history.back()`),
  and step clicks replaced.

I ran the unedited specs that load `/` (e9cc04f's `e2e/`) in two batches, 3 workers on a machine
shared with two builders: 138 tests in 19 files (the contract's kept specs and their neighbours),
then 191 in 36 more. I didn't run `/log`, `/crew` and `/trials`' chart specs, which load no `/`.
Each red is listed with its edit; *edited* means on `probe/120`.

**Named by the contract:**
1. **E22** (`ship-moment.spec.ts`): at 390 every press opened D's face, not the pressed plank's (or
   `/log/N`); in Full one Back after a step closed to `/`. *Rewritten* as the contract says, with
   Z4. The pencil's and the original's "goes nowhere" holds at 1440 only (decision 4).
2. **F7** (`phone-ship.spec.ts`): 34 stops besides the notes at 390 and 320 (33 on the base), and
   `MAIN_CHILDREN` gains an `a` between the header and the foot row. *Edited*; the tree gains the
   door before the contact links. On forge/120 at b4de1f6 F7 passes as edited.
3. **W9's E2 clause** (`phone-window.spec.ts`): the strip 6 px under the notes at 768 × 1024.
   *Edited* to the band's box at every width below 1024.
4. **U14** (in W10): one more stop, "Open sprint 119", between the contact links and the key plan at
   768 × 1024. *Edited*. Passes on forge/120.
5. **T4** (`trials.spec.ts`): the sweep differs at 792 × 575 (281.8 measured, 223.8 swept) and
   768 × 1024 (602.4 against 544.4), the freeboards rising by the strip's and the since line's 58
   px. *Not edited:* the sweep is retaken on the build (`pnpm build && node
   .crew/sprint/63/trials-sweep.mjs`).
6. **G7** (E23): the mutant's early site is 35,694 B, +324 over the old pin and +165 over main's
   35,529. *Re-pinned* to main's read (decision 4), so the bare mutant is within Hb2's 256.

**Not named by the contract:**
7. **B4.23** (`live-layer.spec.ts`): the chunk +4,237 over the G milestone's 180,954 (budget 4,096)
   and +380 over Gd's 184,811 (239). Both had 7 B left on dbd4715. *Edited:* each takes Hb2's 768,
   as G7's clauses do (decision 4).
8. **F2** (`phone-ship.spec.ts`): "the caption ends above the first contact link" took the door, the
   first link after the caption in the title block, at every phone window. *Edited:* it skips links
   to a plank's number.
9. **C9** (`plan.spec.ts`): "interactive elements" at the drawing's nine points at 390 found the
   door over the ship, rule 3's design. *Edited:* the door is allowed as the drawing's press links
   are; nothing in the drawing may be hit.
10. **K7** (`sheet-foot.spec.ts`): the contact links at 768 × 1024 and 792 × 575 stood at main's own
    places, not 58 px under them. *Edited:* from 768 to 1023 they are at main's places (2 px).
11. **W11** (`phone-window.spec.ts`): the sky's height at 792 × 575 (553.9, was 324.9) and 768 ×
    1024 (677.1, was 453.3). The title block spans the band's rows as a subgrid there, as below
    768, so `main > header`'s box takes the band in. *Re-recorded from the build* (FA_HEIGHTS, the
    reason in the spec), not from the mutant.
12. **"Tab visits every link"** (`keyboard.spec.ts:255`): 12 `<article tabindex="-1">`. *No edit:*
    the mutant's own, from the contract's "faces given tabindex=-1". forge/120 sets it from the
    chunk only before it focuses a face (interface.md, "The chunk's seam").
13. **W9's first window at 792 × 575** (on forge/120, b4de1f6, not the mutant): the strip ends at
    587.9 in a 575 px window, under the band by Iris's direction B. *Edited:* there it is read in
    the window's width only; Z2 holds the strip in the first window at the six windows the contract
    names.

14. **J5** (`home-notes.spec.ts`): the first Tab stops in main at 390 × 664, 360 × 640 and
    320 × 568 hold `#119` (the door) before `#case-studies`. *Edited:* below 768 the door, to the
    newest plank with a face, is the stop between the notes and the contact links (rule 4).
15. **"The Studio is linked from the first screen"** (`one-site.spec.ts:71`): "one line of links"
    at 1440 read two tops, the hidden phone door's (0) among the title block's links. *Edited:* it
    skips links to a plank's number.
16. **G4** (`plates.spec.ts:1469`): the boxes read gained "header link " (the phone door) at
    1440 × 900 and 390 × 844. *Edited* as 15.
17. **M2** (`plan-replay.spec.ts:841`, the 2D replay with no script at 1440 × 900): a run of the
    replayed seats leaves early (5.0 at 400 ms, 3.1 at 280, while 5.2 and 1.3 leave at 1,700) and
    some don't show their leaving plank's face at the beats' start. Red twice on the mutant
    and once on forge/120 at 8189a4d, under this machine's load; green on main's build alone here,
    and 3 of 3 on Forge's 0919355 (his runs). Which seats leave early changed between runs (2.1 at
    1,900 ms in one, 200 in the next), so I read it as load, not Hb2: nothing in Hb2 keys a beat on
    `main`'s children (Forge). *No edit;* re-read on the sprint's head in CI.

**Red under this machine's load, green when rerun alone on the mutant** (no edit): B1.1
(`sheet.spec.ts:192`, a 30 s timeout), G5 (300 s timeout), G6 (`data-marked` null after the loft
gave up), T2 (`trials.spec.ts`, 180 s timeout), T41b × 3 (`bar-landing.spec.ts`, 150 s timeouts),
I4 (`home-merge.spec.ts`), B3.7 (`model-landing.spec.ts`, the clock), B3.3 (`model-loft.spec.ts`)
M1 (`plan-replay.spec.ts`, 3,004 ms against 3,000), T5 (`trials.spec.ts`, a 180 s timeout) and N4
(`since-visit.spec.ts`, a 300 s timeout).

**Re-recorded or re-read after the build:** T4's sweep (5 above), W11's two skies (11, read on
8189a4d; re-read on the sprint's head), and E23's early-site read, which forge/120 at 8189a4d puts
at 35,645 B, +116 over main's 35,529 (within Hb2's 256).

**What I didn't run:** `/log`, `/crew` and `/trials`' chart specs, which load no `/` (55 of the 65 spec
files a grep finds loading `/` ran; the ten left are `crew-*`, `log-*` and `trials-drag`, which load
it only on the way to their own page). G7 timed out at
420 s on this machine on main's build and on forge/120 alike, so its chunk read wasn't taken here
(Pixel reports G7 green on pixel/120).
