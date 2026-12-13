# Sprint 114: decisions

1. **Gd is next (Atlas).** Fe's baseline is due on or after 13 Dec 20:58 UTC, and this run fired at
   04:12 UTC on #195's merge, so the milestone after it, "Drawing now", takes its next sprint.
2. **Gd is M, not the roadmap's S (Atlas).** A merge seen while you look is a new behaviour, and the
   milestone's stop rule (an inked seat or a count the next deploy contradicts) is one only a check
   can hold. Probe writes the checks first; Pixel builds; Iris reads the ink.
3. **Gd's chunk share is the milestone's last 239 B (Atlas).** Lens's three nits on Gc ride with it
   (sprint 113, decision 23).
4. **Gd's checks are four tests, I1 to I4, in `e2e/home-merge.spec.ts` (Probe).** The contract's five
   checks fold into four so the suite's count stays a multiple of 4: I1 is check 1 with check 5's
   draws and frames, I2 check 2, I3 check 3, I4 check 4. Check 5's bytes are B4.23's and G7's pins
   (decision 6).
   - **The oracle is the next deploy, a server render, never written words.** A site of the default
     server reads the checkout's records plus a retro for N (`e2e/ship.ts` `recordsWithMerged`: a
     copy of the newest retro merged on the checks alone, no merge.json, as a deploy reads before
     the next sprint's PR brings it), its feed resting with `last.sprint` N and the merge's time.
   - N is 999 on Gb's `pen-live-next` site (the pencil on the next seat, 1.1 at 113 retros). The
     merge is dated an hour after the newest dated merge (`mergedInNewestWeek`), so the key's newest
     row takes it.
   - Full compares the whole canvas (band clip, canvas alone) with the oracle's at rest, at most
     16 px past 8 levels. Both tabs are seeded as "replay played" (`openPen`'s new `played`,
     `e2e/moment.ts` playedThisVisit), so both rest unmarked: two oracle loads are 0 px apart at
     1440. The ink must settle (500 ms of clock with no frame) within 8 s of the answer.
   - N's shown number is painted alone, and in Off the 2D's svgs inside N's plank box grown 6 px,
     each against the oracle's after the same Off press.
   - Text compares `[data-foot-count]`, every key `li[data-week]` and `[data-foot-lead]` with the
     oracle's textContent.
   - No new hook (Pixel agreed, 13 Dec): pixels and text only, never the inked path's DOM order or
     its absent `/log/N` link.
5. **Pixel's rule as I3 reads it (Atlas's acceptance, relayed 13 Dec).** The pencil stays pencil,
   with the canvas unchanged to 8 levels and the count line and key rows as served, in these cases:
   - resting on another sprint (113), down, stale, and open then resting on 113;
   - 999 merged in the next UTC week, the named exception;
   - Off and Calm, which make no request;
   - 390 x 664 in Full;
   - and /read asks nothing.
   From 1024 a live answer with no moments takes Gc's ticks away before the read, so the read holds
   the pencil alone.
6. **Kept checks changed, for Lens (Probe).**
   - `live-layer.spec.ts` B4.23's per-sprint pin moves from Gc's (+600 B over 184,213 B) to Gd's:
     +239 B over 184,811 B, main's chunk at Gd's base. B4.23 and G7 both read 184,811 B on 9487d3a,
     3,857 B over the milestone's base. The milestone's +4,096 B is unchanged.
   - `ship-moment.spec.ts` G7's clause over Ga's base takes Gd's 239 B (1,024 + 2,423 + 600 + 239 =
     4,286 B), as sprints 112 and 113 added theirs. Without it, any Gd past 190 B turns G7 red.
     G7's Fb clause is unchanged: 6,144 + 600 already holds the milestone's end, 185,050 B against
     185,171 B.
   - Both passed on 9487d3a.
