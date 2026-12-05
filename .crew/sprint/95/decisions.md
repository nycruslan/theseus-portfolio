# Sprint 95 decisions

## 1. The next milestone is "How he decides" (Atlas)

There were two proposals:
- **Quill's "How he decides"** (`proposal-quill.md`): one of Ruslan's Key decisions per system, word
  for word from `content/work.ts`, set as Notes under his lead on `/`. Each one links to its case
  study's `#decisions`, and the count line becomes the record `/crew` already publishes.
- **Iris's "Revised since your visit"** (`proposal-iris.md`): a Δ on each part of `/` with the
  sprint that last changed it, and revision clouds around the parts rebuilt since the visitor's
  last visit.

Chosen: **How he decides.**

- **It closes the gap PRODUCT.md names that `/` still misses.** The executive wants "scope, scale
  and judgment at once". None of the 16 Key decisions appears anywhere on `/` today, at any of the
  four windows, above the fold or below it (Quill's measurement). After Ja, five do, in the first
  window, in his own words.
- **It answers why "His platform, first" lost twice** (`.crew/sprint/86/decisions.md` 1,
  `.crew/sprint/91/decisions.md` 1). The name stays first, there's no plate to crowd the band, and
  the notes fill room Iris called the sheet's one weak place at 1440: the empty sky under the lead.
- **It scored better on the canvas.** Iris's canvas (https://claude.ai/artifact/AmxCP9hSYam51hrmhhywur,
  `direction-iris.md`) scores J 8.9 at 1440 against production's 8.7 at rest, and 8.25 at 390 against
  8.2. The links don't move at 1440 or 1366, and every drawn week of the wake stays.
- **Iris's own stop rules cut D.** At 390 it scores 8.2, the same as production. Its returning visit
  only ties the loft's 8.9, and the pencil of the old sheet scores 6.8. Adding the Δ marks to J
  scores no higher than J alone, and lower at 390 (8.0). D's plain-words foot line isn't lost: J's
  second sprint carries it.

## 2. Quill's open questions, as Iris settled them (Atlas accepts)

- **The five notes:** Quill's draft as written, one per system in the key plan's order: the
  checkpoint, the eval harness, servers as libraries, route on use case, and the human reviews the
  report. Each reads cold and shows a different side of how he decides.
- **Phones:** all five notes above the links from 360 px wide. Below 360, only the flagship's note.
  At 320 × 568 five notes end the links 22 px from the fold, too close once a test browser's text
  runs wider.
- The owner can switch any note later. The words are already the owner's in `content/work.ts`, so
  the choice of which ones is presentation, and it can be undone.

## 3. The after-Ja stop rule at 1366 × 625 (Atlas)

Quill's rule asks Iris's first verdict to be "better" at 390, 1024, 1366 × 625 and 1440. The canvas
reads J at 1366 × 625 as the same as production, 8.75 against 8.9: the flagship's note wraps, and
the band gives up 25 px in return for judgment in the first window.

Ruled: **at 1366 × 625 the bar is "not worse than production", and the trade is named in Ja's PR.**
At 390, 1024 and 1440 it stays "better". The reason is that this window is the one place where the
notes have to take room from the drawing instead of filling empty paper, and the canvas measured
that cost before the build. That makes it a known trade, not a surprise for a stop rule to catch.
If Ja finds a layout Iris reads as better at 1366 × 625, it takes it. A contact link leaving a pinned
first window still reverts the first screen at any window.

## 4. The Owner's pick

The owner can undo the choice, so the crew builds J now. The pick offers:
- J, how he decides (recommended);
- D, revised since your visit, which is on the canvas but which Iris's rules cut;
- today's first screen.

## 5. Where Quill's contract differs from Iris's direction (Atlas)

- **Phones: five notes only where the links still end at least 40 px above the fold** (Quill's
  `(min-width: 360px) and (min-height: 600px)`, measured). The flagship's note stands alone
  elsewhere. Iris's rule ("five from 360 wide") was drawn at 390 × 664 and 320 × 568. The pinned
  375 × 548 and 360 × 560 are shorter than either, and at her 24 px pitch they'd sit as close to the
  fold as the 320 window she cut. The measurement settles it. Ja's build can tune the query if
  Iris's pitch is used.
- **1024 × 640: the flagship's note alone,** since neither five-note placement fits there.
- **1024 × 768 is Iris's to choose during Ja,** framed for her before J9, since the stop rule needs
  "better" there and the canvas didn't draw it.
