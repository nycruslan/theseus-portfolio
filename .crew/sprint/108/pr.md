## Sprint 108: seen without WebGL (Fc)

**Goal:** the week's rebuild plays on the 2D drawing where there's no 3D, and stays marked where
there's no motion. Milestone "Rebuilt since you looked", sprint Fc. Chosen by the crew from the
roadmap.

**Size:** M. Contract: `.crew/sprint/108/contract.md`. Decisions: `.crew/sprint/108/decisions.md`.
Probe's readings and the kept checks rewritten: `.crew/sprint/108/probe.md`. Iris's read:
`.crew/sprint/108/iris.md`.

### What a visitor sees
- **No script, or WebGL 2 refused, in Full:** `/`'s server-drawn hull plays Fb's beats in CSS, at
  0 B of new script:
  - the replayed planks lift out in pencil in a ripple, oldest first;
  - the hull stands open with its frames showing;
  - the new planks seat in merge order, each inking its number.

  Done is the server's drawing.
- **Off, reduced motion (with no 3D) and print:** the still drawing, each replayed plank rimmed in
  pencil (an `feMorphology` band). In dark the rim is in the film colour, so it shows on every wash.
- **The sentence** carries an 18 × 11 swatch that says what a rim means, on `/` only. The phone's
  words read "Since 30 Nov his crew has replaced 19 of 22." so the line fits at 320 with the swatch.
  The key keeps "it has replaced 19 of the 22."
- **Full or Calm with WebGL:** unchanged. The 2D never plays under the model.

### The contract's checks (`e2e/plan-replay.spec.ts`)
M1 (WebGL refused), M2 (no script), M3 (the marked still in Off, reduced motion and print), M4 (Full
and Calm untouched), M5 (the legend), M6 (costs). M1, M2, M3 and M5 were red on the base for the
right reasons, and M4 and M6 are guards. All six pass on Pixel's final build. CI runs the whole
suite on this head.

### Kept checks rewritten (reasons in `probe.md`, "Kept checks rewritten for Fc"; no `expect(` removed, no skip added)
- **B1.4/E10, B1.8, B3.15, B3.5's narrowing, B3.19's Off read, W10:** they read the 2D drawing
  with WebGL refused or with no script. They now wait for the beats to finish (`beatsDone`), since
  the drawing moves by design for 2.8 s after load. B3.19's "Off matches refused" now compares Off
  with refused plus reduced motion, since both are the marked still.
- **E22:** maps the 2D seats on a page where the refusal is held (unrimmed), since Off now rims.
  The presses still happen in Off.
- **E1:** its own render of `LinesPlan` passes the replay, as `components/sheet.tsx` does.
- **G7/E23:** the early site's base is re-recorded at 28,728 B gzip (decision 5): the rim's two
  in-page filters (329 B, since Safari is unreliable on data-URL filters) and the beats' markup.
  The station lines (Iris's D) add 45 B on top, within the +256 B.
- **B3.5's "Off paths download nothing":** its print read waits for Fb's 3D replay to end. That
  miss is Fb's, and it showed on a loaded runner.
- **F4 and the phone oracle:** the phone's words, by decisions 4 and 6.

### Costs
- **Script on `/`:** 2,039 B over a 404's, unchanged.
- **The 3D chunk:** untouched.
- **The early site's `/`:** 28,773 B gzip, +646 B.
- **Today's `/`:** 29,894 B gzip, +835 B.
- **CLS:** 0.
- **The LCP element:** text.
- **Running the beats:** at a 4× CPU slowdown, no main-thread task over 50 ms.

### Decisions
1. The beats play for no script and for refused WebGL, and play on each load: with no script there
   is nowhere to remember a visit.
2. The legend rides with Fc.
3. E23's pin is re-recorded, with the reason above.
4. Iris's read (8.6, `changes`) was taken whole:
   - the dark rim and the swatch's outline in the film colour;
   - no swatch on `/read`;
   - "has replaced 19 of 22" on the phone;
   - the frames across the open hull.

No Owner's pick: nothing here is the owner's to decide.

### Not verified
- Safari, Firefox and real devices: everything was read in headless Chromium.
- A real print preview: it was read with `emulateMedia`.
- Forced colours: out of scope and unchanged.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvdhbZdAn78QgQHdQsy