7. **Red on the head, 9487d3a (Probe).** I1, I2 and I4 fail for the right reason. I3 passes, by
   design: it guards against inking where nothing merged. The readings:
   - **I1.** The canvas after the merge's answer is 5,217 / 2,946 / 2,357 px off the oracle's at
     1440 / 1366 / 1024: only Gc's ticks went. 999's number is 392 to 396 px off in Full and in Off.
     After Off the 2D keeps `data-pencil`, 9,198 / 5,878 / 4,184 px off within the plank. The
     controls pass: the oracle at rest with 999 seated, one request, settled, 0 frames in 2 s.
   - **I2.** The count line reads "112 … 98 on the checks alone" against the oracle's "113 … 99",
     and the newest row "Since 7 Dec · 12 of 12" against "13 of 13". The lead still reads "In
     progress, 999: … By Forge so far." On the resting site after a live answer the lead still
     reads "Crew resting. Sprint 29 merged …".
   - **I4.** Only the remount fails: Full pressed again after Off rests 5,217 px off the oracle.
     CLS, the boxes, the contact links and the poll's stop pass on the head.
   - Times on one idle worker: I1 1.7 min with the shared scenario, I3 1.7 min.
8. **I2 reads the key's first-visit since-sentence too (Atlas, on Iris's find; Probe).** After the
   ink, the key's `[data-since][data-base]` sentence must read as the next deploy's. Iris saw it stay
   "Since 30 Nov it has replaced 21 of the 22." where the deploy reads "all 22".
   - A guard asserts that the oracle's key has exactly one such sentence, so the read can't pass on
     nothing.
   - The returning visitor's `[data-seen]` sentence is a named exception: it stays one short until
     the reload, and nothing reads it.
   - On Pixel's 4deb943 the extended I2 is red at 1440, 1366 and 1024 on this clause alone. The page
     reads "21 of the 22." where the deploy reads "Since 30 Nov it has replaced all 22." Every other
     clause of I2 passes there, the resting site's included.
9. **When Gd fires (Pixel; Atlas accepted, 13 Dec).** In Full, Gb's poll, an answer resting whose
   `run.sprint` is the drawn pencil's `data-sprint` (N); N newer than every sprint in `[data-plan]`'s
   `data-merged`; `run.mergedAt` before the key's newest row's `data-from` + 7 days; and the ship's
   key displayed (from 1024). A sprint the records already hold (the fixtures' 31, or a preview that
   carries N's retro) doesn't ink: the next deploy letters that seat by its record, and the count
   already holds it. Everything else is Gb's and Gc's rest, as today (`lib/model/pen-live.ts`).
10. **Named exception: a merge in a new UTC week stays pencil until the reload (Atlas).** The washes
   count from the newest merge's Monday and the key folds its rows by week, so the next deploy then
   re-washes every plank and re-folds the key, which the chunk can't match; about one merge in 15.
11. **N counts on the checks alone (Atlas).** The answer says nothing of a retro's `needs-owner`,
    and no sprint has been his own call since 50. If one is, the next deploy moves one from the
    checks to his call.
12. **What the ink writes (Pixel).** Both drawings: the pencil path as the server's seated one
    (`data-wash` 0, `plank-seated`, no hatch, dash, erasing stroke or pen), moved last into the
    drawing's group of planks laid since the base inside an `<a tabindex=-1>` with no href (the
    server's link to `/log/N` 404s until the deploy; the link's `tabindex` is what Off's marked
    still rims, `g[clip-path] > g > [tabindex]`); its number without `plan-pencil`, with
    `data-wash` 0. Then the foot's count (M + 1, the checks X + 1), its rest line (the server's
    `RestSentence` for N and `mergedAt`), and the key's newest row (`data-aboard`, `data-merged` and
    its tally + 1), each written whole (CLS 0). The 3D reads both drawings again (/crew's `sync`,
    now `reread`) and, at rest, washes the plank from pencil to its week with Fb's own beat for one
    plank (`beatAt` from `HOME`: 192 ms, 13 frames over 200 to 300 ms on Probe's clock on 4deb943;
    a third of that pace since 16), its graphite edge and copper tip cut at the start; off rest, one
    frame. Not written: the revision block and the
    phone drawing's quiet lettering; the since sentences came with Iris's read (16).
