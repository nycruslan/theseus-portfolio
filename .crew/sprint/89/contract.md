# Sprint 89 contract: Gc, the plate opens (Atlas)

**The outcome.** A hiring executive presses a system on `/`'s key plan, and its small silhouette
grows into the full plate on its case study: the same drawing, opened to size, in one continuous
move. Under reduced motion, Calm or Off the press is a plain navigation. Back returns to `/` with
the key plan where it was. `/` adds no script. Goal: "Press a system and its drawing opens to full
size" (49).

Sources: `.crew/sprint/86/plan.md` (Gc), `ROADMAP.md` (Gc), `.crew/sprint/88/decisions.md` 2
(Lens's nits). The mechanism is Pixel's spike: a cross-document view transition set in CSS
(`@view-transition { navigation: auto; }` and a shared `view-transition-name`), since every key-plan
title is a plain `<a href>` and so a full document navigation. Pixel confirms or replaces it before
the build; if the moment costs script on `/`, Gc ships the link it already is, and this contract
shrinks to G21 and G22.

## The checks (G17 onward; Probe writes them failing first, inside existing tests where the
shard budget asks it, per `.crew/sprint/88/decisions.md` 1)

- **G17 The move happens.** At 1440 × 900 with motion allowed and Full, pressing each of the five
  key-plan titles lands on `/work/<slug>`, and the destination's `pagereveal` event carries a
  `viewTransition` (read with an init script). The key-plan row's silhouette svg and the case
  study's sheet plate carry the same computed `view-transition-name`, unique on each page and
  distinct per system.
- **G18 Only the pressed system moves.** On `/` no two elements share a `view-transition-name`
  other than `none`, and on `/work/<slug>` only the plate (and anything Pixel names in his report,
  listed in `decisions.md`) carries one.
- **G19 Reduced motion, Calm, Off.** With `prefers-reduced-motion: reduce`, and separately with
  `theseus:motion` set to `calm` and to `off` in localStorage, the same press lands on the case
  study with no view transition (`pagereveal`'s `viewTransition` null, or skipped before its
  first frame), and the page's text is readable at once.
- **G20 Back returns.** After the press, Back lands on `/` with the pressed title in the viewport
  and focusable, at 1440 × 900 and at 1024 × 768.
- **G21 Budgets.** `/` fetches no more script than main (B2.10, unedited). A case study adds at
  most 600 B of inline script over main, and none if CSS alone holds G19. The move lasts at most
  600 ms.
- **G22 Lens's nits from sprint 88.** In forced colours the key plan's hatched and outlined
  silhouette lines take the system colour (the forced selector outranks the kind rules); the stale
  comment at `app/globals.css` near 1604 is corrected.
- **G23 (Iris, on the running build).** The move reads as the drawing opening, not a crossfade of
  two pages: better than a plain navigation at 1440 × 900, with frames mid-move in the PR.

## Out of scope

The strip's Tab order at 1024–1279 under 720 tall stays as G12 asked (Atlas decides here: the
order follows the DOM and the strip is reachable; reordering it would move the contact links).
Gd's share card and read view. Any change to `content/`.

## Added on Iris's G23 read (`review-iris.md`, Atlas)

- **G24 The plate lands in the first screen.** From 64rem the case study's figures stand in the
  header's right third beside the title and summary. At 1440 × 900 in the suite's shell, each of
  the five plates' elevation path is above the fold, and the back link is no wider than its text.
- **G25 No move out of the window.** Under 768 px tall the plate carries no name (at 1440 × 700 its
  `view-transition-name` is `none`), so the press is a plain cut.
