# Sprint 119: any plank opens by its address (Hb1)

**Size M. Forge builds, Pixel takes the chunk's press, Probe writes the checks, Iris gives the
direction and reads the build, and Lens reviews.** It starts after the cold read passed
(`cold-read.md`).

## The split

The plan's Hb (`.crew/sprint/116/plan.md`, "Hb") holds four things, each of which Ha's size would
make a sprint:
- the 22 faces in the HTML with `:target`;
- the presses moved to `#N`;
- the phone's door over the ship;
- a scripted keyboard walk.

Ha took seven review rounds for one face. So Hb ships as two pull requests, and each leaves `/`
whole:
- **Hb1 (this sprint):** any plank opens by its address, at every width, without script. That
  covers every face, the steps between them, the presses, and one keyboard door from 1024.
- **Hb2 (next):** the phone's door (the ship and the strip as one 44 px target) and, with script,
  the hull as one Tab stop with arrows, Escape, focus return and steps that replace their history
  entry.

The steps ("‹ 113", "Its record", "Put it back", "115 ›") are plain links inside each face, so
they come in Hb1, at every width.

## The outcome

A visitor who presses any merged plank on `/`, on the 3D hull, on the 2D sheet or through a link
to `/#107`, stays on `/`. That plank's face opens over the band with:
- its number and goal;
- who drew, checked and tested it, and how it merged;
- when it was laid;
- the first thing that went wrong;
- its record, the planks either side, and "Put it back".

Back closes it. It works with script off, without WebGL and on a phone. Today a press leaves `/`
for a 22,592 B page (Ed's gap 4), and during a run nothing in the first window says who approved
any merged plank (`cold-read.md`, point 1).

## Rules both the page and Probe's oracle follow (brief both word for word)

1. **Which planks have a face.** Every merged plank aboard (22 at rest, 21 while the pencil holds
   a seat), from the build's records alone (B4.20 unedited).
   - The pencil, an original, and a plank no longer aboard have no face. `/#N` for any of them,
     or for junk, shows `/` closed.
   - **If all of them overrun the HTML budget below,** the oldest planks lose their faces first.
     At least the newest 8 keep theirs. A plank without a face keeps its press to `/log/N`. The PR
     states the count.
2. **The words.**
   - Number, goal, `Drawn · Checked · Tested` and how it merged come from `signatures()`
     (`components/revisions.tsx`), as Ha's face reads them.
   - "Laid <day>, <HH:MM> UTC" appears only where the plank has a `merge.json`.
   - "Went wrong" is the retro's first `wentWrong.what` (the Owner's pick, decision 6), left out
     when there is none.
   - No word is the crew's own.
3. **The steps** go to the planks aboard immediately before and after in merge order, which is
   `data-merged`'s order with the undated newest last.
   - The first face has no "‹" step, and the last has no "›".
   - Each step is a link to `#N`, and "Its record" to `/log/N`.
   - "Put it back" closes the face without scrolling the page.
4. **The open faces take hooks of their own.** Ha's `[data-plank-face]`, `[data-face-form]` and
   `[data-plank-strip]` stay unique to the closed face, so S1 to S6 and V1 to V5 read what they
   read today.
5. **Open faces sit outside every `aria-hidden` ancestor,** so their words and links are in the
   accessibility tree when shown. Hidden faces give no Tab stop and no tree node (STATE.md,
   Contracts: say where screen readers hear words placed in a drawing).

## The checks (prefix X, unused in `e2e/`; every one red on main)

1. **X1, every address opens its face.**
   - **Where:** scripts off, and in Off with WebGL refused, at 1440 × 900, 1366 × 625,
     1024 × 768, 390 × 664 and 320 × 568, on the default server.
   - **What:** for each plank with a face (the oracle, rule 1), a load of `/#N` shows exactly
     one open face, N's. Its words equal `/log/N`'s (rule 2). Its steps and "Its record" follow
     rule 3. `/#N` for the pencil (live fixture), an original, a plank no longer aboard and
     `#abc` shows no face.
   - **Shown by:** Probe's sweep, with screenshots of 107's face at 1440 and 390 for Iris.
