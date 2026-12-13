# Sprint 113: decisions

1. **Gc is next (Atlas).** Fe's baseline is due on or after 13 Dec 20:58 UTC, and this run fired
   at 12 Dec 23:31, so the milestone's next sprint is Gc.
2. **The first step's read sets the rule (Atlas).** Production's `/api/crew` after #194 carried 10
   moments (the site's `MAX_MOMENTS`) and a 60-moment replay; sprint 112 reached 5 moments 2.3
   minutes after kickoff. So `/` takes `/crew`'s tally as it is (`MARKS.max` 10), live and open,
   from 1024, with no new mark rule (`contract.md`, "The first step").
3. **Gc's share of the chunk is 500 B (Atlas).** The milestone has 837 B left of its 4,096, and Gd
   needs the rest for its inking and count.
4. **Gc's checks are four tests, D1 to D4, in `e2e/home-tally.spec.ts` (Probe).** The contract's five
   checks fold into four so the suite's count stays a multiple of 4: D1 is check 1 with check 5's
   draws and frames, D2 is check 2, D3 is check 3 and D4 is check 4. The name sorts into shard 1,
   the shard with room (sprint 112's run: shard 1 at 23.3 min, shards 2 and 3 at 26.7 and 27.8).
   `--list --shard` with the file added moves K1, K2 and K4 (0.9, 0.2 and 0.3 s) from shard 1 to
   2 and two T31s (0.9 s) from 2 to 3, so shards 2 and 3 grow by under 2 s. On main all four are
   red for the right reason (fdb1dce): no shown `[data-mark]` on `/`, `data-marks` absent, and a
   moments-only poll draws 0 frames and changes no canvas pixel. The harness works on main: seat
   3.0 is read, one request per tick, and the dot, chip and label are read at all 22 seats. Times
   here: 36, 17, 46 and 51 s on main, and 60, 24, 54 and 95 s on Pixel's fdcaae1.
5. **Check 5's chunk budget is B4.23's per-sprint pin (Probe, for Lens).** B4.23 pinned Gb's
   share (+2,423 B over 181,790 B). It now pins Gc's: at most +500 B over main's chunk at Gc's
   base, 184,213 B. B4.23's own read on aef657b gave 184,213 B, which is Gb's 181,790 plus
   2,423. The milestone's +4,096 over 180,954 is unchanged. On Pixel's fdcaae1: 184,445 B, so
   +232 B.
6. **B4.21 holds unedited (Probe).** The contract expected the 3D ticks (5.4 px below the seam at
   1440) to reach past B4.21's 5 px band. Pixel's ticks wait for Fb's replay to end, though, and
   B4.21 reads frame 1 and the settled frame before the replay and counts only frames on the
   reload. So it never sees a tick. On fdcaae1 it passed unedited: 0 px outside the band at
   frame 1 on the live and open fixtures at 1440 and 390, 6 draws, triangles at the default's
   plus the tip's 18. No band was rewritten and no reach was measured. I ran no bare mutant: one
   drawing ticks from frame 1 would turn B4.21 red where the build doesn't. If a later change
   draws ticks before the replay ends, B4.21's band is the place to measure.
7. **V5's frame clause follows the tally (Probe, for Lens; 331b03a).** V5 wanted no frame for
   every 30 s swap, including open to resting. That swap now takes the ticks away, which is check
   3, so it draws one frame. V5 now reads `data-marks` before and after each swap and wants 1
   frame where the count changed and 0 where it didn't, with the same expect count. A swap of
   words alone still draws none. On main `data-marks` is absent, so V5 reads as before (at 1440
   it passed, 13.4 s). On fdcaae1 all four V5s passed. The unedited V5 (fdb1dce's) at 1440 on fdcaae1 failed
   only there: "WebGL frames the swap drew open to resting", 1 against 0.
8. **Check 4 reads the number's painted chip (Atlas's ruling).** Ticks are checked against the
   pencil number's painted chip, its span's own box, and not against Ga's grown leader chip
   (`numbersRead`'s range rect plus 2 px). The +2 px is the leader's clearance rule, and against
   it 82 of D4's 84 failures on fdcaae1 were ticks hanging from the seam, where the contract says
   they hang. The 4 px dot rule is kept. With the ruling, D4 on fdcaae1 finds only seat 5.0: slot
   0 is 2.7 px from the dot's centre at 1024 x 768 and 3.4 px at 1366 x 625. Seat 5.0 and the 3D
   chip cover at 3.0 are with Iris, and nothing is excepted.
9. **D1's Full reads allow the canvas's antialiasing (Probe).** In Full the ticks are pixels: the
   canvas alone, shot before and after a polled answer with no moments. A stroke box 4 px off the
   dot's centre antialiases into pixels whose centres stand up to 1 px nearer, so a pixel counts
   as within 4 px when its centre is nearer than 3 px. The 4x MSAA also moved 4 pixels on the
   dot's own forward rim by about 20 to 40 levels when the ticks went, with no tick near them (on
   fdcaae1 at 1440: (553.5, 737.5) to (554.5, 738.5), dot centre (550.3, 736.5)). So "aft of the
   dot" means no tick pixel past its forward rim, its 4 px radius plus 1. The 2D reads stay exact.
   With that, D1 on fdcaae1 finds one thing, at 1440 x 900 in Full: 39 tick pixels under seat
   3.0's painted chip (Pixel's flag, with Iris). Everything else in D1 passed: the 2D on four
   sites at three windows in both schemes, `data-marks` 9 at rest, graphite and never copper
   (mean ΔE 15 to 18 from --muted, 58 to 59 from --accent), at most 8 draws, and 0 frames in the
   2 s after rest.
10. **Iris's read of 7f8e313: changes, 9.0 at 1440 against production's 9.2; the ticks read as
    stage, so Gc isn't cut.** Her three musts, which Atlas accepts:
    - In Full, the pencil number lifts straight up until its painted chip clears all ten of the
      seat's slots by 1 px (about 11 px at 1440 and 1366 and 13 px at 1024 at seat 3.0), from the
      first frame in live and open from 1024, placed against the ten slots, so it never moves with
      the count. The open leader starts from the lifted number.
    - `/` draws the tally only where the seat's f is at least 0.5, in Full and Off. Today that
      leaves out 5.0 alone (f 0.34, a 1.6 to 2.3 px pitch that paints as a smear). This replaces
      Atlas's "named exception": it is the seat's property. `/crew` keeps its 5.0 tally.
    - A neighbour number that would meet any of the ten slots (102 at 5.1, 1440) takes the
      led-out form the solver already gives it at 1366 and 1024.
11. **The lifted chip slides aft by the shortfall (Iris, on Pixel's measure).** After the lift at
    seat 3.0 in Full the chip sat 2.4 px from the leader's ink at 1366 and 0.5 px at 1024, under
    the 4 px bound (1440: 7.7 px). The chip moves aft only by the shortfall from the leader's
    vertical line, then lifts against the slots under its new span, two passes at most, the same
    in live and open so a swap doesn't move it. This replaces "x unchanged" in decision 10.
12. **D1 and D4 follow Iris's musts and the slide (decisions 10 and 11; Probe).**
    - D1 in Full now reads all ten slots, not the served nine. On Gb's clock it polls an answer
      with 12 moments (ten ticks) and then one with none, both naming the served run's sprint,
      since an answer for another sprint takes the tally away. The ten slots are the canvas
      pixels the two shots differ in.
    - Against those pixels: none within 1 px of the pencil number's painted chip (its span's box),
      none under any other number's chip, the words or the leader, and the dot rules of decision 9.
    - The pencil number must keep its box (0.5 px) from 10 moments to none and from live to open
      (a third answer, open, same run). Its chip must stay 4 px or more from the live leader's ink
      and from every other shown number's chip. Its x is free, so the slide reads as any x.
    - D4 in Off: a seat carries the whole tally of 10 where `seatGeometry(seat).f` is 0.5 or more,
      and none where it is less. That is the rule, not an exception: today it leaves out 5.0
      alone, at f 0.34. 5.0's `data-marks` must read 0 in Full too, at 1440.
    - D4 in Off: "under the chip" now covers every shown number's painted chip, not only the
      pencil's (the third must).
    - D4 in Full: D1's Full check-4 read runs at 1440 at 4.0 and 5.1. 3.0's is D1's, at all three
      windows. That adds two Full visits and one rest read to the sweep: D4 took 78 s on 7f8e313.
    - The readings on 7f8e313, built before the lift: D1 finds 45, 44 and 50 tick pixels within
      1 px of 3.0's chip at 1440, 1366 and 1024, and the chip 2.4 px and 0.5 px from the leader at
      1366 and 1024 (decision 11's measure). D4 finds 5.0 drawing 10 ticks (`data-marks` 10) and
      neighbour numbers over ticks in Off at 1366 and 1024: 99 at 0.2, 107 at 1.2, 109 at 2.2 and
      102 at 5.1. In Full at 1440 it finds 102 over 27 tick pixels at 5.1 and 100's chip over 13
      at 4.0.
    - **Needs decision (Atlas):** at 4.0 in Full at 1440, 100's chip already sits 3.1 px from
      105's on 7f8e313, before any lift. Atlas asked for a 4 px number-to-number bound, which
      reads that pair red unless the lift or the solver moves 100 away. The 4 px stays as asked.
      If that nearness is today's and accepted (L2 names 4.0's 105 at 1024 as an exception), say
      so and I'll narrow it to "doesn't meet".
13. **The number bounds follow what Gc moves (Atlas's ruling, on Probe's 4.0 question in 12).** The
    4 px bound holds between the pencil number's chip and every other number's where Gc moved
    either: the pencil's lift or slide, or a neighbour led out under must 3. Between chips Gc
    didn't move, the rule is that they don't touch. 100 and 105 at 4.0 are such a pair, 3.1 px
    apart on 7f8e313 and on main.
    - How D1 and D4 read it in Full: `readFull` ends with a polled resting answer on the same
      run, so n is lettered as a record again. A chip counts as moved when it is off its place
      there by more than 0.5 px.
    - Separately, no two shown numbers' chips may touch: in Full, and in Off at every D4 seat and
      window.
    - On 7f8e313: the 4.0 pair now passes as an unmoved pair, and no chip touches another at any
      seat in Off or Full.
    - The reds that remain are the build's: 3.0's ticks at the unlifted chip and its leader
      distance in D1, 4.0's ticks at its chip, 5.1's 102 over the ticks, and 5.0's tally.
14. **G7's chunk clauses hold Gc's 500 B (Atlas's ruling; for Lens).** As in sprint 112's
    decision 9, `ship-moment.spec.ts` G7 now holds Gc's share by design. Pixel's dc30831 builds a
    chunk of 184,706 B: +493 B over main's 184,213 B, which B4.23's +500 B holds.
    - Over Ga's base (180,954 B), Ga's 1,024 B and Gb's 2,423 B become 1,024 + 2,423 + 500 =
      3,947 B. The chunk measures +3,752 B there.
    - G7's other clause, from Fb (178,427 B plus 6,144 B), also goes red on dc30831: 6,279 B over.
      It takes the same 500 B, to 6,644 B. Atlas's message named only the first clause; this one
      is the same arithmetic.
    - B4.23 still holds the milestone's +4,096 B over 180,954 B (3,752 B used) and Gc's +500 B.
      G7 still guards that there is one chunk, that it is bounded, and that it stays under
      250,000 B.
    - Not run here: G7 on dc30831. The figures are Atlas's read of that build plus this
      arithmetic.
15. **Off's 2D clears neighbour numbers too (Atlas).** Pixel's D4 run on dc30831 found 99, 107,
    109 and 102 over the tick feet in Off at 1366 and 1024 (1440 clean). Iris had scoped must 3 to
    Full, having read Off at 1440. An Off visitor would see the same defect, so the server's 2D
    takes the sheet's existing led-out tier for a neighbour whose chip meets a slot, in live and
    open only; the down HTML and E23 don't move. D4's Off sweep stays as Probe wrote it.
16. **A neighbour that meets the slots leads out, never slides (Iris, on ed08d88).** At 5.1 in Full
    at 1440 the solver slid 102 forward until its chip touched the copper dot, in the leader's
    column, so the leader read as running into 102. In any form a neighbour keeps 4 px from the
    dot's edge and stays out of the leader's column, in Full and Off.
17. **A number with no underside leads out aft (Iris; Pixel built it in a05e385).** At seat 1.0
    the lifted 111 landed 1.0 px from 110 at 1366, and Ga's leader passed 0.6 px from 111 at 1024.
    Any number within 4 px of the pencil chip's final place takes its led-out form; 110 sits on
    0.0, the sheer, which has no underside, so it leads out aft of the stern in the 2D's existing
    "end" form. The pencil number is never led out. No named exception.
18. **Gc's share is 600 B (Atlas).** The seat-1.0 fix took the chunk to 184,800 B gzip -9, +587 B
    over main's 184,213, against the 500 B first set. Atlas set the ceiling at 600 before the build
    so it needn't wait; Gd keeps 237 B of the milestone's 4,096.
19. **Iris: ship, on d155801 (a05e385's product code).** 9.25 at 1440 against production's 9.2,
    9.1 against 9.0 at 1366 × 625, 8.9 against 8.8 at 1024 × 768; the ticks read as the run's
    stage, so Gc stands. Advice, not built: before sprint 133 (the next pencil on 1.0), a led-out
    number and its leader keep 4 px off the drawing's reference lines (110's leader at 1366 sits on
    the DWL); the hatch blends with the ticks at 5.1 in Full. The pen's leader under 106 at 5.1 in
    Off at 1024 is Ga's (every seat's leader is byte-for-byte main's).
20. **Gc's share is 600 B in B4.23 and G7, and B4.21's chip clause follows the lift (Probe, for
    Lens; 1051733).**
    - B4.23's per-sprint pin and both of G7's chunk clauses take decision 18's ceiling, 600 B.
      G7 is now Ga's 1,024 + Gb's 2,423 + Gc's 600 = 4,047 B over 180,954 B, and Fb's 6,144 +
      600 = 6,744 B over 178,427 B. B4.23 still holds the milestone's +4,096 B over 180,954 B.
      On a05e385 (the product d155801 merged): 184,800 B, so +587 B over Gc's base, +3,846 B over
      the milestone's and +6,373 B over Fb's. All pass.
    - B4.21's settled clause, "from 768 the pencil number's chip is centred in the differing box",
      failed at 1440 on live and open. Decision 10 lifts the chip from the first frame wherever a
      tally shows, and at 3.0 its centre is at y 709.8 against the box's top at 715.
    - The clause now keeps the chip's x inside the box at every width. From 1024, where a tally
      shows (seat f at least 0.5, live and open), its centre may rise up to 13 px above the box,
      decision 10's largest lift (1024 at 3.0). From 768 to 1023 it stays centred as before. The
      rest of B4.21 is unchanged.
    - The run on a05e385 with this branch's checks, 2 workers, 7.9 min: D1 116 s, D2 22 s, D3
      60 s, D4 113 s, B4.21 185 s, B4.23 11 s, G7 171 s, and V5 at 1440, 1366 and 1024 pass.
      D4's Full reads at 4.0 and 5.1 put the pencil's chip 21.8 px and 24.2 px from the nearest
      other number.
    - **V5 at 390 x 664 is red on a05e385, twice out of twice:** "WebGL frames the swap drew open
      to resting", 1 against 0, with `data-marks` 0 before and after. Below 1024 no tally shows,
      so this swap changes no tick, yet the build draws a frame. On 7f8e313 the same V5 passed at
      390. This is a change in the build, not a check to loosen: **Needs decision (Atlas, Pixel):**
      skip the redraw where neither the tally nor the drawing changed, or rule that leaving open
      draws a frame below 1024 and name what it redraws.
21. **L2's named exception "4.0 at 1024 x 768": "105" is retired (Atlas's ruling; for Lens).**
    `home-pen.spec.ts` L2's `FULL_CHIPPED` held 105 at 4.0 at 1024 in Full to a film chip 2 px
    off the leader's ink. The 3D set 105 4 px above the copper dot's top, so no leader could show
    ink under its chip. Gc's give-way (decisions 15 to 17, Pixel's a1abeff) now leads 105 out at
    4.0, the leader stands upright, and the case can't occur, so the exception went red. The map
    stays, empty, for a later ruling. L2's other reads at 4.0 (the leader clear of every number by
    4 px or crossing it by the chip rule) now cover 105 with no exception.
22. **Fix round 1: the tally's rules stay off below 1024 (Pixel, on Probe's W12 red).** On the
    close-out, W12 read the copper dot's centre at 768 × 900 as ΔE 11.2 from `--accent`. The chunk
    asked `g.plank-marks` whether it showed with `checkVisibility()`, which Chromium answers true
    for an svg `g` set to `display: none`, so from 768 to 1023 the pencil number lifted and the
    give-way re-placed 100's leader onto the dot. Both reads now use the group's computed display
    (`crew.ts`'s `shown`, as `/crew`'s ticks do). At 960 and 768 every number stands where main's
    does. The chunk is +598 B of the 600.
23. **Lens's nits ride with Gd (Atlas).** Lens shipped 7891344 with four nits. The contract's 500 B
    line is amended here. The other three are code and ride with Gd, which touches the same
    lines: the server's give-way tiers can lead a neighbour out from 768 to 1023 in the 2D, where
    no tick shows (`lib/lines-plan.ts:818`; the PR's "below 1024 is today's" is corrected to say
    so); the aft lead-out isn't limited to planks with no underside (`lib/model/ghost.ts:1403`);
    and the pencil's slots are re-read on every frame (`lib/model/ghost.ts:1154`).
