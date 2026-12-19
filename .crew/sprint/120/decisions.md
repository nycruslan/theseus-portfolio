# Sprint 120 (Hb2): decisions

1. **Quill's product calls are taken** (`contract.md`; Atlas):
   - **768 to 1023:** the planks keep their own presses and the strip alone is the door there, at
     least 44 px tall. Planks there are as tall as at 1024, where each opens its own face, so one
     door over the whole ship would open the wrong plank. This departs from Iris's sprint 119
     direction 2 and the roadmap's "one door there too".
   - **The since line moves under the band with the strip** from 768 to 1023, so an open face
     leaves no blank above the contact links (Quill measured 52 px today). Iris places it.
   - **Rule 1:** a merged plank keeps its face while the feed still shows its own sprint in pencil
     (Lens's option b on sprint 119's merge-lag door), so the door and the boxed number agree from
     the server's render on.
   - **The arrows, Escape and focus return live in the 3D chunk.** Off, no WebGL, forced colours
     and scripts off keep Hb1's link-only path, since `/` keeps 0 B of script outside the chunk.
   - **The scroll rider covers the chunk's path only.** A no-script press from a scrolled page
     still jumps to the top: the fix would rewrite the 12 seat rules' `:has()`, which sprint 119
     made cheap (its decisions 18 and 19). It is named in a code comment and the PR.
   - **Focus on close** goes to the door for the current width. With the chunk, "Put it back"
     closes as Escape does.
   - **All three riders ride:** the scroll keep, the merge-lag door and sprint 119's decision 22.
2. **Why the scroll rider matters:** Quill measured 6 of 6 taps on the phone's ship from a scrolled
   page leaving `/` for a case study. The press's `#N` jumps to the top on pointerup and the
   following click lands on what is then under the finger. The phone door can't ship on that.
3. **Cut order if the sprint runs long:** Z2 (768 to 1023) first, then the arrow keys.
4. **Probe's three questions on the checks** (Atlas):
   - **E23 is re-pinned to main's own read,** 35,529 B gzip (CI run 50471651255 on dbd4715), not
     the 35,370 sprint 119 pinned. Main was already +159 B over the pin, which would leave Hb2 97 B
     of its 256.
   - **G7's older chunk clauses** (Fb's and the G milestone's) take Hb2's +768 B share, by the
     Gc/Gd precedent. Hb1's clause becomes Hb1 and Hb2 together (1,024 B over Ha's).
   - **E22 at 390:** a press on the pencil or an original opens the door's plank, since rule 3 makes
     the whole ship the door there. 1440 is unedited.
5. **Iris's direction is the layout** (`direction.md`, frames in `design/`, the canvas's "Hb2"
   section). On her four questions (Atlas):
   - **Focus rings:** on phones the ring goes round the band, and from 768 to 1023 round the strip,
     not round each door's own box. Probe's Z6 reads them there.
   - **The since line sits 5 px under the strip** from 768 to 1023, so the ring clears its
     ascenders. It is still "under the strip", and the key plan holds at 745.1.
   - **The door's name stays rule 2's "Open sprint D"** with the visible cue "Open" (or "Open 119"
     during a run). The visible words appear in order in the name. Lens is told in `checks.md`.
   - **Short and landscape phones:** the door is the band alone, with no cue. Moving the strip and
     since line under the band there too is a follow-up after Hb2 (it re-records F2).
