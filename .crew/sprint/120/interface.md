# Sprint 120 (Hb2): the hooks the checks read

Probe proposed these and Atlas approved them, so Forge, Pixel and Probe build to the same words. Hb1's
hooks (`.crew/sprint/119/interface.md`) stand unchanged: `[data-open-face="N"]`, its `#N` target,
its plain links, its words, and the 2D press links `#N` (or `/log/N` for a cut plank).

## No new attribute for a door

A door is found as Hb1's is, by its href and its place (contract rule 7):
- **A door** is any `main a[href="#D"]` outside every `[data-open-face]`, `[data-plan]`,
  `[data-model]` and `[aria-hidden="true"]` ancestor, where D is a plank number. Its accessible
  name is exactly "Open sprint D" (rule 2). The steps inside a face are never doors.
- **The shown door** is the one with client rects. Exactly one is shown at every width. A door
  that isn't shown is `display: none` (or inside it), so it has no Tab stop and no node in the
  accessibility tree.
- **Its box** is the link element's own `getBoundingClientRect()`. Rule 3's and Z1's "the band's
  top to the strip's foot" are read on it, and a tap anywhere in it lands on the link itself
  (`elementFromPoint` is the link or inside it). A pseudo-element stretched past the link's box
  doesn't count as the box.
- Forge may put the doors where the DOM needs them, one element per place or one moved by CSS, as
  long as rule 4's Tab places hold at each width.

## The parts a door is measured against (all existing)

- **The band:** `main > [data-plan]`, its border box.
- **The strip:** `main p[data-plank-strip]` (Ha's hook).
- **The since line:** the shown `main > header [data-since]`.
- **The notes:** every shown `main > header [data-notes] li`. Forge says if that markup changes.
- **The contact links:** `main > header .title-contact a[href]`.
- **A plank's painted box** (Z2's "meets no plank"): the shown `path[data-plank]` in
  `main > [data-plan]`, by `getBoundingClientRect()`.

## The cue

Any shown words Iris's cue adds (her call A) are text inside the door, or inside an element marked
`data-cue` when she places them outside it. Z6's type read (13 px, 4.5:1, both schemes) reads them
there. The cue must not change the door's accessible name ("Open sprint D"): visible cue words
inside the link sit under an `aria-label`, or are `aria-hidden`.

## With the chunk

- **When the walk is armed:** from the moment `[data-model]` first reaches `data-state="settled"`
  (or its still frame), the chunk answers the door, the arrows and Escape. The checks wait for
  that before the first key or press.
- **The opened face takes focus:** after every open with the chunk (a plank press, a door, a step,
  an arrow), `document.activeElement` is the `[data-open-face="N"]` element itself, which carries
  `tabindex="-1"` and keeps its name "Sprint N". Focus never moves to a link inside it. Its ring
  shows only under `:focus-visible` (Iris's call C).
- **A landing moves no focus:** after a cold load of `/#N`, `document.activeElement` is the body
  (or `main`'s skip target, as today), never the face.
- **Opening** pushes one entry (`navigation.currentEntry.index` grows by one). **A walk and a
  followed step** replace the current entry (the index is unchanged) and the address becomes
  `/#M`.
- **Closing** (Escape, Put it back, Back):
  - after this document's open, the index returns to its value before the open, and the address
    is the one before it (`/` with no hash on a fresh visit);
  - after a landing on `/#N`, the entry is replaced (the index is unchanged) and the address is `/`
    with no hash (`location.hash === ""`);
  - either way no face is shown, and no entry ahead or behind reopens one in one step: one Back
    from the closed page never shows a face.
- **Focus return:** if focus was in the face (or on it) when it closed, `document.activeElement`
  is the shown door of the current width.
- **The page doesn't move:** from the action to 500 ms after it, every `scroll` event reads the
  same `scrollY` as before it (to 0.5 px). A jump restored in the same task fires no scroll event
  and passes; a jump painted and then restored fails.
- **Off, no WebGL 2, forced colours and scripts off:** none of the above. The checks read Hb1's link
  path there (rule 6).

## The merge-lag state (Z5)

The site is E22's `pencilSite`: the live fixture patched with `current.sprint = N`, where N is the
newest merged sprint in the records. The checks read:
- the faces, `[data-open-face]`, N−11 to N;
- the doors' href, `#N`;
- the boxed numbers, the distinct texts of `main > [data-plan] [data-boxed]` (Hb1's X7 read), which
  read `["N"]` after the feed answers resting.

Nothing new is needed: rule 1 is `lib/open-faces.ts`'s `facedOf`, and the checks' oracle is
`e2e/open-face.ts`'s `aboardOf`, each written to rule 1 separately.

## Agreed

- Forge: (pending)
- Atlas: approved (at 64a6316).
