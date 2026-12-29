# Sprint 133: the kept checks Vb retires, rewrites or re-records (Probe, for Lens)

"Retired" means the behaviour is gone from the page. "Rewritten" means the assertion keeps its
strength but reads the page's new terms. "Re-recorded" means a pinned number was read again, with
the reason. Every row was written before the build from the contract and main's reads (9d4f03b);
the contract mutant's reds are in `contract.md`, "The contract mutant".

## Retired

| Host test | The clause | Why its behaviour is gone |
|---|---|---|
| `phone-window.spec.ts` W9 (E2, `saysWhatItIs`) | "Keel: his rules" at 13 px and weight 600 in the ship's key from 1024, a caption part beside the title and the body | The contract (VB4): "Keel: his rules" and its leader leave `/`. Rule 1's words take its place in three forms (16 px at 1440, 1366 and 1024), and they need not stand in `[data-ship-key]`. The 13 px and 600 clauses have nothing left to read. W9 now asserts that rule 1's words are shown, at 16 px, and not a link (see "Rewritten") |
| `sheet-foot.spec.ts` K3 | From 1024, `[data-foot-lead]` is one line at every pinned window on the default server, and at 1440 × 900 and 1024 × 768 on the live, open and resting fixtures, its head and names whole | Atlas's decision 5: in the column and split forms (1366 × 625, 1024 × 768 and their rows) the foot's lead line leaves in every state (rest, live and open), since Va's face carries the plank's state there, and rule 1 takes the foot's first line. K3 now asserts that the lead line shows nowhere in those forms, in every state it reads; in the wide form its one-line clause, and everywhere its words, names, copper and scripts-off clauses, are unchanged |
| `full-size.spec.ts` FS6 at 1024 × 768 | The split face's `[data-face-merged]` ends " · Laid 21 Dec, 09:07 UTC" (in `.face-laid`) when the feed names the newest plank, as at 1440 and 1366 | Atlas's decision 7 (Iris's early read): the split form keeps "Merged on the checks alone" and drops "· Laid …", since the foot's first line goes to rule 1 and split has room for one of the two. FS6 now asserts at 1024 × 768 that `.face-laid` shows nowhere and the merged line shown starts "Merged on the checks alone" (or "his own call"), in every case it reads; VB4 pins "Merged on" in the face there too. 1440 and 1366 keep the laid clause unchanged. **Read fix (CI on 80640f7):** the face's two forms switch by `visibility`, so the hidden full form is laid out and the first `[data-face-merged]` with client rects was its, whose `innerText` is "": FS6 now reads the shown form's line (client rects and `checkVisibility`), at every width. On 80640f7 the shown form at 1440, 1366 and 1024 is the flat one, with the same words and laid clause as the full, so 1440's and 1366's clauses read what they read before; FS6 passes there, and with split's flat merged line hidden (a CSS mutant) it is red in all three cases ("" against "Merged on …") |
| `e2e/ship.ts` `KEEL_WORDS` | The label's words, "Keel: his rules", read by F5, F6, B2.3, B1.8 and W9 through `shipKeyRead` | The same. The constant goes; callers that passed it to `shipKeyRead` without asserting on it (F5, F6 and B2.3's fill) pass `RULE_ONE`, which `shipKeyRead` looks for only in the key, so their reads are unchanged |

## Rewritten with the same strength

