# Sprint 128: The card in light (Lc)

**Size M.** Pixel builds the light in the chunk (`lib/model/`). Probe writes the checks first, in a
prefix he picks (unused in `e2e/`, `lib/`, `components/` and `.crew/` text; `CL` is the suggestion),
and runs the contract mutant. Iris's `direction.md` (this folder) governs the visual detail: the
seam light's widths, strengths and colours in each scheme, and what the shadow on the film does at
full size. This contract governs scope. Lens reviews. Decisions are in `decisions.md`.

## The outcome

From 768 up and on phones, the model on `/` reads as the white card the owner approved, lit from
the upper left: each top seam catches a lit lap edge with a soft shadow under it, and the hull lays
its soft shadow on the film. The plank faces keep their week washes, sorting as they do today. It
is daylight on paper in both schemes, and phones hold 30 fps at the larger canvas.

The direction is decision 8 of `.crew/sprint/123/direction-iris.md`: a lap line about 1.6 px and a
shadow about 9 px deep at about 20%, scaled in with the loft's lit share so the 2D hand-off (S4)
stays exact. Iris re-reads and tunes it at full size, in both schemes, before the build.

## Checks a visitor would notice

1. **The seams catch the light.** At rest in Full, at 1440 × 900, 1366 × 625, 1024 × 768 and
   390 × 664, in light and dark: across a top seam, the card shows a lit line lighter than the
   plank face on both sides, then a band darker than the face beneath it, at the widths and
   strengths `direction.md` sets (each read as a tolerance on a luminance profile, not a picture).
2. **The washes still sort** (B1.8's rule, with the seams on): every week's planks still read as
   one tone and apart from the next week's in the 3D, measured away from the seams; no wash token's
   computed colour in the 2D changes.
3. **The hull lays its shadow on the film** at full size, under the hull, in both schemes, and no
   number, maker or face over it loses its opaque film fill or its contrast (axe and the existing
   contrast reads stay green in both schemes).
4. **The hand-off is exact.** During the loft the light comes in with the lit share: the first
   frame of the loft matches the 2D sheet as it does today, and the settled frame has the full
   light. Calm and reduced motion show the settled, lit frame without the loft.
5. **Off, forced colours and no WebGL** keep the 2D sheet exactly as today: no seam light, no new
   markup, no change to the server's HTML.
6. **Phones hold 30 fps.** A named check at 390 × 664 under the suite's slow profile reads that the
   quality step engages when frames run over its threshold and that the canvas then draws at the
   lower quality; the fps itself is read and reported. If headless SwiftShader can't read a
   meaningful fps, Probe says so and the budget is marked reported, not silently dropped.
7. **Cost stays put:** at most 8 draws a frame on `/` (the light adds no pass and no draw), rendering
   on demand (no frame at rest), and the Log's model runs unedited.

## Riders (Pixel, `lib/model/mount.ts`; each cut if it costs more than it's worth)

- `glide` redraws the model on every fade frame below 1024 though nothing in the canvas changes:
  draw only when something does.
- A browser Back or Forward during the walk doesn't stop it: add `popstate` to the walk's stops.
- A second press mid-walk stalls the band about 100 ms: swallow it while a walk runs.

## Kept checks this likely moves (the mutant refines the list; each keeps its strength)

`model-cost.spec.ts`, `log-model-cost.spec.ts` (draws, bytes), `motion.spec.ts` (stillness and the
B3 pixel reads), `plan.spec.ts` (B1.8), `live-layer.spec.ts` (B4.21), `invariants.spec.ts` and
`sheet.spec.ts` (tokens and axe), and any pixel pin of the settled card. A check that moves is
re-recorded with its reason, never loosened to pass; one the work retires is named in the PR.

## Budgets

- The chunk: at most +800 B gzip by G7's method over 191,258 B, so Ld keeps at least 778 B of the
  milestone's share. Over that, the riders go first, then the dark scheme's own tuning.
- 0 B of script on `/` outside the chunk (B2.10). `/`'s HTML unchanged (E23 stays pinned).
- At most 8 draws a frame; CLS 0; the LCP element still text; a visible answer within 100 ms of a
  press; every contact link in the window at every pinned window.
- **Stop rule (the milestone's):** the light is cut if phones fall below 30 fps on the slow profile.

## Out of scope

The move in (Ld), the 3D leaders of 6.0 and 6.1, face shading of the planks (it stops the washes
sorting), the e2e shard split (an owner path), and anything in `content/` or an owner path.
