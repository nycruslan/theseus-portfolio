# The platform, drawn (Quill, sprint 86)

## The outcome

A hiring executive who lands on `/` sees the AI platform Ruslan leads as a drawing beside the ship.
His five systems are drawn in the lines plan's ink from his own case studies, with his figures on
them, and each system opens into its full plate on its own page. The first five seconds carry the
systems themselves: orchestration used by several thousand employees, a gateway ~8 product teams
route through, retrieval up ~35%, MCP servers that ship in 1-2 days instead of a sprint. Today
those figures are a 13 px table.

Atlas chose this over Iris's "Under way" (`decisions.md` 1). "Under way" stays the owner's other
option on the canvas, and Iris's name-first move stays with it (`decisions.md` 2).

## Why this serves `PRODUCT.md`

- **Belief 1 first.** PRODUCT.md puts belief 1 first, and it is the only belief with no spectacle.
  The hull carries the crew (belief 2), and the craft carries taste (belief 3). His scale is in
  the particulars' rows, read last on a first screen that leads with a boat.
- **Principle 1.** "The facts come first, and the spectacle carries them." The milestone puts the
  spectacle on his facts.
- **Principle 4.** The one new signature moment is Gc's: a system on the key plan opens into its
  plate. Everything around it stays familiar: the case studies keep their pages, order and words.
- **The brand.** A shipwright's sheet set has more than a lines plan, and plates and a key plan are
  the same office's drawings. The platform is never drawn as the ship or inside it, because
  principle 2 keeps every plank for real crew work.
- **For the peers.** An engineer gets the systems' real shapes in a drawing, not a logo wall. The
  plates show what the case studies' prose already says, and the prose stays.

## Facts this plan rests on

Measured on production (theseus-portfolio.vercel.app) on 2026-12-03 with this cloud's agent-browser
Chromium (not the suite's headless shell: `.crew/STATE.md` says glyphs set 1 to 5% wider there), or
read from the code at `df57e66`:

- **The owner's data.** Every study in `content/work.ts` has `flow` (stages left to right, parts
  side by side) and `metrics` (value and label). Today `components/flow.tsx` renders the flow as
  bordered boxes under "The system" on `/work/*`. On `/`, each Case studies row shows its h3 link,
  its blurb, and `metrics[0]` when the value has a digit. No study says how it connects to
  another.
- **The first screen at 1440 × 900.** The drawing is 1406 × 475 at y 72. The particulars are
  448 × 106 at (947, 425). The h1 is at y 567, and the contact links end at y 874.
