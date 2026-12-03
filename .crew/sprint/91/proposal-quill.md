# Sprint 91: Quill's proposal for the next milestone

## The change: his platform, first

**In a visitor's words:** "Before I'd read a sentence I'd seen the system he runs: agents for
several thousand employees, drawn like an engineering plate, with a human checkpoint on every
write. His name was on the same sheet. On my phone it was the first thing under the menu."

`/`'s first screen gives half its drawing band to Ruslan's flagship system, drawn as a plate. That
is the first study in `content/work.ts` (today the multi-agent orchestration platform), so the
owner picks it by the order of his own file. The ship keeps the other half. The plate is the
drawing that already exists in Case studies, recut for the corner: the stages in ink, "Several
thousand · Employees using it firm-wide" dimensioned over the platform's stages, "~55%" on its
detail, the checkpoint valve, and the decision under it, word for word: "Human checkpoint on
irreversible writes, never on reads." The other four systems stay as the key plan's index, with
their figures. On phones the plate leads the band, above the hull.

## Why this, and why it's the boldest change that helps most

- **Belief 1, principle 1, and the line in PRODUCT.md that the first screen still misses.** The
  executive wants "scope, scale and judgment at once". Today's first screen shows scope (five
  names) and scale (his figures) but no judgment: none of his key decisions is in the first window
  at 1440 × 900, 1366 × 625 or 390 × 664 (`judgment.cjs`, below). The plate is the only thing the
  crew has drawn that shows all three, and it sits 2,273 px down at 1440.
- **It closes both gaps my sprint 90 demo named, with one move.** (1) "An index, not a drawing":
  each system is an 88 × 26 glyph, so the ship is still the only drawing an executive remembers.
  The row plate is 1014 × 190 at 1440, with no text under 13 px, and it reads as a system at a
  glance. (2) "The phone leads with the ship": at 390 × 664 one system is in view, and at 360 × 640
  and 320 × 568 none is.
- **It's bold because the ship gives way.** The hull has had the whole band since the redesign
  (1406 × 475 at 1440). Now his platform shares the sheet at equal weight. That is the order of
  PRODUCT.md's beliefs, made visible. A returning visitor sees a different first screen, not a
  polished one.
- **It isn't a gamble.** 1366 × 625 already splits the band: the 3D layer at 737 × 249 beside a
  763 px key plan. My demo called that the best balance of the four windows. This milestone makes
  that split the rule and puts a drawing in the corner instead of an index.
- **Principle 4's moment:** the plate inks itself in its stages' order while the hull lofts, and
  the extent "Several thousand" is drawn last. It's keyed to the loft the 3D chunk already runs.
  The text is HTML at full opacity from the first paint. Calm, Off and reduced motion get the
  finished plate, still.
- **Rejected:** bigger key plan glyphs (polish); "Under way" (it puts belief 2 first again, and is
  still the owner's open pick); the live crew or "since you were here" (belief 2, and script on
  `/`); a platform route (not on `/`).

## What it touches on `/`, and the script it costs

- **Touches:** the drawing band's split, the key plan (the flagship's row becomes the plate, and
  the other four stay as rows), the phone band's order, and the plate's CSS. The title block,
  revision block, contact links, bar and sections below are unchanged.
- **Script on `/`: 0 B.** The plate is server-rendered SVG and HTML from `lib/plate.ts` and
  `components/plate.tsx`, which `/` already ships in Case studies. The inking is CSS. If keying it
  to the loft needs a byte on `/` (B2.10 has 10 B left), the motion is cut, not the budget.

## Sequence (letter F, after this sprint's canvas and Fa's contract)

1. **Fa (M), the plate in the corner from 1280 wide.** This covers the 1440 × 900, 1536 × 715,
   1366 × 625 and 1280 × 720 regimes. The hull draws at 1366's share. The plate needs a compact
   grammar of its own, because it only draws across in a box at least 63em (1008 px) wide (at 840
   and 1024 it stands 279 × 547, drawn down). The contact links stay in every pinned window. The
   Gb checks are rewritten with the same assertions.
2. **Fb (M), phones and 1024–1279.** The plate strip leads the phone band. The band may grow by the
   room the links have now: 129 px at 360 × 640, 188 at 390 × 664 and 280 at 390 × 844. The
   320 × 568 window is already 20 px short (GitHub wraps out), and this mustn't make it worse.
3. **Fc (S/M), the inking and the press.** The plate inks in stage order with the loft, and a press
   opens the case study's plate (Gc's move, from a drawing to a drawing). Then Quill's demo, which
   reads the first five seconds at every window.

## Stop rule

The plate enters a window only if Iris's canvas draws it there with every word at 13 px or more and
the contact links still in view. Where it can't, the index stays. If it fails at 1440 × 900, or
Iris scores the split frame worse than production at 1440 (the rubric's first verdict), the
milestone stops before Fa and the next run plans again.

## Risks

- **The ship gets smaller:** its 3D layer goes from 1406 to about 740 px wide at 1440. The loft
  and the shadow fall on the half-breadth plan (`lib/model/shadow.ts`), so the views are
  re-proportioned, never replaced. Pixel confirms that the layout used at 1366 holds at 1440.
- **The facts:** every word is verbatim from `content/work.ts`. No links are drawn between systems,
  and no crew-written word holds a digit. If the flagship's checkpoint decision goes from its
  source, the note is dropped with it.
- **The specs:** the key plan's G checks, plan.spec's VIEWS and C9 grid, and the trials' "four
  facts" words (`lib/trials.ts`, `lib/trials-fits.ts`) are each rewritten with the same assertions.
  B1.1 holds the links in view at every `setViewportSize` window. Count with
  `--list --shard=n/4` before adding a test.
- **Repetition:** the flagship's figures would appear three times on `/`. Fa may drop its plate
  from the Case studies row (Iris's call).

Measured on production (https://theseus-portfolio.vercel.app, 3 Dec 2026), in Playwright 1.64's
headless shell (1248), with cold contexts, from the scratchpad scripts `home.cjs`, `fit.cjs`,
`rows.cjs` and `judgment.cjs`.