6. **The shard cap** (Probe's estimate, Atlas). Shard 2 estimated about 30.8 minutes with Z1 and
   Z2 in full (main's run read 25.2). Owner chores #204 is still open, so three cuts are taken.
   Each keeps every clause running somewhere:
   - Z1's touch reads run on the default server only. The live fixture keeps place, name, the
     centre tap and the keyboard.
   - The same touch reads run with scripts off and in Full only. Off keeps place and the centre
     tap.
   - Z2's 2 s CLS wait runs in Off only.
   Together they take about 4.7 test-minutes off. If a shard still estimates over 27 minutes, a
   spec file moves between shards by rename, not by cutting more clauses.
7. **Integrated** on `sprint/120-phone-door` from Forge's 7a27325: his build, Pixel's walk
   (d9634f3, 0594e96) and Probe's checks up to 86a97d9. `pnpm verify` passes on the merge. On
   Forge's runs, every Z check and 128 of 128 kept-check tests pass. Forge's note: Z2's Full press
   found 0.0 at one grid point, so it may be fragile on CI.
8. **Iris on 1ec8411: changes, 8.6** (8.7 once her must-fix lands). Better than production at 390
   and 768, and the same at 1440. Her earlier open reads pass: the rings after a real Tab, none
   after a tap, the pencil state, axe, CLS 0.
   - **Her must-fix goes to fix round 1:** from a scrolled page, a door or Enter opens the face
     above the window (768 × 1024 from 520: the number at −61). Pixel scrolls up just enough to put
     the number 72 px down, on click or Enter opens only, never on the pointerup press. Probe adds
     the read, and rule 5 gains the clause.
   - **Pixel also tries her follow-up 1** if it stays small: a tap after a keyboard pass rings the
     face's number.
   - **Her follow-ups 2 and 3** (a plank press's same floor; the strip under the band in short
     windows) go to the roadmap's open items.
9. **Lens on 1ec8411: changes, two Importants and two nits. CI: shard 3 failed on B3.1, and shards 1
   and 2 were cancelled at the cap** (run 50490537894). This is fix round 1, together with Iris's
   must-fix (decision 8).
   - **Pixel** (`lib/model/mount.ts`):
     - **Lens's Important:** `close()` after a landing, a walk or step, then Escape writes a null
       state, so a later Back reloads `/`. Next's state is carried through replaced walks.
     - **Lens's nit:** closing keeps the query string.
     - **Iris's must-fix** (decision 8).
   - **Forge:**
     - **B3.1 at 390 × 844, DPR 2, light:** 471 pixels of the title block change at the hand-off.
       He traces it first: the door's cue, ring or opacity swap changing when the chunk mounts is
       the suspect.
     - **Lens's nit:** a merge-lag page left open into the next run reads "Open" beside N+1. `--d` is
       always the door's number, and the bare "Open" shows only while the strip's number is D.
   - **The door's name (Lens's Important, WCAG 2.5.3; Atlas decides for Quill and Iris).** The door
     is named "Open D" at every width, and rule 2 is amended.
     - **Why:** the visible cue, "Open" at rest and "Open 119" during a run, is then an unbroken run
       of the name.
     - **From 1024,** the visible number is inside it too.
     - **What it costs:** the word "sprint" in the name. The face it opens is announced as
       "Sprint N" when focus moves to it.
     - **What it keeps:** Iris's cue and the 320 layout.
     - **The alternative was rejected:** the run's cue reading "Open sprint 119" costs the goal its
       width at 320.
   - **Probe:**
     - rule 2's new name in the oracle;
     - Z1 reads the cue as a run of the name in both states;
     - Lens's sequence in Z3 (landing, ←, Escape, open, Escape, with no new document);
     - Iris's read (on `probe/120-fix`).
   - **CI's cap:** shards 1 and 2 were cancelled with no test failed. Owner chores #204 still
     stands. The fix round's push reruns them.
10. **Fix round 1 integrated** from Forge's ec8eb68, Pixel's b8c7071 and Probe's 82701a9.
    `pnpm verify` passes on the merge.
    - **Forge's runs** on his head with Probe's checks: B3.1, X1, X4, E22, V1, V5 and G7 pass. X5
      passes once Pixel's fix is merged in (3.6 min).
    - **Pixel's runs:** X5 and E22 pass on his.
    - **B3.1's cause:** the cue's glyphs lost LCD text once the canvas gave the door a layer. Each
      cue form now has its own layer from the first paint.
    - **Lens's Back-reload sequence wasn't red on 1ec8411** in Probe's two runs, so Z3 holds the
      sequence without proving the fix. Pixel's `swap` keeps Next's state through every replaced
      entry anyway.
11. **Lens ship on dd0d55b, with no Important. CI's one red is D1** (`home-tally.spec.ts:659`): at
    1024 × 768 in Full on the home-live site, 1 tick pixel lies within 1 px of the pencil number's
    chip. Shards 1 to 3 were cancelled at the 30-minute cap, and shard 1 had failed only D1.
    Fix round 2 is the sprint's last (the sprint skill).
    - **Pixel takes Lens's pre-existing finding.** From 768 up, a touch press on a plank opens the
      face on pointerup, and the click that follows lands on the face's own links ("Its record"
      leaves `/`). This sprint's scroll keep makes it reachable from every scroll position, and it is
      the tablet visitor's misfire this sprint exists to end. So it rides here, with two of Lens's
      nits in the same function:
      - a step reveals only when it opens from a closed page;
      - the face's entry gets its scroll restoration back.
    - **Probe** adds a touch press to Z2's Full read at 768 × 1024.
    - **Forge** traces D1 against main and this head before anything changes. He also measures the
      style recalc that the contract's Budgets asked to be reported.
    - **E23's figures are restated in the retro,** as Lens's nit asks. Against sprint 119's pin,
      the build is about +278 B, and Hc's contract starts from the real number.
12. **Fix round 2 integrated** from Forge's 1a4a227, Pixel's 5741b95 and c7cba8b, and Probe's
    ec6784e. `pnpm verify` passes on the merge.
    - **Pixel's run:** X4 with Probe's touch press passes on his fix. It was red on dd0d55b, at the
      same aim, (101, 587) under 111's "Put it back". X5 and E22 pass too.
    - **D1 is the base's** (Forge: 1 in 6 on main and on this head, at the same pixel), so nothing
      changed for it.
13. **Lens ship on abfcc60** (one nit: the door's cue prints on landscape paper, a follow-up for
    Forge). CI on that head:
    - shards 1 to 3 pass;
    - shard 4 was cancelled at the cap after 138 of 149 tests, none failed.

    The close-out is notes only. `merge.mjs` merges once `check` passes, and a shard cancelled at
    the cap is rerun once (`.crew/STATE.md`).
14. **The close-out turned X5 red, and the cause is the check's aim** (CI job 155839876955, shard
    2).
    - **What happened:** Z3's mouse press aimed at the door plank's 2D centre, and in Full at 1024
      the 3D picks 2.2 (107) there. With the retro merging 120, the faced planks are 109 to 120, so
      107 has no face.
    - **The fix (Probe 9d1c1d3):** the aim is read off the 3D's own pick, and the test fails hard
      when no point is found. The assertions are unchanged.
    - **The result:** X5 passes on 58cbb4b.
    - **The pattern:** it is sprint 119's decision 21 again, a check that moves with the
      close-out's records.
