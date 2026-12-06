# Sprint 102: decisions

## 1. What Eb carries, and what waits (Atlas)

Sprint 101 sent nine debts to Eb (`.crew/sprint/101/decisions.md` 7, 12 to 16). Eb takes the ones its
own code touches: the dark hull's luminance (E14, it is the wash's lighting), the key's swatches
(and Iris may reword the folded rows), and Lens's two comment nits. The rest are geometry or layout
the wash doesn't touch, and they go to Ec, which retunes the riders, or to the sprint after:
leaders 4 px from numbers and station lines at 768 × 1024 and 792 × 575, the stern's density at
1024, "100 86" on one baseline at 1440, the mid-strake air (ruling 7), seat 1.0's dot in Full, the key
on real paper, and 320 × 460's 0.6 px. Keeping them out keeps one decision in this PR: the wash.

## 2. Weeks by the calendar, not by merge weeks (Atlas)

The wash counts whole calendar weeks back from the newest merge's Monday, as the plan says, so an
empty week still ages the planks behind it: today 16 to 22 Nov is wash 2, not 1, because 23 to 29
Nov merged nothing. That is the key's own reading ("none merged" is a row), and the swatches say it.

## 3. Dark mixes darker (Atlas, for the gate)

Iris's light rule mixes `--card-old` toward `--foreground`, which darkens it in light. In dark the
foreground is light, so the same mix would make older planks lighter than the newest. The contract
sets dark's values by the gate instead, from the dark tokens, with the newest lightest.
