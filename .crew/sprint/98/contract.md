# Sprint 98 (Jc, S): the call, traced to its reason

**Outcome.** A hiring executive who presses one of his notes on `/` sees that line of his carried
to its own lead in the case study's Key decisions, with its reason right under it, in one 400 ms
move made in CSS. Where the move doesn't play, the press is today's plain navigation to the same
place. Iris's call and its reasons: `direction-iris.md`.

## Checks (Probe writes them, J10 on)

1. **The pair.** Where the move plays (at least 768 px tall, the study's plate drawn across, motion
   Full), a hovered or focused note on `/` and only it carries a `view-transition-name`, and the
   study's lead whose words equal that note's carries the same name. No other note on `/`, and no
   other lead on the study, carries one. A pressed note never carries a silhouette (Gc's names stay
   off while a note is hovered or focused).
2. **It lands in the first window.** After a press on each shown note at 1366 × 625, 1440 × 900 and
   390 × 664 (tap), the study's lead with the note's words is wholly inside the window and not under
   the sticky bar, with the "Key decisions" heading in view. The href stays `/work/<slug>#decisions`.
3. **It plays where Gc's plays and nowhere else.** At 1440 × 900 a press on a note starts a view
   transition on the study with that name in it; under 48rem tall, with reduced motion, Calm or Off,
   it doesn't. A press on a title still plays Gc's move and carries no lead.
4. **No cost on `/`.** `/` adds 0 B of script (the kept weight checks), and its CLS stays 0.
5. **Nothing else moves.** The kept suite stays green: J1's hrefs, Gc's G17 to G21, the keyboard
   order.

## Budgets
0 B of script on `/`. CSS only; the study's lead gets `width: fit-content` and no visible change.

## Out of scope
The plate's own notes (option a), new ids, `/read`, Back and Forward transitions, the roadmap's
left-open follow-ups from sprint 97.