13. **Under a live or open answer a served rest line drops "Crew resting." (Pixel, for I2).** It keeps
    "Sprint N merged …", a fact that doesn't contradict the label. It is written once: the line is
    found by its "Crew resting." span (`:has(.font-semibold)`), which the cut takes away. The server's live line (names, goal, "drawing now") would
    cost the chunk about 150 B it doesn't have.
14. **Gd's bytes (Pixel).** Gd's code costs about 660 B gzip -9 in the chunk (the writes, the rule,
    the wash, the nits). It is paid for by text the chunk shipped and nobody read: the shaders' nine
    comment lines move out of their GLSL strings into TS comments beside each `.replace` (378 B),
    and the GLSL text is set flush left (52 B). The 3D chunk read 185,042 B by Node's zlib -9 on
    4deb943, +231 B over main's 184,811 (B4.23's pin, +239); 185,045 B after 16.
15. **Lens's three nits on Gc (Pixel).**
    - The 2D give-way: a number its tier leads out only for the tally (`spot` is the whole lift's)
      carries `plan-give`, number and leader, and `@media (width < 64rem)` sets its `--led` to 0, so
      from 768 to 1023 it stands in its plank. Live and open HTML only; the down HTML is unchanged.
      On a synthetic sweep of every pencil seat it marks 98 on 1.3 (pencil 0.2), 84 on 2.2 (1.2) and
      86 on 3.3 (2.2); 5.1's 101 on 6.1 keeps its own 0.83 tier.
    - The 3D's aft lead-out only where the plank has no underside (`undersides` empty); one with an
      underside but no room stays, as ruling 7 has it.
    - The pencil's slots are read once a settle (`slotted`), not on every frame's `pointAt`.
16. **Iris's read of 4deb943: changes, 9.0 against production's 8.5; both built (Atlas's brief).**
    - Must: after the ink, a first visit's since sentences say what the deploy says. The key's
      caption and the crew line's (`[data-base]`) take the same one-more rewrite as the count and
      the key's row (`data-count` and the count + 1), and "all N" where the count reaches the total,
      the deploy's own words (`tally`). A returning visitor's sentence (`[data-seen]`, no
      `data-base`) stays one short until the reload, the named exception: `mount.ts` keeps its
      served form for Off and print, and its count is the visitor's own.
    - Should: the 3D's wash runs at a third of the replay's pace (`performance.now() / 3`, about
      576 ms), since a plank seen inking alone reads too quick at Fb's 192 ms.
    - The bytes came from Gd's own code: the rest line under a live answer finds its line by
      `:has(.font-semibold)` and cuts the server's exact words, the plank moves into its parent's
      laid group, the rest line's classes are quoted as the server writes them, and the bump is
      inlined. The chunk reads 185,045 B, +234 over 184,811.
17. **Fix round 1, Lens's Important: the revision block after the ink (Pixel, Atlas's fallback).**
    The deploy's block leads with N's merged row (its retro's goal and signatures, which the
    answer doesn't carry: the feed's goal for 113 read "The plank drawn by its run (Gc)" where its
    retro's reads "The plank in pencil carries a tick for each step of the run"), so the ink can't
    write that row exactly. It removes the pencil row (`tr[data-pencil]`) and the legend's pencil
    and copper items (`[data-key]`), and the Log link's count reads M + 1 ("All <!-- -->M<!-- -->
    revisions", the same one-more rewrite). **Named exception: N's row appears on reload**; until
    then the table shows the four newest merged rows, and nothing in it contradicts the deploy.
    - The bytes: the rest line keeps the server's words but not its `<time datetime>` element or
      its `data-state` (no check or style reads either), and two selectors are shorter. The chunk
      reads 185,040 B, +229 over 184,811.
    - Lens's pre-existing CSS fix is taken (0 chunk bytes): `.plan-wide:not(:has(.plank-marks))
      .plan-give` stands a give-way number in its plank once the tally has gone, as the deploy draws
      it.
    - Not taken: the focus nit (keeping the foot's "All in the Log" link focused through the count's
      rewrite costs about 60 B; rewriting only `.foot-claim` moves that link by the digits' width,
      a layout shift, since the foot's digits are proportional) and the caption's height (holding
      the paragraph as `swapSince` does costs about 50 B; the deploy sets the shorter caption too,
      and I4 reads CLS 0 at the three pinned windows). Both stand as Lens's nits for a later sprint.
18. **Fix round 1: I2 reads the revision block (Atlas, on Lens's finding in check run 150963026432;
    Probe).** Numbered after Pixel's 17 on pixel/114, Atlas's fallback. After the ink, the block on
    `/` must read as the next deploy's. Two clauses:
    - **The block.** Its "All … revisions in the Log" link, no `tr[data-pencil]`, the legend's
      `li[data-key]` items (no pencil or copper), and every row but N's.
    - **N's row.** A clause of its own, held by Atlas's ruling (17): no row for N until the reload,
      never the pencil's or an in-progress one. `N_ROW_ON_RELOAD` in the spec names the ruling, and
      setting it false reads N's row as the deploy's merged row, in its place.
    - **Guards on the oracle.** One "All … revisions" link, and a row for N.
    - **The run and its record now agree.** N's row on a deploy comes from N's retro, so the fixture
      no longer gives the retro the template's goal while the run had another.
      - `recordsWithMerged(N, { goal })` takes the live run's goal.
      - The merge answer's `last` carries that goal and, as done, the roles the template's record
        signs with: its agents, code-reviewer where it has Lens runs, and the lead (`mergedTemplate`
        in `e2e/ship.ts`).
      - The deploy's row reads "999 · The crew's page, /crew, from the Studio's feed · Pixel ·
        Lens · Probe · Gate".
    - **Red on caffdb4**, at 1440, 1366 and 1024, on these two clauses only.
      - The block reads "All 112 revisions in the Log" where the deploy reads "All 113". It keeps
        one `tr[data-pencil]` and the legend's pencil and copper items.
      - The pencil row "999 · The crew's page … · Forge · — · — · —" still leads the table.
      - Every other clause of I2 passes there. With the new answer, I1, I3 and I4 pass on caffdb4
        (5.5 min for the four).
19. **N's row appears on reload (Atlas's ruling, on Lens's Important on caffdb4).** The deploy's row
    for N takes its goal and signatures from N's retro, which the feed's answer doesn't carry (113's
    feed goal and retro goal differed), so the page can't write it exactly. After the ink the block
    drops the pencil row and its legend items and counts M + 1; N's merged row waits for the reload.
    Nothing shown contradicts the deploy; one row is missing until then. Probe's
    `N_ROW_ON_RELOAD = true` stands. The chunk is 185,040 B, +229 of 239 (0b15e12).
20. **Ga's pen leader shifts at load at seat 6.0; I4 reads CLS through the ink (Atlas's ruling, fix
    round 2; Pixel's root cause, Probe's reads).**
    - **The red.** CI on c7557db failed I4 with CLS 0.00014480 at 1366 × 625 and 0.00019975 at
      1024 × 768.
    - **Pixel's root cause.** The shift is not the ink. About 1.5 to 2 s after load, the pencil
      number's `::after` moves: that is Ga's pen leader. The close-out's retro for 114 puts the
      pencil on seat 6.0, which is where it happens. Main (f1a494c) plus that retro shows the same
      values, and the ink about 30 s later adds nothing.
    - **The ruling.** I4 read CLS from load (B3's recorder), where check 4 asks for "no shift" of
      the ink. I4 now sums the shifts from just before the merge's answer is served to after the
      ink settles, plus 2 s. Every other clause of I4 is kept.
    - **Probe's reads, on c7557db's code (PLAYWRIGHT_PREBUILT).**
      - I4 passes in 149 s. The sums before the answer and after the ink are equal: 0 at
        1440 × 900, 0.00014480 at 1366 × 625, and 0.00019975 at 1024 × 768. So the ink shifts
        nothing.
      - A scratch mutant adds 12 px of padding to the key's caption when 999's plank loses
        `data-pencil`. I4 fails on the CLS clause alone (0.00020, 0.00032 and 0.00046 at the three
        windows); no box above the band moved.
    - **Named follow-up.** Ga's load-time leader shift at seat 6.0: in a sprint that touches Ga's
      label, the leader should be placed before first paint, or not move after it.
