# Fc's contract: seen without WebGL (Atlas, sprint 108)

**The outcome.** A visitor whose browser has no WebGL 2 for the model, or runs no script, still
watches the week rebuild the ship: on `/`, the server-drawn 2D hull plays Fb's beats on the planks
laid since the base, in CSS, with no new script. Whoever wouldn't see motion there (Off pressed or
saved, reduced motion, print) gets the still drawing with those planks rimmed in pencil, and the
sentence now carries a small swatch that says what a rim means.

The milestone is "Rebuilt since you looked" (`ROADMAP.md`, Fc). The beats and the rim are Iris's
(`.crew/sprint/105/direction-iris.md`, calls 3 and 4; canvas
https://claude.ai/artifact/BqrwiwAP9vFdbmSVHCYR21). The rule for which seats replay is Fb's, word for
word (`.crew/sprint/107/contract.md`, "The rule"); the server already has it (`lib/ship-key.ts`,
`replayOf`).

**Size: M.** The roadmap called Fc S, but it adds a behaviour with its own checks, so Probe writes
them first.

## Who sees what (the 2D drawing on `/`, `main > [data-plan]`)

| The visitor | Today | After Fc |
|---|---|---|
| No script at all (`@media (scripting: none)`) | still, unmarked | **the beats**, then the settled drawing |
| Script, WebGL 2 refused (the control shows Off with Full and Calm disabled) | still, unmarked | **the beats**, then the settled drawing |
| Off pressed or stored, or Save-Data | still, unmarked | **the marked still** |
| Reduced motion (with no WebGL, or no script) | still, unmarked | **the marked still** |
| Print | unmarked | **the marked still** |
| Full or Calm with WebGL | the 3D's (Fb) | unchanged: the 2D under the model never plays the beats |

Forced colours keep today's drawing (Iris's "unread"; out of scope). The 2D beats play on each load
of `/` where they apply: with no script there is nowhere to keep "once a visit", and Fd's storage
is the 3D chunk's.

## The beats in 2D (Fb's, on the server's paths)

1. **Rewound:** before it starts, each replayed seat shows the plank that held it at the base
   (its wash, or an original's face). Whether the leaving plank carries its number is Pixel's call,
   by the bytes; no number ever stands on a plank that isn't its own.
2. **Starts** once the page knows there's no 3D, without delaying any text or link: on first
   paint with no script, and when the control turns refused (Off, Full and Calm disabled) with
   script. With no script the seats stand rewound from first paint; with script the drawing is the
   settled one until the refusal, and the rewind is a cut, as Fb's is while nothing moves.
3. **Out**, a ripple oldest first: each leaving plank turns pencil, lifts and drifts astern, fades;
   the last is gone by 900 ms after the start.
4. **Open**, about 300 ms: each replayed seat is a hole showing the hull's inside, never a flat fill
   on the plank that reads as a plank.
5. **Refit** in merge order: each new plank comes in in pencil, seats, washes to its week and inks
   its number; the last is inked within 1.6 s of the first's start.
6. **Done:** the drawing is exactly the server's settled drawing, with no rim.

## The marked still (Iris's call 4, the 2D's share)

Each replayed plank takes a pencil rim about 1.5 px wide, about 2 px inside its seams (Iris: the
path stroked in pencil, clipped to itself, under a stroke in its own fill, then the seam). Never
copper. Only the replayed seats are rimmed.

**The legend** (Forge): the sentence (`components/since-sentence.tsx`, every place it shows) carries
an 18 × 11 swatch before the count: 1 px ink edge, a pencil outline 3 px inside, `aria-hidden`. It
shows wherever the sentence does, in every mode: the sentence is the same words whether or not this
visitor sees a rim. It moves no box above the band at 1440 × 900 or 1366 × 625, keeps the sentence
on its lines at 320 × 568 (51 characters, Fa's), and adds no row to the key.

## The checks (Probe's, in `e2e/`; prefix M)

- **M1. It plays with WebGL refused.** In Full at 1440 × 900 and 390 × 664 with WebGL 2 refused
  (`e2e/webgl.ts`'s refusal), on the default server: each replayed seat's pixels change after load
  and then return to the settled drawing; no plank outside the replayed seats changes (E20's
  tolerances); the seats start leaving in merge order; by 2.8 s + 600 ms + slack from load the
  drawing matches its own settled screenshot (the same page with animations finished), at most
  2.8 s + slack after the control turned refused.
- **M2. It plays with no script** (`javaScriptEnabled: false`), the same reading at 1440 × 900.
- **M3. The marked still.** Off stored, reduced motion with WebGL refused, and print
  (`emulateMedia({ media: 'print' })`) at 1440 × 900: nothing in the drawing animates (no running
  `document.timeline` animation in `[data-plan]`), and the drawing differs from an unmarked Off
  only inside the replayed seats, and inside each of them; no copper pixel is added.
- **M4. Full with WebGL is untouched.** No 2D animation runs under the model at any point in
  Full or Calm with WebGL (the G-checks stay green unedited).
- **M5. The legend.** The swatch is in the sentence before the count, `aria-hidden`, 18 × 11, at
  1024, 1440 and on the phone's caption at 390 × 664 and 320 × 568, without wrapping the sentence
  past Fa's lines; the sentence's accessible text is unchanged.
- **M6. It costs nothing.** B2.10's script bytes on `/` unchanged (WebGL refused, and Off); E23's
  HTML budget kept, or re-recorded with its reason in `decisions.md`; CLS 0; no box above the band
  moves at 1440 × 900 or 1366 × 625; the LCP element stays text.

Before the build, Probe lists every kept check that reads the 2D drawing's pixels or fills in Off
or with WebGL refused (`plan.spec.ts`, `wash.ts`, `model-off.spec.ts`, `model-fallback.spec.ts`,
`ship-moment.spec.ts`' Off and refused paths, `read.spec.ts`' B2.10) and names each red the change
makes; a check that reads the drawing in Off now waits for, or masks, the marks, with the reason.

## Budgets

0 B of script on `/` (B2.10's bytes unchanged); the 3D chunk unchanged; `/`'s HTML within E23's
+256 B gzip on the early site, or re-recorded with the reason; CLS 0; the LCP element text; CSS
transforms and opacity only, so the beats composite.

## Out of scope

`theseus:seen` and the returning visitor's words (Fd); forced colours; a skip control; `/read`'s and
the Log's drawings; any change to the 3D's replay.
