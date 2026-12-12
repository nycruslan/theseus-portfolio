# Iris on sprint 108 (Fc, seen without WebGL): the build at a328f79

**Verdict: changes, 8.6/10** (fresh, against the owner's calibration). With the four changes below,
about 8.9. Three of them are a CSS rule, a prop and a word. The fourth is Pixel's frames, about an
hour.

## First verdict: against production

Production is https://theseus-portfolio.vercel.app, read on 12 Dec. Both sites were read in
Chromium 156.0.8078.4, CI's renderer, at the same windows.

**Better where Fc acts, in light.**
- A visitor with WebGL refused, or with no script, now watches the week rebuild the ship. Production
  shows them a still drawing.
- The Off, reduced-motion and print still now says what changed, with a rim and its legend.

**Worse in three places**, each cheap to fix:
1. **The dark rim is close to invisible on 16 of today's 22 planks.** It reads on the 6 newest
   only, while the legend beside it says "all 22".
2. **The phone's sentence lost its grammar.** Production says "Since 30 Nov his crew has replaced
   all 22." The branch says "Since 30 Nov his crew replaced ▭ all 22." "Since" with a date takes
   the present perfect, and this is the first window a board member reads on a phone.
3. **/read now shows an 18 × 11 swatch with no rim anywhere on the page.** At the head of the résumé
   it reads as an empty checkbox.

Full or Calm with WebGL, which is most visitors, is the same as production apart from the swatch.
At 1440 the swatch sits well beside the key's own week swatches.

## Hard gates: all pass

| Gate | Reading |
|---|---|
| Placeholders | None added |
| axe, serious or critical | 0 in each of seven reads: refused at 1440 × 900 light (+1 s and +3.5 s), refused at 390 × 664 dark (+3.5 s) and light (+1 s), Off at 1440 dark, Off at 320 × 568, and no script at 1440 (overflow only; axe needs script) |
| impeccable's detector | No errors. One warning, `side-tab` at `app/globals.css:8658`, from ed2315a4 on 13 Nov, so not this sprint's |
| Reduced motion | No animation in `[data-plan]`: reduced motion with WebGL refused shows the marked still, and Pixel's reduced-motion-with-no-script frame shows it too |
| 320 px reflow | Horizontal overflow is 0 px at 320 × 568 |
| Phone budget | CLS 0 through the beats at 1440 × 900, 390 × 664 and 320 × 568. The LCP element is text: the h1 at 1440 (188 ms), the lead on phones (176 ms and 152 ms) |

**Main thread during the beats** (Pixel's `perf.mjs` against my server, 4× CPU slowdown, 390 × 664):
- With WebGL refused: no task over 50 ms in the 3 s window. 1.68 s of main-thread work, spread
  over about 700 tasks.
- With no script: one 118 ms task, 34 ms in (first paint's work).
- The moves are composited transforms and opacity, so they don't wait on those tasks.

## Scores (`design/rubric.md`, design ×2 / originality ×2 / craft / functionality)

| Frame | Fc as built | Production (what that visitor sees today) | With the changes |
|---|---|---|---|
| The 2D beats, 1440, light (refused or no script) | 8.75 (8.5 / 9 / 8.5 / 9) | 8.6, the unmarked still | 9.1 (9 / 9.5 / 8.5 / 9) |
| The 2D beats, 1440, dark | 8.9 (9 / 9 / 8.5 / 9) | 8.6 | 9.1 |
| The 2D beats, 390 × 664 | 8.4 (8.5 / 8.5 / 8 / 8.5) | 8.25 | 8.6 |
| The marked still (Off), 1440, light | 8.8 (8.5 / 9 / 8.5 / 9.5) | 8.6 | 8.8 |
| The marked still (Off), 1440, dark | **8.3** (8.5 / 8.5 / 7.5 / 8.5) | 8.6 | 8.8 |
| The phone at rest, 390 × 664 | **8.4** (8.5 / 8.5 / 7.5 / 9) | 8.5 | 8.5 |
| /read, 1440 | **8.25** | 8.4 | 8.4 |
| 1440 × 900 at rest, Full | 8.8 | 8.8 | 8.8 |

The verdict line's score is the mean of the six rows Fc acts on (the first six): 8.6.

**What holds the beats under 9:**
- **The open beat reads as a solid silhouette** (call 2). With all 22 seats replayed, the hull is
  one flat grey shape for 300 ms. In light it reads as a shadow, not as a hull with its planks off.
- **In light, the leaving numbers' chips outshine the leaving planks' outlines.** The eye follows 22
  small boxes astern. It still tells the story (64 to 85 leave, 86 to 107 arrive), so I keep it
  (call 3).
- **A lifted top strake has no top edge.** Its path's top lies above the sheer and is clipped away,
  so it flies as an open bracket for about 200 ms. Not worth a change.

## The calls

Cheapest first: changes A to D, then the calls I keep.

### A. The dark rim and the swatch's outline (calls 4 and 5): one CSS rule, 0 B of HTML. Must.

```css
@media (prefers-color-scheme: dark) {
  .sheet > [data-plan] filter feFlood { flood-color: var(--background); }
  .since-swatch { outline-color: var(--background); }
}
```

**Why.** Dark `--pencil` (#6a7377) sits between the two washes that replayed planks wear:
- on `--wash-1` (#58646a), which 16 of today's 22 planks wear: 1.26:1 (OKLab ΔL 0.054);
- on `--wash-0` (#949d9f): 1.75:1.

So in dark the rim shows on 6 planks while the legend says 22. Dark `--background` (#10191c) gives:

| Wash | Dark, with `--background` | Light's rim today |
|---|---|---|
| wash-0 | 6.44:1 | 3.22:1 |
| wash-1 | 2.93:1 | 2.50:1 |
| wash-2 | 2.08:1 | 2.08:1 |

It takes the light rim's polarity: darker than every plank, so it reads as a scribed groove in both
schemes. The swatch's outline follows it: dark wash-0 goes from 1.75:1 to 6.44:1. Prototyped on the
page at 1440 and 390 (frames listed under "Evidence").

**The light rim stays as built:**
- 1.5 px wide and 2.25 px in at 1440, 1 px and 1 px on the phone;
- it follows the sheer, the keel and the 86 stern wedge cleanly;
- print matches Off.

### B. /read carries no swatch (call 5): a prop. Must.

`app/read/page.tsx:96` renders `<CrewLine since={since} />`. Give `CrewLine` a `legend` prop
(default true), passed on to `SinceSentence`, and pass `legend={false}` from /read.

**Why.** /read's drawing never rims (out of Fc's scope), and the sentence sits about 2,700 px above
it. On the résumé's head, "replaced ▭ all 22." reads as a form checkbox. On `/` the swatch sits
beside the drawing, and in the key's caption beside the week swatches, where it reads as a plank.

**What else moves:**
- Probe flips M5's /read clause (390 × 844) to "no aria-hidden element in the sentence".
- The contract's "every place it shows" becomes "on `/`".

### C. The phone's and /read's words (call 6): a word. Must.

"Since 30 Nov his crew **has** replaced 19 **of 22**." The all-planks form is "Since 30 Nov his
crew has replaced all 22."

**Keep "has", drop "the".** Measured in Chromium 156 (CI's) at 320 × 568, with the swatch, in the
real column (288 px):

| Wording | Width at 320 × 568 |
|---|---|
| As built: "replaced 19 of the 22" | 276 px |
| "has replaced 19 of 22" | 277 px |
| "has replaced 88 of 22", widest digits | 278 px |
| Widest date tried ("30 May"), "88 of 22" | 280 px (as built: 279 px) |
| "has replaced all 22" | 259 to 262 px |

So it costs 1 px against what shipped, keeps one line, and the contact links stay at 549.5 px. The
same holds at 360, 375 and 390 wide, and on /read at 320.

**What doesn't change.** The key's "it has replaced 19 of the 22." stays as it is from 1024.

**What moves with it:**
- Forge: `REPLACED["his crew"]` back to " his crew has replaced ", and the tally drops "the" for
  "his crew" (`sinceTally` takes the who).
- Probe: the phone oracle in `e2e/ship.ts`, and F4's words.

**For Fd:** my sprint 105 returning form, "his crew replaced 6 of 22", becomes "Since your last
visit his crew has replaced 6 of 22."

### D. Frames across the open hull (call 2): Pixel's markup and CSS. Should; it lifts the beats from 8.75 to 9.1.

Keep the inside's colour (#8c9491 light, #080e10 dark, Fb's). Draw the hull's frames across it.

**What to draw.**
- **The frames:** the stations 0 to 10 (the `.ln-construction` path's 11 verticals, same `d`), in
  each drawing's hull clip group right after the bare `<rect>`, before the planks' group. A second
  path with the same `d` gzips to a few bytes; a `<use>` works too.
- **Shown exactly while the inside is:** `visibility: hidden` plus the rect's `laid-open` (and
  `laid-clip`) under `--beats`, from 0 to `--end`.
- **Light:** `fill: none; stroke: var(--muted)`, 2.19:1 on #8c9491.
- **Dark:** `stroke: var(--pencil)`, 4.01:1 on #080e10. `--muted` in dark is 8.49:1 and competes
  with the outline.
- **Width:** 1.5 px on the strip, 1 px on the phone, with `vector-effect: non-scaling-stroke`.

**What it does to each beat.**
- **Out:** each opened seat shows its frames behind it.
- **Open:** the empty hull reads as a hull in frame, its keel and frames standing while every
  plank is off, not a grey shape.
- **Refit:** the frames close up plank by plank.

Prototyped by injecting the path into the paused beats at 450, 1,050 and 1,700 ms, light and dark,
at 1440 and 390.

**What it costs:**
- E23's pin is re-recorded once more, by the measured bytes.
- M1 is unaffected: the frames sit under opaque planks outside the open window and are hidden at
  `--end`.
- The 3D shows no frames. The 2D's inside differs from the 3D's only by its drawn structure, which
  the lines plan has and the 3D card doesn't.

### Call 1, the pencil look (dashed outline, no fill): keep

- **An opaque or hatched film fill would break M1's neighbour reading.** A plank lifted 14 units
  covers about 72% of the 19.5-unit plank above it, which moves that plank's median.
- **The look in its seat barely shows at today's count.** With 22 seats each leaving plank is in
  pencil in its seat for 45 ms (`--o-plank` 300 ms, 0.15 to 0.3 of it), so the hatch would hardly
  register.
- **The outline is the drawn plank,** the pencil's own edge (`PENCIL.dash`, 4 3 in `--muted`).
- **It reads in both schemes:** 2.19:1 on the light inside and 8.49:1 on the dark.
- **With D, it reads against the frames without merging,** since the plank edges run across them.

### Call 3, the leaving numbers on a film chip: keep

It is Fb's grammar (`lib/model/mount.ts`, `.model-number`):
- in ink, then pencil on its chip once the plank turns;
- legible on the inside (`--muted` on the film chip);
- with 22 seats, each number is on screen for at most 300 ms.

The phone letters no leaving number, as the 3D's quiet seats letter none. That is right at 7 to
14 px planks.

### Call 5, the swatch's fill (`--wash-0`) and GrayText in forced colours: keep

**`--wash-0` is the brightest plank in both schemes,** so the swatch reads as a plank beside the
key's week swatches. Dark `--card` would be wash-1, the plank the dark rim failed on.

**GrayText** keeps the pencil line distinct from CanvasText's edge (Forge's
`mode-forced-dark-390.png`).

Change only its dark outline (A) and /read (B).

### Read, not called (contract-sanctioned)

With script, the settled drawing shows until the refusal, then cuts to the rewound planks. On a 4×
CPU slowdown that is about a second of the new ship before it cuts back to the old one. It is Fb's
order: the 3D also settles, then rewinds by a cut. I'd keep it. No script starts rewound from first
paint.

## Evidence

My worktree is `/home/user/theseus-portfolio/.claude/worktrees/iris-108` at a328f79. I ran
`pnpm install --frozen-lockfile` and `pnpm build` (exit 0), then `next start` on 3374, stopped by
PID afterwards. Production was read at https://theseus-portfolio.vercel.app.

Scratchpad: `/tmp/claude-0/-home-user-theseus-portfolio/666280d0-0bc5-52e4-a61b-ff03c41f0333/scratchpad/iris108/`.

**Scripts:**
- `seek.mjs`: every animation in `[data-plan]` paused and seeked on the document timeline, so each
  frame is exact beat time.
- `proto.mjs`: the frames and dark-rim prototypes on the real page.
- `words.mjs` and `words2.mjs`: the sentence's widths in its column.
- `contrast.mjs`, `axe.mjs`, `cls.mjs` and `perf.mjs`.

**Frames:**
- `f/r1440-*`, `f/d1440-*`, `f/r390-*` and `f/d390-*`: the beats, 0 to 2,900 ms.
- `f/off*`: the marked stills.
- `w/*` and `p/*`: whole windows, build against production.
- `pr/fm-l-*`, `pr/fp-d-*`, `pr/fm-l390-*` and `pr/fp-d390-*`: the frames (D).
- `pr/rimbg-d*`: the dark rim (A).
- Sheets for a quick look: `sheet-r1440-a.png`, `sheet-r1440-c.png`, `sheet-d1440.png`,
  `sheet-r390.png`, `z-frames-light.png`, `z-frames-dark.png`, `z-frames-390.png`,
  `z-rim-dark-ab.png`, `z-rim390.png`, `z-390-side.png`, `read-1440-screen.png`, and
  `z-read-side.png` (production's /read beside the build's).

**A method note.** With no script, a seeked read misses the zero-length cuts that ended before I
paused: 4 of 22 `laid-was` had finished. So I read the no-script start from Pixel's real-time
frames (`noscript-1440-0000.png`), which match the refused rewind.

## What I couldn't verify

- **A real GPU, phone, Safari or Firefox.** Feel and frame rate are from Chromium headless.
  Decision 5's Safari note about data-URL filters is unread by me.
- **Forced colours on the drawing**, which is out of scope; I read only Forge's swatch frames.
- **1366 × 625 and 1024 × 768 for the swatch's fit.** I rely on Probe's M5 and M6 there; I did not
  rerun the suite.
- **The bytes of D.** They are an estimate until Pixel measures them.
