## Sprint 93: the record, drawn in plan (Ub)

**Goal** (from the roadmap, milestone "name first, the record in its wake", Ub): under Ruslan's name, the crew's record is drawn as a wake astern of the half-breadth plan, from the merge records: one crest a week, one stroke per merged sprint, and a caption saying what each is.

**Size:** M. Contract: `.crew/sprint/93/contract.md` (U9 to U16, Quill). Iris's rulings: `.crew/sprint/93/ruling-iris.md`. The rules the page and the checks both implement: `.crew/sprint/93/decisions.md` ("Atlas's rulings on the oracle") and `oracle.md`. Iris's review: `review-iris.md`. Probe's contract mutant: `mutant.md`.

### What changed
- **The wake** (`lib/wake.ts`, `components/wake.tsx`, `app/globals.css` "The wake"): `[data-wake]` is server SVG and HTML, `aria-hidden`, with no links and nothing focusable. It sits after the foot record and before `#revisions`.
  - From 1024 it draws in the band's empty left at one of three sizes (floors 520, 360 or 200), picked by a container query. At 1440 × 900 it shows all 91 merges over eight weeks. At 1366 × 625 it shows 60 merges, with 31 earlier folded. At 1024 × 768 it shows 35, with 56 earlier folded.
  - The arm runs at 19°28′ from station 0's foot. There's one crest per UTC Monday. A week nobody merged is a dashed pencil crest lettered "none merged". There's one stroke per merged sprint, at its merge time.
  - Each week but the newest is lettered "N merged". The far end reads "9 merged, from 13 Oct", or "N earlier, from 13 Oct" where weeks fold. The counts add up to the foot's 91.
  - The caption reads "Wake, in plan, at 19°28′", then what a crest and a stroke are.
  - On phones (360 to 767, short windows only: 390 × 664, 393 × 659, 375 × 548, 360 × 560), a small version draws astern of a right-aligned strip, with one caption: "A crest a week, / a stroke a merge."
  - Nothing draws from 768 to 1023, at 320 × 568, or on tall phones (390 × 844, 412 × 780).
- **The data:** strokes come from `.crew/sprint/*/merge.json`. A sprint whose record isn't written yet takes the feed's `last.mergedAt`, checked by sprint number, or is drawn untimed at the stern. The stern is the feed's `asOf`. With the feed down it's the newest record, so the down page still equals the default (B4.20). `/api/crew`'s answer is unchanged (`lib/crew-feed.ts`, `lib/crew-run.ts`).
- **The strip's cap:** where the room astern would be under 264 px (1100 × 900, 1024 × 1000), the strip scales down onto the band's foot.
- **Phone Tab order (U14):** Read as page and the motion control move in the DOM to between the title block and the particulars, so below 768 Tab follows the eye. This closes sprint 92's W10 exception.
- **Ride-alongs, Lens's sprint 92 nits (four of five):** the phone row comment, the trials chart's two retired-label comments, and "drawing now" scoped to the table's row. The frame's `min-height` nit is left out: the two forms are equal at 16 px, and changing it would move the band at larger fonts with no reason.

### Contract results
| Check | Where | Result |
|---|---|---|
| U9, drawn true (fixtures live, open, resting, down; the fill end to end) | W10, `phone-window.spec.ts` | Pass |
| U10, geometry (R 626.0 / 440.2 / 242.7 at 1440 × 900, 1366 × 625, 1024 × 768; the cap) | B3.16, `motion.spec.ts` | Pass |
| U11, legible (pitch ≥ 3 px, 2 on phones; crests ≥ 24 px; fold) | B3.16 | Pass |
| U12, lettering, including the sum (9+22+10+15+11+17+7 = 91) | B2.3, `sheet.spec.ts` | Pass |
| U13, phone version | W9 | Pass |
| U14, Tab order below 768 | W10 | Pass |
| U15, inert, still and cheap | W11 | Pass |
| U16, Iris's read | `review-iris.md` | **Ship, 8.7** on 7cc5c83; the stop rule's caption read passes at 1440 and 390 |

- **Full suite** on Forge's 5b0f739: 496 of 496 (Forge, port 3374). `pnpm verify` passes on the integrated head (Atlas).
- **Test count:** 496, 124 per shard. Shard 2's list is byte-identical.
- **Budgets:**
  - `[data-wake]` is 26,327 B of 32,768 B, enough room for about 17 more merges.
  - Script on `/`: 0 B added (8 chunks, 465,925 B, as on the base).
  - CLS: 0 at 1440 × 900 and 390 × 664, at 4× CPU with WebGL on.

Iris's scores against production:

| Window | Production | This build |
|---|---|---|
| 1440 × 900 | 8.4 | 8.9 |
| 1366 × 625 | 8.3 | 8.8 |
| 1024 × 768 | 8.4 | 8.6 |
| 390 × 664 | 8.4 | 8.6 |

