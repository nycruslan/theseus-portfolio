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
