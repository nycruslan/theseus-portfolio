# Sprint 121: decisions

1. **Hc is the milestone's next sprint** (pre-flight on f971967: nothing open, `start` 121; no
   owner goal). Atlas wrote the contract from the plan's "Hc" and sprint 120's follow-ups. It is
   M: one new behaviour in the chunk, no new visual language, since the direction was offered as
   the owner's pick in sprint 116.
2. **The team runs in parallel from the contract** (`.crew/STATE.md`, a resumed sprint starts the
   build at once):
   - Iris: the motion direction (`direction.md`) on `iris/121`.
   - Probe: the contract mutant, `interface.md` and failing checks on `probe/121`.
   - Pixel: the build on `pixel/121`, built to Iris's and Probe's files as they land.
3. **Riders:** the scroll-into-view for a face opened above the window (Pixel's sprint 120
   follow-up) rides here, since it's the same press code. Forge's print nit and the short-window
   strip don't, since they touch Forge's CSS and nobody else is in that code this sprint.
4. **Probe's hooks are approved** (`interface.md`, probe/121 236477a; prefix Q, Q1 to Q8).
   - **Keyboard focus for the proud cue** means focus on a door (`a.face-door`, `href="#N"`), which
     draws plank N proud. E22 stands: nothing in the drawing gains a Tab stop. Focus inside an open
     face draws nothing proud, since that plank is out of its seat.
   - **The fade is the face's own opacity,** so a veil or filter fade reads as a cut.
5. **Iris's direction** (`direction.md`, iris/121 019e7d5 and bbfbc9c) is built as written. Atlas
   ruled on her two asks:
   - **The walk is a cut** at every mode and width, since a slide reads as a carousel. Contract
     check 7 reads as a cut, and no two animations stack.
   - **Below 1024 an open is the 200 ms fade,** as in Calm and reduced motion, since there is no
     column to land in. Off and no chunk stay a cut.
   - **The flatten can't be cut** (without it Hc is a flip card). The cut order is now the strake's
     number, then the proud cue.
6. **Probe's checks land** (Q1 to Q8 in `e2e/laid-open-motion.spec.ts`, four tests; `checks.md`).
   The suite goes from 596 to 600. The contract mutant turned G7 and B4.23 red on the chunk
   budget alone, and both take Hc's planned share (+2,334 B over main's 185,722 B, the H
   milestone's 3 KB less Hb1's and Hb2's 738 B), with no fewer `expect(` calls. Lens reads it as
   growth by the planned share.
   - **Shard 2's cap: Atlas accepts the risk** rather than pinning Q6's reference times up front,
     since a pinned reference would stop checking that the replay is unchanged. If shard 2 passes
     30 minutes on CI with no test failing, Q1's run at 1024 goes first (`checks.md`).