Screenshots (git-ignored, Forge's `.crew/screenshots/forge93/`): light at seven windows, plus dark, forced colours and Full at 1440 × 900 and 390 × 664.

### Checks rewritten (each with its reason; Lens accepts)
- **B3.16, W10 and B2.3's place clauses** (`sheet.spec.ts`): "between `[data-model]` and the title block" now reads "between the title block and the particulars". The reason: U14 moves `.foot` in the DOM. This is listed in the contract.
- **W9, W11:** for the right-aligned phone strip, as the contract lists.
- **B3.22** (`motion.spec.ts`): at 390 × 844 the walk to Read as page starts from the last contact link, not from the top within 8 presses.
- **P7's G12 clause** (`particulars.spec.ts`): below 768 the walk to the five systems starts from Off.
- Both were found by Probe's contract mutant (`mutant.md`), and both have the same cause: U14 puts the four controls between the links and the particulars below 768. No assertion was added or removed. At 1440 and 1024 both walks start where they did.

### Decisions
- **No links on the wake** (Iris, `ruling-iris.md` 1). Each stroke's position is its merge time: the newest week's seven strokes share about 57 px of arm, so 24 px targets would break the scale. The way in is the foot's "All in the Log". This settles `.crew/sprint/91/decisions.md` 3.
- **768 to 1023 draws no wake this sprint** (Atlas). Moving the body plan out of the band there would reshape Ua's layout. It's a follow-up.
- **The counts must add up** (Iris's must, C' replacing C): "N earlier" is lettered in addition to the oldest count, never in its place.
- **The fold label's placement** is chosen by the room astern of the far crest (Forge's amendment, `decisions.md`).

### Fix round 1 (Lens: changes on 50c6a39)
Atlas's rulings, built word for word into both the page and Probe's oracle (`decisions.md`, "Fix round 1"):
- **R1, a merge early in a UTC week no longer folds the record.** The newest, partial week leaves the fold test, and its crest stands at max(r(Monday), n × d). The case Lens traced was a merge at Monday 00:55 UTC. A merge at Mon 01:00 with one more that week now folds 9 sprints, not 89.
- **R2, the counts always add up.** A lettered drawing fits only if D drops no count; otherwise it folds further. U12 asserts the sum at every drawing that letters counts (520, 360, 200), with no fallback.
- **R3, the third fold-label place.** The fold's words take the first place that fits:
  - beside the oldest count, at 184 px or more of room;
  - above it, at 7 px or more under the caption;
  - after it, on the count's line, 6 px past its end.

  Container queries choose, with no script.
- **R4, the folded 1440 is checked.** U12 reads told live sites at 1440 × 900 and 1440 × 700, an hour past the 520 drawing's fold point (2026-12-05T17:16Z on today's records), and a Monday 01:00 stern. On 50c6a39 both are red, so they catch what Lens found. On the fix they pass.
- **R5, the estimate was wrong.** "About two weeks" counted screen px; the page checks pitch in floor units. At 1440 the wake folds as soon as the 19 Oct week's 22 strokes lose pitch, about 5 Dec 17:16 UTC. With the third place, that's now drawn and checked.
- **Evidence:** the ten touched tests pass on Forge's fix (Forge), and seven pass on Probe's build (Probe). `pnpm verify` passes on the integrated head (Atlas). The test count holds at 496.

### Fix round 2 (Lens: changes on ca15345)
- **Important, the R4 sites:** they told the feed at fixed dates, so they would have read as down 10 minutes after each date, from about 5 Dec 18:26 UTC on. They're now told ahead of the run's clock: the folded site at max(fold point, now) + 1 h, and the Monday site on the first Monday after max(newest merge, now) (Probe, 62068a6).
- **Nit, the tie-break:** the oracle orders equal-time strokes by sprint number, as ruling A and the page do (Probe).
- **Nit, a comment:** the `Feed` comment in `lib/crew-run.ts` wrongly said the feed never reaches the browser, and it's corrected. `/crew` passes it to its client component; the data is public (Forge).
- **Iris's should:** the fold's words are one graphite run, and the "after" gap is 13 px (Forge).
- **Evidence:** `pnpm verify` passes (Forge, and Atlas on the integrated head). On a fresh build, B2.3 (×3), B3.16, W9, W10 and W11 pass (Forge). CI's four shards are the full-suite evidence, because Forge's local full run was voided by his own stop hook rebuilding `.next` under it.
- **Nit, the weight, left as a follow-up:** at the record's average of about 12.5 merges a week, `[data-wake]` crosses 32,768 B around 29 Jan. Brotli keeps it under 4 KB. Forge's numbers and his proposal (weigh U15 compressed) are in `decisions.md`, "Fix round 2". It's Quill's call, with weeks of headroom.

### Follow-ups
- A wake on tall phones (412 × 800 Android shows none). Iris's top follow-up.
- 768 to 1023.
- `/trials` CLS at 390 (from sprint 92).

### Not verified
- B3.1's LCD text hand-off as CI renders it: this cloud renders text grayscale. The wake paints under the model's canvas, so CI is the check.
- Real iOS and Android, where the media query's height and `svh` can differ.
- Large default fonts across the wake.
- Iris read 7cc5c83 and then c207f4b (fix round 1, ship 8.7). Her last should (the fold words in graphite, the "after" gap at 13 px) is built in fix round 2 and not re-read.
