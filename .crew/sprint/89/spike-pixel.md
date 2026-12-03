# Sprint 89 spike: can the plate open with no script on / (Pixel)

**Answer: yes.** A cross-document view transition set in CSS alone runs on every key plan press,
and `/` fetches and inlines no more script than main. A case study inlines 194 B (G21 allows 600)
for Calm and Off, which live only in localStorage.

## What was measured

Production build (`next build`, `next start`), Playwright's Chromium 156.0.8078.4 headless, 1440 x
900, an init script reading each document's `pagereveal`:

| Mode | `pagereveal` on /work/hybrid-rag | ready | animations |
| --- | --- | --- | --- |
| Full | `viewTransition` set | resolves at +3 ms | the plate's group 500 ms, its old and new 80 ms |
| Calm (stored) | set | rejects: AbortError, skipTransition() | none |
| Off (stored) | set | rejects: AbortError, skipTransition() | none |
| reduced motion | null | | |

- With only `@view-transition { navigation: auto; }` and one name per system, the browser's default
  ran: a 250 ms root crossfade, the silhouette's group to the plate, and the other four silhouettes
  fading at their places. Back ran its own transition too (Playwright's Back loaded a fresh `/`, so
  bfcache wasn't in play).
- Names on `/`: `root` and `plate-<slug>` on each key plan silhouette, five, all distinct. On
  `/work/<slug>`: `root` and `plate-<slug>` on the sheet's elevation.

## How each open question settled

- **The opt-in** sits inside `@media (prefers-reduced-motion: no-preference)`, so reduced motion
  never transitions (`viewTransition` null).
- **Calm and Off**: no attribute exists before hydration, and `/`'s `[data-mode]` comes after it, so
  a CSS-only answer on `/` would miss an early press and still leave a resolved transition. The
  case study inlines one `pagereveal` listener (194 B, in `<main>` before the plate) that reads
  `theseus:motion` as the model's loader does (Calm, Off, or Save-Data with nothing stored) and
  calls `skipTransition()`. A `<link rel="expect" href="#plate" blocking="render">`, hoisted to the
  head by React, holds the first frame until the plate is parsed, so the listener is always in place
  before `pagereveal` and the plate is always in the new capture.
- **Only the pressed system moves**: the page itself cuts (no root animation), and a capture without
  its pair on the other page is hidden (old) or shown at once (new). So the other four silhouettes
  vanish with the page, and every other navigation on the site stays the cut it was.
- **Which element is the plate**: the sheet's elevation (`figure[data-plate="sheet"] > .plate-elev`),
  not the whole figure. The silhouette is the elevation drawn small; the figure adds the Detail and
  the title block, which would squash the morph. They appear with the page.
- **The aspect difference** (silhouette 3.4:1, elevations 3.5 to 6.5:1 at 1440 to 1920): the
  silhouette's capture is 88 px and blurs as it grows, so it hands over to the plate's, which only
  ever shrinks, in the first 80 ms of 500, while the drawing is under twice its size (the group's
  `cubic-bezier(0.5, 0, 0.1, 1)` lifts slowly). Both keep the browser's default fit (the group's
  width, top-aligned), which lays the two paths within a few px; an aspect fit centres them, and the
  plates' paths run at 0.49 to 0.72 of their height. Both are on the film, so the drawing passes
  over the page as a sheet rather than tangling its lines with the text.
- **Riser plates**: a plate's elevation turns down below 63em of its own width (windows under about
  1090 px). There the silhouette (across) and the plate (down) are different drawings and the plate
  lands below the fold, so the plate takes its name only across, and the press is a plain
  navigation.
- **Back**: a cut. The reverse works when `/` is at its top, but after a press on a Case studies
  row `/` restores a scrolled position and the plate would fly off the window to the silhouette. A
  press on a Case studies row is a cut for the same reason (its link hovered or focused clears the
  key plan's names).

## What only a real device can confirm

The cloud renders in software. The move's smoothness at 60 fps on a GPU and on a phone, Safari
18.2+'s cross-document transitions and `view-transition-class`, and whether Chrome's bfcache Back
(which headless Playwright didn't use) behaves as the cut it is here.
