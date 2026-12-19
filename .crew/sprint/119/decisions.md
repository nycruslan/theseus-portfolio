# Sprint 119 (Hb1): decisions

1. **Ha stays** (Quill's cold read, `cold-read.md`): at 1440 × 900 and 390 × 664, at rest, a
   five-second read names Forge as who drew plank 118 and the checks as what approved it. The words
   match `/log/118`, and the contact links stay inside decision 5 of sprint 118.
2. **Hb splits into Hb1 and Hb2** (Quill, `contract.md`).
   - Hb1 opens every face by its address, without script, at every width.
   - Hb2 is the phone's door and the scripted walk.
   - Ha took seven review rounds for one face.
3. **Iris's direction is the layout** (`direction.md`). From 1024 the note takes the caption's
   column. That departs from the canvas, because under the words it covered plank numbers from 1024
   to 1365.
4. **Where the door sits** (Probe's question 1, Atlas):
   - The door from 1024 is its own link, outside every `aria-hidden` ancestor.
   - In Tab order it sits after the fifth system's note and before the foot's `/log` (contract rule
     5, B2.3, X5). Forge may place it over the closed face's number.
   - The closed face inside `[data-plan]` stays inert, so E22's last clause and S1 stay unedited.
5. **768 to 1023 goes to Hb2** (Probe's question 2). In Hb1 the closed page stays Ha's at every
   pinned window, as the contract says. Iris's strip under the ship from 768 to 1023 would
   re-record S5, W8, F2 and T3/T4, which the contract didn't price.
6. **Hb1 opens and closes as a cut in every mode** (Probe's question 3). Iris's 200 ms fade is
   Hc's, with the unloft.
7. **A modifier press in Off opens `/#N` in a new tab** (Probe's question, option a).
   - Off's press is the 2D `<a href="#N">`, and Off loads no chunk.
   - Sending it to `/log/N` would take script outside the chunk, which B2.10's 0 B forbids.
   - E22's modifier clause narrows to Full, where `sheetUp` still opens `/log/N`, and pins Off to
     `/#N` in a new tab. `checks.md` records it for Lens.
8. **The HTML budget will cut faces.** Probe's contract-shaped mock of all 22 faces adds +5,775 B
   gzip against Hb1's 4,096, so rule 1 applies, newest first. Forge measures it on the build. The
   newest 8 keep their faces at least, and the rest keep `/log/N`.
9. **The open seat without script** (Forge's question, for Probe and Iris; Atlas rules).
   - **The boxed number is read from what's painted.** `:target` can't move an attribute. The open
     plank's number is boxed in CSS, and `[data-boxed]`'s outline drops while a face is open. X1
     reads the numbers in `[data-plan]` with a computed outline, not the attribute.
   - **The open plank's 2D link stays, as the seat.** It takes a fill-opacity of 0 and a 1.5 px ink
     stroke, which is Iris's direction 3: the plank gone, its seat's edge in ink above the veil.
     X1's "its 2D link hidden" becomes "its plank unpainted (fill-opacity 0), its edge in ink".
   - **Budget:** 12 faces (107 to 118) fit at +3,947 B gzip over 31,146, and a 13th passes 4,096.
     So sprints 97 to 106's planks keep `/log/N`.
10. **The chunk's share** (Forge's question).
    - **Pixel builds the skip.** A landing on `/#N` skips the week's 3D moment and leaves
      `theseus:seen` as it was (X3, Iris's direction 3). Pixel works on `pixel/119`, from Forge's
      `forge/119`, in `lib/model/mount.ts`.
    - **The opened plank's strake moves to Hc.** Direction 4 asks the chunk to draw it when a face
      is opened with script. It doesn't fit Hb1's +256 B, and Hc already owns the chunk's open seat.
11. **The door has no underline** (Forge's question on B1.6). It is the face's number, boxed on
    hover, the same kind of mark as the drawing's press links that B1.6 already exempts. Iris's
    direction 1 stands, and Probe exempts `a.face-door` in B1.6 with this reason in `checks.md`.
12. **Fix round 1, after Lens's review of f1379b8 (changes) and Iris's read (changes, 9.1 at 1440).**
    - **Forge:**
      - Iris's must-fixes: the open newest plank's number in ink in dark, and the band's top rule
        unbroken from 1024 to 1365.
      - Lens's two Importants: closing a face restarts the 2D replay (globals.css 4181); below 1024
        in Full a press on an open face's words presses the plank under it (mount.ts 2650).
    - **Probe:** the checks for both Importants and Lens's nit (E23's reason gives 16 faces; it's 12).
    - **CI's cap:** all four shards were cancelled at the 30-minute cap with no test failed. The
      common tests ran about 38% slower than Ha's run, so Probe first checks whether the build slows
      pages before rebalancing the shards.
    - Iris's door note (it takes the pointer during a run) is not taken, since B4.17 reads it.
13. **Fix rounds 1 and 2 integrated** (Forge 76569d2, Probe 4c28b3b).
    - Both of Lens's Importants and both of Iris's must-fixes are fixed. Each finding has a check
      that was red on f1379b8.
    - On the integrated head: `pnpm verify` passes, and X4, E22 and G7 pass locally (3 passed,
      4.2 min).
    - **CI's cap:** Probe timed unaffected tests on main and on this head and found no slowdown, so
      run 50397490682's +38% was the runner. At Ha's speed his estimate puts every shard at 21 to 25
      minutes. If this head's shards hit the cap, the run reruns them once (`.crew/STATE.md`). If
      they hit it again, the shard count and cap are the owner's (`ci.yml`, `playwright.config.ts`),
      and it goes on Owner chores.
14. **Lens on 26325a1: changes, one Important and four nits** (the review's second round; its fixes
    are the sprint's last fix round).
    - **Forge:**
      - the Important: in forced colours the door's number, which `-webkit-text-fill-color` hides,
        probably paints over the closed face from 1024;
      - the "went wrong" clamp from 1024;
      - the keel's lettering at full ink;
      - the two comments.
    - **Probe:**
      - the forced-colours check;
      - X6's HTML read moves off today's records. As pinned, it would turn G7 red on the close-out,
        whose retro changes `/`'s words.
      - shards 1 and 4, cancelled at 30.4 min while 2 and 3 passed in 22.3 and 26.8.
    - If Lens finds another Important after this round, scope is cut (the sprint skill).
15. **Fix round 2 integrated** (Forge 04d9109, Probe 8153bd4).
    - **The door in forced colours:** it reproduced, and is fixed with `forced-color-adjust: none`
      and CanvasText. X5's pixel read was red on 26325a1 and passes on this head.
    - **The keel's lettering:** at full ink. X5 now reads axe's incomplete contrast nodes by hand.
    - **X6's HTML:** a note, not a gate. E23 holds growth on frozen records.
    - **"Went wrong" from 1024:** clamped to 3 lines (Atlas), which keeps the note inside the
      shortest band, 180 px. 5 of 12 sentences end in an ellipsis on the desk, and the whole
      sentence stays in the text. More lines where the band has room is Iris's follow-up.
    - **CI's cap:** Probe's measurements show four shards can't fit 30 minutes on a runner about
      1.35× slower. The fix (five shards or a 40-minute cap) is the owner's, on Owner chores #204.
      `home-plank-pencil.spec.ts` is renamed `lines-clear-pencil.spec.ts` to move 4.6 min into
      shard 2.
16. **Lens ship on b93299f. CI's one red, S4 in pencil at 1366 × 625 in Off, is fixed in the
    build** (Forge e83c052).
    - **The cause is Ha's:** the live flat form's second line ends where its clock's digits put it.
      At "08:08" its last glyph comes within 4 px of the sheer.
    - **The red is clock-dependent:** main fails the same way at the same hours, and so did Probe's
      mutant.
    - **The fix:** the flat form stands 2 px higher at that window (`--flat-top: 6px`), 5.2 px clear
      at every clock tried. The check is unchanged.
    - **Lens's nits:** the comments, the roadmap's Hb1 line and the PR body now say "the newest 12".
17. **Lens ship on 473e64f** (one nit: a press from a scrolled page jumps to the top, for Hb2's
    scripted press). CI's first run cancelled shard 3 at the cap and failed T14 in shard 4 at 4×
    CPU (208 ms against 200). The rerun of those jobs passed every shard. Probe is measuring T14 on
    main against Hb1; his answer is a follow-up, not a hold. The sprint merges on that head's
    checks.
18. **The merge holds for a CSS fix: Hb1 made `/`'s style recalc about 36% dearer** (Probe,
    `checks.md`).
    - **The numbers:** at 4x CPU over 40 resizes, 2,551 ms on main against about 3,550 on
      473e64f. CI's T14 read 208 ms against its 200.
    - **The causes:** two `:has()` families, the seat rules with no anchor and the veil's
      `.plan-view *`. Stripping both returns main's figure.
    - **Why now:** a regression of the INP budget would make T14 flaky for every later sprint, so
      Forge anchors the rules before the merge. The close-out notes are already on the branch.
19. **The recalc fix** (Forge e1acbd5).
    - **The rules:** each seat rule's `:has()` is anchored on `.sheet`. The veil's colour tokens
      are set once on `.plan-view` and inherited, so `.plan-view *` is gone.
    - **Recalc**, medians of 9 runs: main 1,797 ms, before the fix 2,746 (+53%), after it 1,976
      (+10%).
    - **T14:** 4 of 4 pass.
    - **The look:** 92 of 96 first screens are pixel-identical, and the other 4 differ by at most
      5 px of 11/255, then match on rerun.
    - **The remaining +10%** has no single rule behind it. It is a follow-up for Forge.
20. **Lens ship on 21d1880, but CI is red on V1 and W10, both on plank 119** (run 50441048678).
    - **V1:** no hull number is boxed for face 119 after the live answers.
    - **W10:** 119's figures don't fit seat 3.0 with 2.5 px of air at 1366 × 625.
    - **Suspected cause:** the close-out's retro makes 119 merged and undated, as in sprint 118's
      decision 15. Forge traces them.
    - **Probe:** Lens's E22 nit, the step clause skipping silently.
    - **Hb2's follow-up:** Lens's nit on the door, which opens N-1 after the chunk swaps a live face
      to rest.
21. **V1 and W10's reds come from the close-out's records** (Forge). Both reproduce on main with
    only 119's retro added, and neither is from the recalc fix or the undated 119.
    - **W10 is the build's** (since sprint 101): a tier-classed number keeps the led-out chip's 2 px
      padding while seated. 119 is the first number on seat 3.0 to take a tier, so its span is 28 px
      against 24. Forge pads the chip only while it is led out.
    - **V1's X7 narrows** (Atlas approved, Probe edits). The live fixture's run 31 pencils seat 3.0,
      which since the close-out is 119's, so no 119 is lettered and nothing is boxed. The check now
      reads: at most one number boxed; the face's own number exactly when it is lettered; none
      otherwise. This recurs every 22 merges. It goes to Lens in `checks.md`.
22. **W10 fixed** (Forge 1ef51aa): the chip's padding is `calc(var(--led, 0) * 2px)`.
    - Pixel for pixel, every led-out chip, Full, 1024 and phones are unchanged.
    - From 1280 the box around 119 stands 2 px out at the sides instead of 4. That is the 2 px every
      other boxed number keeps, so Atlas takes it; Iris confirms it as a follow-up.
    - **V1 narrowed and E22 hardened** (Probe 73dc671, b3ffe49). V1 counts the pencil's own number
      too, since S2 boxes it while live. Both pass on the head with the close-out's retro.
    - **Hb2's follow-up:** on a preview whose live run is the newest merged sprint, the rest face
      skips the pencil's own span, so nothing is boxed.
23. **Lens ship on ced95e5 (nothing Important). CI's only red is the cap.**
    - Shards 1 and 3 passed. Shards 2 and 4 were cancelled at 30 minutes with no test failed.
    - The one rerun passed shard 2 and cancelled shard 4 again, at 141 of 144 tests, none failed.
    - So the sprint holds on the owner's CI setting (Owner chores #204), not on its code.
    - The PR is marked ready, and this notes-only push reruns CI. If it passes, `merge.mjs` merges.
      If not, the next run's pre-flight continues the PR and reruns it.
24. **The run of 18 to 19 Dec ends with #203 ready and unmerged, held only by CI's 30-minute cap.**
    - **On 2d5e72e** (notes over Lens's ship on ced95e5): shards 2 and 3 passed. 1 and 4 were
      cancelled at 132 of 149 and 142 of 144 tests, with no test failed.
    - **Across this sprint's last five heads,** every test that ran passed, apart from the reds
      fixed in decisions 16, 18 and 21.
    - **The next run's pre-flight continues #203:** it reruns the cancelled jobs, and merges with
      `merge.mjs` once `check` passes.
    - **Owner chores #204** (five shards or a 40-minute cap) ends the wait for good.
