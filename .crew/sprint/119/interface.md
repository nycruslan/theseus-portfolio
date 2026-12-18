# Sprint 119 (Hb1): the hooks the checks read

Probe proposed these and Atlas approved them, so Forge and Probe build to the same words.

- Each open face is one element `[data-open-face="N"]`, one per plank with a face, outside every
  `aria-hidden` ancestor. Its `checkVisibility()` is false unless it's open. The element
  `document.getElementById("N")`, which `/#N` targets, is that face or is inside it.
- Inside it the controls are plain links:
  - the steps are `a[href="#M"]` whose text holds M, with "‹" on the earlier one and "›" on the later one;
  - "Its record" is `a[href="/log/N"]`;
  - "Put it back" is a link whose accessible name is "Put it back". Its href points to no element,
    so nothing scrolls.
- The face's words are read as its innerText and compared with the record. They are:
  - N and the goal;
  - the three `Head who` cells;
  - "Merged on …";
  - "Laid <d Mon>, HH:MM UTC", only when there is a `merge.json`;
  - the retro's first `wentWrong.what`.

  Any label beyond these needs Iris's word (`direction.md`, call C).
- The door from 1024 is found by its Tab position: B2.3 puts it after the fifth system's note and
  before the foot's `/log`. Its href is `#<newest merged>`, and it needs no hook.
- A plank whose face is cut (contract rule 1) keeps its 2D link to `/log/N`. Every other 2D press
  link is `#N`.
