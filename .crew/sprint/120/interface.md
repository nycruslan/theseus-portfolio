# Sprint 120 (Hb2): the hooks the checks read

Probe proposed these and Atlas approved them, so Forge, Pixel and Probe build to the same words. Hb1's
hooks (`.crew/sprint/119/interface.md`) stand unchanged: `[data-open-face="N"]`, its `#N` target,
its plain links, its words, and the 2D press links `#N` (or `/log/N` for a cut plank).

## No new attribute for a door

A door is found as Hb1's is, by its href and its place (contract rule 7):
- **A door** is any `main a[href="#D"]` outside every `[data-open-face]`, `[data-plan]`,
  `[data-model]` and `[aria-hidden="true"]` ancestor, where D is a plank number. Its accessible
  name is exactly "Open D" (rule 2, since decision 9; "Open sprint D" before). The steps inside a face are never doors.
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
there. The cue must not change the door's accessible name ("Open D" since decision 9): visible cue words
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

## Where the doors are (Forge)

Three `a.face-door` in the HTML, each `href="#D"` and named "Open D" (decision 9; "Open sprint D" before), one shown per width.
Every door is `display: none` while a face is open (`:target`), so focus returns to one after the
close has cleared `:target`.
- **Below 768, where the ship stands over the strip** (the subgrid windows, "The sheet on a phone
  window"): the last child of `main > header .title-sky`, after the since line, so Tab meets it
  just before the first contact link. `main`'s children don't change for it.
- **Below 768, where the ship follows the links** (F2's short and landscape windows, and where
  subgrid is missing), **and from 768 to 1023:** `main > a.face-door`, `main`'s child right after
  `header.title-block`, so Tab meets it after the last contact link and before Read as page's row
  (below 768) or the key plan's first link (from 768). This is F7's one new `MAIN_CHILDREN` entry.
- **From 1024:** Hb1's, `main > .open-faces > a.face-door`, unchanged.

## The chunk's seam (Forge for Pixel, `lib/model/mount.ts`)

What the walk reads and calls; the page and CSS are Forge's, the walk Pixel's.
- **The door of the current width:** `[...document.querySelectorAll("a.face-door")].find((a) =>
  a.checkVisibility())`. Its href is rule 2's D, fixed in the HTML through every swap (rule 1), so
  the chunk never writes a door.
- **The faces, in merge order:** `main > .open-faces > [data-open-face]`, in DOM order, each with
  `id="N"`. The HTML carries no `tabindex` on them: Chrome focuses a focusable fragment target on
  a landing, which rule 5 forbids. The chunk sets `tabindex="-1"` on a face before
  `focus({ preventScroll: true })`, and takes it off again when the face closes: a face left
  focusable is focused, and scrolled to, by any later fragment navigation to it (Back to `/#N`),
  as Probe noted.
- **Inside a face:** the steps are its `a[href="#M"]` (M a face's number); "Put it back" is its
  `a[href="#ship"]` (no element has that id, so following it clears `:target` and scrolls
  nothing); "Its record" is `a[href="/log/N"]`.
- **Every open and closed look is keyed on `:target`** (app/globals.css, "The open faces"), so the
  chunk opens and closes by the address only (`location.assign` / `location.replace` /
  `history.back()`), never by a class, attribute or style. `history.pushState` and `replaceState`
  don't move `:target`: a landing's close can `location.replace("#ship")` (clears it, no scroll)
  and then `history.replaceState(null, "", "/")`.
- **The presses:** below 768 the phone's door lies over the ship and takes its taps, so
  `sheetDown`'s `CONTROLS` check (`a[href]`) leaves them to the door's click. From 768
  `sheetUp`'s per-plank press stays (rule 3).
- **Focus on an opened face:** the ring is CSS on `[data-open-face]:focus-visible` (Forge, to
  Iris's call C), so a pointer-opened face shows none.
- **`lib/model/pen-live.ts`** is Forge's this sprint (decision 22's box in `toRest`). Pixel's
  edits stay in `mount.ts`. Both count against the chunk's +768 B.

## Agreed

- Forge: agreed (the doors' places and the chunk's seam above).
- Atlas: approved (at 64a6316).
