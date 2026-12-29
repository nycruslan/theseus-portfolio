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
| `full-size.spec.ts` FS6 at 1024 × 768 | The split face's `[data-face-merged]` ends " · Laid 21 Dec, 09:07 UTC" (in `.face-laid`) when the feed names the newest plank, as at 1440 and 1366 | Atlas's decision 7 (Iris's early read): the split form keeps "Merged on the checks alone" and drops "· Laid …", since the foot's first line goes to rule 1 and split has room for one of the two. FS6 now asserts at 1024 × 768 that `.face-laid` shows nowhere and the merged line shown starts "Merged on the checks alone" (or "his own call"), in every case it reads; VB4 pins "Merged on" in the face there too. 1440 and 1366 keep the laid clause unchanged |
| `e2e/ship.ts` `KEEL_WORDS` | The label's words, "Keel: his rules", read by F5, F6, B2.3, B1.8 and W9 through `shipKeyRead` | The same. The constant goes; callers that passed it to `shipKeyRead` without asserting on it (F5, F6 and B2.3's fill) pass `RULE_ONE`, which `shipKeyRead` looks for only in the key, so their reads are unchanged |

## Rewritten with the same strength

| Host test | Before | Since Vb |
|---|---|---|
| `plan.spec.ts` B1.8 (E8's Full contrast) | "Keel: his rules", found in `[data-ship-key]` by its words, reaches 4.5:1 on the canvas's pixels under it (the lettering and the key hidden), at 1440 × 900 and 1024 × 768, light and dark | Rule 1's words, the shown `[data-keel-words]`, reach 4.5:1 on the same pixels, with the words hidden too. At 1024 the words are the foot's first line; the read is the same |
| `phone-window.spec.ts` W9 (E2) | The keel's part: shown, 13 px, weight 600, not a link | Rule 1's words, the shown `[data-keel-words]`: its words exactly `RULE_ONE`, 16 px, not a link. Three `expect` for two retired and one kept |
| `full-size.spec.ts` FS3 (`wordsRead`, `glyphsOf`'s `PAINTED`) | The keel's words (`main [data-keel] span`) lie inside `[data-plan]` in every form, 4 px from the hull's painted ink and the numbers' glyphs, and in no aria-hidden subtree | In the wide form, `[data-keel-words][data-keel-form="wide"]` is held to the same clauses. In the column and split forms the words are the foot's first line, outside `[data-plan]` by design (VB4), so FS3 doesn't read them there; VB4 places them and VB5 holds their 4 px from the numbers, the title and the key. The aria-hidden clause reads the shown `[data-keel-words]` at every form |
| `e2e/makers.ts` `bandWordsRead` (MK's clearances from the band's words) | `main [data-keel]` | The shown `main [data-keel-words]`, wherever its form stands |
| `e2e/card-light.ts` `shoot` (CL3's masked chips) | `main [data-keel]` and its children, the keel's chip, masked out of the shadow's cover read | `main [data-keel-words]` and its children. If its film is opaque over the canvas, it is masked; if it has none, the mask is empty there and changes nothing |

## Re-recorded

| Host test | Pin | Before | Since Vb | Why |
|---|---|---|---|---|
| `ship-moment.spec.ts` G7 (E23) | `BASE.earlyHtmlGzip`, `HTML_BUDGET` | 37,841 B (Lb3's, sprint 127), +256 B | 38,089 B, +1,000 B | The contract's budget: "`/`'s HTML: by E23's gzip, at most +1,000 B for Vb; Probe re-records E23 with the reason". On main 9d4f03b the early site's `/` reads 38,089 B gzip (G7, 29 Dec): sprints 128 to 132 took +248 B of the old 256 B, the last of it Va's title and the stern's lead. Vb's words in their three forms, with their RSC copies, can't fit the 8 B left. The base is main's, and the budget is the contract's |
| `ship-moment.spec.ts` G7, `live-layer.spec.ts` B4.23 | The chunk's per-sprint shares | Va's 475 B the newest | Vb's +1,200 B, the contract's share, over Va's 193,136 B (G7 on main 9d4f03b), taken into every older clause as each took Va's. New clause: at most +1,200 B over 193,136 B | The keel's mesh is in the chunk by design. It is re-recorded as built when Pixel's mesh lands, as Va's was |

## Kept unedited, as guards

- `window.spec.ts` W7's `RIDES` still names `[data-ship-key] [data-keel]`, which now matches
  nothing. If the build makes rule 1's wide words ride the 3D keel in Full (the old label did),
  W7 reads them as moved between Off and Full, and `RIDES` takes `[data-keel-words]` with that
  reason. Until a red shows it, the words are held to Off's place.
- K2, `home-merge.spec.ts` I2 and `window.spec.ts`'s `footRecord` reads hold the foot's count line
  and box, which Vb keeps (decision 5: the second line stays until Vc). Any red among them on the
  build is read against that before a clause moves here.
- `keel.spec.ts`, `keel-ways.spec.ts`, `crew-hull`, `crew-model`, `log-model`, `log-yard` and
  `log-riffle` guard `/crew` and the Log, which grow no keel (VB6).