2. **X2, a press opens it in place, and one Back closes it.**
   - **Where:** at 1440 × 900 and 390 × 664 (touch), in Full at rest and in Off, on E22's three
     named planks.
   - **The press:** the URL becomes `/#N` with no new document (one navigation entry), and N's
     face shows within 100 ms of the release. One Back shows `/` closed, with every box as it was
     before the press to 0.5 px and `scrollY` unchanged.
   - **The other ways out:** "Put it back" closes it the same way. "115 ›" opens 115's face, and
     Back returns to the face before it.
   - **Unchanged:** Cmd, Ctrl, Shift or the middle button opens `/log/N` in a new tab, as today.
     A press on the pencil or an original opens nothing.
3. **X3, a shared address lands still.**
   - **Where:** a cold load of `/#N`, for the newest and oldest planks with faces, at the five
     windows.
   - **What:** `scrollY` is 0. The h1 and every contact link are in the first window, and the
     face is wholly in it. CLS is 0 over load plus 2 s (plan Q6, `scroll-margin-top`).
4. **X4, opening moves nothing else.**
   - **Where:** with any face open, at the five windows, H10's 1380 to 1440 × 900 sweep and W8's
     phone windows.
   - **What:** every contact link, every box above the band and `[data-plan]`'s box equal the
     closed page's to 0.5 px.
   - **Below 1024:** the open face fits the band and strip's place. At 320 × 568 its four controls
     are 44 px and wholly in the window.
   - **Closed:** `/`'s boxes equal Ha's at every pinned window, so `/trials`' sweep and words
     stay unedited.
5. **X5, the keyboard and screen readers, without script.**
   - **The door:** from 1024, one new Tab stop opens the shown plank's face. It falls between
     the key plan's fifth note and the foot's link to `/log` (B2.3: 38).
   - **After it:** the next Tab lands on the open face's first link. A screen reader hears the
     face's number, goal, signatures and "went wrong" (rule 5).
   - **Hidden faces:** none of their links is a Tab stop.
   - **Hard gates:** axe is clean with a face open at 1440 and 390. Every link in a face is at
     least 24 px from 1024 and 44 px below it. The focus ring is whole.
6. **X6, the costs.**
   - **Script:** 0 B on `/` outside the 3D chunk (B2.10 unedited).
   - **The chunk:** at most +256 B gzip -9 over Ha's 184,781 (G7's method).
   - **Paint:** LCP is still text in `main`, and CLS is 0 across open and close.
   - **Type:** every new word is at least 13 px and 4.5:1 in both schemes (dark labels
     `#b9c2c5`).
7. **X7, one boxed number (the rider).** Lens's nit at `lib/model/pen-live.ts:442`.
   - **The sequence:** the feed answers live on N, then live without a run number, then live on
     N again, then resting.
   - **What:** after each answer at most one hull number carries `data-boxed`, the one the face
     shows (Probe can grow V1 or S2 rather than add a test).

## Budgets

- **`/`'s HTML.** Read on the default server with today's records (22 aboard), as served gzip by
  E23's method, against the same read of Ha's merged base.
  - Hb1 may add at most 4,096 B. That leaves 612 B of the milestone's 6 KB for Hb2 and Hc: Ha
    took 1,436 B on E23's read.
  - The plan's 22 faces weighed 2,814 B gzip once, so they will be close counted twice. Rule 1's
    cut applies before the budget bends.
  - E23's early-site pin is re-recorded with this reason and the measured figure.
- **The chunk:** Hb1 +256 B of the milestone's +3 KB. Hb2 and Hc share the rest, which stays
  under the 250,000 B cap.
- **The suite:** its count stays a multiple of 4. New checks go inside the tests this sprint
  rewrites where they can, and every shard stays under 27 minutes (on 30164cc they ran 25.2,
  21.8, 23.8 and 26.2).

## Iris's calls (her answers go in `.crew/sprint/119/direction.md`; Forge builds to them)

- **A. The open face at 1366 and at 1024 to 1365.** Only 1440 is drawn (plan Q7).
- **B. 768 to 1023:** the phone rule or her own placement (decision 6's ride-along).
- **C. The phone's 122 px face:** where "went wrong" sits, and the phone's lost sentence.
- **D. The no-script open face:**
  - the 2D seat open by `:has(:target)`;
  - the knockout where the face crosses the veiled 2D planks;
  - the 0.55 veil over the canvas in Full;
  - how the open plank's hull number is marked.
- **E. The door from 1024:**
  - where X5's Tab stop sits and how it shows (on the face's number, or a link shown on focus);
  - whether the closed face takes a pointer.
  - If the door is the number inside the closed face, S1's "no link or Tab stop in it" is
    narrowed to that one link, which has to sit outside `aria-hidden` (rule 5).