- **Room for a key plan** (stand-in: the five titles and their figures as a `dl.particulars`,
  laid out in the particulars' own type and column, measured, not shown). It is 343 px tall. The
  free height from the drawing's top to the particulars' top is 353 px at 1440 × 900 (a fit only
  with the body plan gone), 260 at 1280 × 800, 217 at 1536 × 715 and 65 at 1024 × 768, where the
  particulars stand beside the drawing at 290 px wide. **So a key plan set as text doesn't fit
  above the particulars at any window but 1440 × 900.** Gb's key plan has to replace the body plan
  and the particulars together (353 + 106 px at 1440, 260 + 124 at 1280, 65 + 159 at 1024) and be
  much more compact than a table. Below some width it may keep the rows: that is Iris's call on
  the canvas, measured before Gb's contract.
- **Room for the plates on `/`** (stand-in: each study's `.flow` from its page inserted after the
  row's blurb in a `figure`). Case studies starts at y 2076 at 1440 × 900, 2911 at 390 × 844 and
  3331 at 320 × 568. Today's boxes would make the section:
  - 1032 → 1586 px at 1440 (plates 84 to 174 px tall, 822 px wide, the same width as Detail A,
    which is 147 px tall);
  - 1045 → 1734 at 1024;
  - 1279 → 2935 at 390 (plates 254 to 389 px, stacked);
  - 1459 → 3115 at 320.

  Nothing scrolled sideways. So on a phone the plate on `/` must be a compact drawing, not today's
  stack: Ga's budget is below.
- **The tests.** 494 tests in 74 files, split 124 / 124 / 123 / 123 across CI's four shards.
  Shard 2 ends in `log-record-labels.spec.ts` and has no margin (`.crew/STATE.md`). At 496 tests
  the split is 124 each, so shards 1 and 2 keep their sets as long as the new tests sort after
  shard 2's last file.
- **Budgets on `/`.** B2.10 has 10 B of script left (`.crew/STATE.md`). A server-rendered drawing
  adds HTML and no script.

## The calls I made

1. **Ga first, the first screen second.** The plates set the drawing's vocabulary, and the key plan
   is the same drawing made small. Ga touches no first-screen check, and about 30 of 74 spec files
   open `/`'s first window (Iris's count), so it ships a visible change at low risk. Gb then spends
   its sprint on the fit, the hardest part.
2. **A figure spans the stages it describes** (Iris's figure rule in `direction-iris.md`, which
   sprint 86's decision 4 adopted). There are three cases:
   - A metric whose label contains a part's text word for word, ignoring case, spans that part's
     stage. Today the only one is the gateway's "Product teams routing through" → "Product teams".
   - A share of one quantity goes on the plate's Detail, drawn to proportion.
   - Every other figure spans the platform's own stages, the ones Iris's hatch rule neither
     hatches nor outlines.

   The stage classes are hers. No figure is attached anywhere else, since that would be the crew's
   claim, not the owner's. Ga's contract tabulates every figure.
3. **No lines between systems, on any plate or the key plan.** The facts state none. A single
   architecture diagram would make up architecture.
4. **Text is HTML; the drawing draws lines only.** Every word on a plate is HTML text in the page's
   type steps, so it reflows, follows the visitor's default font, prints and reads aloud, as Detail
   A does. Text inside an SVG would shrink with the width and break sprint 68 to 74's large-font
   rules.
5. **Crew-written words carry no digits** (Detail A's precedent, `.crew/sprint/38/first-contract.md`).
   Plates are lettered or named, never numbered, so no figure on the drawing is the crew's.
6. **Detail A stays as it is in Ga.** It draws the gateway from the Work summary's own words, and
   its checks (facts.spec) pin it. Whether it becomes a plate or gives way to the key plan is Iris's
   call for Gb.
7. **Nothing on `/read` changes until Gd.** The read view stays familiar (the brief), and read.spec
   pins its sections.
8. **The plate on `/` is not a link.** Each row's h3 stays its one link, so B2.3's 26 Tab stops hold.
   Gb's key plan brings the new links, and its contract counts the stops (`tabUntil`).

## The sprints

Each leaves the site whole. None needs an owner answer to start, touches an owner path or edits
`content/`. The checks are numbered G1 onward. Goals, as `/`'s rows print them (at most 78
characters, each different in its first 30):

- Ga: "Each of Ruslan's five AI systems drawn, with its figures on it" (62)
- Gb: "The platform Ruslan leads, drawn in the first screen" (51)
- Gc: "Press a system and its drawing opens to full size" (49)
- Gd: "The drawing in the share card and the page view" (47)

### Sprint 86 (notes only)

Iris's canvas: one plate at 1440 and 390 on `/work/*` and in a `/` row, and the key plan in the
corner at 1440, 1280 and 390 with her composition call (body plan, particulars, name-first).
This plan and Ga's contract. Pixel's spike for Gc moved to before Gc's contract (retro's
follow-ups): it answers whether the transition adds script to `/`, and Gc needs it, Ga and Gb don't.

### Ga (M): the plates

The contract is `first-contract.md`, G1 to G8. Forge builds; Iris's plate is the spec for the
look. `/work/*` and `/`'s Case studies change; nothing above `#work` on `/` does.

### Gb (M): the key plan in the first screen

The key plan of the five systems takes the drawing's right-hand corner from the width Iris's canvas
holds it, replacing the body plan and the particulars. The four particulars become its callouts,
under lib/particulars.ts's verbatim rule, and each system links to its page. Below that width, it
is wherever Iris's phone frame puts it, and the measurement decides whether the rows stay.

The contract first injects the canvas's key plan into production's DOM at every window the kept
checks pin, and Probe runs the unedited suite on a contract mutant. The known collisions:
- B1.1 and W1 to W17: the contact links in the first window;
- the particulars' P checks (rewrite with the same assertions);
- `plan.spec.ts`'s three views (line 39);
- B2.3's 26 Tab stops and `tabUntil`;
- the trials sweep, whose staleness check fails the day `/` moves, so it is re-run.

The name stays where it is: Iris's name-first move doesn't fit beside the key plan (`decisions.md` 2).

### Gc (S/M): the plate opens

On the case study, the system pressed on the key plan grows into its plate. Reduced motion, Calm
and Off get a plain navigation, and Back returns. Pixel's spike answers one question first: does a
cross-document view transition, or React's `<ViewTransition>`, add script to `/`? If it does, Gc
ships the link and drops the motion.

### Gd (S): the card, the read view, the demo

`/`'s share card (P15's card) and `/read` carry the key plan. Then Quill's demo on production,
read as the executive reads it, at 1440 × 900, 1366 × 625, 390 × 664 and 320 × 568, with the
first-five-seconds questions:
- Is a system named before the ship is?
- Are the figures readable without a table?
- Can a visitor get from a system to its facts in one press?

## Risks

- **Slop.** Boxes and arrows are the default every architecture slide uses. The plate earns its
  place only drawn as a draughtsman draws: line weights, dimension and leader lines, lettering, a
  title. The stop rule: if Iris's canvas can't beat today's boxes, the milestone stops after Ga
  (which still has to be **better** than production by the rubric's first verdict) and the next
  run plans again.
- **Facts.** Calls 2, 3 and 5 keep the drawing to what the owner wrote. If he edits `content/work.ts`,
  the plates follow it, since they read the same data. A label lost from the source drops its
  attachment, never the figure.
- **Length on a phone.** Today's boxes would add 1,656 px to `/` at 390. Ga's budget caps it.
- **Two gateways on `/`.** Detail A and the gateway's plate are two drawings of one system about a
  screen apart from 1024 up. That's Iris's call for Gb (call 6).
- **The first screen** is the most guarded place in the suite. Gb takes it on with a stand-in
  measured first, and a mutant run before its contract.
- **Shard 2.** New tests go in a spec file that sorts after `log-record-labels.spec.ts`, and the
  milestone adds them in twos or reads shard 2's set before the label.
- **The owner's switch.** He can pick "Under way" on the canvas. Ga's plates stay useful either way
  on `/work/*`, so the work isn't lost.
