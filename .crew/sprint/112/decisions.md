# Sprint 112 decisions (Atlas)

1. **The work is Gb.** Fe, the "Rebuilt since you looked" demo, can't run before 13 Dec 20:58 UTC,
   so the run takes "Drawing now"'s next sprint. No owner goal was given.
2. **Only Full asks.** The milestone says Off, reduced motion and no WebGL show the server's words
   and nothing polls; reduced motion chooses Calm, so Calm doesn't ask either. One rule, one mode.
3. **A down render asks once at load.** Iris's answer 8 polls at load only when the served words are
   over 60 s old; a down render has no words, and the prerender after a quiet spell reads down while
   a run may be live, so it counts as old. At rest that is one edge-cached request a visit, then
   silence.
4. **No live region.** A changing line announced every 30 s would talk over a screen-reader user;
   the label stays plain text, as Ga ruled.
5. **Gb's share of the chunk is 1,536 B gzip,** leaving about 1.6 KB of the milestone's 4 KB for Gc
   and Gd.
6. **A polled answer's clock is its arrival** (Pixel's question). `/api/crew` carries no `asOf`
   (B4.25 pins its keys) and the route is out of scope, so line 2 after a swap shows the browser's
   clock when the answer came, and the served render's `asOf` rides on the label as `data-pen-as`
   (epoch seconds). Stale is the newest clock more than 10 minutes before the browser's: in
   practice 10 minutes of failed polls. Behind the edge cache's 30 s, arrival and `asOf` differ by
   under a minute.
7. **A swap changes only the page layer** (Pixel's question). The rest and down renders draw no
   pencil plank, dot or number, and drawing one costs a WebGL frame and bytes Gb doesn't have. So
   rest or down to live shows the label from 1024 where the server would stand it, without a
   leader, and live to open keeps the 3D's copper tip until the next render. Iris reads the
   leaderless label on the build; the full drawing at a state change is a follow-up if she asks.
8. **Gb's share of the chunk is 2,048 B gzip, not 1,536** (Pixel's measure: +2,002 B). The words,
   a reader of the answer, the swap and the schedule are each function, not slack, and sharing
   `crewOfAnswer` would split `crew-run` into a second file on `/` (B2.10). The milestone's 4 KB
   stands at 2,906 B spent, leaving about 1.19 KB for Gc and Gd.
9. **G7's chunk clause holds Ga's and Gb's shares** (Probe's finding): `ship-moment.spec.ts` G7 held
   the chunk to Ga's +1,024 B over 180,954 B, which any Gb turns red. It becomes +3,072 B, Ga's and
   Gb's together, with B4.23 holding the milestone's +4,096 B. The behaviour G7 guards (one chunk,
   bounded) stays; only its share grows, by design.
10. **The contract mutant turned none of 66 kept checks red** (`mutant.md`): the load request on the
    down server reads in no stillness check, so the contract needs no amendment for it.
11. **Iris's read: changes, 9.1 against production's 9.1 at 1440** (9.2 after two fixes). Taken as
    fix round 1, both in the chunk's swap:
    - leaving live (to open, resting, down or stale) also removes `[data-drawing]` (the foot's and
      the revision block's) and the key's `li[data-pencil]`: copper means live now only, and the
      contract's "today's resting words" from 1024 was not met while they stayed;
    - the open swap writes the dot offset the rider writes, on the number as on the key, so the
      graphite leader stands upright without waiting for a frame the still model never draws.
    Gb's share rises to 2,176 B for this (G7's to 3,200 B): the milestone keeps about 1 KB.
12. **Left for later, from Iris's read:** the leaderless label after rest or down is kept for Gb;
    the pencil arriving in its seat at a state change, and the foot's "Crew resting." under a live
    label, are Gd's. Open's slid leaders slant about 8° at 1366 and 35° at 1024 (Ga's chooser,
    already open in `ROADMAP.md`). The write-on of line 1 is an idea for Gc or later.
13. **Open's leader may slide, as Ga's does** (Pixel's question in fix round 1). Once the swap writes
    the rider's dot on the number and the key, the slant Iris saw at 1440 on the next seat is Ga's
    chooser sliding 12 px to keep 5 px off "103", which Ga's rule asks for. V1 reads that the
    leader starts on the dot and is upright or slid in whole 12 px steps clear of every number,
    not upright alone.
14. **Fix round 2, Lens's changes on e85e347:** the PR names the new spec's deployed-URL skip;
    B4.23 keeps its live-versus-default script comparison and adds the budget beside it (the
    contract's "Kept checks" line was wrong to drop it); the run-end swap keeps keyboard focus on
    the pencil row's goal link. Lens's nit on a label-less live render (one failed ask read as
    stale) is taken too, since it breaks the contract's "a failed request counts as no change".
    Gb's share ended at 2,214 B (decision 15).
15. **Gb's share ends at 2,214 B** (fix round 2, Pixel's measure: 181,790 → 184,004 B). The run-end
    swap cuts the revision row's "drawing now" in place, keeping the goal link's focus; a pencil
    render with no label starts its clock at the mount; and Lens's Off nit was cheap, so the turn to
    open also zeroes the number's slide and the 2D leader meets the unslid label. The milestone
    stands at +3,050 B of 4,096, leaving 1,046 B for Gc and Gd.
16. **Fix round 3: seating this sprint met two numbers** (CI on d183223, B3.16 at 1366 × 625:
    "108 meets 112"). Main with only this sprint's retro added fails the same way, so it is the
    seat, not Gb: 112's place clears the lines by 0.02 px, the solver leads it under the stern
    where 100 and 108 already hang, and its one-at-a-time passes end with 112 over 108. Pixel's fix
    re-chooses numbers that still meet, with their neighbours, in a bounded search (at most 4,000
    tries), only where numbers meet, so every layout that solves today is unchanged. It costs
    about 225 B of the chunk, carried on this sprint's share in B4.23 and G7 with the reason; Gc
    and Gd keep what's left of the milestone's 4 KB. Lens's gaps nit rides along (about 10 B).
17. **Decision 6, refined:** a polled answer is dated by when the browser asked, not when it
    arrived (fix round 3). V1's oracle reads the asking clock, and on a fake clock the arrival
    drifted past the minute; on a real network the two differ by about 100 ms. The chunk ends at
    184,213 B, +2,423 over Gb's base with the solver fix and Lens's gaps nit (decision 16); the
    milestone stands at +3,259 B of 4,096, leaving 837 B for Gc and Gd.
