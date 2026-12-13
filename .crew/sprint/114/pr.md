## Sprint 114: Gd, a merge while you look

**Goal (roadmap, "Drawing now"):** a visitor on `/` from 1024 when the crew's run merges sees the
pencil plank ink into its seat and the record say one more, without a reload, matching what the
deploy that follows serves.

**Size:** M (the roadmap said S; decision 2). Pixel built, Probe wrote the checks first, Iris read
the running build. Contract: `.crew/sprint/114/contract.md`; decisions: `.crew/sprint/114/decisions.md`.

### What a visitor sees

- In Full, on the first resting answer whose sprint is the one the pencil was drawing (newer than
  every merged sprint, merged within the key's newest week), the plank washes from pencil to its
  week in its own seat over about 600 ms (37 frames, at most 4 draws), its number inks, and the
  copper pen and label go.
- The foot's count and "on the checks alone" go up by one, the foot reads the server's "Crew
  resting. Sprint N merged …", the key's newest row goes up by one, and a first visit's since
  sentences go up by one ("all 22" when the hull is all replaced). Each box is rewritten whole.
- Everything else is today's: other resting answers, down, stale, Off, Calm, below 1024, `/read`.

### Contract results (Probe's `e2e/home-merge.spec.ts`, I1–I4)

Each test compares against a real server render of the next deploy (the records plus sprint 999 as
merged), not hand-written strings.
- **I1 (checks 1 and 5):** 0 px off the next deploy's canvas at 1440, 1366 and 1024; the number
  0 px off in Full and Off; at most 4 draws a frame; 0 frames in the 2 s after. Red on 9487d3a by
  2,357 to 5,217 px.
- **I2 (check 2):** the count line, key rows, foot state line and first-visit since sentence equal
  the reference. Red on 9487d3a ("112 … 98" vs "113 … 99"; "12 of 12" vs "13 of 13"), and the
  since-sentence extension red on 4deb943 ("21 of the 22" vs "all 22").
- **I3 (check 3):** no ink for another sprint, down, stale, open-then-resting with no merge, a
  new-week merge, Off, Calm, 390 × 664, and `/read` asks nothing. Passes on main by design.
- **I4 (check 4):** CLS 0, nothing above the band moves, contact links stay, poll stops; red on
  main where Full after Off brought the pencil back.
- Pixel's run: I1–I4 pass; the 47 kept checks in home-tally, pen-live, home-pen, sheet-foot,
  live-layer, model-landing and ship-moment pass; `pnpm verify` passes (also run by Atlas on adae20b).

### Kept checks changed (for Lens)

- **B4.23** (`e2e/live-layer.spec.ts`): the per-sprint pin moves from Gc's +600 B over 184,213 B to
  Gd's +239 B over 184,811 B. The milestone's +4,096 B is unchanged.
- **G7** (`e2e/ship-moment.spec.ts`): its limit over Ga's base takes Gd's 239 B (4,286 B), as
  sprints 112 and 113 added theirs. Its Fb limit is unchanged.
- **The new spec's `test.skip` under `PLAYWRIGHT_BASE_URL`** (`e2e/home-merge.spec.ts`): the suite's
  standard guard for a run against a deployed site, as in `pen-live.spec.ts` and
  `home-tally.spec.ts`. I1 to I4 need this checkout's build, served from copies pointed at the
  fixture server, so they can't run against a deployment. CI never sets the variable, so it skips
  nothing there.
- **I4's CLS** (`e2e/home-merge.spec.ts`, the new spec, narrowing its own window to the contract's):
  - **What changed.** Check 4 says "CLS 0" of the ink, so I4 now sums the layout shifts from just
    before the merge's answer is served to after the ink settles, plus 2 s (the recorder's sum
    after, less the sum before). It used to count from load.
  - **Why.** CI on c7557db failed I4 on a shift at load, not the ink's: 0.00014480 at 1366 × 625
    and 0.00019975 at 1024 × 768. Ga's leader moves at seat 6.0, where the close-out's retro puts
    the pencil (decision 20).
  - **Evidence.** I4 passes on c7557db's code. The through-the-ink sum is 0 at all three windows,
    with the same load values beside it. A mutant that adds 12 px of padding to the key's caption
    as 999 inks fails I4 on this clause alone: 0.00020, 0.00032 and 0.00046.
  - **Follow-up.** Ga's load-time shift is a named follow-up; the contract's CLS for Gd holds.

### Costs

- 3D chunk 185,040 B gzip -9, +229 B of the 239 B share (milestone at 4,086 of 4,096), after fix round 1. Gd's own
  code costs about 660 B. The difference is paid by moving nine GLSL comment lines out of
  `stage.ts`'s shader strings into TS comments and setting the shader text flush left (decision 14).
- 0 B of script on `/` outside the chunk; the down HTML unchanged (E23, B4.20).

### Rides along (Lens's nits on Gc)

- `plan-give` stands a give-way number in its plank from 768 to 1023 (live/open HTML only).
- The aft lead-out only where a plank has no underside.
- The pencil's slots are read once per settle.

### Iris

Changes on 4deb943: 9.0 at 1440 against production's 8.5, with every hard gate passing. She had one
must (the since sentence disagreed with the next deploy) and one should (the 208 ms wash was too
quick to see). Both are built in adae20b. She would ship with the must in.

### Named exceptions

- A merge in a new UTC week stays pencil until reload: the next deploy re-washes every plank and
  re-folds the key (decision 10).
- The merge counts "on the checks alone": the answer can't tell the owner's own call (decision 11).
- A returning visitor's since sentence stays one short until reload (decision 16).
- If the resting answer carried no `mergedAt`, Gd would not ink; the route sends it.
- The revision block (Lens's Important on caffdb4, fix round 1): after the ink it drops the pencil
  row and the legend's pencil and copper items and reads "All M + 1 revisions", but N's merged row
  appears only on reload. The deploy builds that row from N's retro (goal, signatures), which the
  answer doesn't carry, so writing it would guess (decisions 17 and 18, Atlas's ruling 19).

### Lens's notes on caffdb4

- **Important, the revision block:** built as above.
- **Off's give-way numbers after a rest (pre-existing):** taken, CSS only, 0 chunk bytes; D4's sweep green.
- **Focus on the foot's Log link, and the caption's height at windows between the pinned ones:**
  not taken; each costs 50 to 60 B against 10 B left. Both once a visit; the deploy sets the shorter
  caption too (decision 17). They ride with the next sprint that touches `pen-live.ts`.
- **The new spec's `test.skip`:** the suite's deploy guard, named under "Kept checks changed".

### Lens: ship on a436759

Six nits, none Important; they ride with the next sprint in `pen-live.ts` (`ROADMAP.md`, Gd's
"Left open"): the revision block's rest line isn't written after the ink (it contradicts nothing,
the foot says it); an ink can land mid-loft or mid-replay on a stale live page served between a
merge and its deploy (traced, untested: I1 to I4 ink a settled tab); "Crew resting." stays under a
live label when the rest line has no sprint; `[data-key]`'s removal should be scoped to the block;
a visitor who watched N ink hears on their next visit that N was replaced (`theseus:seen`, Iris's
call); and this description was stale, now synced.

### Not verified

A real GPU's pacing; Safari (needs 16.4+ for `:has()` and lookbehind) and Firefox; production's
real merge path, which the next merge of a sprint while someone watches will show; an ink on a page
served stale between a merge and its deploy (Lens's nit).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvZUEGvnVtGLcZPeCty
