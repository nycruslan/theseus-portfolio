# Sprint 97 decisions (Jb)

## Probe's bare run: the contract mutant, and every red it found

**The mutant.** I made a scratch copy of 7565b34 (main's product, 82a70ef, with the contract) and
applied a bare version of the contract. It was never committed.
- `components/foot-record.tsx` has call 1's count line. "G on the checks alone, " is a span,
  visually hidden by the 1 px clip, screen only, from 1024 to 1144 wide.
- The lead line is in call 2's words. Each name is its own `translate="no"` span, and the goal
  keeps its ellipsis cell.
- The phone caption reads "His AI crew's merges, / a stroke each."
- `/read` has `<Notes />` between the bio and `#contact`, unstyled.
- On phones the short names are visually hidden, not `display: none` (K9's ride-along).

A second copy (bare2) corrected two things: the fold only where the column is 478 px
(`height > 40rem` added, so 1024 x 640 doesn't fold), and a 24 px pitch for /read's notes.

**The run.** The unedited suite (7565b34's `e2e/`), `PLAYWRIGHT_PREBUILT=1`, three workers, trace
off: **505 tests, 493 passed, 12 failed, in 55.7 minutes.**

| Red (spec) | Why | Disposition |
|---|---|---|
| B4.22 (live-layer.spec :1454) | `countLine(n)` looked for "N sprints merged by AI agents Ruslan directs.", and `leadParts` for the raw cells ("Gate", the dashes). | Rewritten (contract), 7002d25: `countLine(MERGED)` gives call 1's sentence, and `leadParts` gives the head, goal, names clause and approval words from e2e/first-screen.ts's `leadWords`. The title's words follow. |
| P8, the default server's pass and the fixtures' (plain-words.spec :531, :549) | The same `countLine`. | Rewritten (contract), 7002d25, its title too. |
| W1, both passes (window.spec :357, :374) | The same `countLine` (`COUNT_LINE`). | Rewritten (contract), 7002d25, its title too. |
| W5 (window.spec :822) | Its first-window items read the same `COUNT_LINE`. The contract doesn't name it. | Rewritten through the same `COUNT_LINE`, 7002d25. It's the same assertion on the new sentence. |
| W9 (phone-window.spec :742) | `PHONE_CAPTION`'s words. | Rewritten (contract, K4), 7002d25. Atlas then changed the words to "His AI crew: / a stroke a merge." because the contract's ran 18 to 21 px into the strip's drawing at 360 x 560 (Forge's measure, and mine on 247b842: 138.0 against 117.2). K4 now also checks that the caption's first line ends before the drawing's leftmost part, 9d1911b. It is red on 247b842 at 360 x 560 and 375 x 548, and green with Atlas's words in a scratch rebuild. |
| W11 (phone-window.spec :1820) | HEIGHTS' foot column: the count line wraps one line more below 1024. U15's weight read passed (the wake is unchanged). | Rewritten (contract, K6): gzip at most 8,192 B and raw at most 49,152 B (`WAKE_GZIP`, `WAKE_BYTES` in e2e/wake.ts), 7002d25. The foot heights were re-read on forge/97 at 247b842, 29967dd: 430 x 746, 412 x 780, **393 x 659**, 390 x 844, 390 x 664 and 375 x 548 from 39 to 58.5, and 320 x 568 from 58.5 to 78. HEIGHTS moved to e2e/first-screen.ts so that K2 reads it. |
| B2.4 (read.spec :469) | "Other text in the title block" now held the notes. | Rewritten (contract), 7002d25: the label, each lead and its short name join the allowed facts, through e2e/notes.ts's `notesOf`. |
| B2.9 (invariants.spec :177) | The bare /read notes are 21 px boxes at a 19 px pitch on a phone, under 24 px. | Kept unedited. This came from the bare build's unstyled lines: Forge's 24 px pitch passes it on 247b842. |
| T41b (bar-landing.spec :346) | Shift+Tab found no stops below the first screen on /crew at 1024 x 768 with a 24 px default font. The mutant doesn't touch /crew. | Kept unedited. Not Jb's: on 247b842 all four of its tests passed, so the red was load (two full suites shared four cores). |
| B5.6 (log-record.spec :56) | "The h1 of /log/16". Sprint 16 has no retro. | Not Jb's: it was red on main's build at sprint 96 too (.crew/sprint/96/decisions.md). |

**Kept checks the contract named that the bare run didn't red, rewritten anyway:**
- sheet.spec :202 (B1.1), particulars.spec :830 (P3) and crew-replay-home.spec :290 (B4.49) call
  `countLine`. They read only the foot's box, so they passed on the old words, and they take
  `countLine(MERGED)` now.
- live-layer :1490 and :1540 are B4.22's.
- No J check redded: the visually hidden short names stayed out of J's "shown" reads, so none
  needed "shown" redefined.

**The checks: e2e/sheet-foot.spec.ts (K1, K2, K3, K5, K7, K8, K9).** The oracle is
e2e/first-screen.ts (`approvals`, `countLine`, `foldedLine`, `FOLDED`, `leadWords`, `leadParts`,
`HEIGHTS`), and the reads are in e2e/foot-record.ts:
- `paintedText` cuts each text node's ranges by its clipping ancestors, since innerText keeps a
  visually hidden span's words.
- `ariaText` reads the ariaSnapshot.
- `meets258` is WCAG 2.5.8.

K4 is W9 and K6 is W11, folded there as the contract rewrites them.

- **Main's build, f326b74's product, under a base URL:** K1, K2, K3, K5 and K9 are red for the
  absent words: the old count line, "96 · … · Gate", no fold, no notes on /read, and short names
  `display: none`. K7 and K8 pass: they are guards that nothing moves (main's links, the wake's
  weeks) and nothing regresses (CLS, axe, the lead's 4.5:1). K7's record of main's contact links
  was read on that build.
- **The bare mutant (bare):** K1, K3, K7, K8 and K9 pass. K2 is red only at 1024 x 640, which
  the bare folded where the line fits, and K5 only for the 19 px pitch. Both are the bare's own
  faults.
- **bare2, fixtures included:** all seven pass.
- **forge/97 at 247b842:** all seven pass, and so do W9 and B2.4. W11 is red only on the seven
  phone feet, which are now re-read.
- **Every rewritten or bare-red kept check, on a scratch copy of 247b842 with Atlas's caption
  (Forge's e65ddef words) and this branch's `e2e/` at 9d1911b:** 19 tests, 19 passed, in 3.5
  minutes. They are B4.22, P8 (all five), W1 (both passes), W5, B1.1, P3 (both), B4.49, B2.4,
  B2.9 and T41b (four).

**Where I'd change the contract** (each is already in the checks):
- **K7's phone list:** 393 x 659's foot grows too (39 to 58.5), and 320 x 568 grows from 58.5 to
  78, not from 39. Forge found the same.
- **K2's fold:** read by window as the contract measures it. Of the pinned windows, only
  1024 x 768 folds (column 478 px); 1024 x 640 keeps 600 px and the whole line. "Shown text" is
  the painted text, not innerText, which keeps a clipped span's words.
- **K3's owner's-call, no-names and no-goal variants** have no state on the default server or
  the three fixtures. The oracle words them (`leadWords`), but no e2e run shows them. Lens reads
  them in the component.
- **K8's script budget** is B2.10, kept unedited. It is not repeated in K8.

**Shards.** The spec is named for the feature, the sheet's foot, and it sorts into shard 4. The
suite goes from 505 tests in 76 files to 512 in 77, 128 a shard (`--list --shard=n/4`,
`PLAYWRIGHT_PREBUILT=1`). Shard 2 keeps every file and gains three of log-record-labels' T30
tests (1.6 to 2.9 s each in the bare run, about 6 s). Named `foot-record.spec.ts`, it would have
sorted into shard 1 and pushed seven keel-ways tests into shard 2 (K11 alone takes 28.5 s, and they
start feed sites) for four T30s out.

**K5 after Atlas's call (notes right after `#contact` on /read).**
- **The rewrite:** K5 now holds `[data-notes]` as `#contact`'s next element (scripts on and off,
  and in print). By Tab, the contact links come first, then the five notes, with nothing between.
  It also pins /read's contact links within 1 px of main's (production's) at 375 x 548
  (336.2 to 380.2) and 360 x 560 (357.8 to 401.8), read on f326b74's product.
- **Scratch build:** a copy of 247b842 with `<Notes />` moved after the `ul#contact` passes K5,
  B2.4 and B2.9 (3 tests, 32 s).
- **Main:** K5 stays red there for the absent notes, and the pin passes.
- **Not run:** the pin on 247b842's placement (notes before the links). Iris measured the links
  there at 567 px against 380.
