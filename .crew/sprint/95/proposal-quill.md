# Sprint 95: Quill's proposal for the next milestone

## The change: how he decides

**In a visitor's words:** "Under his name I read what he built and how big it is, and then how he
thinks: 'Human checkpoint on irreversible writes, never on reads.' 'The human reviews the report,
not the doc.' One press took me to the stage of the drawing that call shaped. And the line about
his AI crew said the same thing back: 79 sprints merged on their checks alone, 14 on his own call.
He runs his agents the way he runs his platform."

`/`'s first window gains the third thing PRODUCT.md's executive asks for. Under the lead, on the
paper that is blank today, the sheet carries **Notes**, in the drawing office's own convention: one
of Ruslan's Key decisions per system, his words verbatim from `content/work.ts`, each linking to its
case study's Key decisions (`#decisions`, live on all five). The foot's record says who approved
the crew's work in plain words, from the same count `/crew` already publishes. The new moment: a
press on a note carries it to the stage it shaped on the case study's plate, where Iris's notes
grammar (sprint 87) already sets every decision on its stage.

My draft of the five, picked for reading without their reasons (Iris has the final word):
"Human checkpoint on irreversible writes, never on reads." · "The eval harness is the artifact." ·
"Servers are libraries, not services." · "Route on use case, not team preference." · "The human
reviews the report, not the doc."

## Why this, and why it's the boldest change that helps most

- **It closes the gap PRODUCT.md names and nothing else on `/` does.** The executive wants "scope,
  scale and judgment at once". Two milestones gave him the name, the scope (five systems) and the
  scale (his figures). Judgment still isn't anywhere on `/`. None of the 16 Key decisions appears
  on the page at any of the four windows, in the first screen or below it (`measure.cjs`,
  `decisionsOnPage: []`). They exist only one click deep, on the case studies.
- **It joins belief 1 to belief 2 with a claim no other portfolio can make truthfully**
  (Positioning). His flagship decision puts a human checkpoint only where a write can't be taken
  back ("The bar for interrupting a human is high"). His crew works the same way:
  - `/crew`'s keel line reads "93 sprints merged: 79 on the checks alone, 14 on Ruslan's own call."
  - `/` says only "93 sprints merged by AI agents Ruslan directs."
  - The rhyme needs no crew-written claim. Both halves are his words or the record's count, set
    side by side.
  - For a board hiring someone to lead AI, where the human sits in the loop is the governance
    question. Today the site answers it nowhere.
- **It's bold in what the first screen argues, not in pixels.** The first screen goes from "what
  and how big" to "how he decides, and proof he runs his AI org by it". A returning visitor sees
  five lines of his own voice where the sheet was empty. The record's line changes meaning. A press
  goes from a sentence to a drawing. Principle 1 holds: the spectacle stays and carries a fact it
  never carried.
- **It fits, measured on production by injecting the notes into its DOM:**
  - **1440 × 900:** the lead ends at y 359 and the band starts at y 512, so 614 × 153 px of paper
    is empty. Five 13 px notes on an 18 px line, with a heading, end at y 481. The band and the
    wake don't move, and the links stay at y 868.
  - **1366 × 625 and 1536 × 715:** there's no paper under the lead (y 297, band at 311). A note as
    a third line in each key-plan row costs the band 25 px at 1366 and 0 px at 1536, and the links
    stay at y 598 and y 687. A block under the lead would push 1366's links to y 650, out of view.
  - **390 × 664:** with the notes above the links, all five are in view (they end at y 380) and the
    links move from y 311 to y 433. As a line in each row instead, the flagship's note ends at
    y 670, 6 px under the fold.
  - **320 × 568:** with the notes above the links, the links end at y 537, in view.
- **It answers why "His platform, first" lost in sprint 91** (`decisions.md` 1):
  - It leaves the name where Ua put it, first.
  - It adds no plate to the first screen (Iris's canvas showed a plate didn't fit at 1440). It
    adds five lines of text, in measured room.
  - Sprint 91's decision named judgment as "what Quill's proposal brings that this doesn't". This
    is that, without the cost.
  - Iris's call 2 in sprint 87 left the notes off `/`'s Case studies rows, for the row's compact
    plate and its 4,096 B budget. This puts them in the title block instead, and the rows stay as
    they are.
