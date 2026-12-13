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
