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
