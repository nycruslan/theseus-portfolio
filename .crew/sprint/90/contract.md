# Sprint 90 contract: Gd, the drawing in the share card and the page view (Atlas)

**The outcome.** A link to Ruslan's site, pasted into a message or a feed, shows the platform he
leads: his name, his role, and his five AI systems drawn small with his figures on them, as `/`'s
key plan draws them. The printable page, `/read`, carries the same drawing: each case study there
shows its system's silhouette and figures. Every word is still the owner's, quoted verbatim, and
neither page adds script. Goal: "The drawing in the share card and the page view" (47).

Sources: `.crew/sprint/86/plan.md` (Gd, calls 2, 3, 5 and 7), `.crew/sprint/88/contract.md` (the
key plan's rules and callout table), `lib/key-plan.ts`, `components/key-plan.tsx`, `lib/card.ts`,
`app/opengraph-image.tsx`, `app/read/page.tsx`.

## The rules (Forge's markup, Probe's oracle)

- **One source.** The card and `/read` take their systems, callouts and silhouettes from
  `keyPlan(caseStudies)` in `lib/key-plan.ts`, so they never disagree with `/`.
- **The card's words.** `cardText(profile)` in `lib/card.ts` (it may take the studies as a second
  argument) returns:
  - `name`: the profile's name;
  - `lead`: the bio's first sentence, as today;
  - `leads`: `{ term, phrase }` from `lib/particulars.ts`'s `leads(summary)` on the JPMorgan summary,
    or `null` when that rule gives null;
  - `systems`: one entry per study in `content/work.ts` order, each `{ slug, title, callouts }`,
    `callouts` being `keyPlan`'s callouts for that study (`{ index, value, label }`), verbatim.
  - The old `rows` (the particulars) go: every figure they quoted is now a callout. P15's oracle is
    rewritten to this shape; its other assertions (200, PNG, 1200 × 630, fonts, OFL, the import)
    stay.
- **The card's drawing.** `app/opengraph-image.tsx` draws each system's silhouette from `keyPlan`
  (satori renders inline `<svg>`), in ink on the light tokens. Its smallest text is at least 20 px
  at 1200 × 630, so a preview shown 600 wide still reads at 10 px or more. Nothing clips: every
  system's title and every callout is wholly inside the card. The crew's lettering ("Key plan" or
  Iris's) carries no digit. The composition is Iris's.
- **The card's alt.** `og:image:alt` starts with the name, holds the lead, then names each system's
  title in order.
- **`/read`.** Each Case studies entry (`li.read-entry` under `#case-studies`) keeps its linked title
  and blurb, and adds `data-system="<slug>"`, one `aria-hidden` svg drawn from `keyPlan` (one
  `[data-stage]` per stage with the plate's `data-kind`, `data-valve` where the stage has one), and
  its callouts as `[data-callout="<i>"]` holding the metric's `value` and `label` verbatim. The page
  keeps its sections, its h2 list and its order (read.spec's data rules), and reads the same with
  scripts off. No link is added: a study's title stays its one link.

## The checks (G26 onward; Probe writes them failing first)

- **G26 The card's words.** `cardText` on the owner's profile gives the name, the lead, `leads`
  (term `Leads`, phrase `a team of 7 across AI research, backend and platform`) and the five
  systems with the callouts in Sprint 88's table, verbatim and in order; on fixtures, `leads` is null
  when the summary loses the phrase, and a study that loses a listed metric loses only that callout.
  It has no `rows`.
- **G27 The card itself.** `/`'s og:image answers 200, image/png, 1200 × 630; its alt starts with
  the name, holds the lead and each study's title in order. `/read`'s card is the same image. The
  card module imports `lib/key-plan` and `lib/card` (source check, as P15 checks the import today).
- **G28 `/read` carries the drawing.** At 390 and 1440, scripts on and off: each Case studies entry
  carries its `data-system`, one aria-hidden svg whose `[data-stage]`s match `plateGeometry` (count,
  order, kind, valve), and its callouts verbatim; no other link added to the entry; no horizontal
  overflow at 320 and 390; each svg has a non-zero box inside its entry.
- **G29 It prints.** In print (B2.7's setup, light), every silhouette is shown with its strokes in
  ink, and every callout is shown; entries still don't break.
- **G30 Budgets.** `/read` and `/` fetch no more script than today (B2.10, unedited); `/read`'s LCP
  is still text in main. The card is generated at build (static).
- **G31 (Iris, on the running build).** The card at full size and at 600 wide, and `/read` at 390,
  1440 and in print, are better than main by the rubric's first verdict.

The existing suite stays green, with P15's oracle rewritten and B2.4/B2.7 extended rather than
loosened. Retired: P15's "the JPMorgan particulars" rows assertion, because the card no longer
quotes the particulars as rows: each of their figures is a callout (G26).

## The demo (Quill)

Quill runs Gd's demo from `.crew/sprint/86/plan.md`: `/` on production
(https://theseus-portfolio.vercel.app) at 1440 × 900, 1366 × 625, 390 × 664 and 320 × 568, with the
three first-five-seconds questions, and the card and `/read` on the branch's local build.

## Out of scope

`/`'s first screen and key plan, the case study pages, the plates, the other routes' cards, the
body plan's dead station numbers, Lens's sprint 89 nit on the expect link. Any change to
`content/`.
