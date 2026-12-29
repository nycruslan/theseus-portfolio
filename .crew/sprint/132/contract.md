# Sprint 132: The title (Va of "The keel is his")

**Size M.** Forge builds it: the server's title, the chunk's swap of it, the face's and caption's
cuts and the font rider. Probe writes the checks first and runs the contract mutant. Iris's canvas
governs the visual detail (`.crew/sprint/131/direction-iris.md`, frames in `.crew/sprint/131/design/`),
and she reads the branch early. Quill does the cold read, and Lens reviews. The plan is
`.crew/sprint/131/plan.md` ("Va" and "The rules every sprint shares"), and this file settles its
seven points. Where the two differ, this file governs.

**The checks' prefix: VA** (VA1 to VA10), proposed for Probe to confirm. `pen-live.spec.ts` already
names V1 to V5, and a grep of `e2e/` finds no `VA`. Grepping `V1` doesn't match `VA1`.

## The outcome

From 768 px wide, a visitor reads, in this order: the name, then in the name's face "His AI crew
laid plank 131. The keel is his.", then the ship. During a run it reads "His AI crew is drawing
plank 132. The keel is his." The line comes from the record, so a returning visitor sees a new
number on almost every visit. Phones look exactly as they do today.

**Today** (production 29 Dec, and a local `next start` of this branch's head `e02fe96`, feed down,
WebGL refused, read by the scratch script `band.mjs`; the local contact links match production's
six feet):
- **"AI" said of the crew is only ever 13 px** (`.crew/sprint/131/proposal-quill.md`).
- **The face's number** is the band's largest type, and it is `aria-hidden`: 36 px at 1440 × 900,
  35.6 at 1366 × 625 and 33.6 at 1024 × 768. Next is the face's goal, at 17 px.
- **Production lays out 131** (`data-plank-face="rest" data-plank-n="131"`), though `main` has no
  `merge.json` for 130 or 131.
- **The band's column has 6 px under it** at every column-form window (1366 × 625: the key ends at
  555 and the band at 561). At split-form windows it has 24.3 px at 1024 × 768, 25.5 at
  1024 × 640, and 27.0 to 27.1 at the other five.
- **The live face letters the agent's command line.** At about 06:15 UTC today `/api/crew` named the
  product owner's line "Locate the Playwright package": a Bash description, as gap 6 found
  (`.crew/sprint/130/demo.md`).

## The title's rule (word for word, for Forge's server and chunk, and for Probe's oracle)

The title names the plank the face lays out. So the title, the face's `data-plank-n`, the strip's
number and the hull's one boxed number can never disagree.

1. **Live.** While the crew is told at work on a numbered run, the title reads "His AI crew is
   drawing plank N. The keel is his.", where N is that run's sprint, boxed in a dashed pencil box.
   - On the server, the crew is told at work when the layer is `pencil` (`lib/live-layer.ts`), that
     is, when the feed says `live` or `open`.
   - In the chunk, it is told at work when the latest answer is `live` or `open` with a whole
     `sprint > 0`, and is not past the stale rule.