| Host test | Before | Since Vb |
|---|---|---|
| `plan.spec.ts` B1.8 (E8's Full contrast) | "Keel: his rules", found in `[data-ship-key]` by its words, reaches 4.5:1 on the canvas's pixels under it (the lettering and the key hidden), at 1440 × 900 and 1024 × 768, light and dark | Rule 1's words, the shown `[data-keel-words]`, reach 4.5:1 on the same pixels, with the words hidden too. At 1024 the words are the foot's first line; the read is the same |
| `phone-window.spec.ts` W9 (E2) | The keel's part: shown, 13 px, weight 600, not a link | Rule 1's words, the shown `[data-keel-words]`: its words exactly `RULE_ONE`, 16 px, not a link. Three `expect` for two retired and one kept |
| `full-size.spec.ts` FS3 (`wordsRead`, `glyphsOf`'s `PAINTED`) | The keel's words (`main [data-keel] span`) lie inside `[data-plan]` in every form, 4 px from the hull's painted ink and the numbers' glyphs, and in no aria-hidden subtree | In the wide form, `[data-keel-words][data-keel-form="wide"]` is held to the same clauses. In the column and split forms the words are the foot's first line, outside `[data-plan]` by design (VB4), so FS3 doesn't read them there; VB4 places them and VB5 holds their 4 px from the numbers, the title and the key. The aria-hidden clause reads the shown `[data-keel-words]` at every form |
| `e2e/plan.ts` `ARRIVAL` (B1.8, and `plan-replay.spec.ts`'s admitted arrival) | The settled frame's arrival fades the canvas, its leaders and the 2D's planks, outline, erase marks, leaders, dots, tips and marks, 240 ms linear, and nothing else moves on such a load | The 2D timber (`[data-keel-timber]`) is one of the targets, held to the same 240 ms, linear, no delay and properties | Atlas's decision 1: the timber fades with the hull's lines on `--hull-fade` and `--arrive`. On dc615b3, B1.8 read "opacity on <g>" as motion other than the arrival; with the target added it passes there, so the timber's fade has the arrival's timing |
| `e2e/makers.ts` `bandWordsRead` (MK's clearances from the band's words) | `main [data-keel]` | The shown `main [data-keel-words]`, wherever its form stands |
| `e2e/card-light.ts` `shoot` (CL3's masked chips) | `main [data-keel]` and its children, the keel's chip, masked out of the shadow's cover read | `main [data-keel-words]` and its children. If its film is opaque over the canvas, it is masked; if it has none, the mask is empty there and changes nothing |

## Corrected reads in the new checks (before merge, with their proof)

VB1 to VB8 are new, so nothing here was kept on main; Lens sees each correction with its proof,
since each changed what a check admits.

| Check | Before | Now | Proof |
|---|---|---|---|
| VB2 at rest (`hangBreaks`, `e2e/ship.ts` `hangColumn`) | The lit edge was the first row up from the keel's bottom lifted a quarter of the way to the film, and it had to lie depth - 2 to depth px up | The lifts of the rows depth - 2 to depth px up are summed, as VB1 sums them; the sum must lie in LIT_RANGE (0.3 to 0.6), its centre in that band, and no film from the bottom to 2 px over the depth (unchanged) | Pixel's report (Atlas, after decision 7): where the curved bottom carries the 1 px edge across a row boundary, each row lifts about 0.22 (R 17, 42, 91, 17 at x 512, 1440) and the old read climbed to the plank face ("lit row 7 or 8 px"), in 81 of 364 columns at 1440. Probe's scratch proof on main's settled hull at 1440 × 900, a 2D canvas laid over the model's painting a 6 px keel under its lowest ink in the garboard's middle 80% (520 columns): with a 0.44 edge whole on even columns and split 0.22 + 0.22 on odd ones, 0 bad; with no lit edge, 520 of 520 bad (lit 0.00); with the keel 3 px off the hull, 520 of 520 bad (film 6 px over the bottom); main with no keel, 520 of 520 bad (the plank wash over the outline lifts 1.46) |
| VB2 at rest, the window's anchor (`hangColumn`) | The window's rows were counted from the row under the lowest ink row, so a soft foot row (part of a pixel of keel, alpha 0.5 and over) put the window a row low, and a split edge's upper half fell out of it ("lit 0.22 over 4 to 6 px", Pixel's build: 124 of 520 columns at 1440, 92 of 373 at 1366) | The bottom edge is read to the sub-pixel (the lowest ink row's own cover), and a row counts where its centre stands depth - 2 to depth px over that edge, half a row either way; the centre and the sum hold as before. Pixel proposed depth - 2 to depth + 1 rows: this reads the same rows where the foot is soft, and no more where it is whole | The overlay proof at 1440 on main, 520 columns: the whole-footed keel with a split or whole edge, 0 bad; a 5.6 px keel whose foot row is 0.6 covered, with a split edge, 0 bad (Pixel's case); the same unlit, 520 bad (lit 0.00); unlit and whole-footed, 520 bad; 3 px off the hull, 520 bad (film 6 px over the bottom); main with no keel, 520 bad (lit 2.29) |
| VB1's plumb ends (`timberBreaks`) | The end column's depth (its top and bottom edges) at least 80% of the depth 3 px in | The end column (the first with a quarter cover) has its cover summed down the rows over its peak cover, at least 80% of the depth 3 px in | A sub-pixel end covers every row by the same share, which the edge read took as a short column: Forge's c919bc2 read 21% to 71% at five windows with square ends ("69%" in Pixel's run is this old read). On 0c7dabc the ends now read 0.88 to 1.04 at 1440, 1366, 1024 and 390; a round-ended mutant (`[data-keel-timber] { clip-path: inset(0 round 3px) }`) reads 0.13 to 0.35 at 1440, 1366 and 1024. On dc615b3 (the masked timber) 0.95 to 1.00, and the mask's box rounded 8 units reads 0.24 to 0.48 |
| The keel reads' shots (`HIDE_ALL` in `e2e/ship.ts`) | Clip paths' contents kept visible | Masks' contents too | Since dc615b3 the timber is masked; hiding the mask's rect and `use` blanked it, and VB1 read "the timber paints nothing" at every window. With them visible VB1 passes there |
| VB1's span | Decision 2's literal run | Decision 7's garboard, ends within 1 px | Atlas's contract change. On main the garboard reads 393.2 to 1043.4 at 1440; c919bc2's timber 393.5 to 1043.5 |

## Re-recorded

| Host test | Pin | Before | Since Vb | Why |
|---|---|---|---|---|
| `ship-moment.spec.ts` G7 (E23) | `BASE.earlyHtmlGzip`, `HTML_BUDGET` | 37,841 B (Lb3's, sprint 127), +256 B | 38,089 B, +1,000 B | The contract's budget: "`/`'s HTML: by E23's gzip, at most +1,000 B for Vb; Probe re-records E23 with the reason". On main 9d4f03b the early site's `/` reads 38,089 B gzip (G7, 29 Dec): sprints 128 to 132 took +248 B of the old 256 B, the last of it Va's title and the stern's lead. Vb's words in their three forms, with their RSC copies, can't fit the 8 B left. The base is main's, and the budget is the contract's |
| `plan.spec.ts` B1.4 (E4) | `/`'s raw HTML on the default server | At most 248,099 B (20,000 under main's 268,099 at dd70259) | At most 250,181 B (249,925 on dc615b3, read by Probe, and 256) | Atlas's decision 9: the keel and rule 1 in three forms. E4 guarded sprint 100's wake removal, which its other clauses still pin (no `data-wake`, no 19°28′, `lib/wake.ts` gone); it was never the HTML's growth budget, which is E23's gzip (+652 of Vb's +1,000 on dc615b3). The contract mutant found it red (253,674 on 001458b); Forge's slimmed timber, two `<use>` strokes of each drawing's hull clip under a mask, cut it to 249,925, still 1,826 over the old ceiling |
| `ship-moment.spec.ts` G7, `live-layer.spec.ts` B4.23 | The chunk's per-sprint shares | Va's 475 B the newest | Vb's +1,200 B, the contract's share, over Va's 193,136 B (G7 on main 9d4f03b), taken into every older clause as each took Va's. New clause: at most +1,200 B over 193,136 B | The keel's mesh is in the chunk by design. It is re-recorded as built when Pixel's mesh lands, as Va's was |

## Kept unedited, as guards

- `window.spec.ts` W7's `RIDES` still names `[data-ship-key] [data-keel]`, which now matches
  nothing. If the build makes rule 1's wide words ride the 3D keel in Full (the old label did),
  W7 reads them as moved between Off and Full, and `RIDES` takes `[data-keel-words]` with that
  reason. Until a red shows it, the words are held to Off's place.
- `invariants.spec.ts`'s token check ("app/ and components/ use the tokens") takes the keel's mask
  among its luminance records, `.plan mask > rect { fill: white }` and `.plan mask > use { fill:
  black }`: shown and hidden, not colours, as the trials ring's mask (sprint 79). Without the second
  record the check is red on dc615b3 ("app/globals.css: .plan mask > use { fill: black }"). And
  `--keel-ink` joins the colour tokens' declarations (0c7dabc), a literal because the 3D chunk reads
  it and can't parse color-mix.
- K2, `home-merge.spec.ts` I2 and `window.spec.ts`'s `footRecord` reads hold the foot's count line
  and box, which Vb keeps (decision 5: the second line stays until Vc). Any red among them on the
  build is read against that before a clause moves here.
- `keel.spec.ts`, `keel-ways.spec.ts`, `crew-hull`, `crew-model`, `log-model`, `log-yard` and
  `log-riffle` guard `/crew` and the Log, which grow no keel (VB6).