- **F. Strakes on the open faces.** In the HTML, only the shown plank's strake fits. In Full the
  chunk may draw the rest (inside Hb1's 256 B, else in Hc), or open faces carry none.
- **G. Her Ha items that touch the face** (`.crew/sprint/118/decisions.md` 6 and 14):
  - the 2D station lines' 1 px nubs under the flat form;
  - one 18 px pitch;
  - the strake's number on its face from 1366;
  - the lettered strake;
  - the dark chip.

  She says which ride Hb1. The settle crossfade is motion, so it is Hc's.

## Kept checks this touches

The plan's "Hb", "Touches" list is narrowed to Hb1, with the edit for each. Every rewrite keeps
its assertions' strength and is named in the PR for Lens.
- **E22** (`ship-moment.spec.ts`), rewritten. It keeps the same three planks, modes, windows and
  touch drag. The press now lands on `/#N` with N's face shown, still with no new document and no
  script fetched. The pencil and original still go nowhere. Its last clause (nothing in
  `[data-plan]` or `[data-model]` is a Tab stop or a link outside `aria-hidden`) stays unedited,
  which rule 5 allows. The reason is Ed's gap 4.
- **The Off press link's matcher** (`href` `^/log/(\d+)$`, `tabindex=-1`, an `aria-hidden`
  ancestor, wrapping `path[data-plank][data-sprint=N]`) reads `^#(\d+)$` on `/` with the same
  rule. It sits in:
  - B2.9 (`invariants.spec.ts:193`, the essential exception);
  - `keyboard.spec.ts:224` (the skip link's next stop), `:269` and `:412` ("Tab visits every
    link");
  - B4.17 (`live-layer.spec.ts:898`);
  - B1.4 (`plan.spec.ts:682`) and C9 (`plan.spec.ts:1587`);
  - `e2e/plan.ts:175`'s `readPlan`;
  - `sheet.spec.ts:1862` (B1.6's hover read).

  `/log`'s and the yard's presses keep `/log/N`, and their specs (`log-press`, `log-hand`,
  `log-yard`, `log-pick`) stay unedited.
- **B2.3** (`keyboard.spec.ts`): 37 becomes 38, with X5's stop named in its place. So does
  `tabUntil`'s default bound (`keyboard.spec.ts:80`).
- **S1:** unedited, unless Iris's call E puts the door in the closed face.
- **S2 to S6 and V1 to V5:** unedited (rule 4). V1 or S2 may host X7.
- **G7 and E23:** the chunk share, and E23 re-recorded (Budgets).
- **B2.10:** 0 B, unedited.
- **Kept, unedited, with X4's reads on top:**
  - H9 and H10 (`home-door.spec.ts`);
  - W2, W3, W8 and F2;
  - B4.20;
  - B3.13, since Hb1 adds no door over the canvas;
  - `/trials`' T4 sweep.

**Probe's contract mutant comes before the build** (STATE.md, Contracts). It is a scratch build
with:
- bare open faces with fixed words outside `[data-plan]`, shown by `:target`;
- the 2D links pointing to `#N`;
- `sheetUp` assigning `#N`;
- an unstyled door link from 1024.

He runs the unedited suite and appends every red below as "Reds named before the build". The list
above is where I expect them, not a fence.

## Out of scope

- **Hb2:**
  - the ship and strip as the phone's door;
  - with script: the hull as one Tab stop, the arrows, Escape, focus return, and steps that replace
    their history entry (in Hb1 each step is a history entry);
  - B3.13's drag over the door.
- **Hc:**
  - the unloft and the put-back motion;
  - the 3D's open seat;
  - the proud cue;
  - Calm's fade and Off's cut;
  - the settle crossfade.

  Hb1 opens and closes as a cut in every mode.
- **Not in the milestone:** faces for planks no longer aboard, `/read` and `/log`.
- **Hd:** the demo.

## Stop rule

Hb1 reverts if a fact can't be got back with one Back, or a face's fact differs from `/log/N`'s
(`ROADMAP.md`).

## Reds named before the build

(Probe appends them here.)

**Probe's bare mutant.** It was built from 9456c72 with the contract's bare change:
- 22 hidden faces outside `[data-plan]` (number, goal, three cells and four links), shown by
  `:target`;
- the 2D links to `#N`;
- `sheetUp` assigning `#N`;
- an unstyled door from 1024, sr-only until focused, placed between the key plan and the foot
  record.

I ran the unedited specs that load `/`: 283 tests in 41 files, plus E22 and G7. I didn't run the
`/log`, `/crew` and `/trials` chart specs, or the model, replay and moment pixel specs, which the
change doesn't touch. Every red is listed with its edit. Each one marked *edited* is on
`probe/119`.

**Named by the contract:**
1. **B2.9's targets** (`invariants.spec.ts:177`): the press matcher at :193. *Edited*, `^(?:#|/log/)(\d+)$`.
2. **The skip link's next stop** (`keyboard.spec.ts:186`): the matcher at :226. *Edited.*
3. **"Tab visits every link"** (`keyboard.spec.ts:253`): the matchers at :271 and :409. *Edited.*
4. **B2.3** (`keyboard.spec.ts:541`): 37 becomes 38, with the door after the fifth note and before
   the foot's `/log`. *Edited.*
5. **B4.17** (`live-layer.spec.ts:802`): the hover loop timed out on `a[href="#101"]` (the matcher
   at :900). *Edited.*
6. **B1.4** (`plan.spec.ts`): the matcher at :682, which gave 44 focusables and 20 planks hit at 320
   and 390. *Edited.* C9 (`plan.spec.ts:1587`): 46 links in the drawing. *Edited.* `readPlan`
   (`plan.ts:175`). *Edited.*
7. **B1.6 × 2** (`sheet.spec.ts`): the matchers at :1864 (25 links "not underlined") and :1923 (the
   hover loop timed out). *Edited.*
8. **E22** (`ship-moment.spec.ts`): a press went "nothing" where `/log/N` was wanted. *Rewritten*
   as X2.
9. **G7's E23**: the early site's `/` +2,864 B gzip over the pin, on bare faces. *Re-recorded from
   Forge's build.*

**Not named by the contract:**
10. **"Forced colors keep exactly one ring"** (`keyboard.spec.ts:492`): `tabUntil`'s default bound,
    37, no longer reaches Contact. *Edited* to 38.
11. **B4.24** (`live-layer.spec.ts`, the sweeps): "the foot's link to /log right after the key
    plan's last link" and the /crew link's place. *Edited:* the door (`#<n>`) is right after the
    systems, the foot's link one later, and the offsets go from 2 to 3.
12. **B4.49** (`crew-replay-home.spec.ts:138`): the replay link's Tab place. *Edited:* the door
    between the systems and the foot's `/log`, so the order is [3, 1, 1].
13. **F7** (`phone-ship.spec.ts`):
    - Tab stops besides the notes at 1440 × 900 go from 34 to 35. *Edited.*
    - Main's children in order at 390 and 320 gain the mutant's wrapper. That edit follows Forge's
      DOM: if the open faces add a child to `main`, MAIN_CHILDREN gains it, with this reason.
14. **W10** (`phone-window.spec.ts`): the Tab walk from the first contact link to the Log link at
    1024 and 1440. *Edited:* one more stop from 1024, whose href is read as `#<n>`.
15. **B2.7** (`read.spec.ts`), on `/` in print: 68 "facts hidden", the closed faces' lines. *Edited:*
    `[data-open-face]` is excluded, since the faces are hidden on screen until opened, as on paper,
    and X1 reads each one open.
16. **B2.9's "each section a region named by its heading"** (`invariants.spec.ts:229`): timed out
    on the mutant's heading-less `<section>` faces. *No edit:* a face is not a `section`, or it is
    named by a heading.
17. **B1.1** (`sheet.spec.ts`): text above or left of the h1 at four desk windows. The cause is the
    mutant's door, absolutely placed at the sheet's top left. *No edit:* it holds if the door sits
    in the band over the closed face's number (decisions.md 4). Re-read on the build.
18. **S4 in pencil** (`home-plank-pencil.spec.ts`), at 1366 × 625 in Off: 1 hull pixel within 4 px
    of the face's ink, at 1115.5, 361.5.
    - It reproduces for seats 5.0 and 0.0 (sprints 108 and 110 in pencil). It is borderline for 5.1
      and 1.1, red once and green on a rerun.
    - All three S4 tests are green on head, run on the same machine.
    - I didn't find the cause in the mutant's markup. *No edit:* re-read on Forge's build before
      anything is changed.

**Red on head too, so not the mutant's:** B2.9 axe in light and dark (`invariants.spec.ts:92`)
timed out at 90 s in `AxeBuilder.analyze` on this loaded machine, on head and on the mutant alike.