- **Rejected:** "since you were here" (belief 2, script or a cookie on `/`, and the executive is a
  first visitor); checkpoint marks on the wake (the 14 strokes sit in October's and early
  November's weeks, most of them already folded away at 1366 × 625); all 16 decisions (density);
  "ask the sheet" (a model call in the first screen, and the chat look the brief rules out).

## Sequence (letter J), each sprint leaving the site whole

1. **Ja (M): his calls in the first window.**
   - The notes go under the lead from 1440 wide and on tall laptops, and in the key-plan rows on
     short laptop windows (under about 760 tall, 1366 × 625 and 1536 × 715 measured).
   - On phones they go above the links, or as the flagship's note alone with the rest in the rows.
     That's Iris's call, measured at 390 × 664, 360 × 640 and 320 × 568.
   - Each note is a link to its case study's Key decisions. `/read` carries them too.
   - Iris's canvas comes first, with the stop rule below.
2. **Jb (S/M): the record on the same terms.**
   - The count line becomes the keel's own record, "93 sprints merged by AI agents Ruslan directs:
     79 on the checks alone, 14 on his own call", from the function `/crew` uses.
   - The foot's lead line goes into plain words: drawn by, checked by, tested by, merged on the
     checks or on his call. That closes sprint 94's jargon follow-up.
   - On every phone that draws the wake, the first window says whose merges they are. That closes
     sprint 94's gap, and the tall-phone wake rides along if it fits.
   - U15's weight rides here too: it's dated, and must be settled before about 29 Jan.
3. **Jc (S): the call, traced to its drawing.**
   - A press on a note opens its case study, and the note lands on its stage of the plate. This is
     a cross-document view transition in CSS, as in Gc, so it adds 0 B to `/`.
   - Calm, Off and reduced motion go straight to the page.
   - Then Quill's demo, which reads the first five seconds at every window.

## Budgets

- **Script:** `/` adds 0 B (B2.10's decoded count, which has 10 B left). The notes and the count
  line are server HTML, and the move is CSS. If Jc needs a byte on `/`, the motion is cut, not the
  budget.
- **Markup:** the notes add under 2 KB to `/`, the RSC copy included. A named check measures it.
- **The first window:**
  - the LCP element is unchanged at every pinned window (the h1 on desktops, the lead on phones);
  - CLS is 0;
  - every note is at 13 px or more;
  - every contact link stays in every pinned first window, 320 × 568 included;
  - nothing scrolls sideways at 320 px.
- **The truth:** every note is a lead from `content/work.ts`, character for character, and is
  dropped if its source goes. The count line equals `/crew`'s and `/log`'s at every build.

## Stop rules

- **Before Ja, on Iris's canvas:** if the notes can't stand in the first window at 1440 × 900,
  1366 × 625 and 390 × 664, at 13 px or more, with the links unmoved and the wake keeping its
  drawn weeks at 1440, the milestone stops and the next run plans again. It also stops if Iris
  scores the frame no better than production at 1440.
- **After Ja:** if Iris's first verdict isn't "better" at 390, 1024, 1366 × 625 and 1440, the first
  screen reverts to main's and the milestone stops.
- **Jb:** if the two counts can't come from `/crew`'s own function, the count line stays as it is.
  Jb then ships only the plain words and the phone's subject.
- **Jc:** cut if it reads as decoration, costs a byte on `/`, or lands below the fold at 1366 × 625
  or on a phone (Gc's lesson, `.crew/sprint/90/demo.md`).

## Risks

- **The choice of five is the crew's presentation of his facts.** It's verbatim and reversible, so
  it's an Owner's pick that doesn't hold the work: he can switch any note, or take the rule "the
  decision each plate draws at its own stage". Leads without their reasons can read as jargon
  ("Re-ranker is small and aggressive."), which is why my draft prefers lines an executive reads
  cold, and each note links to its reason.
- **Density.** Five more lines on a full sheet. Iris may set three, or set them smaller than the
  lead and larger than the key plan's labels. The 1440 room is measured, but not yet with her
  type.
- **The specs.** Five new links come before the contact links in Tab order, against
  keyboard.spec's `tabUntil` bounds. `e2e/first-screen.ts` reads `main > header`, so the notes live
  there and the helper stays unedited. `/trials`' sweep and its "four facts" words
  (`lib/trials.ts`, `lib/trials-fits.ts`) go stale, as in Ua, and the G checks change where rows
  gain a line. So Ja's contract runs a mutant before the build and counts with
  `--list --shard=n/4` before adding a test.
- **The phone trade.** With the notes above the links, the loft's strip starts at y 461 at
  390 × 664, so the ship moves half out of the first window. Facts first says that's right. Iris
  may prefer the flagship's note alone.

## What it doesn't touch

`content/` (every word is quoted, none changed), any owner path, the 3D chunk and the model, the
wake's drawing, the key plan's figures, and every route except `/`, `/read` and Jc's landing on the
case studies. No sprint needs an owner answer to start.

Measured on production (https://theseus-portfolio.vercel.app, 5 Dec 2026) with Playwright 1.64's
headless shell (1248, SwiftShader GL), cold contexts at 1440 × 900, 1366 × 625, 1536 × 715,
390 × 664 and 320 × 568, from the scratchpad scripts `measure.cjs` (boxes and the decisions read)
and `inject13.cjs` (the notes injected into production's DOM in both placements).