2. **Rest.** In every other state, the title reads "His AI crew laid plank N. The keel is his.",
   boxed in ink. Those states are: resting; down; a run with no number; answers failing until the
   stale rule calls them down; and a run the page has just inked in place (Gd's `inks`).
   - N is the newest plank the hull seats. That is the highest sprint with a `retro.json` in the
     build (`readSprintLog()[0]`, the face's `restFaceOf`), whether or not its `merge.json` exists
     yet, and whatever it shipped. A notes-only sprint is a plank: 131 is.
   - After an in-place ink, N is the sprint just inked.
3. **No retro, no title.**
4. **Its text is that sentence, exactly, with single spaces.** N is its digits alone, in its box,
   and the full stop follows the box. The verb never comes from the face's `data-plank-face`.
   After Gd's ink the face keeps `live` (`pen-live.ts`, `words(null, true)`) while the run has
   merged, and the title then says "laid".

**Why the record and not the merge record:** my plan said "the newest merge record's plank" for
the down state. That would read 129 on production today while the hull seats 131, because
`merge.json` is written by the next sprint. The retro is what the hull, the face and Probe's
`NEWEST` (`e2e/face.ts`) already read.

**Each form, by the band's form (FS3's `--band-form`):**

| Form | Windows (HEIGHTS rows) | Where | Size | Lines |
|---|---|---|---|---|
| wide | 1920 × 1080, 1440 × 900, 1280 × 800 | the band's top-left, under the caption; the face's goal (17 px) and signature (13 px) under it | 48 px | 1 |
| column | 1536 × 715, 1440 × 700, 1366 × 625, 1366 × 595, 1280 × 680 | the column, under the caption; the face's words under it | 40 px | 2, broken before "The keel is his." |
| split | 1920 × 950, 1512 × 865, 1470 × 840, 1440 × 790, 1180 × 740, 1024 × 768, 1024 × 640 | over the stern, where the face stood; the face's words move to the column, under the caption | 40 px | 1 |
| none, 768 to 1023 | 792 × 575, 768 × 1024 | the strip's first line, in place of the strip's boxed number; the strip's words follow it | 32 px | 1 |
| below 768 | every phone row | not shown and not read: phones are unchanged | | |

The canvas drew one window per form (1440, 1366, 1024 and 768). The other rows take their form's
line, and VA4 and VA7 prove that it fits at each of them.

## The checks (VA1 to VA10, CI)

Unless a check says otherwise, it runs at every HEIGHTS row 768 px wide or more (17 rows) with WebGL
refused. Settled Full is read at the canvas's four windows. The fixtures are the default server
(down), resting, live, open and production-shaped, plus Probe's 888 run (888 is the widest digits).

- **VA1 The words come from the record.** With scripts off, exactly one title is in `main`. Its
  text is the rule's sentence for the state, with N from Probe's oracle, which implements the rule
  separately in `e2e/face.ts`. N equals the face's `data-plank-n` and the hull's one
  `[data-boxed]` number (X7's rule). Below 768 the title is `display: none`.
- **VA2 The swap writes the server's markup.** Through V1's and V2's sequences, after each answer
  the title's `outerHTML` equals what the server renders for that state. V1's sequence is A to B,
  then open, then resting; V2's is resting, down, and failing until stale.
  - On Gd's in-place ink (`home-merge.spec.ts`'s fixture) the title takes the rest form with the
    inked N.
  - A swap that changes only words draws no WebGL frame, and CLS stays 0 (V5's reads).
- **VA3 The name's face, at size.**
  - The title's computed family list starts with the h1's, at weight 700, and `/` still loads
    exactly two woff2 files within 86,016 B (B1.10, kept).
  - Its size is 48 ± 0.5 px at 1440 × 900, 40 ± 0.5 at 1366 × 625 and 1024 × 768, and 32 ± 0.5 at
    768 × 1024 and 792 × 575.
  - It is 39 px or more at every row from 1024. **Decision 4's margin:** 40 px against rule 1's 39
    (3 × 13) at 1366 × 625 and 1024 × 768. A miss reverts the sprint.
- **VA4 One line count per state per form, at the widest digits.** At N = 131, 888 and 111, the
  rest, live and down forms hold the table's line count at every row. In the column form, line 2
  reads exactly "The keel is his." This holds in the display face and in its fallback (both woff2
  answered 404, so the page paints "Sofia Sans Extra Condensed Local"), since 2 of 40 cold loads
  paint the fallback today.
- **VA5 The box.**
  - At rest the box is a 1 px solid `--foreground` border round the digits. Live it is a 1 px
    dashed `--muted` border, the pencil's.
  - The digits lie inside the box. In forced colours the box is still drawn.
  - Every glyph meets 4.5:1 in light and dark.
  - At each window the title's box height is the same in every state (a held box), so a swap
    moves nothing.
- **VA6 Screen readers hear it once, in reading order.**
  - The title is one `p`, not a heading (`headings.spec.ts`'s outline is unchanged). It is under no
    `aria-hidden` ancestor and sits in `main > header` after the notes and before the strip
    (`[data-plank-strip]`).
  - From 768, main's accessibility tree holds its sentence exactly once. It holds none of it below
    768.
  - It is not a live region (no `aria-live`, `role=status` or `role=alert` on it or round it), so
    a swap isn't announced.
  - The strip and the face carry none of its words ("laid plank", "drawing plank", "The keel is
    his"). The live strip keeps saying the face's particulars (`stripSpeaks`, kept).
  - It adds no Tab stop and no link (B2.3's count is unchanged).
- **VA7 Decision 4's thin margins, in CI** (VA3 has the 40 px). A miss reverts the sprint.
  - **(a) The 1024 key.** At every split-form row, the column's last line box (the caption, the
    face's words and the key's rows) ends 1 px or more above the band's foot rule, and no two
    boxes in the column overlap.
    - It is read at rest and live, at the longest goal on record and the widest clock (sprint
      119's lesson).
    - The canvas leaves 3.3 px at 1024 × 768. Today has 24.3.
    - The column-form rows hold their 6 px or better too.
  - **(b) The sheer.** At every row from 1024, in Off and in settled Calm, the title's painted
    glyphs and its box are 4 px or more from the hull's painted ink (Ha's clearance, read as S4's
    `inkNear`) and from every plank number's glyphs. Every glyph lies inside `[data-plan]`.
    - The canvas has about 9 px over the sheer at 1024 × 768.
    - The tightest split row today is 1024 × 768, with 40.3 px from the band's top to the
      outline's top. Next is 1180 × 740, with 43.4.
- **VA8 What leaves.**
  - **The face's number:** no `[data-face-n]` in either form.
  - **The caption's sentence:** "His AI crew rebuilds it…" is gone at every window. The caption
    keeps "The Theseus is this site" and the since sentence, worded per form as Iris's frames have
    them: at 1440, "The Theseus is this site, each plank numbered for its sprint."; at 1366 and
    1024, "The Theseus is this site.".
  - **The command line:** no `[data-face-line]` while live, and no role line in the live strip's
    shown or read words, at any width. B4.16 stays unedited as the guard: with no
    `[data-face-line]` live, its clause proves no role line appears anywhere on `/`.
  - **What stays:** open's health line by its caps, and who is at work and when
    (`[data-face-signed]`).
- **VA9 Nothing else moves.**
  - At every HEIGHTS row, every box above the band and every contact link's foot equals today's
    default server to 0.5 px, at rest, live and open.
  - The feet: 868.2, 598.1, 751, 434.3, 649.9 and 558.5, plus 650.9 at 393 × 659, 519.4 at
    375 × 548 and 514.6 at 360 × 560 (`phones.mjs`, today).
  - Below 768 the strip's box, the door and the links are today's. The phone strip's shown words
    are unchanged; only its read-only command line goes (VA8).
- **VA10 Gap 5's rider.** At every split-form row, the band's top rule paints whole: no box covers
  it, where at 1024 the face's backdrop erased about 685 px. No shown text in the band or its
  column is cut: every line's glyphs lie inside its box, and an ellipsis comes after a whole glyph.

## The reads (not CI; each with its stop rule)

- **R1 The cold read (Quill, on the preview; a miss reverts Va).** On every cold load:
  - the role and employer within 2 s, at 1440 × 900 and 390 × 664;
  - "AI" in type of 16 px or more within 3 s at 1440 × 900;
  - the line never read before the role (eye order, and VA6's DOM order).
- **R2 The font rider (Quill, on the preview).** The name and the title paint in Sofia Sans Extra
  Condensed on every unthrottled cold load.
  - **The method:** 10 cold loads at each of 1440 × 900, 1366 × 625, 1024 × 768, 768 × 1024 and
    390 × 664 (the name only). Each load gets a new Playwright 1.64 browser context, unrouted, so
    Vercel's `Link` preload header arrives (each response is checked for it). The reader waits
    1.5 s after `load`, then reads CDP's `CSS.getPlatformFontsForNode` on `main h1` and on the
    title.
    - Loads are paced at least 3 s apart. A 403 is counted apart and re-run, never mixed into the
      share.
  - **Pass:** 50 of 50 for the name, and 40 of 40 for the title.
  - **Before** (production, 29 Dec, `fonts.mjs`, 8 loads a window): the name painted the display
    face on 38 of 40. It fell back to Liberation Sans once each at 1440 × 900 and 1366 × 625, and
    painted the display face on 8 of 8 at 1024, 768 and 390.
    - A second run at 1440 on the bare URL painted 8 of 8.
    - Then Vercel answered 403 to most loads, so that run is discarded.
  - **The method's power:** if the miss rate stayed at 5%, 50 of 50 would still happen 8% of the
    time. A pass is evidence, not proof.
  - **How to fix it** (preload, the face's descriptor, or another way) is Forge's call, within
    B1.10's one import and 86,016 B, B1.8's CLS 0 and E23. If the mechanism Forge picks can be
    seen on the suite's server, Probe pins it.
  - **A miss doesn't revert the title.** The rider goes back to Later with the measure. VA4 keeps
    the fallback's line counts whole.
- **R3 Iris** reads Va as better than production at every window from 768 (decision 4). 1440's
  9.25 against 9.2 is hers to read on Vb's branch, where the frame is whole.

## Budgets (with their checks)

| Budget | Check |
|---|---|
| 0 B of script on `/` outside the chunk: the title is server HTML, and its swap is in the chunk | B2.10 |
| The chunk: Va's share of the milestone's +3 KB gzip at most +300 B (sprint 131's I1 rewrite cost 32 B), from its size at Va's start | B3.6, re-recorded with the reason |
| `/`'s HTML: Va's share of the milestone's +3 KB at most +500 B by E23's gzip, net of the face's number and the caption's sentence. Also weighed as served on the preview, for the record | E23, re-recorded with the reason |
| CLS 0; the LCP element stays the h1 (by the canvas, the title has about half the h1's area at 1440) | K8, B1.8, V5; B1.9 and W6, kept |
| The contact links' feet, unmoved at every HEIGHTS row | VA9, with B1.1, FS2 and W11 |
| One line count per state per form, at the widest digits | VA4 |
| No WebGL frame for a swap of words alone; at most 8 draws a frame | V5; D1 |

## The kept checks (for Lens: keep, rewrite with the same assertions, or retire)

**The command line's retirement (point 6), clause by host test.** The reason is the same for every
row: sprint 130's gap 6. The live face lettered the crew's own Bash descriptions in a jury's first
window ("Quill: Collect the chunk sizes each sprint reported"), and today it letters "Locate the
Playwright package". Who is at work and when stay. Open's health line stays, because it says the
run's state ("PR #78 waits for the owner."), not an agent's command.

| Host | The clause | What happens to it |
|---|---|---|
| `e2e/face.ts` `faceFor` (the oracle; lines 149 to 189) | live `line` = the role form within the caps | Rewritten. Live `line` is null; open keeps the health line by the caps |
| `home-plank.spec.ts` S2 | "the agent's own line in its role form shown within 72 characters from 1366 and 51 at 1024, a line of 52 to 72 marked data-face-wide, and past its cap or with no line no shown line at all" | Retired, with gap 6's reason. Each answer shaped for the caps now asserts no `[data-face-line]` live. "Open's health line by the same caps" is kept |
| `pen-live.spec.ts` V1 | B is "another agent at work, another line", read by `seen("line") === face.lineAt(width)` | Kept, through the oracle. B still differs from A by its names |
| `e2e/face.ts` `stripSpeaks` (S2, V1) | "[data-face-line]'s shown text … once" | Kept. It holds empty live, and open keeps it |
| `live-layer.spec.ts` B4.16 | a role line only in `[data-face-line]`, and none in the strip that the face doesn't hold | Kept unedited. It becomes the retirement's guard |
| `home-plank-pencil.spec.ts` S4, `home-tally.spec.ts` D3 | the fixtures' `lineAtCap` role forms ("the face at its fullest") | Kept. The line is inert, and the fullest live face is now the longest goal, three names and the widest clock |

**The rest, from the plan's table** (a grep, not a run; Probe's mutant completes it):
- **Rewritten with the same assertions:**
  - `ship.ts` `CAPTION_FIRST`, and its readers F5, W9, B1.2, B1.5, B2.3, B5.4 and W6: the
    caption's words per form, as in VA8.
  - S1 and S3: the face's number gives way to the title's. The face's words and its one held box
    are kept.
  - S5: from 768 to 1023 the strip's boxed number is the title's. Below 768 S5 is unedited.
  - V2: the rest face's words, with the title.
  - FS4 and FS6.
  - W14 and W17: the 768 strip.
  - MK5: the face leaves 1024's flat place.
  - `newest-clear.spec.ts`.
  - E23: re-recorded.
- **Kept unedited, as guards that Va is `/`'s only change:**
  - B2.10, B1.10, B4.16, B4.23 and X7;
  - K1 to K6, K9 to K12, R3 and R5;
  - `crew-hull`, `crew-model`, `log-*`;
  - every phone check below 768: F2, F3, W8, PF and WK.
- **For Forge:**
  - `lib/model/mount.ts` (about line 3509) decides an open face's cross-fade by
    `closed.querySelector(".face-n").textContent`. With the number gone, read the face's
    `data-plank-n`. The guards are `laid-open-motion.spec.ts` (the Q series) and `every-face.spec.ts`
    X1.
  - The title's number is not a hull number: no `[data-n]` and no `plan-plank` class, or MK5 counts
    it.
- **For Iris and Forge:**
  - `/trials`' fit 2 (`lib/trials-fits.ts`) says "his newest plank's words stand a few pixels
    higher and nearer its number". If the face's number leaves where fit 2's query applies, its
    words need Iris's rewording. Re-read FS7 and T19.

## The contract mutant (point 7; Probe, running now)

A bare title on a scratch build, run against the unedited suite. The mutant adds the title in
`main > header` before the strip, placed by form, and cuts the face's number and the caption's
sentence. Nothing else changes.

**The reds I expect, from the plan's table:**
- **The caption's words:** F5, W9, B1.2, B1.5 and B5.4.
- **The face's number:** S1, S3 and V2, through the oracle's `dom.n`.
- **The header's order:** S5 ("after the notes, before the since line").
- **Geometry:** MK5, W14 and W17 (if the mutant places the 768 strip's form), and S4 and
  `newest-clear` (if the face's words stay where the number stood).
- **Bytes:** E23.

**Expected green, the guards:** B4.16 (the line still shows in a bare mutant), B2.10, B1.10, W6's
LCP, K8, X7, and every phone check.

**Probe's reds (from Probe's report, 29 Dec).** The run stopped at about 3.5 of 4 shards (load 18
on the machine, with Forge's runs beside it); CI's twelve shards on the build then read the whole
suite. v1 placed the title after `</header>`; v2 used Forge's markup in `.title-sky`, with the same
geometry at 1440, 1366, 1024 and 768.
- **Red on base too (not the change):** G3, keyboard › B2.9 in forced colours, headings › T28 (red
  in base CI on ecd21aa); keyboard's project-link focus, invariants › B2.9 axe, B4.17, MI7 and
  B3.3 (red or timed out on base under the same load).
- **Pinned, the build keeps them green:** B2.9 and B4.24 (the title's sizes are tokens); the
  clearances FS3, MK1 to MK3, D4, S4 (pencil and rest) and V5 at 1024; FS5's opened face; V1 and
  V2 through the swap's markup; Q6.
- **Rewritten or re-recorded, each in `retired.md`:** S1, S2 (gap 6's agent line retired), the
  V1, V3 and V5 line clauses, FS3's caption, F5, F6, W9, W11's two rows, X4/Z2, B1.1, B2.3, B1.6
  and E22 (read on the build: E22 and B1.1 were load, green in CI).
- **Not reached:** the rest of shard 4 (E23, B5.4, W6/W7, W14/W17, the trials fits) and v2's
  shard 1; CI on the build read them.

Every red is named here before the build: kept, rewritten with the same assertions, or retired with
its reason.

## Out of scope

- **Vb:** the keel's timber, its lettering, the 1440 and 1366 lifts, and the "Keel: his rules"
  label, which stays until Vb.
- **Vc:** the keel's record.
- **Vd:** the drawer, the Rules door, and any link on the title. In Va the title is no door, which
  keeps B2.3 and E22 unchanged.
- **Ve:** the unloft.
- **Phones:** any display line on a phone.
- **The foot's "Newest" line**, which goes in Vb.
- **Owner paths, and every edit to `content/`.**
