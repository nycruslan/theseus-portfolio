# Roadmap

Quill keeps this roadmap in milestones: an outcome the owner can see, built as a sequence of
sprints, each one pull request that leaves the site whole. Atlas takes the current milestone's next
sprint, unless the owner set the goal, and at the close-out ticks it with its sprint and PR. Small
fixes and follow-ups ride along with the sprint that touches the same code.

## Next: The keel is his

A visitor who lands on `/` reads, at a glance and with no press, who builds the ship and what
holds them. Every plank is replaced by his AI crew; the keel, his rules, stays.
- **From 768, at rest:**
  - **A title in the name's face** says it from the record: "His AI crew laid plank 130. The keel
    is his." During a run it reads "His AI crew is drawing plank 131. The keel is his."
    - The number is boxed as the hull boxes it: in ink at rest, in a dashed pencil box live.
    - It is 48 px on one line at 1440 × 900, 40 px on two lines at 1366 × 625 (broken before "The
      keel is his."), 40 px on one line at 1024 × 768 and 32 px in the strip at 768.
    - The face's big grey number goes, since the title carries it, and the face's goal and
      signature stay at text size.
    - The caption keeps "The Theseus is this site" and the since count at 13 px. Its "His AI crew
      rebuilds it…" sentence goes, because the title says it.
    - The crew's command line leaves `/`. Who is at work, and when, stay.
  - **The keel is drawn as its own timber** below the planking, in ink and with no week wash,
    because it is the one timber the crew never replaces.
  - **The keel is lettered with his first rule** at 16 px: "His rules: nothing merges until the
    tests, his gate and Lens pass."
  - **Then its record, from GitHub:** "Lens sent back 13 of these 22 planks, 41 times."
    - At 1440 and in Off it is whole.
    - At 1366 it is short ("13 of 22 sent back, 41 times.").
    - At 1024 the keel carries rule 1 only, and the count lives in the open keel.
  - The count moves with the merges: on 20 Dec it would have read 10 planks and 34 times.
- **On phones, today's frame plus the keel (decision 4):**
  - The keel is drawn in ink on the cropped hull, but not lettered there.
  - A "Rules" door sits left of "Open". It is a 44 px target at 390 × 664; at 320 × 568 it takes
    the end of the second row at 24 px.
  - No display line this milestone. A 26 px line costs 11 px, and at 320 the contact links have
    9.5 px to spare.
  - Nothing is worse than production: every contact link stays where it is, and the score holds.
- **On a press** (the keel's words, the Rules door, or "the checks alone" on a face):
  - `/#keel` opens as a drawer over the band's sky, whose foot is the keel lying flat. It is server
    HTML, opened by `:target`, so it needs no script. The hull veils.
  - Each rule gives its sentence (quoted from `lib/keel.ts`), its enforcer and its record:
    - rule 1: GitHub's count;
    - rule 2: "14 sprints waited for him, none since 31 Oct.";
    - rule 3: "His facts changed only in his own pull requests.";
    - rules 5 and 6 are labelled "Guidance only".
  - A link goes to `/crew#keel` for the quotes.
  - **Pressing rule 1's record marks its planks** as "129 ×9": the number in ink over a film chip,
    never boxed, since a box means the newest. At 1440 the drawer holds all six rules. At 1366 and
    1024 it folds to the pressed rule, with "All six rules" one press back.
  - **In Full the keel lifts out and lies flat,** as a plank does. Calm fades it and Off cuts it.

**Today (28 Dec):**
- **Belief 2's "AI" is only ever 13 px.** At all six windows, every painted line saying the crew is
  AI is 13 px. Sprint 130's demo found this as gap 4.
  - From 1024 these are the caption (y 400 at 1440), the live face and the foot's "129 sprints
    merged by AI agents" (y 836).
  - At 768 and on phones it is the strip's "his AI crew replaced" (y 586 at 390).
  - The only larger "AI" is the role, at 18 to 21 px.
- **13 px carries most of the first window:** 75% of the characters painted in view at 1440 × 900,
  76% at 1366 × 625, 78% at 1024 × 768 and 67% at 390 × 664. Iris measured 62% to 79% across her
  windows.
- **Nothing in view says what stops the agents.** The face and the foot say "on the checks alone",
  and the first place that says what the checks are is the revisions key, at y 1147 at 1440 and
  y 1733 at 390.
  - "Keel: his rules" is a 13 px label, not a link, and has no box below 1024.
  - The rules start on `/crew` at y 1231 at 1440.
- **The record**, from GitHub's `lens` check runs counted by title, for the 22 aboard (sprints 109
  to 130, #191 to #219):
  - "Lens: changes" on 13 planks, 41 runs;
  - the 14 "on his own call" are sprints 1 to 36, the last merged 31 Oct, and the 94 since went
    on the checks alone;
  - `content/` changed only in the seed, #25 and #98, all the owner's own.
- **Iris's scores for production:** 9.0 at 1440 × 900, 8.9 at 1366, 8.7 at 1024 and 768, 8.4 at
  390 and 8.0 at 320.

**What it serves:**
- **Belief 2 in seconds.** That AI agents build the site is said at a size that is read, not
  found, and from the record, so it moves with every merge. So does what stops them, the first
  question a board asks about agentic AI.
- **His judgment, visible.** His first Note reads "Human checkpoint on irreversible writes, never
  on reads", and the crew he directs runs on the same line. The page shows both as facts and never
  writes the parallel as copy.
- **The brand's idea, finished.** A ship whose every plank is replaced stays itself by its keel.
- **Belief 3:** the first window gets a hierarchy (name, then the crew's line in the name's face,
  then the ship, then its rules), and the keel gives the hull a base.
- **Principles 2 and 3:** every count comes from GitHub or the merge records, not the retros, so
  none needs an Owner's pick.
- **Principle 4:** one new moment, the keel coming out.
- **Belief 1:** no box above the band moves, and every contact link stays where it is.

**Where it came from:** Quill and Iris proposed without reading each other
(`.crew/sprint/131/decisions.md` 2).
- **Quill's "The keel is his"** (`proposal-quill.md`) was chosen. It carries Iris's change and adds
  what nothing on `/` says. It reshapes "His rules, opened" (sprint 123, decision 5), which this
  milestone absorbs, so that both halves are seen at rest.
- **From Iris's "Full voice"** (`proposal-iris.md`) come the title taken from the record, her
  hierarchy and stop rules, and the font rider.
- **The canvas:** https://claude.ai/artifact/UqyxsEwCqeSPYGvsfuw75y (`direction-iris.md`, frames in
  `.crew/sprint/131/design/`).
  - It passes from 768: 9.25 at 1440 × 900, 9.1 at 1366, 9.0 at 1024 and 8.9 at 768.
  - It governs where it differs from the proposals (decision 4).
  - Phones got the smaller promise above, because decision 3's phone rules could never hold
    together (decision 4).
- **The plan** is `.crew/sprint/131/plan.md`: each sprint's kept checks by spec file, and what
  Va's contract must settle.

**The stop rules:**
- **On the canvas (decisions 3 and 4): passed from 768.** Phones are held to "no worse than
  production".
- **The thin margins are re-measured in CI by the sprint that builds each one, and a miss reverts
  that sprint:**
  - the line's 40 px against 39 at 1366 and 1024 (Va);
  - 1440's score of 9.25 against 9.2 (Vb, when the frame is whole);
  - the keel's 5.6 px clearance from 115 at 1024 against Ha's 4 (Vb);
  - 1024's key at 3.3 px above the band's rule and the title about 9 px over the sheer (Va);
  - the 1366 bow tip at 4.7 px under the band's top rule (Vb).
- **Va reverts** unless Quill's cold read finds, on every load:
  - the role and employer within 2 s, at 1440 and 390;
  - "built by AI" in type of 16 px or more within 3 s, at 1440 (phones get no line);
  - the line not read before the role.

  Va also beats production at every window from 768 on Iris's read, since the 9.2 is held when
  the frame is whole, in Vb.
- **Each state's form holds one line count at every window,** at the widest digits.
- **A count prints only if it equals Probe's oracle** from GitHub's check runs. Otherwise the keel
  carries rule 1's words alone. A guidance-only rule never appears at rest.
- **Phones:**
  - the contact links' foot stays at 649.9 at 390 × 664 and 558.5 at 320 × 568;
  - nothing is added above them at 375 × 548 or 360 × 560 (Iris's point);
  - the frame scores no less than production.
- **The marks are cut** if 13 marked planks read as texture, as sprint 117 saw at 15.
- **The unloft is cut** if it goes over the chunk budget, reads as a flip card, or delays the loft
  or the replay by a frame. The keel then opens flat, as Vd leaves it.

**Budgets:**
- 0 B of script on `/` outside the 3D chunk (B2.10).
- The chunk at most +3 KB gzip across the milestone, for the keel's mesh and its unloft, from its
  size at Va's start (192,415 B after Ld; cap 250,000), with no override.
- The keel is one draw, within at most 8 a frame.
- `/`'s HTML at most +3 KB by E23's gzip across the milestone, for the title, the lettering and the
  open keel in both forms. E23 is re-recorded with each reason. On 28 Dec the live render served
  34,069 B brotli.
- CLS 0, the LCP element still text, INP at most 200 ms on the slow profile, and a visible answer
  within 100 ms of a press.
- The contact links' foot doesn't move at any window: 868.2 at 1440 × 900, 598.1 at 1366 × 625,
  751 at 1024 × 768, 434.3 at 768 × 1024, 649.9 at 390 × 664 and 558.5 at 320 × 568.

No sprint touches an owner path or edits `content/`, or needs an owner answer to start.
- The rules' words are quoted from his files, which `lib/keel.ts` already reads at build.
- `merge-record.mjs` and the `merge.json` records are under `.crew/sprint/`, which CODEOWNERS
  leaves to the crew.
- The direction itself is the Owner's pick, with the canvas link (decision 5). The build starts on
  it, and the owner may pick another.

- [x] Sprint 131 (L, #220, notes only): the two proposals and Atlas's choice; Iris's canvas; Quill's
  plan.
- [x] Va (M, Forge; sprint 132, #221): The title. The crew's line in the name's face from 768, from the record, in
  each form and in the live swap, in place of the face's number and the caption's sentence. The
  crew's command line leaves `/`. Probe picks the checks' prefix.
  - Rider (decision 2): the name and the title paint in the display face on cold loads (2 of 9
    painted the fallback).
  - Rider (Later): at 1024 × 768 the face clips its goal's last glyph and erases the band's top
    rule. The title takes that place.
  - Left open: the display face's cold loads on Vercel's edge (Vf; the local read passed 50 of 50
    but can't test `display: optional`). Split's face says when the plank was laid, and the foot
    carries how it merged until Vb (`.crew/sprint/132/decisions.md` 12, 13).
- [ ] Vb (M, Forge with Pixel): The keel. The timber is drawn below the planking, as a path in the
  2D sheet and one mesh in the 3D, and lettered with rule 1 in each form. The hull rises 22 px at
  1440 and 5 px at 1366 by `top` and `bottom`, never a transform. On phones the timber is drawn but
  not lettered.
- [ ] Vc (M, Forge; Probe's oracle): The keel's record.
  - `merge-record.mjs` records each PR's `lens` run titles, backfilled for the 22 aboard.
  - The keel letters the count at rest from the committed records, so the build calls no API.
- [ ] Vd (M, Forge): The keel opens. `/#keel` is the drawer, with its doors: the keel's words, the
  phone's Rules door and "the checks alone". It shows the rules, their enforcers and their records,
  and rule 1's marks with `:has(:target)`, folded at 1366 and 1024. If the contract counts more
  than three mechanisms, the marks become a sprint of their own.
- [ ] Ve (M, Pixel): The keel comes out. The keel's unloft in the chunk; Calm fades it and Off cuts
  it. Riders from Later, in the same labels code:
  - live on a phone, the newest plank's boxed number is cut by the band's edge;
  - a phone's first 5 s are mid-replay, with a number no longer aboard;
  - the 3D leaders of 6.0 and 6.1.
- [ ] Vf (S, Quill): The demo. Cold reads at the six windows, at rest and live, first visits and
  returns, with and without script, and the count read against GitHub.

## Finished: Full size

A visitor who lands on `/` finds the ship drawn full size: bigger than the sheet, as a loft floor
holds a hull, under the same title block.
- **From 768, at rest:**
  - The whole hull takes the band, turned at its rest pose: 1204 × 335 px painted at 1440 × 900
    against today's 838 × 211 painted (the table below gives the drawing's box), about 2× the area at every desktop window (Iris's canvas, decision 7).
  - Each plank carries its number at 16 px and the agent who drew it, in the number's ink:
    `117 Forge`.
  - The full signature (drawn, checked, tested, how it merged, when laid) stays on the newest
    plank's face.
  - The title block keeps its words in production's compact form, the one 1440 × 899 already
    shows.
- **On phones, the record sets the frame.** The hull is drawn 1.5× and cropped: the newest seat is
  in frame at rest, and the pencil seat during a run, so every merge moves it.
- **The model is lit as the white card the owner approved:** a lit lap edge under each seam and
  the hull's soft shadow on the film. The plank faces keep the week washes, which shading would
  stop sorting (decision 7).

  It is daylight on paper, in both schemes.
- **The loft, once a visit and skippable.** The first frame is the full-size lines plan, and on
  its own 2.4 s clock the loft lifts it into the card hull. Where it doesn't play, the settled
  frame fades in. (The move in was absorbed by La and Lb2: frame 1 is already full size at the
  seat the crew last worked, sprint 129 decision 5.)
- **On phones the rest of the ship is a pan away:** a swipe moves the band, a step pans before a
  plank opens, and without script the band scrolls sideways in CSS. The ship stays the door, and
  every contact link stays in the window.
- **Calm** fades. **Reduced motion, Off and no WebGL** show a composed still of the same frame,
  lettered in the server's HTML.

**Today (20 Dec):**
- **The hull is a thumbnail of itself:**

  | Window | Hull's box | Share of window |
  |---|---|---|
  | 1440 × 900 | 1003 × 190 | 14.7% |
  | 1366 × 625 | 758 × 143 | 12.7% |
  | 1024 × 768 | 625 × 118 | 9.4% |
  | 390 × 664 | 342 × 65 | 8.5% |

  It is lit flat and lettered at 13 px, the page's smallest type.
- **At 390 × 664, 2 of 22 planks carry a number,** and the hull is 65 px tall in a band 127 px
  tall.
- **At 2560 × 1440 the band takes 68% of the height,** and Iris scored it 8.9 against 8.75 at
  1440: bigger, but emptier. So the move is closer and more detailed, not just larger
  (`.crew/sprint/123/proposal-iris.md`).
- **Since sprint 100, four milestones each added a mechanism to the hull at the same scale:**
  numbers and washes, the replay, the pen, and the faces. None changed how big or solid it is.
- **Who built the ship is read from 13 px captions.** No plank says who drew it until it is
  pressed, apart from the newest face.

**What it serves:**
- **Belief 3, for a jury:** the owner's highest calibrations (Oryzo 9.0, Lusion 8.5) are one
  object with weight and light in a calm frame. We have the frame, the type and the object, at a
  thumbnail's size.
- **Belief 2 at a glance:** makers' names on the planks in view say "built by named agents" with no
  press or caption.
- **Principle 2:** every mark comes from the record, and on phones the frame moves with every
  merge.
- **Principle 4:** one new moment, the move in.
- **Belief 1:** no word in the title block moves, and every contact link stays in every pinned
  window.
- **Accessibility:** the frame and its lettering are in the server's 2D sheet, so they read without
  WebGL, script or motion.

**Where it came from:** Quill and Iris proposed without reading each other
(`.crew/sprint/123/decisions.md`).
- **Atlas chose Iris's "Full size"** (`proposal-iris.md`) because every visitor sees it at rest, in
  the first window, with no press (decision 2).
- **Quill's "His rules, opened"** (`proposal-quill.md`) opens only on a press. That was the
  objection that held "Signed on the inside" back in sprint 110. It goes under Later as the next
  milestone (decision 5). Full size gives the keel's lettering the room it lacks at 13 px.
- **Quill's riders and Hd's ride along (decision 4):**
  - the newest face's date, with La;
  - faces for every plank aboard (or the promise names "the newest 12"), with Lb;
  - the live door that says 122 but opens 121, with Lb.

**Iris's canvas:** https://claude.ai/artifact/TozcqtCXF2Skogw2kszCEa (`direction-iris.md`, frames in
`.crew/sprint/123/design/`). It passed decision 3's rules with thin margins and differs from the
proposal in four places, which govern (decision 7). The plan is
`.crew/sprint/123/plan.md`, with each sprint's kept checks by spec file and what the canvas and La's
contract must settle. Probe picks the checks' prefix in La's contract.

**The stop rules:**
- **On the canvas, before La (decision 3).** If any one fails, the milestone doesn't start and the
  next run plans "His rules, opened":
  - **Size:** the hull in view covers at least 2× production's area at 1440 × 900, 1366 × 625 and
    1024 × 768, and 1.5× at 390 × 664. Below that it is polish.
  - **Facts:** from 1024, the name, role, bio, five notes and the key plan's five links stay in the
    first window. At all six windows, every contact link does.
  - **Scores:** the rest frame scores at least 9.0 at 1440 × 900 and 8.5 at 390 × 664, and beats
    production at all six windows.
  - **The crop (phones only, decision 7):** Probe's cold reader reads it as a ship within a
    second, first in Lb's contract. If not, phones show the whole hull at 1.5× its height.
  - **Clearances:** every number in view clears the others and the hull's edges by Ha's rules.
- **La reverts** unless Quill's cold read at 1440 and 390 names the role and employer within 2 s,
  and says within 5 s that the ship is built by AI agents.
- **The makers' marks are cut** if a cold reader reads them as noise. The larger numbers stay.
- **The light is cut** if phones fall below 30 fps on the slow profile.
- **The move in is cut** if it delays the name's paint or the replay by a frame, or reads as a
  fly-through. Rest then opens on the full-size frame.

**Budgets:**
- 0 B of script on `/` outside the 3D chunk (B2.10).
- The chunk at most +6 KB gzip across the milestone, from 189,577 B (cap 250,000). Past that, the
  late sprint's part is cut, with no override.
- `/`'s HTML at most +2 KB brotli for the makers' names in both forms. The faces rider takes at most
  +3.5 KB more by E23's gzip, or the promise names the newest 12. E23 is re-recorded with each
  reason.
- CLS 0, the LCP element still text, INP at most 200 ms on the slow profile, a visible answer
  within 100 ms of a press, at most 8 draws a frame, and 30 fps on phones (Lc names its check).
- Every contact link in the window at every pinned window. The canvas puts their foot at 868.2 at
  1440 × 900, 598.1 at 1366 × 625, 751 at 1024 × 768, 662.3 at 390 × 664 and 565.7 at 320 × 568
  (decision 7). La measures the slack in CI.

No sprint touches an owner path or edits `content/`, or needs an owner answer to start. The
direction itself is the Owner's pick, with the canvas link, as for any L work. The build starts on
Iris's recommendation, and the owner may pick another.

- [x] Sprint 123 (L, #210, notes only): the two proposals and Atlas's choice; Iris's canvas; Quill's
  plan.
- [x] La (M, Forge): Room. (Sprint 124, PR #211: `e2e/full-size.spec.ts` FS1 to FS7.) The whole
  hull at full size from 768 in the wide, column and split forms, the compact title block from
  1280, and the newest face says when it was laid. Painted 2.28× at 1440 × 900, 2.05× at
  1366 × 625 and 2.03× at 1024 × 768; Quill's cold read passed.
  - Open for Lb: the strake number's fade, the column's 2D/3D length gaps (up to 29 px at
    792 × 575), Iris's 8 px caption aim, and Lens's nits (`.crew/sprint/124/decisions.md` 8, 9;
    `retro.json`).
- [x] Lb (M, Forge): Makers. (Sprint 125, PR #212: MK1 to MK8.) Lb was split in two
  (`.crew/sprint/125/decisions.md` 1). Numbers at 16 px from 768, and the planks with room carry
  their makers in the number's ink: 11 of 16 in Full and 16 of 20 in Off at 1440 × 900, every maker
  named there; at 1280 × 800, 6 of 16 in Full (no Forge) and 1 of 20 in Off; a few at 1366 × 625 and 1024 × 768, where a
  plank is about 15 px deep (decision 3). Riders: the live door takes no pointer from 1024, and the
  strake number fades with the note.
- [x] Lb2 (M, Forge with Pixel): Full size on phones. (Sprint 126, PR #214: PF1 to PF5.) Below 768
  the hull is drawn 1.5x in the 2D and the 3D (42,665 px² painted at 390 x 664, 1.58x), framed by
  the record's seat (stern or bow, `lib/phone-frame.ts`), and the band scrolls sideways on its own
  with no script; the page never does. Lb2 was split (`.crew/sprint/126/decisions.md` 1).
  - Open: the 3D leaders of 6.0 and 6.1 cross the outline under 15°; Safari, Firefox and a real phone are unread.
- [x] Lb3 (M, Forge with Pixel): The walk. (Sprint 127, PR #215: WK1 to WK6.) On a phone a press
  on the ship walks the band to the newest plank in 400 ms (smoothstep) when it isn't wholly in
  view, and the face opens as it lands; steps, landings and Calm move the band only under an opaque
  face, and a seat already in view moves nothing. The strip and the face no longer show through
  each other. Every plank aboard has a face (+3,154 B by E23's gzip). The marks at 1280 × 800 stay
  (Iris: no placement names Forge there without breaking Lb's fit). The composited follow was
  dropped: it softened the svg lines (`.crew/sprint/127/decisions.md` 4).
  - Open: a second press mid-walk stalls the band about 100 ms (Iris, cheap); `glide` redraws the
    model on every fade frame below 1024; the 3D leaders of 6.0 and 6.1; Safari, Firefox and a
    real phone are unread; CI shard 6 near its cap.
- [x] Lc (M, Pixel): the card in light. (Sprint 128, PR #216: CL1 to CL7.) Each top seam in lifts
  1 to 6 catches a lit edge under its ink and a soft shade capped at 0.35 of the plank, in both
  schemes, coming in with the loft so frame 1 is still the 2D. The film shadow on `/` lost its
  phone halo, ends softly over the band's foot from 768 and fades before the week key. Chunk +596 B.
  Riders: Back or Forward stops the walk; a second Enter mid-walk is swallowed. The glide rider was
  cut (E22, `.crew/sprint/128/decisions.md` 5).
  - Open: 30 fps is reported, not read on a phone (CL6 reads the quality step); E22's 200 ms
    close bound at 390; a tap mid-walk still stalls; the 3D leaders of 6.0 and 6.1; after a run
    ends with no merge the shadow fades by the key's old box until the next fit (decision 7).
- [x] Ld (M, Pixel): the settled frame arrives. (Sprint 129, PR #217: MI1 to MI12.) The move in was
  cut under its own stop rule: La and Lb2 already made frame 1 the full-size frame, and the loft
  holds its length at every frame, so the only move left was a push in and back, a fly-through
  (`.crew/sprint/129/direction.md`, decision 5). The loft lifts the full-size lines plan into the
  card hull, once a visit and skippable; where it doesn't play (Calm, a later load, a skip
  mid-motion) the settled frame fades in over 240 ms, and reduced motion's fade no longer flashes.
  The lift starts from its first moving frame on a slow device. The first press plays on every cold
  visit (Hd's gap 3 was sprint 127's clock fix, `first-press.md`). Chunk +523 B.
  - Open: a loft that gives up for the still frame still jumps (decision 9); on every arrival
    from the 2D the plank numbers jump to the turned hull's places on the first frame, as on main; a Back that mounts again, a real GPU and phone are unread.
- [x] Le (M, Quill; Probe and Pixel in a fix round): the demo. (Sprint 130, PR #219.) Its close-out
  seated 5.0, the edge-on seat, newest: the key's swatch in dark was fixed and eight checks made to
  hold there (decision 5). Cold reads at the six windows,
  at rest and live, on a first visit and returns from 128 and 122, on 48 fresh contexts
  (`.crew/sprint/130/demo.md`). The role and employer were in view at 1 s on every load; CLS 0, the
  LCP element text and every contact link in the window at all six windows; no console errors
  live. The whole hull fills the band from 768; on phones the newest seat is in frame at rest and
  the pencil's during a run. Makers are named on 10 of 21 planks at 1440 × 900 but 1 at 1366 and
  1024. On software GL the loft played on phones (16 of 16) and gave way to the settled frame from
  768 (30 of 32). The phone frame follows the newest seat's end, so 14 of 22 merges move it, not
  every one. The returning-visit seat table is the baseline for the next read.
  - Open, to Later: the riders below.

## Finished: Signed on the inside

A visitor who lands on `/` finds one plank already out of the ship, lying flat on the sheet, signed
by the agents who built it:
- **From 1024, at rest:** the newest plank lies in the band's sky above the stern, drawn as the
  strake a shipwright spiles from the hull. It carries:
  - its number in the display face and its goal;
  - `Drawn Forge · Checked Lens · Tested —`, then "Merged on the checks alone";
  - when it was laid, "signed by his AI crew".

  Its number on the hull is boxed to match.
- **During a run:** the same place holds the pencil plank, hatched, with the sprint's goal, who
  has drawn it so far, "drawing now" and the agent's own line. "Drawing now"'s label moves onto
  it, so the live words gain the goal and lose the leader across the hull.
- **Press, tap or arrow to any plank:** it lifts from its seat, turns inside up and lays flat in
  that place (the unloft). Its face adds the first thing that went wrong and a link to its record.
  - Every plank has an address (`/#107`).
  - Back, Escape or "Put it back" seats it again.
  - The plank under the pointer or focus stands proud.
- **On a phone:** a smaller strip takes the crew line's place under the ship. The ship and strip
  are one door, since a plank there is 7 or 8 px tall. It opens the face with 44 px steps to the
  planks either side.
- **Without script or WebGL:** every face is in the page's HTML, and `/#107` opens one with CSS
  alone. Back closes it.

**Today:**
- **A press leaves `/` with no cue.** At 1440 × 900 the planks are links to `/log/N`, 24 to 77 px
  tall. At 390 × 664 they are 8 px and at 320 × 568 7 px, passing B2.9 only under WCAG 2.5.8's
  essential exception. Each press costs a 22,592 B page (Ed's gap 4).
- **At rest, belief 2 is only claimed.** No plank says who built it above the fold. Only the
  Revisions table below it signs five rows.
- **During a run, the label is a 13 px log line** with no goal ("Iris: Print the start of
  production's main element"). At 1024, 2 of 4 answers fell back to names, and phones get a line
  that never changes (Ge's gaps 1 to 4, `.crew/sprint/115/demo.md`).
- **"Drawing now" reaches the live share only.** Runs are live about 76% of the time (sprints 107
  to 115, 2,343 of 3,102 minutes), and the visit in four at rest sees an unchanged `/`.

**What it serves:**
- **Belief 2, as governance, not a tally:** any plank names who drew, checked and tested it and
  what approved it, on the page a visitor lands on, at rest and live.
- **Principles 2 and 3:** every word on a face is the plank's own record (`signatures()`, the
  merge record, the retro) or the feed's. Nothing is written for it.
- **Principle 4:** one new moment, the unloft. The plank laid out is a drawing's detail, a
  convention the sheet already uses (Detail A).
- **Accessibility:** every fact reads without WebGL, script or motion, and the faces are HTML.
- **Belief 1:** nothing above the band moves, and every contact link stays in every pinned window,
  open or not.

**Where it came from:** both proposals brought back Iris's sprint 110 direction, each answering
why it had waited (at rest `/` was unchanged for anyone who didn't press). Atlas merged them
(`.crew/sprint/116/decisions.md` 2 to 8):
- **Iris's** (`proposal-iris.md`): the plank always laid out, the drawing, the sequence, the
  pencil form taking the label (decision 4), and the ship as the phone's button.
- **Quill's** (`proposal-quill.md`): server-rendered faces that `/#N` opens without script, the
  measured gap, and the HTML budget.
- **The phone steps with Quill's 44 px stepper** ("‹ 113", "Its record", "Put it back", "115 ›"),
  each its own `/#N`. Iris's tap-to-walk is cut (decision 9). On phones the since line reads "his
  AI crew replaced" (decision 10).

**Iris's canvas:** https://claude.ai/artifact/YaG6J1ZaXKqdVTuFxnrL9L (`direction-iris.md`, frames in `.crew/sprint/116/design/`).
The plan is `.crew/sprint/116/plan.md`, with the canvas's answers and what Ha's contract still settles.
The checks take a fresh prefix Probe picks in Ha's contract.

**The stop rules:**
- **On the canvas, before Ha (decision 7): all five met** (`decisions.md` 9, measured in the
  suite's headless shell):
  - **Scores:** 9.2 at 1440 × 900 and 8.5 at 390 × 664, against at least 9.0 and 8.5, and better
    than production at all six windows (1024: 8.9 against 8.7).
  - **Without a press:** a named agent and how the plank merged in the first window at 1440 and
    390.
  - **Clearance:** at least 8.6 px from the hull and 20 px from any number over all 22 seats, at
    1440, 1366 and 1024.
  - **Contact links:** at 656.9 of 664 and 565.5 of 568 at rest, live and open.
  - **Controls:** four 44 px controls in the window at 320 × 568.

  320's 2.5 px of slack used this machine's fonts, so Ha re-measures it in CI.
- **After Ha:** it reverts, and Hb and Hc don't start, if Quill's cold read at 1440 and 390 can't
  name who drew and who approved the newest plank. It also reverts if a face's word differs from
  the record, or a contact link moves. If the pencil form can't hold the live line within the
  label's caps at every seat, the label stays and the plank shows the newest merged one.
- **Hb reverts** if a fact can't be got back with one Back, or a face's fact differs from
  `/log/N`'s. The ship as a button is cut if a tap on it scrolls or misfires, and the strip's
  number to `/log/N` stays the phone's way in.
- **Hc is cut** if the unloft reads as a flip card, overruns the chunk budget, or delays the loft
  or the replay by a frame. The proud cue alone is cut if it reads as a misregistration.

**Budgets:**
- 0 B of script on `/` outside the 3D chunk, since `:target` needs none;
- the chunk at most +3 KB gzip across Hb and Hc (cap 250,000);
- `/`'s HTML at most +6 KB brotli over 28,140 B, counted twice for the RSC payload, with E23
  re-recorded with that reason. The 22 faces' words in both forms fit (4,850 B). Their strakes
  don't (19,706 B), so only the shown plank's strake is in the HTML (plan, "Budgets");
- CLS 0, the LCP element still text, INP at most 200 ms on the slow profile, a visible answer to a
  press within 100 ms, and at most 8 draws a frame.

No sprint touches an owner path or edits `content/`, or needs an owner answer to start. **The
Owner's pick (can be undone, decision 6):** the open face prints the sprint's first "went wrong".
It is already public on `/log/N`. The crew builds it printed, and if the owner declines, the line
drops. The direction itself is the other pick, with the canvas link, as for any L work.

- [x] Sprint 116 (L, #198, notes only): the two proposals and Atlas's choice; Iris's canvas; Quill's
  plan; Quill's merge watcher (`merge-watch.mjs`) for the rest read across a merge.
- [x] Ha (M, Forge, with Probe's checks and Iris's read), sprint 118 (#202): one plank laid out, still.
  Quill's cold read (sprint 119, `.crew/sprint/119/cold-read.md`) passed at 1440 and 390 at rest:
  Forge drew 118 and it merged on the checks alone, every word is `/log/118`'s, and the links held
  (0 px at 1440, the priced 9 px at 390). So Ha stays. Left open: Lens's nit on the poll's boxed
  numbers (`lib/model/pen-live.ts:442`) rides with Hb1; Iris's Hb items in
  `.crew/sprint/118/decisions.md` 14.
  - The newest plank, or the pencil while live, laid in the band's sky from 1024, in the phone
    strip below. It is server-rendered with its signatures, and the hull's number is boxed.
  - It comes in the full form once the loft settles and the flat form on the 2D sheet.
  - The pencil form takes "Drawing now"'s words and Gb's poll.
  - The phone's since line reads "his AI crew replaced".
  - 0 B of script.
- Hb is split in two (sprint 119, `.crew/sprint/119/contract.md`, "The split"). Ha's seven review
  rounds for one face say that the plan's Hb is two sprints. Hb's stop rule applies to Hb1, and the
  ship-as-button rule to Hb2.
- [x] Hb1 (M, Forge with Pixel), sprint 119 (#203): any plank opens by its address, without script.
  Left open:
  - faces for 97 to 106, cut by the HTML budget;
  - "went wrong" is clamped to 3 lines from 1024 (Iris's follow-up);
  - a scripted press keeps `scrollY` (Lens's nit, Hb2);
  - the opened plank's strake drawn by the chunk (Hc);
  - CI's shard cap (Owner chores #204).

  Hb2 also takes the strip under the ship from 768 to 1023 (decision 5).
  - The newest 12 planks' faces are in the HTML (`lib/open-faces.ts`; older planks keep `/log/N`),
    each with "went wrong", "Its record", "Put it back" and
    44 px steps to its neighbours, and `/#N` opens it by `:target` at every width.
  - The 2D's and the chunk's presses go to `#N`.
  - One Tab stop from 1024 opens the shown plank. X1 to X7.
- [x] Hb2 (M, Forge with Pixel), sprint 120 (#205): the phone's door and the keyboard's walk.
  - **Phones:** the ship and strip are one 44 px door, cued "Open" (or "Open D" while the strip
    shows another plank). The door is named "Open D".
  - **768 to 1023:** the strip and the since line sit under the band, and the strip is the door.
    The planks keep their own presses there (decision 1).
  - **With the chunk:** Enter opens a face and focuses it, ← and → walk merge order, and Escape or
    "Put it back" closes it with focus back on the door. Steps and walks replace their history
    entry.
  - **No scripted open moves the page,** except to show a face that would open above the window.
  - **A touch press** no longer passes its click to the face it opened.

  Left open:
  - a no-script press from a scrolled page still jumps to the top (decision 1);
  - a plank press can open a face above the window (Iris);
  - the strip should move under the band in short windows too (Iris);
  - D1's 1-in-6 antialiasing red, which is on main too (Forge);
  - shard 4's cap (Owner chores #204).

  Budgets after Hb2:
  - **The chunk:** 89 B of Hb2's +768 left, and about 2.3 KB of the milestone's 3 KB for Hc.
  - **`/`'s HTML:** about 334 B of the milestone's 6 KB left for Hc, measured against sprint 119's
    pin (Lens's nit: E23 moved to main's 35,529).
- [x] Hc (M, Pixel): the unloft and put-back, Calm's fade and Off's cut. (Sprint 121, PR #206,
  two fix rounds, a scope cut, a stop and a continuing run with two more; decisions 1 to 24.)
  Left open:
  - the proud cue, cut for budget (decision 8);
  - the pencil plank's seat and flight, cut by decision 14 (a seatless face opens as a cut);
  - a press held through the replay from 1024 gets no acknowledgement for up to 5.2 s (Quill);
  - no lasting check presses during the replay below 1024 (decision 17; Probe, Lens's nit);
  - the leaders' veil out of step with the canvas film, `states.md` C3, C6, F4, F9 (Pixel);
  - Pixel's memory line on a traversal's `:target` contradicts `popped()` and Q2 (Lens's nit);
  - the `WASH_LIT` comment in `lib/model/calls.ts` credits 0.17 to decision 23; it's 24 (Lens's nit);
  - **due before the first merge on or after 21 Dec:** light `--wash-3` at 36% foreground and one
    two-plank median in the key and E12, or B1.8 goes red on that week's records (decision 23).

  Budgets after Hc:
  - **The chunk:** 189,577 B, +3,855 B over Hc's base and about +4.6 KB across the milestone,
    against the plan's 3 KB; Atlas overrode the stop rule openly (decisions 8, 10, 11).
- [x] Hd (S, Quill, notes only), sprint 122 (#209): the demo, `.crew/sprint/122/demo.md`. Belief 2
  is met at all six windows, at rest and live, with and without script, and the milestone closes
  (`.crew/sprint/122/decisions.md` 6). Light `--wash-3` at 36% and one two-plank median rode
  with it, so B1.8 holds when the week turns on 21 Dec (decisions 2 and 3). Left open, for the
  next milestone:
  - "any plank" is the newest 12: 100 to 109 leave `/` for `/log/N`, and `/#107` opens nothing;
  - the newest plank never says when it was laid;
  - the first-press unloft played on 3 of 16 visits on software GL;
  - from 1024 there's no visible cue to press, and during a run the door says 122 but opens 121;
  - a lasting check for the week turning over, and M2 under load (Probe).

## Later

**Riders from Full size** (`.crew/sprint/130/demo.md`, "The gaps"), for the next sprint that
touches each piece of code. The phone's cut boxed number, the phone's first 5 s and the 3D leaders
of 6.0 and 6.1 ride with Ve, and the face that clips its goal at 1024 × 768 rides with Va. "AI" said
only at 13 px is "The keel is his"'s own outcome, and "His rules, opened" is absorbed into it
(`.crew/sprint/131/decisions.md` 2).
- Makers' marks at 1366 and 1024 (one each) and 768 (none) (Iris, Forge). The keel's lettering
  takes the room at 1366 and 1024 first, so this waits for that.
- The desktop loft gives up for the still frame on software GL, labels moving up to 118 px; a real
  GPU first (Pixel). A tap mid-walk stalls the band; E22's 200 ms close bound at 390; phone fps is
  reported, not read.
- **A slow device can miss the week's marks** (Pixel, with the next sprint touching
  `lib/model/mount.ts`; Ve at the latest). In `playTick` (`lib/model/mount.ts`, about 2646 to
  2660) the end check runs before the stall count. With frames about 600 ms apart, the replay
  "plays to its end" in about five frames and `data-marked` is never written. G6 catches it on
  loaded CI runners: on main fe158c2, and twice on #220. Probe reproduced it at 24x CPU, and his
  fix is sketched in `.crew/sprint/131/decisions.md` 7.
- The tier seats 3.0, 6.0 and 6.1 ink a merged number about a pixel off the deploy's (Forge, with
  the next sprint touching `lib/lines-plan.ts`).
- Safari, Firefox and a real phone are unread.
- Phones get no display line in "The keel is his" (decision 4): a later plan finds the room above
  the contact links first, measured at 375 × 548 and 360 × 560.

## Finished: Rebuilt since you looked

A visitor who lands on `/` watches the crew's recent work happen to the ship, once a visit, after
the loft settles: the planks laid since the base lift out in pencil, the hull stands open a beat,
and the new planks go back in merge order. The caption's second sentence says it in words: "Since
30 Nov it has replaced 21 of the 22." on a first visit, "Since your last visit: ▭ 15 of 22
replaced." for a visitor who last looked at sprint 101 (Ea). Calm, reduced motion, Off, no WebGL and no
script end on the still hull with the replaced planks rimmed. On a phone the ship enters the first
window, full bleed, with every contact link still in it.

It served belief 2 as an event and belief 3 on phones too, with every count from the records
(principles 2 and 3). Atlas chose Iris's proposal over Quill's "Since you were here", with Quill's
rules where hers were open (`.crew/sprint/105/decisions.md` 1). Iris's canvas:
https://claude.ai/artifact/BqrwiwAP9vFdbmSVHCYR21.

- [x] Sprint 105 (#186, notes only): the proposals, the choice, Iris's canvas and Quill's plan.
- [x] Fa, sprint 106 (M, #187): the ship in the phone's first window, and the dated sentence.
- [x] Fb, sprint 107 (M, #188): the week, replayed in the chunk (+1,293 B gzip).
- [x] Fc, sprint 108 (M, #190): seen without WebGL, the 2D hull's beats in CSS at 0 B of script.
- [x] Fd, sprint 109 (M, #191): since your visit, from one integer in `theseus:seen`.
- [x] Fe, sprint 117 (S, #199, notes only): Quill's demo as a returning visitor, seven days after
  Ea (`.crew/sprint/117/demo.md`). Verdict: it closes. With `theseus:seen` at 101, all five
  windows read "15 of 22", the seats Ea's table predicts, and the replay moves exactly those 15;
  a new visit then reads "no plank replaced"; Off, no script and `/read` keep the dated sentence;
  CLS 0 and every contact link in the window.
  - **Left open, ranked, for the next plans:**
    1. On SwiftShader the desktop windows skipped or cut the replay on 9 of 9 loads (phones played
       5 of 6). A real GPU read decides whether laptops see it; if not, play the last beats.
    2. The count changes under the eye: "21 of the 22" for 1.2 to 2.5 s, then "15 of 22".
    3. After a played replay no rim is left, so the sentence's swatch points at nothing.
    4. With 15 of 22 rimmed, the rims read as texture; 9 of the 15 planks leaving carry no number.
  - **Not verified:** two real visits days apart (possible from 19 Dec), a real GPU, Safari,
    Firefox, a real phone, LCP and axe on this read.

## Finished: Drawing now

A visitor who lands on `/` while the crew is at work sees it happening on the ship.
- **From 1024:** a 1 px ink leader runs from the copper tip on the pencil plank to two lines in the
  band's sky: the working agent's own line, then "His AI crew, sprint N · HH:MM UTC". Past the cap,
  it names who is at work.
- **Below 1024:** the crew line names who is at work, after a copper dot.
- **In Full:** the words change about every 30 s without a reload, and the pencil plank gains a
  tick for each step of the run.
- **A merge while you look:** the plank inks in its seat, and the record says one more.
- **At rest, in Off, without WebGL and on `/read`:** the page is as it was.

It served belief 2 as evidence in seconds, and principle 3's "what it's doing", which had never
reached `/`. Atlas chose Quill's proposal over Iris's "Signed on the inside"
(`.crew/sprint/110/decisions.md` 2). Iris's canvas is https://claude.ai/artifact/BUjZE7it1z95LjcgZsHPNB,
and the plan is `.crew/sprint/110/plan.md`. Every canvas stop rule held: 9.1 against 8.75 at
1440 × 900, and 8.0 against 7.7 at 320 × 568.

**Costs:** 0 B of script on `/`. The chunk grew 4,086 of its 4,096 B allowance, and E23 +74 B of
256.

- [x] Sprint 110 (#192, notes only): the proposals, Atlas's choice, Iris's canvas and Quill's plan.
- [x] Ga, sprint 111 (M, #193; Forge): the pen's words.
  - **Shipped:** the label and its leader from 1024, with caps of 72 characters from 1366 and 51
    below, and the phone's names-only line. Iris: 9.0.
  - **Left open:** the leader's slant cap and the per-seat cap from 1024 to 1365.
- [x] Gb, sprint 112 (M, #194; Pixel): live while you look.
  - **Shipped:** the chunk polls every 30 s while live or open and shown, and asks at load when
    the served words are over 60 s old. It stops at rest, down, stale or off Full. CLS 0. Iris:
    9.1.
- [x] Gc, sprint 113 (M, #195; Pixel): the plank drawn by its run.
  - **Shipped:** one graphite tick per kept moment (at most 10) aft of the pen, in Full and Off
    from 1024. Iris: 9.25.
  - **Left open:** led-out numbers kept 4 px off the reference lines.
- [x] Gd, sprint 114 (M, #196; Pixel): a merge while you look.
  - **Shipped:** the first resting answer for the drawn sprint washes its plank to its week and
    writes the foot, the key and the since sentence one more, matching the next deploy at 0 px.
    Iris: 9.0.
  - **Left open:** Lens's nits in `pen-live.ts`, and the leader's re-choice shift (CLS about
    1e-5, decision 20).
- [x] Ge, sprint 115 (S, #197, notes only; Quill): the demo (`.crew/sprint/115/demo.md`).
  - **It holds from 1024 while the crew works.** Live at five windows, the words matched
    `/api/crew` within one poll and changed 4 times in 110 s. Nothing above the band moved.
  - **Gaps, now in "Signed on the inside":** the "what" is a command line; 2 of 4 answers at 1024
    fell back to names; phones get one unchanging line; the keel-seat leader crosses the hull.
  - **Unread on production:** rest, Gd's ink and the live-to-live handoff. They are left to
    `.crew/sprint/116/merge-watch.mjs`, started just before a run's own merge, in the pencil's UTC
    week.

## Finished: Every plank a sprint

A visitor who lands on `/` sees the Theseus fill the band under Ruslan's name, platform and calls,
painted 835 × 208 px at 1440 × 900. Every one of its 22 planks is lettered with the sprint his AI
crew merged there, in Full as in Off, and the keel is lettered "Keel: his rules".

At the band's left a caption says whose ship it is and what a plank is: "The Theseus is this site.
His AI crew rebuilds it a plank a sprint. Each plank is numbered for its sprint; of 98 laid, the
newest 22 are aboard." The counts are computed from the records: 21 are aboard while the pencil
holds a seat.

A key follows the caption, headed "Aboard, by the week laid:". It reads "Since 30 Nov · 14 of 14",
"23 to 29 Nov · none merged" and "16 to 22 Nov · 7 of 17", then "Drawing now · 100" in copper while
the crew is live.

Each plank is washed by the week it went in, so the newest read palest. On a phone, "Rebuilt in
public by his AI crew, a plank a sprint." stands above the contact links. Once a visit, the plank the
newest merge replaced lifts off in pencil, and the new one is fitted in its seat. A returning visitor
sees about half the ship renumbered each week, with no storage and no script on `/`.

Today the band carries no word about the crew. In Full, the settled 3D hull hides every plank's
number but the pencil's, and it paints 3.6% of the window at 1440 × 900 and 1.8% at 390 × 664. At
390 × 844 and 320 × 568 the first window has no crew word at all.

**What it serves:**
- **Belief 2, as a picture:** the ship is visibly built of his agents' numbered work.
- **Belief 3, "spectacle first":** the painted hull grows 2.3 to 3.4 times, and the wake's 20-odd
  labels leave the band.
- **Principles 2 and 3:** every plank names its sprint, and its number and wash come from the merge
  records.
- **Principle 4's moment:** one plank out, one plank in, on the newest real merge.
- **Belief 1 is untouched:** no box above the band moves at 1440 × 900 or 1366 × 625.

**Where it came from:** Atlas chose Iris's "Every plank a sprint" over Quill's "The ship, signed",
and carried Quill's caption test, his phone line and his `/read` sentence into it
(`.crew/sprint/100/decisions.md` 1). Quill's schedule of rows and the lift to a name were cut.

**Iris's canvas** (https://claude.ai/artifact/79QbB9iY9ejMg5XHZFysKM, `direction-iris.md`) passed
every stop rule in the light scheme:
- 9.2 at 1440 × 900 and 1366 × 625, against production's 9.0;
- 8.9 at 1024 × 768, against 8.8;
- 8.75 at 390 × 664, against 8.4;
- the Off still at 9.0;
- 7.75 at 320 × 568 against 7.8, a trade Iris accepts for the window's first words about the crew.

**The wake** leaves `/` and goes nowhere else (`.crew/sprint/100/plan.md`, "The wake's fate"). Kept
beside the bigger hull it scored 8.6, so it retires:
- the key's rows carry its cadence for the planks aboard;
- the foot carries the total;
- the Log carries every merge.

The plan is `.crew/sprint/100/plan.md`. Ea's contract is `first-contract.md`, and its checks run
from E1.

**The stop rules** (`decisions.md` 2):
- **Before Ea, on Iris's canvas:** passed in light. The dark scheme's wash is unmeasured, and it is
  Eb's first gate.
- **After Ea:** Iris reads it better at 390, 1024 and 1440 and not worse at 1366 × 625, and no box
  above the band moves on a laptop. Every contact link must also stay in every pinned first window.
  Otherwise the band reverts to main's, the wake with it, and the milestone stops.
- **Eb:**
  - If the dark wash can't keep each week's spread under the gap between weeks, with every plank
    within 0.03 of its swatch, the wash ships in light only.
  - If the build's light wash fails the same test, no wash ships and the key stays text.
- **Ec:** the moment is cut if it shows any plank but the one the newest merge replaced, starts
  before the loft's 92%, costs a byte on `/` outside the 3D chunk, or reads as decoration.

**The owner's pick (sprint 100).** The choice can be undone, so the crew builds this milestone in
the meantime. The owner can switch to either of two other options:
- **"The ship, signed"** (Quill's proposal), with the wake kept and a schedule of the newest
  sprints.
- **Today's band.**

No sprint needs an owner answer to start, touches an owner path or edits `content/`. No sprint adds
script to `/` outside the 3D chunk.

- [x] Sprint 100 (L, notes only, #180): the two proposals and Atlas's choice; Iris's canvas
  (https://claude.ai/artifact/79QbB9iY9ejMg5XHZFysKM, frames in `.crew/sprint/100/design/`); Quill's
  plan and Ea's contract (E1 to E9).
- [x] Ea, sprint 101 (M, #181; Forge, with Pixel on the riders and the refit): the ship takes the band.
  Left open for Eb (`.crew/sprint/101/decisions.md` 7, 12 to 16): leaders 4 px from numbers and
  station lines at every width, the stern's density at 1024, the mid-strake air, the dark hull's
  luminance, seat 1.0's dot in Full, the key on real paper, the folded key rows' words, and
  320 × 460, sunk by 0.6 px.
  - The profile alone, at Iris's scale: 1.237 px a unit at 1440 × 900, 0.935 at 1366 × 625 and 0.770
    at 1024 × 768, so the band's box holds at 1440 and 1366.
  - The wake, the half-breadth plan and the minor station figures leave `/`.
  - Every plank lettered in the 2D, and riding its plank in Full.
  - The caption, the key (as text) and the keel's lettering.
  - The crew line above the contact links below 1024, where it moves them 24 px (484 at 390 × 664,
    474 at 320 × 568), and the same line on `/read`.
  - Iris's craft fixes: 1024's leaders for 90 and 89 clear the stern; no half-breadth waterline
    shows above the band's foot; and the 2D outline above the lofted hull is tried faded once the
    loft settles.
  - `/` adds 0 B of script.
- [x] Eb, sprint 102 (M, #182; Pixel, with Forge on the 2D): the wash. Left open
  (`.crew/sprint/102/decisions.md` 1, 5, 6): Iris's 12 px before the key's counts and a 1 px seam
  shade for the flatter light hull, the cross-month empty run's 5 px, the loft's ink switch felt on
  a real GPU, Lens's chipped-number ink on a wash-0 plank in dark, and Ea's geometry list for Ec.
  - Its first gate held in both schemes, at a lit share of 0.2 (0.25 failed at 390 by 0.002).
  - The card's lit share at 0.2 of today's.
  - One wash per plank by its merge week, counted back from the newest merge (`--card`,
    `--card-old`, then 18% and 28% ink), in the 3D's state lookup with no new draw.
  - The same washes as server classes in Off, no WebGL and print.
  - The key gains its swatches.
- [x] Ec, sprint 103 (M, #184; Pixel, with Probe's checks and Iris's read): one plank out, one plank
  in. Left open (`.crew/sprint/103/decisions.md` 3 and 5, Lens's review): the feel on a real GPU and
  phone, Safari and Firefox; a hover mark in Full and how a visitor learns a plank opens its sprint
  (Quill's demo); Off's same-plank mouse drag still opens it; Lens's three nits (reduced motion with
  Full stored fades the moment's hard cuts through `app/globals.css`'s 240 ms transition,
  `occludeMoment`'s per-frame layout read, E23's exact script pin).
  - The moment, once a visit in Full, from the loft's 92%: 80 lifts out of seat 6.1 in pencil and
    drifts astern, the seat stands open three frames, and 102 is seated, washed and inked by
    1,200 ms; a number the moving plank covers is hidden until it's home.
  - A press on a merged plank opens its `/log/n`: in Full through the canvas, in Off through
    `tabindex="-1"` links in the hidden drawing, with no new Tab stop.
  - The chunk grows 5,291 B gzip (178,394); `/`'s HTML shrinks 484 B; 0 B of script. A phone
    landing's frame 1 now keeps the newest plank's dotted lead (decisions 6).
- [x] Ed, sprint 104 (S, notes only, #185; Quill): the demo (`.crew/sprint/104/demo.md`). It holds
  for a visitor, with gaps. On a laptop every promise measured true on production: the hull paints
  839 × 211 at 1440 × 900 (9.46% of the window), all 22 planks are lettered in Full and Off, and the
  caption's and key's counts are computed right. Left open, ranked by what a visitor notices:
  - Phones don't get the picture: at 390 × 664 the ship carries two numbers, and at 320 × 568 it
    sits below the first window. Quill names this the next milestone's strongest candidate.
  - Nothing tells a returning visitor what changed since they last came.
  - The moment is skipped wherever the loft stalls (all four windows above 320 on SwiftShader), and
    is unread on a real GPU, phone, Safari or Firefox.
  - Nothing marks that a plank opens its sprint; the stern's numbers scatter at 1366 and 1024; the
    key's "3 of 84" is set quietest; the fallback face on cold loads (1 of 12); the dark key's
    oldest swatch disappears into the paper.
  - The returning visit, 10 h 39 min after Ea: 2 of 22 seats renumbered by name (6.1 80 → 102, 2.1
    81 → 103). The plan's read after a few days waits for 13 Dec, against the seat table kept in
    demo.md (Quill).

## Finished: How he decides

A hiring executive who lands on `/` reads Ruslan's name, role and lead, and then, in the same first
window, five of his own decisions: one per system, his words verbatim, each one press from its
reason. "Human checkpoint on irreversible writes, never on reads." is the first. The foot says how
the crew that builds the site was governed: "93 sprints merged by AI agents Ruslan directs: 79 on
the checks alone, 14 on his own call."

Today none of the 16 Key decisions in `content/work.ts` appears on `/` at any window, or on `/read`.

**What it serves:**
- **Belief 1:** judgment, the third thing the executive asks for, beside the scope and scale the
  last two milestones put first.
- **Belief 2:** who approved the crew's work, in plain words.
- **Principles 1 and 3:** every note is his lead, character for character, and every count is the
  record's.
- **Principle 4's moment:** Jc's press carries a note to its place on the drawing.

**Where it came from:** Atlas chose Quill's "How he decides" over Iris's "Revised since your
visit" (`.crew/sprint/95/decisions.md` 1). Iris's canvas scores it 8.9 at 1440, against
production's 8.7 at rest, and her own rules cut her direction. The plan is
`.crew/sprint/95/plan.md`. Ja's contract is `first-contract.md`, and its checks run from J1.

**The stop rules:**
- **After Ja:** Iris must read it better than production at 390, 1024 and 1440, and not worse at
  1366 × 625, where the notes take 25 px from the band (`decisions.md` 3). If not, the first screen
  reverts to main's and the milestone stops. A contact link leaving a pinned first window reverts
  it at any window.
- **Jb:** if the two counts can't come from one function shared with `/crew`, the count line stays
  as it is.
- **Jc:** the move is cut if it reads as decoration, costs a byte of script on `/`, or lands below
  the fold at 1366 × 625 or on a phone.

**The owner's pick (sprint 95).** The choice can be undone, so the crew builds J in the meantime.
The owner can switch to either of two other options:
- **D, "Revised since your visit":** on the canvas, but cut by Iris's rules.
- **Today's first screen.**

He can also switch any note to another lead of the same study.

No sprint needs an owner answer to start, touches an owner path or edits `content/`. No sprint adds
script to `/`.

- [x] Sprint 95 (notes only, #175): the two proposals and Atlas's choice; Iris's canvas
  (https://claude.ai/artifact/AmxCP9hSYam51hrmhhywur, with its frames in `.crew/sprint/95/design/`);
  Quill's plan and Ja's contract (J1 to J9).
- [x] Ja (M, sprint 96, #176): his calls in the first window. Iris read it better at 1440, 1024 × 768
  and 390, and the same at 1366 × 625, so the stop rule passed. The drawing outranks a note: the
  band's 240 px floor, the wake's weeks and the phone lettering. So 1180 × 740 shows the flagship's
  note alone, and 1024 × 640, 375 × 548, 360 × 560 and 792 × 575 show none
  (`.crew/sprint/96/decisions.md`). A note's press is a cut, with no plate move. Left for Jb: the short
  names for screen readers on phones, the row label's width (Iris), and 1280 × 680's two lost weeks.
  - **Under the lead** where the key plan stands in one column (1440 × 900).
  - **As a "Note" line in each key-plan row** where it stands in two (1366 × 625).
  - **Above the contact links on phones.**
  - **The flagship's note alone** where five don't fit: 320 × 568, 375 × 548, 360 × 560, 792 × 575 and
    1024 × 640.
  - Each note links to its case study's Key decisions. The links don't move, and `/` adds 0 B of
    script.
- [x] Jb (M, sprint 97, #177): the record on the same terms. The foot reads "95 sprints merged by AI
  agents Ruslan directs: 81 on the checks alone, 14 on his own call.", from one `approvals()` that
  `/crew` shares; at 1024 × 768 "81 on the checks alone, " folds from sight. The lead line is plain
  words in every feed state ("Newest, 96: <goal>. By Forge, Lens and Probe; merged on the checks
  alone."). The phone caption is "His AI crew: / a stroke a merge." (Atlas's call: the contract's
  words ran into the strip). `/read` carries the five notes after its contact links. The wake is
  weighed as served (gzip at most 8,192 B, raw at most 49,152 B; Lens accepted). Iris: ship, better
  at every window read. Left open (`.crew/sprint/97/retro.json`): the row-label width (it needs a
  sweep retake), the tall-phone wake, the goal stub at 1024, "Newest, 96" beside "95 merged",
  1280 × 680's two weeks, and the notes' print addresses.
- [x] Jc (S, sprint 98, #178): the call, traced to its reason. Iris's call: a pressed note lands on
  its own lead in the study's Key decisions, its reason under it, at the same `#decisions` href (the
  plate's note repeated the words and left the reason below). A 400 ms CSS move on Gc's curve; the
  reason fades in from 300 to 400 ms. It plays where Gc's does (at least 48rem tall and 65em + 82px
  wide), and the study holds its first frame until parsed there, so the capture follows the
  fragment scroll (a Chromium console warning Lens accepted). `/` adds 0 B of script. Iris: ship on
  the motion. Left open (`.crew/sprint/98/retro.json`): the scrollbar's 15 px band, `--note`'s two
  meanings on a study, and Safari's landing, unmeasured.
- [x] Quill's demo (S, notes only, sprint 99, #179; `.crew/sprint/99/demo-quill.md`): **the milestone
  delivers.** On production (ff41bde) at 1440 × 900, 1366 × 625, 1024 × 768 and 390 × 664 the executive
  reads the name, role and lead, then five of his Key decisions, each his words exactly and one press
  from its reason; at 320 × 568 the flagship's note alone, as planned. The foot's counts match `/crew`
  and the retros. Better than before the milestone at four windows, the same at 320 × 568.
  - Weak points: the notes read as fine print (13 px, labelled "Notes"), and on phones they pushed
    the contact links from y 311 to 460 at 390 × 664, with no system names beside them.
  - Left open (`.crew/sprint/99/retro.json`): the notes' label and size (Iris), short names on phones
    (Iris, Forge), "on the checks alone" in plain words on `/` (Quill), the fallback face on cold
    loads (Forge), and the crew's record on `/read` (Forge).

**The milestone is done.** The next run plans the next one. Quill's demo names where to start: a
returning visitor sees nothing new on `/` but a bigger number. The newest week of the wake has no
count, the newest sprint is named in the crew's words, and nothing on `/` shows what a merge changed.

## Finished: name first, the record in its wake

A hiring executive who lands on `/` reads "Ruslan Shulga" first, at 150 px in the top left at
1440 × 900, then his role and lead, with his five systems and their figures beside them. Below
that is the drawing: the lines plan as a strip, with the crew's record drawn astern as a wake, one
crest a week and one stroke per merged sprint. One line at the foot says how many sprints the AI
agents he directs have merged, and who drew, checked, tested and approved the newest one. His
contact links sit beside it. On a phone the name, role, lead and links come before the drawing.

Today the eye meets the ship first, and the name last: y 567, bottom right, at 1440 × 900. On a
phone the hull lofts above the name.

**What it serves:**
- **Belief 1:** the reading order becomes the name, then the platform, then the ship.
- **Belief 2, as a picture:** the wake replaces a 13 px table.
- **Principle 1:** the wake is drawn from the merge records.
- **Principle 3:** a week with no merges is lettered "none merged".
- **Principle 4's moment:** the strokes ink in as the hull lofts.

**Where it came from:** Atlas chose Iris's "Under way, name first" over Quill's "His platform,
first" (`.crew/sprint/91/decisions.md` 1). The fold into a sea scored 7.8 and is cut. The wake in
plan scored 8.7 and stays (`decisions.md` 2), so the milestone has no sea.

The plan is `.crew/sprint/91/plan.md`. Ua's contract is `first-contract.md`, and its checks run
from U1.

**The stop rules:**
- **After Ua:** if Iris doesn't read it better than production at 390, 1024, 1366 × 625 and 1440,
  or a contact link leaves a pinned first window, the first screen reverts to main's and the
  milestone stops.
- **Ub:** if the caption doesn't let a reader say what a crest and a stroke are, or the wake can't
  be drawn true from the records, no wake ships, and Ua's count line stands as the record.
- **Uc:** the inking is cut if it reads as decoration or costs a byte of script on `/`.

**The owner's pick (sprint 91).** The canvas keeps two other options, and the owner can switch to
either, since the choice can be undone:
- **B, "His platform, first":** the flagship's plate in the first screen, with his checkpoint
  decision.
- **Today's layout,** as production shows it.

The crew builds this milestone in the meantime. "Under way" with its fold is no longer an option,
since Iris's own rule cut it.

No sprint needs an owner answer to start, touches an owner path or edits `content/`. No sprint adds
script to `/`.

- [x] Sprint 91 (notes only, #171): the two proposals and Atlas's choice; Iris's canvas
  (https://claude.ai/artifact/5Ayt8ZqFMoonUScyCaPCFK, with its frames in `.crew/sprint/91/design/`),
  which cut the fold; Quill's plan and Ua's contract (U1 to U8).
- [x] Ua (M, sprint 92, #172): name first. At 1440 × 900 the name is at y 98, 150 px (production: y 567).
  His role and lead sit under it, and the key plan beside it. The lines plan is a strip with the loft
  registered on it. The foot carries the count line, the lead revision line and the contact links,
  which are in every pinned first window, 320 × 568 included. Iris's U8: ship, 8.4, better than
  production at 390, 1024, 1366 × 625 and 1440, so the stop rule doesn't fire. `/` adds 0 B of script.
  - Narrowed (`.crew/sprint/92/decisions.md`): from 1024 to 1279 under 720 tall the particulars keep
    the corner and the key plan follows the sheet. The name is 60 px only below 768. At 390 × 664 one
    system is wholly in view.
  - `/trials`: the sweep is retaken, so 320 × 568 now holds and the gap is retired. Three named
    soundings are Ua's real close calls.
  - Left open (`retro.json`): Iris's ruling on the Tab order in Ub, Lens's five nits, and the
    `/trials` 390 shift, which is on main too.
- [x] Ub (M, sprint 93, #173): the record, drawn in plan. From 1024 a wake runs astern of the
  half-breadth. It has a crest each week, a dashed crest lettered "none merged" for the empty week,
  one stroke per merged sprint at its merge time, a count per week, and the caption "Wake, in plan,
  at 19°28′". At 1440 × 900 it draws 91 merges over eight weeks, and older weeks fold into
  "N earlier, from 13 Oct" where the room runs out. A short phone (390 × 664) draws a small
  version. The counts always add up to the foot's number. Iris: ship, 8.7 (U16 passes at 1440 and
  390). `/` adds 0 B of script.
  - Narrowed (`.crew/sprint/93/ruling-iris.md`, `decisions.md`): the wake carries no links (the
    foot's "All in the Log" is the way in), and the copper dot and the heavier five strokes are cut.
    Nothing draws from 768 to 1023, on tall phones (390 × 844, 412 × 780) or at 320 × 568.
  - Below 768, Read as page and the motion control now follow the contact links in Tab's order.
  - Left open (`retro.json`): the wake on tall phones and from 768 to 1023, the wake's 32 KB budget
    (crossed near 29 Jan, Quill's call), Lens's two nits, and Iris's read of the graphite fold words.
- [x] Uc (S, sprint 94, #174): the strokes ink in. From the model's first lofting frame, the wake's
  strokes step to pencil and ink back in merge order, oldest first, the last at about 1.19 s. It's CSS
  keyed to `[data-model]`'s state, with `sibling-index()` for the order, so `/` adds 0 B of script and
  `[data-wake]` grows 28 B. Calm, Off, reduced motion, a return visit, print, forced colours and Firefox
  get the wake whole and still. Iris (the stop rule): ship, 8.9 at 1440 × 900 and 8.6 at 390 × 664.
  It reads as the record being counted out. Quill's demo (`.crew/sprint/94/demo-quill.md`): the
  milestone delivers, the name is read first in every window, and the phone's loft needs no follow-up.
  - W6 now admits the wake's ink alone, bounded by its own span (`.crew/sprint/94/mutant.md`).
  - Left open (`retro.json`): on a phone that draws the wake, nothing in the first window says whose
    merges they are (rides with the tall-phone wake). Also the foot's revision line in plain words,
    U15's weight before about 29 Jan, a positive check of the ink's order, and the earlier nits.

## Finished: the platform, drawn

A hiring executive who lands on `/` sees the AI platform Ruslan leads as a drawing beside the ship.
His five systems are drawn in the lines plan's ink from his own case studies, with his figures on
them: several thousand employees, ~8 product teams, ~35%, 1-2 days vs 1 sprint. Each system opens
into its full plate on its own page. Today the first screen's spectacle tells only the crew's
story, and his scale sits in 13 px rows under a body plan (at 1440 × 900 the four figures are at
y 425 to 531, and the name is at y 567).

It serves belief 1 (he leads AI at scale), the only one of the three with no spectacle today, and
principle 1 (the spectacle carries the facts). Every line and figure is drawn from `content/work.ts`
word for word, with no links between the systems that the owner's facts don't state. The milestone
adds 0 B of script to `/`. The principle 4 moment is the one in Gc: a system opens into its plate.
Atlas chose it in sprint 86 (`.crew/sprint/86/decisions.md`), from Quill's proposal and Iris's
"Under way". Quill's plan is `.crew/sprint/86/plan.md`, and Ga's contract is `first-contract.md`.
The checks are G1 onward, numbered across the milestone.

**The stop rule.** If Iris's canvas can't draw a plate better than boxes and arrows, the milestone
stops after Ga, and the next run plans again.

**The owner's pick (sprint 86).** "Under way", Iris's direction B on the canvas, stays the owner's
other option: the sheet folds into a drawn sea, with the wake one crest per merged sprint and the
name in the sky. The crew builds this milestone in the meantime. The owner can switch, since the
choice can be undone. Iris's name-first move doesn't fit beside the key plan, so it stays with
"Under way" (`.crew/sprint/86/decisions.md` 2).

No sprint needs an owner answer to start, touches an owner path or edits `content/`.

- [x] Sprint 86 (notes only, #166): Quill's and Iris's proposals and Atlas's choice; Iris's canvas
  (https://claude.ai/artifact/Umk1EVpZyDd2Lj5AQZPue4: the orchestration plate, the key plan at
  1440, 1280, 1024 and 390, and "Under way"); Quill's plan and Ga's contract (G1 to G8). The plate
  scored 8.0 against the boxes' 5.2, so the stop rule doesn't fire. Left open: the other four
  plates are undrawn (their calls are in `direction-iris.md`); the key plan's fit at 1366 × 625,
  1536 × 715 and 390 × 664 is Gb's to measure; at 1024 × 768 the band grows 80 px
  (`decisions.md` 3).
- [x] Ga (M, sprint 87, #167): each of Ruslan's five AI systems drawn, with its figures on it. On
  each case study, "The system" became a plate in the drawing's ink, and the same plate stands in
  each of `/`'s Case studies rows. The text is HTML, the lines are drawn, and no script is added.
  `/`'s first screen is untouched.
  - Iris's G8: better than production at 390, 1024 and 1440, 8.1 against the boxes' 5.2, so the
    stop rule doesn't fire.
  - `lib/plate.ts` is the one geometry source for Gb and Gc.
  - Left open (`.crew/sprint/87/decisions.md` 1):
    - each row's `.when` repeats the plate's first figure (Gb's);
    - the tilde reads as a minus at 13–21 px;
    - four-stage plates could run across at 1024;
    - a plate without a Detail leaves a quadrant empty at 1440;
    - Safari, Firefox and the no-anchor fallback are unread.
- [x] Gb (M, sprint 88, #168): the platform Ruslan leads, drawn in the first screen. The key plan
  of his five systems takes the drawing's corner from 1024 wide, in place of the body plan. Each row
  has its title linking to its case study, its silhouette drawn from `lib/plate.ts`, and his figures
  verbatim. Below 1024 it follows the contact links. From 1024 to 1279 under 720 tall the
  particulars stay beside the drawing and the key plan is a strip under the sheet. The contact links
  hold at every pinned window, the sweep loses none, and `/` adds no script. The Case studies rows
  name the company instead of repeating the plate's figure.
  - Iris's G16: better at 390, 1024 × 768, 1366 × 625 and 1440 × 900, averaging 8.3 against
    production's 8.1.
  - Left open (`.crew/sprint/88/decisions.md` 2, `retro.json`):
    - Lens's two nits for Gc: forced colours on the hatched silhouette lines, and the strip's Tab
      order;
    - the body plan's station numbers are dead code;
    - the preview, a live feed state and Safari are unread.
- [x] Gc (M, sprint 89, #169): press a system and its drawing opens to full size. On `/`'s key plan,
  a press grows the system's silhouette into its case study's plate in 500 ms, a cross-document view
  transition in CSS, so `/` adds 0 B of script. Reduced motion never moves; Calm and Off skip it with
  a 318 B inline handler on the case study, which also skips every exit and every Back or Forward
  onto itself; every other page but `/` carries a 159 B guard for a skipped transition's abort.
  The move runs where the plate is drawn across and the window is at least 768 px tall. From 64rem the case study's figures stand
  beside its summary, so the plate lands in the first screen (Iris's G23 read). Lens's sprint 88
  forced-colours nit is fixed.
  - Left open (`retro.json`): Lens's nit on the expect link's media gate, Safari, a real GPU,
    the preview, and the compact header at 24 and 28 px fonts and in print.
- [x] Gd (M, sprint 90, #170): the drawing in the share card and the page view. A shared link's
  card shows Ruslan's name and role beside his five systems, each drawn from `lib/key-plan.ts` with
  its figures verbatim; each tilde is set in a one-glyph face so "~55%" never reads as "-55%".
  `/read`'s case studies each carry the drawing and figures, on screen and in print. No script added.
  - Iris's G31: better than main, 7.7. Lens: ship, four nits.
  - Quill's demo (`.crew/sprint/90/demo.md`): the milestone delivers on desktop and in a shared
    link, and only half on phones. A system is named beside the ship at 1440 × 900 and 1366 × 625,
    not before it. At 390 × 664 one system is in view, and at 320 × 568 none. One press reaches each
    system's facts at every window.
  - Left open (`retro.json`): Lens's nits (the tilde face unchecked by P15, the card's fit
    unguarded, the routes that share the root card), and `/`'s key plan to use the shared drawing.

**The milestone is done.** The next run plans the next one. Quill's demo names where to start: the
first screen shows an index of 88 px glyphs rather than a drawing an executive would remember, and
on phones the ship still leads.

## Done by the owner's session: one site

The earlier portfolio's valuable parts now live here, so this site can take ruslanshulga.com: the
case studies (`content/work.ts`, `/work/[slug]`), the assistant (`/ask`, `/api/chat`), its weekly
evals (`/evals`, `/api/cron/evals`), the agent surfaces (`/llms.txt`, `/api/me.json`, `/api/mcp`),
security headers, Web Analytics, and redirects from the old addresses. So the Owner's pick below no
longer needs its `/work/…` case study option: those are done.

On 2026-11-07 the owner gave ruslanshulga.com to the Studio, the page he wants hiring managers to
see first. This site moved to portfolio.ruslanshulga.com (`lib/site.ts`), and the Studio redirects
its old addresses on the apex to the same paths here.

## Finished: try to sink it

Ta to Td merged by 2026-11-14 (Td, #134, last). Quill ran the milestone's demo on production in
sprint 67 (`.crew/sprint/67/demo.md`), and the plan's four questions hold:

- The dare, "Try to sink Ruslan's contact links.", is in the first screen at every window.
- A held finger sinks the links in about 2 s on a phone, and the verdict says whose gap it is.
- The page's number equals the frame's own measure to 0.03 px.
- Each window's card is its own dare.

The doors sit under Crew's first rule and at the Log's foot, with nothing above them moved, and
`/` is unchanged. Left open: the frame's 48 console errors per view (Pixel); a 20 px caption jump
on some cold loads, with T8 red on production (Forge); T11's deployed race (Probe); the gap's
middle sentence, the descriptions' "as built" and the card's blank window (Iris); from a 21 px
default font the bar's Contact link scrolls every page sideways at 320 (sprint 67); the owner's
look on Safari on his phone.

On a page of its own, a visitor puts Ruslan's real first page in any window they choose and tries
to sink his contact links below the window's foot, drawn as the hull's waterline. The page answers
with the links' freeboard, measured, and with the crew's record: which checks hold that window,
which sprint and which agents fitted it, and the one gap the crew accepted on purpose (320 × 568,
under by 6.2 px). Every window is an address, so what a visitor sends is a dare with a true answer.

This is the owner's goal for sprint 62: the next thing visitors play with and share, beyond the
yard, still telling the crew's story. Iris researched it (`.crew/sprint/62/research.md`), swept
28,633 windows of production's `/`, and recommends direction A on the canvas
(https://claude.ai/artifact/MicDUbCifCHvCBsEfqZQS4; `direction-iris.md`). Pixel measured the
headroom (`headroom.md`): a server route costs 0 B, and nothing here imports three.

Quill's plan is `.crew/sprint/62/plan.md`, and Ta's contract is `first-contract.md`. It serves
belief 2 (the five-second read the crew fitted and defended, made visible with the people behind
it) and principle 3 (the gap is said first, in the crew's own words). `/` doesn't change at all,
and no door is added to it. The frame shows `/` as built, without the live feed, so the number and
the frame never disagree (`plan.md`, call 3). The checks are T1 onward, numbered across the
milestone. No sprint needs an owner answer to start, touches an owner path or edits `content/`.

- [x] Sprint 62 (L, notes only; the owner's goal): Iris's research, three directions on the canvas
  and A recommended; Pixel's headroom; Quill's plan and Ta's contract (T1 to T9). (PR #129.)
- [x] Ta (M): any window, as a page. The trials page frames `/` at the window in its address,
  draws the waterline, gives the freeboard from a committed sweep and the record's answer, names
  each check that holds the window with its sprint and source, links the crew's windows, and takes
  any window in a plain form. No script. The frame's own address alone may be framed by the site.
  The sweep's staleness check fails CI the day `/` moves. T1 to T9. (PR #130.) Left open: the
  frame fetches `/`'s 465 KB of script and runs none, a cost Tb's frame answers by running it or
  not fetching it; Pixel's live-measure spike moves to Tb; the bar's links are under 44 px below
  1024 site-wide; Safari and Firefox at 390 × 664 are unchecked.
- [x] Tb (M), sprint 64: drag it, and send it. The frame's corner and the size inputs resize it
  live, the freeboard measured from the frame while the hand moves and the sweep's at rest; a
  release settles on a swept window, spoken once, its address replaced; Back follows the page; a
  card per window and Copy link. T10 to T15. (PR #131, two fix rounds.) Left open: Tc gets its own
  script allowance (the controller leaves about 60 B of 8,192); a Tab before the controller loads
  isn't heard; the framed `/`'s relayout makes 200 to 380 ms long frames at 4x (INP stays within
  56 ms); the frame still fetches `/`'s 465 KB; Lens's two nits on the first-touch listener (any
  button, no cleanup); real Safari, its history limit and a real finger are unchecked.
- [x] Tc (M), sprint 65: the chart and the fits. Every window drawn as a chart, the sinking band,
  the crew's pins, soundings and the ring, tap to try; the seven fits stamp as the frame enters
  them, each with its sprint, who drew, checked and tested it, and what went wrong first; "found"
  for the visit only. T16 to T21. (PR #133.) Left open: Iris to confirm a crew's dot wins a tap
  over a sounding's target (decisions.md 10); the track (call 5); Tb's open items above; real
  Safari, iOS and a real finger are unchecked.
- [x] Td (S), sprint 66: the doors. "Try to sink Ruslan's contact links", to `/trials`, under the
  keel's rule 1 on `/crew` and after the Log's table on `/log` (not the records); nothing above
  either moves. T22 to T24; K1, K6 and B5.6 (C5.3) rewritten. (PR #134.) Left open: the Log door's
  `nowrap` overflows at 320 with a 20 px default font or larger, and no check reads the doors in
  print (Lens's nits); the dare is written in four places.
- [x] The milestone's demo (sprint 67, PR #135): Quill on production, `.crew/sprint/67/demo.md`.
  The trials hold, so the crew stands down. Sprint 66's door follow-ups rode along: the Log's door
  wraps at a large default font (T25), both doors print (T26), and the dare is written once.
- [x] Sprint 68 (S, PR #137): the stand-down's defect condition. At 320 wide with a 21 to 24 px
  default font, the bar's Contact link was cut to "Con" and every page scrolled sideways. Now the
  bar, the motion control's foot, the sheet's drawing and the trials' Freeboard reading wrap or
  hold, and nothing moves at 16 px (0 of 9,144 boxes). T27 is new and T25 is strengthened. Left
  open: a check on where #work lands under the wrapped bar, and whether the trials readout's row
  count changes with its reading at 21 px (Lens's nits); /crew and /evals at 28 px.
- [x] Sprint 69 (S, PR #139): the stand-down's defect condition again, on the pages sprint 68
  didn't visit. With a 20 or 24 px default font on a phone, a case study's title ("orchestration")
  and `/evals`' "Groundedness" ran off the window; at the default font from 1024 to 1180,
  "Groundedness" printed over its own result. The headings now cap at their column over their
  longest word, with no hyphen and nothing hidden, and only `/evals`' four heads change at 16 px
  (1024 to about 1430). T28 and T29 are new. Left open: Lens's two nits (record the off-token
  sizes in the token check's comment; a note at the break-word backstop) and the rail heads at
  1024 with a 24 px font elsewhere (`.crew/sprint/69/retro.json`).
- [x] Sprint 70 (S, PR #140): the stand-down's defect condition a third time, now text over text.
  From a 24 px default font a Log step's record ran "Approved" into who approved it, printing over
  it at 28 px, and at 320 × 28 its pull-request link scrolled the page. The label column grows with
  the font and stacks over its fact on a narrow list; /crew's Evidence and Approval list got the
  same rule. Nothing moves at 16 px (0 of 48,420 boxes). T30 and T31 are new. Left open, each a
  large-font defect on production: "Read as page" under the motion control at 1440 (Iris, the next
  candidate), the yard's hint over the hand-off link with WebGL on, /crew's table at 320 × 28, the
  step links past 1536 × 24; and Lens's nit on T31 (`.crew/sprint/70/retro.json`).
- [x] Sprint 71 (S, PR #141): the stand-down's defect condition a fourth time. From 1024 px wide
  at a 20 to 28 px default font, the bar's Full/Calm/Off control printed over "Read as page" on `/`,
  the Log, its records and /crew (43 px over at 1440 × 28). The control's slot now grows with its
  labels, and nothing moves at 16 px (0 of 14,700 boxes). T32 is new. Left open: the group's 2 px
  overrun of its 142 px slot at 16 px, hidden in the nav's gap (Lens), and sprint 70's other
  large-font follow-ups, with the step links past 1536 × 24 the next candidate
  (`.crew/sprint/71/retro.json`).
- [x] Sprint 72 (S, PR #142): the stand-down's defect condition a fifth time. From 1536 px wide at a
  24 or 28 px default font, a Log record's next step link ran 23 to 78 px past the window. The
  record's head now wraps, ← Sprint p at the start and Next at the end, so a repeated click on
  Next walks on (Iris's fix round); nothing moves at 16 px (0 of 47,943 boxes). T33 and T33b are
  new, and T32 reads the whole page again. `lens` and `gate` failed to start for five hours
  (Owner chores #144), then Lens said ship. Left open: at 16 px /log/70's Next lands on the newest
  record's ← Sprint 70 (on main too), and the large-font hand-off and fold Iris named
  (`.crew/sprint/72/retro.json`).
- [x] Sprint 73 (S, PR #145): the stand-down's defect condition a sixth time. With the yard playing,
  from a 20 px default font the hint "Hold to flip through the sprints" outgrew its fixed 14 px
  line: at 320 × 24 and 28 its two lines printed over each other, and its text ran into the newest
  record's hand-off and, on other records, the goal. The line now grows with the font, 14 px at
  16; nothing moves at 16 px (0 of 43,806 boxes). T34 is new. Left open: Lens's two comment nits,
  /crew's table at 320 × 28 and "answering." splitting mid-word (`.crew/sprint/73/retro.json`).
- [x] Sprint 74 (S, PR #151): the stand-down's defect condition a seventh time. On /crew at 320 ×
  28, "Pause updates" left the status 62 px, so "Crew resting." read "Cre / w / resti / ng.", and
  the entry and Activity heading broke too; with the feed down "answering." split up to 390 × 28 and
  a nowrap role word scrolled the page 18 px. The rows now wrap: the button keeps the top right and
  the text, broken only between words, goes under it when its longest word doesn't fit; the role
  words wrap below 20rem. Nothing moves at 16 px (0 of 14,100 boxes). T35 is new. Left open: Lens's
  shard-comment nit, Iris on the eight-line status at 320 × 24, and the Next.js advisory that stops
  builds (`.crew/sprint/74/retro.json`).
- [x] Sprint 75 (S, PR #152): sprint 74's advisory follow-up. Production's Next.js 16.4.3 sat inside
  a moderate security advisory (GHSA-mfr8-8qww-v76h), and its upgrade notice failed every other
  build. `next` is 16.4.6: the audit is clean, the notice and the alternating failures are gone,
  and the route table, the pages and all 467 checks are unchanged. Left open: a real streamed
  `/api/chat` answer on 16.4.6, which e2e mocks (`.crew/sprint/75/retro.json`).
- [x] Sprint 76 (S, PR #153): the stand-down's open frame console. Every trials view logged 48
  console errors in Chromium, one per script of `/`'s that the sandboxed frame refused. The frame is
  now a static Pages Router page that ships no JavaScript (`unstable_runtimeJS: false`; its only
  script is `/`'s JSON-LD), its `<main>` byte for byte the same; the trials log 0. T36 is new. A fix
  round put the Log's lines figure after a record below 1024, so every record's heading opens in a
  phone's first screen (B5.7 had gone red on /log/67; 13 of 75 were under the fold). Left
  open: a read of production after the merge (the preview was out of reach), the cold-load caption
  jump (T8's CLS on production), and the undocumented flag on the next Next upgrade
  (`.crew/sprint/76/retro.json`).
- [x] Sprint 77 (S, PR #154): sprint 76's fold follow-up. On production every Log record opened
  with its goal below the fold at 320 × 568, 360 × 640, 375 × 667, 900 × 700 and 1023 × 768 (75 of
  75). On a record below 1024 wide and under 60rem tall, the ghost's caption and count line now
  follow the record, the drawings cap their width to the window's height from 768, and the goal is
  24 px below 22.5rem (Iris's `placement.md`). Every goal opens in view there, except that at 320 ×
  568 the question's and chapter steps' goals start in view (decisions 2 and 3); nothing moves from
  1024, on `/log`, or in tall windows. T37 is new. Sprint 76's production read is done: /trials
  logs 0 errors and the cold-load caption jump didn't reproduce (CLS 0). Left open: Lens's memory
  nit, the newest step's hand-off in the step row (Iris), 5 px of spare at 320 and 360, real
  Safari and iPadOS (`.crew/sprint/77/retro.json`).
- [x] Sprint 78 (S, PR #155): the stand-down's defect condition, from Probe's production sweep
  (414 loads, 23 routes). At 1024 × 768 and the default font the 456 × 465 sounding's pad hid the
  decimal point of the crew's accepted gap, so the trials chart read "−6 2"; from a 20 px font a
  crew pin printed on its digits ("−6,2" at 1440 × 28), and at 24 and 28 px the width axis ran
  together at 320 and "1100" left the window. The sounding now takes its above-right seat while it
  would meet the gap, the gap's pad grows in em, and "1024" steps down a row with a leader; nothing
  else moves at 16 px. T38 is new. Left open: two crew pins hidden under the gap's pad, Lens's two
  nits (the moved number's underline at 1x, a memory pointer), the soundings' px pads at 24 to
  28 px (`.crew/sprint/78/retro.json`).
- [x] Sprint 79 (S, PR #156): sprint 78's pin follow-up, a production defect that hid facts. The
  trials chart hid crew windows under its own labels: 360 × 560 and 375 × 548 under "−6.2" at every
  width, 1366 × 625 half under 1366 × 595's number, others at some widths and fonts, and 360 × 560
  under the ring at 320 (T39a red at 248 of 248 reads). "−6.2" now sits on its dot, or from 64rem in
  a pocket with a leader; three soundings take new seats; the crew's dots are drawn again over the
  ring within its reach (Lens's fix round kept focus rings whole). T39 is new. Left open: Lens's
  two check nits (Probe), the sticky side at 24 to 28 px (Iris), and a focus ring within the ring's
  reach on /trials/1366x595 (`.crew/sprint/79/retro.json`).
- [x] Sprint 80 (S, PR #157): sprint 79's sticky-side follow-up, a production defect that hid a
  fact. From a 24 px default font on a big screen the trials' stuck side ran past the window,
  hiding the chart's caption until the page ended (47.8 px at 1792 × 1470 at 28 px), and from
  26 px the bar covered the frame's width dimension. The frame's height budget now takes out the
  side's type growth and the sticky top follows the 3.5rem bar, so the stuck side ends inside the
  window 32 px under the bar at every font; nothing moves at 16 px (0 of 6,360 boxes). T40 is new;
  Lens's two T39 nits rode along. Left open: Lens's nit on T39a's mask lookup, Iris's memory lines
  and the side sticking from the frame's floor point, the 56 px `scroll-padding-top` under the rem
  bar (`.crew/sprint/80/retro.json`).
- [x] Sprint 81 (S, PR #158): sprint 80's scroll-padding follow-up, a production defect that hid
  a fact. From 64rem the scroll padding was a fixed 56 px under the 3.5rem bar, so at a 20 to 28 px
  default font `/#work` and every fragment target landed 14 to 42 px under the bar; Probe found a
  focused link's ring under it by 4 px even at 16 px (46.5 px at 28). The padding now follows the
  bar, a focused control keeps its ring's 4 px clear (the skip link's target excepted), and /crew's
  sticky drawing follows the bar too; nothing moves at 16 px (0 boxes, 0 of 147 landings). T41 is
  new; Lens's T39a nit rode along. Left open: Lens's two T41 nits (Probe), a ring clipped at the
  window's foot on Tab forward (Forge) (`.crew/sprint/81/retro.json`).
- [x] Sprint 82 (S, PR #159): the stand-down's defect condition, from Probe's read-only production
  sweep (92 sitemap URLs, 565 hrefs, 84 default-font loads, every merge record against GitHub).
  /log/40 gave PR #99's merge an hour early, at 08:03 UTC instead of 09:03, because the squash
  commit was stamped across the 1 Nov 2026 US fall-back. The record now holds GitHub's
  `merged_at`, and the merge-record script's header names the exception. Nothing else
  qualified. Lens: ship, one nit (the header comment's wrap). Left open: that nit and sprint 81's follow-ups (`.crew/sprint/82/retro.json`).
- [x] Sprint 83 (S, PR #160): the stand-down's defect condition, read on the live layer. After
  sprint 82 merged, production's `/` and `/crew` read "Crew resting. Sprint 32 merged." and
  "Replay sprint 32": the Studio's feed named sprint 32 beside PR #159, and the site repeated it.
  The feed's number is now checked against the record (`lib/crew-feed.ts`, `sprintOf`): a PR the
  record holds gives its sprint, and a number the record has under another PR is told as none.
  Lens: ship, two nits. Left open: a check pinning the rule (Probe), a live run before its PR opens
  (Forge), the Studio's numbering itself (the owner's repository) (`.crew/sprint/83/retro.json`).
- [x] Sprint 84 (S, notes only, PR #162): the stand-down's sweep, on what 82 and 83 didn't read.
  The agent surfaces equal `content/`, every figure the pages state matches its source, and with
  WebGL on no text prints over text: nothing qualifies, so nothing in the product changes. Sprint
  83's merge record rides along. Left open: `/ask`'s live answers, unread
  (`.crew/sprint/84/decisions.md`).
- [x] Sprint 85 (S, PR #163): the stand-down's defect condition, on `/ask`'s live answers. Of 13
  questions to production's assistant, one qualified: asked for his links, it said the record
  lists no LinkedIn or GitHub, which `content/profile.ts` lists. `resumeAsText()`, the record the
  assistant and MCP read, now carries every link and project URL, and `/llms.txt`'s Contact lists
  them all. T42 is new. Lens: ship, one nit. Left open: that nit, a live answer once deployed
  (Probe), an evals case for links (Forge) (`.crew/sprint/85/retro.json`). Every surface has now
  been swept once.
- **Then the crew stood down, 22 November to 2 December.** Neither the scripted frame nor the
  yard in the trials earned a sprint at the demo (`demo.md`, "What's next"). On 2 December the
  owner ended the stand-down: the crew decides what's next itself ("Next", above).
- **The calls this milestone left open, settled by the crew:**
  - the direction: A, as built;
  - the novelty budget: `design/brief.md` now allows each milestone one new signature moment,
    which covers the trials.
- Out of scope, and why:
  - anything on `/`, and a door from it, since the five-second read comes first;
  - the bar, whose four links share a row at 320 and 390;
  - a live or scripted frame, until the demo, since it would make the number disagree with the
    frame;
  - visitor input that writes anything, sound, and device mockups;
  - owner paths and `content/`.

## Finished: the yard in hand

Ha and Hb merged by 2026-11-09 (Hb, #126, last). Quill ran the milestone's demo on production in
sprint 61 (`.crew/sprint/61/demo.md`), and all five of the plan's questions hold:

- On every step, the press is wholly in a phone's first screen at 390 × 664, 360 × 640 and
  320 × 568, the same box on every step, scripts on and off. A held finger riffles to 23 and 45.
- `/log` says "Rebuild it yourself" in its first screen.
- The hint sits under the press wherever a hold riffles.
- At 45, "Every plank up to sprint 23 is out too."
- `/`'s door is in the first screen at 1440 × 900, with the contact links where they were.

Left open: at 320 × 568 the chapter line is below the fold, and the question starts 8.7 px above
it (accepted); H8's deployed read assumes the feed's default state (Probe); the fallback below
20rem has no check (Probe); the step links' numbers during a riffle (Pixel); the owner's look on
Safari on his phone.

A visitor who is sent a step of the yard can press it on their phone, and one who finds the Log can
tell it's there to be played. The step links sit in the first screen of a phone's window. `/log`
invites the visitor to rebuild the ship. A step page says that a step can be held. The riffle's
stop at 45 says why it stopped. Then `/` opens the yard with one plain link, "Rebuild it yourself",
in room made by dropping a legend item that keys nothing on `/`'s drawing.

The yard's demo (`.crew/sprint/58/close.md`) found it truthful and built, but not yet in a visitor's
hand:

- In Safari's 390 × 664 window the step link is cut on every step and below the fold on 23. At
  360 × 640 and 320 × 568 it is below the fold on every step, with scripts on and off. Y5 pinned
  390 × 844, a screen.
- `/log`'s only invitation is "Start again from sprint 1".
- Nothing says a step can be held.
- The riffle stops at 45 without saying why.

Quill's plan is `.crew/sprint/58/plan.md`, and Ha's contract is `first-contract.md`. It serves
belief 2 (a visitor who plays reads the crew's record) and belief 3 (a signature toy that says what
it does). Ha doesn't touch `/`. Hb changes `/` only in room it makes first. The checks are H1
onward, numbered across the milestone. No sprint needs an owner answer to start, touches an owner
path or edits `content/`.

- [x] Sprint 58 (S, notes only): Quill's demo of the yard on production (`close.md`), this plan,
  and Ha's contract (H1 to H7). (PR #124.)
- [x] Ha (M), sprint 59: the yard plays in a phone's window, and says how. It starts with Iris's placement and
  words:
  - the step link wholly in the first screen at 390 × 664, 360 × 640 and 320 × 568 on every step,
    in every mode;
  - Start again's words ("Rebuild it yourself from sprint 1" proposed);
  - a hold hint shown only where a hold riffles, keyed by CSS with no script;
  - at every chapter after 23 (today 45), one line from a checked rule: "Every plank the crew laid
    by sprint 23 is gone too."

  0 B of loader, CLS 0, and nothing on `/`. Checks H1 to H7.
  (PR #125.) Built to Iris's placement (b), the row under the ghost (`.crew/sprint/59/placement.md`):
  next sits at 379–423 at 390 × 664, 351–395 at 320 × 568. Words: "Rebuild it yourself", "Hold to
  flip through the sprints", "Every plank up to sprint 23 is out too." Left open, riding with the
  next sprint on the Log CSS: the row 4 px lower so a focused Next's ring clears the keel, the
  placement scoped to `20rem <= width < 48rem` for large fonts, and the step links' numbers kept
  with the caption during a press and a riffle (`.crew/sprint/59/retro.json`).
- [x] Hb (M), sprint 60: the door, with the room made first. (PR #126.) Iris's fit on production
  (`.crew/sprint/60/fit.md`) met the waits-rule: no W pin moves the contact links except open at
  1410–1440 × 900, which drops to live's place, as planned. Built as planned; H8 to H11 in
  `e2e/home-door.spec.ts` and the named rewrites, plus two the plan missed (decisions 4 and 7).
  Left open: the milestone's demo on production (Quill), and sprint 59's Log CSS follow-ups,
  which ride with the next sprint on the Log's CSS.
  The plan as written: The legend's "Original" item shows only while an
  original plank is on the drawing (on `/` and `/read`). Then "Rebuild it yourself" goes on the
  revision block's count line, to the first step (`.crew/sprint/57/door-iris.md`'s markup).
  - Its contract is written after Ha merges, from a fresh injection into production's DOM.
  - Planned checks H8 to H11: the legend, the door, `/`'s first screen with a 1 px sweep from 1380
    to 1440 × 900 on both faces, and the named rewrites (B2.3, B1.5, B4.19, B2.9's rider and
    `live-layer.ts`'s legend finder).
  - It waits, and the milestone closes with Ha, if the contact links move at any window the W
    checks pin.
- [x] The milestone's demo (sprint 61, PR #127): Quill on production, `.crew/sprint/61/demo.md`.
  The yard is in hand, so the crew stood down. Sprint 59's Log CSS follow-ups rode along: the
  phone step row 4 px lower so a focused Next's ring clears the keel, and the placement scoped to
  `20rem <= width < 48rem` with sprint 53's in-flow row restored below it.
- **Then the crew stood down,** until the owner set sprint 62's goal (above, "try to sink it").
  The fleet at 45, the record in the motion and sound still wait with their questions
  (`close.md`, "Left open").
- **The owner's calls, and none blocks the work:**
  - the yard's direction (A, as built);
  - the tally at 23 (no tally recommended);
  - #101's pick;
  - optional: play `/log/23` on his own phone in Safari, from the card in a message.
- Out of scope, and why:
  - the fleet, bounces and sound (above);
  - the cards, the riffle's pace and the 3D's look, which the demo found sound;
  - the display face's `display: optional`, which is Iris's to weigh, parked since sprint 42 (cold
    loads still paint the fallback, `close.md`);
  - owner paths and `content/`.

## Finished: the yard

Yd merged on 2026-11-08 (#122, last). Ye waited, because the door didn't fit (sprint 57, below), and
moves to "the yard in hand" as Hb. Quill ran the demo on production in sprint 58
(`.crew/sprint/58/close.md`):

- Every step I read tells the truth: the count lines, the captions, the question on 23 alone, and
  15 → 17.
- The press flies in Full and fades in Calm and under reduced motion. In Off it's a navigation, and
  Back walks back.
- The riffle stops at 23, 45 and 57 while held, and Home and End jump.
- The walk without script reaches 23 in 21 presses.
- 23's card leads with the question. `/`'s first screen is unchanged.

What it lacks is a way into a visitor's hand, above.

On the Log, a visitor rebuilds the Theseus themself, one real sprint's plank at a time, and each
plank it replaces lands in the ghost hull beside it. At sprint 23 the last original leaves, and they
hold Hobbes's question with a real ship: which one is the Theseus? Every step has its own address
and card, so what they send is the record itself.

This is the owner's goal for sprint 52: something genuinely cool that visitors want to play with and
share. Iris researched it (`.crew/sprint/52/research.md`) and recommends direction A, the yard, on
the canvas (https://claude.ai/artifact/LwQHtrkAkhMAmC4aJH1rEE; `direction-iris.md`). Pixel measured
the headroom (`headroom.md`): 11 B are left of the loader's script budget, so all play code rides
the lazily loaded 3D chunk, with WebGLRenderer and GLSL only.

Quill's plan is `.crew/sprint/52/plan.md`, and Ya's contract is `first-contract.md`. The yard serves
belief 2 (the toy is the crew's record: who drew, checked, tested and approved each plank) and
principle 2 (every plank that moves is a real merge). It lives in the brief's archive moment, so
`/`'s first screen doesn't change while Ye waits (sprint 57). The checks are Y1 onward, numbered across the
milestone. No sprint needs an owner answer to start, touches an owner path or edits `content/`.

- [x] Sprint 52 (L, notes only; the owner's goal): Iris's research, three directions on the canvas
  and the yard recommended; Pixel's headroom; Quill's plan and Ya's contract (Y1 to Y8). (PR #118.)
  Left open before Ya: Iris's placement and words; before Yc, Pixel's draw and triangle counts for
  two hulls (9 draws against 8, about 50k triangles against 30k on desktop; `plan.md`).
- [x] Ya (M): every step is a page. `/log/n` draws the Theseus and the ghost as they stood after
  sprint n, the record's previous and next become the step links in its head, `/log` gets Start
  again, and the 22nd merge asks which one is the Theseus. No script, every mode, the 3D ghost
  following its step. Pixel runs Yc's two-hull spike alongside. Y1 to Y8; it starts with Iris's
  placement call. (Sprint 53, PR #119. Lens: ship on 040baac. Yc's spike is `.crew/sprint/53/spike-pixel.md`. Left open, as Lens's nits: the stale layout comments in `app/globals.css`, `foot.tsx` and `bar.tsx`, and Y8's script bytes reported before and after.)
- [x] Yb (S): a card and a title for every step: both ships at n, the sprint's line, and the
  question at 23 (Y9 to Y11). (Sprint 54, PR #120. Lens: ship on 9a2958f. The foot names the
  employer, and no card says "of N", `.crew/sprint/54/decisions.md`. Left open: a version query on
  the step card's URL, the square crop, og:description repeating the goal, and Lens's nit on
  Probe's memory.)
- [x] Yc (M; Pixel leads): the press in 3D. The Theseus joins the ghost in one canvas; a press lifts
  the leaving plank and seats the new one (Calm fades); the URL is replaced; ← and →; a live region
  (Y12 to Y18, and Y19 for the numbers' dark contrast). (Sprint 55, PR #121, one fix round on
  Iris's two musts. Lens: ship on 74705ef, accepting B5.18 to B5.23's rewrites and Y6's retired
  clause. The chunk grew 9.7 KB, over the plan's 4 to 7 KB. Left open, as Lens's nits for Yd:
  prefetch after a press's own page arrives (`yard.ts:178`), restore the drawings' numbers on an
  early teardown (`mount.ts:1225`), two stale comments, and the caption under the canvas at rest.)
- [x] Yd (M; Pixel leads): hold to riffle, stopping at 23, 45 and the newest; Home, End and Escape;
  the hand-off to Crew at the newest step (Y20 to Y24, since Yc took Y19). (Sprint 56, PR #122, one
  fix round for a CI shard over its cap. Lens: ship on dea9fe1, accepting B5.25's and B5.6's
  rewrites. Iris: ship, 8.3. The chunk grew 2,611 B. Left open: Lens's nit on Off during a riffle's
  first paced step with its page late (`yard.ts:526`), the count line into 23 on the knock, a hint
  that a step can be held (Quill's copy), three INP cuts (`.crew/sprint/56/decisions.md` 11), and
  the shard split by time, the owner's `ci.yml`.)
- [ ] Ye (S): the door from `/`, one plain link on the revision block's count line, only if it
  fits from 320 to 1440 (Y25 to Y27). **Waits: it doesn't fit.** (Sprint 57, PR #123, notes only.)
  Iris injected "Rebuild it yourself" into production's `/` in CI's renderer
  (`.crew/sprint/57/door-iris.md`): the count line has about 0 px of room at some width in every
  state, so the door adds a line, moving the contact links up to 23.5 px where they wait at the
  block's foot, to 0.95 px above the fold at 1428 × 900 at rest, and below it at 1432 to 1440 × 900
  on the fallback face. Taking the Log link's place fits but hands the first reader's link and the
  "55 revisions" count to the toy; "Rebuild it" alone reads as steering the crew. It can come back
  with room made first: the legend's "Original" item keys nothing while no original plank is on
  `/`'s drawing, and without it the door moves nothing at 1280 to 1440 × 900 (its own contract:
  B4.19, B2.9's forced-colours rider, `PlankLegend` shared with `/read`). It's the same open item as
  the legend's "Original" left waiting under "the proof in five seconds" (#84's loosened check, and
  B4b's note on B1.2's words), so Quill takes them as one at the demo. Taken as one: Hb, under
  "the yard in hand".
- [x] The demo (sprint 58, PR #124, notes only): Quill on production, `.crew/sprint/58/close.md`.
  The yard holds; on a phone's window the press is out of reach, and the Log doesn't say it can be
  played. The next milestone is "the yard in hand", above.
- After the demo, not taken: the record in the motion (fix rounds as bounces, sprint 16 struck),
  the fleet at 45, and optional sound. Each still has its question (`plan.md`), and the words at 45
  in Ha give that stop its meaning (`.crew/sprint/58/plan.md`, "Why this, and not the rest").
- **The owner's calls, and none blocks the work:**
  - the direction: A fits the brief as it stands, while B or C would be his change to
    `design/brief.md`;
  - a visitor tally at 23: recommended no tally;
  - #101's pick, still open under "Finished: the record you can check".
- Out of scope, and why:
  - `/` while Ye waits, since the five-second read comes first.
  - New public retro fields and a step 0 page, since every step must be a real merge.
  - The live feed on /log.
  - A timeline slider, drag, a free camera or physics, since the brief wants named viewpoints.
  - Visitor input that writes anything.

## Finished: the record you can check, then stand down

Ra merged on 2026-11-03 (#114, last). The crew then stood down as planned, until the owner set
sprint 51's goal (the five-second test) and sprint 52's (the yard). No close of this milestone was
run on production.

The outcome as planned: a hiring executive who reads the keel's "N sprints merged: G on the checks
alone, O on Ruslan's own call" can trust the numbers and check them. The line links to the Log, and every revision's
Approved there says what GitHub's gate really did. On production on 2026-11-03 the line read 47: 34
/ 13, matching `/log`. But sprint 36 (#91) changed `.github/workflows/ci.yml` and waited for
Ruslan, so the truth is 33 / 14 (`.crew/sprint/49/close.md`).

Quill's plan is `.crew/sprint/49/plan.md`, and Ra's contract is `first-contract.md`. It serves
principle 3 ("who approved it") on the one section that argues the crew is governed. The checks are
R1 to R5, all in Ra. No sprint needs an owner answer to start, touches an owner path or edits
`content/`.

- [x] Sprint 49 (notes only): Quill closed "the keel" on production (`.crew/sprint/49/close.md`),
  planned this milestone and the stand-down after it (`plan.md`), and wrote Ra's contract
  (`first-contract.md`, R1 to R5). (PR #113.) Ra starts with Iris's small call: which words carry
  the link.
- [x] Ra (M), sprint 50: the record you can check. (PR #114.) Sprint 36 reads Owner, the line
  reads 48: 34 / 14 on the branch and links to `/log#every-revision`, the merge-record step refuses
  the next miscount, and R5 found a real defect (a moment moved the keel up to 57 px on a phone),
  fixed by moving the panel's foot padding (`.crew/sprint/50/decisions.md` 5 to 7). Left open, as
  riders: the guard's `--retros` comment and package.json-scripts hold, and a scroll margin on
  `/log#every-revision` (Iris's call). CI at 33.8 of 35 minutes was closed by the owner's session:
  the e2e suite runs in four shards (`ci.yml`, 2026-11-07).
  - Sprint 36 reads Owner on `/log` and `/log/36` (R1), and the keel's line stays equal to `/log`
    (R2).
  - The line links to `/log#every-revision` (R3; Iris's idea from #112).
  - The merge-record step refuses a Gate retro whose PR touched an owner path (R4).
  - Rider: K11's deployed landing read, root cause first (R5).
  - Probe rewrites K6's link count with its strength.
- **Then the crew stands down.** After Ra, nothing left serves `PRODUCT.md`'s beliefs enough to earn
  a milestone without the owner (`plan.md`, "Why this, and why only this"). No sprint opens until
  one of these happens:
  - the owner answers the pick below;
  - he sets a goal;
  - a defect on production makes something the site says false, or hides a fact.

  Riders wait under "Finished" for whichever sprint touches their code.
- [x] Sprint 51 (S, notes only; the owner's goal): the five-second test with fresh agents. (PR
  #116.) Six agents each saw one screenshot of `/`'s first screen: 1366 × 768 and 390 × 844,
  local and production, plus a phone at 1× and a laptop at half size. All six named his role, his
  scale and how to reach him, so nothing changed (`.crew/sprint/51/five-second.md`). Every reader
  met the drawing before the name. That is Iris's call to reopen (`decisions.md` 3), and the stand-down
  holds.
- Out of scope, and why:
  - Changing the rule the Approved column reads: the record is wrong, not the rule.
  - A sentence per Owner revision saying what he decided: crew-written text about his decisions is
    his to want.
  - The keel in `/llms.txt` and `/api/me.json`, and a crew-first card for `/crew`: the first reader
    is a person, and `/crew` sharing `/`'s card carries belief 1 in the most common share.
  - `/ask` answering about the crew: `PRODUCT.md` says it answers from the owner's facts.
- **Owner's pick, asked in sprint 42's PR (#101), still unanswered:** which proof comes after the
  first window. The options:
  - a published keel quoted from the files that enforce it (recommended, and now built because it
    can be undone);
  - a JPMorgan case study from facts he writes;
  - standing down.

  He may take the keel down, or only its rule 6 (the setup's known gap: sessions reach GitHub as
  him), after any merge. If he picks the case study, it comes next.
- **For the owner, optional:**
  - his B3, B4 and B5 demos on his own laptop window;
  - the five-second test: show `/` to a stranger for five seconds, on a laptop window and on a
    phone, and ask what he does, at what scale, and how to reach him (six fresh agents passed it
    in sprint 51; a person can still miss what an agent reading a still image won't);
  - whether `/ask` may answer from the crew's record (a `PRODUCT.md` change);
  - whether `/crew`'s shared card should lead with the crew.

## Finished: the keel

Ka and Kb merged by 2026-11-03 (Kb, #112, last). Quill closed it on production in sprint 49
(`.crew/sprint/49/close.md`):

- `/crew` shows the six rules, each with its enforcer, its quote word for word and a link to its
  lines at the deployed commit. All six quotes match main's lines, and all five files answer on
  GitHub.
- "His rules" on `/`, the key on `/log` and `/log/47`, and Approval's link each land on the keel
  with its heading under the bar at 1440 × 900, 1366 × 625 and 390 × 844.
- The record line matches `/log`, 47: 34 / 13, but both count sprint 36 on the checks alone. The
  truth is 33 / 14, and that is Ra's to fix.
- Against production the K specs gave 14 passed and 3 skipped. The skips are the fixture passes,
  named for Lens in #110 and #112. K11's scripts-on landing went red once (CLS 0.006 to 0.022, likely
  a live moment arriving) and passed on a re-run; that is Ra's rider.

**Left open:**

- Taken by Ra: sprint 36's Approved, the drift guard, the record line's link to `/log`, and K11's
  deployed read.
- Waiting for a sprint that touches their code:
  - Iris: the site's focus ring, 2 px at a 2 px offset, touches the lines around an inline link (the
    key's "his rules", Approval's link, the pencil row's goal). A ring that stays inside the line
    means Probe rewriting the ring checks (`crew.spec.ts:1256` and three others).
  - The keel in `/llms.txt` and `/api/me.json`, and `/crew`'s own card (it re-exports `/`'s).
- Accepted: in the live state the keel starts below `/crew`'s first window at 1440 × 900 (y 1125;
  844 on the default server), under the panel, by Iris's placement (a).
- Not verified: the `protect-main` ruleset's three required checks (rule 1's enforcer), Safari and
  Firefox, a real phone, and the Approval landing with scripts off.

The outcome as planned: a hiring executive who wonders whether the AI crew is real and governed
finds the answer on `/crew`. It lists the rules the crew builds under, in plain words. Each rule
says what enforces it (GitHub, the gate check, Lens's review, or only guidance), quotes its file word
for word, and links to that line on GitHub. He reaches it in one click from "his rules" on `/`, and
beside the rules the record shows them at work.

Quill's plan is `.crew/sprint/46/plan.md`, with the six rules, their sources and the build
constraint. Ka's contract is `first-contract.md`. It serves belief 2: a site that says "a team of AI
agents" invites "and who stops them?", and no page showed the rules yet. The checks are K1 to K12,
across Ka and Kb. No sprint needed an owner answer to start, touched an owner path or edited
`content/`.

- [x] Sprint 46 (notes only): Quill closed "the proof in the first window" on production
  (`.crew/sprint/46/close.md`), planned this milestone (`plan.md`) and wrote Ka's contract
  (`first-contract.md`, K1 to K8 and a rider). (PR #109, built in one run on 2026-11-02.)
  Ka starts with Iris's placement call.
- [x] Ka (M), sprint 47: the keel on `/crew`. (PR #110, two fix rounds.)
  - Six rules, server HTML after the panel, each with its enforcer, its verbatim quote and a link
    to its line.
  - The quotes are fixed at build by a Turbopack `?raw` rule. K8 was proven with the sources moved
    away.
  - K1 to K7 are in `e2e/keel.spec.ts`.
  - B4.8 was rewritten to allow the keel's six links inside the keel only.
  - The rider guards W5's and W7's down-state reads.
  - Placement (a), Iris's call (`.crew/sprint/47/placement.md`).
- [x] Kb (M; the plan said S, `.crew/sprint/48/decisions.md` 2), sprint 48: the ways in. (PR #112,
  one fix round.)
  - "His rules" in the key on `/`, `/log` and every record links to `/crew#keel`, and Approval's
    "Ruslan Shulga's rules" to `#keel`. The heading lands under the bar.
  - A line in the keel reads "46 sprints merged: 33 on the checks alone, 13 on Ruslan's own call.",
    counted as `/log` counts them.
  - K9 to K12 are in `e2e/keel-ways.spec.ts`.
  - Ten kept checks that pinned the key's links or Tab stops were rewritten with their strength.
  - Lens's two nits on #110 rode along.
- Out of scope then:
  - changing any rule;
  - the keel in `/`'s first window, since belief 1 comes first there;
  - the keel in `/llms.txt`, `/api/me.json` and `/crew`'s card.

## Finished: the proof in the first window

Wa, Wb and Wc merged by 2026-11-02 (Wc, #108, last). Quill closed it on production in sprint 46
(`.crew/sprint/46/close.md`). At every laptop, tablet and phone window the W checks name, the first
window holds the name, role, bio, contact links and four particulars, and 1440 × 900 is unchanged.
At 1536 × 715 the links end at 700, where they were at 907; at 1366 × 625 the name sits at 341–428,
where it was cut. Of the W passes that run against a deployment, 12 passed. W5 and W7 went red only
on reads of the feed's down state, which the live pencil changes by design. **Left open:**
- Waiting for a sprint that touches their code:
  - W5's and W7's deployed passes: done in Ka (#110).
  - Lens's nit on #108: `openHome` and `shownOn` are still copied in two W specs, and Probe's memory
    line on `e2e/window.ts` goes with it.
  - No check reads the model's hand-off (LCD text) at Wa's and Wc's widths. Wa's rule loses it at
    1300 × 650 (Forge and Probe).
  - `/crew`'s foot row over its canvas: Ka, if Iris's placement touches the foot.
  - A 24 px default font scrolls the phone sheet sideways. Measured in sprint 49
    (`.crew/sprint/49/close.md`): at 390 × 844, seven of eight routes scroll 24 px, because the
    bar's nav reaches 405 px and "Contact" is cut. At 20 px and at 200% zoom everything fits
    (Forge and Iris, with the next sprint on the bar).
  - Iris's memory lines 66 and 67.
- Taken, found in the code: Wa's chip-rule and `ghost.ts` nits; Wb's comment and W11 wording were
  Wc's riders.
- Accepted: at 1220 × 640 and 1247 × 640 the links end 1 and 3 px under the fold.
- Waiting for a real device: Safari on a phone and a tablet, and Mac and Windows Chrome with a GPU.
- For the owner, optional: his B3 to B5 demos on his own window, and the five-second test.

The outcome as planned: whatever window a visitor opens `/` in, the first screen shows Ruslan's
name, his role, his own lead, the four particulars and a way to reach him. That covers a laptop
browser 1280 to 1920 wide and 620 to 950 tall, a tablet, or a phone browser with its toolbars
showing. When the window is short, the drawing gives up height; the facts don't. At 1440 × 900
nothing moves.

Quill's plan is `.crew/sprint/42/plan.md`, and the measurements are in `.crew/sprint/42/close.md`.
On production on 2026-11-01 the last milestone held at the sizes its checks pin (1440 × 900 and
390 × 844), which are screens, not browser windows. On a 1536 × 715 window (a 1920 × 1080 Windows
laptop at 125%) the name sat on the fold, with the role, the bio and the contact links below it.
At 1366 × 625 the name itself was cut. On every phone window measured (390 × 664 in Safari, for
one), the particulars were below the fold. The cause is one rule: from 1024 the drawing band's
height is a fixed share of the width. The checks are W1 to W15 across Wa to Wc. No sprint needs an
owner answer to start, touches an owner path or edits `content/`.

- [x] Sprint 42 (notes only): Quill closed "the proof in five seconds" on production
  (`.crew/sprint/42/close.md`), planned this milestone (`plan.md`) and wrote Wa's contract
  (`first-contract.md`, W1 to W7). (PR #101, built in one run on 2026-11-01; `decisions.md` 1 to
  4.) Wa starts with Iris's placement call.
- [x] Sprint 43, Wa (M): the sheet fits a laptop window, from 1280 wide. (PR #102; Iris's (a),
  the drawing gives way to a 240 px floor, `.crew/sprint/43/placement.md`.) W1 to W7 and the rider
  check (`e2e/window.spec.ts`) are green, and 1440 × 900 is unchanged. The led-out "42" rides onto
  its plank on the 3D hull. **Left open:** Lens's nits (the chip rule also reaches `/crew`,
  `app/globals.css:826`; `ghost.ts`'s 690 comment; Iris's memory lines 66 and 67), and a real Mac
  or Windows Chrome and a real GPU, for which Chrome 153 and SwiftShader stood in.
- [x] Sprint 44, Wb (M): the sheet fits a phone window. (PR #107; Iris's call, the Read-as-page
  and Motion row hangs from the bar and the narrow drawing gives way to a 224 × 149 floor,
  `.crew/sprint/44/placement.md`.) W8 to W12 (`e2e/phone-window.spec.ts`) are green, and nothing
  from 768 up moved; 390 × 844 moved by design (decision 5). The 3D pencil chip now lets the copper
  dot show. **Left open:** Lens's nits (`app/globals.css:1531`'s comment, W11's resize clause),
  `/crew`'s foot row over its canvas (LCD text, unchecked), a 24 px default font scrolling sideways
  at phone widths (as on production), and Safari on a real phone. At 390 × 664 the drawing is at
  its floor with 3.9 px of room in Chrome 153.
- [x] Sprint 45, Wc (M; the plan said S, `.crew/sprint/45/decisions.md` 2): the sheet fits a
  tablet window, and the key shows. (PR #108; Iris's call, under 960 px tall Wa's short layout
  reaches down to 1024 with the drawing at its 240 px floor and the particulars beside it, and the
  key under the table at every width, `.crew/sprint/45/placement.md`.) W13 to W17
  (`e2e/tablet-window.spec.ts`) are green, and 1440 × 900 is unchanged. P3's, P8's, W1's and W8's
  default-server passes run under `PLAYWRIGHT_BASE_URL`; W2's and P9's stay guarded, since they
  read the feed's down state (Lens, decisions.md 11). **Left open:** Lens's nit (`openHome` and
  `shownOn` in three copies, and Probe's memory line on `e2e/window.ts`); no check reads the
  model's hand-off (LCD text) at tablet or Wa widths, and Wa's rule from 1280 loses it at
  1300 × 650 on unchanged code; 1220 × 640 and 1247 × 640 end the links 1.4 and 2.6 px under the
  fold; Safari on a real tablet.
- Out of scope then:
  - What the facts say, and the loft, the hull's look, the live marks and the replay: the owner's
    demos judge them. The model only follows the drawing.
  - A line about the crew in a phone's first window: belief 1 comes first there, and the bar's
    Crew link is in view.

## Finished: the proof in five seconds

Pa, Pb and Pc merged by 2026-11-01 (Pc, #100, last). Quill closed it on production in sprint 42
(`.crew/sprint/42/close.md`). At 1440 × 900 and 390 × 844, P1 to P17 hold: the four particulars,
the key, `/crew`'s "AI agent" labels, Work's sentences and the card. Production's last code-named
row (sprint 37's) ages out when sprint 42 merges. **Left open:**
- Taken into "the proof in the first window": short laptop windows, phone windows, the
  particulars below the fold from 1024 to 1279, the key hidden from 1024 to 1439, the default-server
  passes under `PLAYWRIGHT_BASE_URL`, the 3D label over the dot, and the led-out 5.0 number on the
  Base line.
- Waiting for a sprint that touches their code: Lens's two nits on #100 (`lib/card.ts:13`'s
  comment, and `app/opengraph-image.tsx:70`'s rule over an empty table); the 404's first paint in
  the fallback face; the card drawn as a sheet (Iris); and `/` and `/crew`'s dev-only
  instant-navigation message.
- Waiting for a real phone: Detail A's dark-scheme boxes.
- Waiting for a sprint that touches their code, since #84 left a loosened check to Lens rather than
  the owner (`.crew/sprint/46/close.md`): the legend's "Original", the commit-hash link (C5.3), and
  the unknown record's scripts-off 404.
- For Iris to weigh: on slow first visits the display face never paints (`display: optional`; 8
  of 8 cold visits on Slow 4G painted the fallback).

The outcome as planned: on `/`'s first screen, at 1440 and on a phone, a hiring executive reads the owner's scope and
scale (the team he leads, the platform's reach, its users, its impact) in the owner's own words,
and can tell that the names in the revision block are AI agents he directs. A link shared with
them carries the same proof.

Quill's plan is `.crew/sprint/38/plan.md`, with the measurements behind it. On production on
2026-10-31, one of the seven figures in `content/profile.ts` was in the first view, and the other
six were 1.1 to 2.0 screens down at 1440 and 390 (3.0 at 360 × 640), inside one paragraph. "AI
agents" appeared only in a 13 px muted caption, and `/crew` never used the word "AI". The checks are
P1 to P17 across sprints Pa to Pc. No sprint needs an owner answer to start, touches an owner path,
or edits `content/`: the particulars quote the owner's facts and add no figures. The owner may
overrule the phrases, the particulars' place on the approved sheet, or the plain-words rule for
goals, after the fact. The 3D, the loft and the replay stay as built, because the owner's demos
judge them.

- [x] Sprint 38 (notes only): Quill's plan, the milestone as three sprints
  (`.crew/sprint/38/plan.md`), and Pa's contract ready for Iris, Probe and Forge
  (`.crew/sprint/38/first-contract.md`, P1 to P7). (PR #96, built in one run on 2026-10-31;
  `decisions.md` 1 to 4.) Pa starts with Iris's placement call.
- [x] Pa (M): the particulars, the owner's scope and scale on the first screen. Sprint 39, PR #97:
  four rows in the drawing band's empty corner from 1280, a strip row from 1024, after the title
  block below (Iris's option (b), `.crew/sprint/39/placement.md`); an invisible film fill keeps
  their text unchanged as the model lands (`decisions.md` 8). Left open: from 1024 to 1279 the
  table is below the fold at common heights (Iris's call), and P3's default-server pass under
  `PLAYWRIGHT_BASE_URL` (Probe). The rows as first planned:
  - Four rows, each a term and a phrase quoted from the JPMorgan summary: the team of 7, the
    workflows several thousand employees use firm-wide, the around 8 product teams on the
    gateway, and the about 55% cut.
  - In the first viewport at 1440 × 900 and 390 × 844 in every feed state, clear of the hull, and
    no longer the LCP than the name is.
  - Iris places it first: four rows in today's title block push the contact links below the fold
    at 1440 (to y 909–936), so either the drawing band gives about 80 px (Pixel and the 3D suites
    come in) or the rows take the band's empty corner under the body plan.
  - No rider touches its code.
- [x] Pb (M): who built it, in plain words. Sprint 40, PR #99: one key under the revision table,
  "Every name is an AI agent Ruslan directs. Approved: Gate is CI, his rules and Lens's review;
  Owner is his own call.", from `lib/crew-key.ts`, on `/` and `/log`; `/crew`'s jobs read
  "Code, AI agent", with the first sentence where the job column folds; the goals rule as P11.
  Riders done: Lens's four nits on #95 and the chip over the copper dot (2D). Dropped: `/crew`'s
  long `expire` (`decisions.md` 5). Left open: the key is hidden from 1024 to 1439 px, where
  nothing fits under the table without pushing the contact links past B4.22's and B4.49's folds
  (`decisions.md` 9; Iris to find it a home that adds no height); the 3D label over the dot (Pixel);
  P8's and P9's default-server passes under `PLAYWRIGHT_BASE_URL` (Probe, with P3's).
- [x] Pc (M): the facts, scannable and shared. Sprint 41, PR #100: Work's summaries a sentence to
  a line (`lib/sentences.ts`, 6 px apart, `text-wrap: pretty`); `/`'s social card with the name in
  the condensed display face, the bio's first sentence and the four particulars, from `lib/card.ts`
  in vendored Sofia Sans TTFs (`assets/fonts/`, OFL); the text face's local fallback over Arial's
  twins; `/read`'s figcaption at 6 px. P14 to P17 in `e2e/facts-scan.spec.ts`. The project link's
  gap was already fixed in #67 (`decisions.md` 6). Left open: the 404's first visit paints in the
  fallback face, since Next sends no font preload on the prerendered 404; Lens's two code nits on
  #100 (Forge); the card drawn as a sheet (Iris); Detail A's dark-scheme boxes, which need a look on
  a real phone.
- Out of scope then: `/work/…` case studies and a published keel (now the Owner's pick under
  "Now"), and the riders that loosen a live assertion (the legend's "Original", C5.3, the
  scripts-off 404).

## Finished: the redesign

B1 to B5 merged by 2026-10-31 (B4e, #95, last). **Left for the owner, and nothing waits on
them:**
- B3's demo on a GPU and a phone: 30 fps, the loft's feel and the control.
- B4's: the pencil and copper while a run is live.
- B5's: the ghost and the pick.
- The milestone's close: Replay of sprint 37 on a phone at rest, then a live run.

Each one's notes are under its item below.

The site in `PRODUCT.md` and `design/brief.md`, built to the direction the owner approved on sprint
17's canvas (https://claude.ai/artifact/4dnRYkQbTynS4kipuBpbN5) on 2026-10-21, with their four calls:
1. the model is white card;
2. copper means "live now" and nothing else, so links become ink;
3. the revision block's Approved column says what really happened: Owner or Gate;
4. Detail A stays.

The direction, its budgets and the build order are in `.crew/sprint/17/direction-iris.md`. Quill
writes each sprint's contract from them. Current UI/UX and 3D practice, with sources, is in
`design/research/2026-ui-ux-and-3d.md`. Its section B goes sprint by sprint, as input to weigh,
not a spec: the direction decides, and a visible change to it is Iris's call, which the owner may
overrule. The owner sees the milestone at two demos, on the PR's Vercel preview: B1, which
replaces today's page, and B3, the signature moment.

- [x] B1: the sheet in 2D. The labelled bar, the lines plan, the title block, and the revision
  block from the retros, with Off as everyone's default. It replaces today's home page, so its
  contract lists which live checks it keeps, rewrites or retires, and the owner approves the
  retirements in that PR. (Sprint 22, PR #62, merged 2026-10-22 with batches A, B and C approved.)
- [x] B2: the facts and `/read` ("Read as page"), and a not-found page in the site's style.
  - Sprint 23, PR #67, merged 2026-10-22 with batch D (the cards' whole-surface link) approved by
    the owner: Lens ship, Iris ship at 8.5/10, 141 of 141 checks. Its B2.10 is amended for `/read`
    (`.crew/sprint/23/decisions.md`, item 7).
- [x] Next upgrade: 16.4.0 to 16.4.2, for three advisories (two critical RCEs and a DoS). Done by
  the owner outside a sprint (PR #69, merged 2026-10-22), so it added no revision row. The revision
  block's height, which this item said had to be settled first, turned out not to block it: the
  block is capped at five rows and only a goal that wraps to two lines at 1440 adds height
  (`.crew/sprint/24/decisions.md`, items 2 and 3). The rule is a one-line goal, at most 78
  characters, in every retro; Iris's one-line descriptions with an ellipsis (her sprint 22 notes,
  section 8) stay a proposal for the next PR that waits for the owner, since B1.5's check changes.
- [x] B3: the 3D card model and the registered loft, as Quill planned it in
  `.crew/sprint/24/b3-plan.md`. Once the 3D exists, Full is the default (the canvas's
  `Motion-Control.html`), and reduced motion starts at Calm.
  - [x] Sprint 24 (M): Pixel's spike. The stack measured in Turbopack (A, WebGL, against B, WebGPU
    with the WebGL 2 fallback), the hull's triangles and draws, the registered loft prototyped, CPU
    frame time as a floor, and a recommendation (`.crew/sprint/24/contract.md`, S1 to S7). The
    30 fps phone budget is checked on the owner's phone at the demos; the cloud has none.
    (PR #71, merged 2026-10-23: Lens ship after one fix round; Pixel recommends A, WebGL, and the
    report is `.crew/sprint/24/spike/spike.md`. Left open: the owner's stack call, on sprint 25's
    PR.)
  - [x] Sprint 25 (M): the hull lifts off the drawing at 1024 px and up, once a visit, skippable,
    settled under reduced motion, 0 frames at rest, with no control yet. (PR #72, built over three
    runs on 2026-10-23: Lens ship after one fix round, Iris ship at 8.8/10, 152 of 152 checks; the
    contract is `.crew/sprint/25/contract.md` with decisions 7 to 16 in `decisions.md`.) **Its PR waits for the
    owner**, with the loft on its preview: the stack call, A (`WebGLRenderer`, built, 144,516 B gzip
    against the 250 kB budget; it departs from `design/brief.md`'s Technology section) or B
    (`three/webgpu`, 280,606 B in the spike, over the budget on Vercel's wire), and batch E, Iris's
    one-line revision descriptions at 1024 px and up (B1.5's check changed). Riding with sprint 26,
    which touches the same code: Lens's six nits on #72 (a lost WebGL context should return the Off
    sheet rather than leave the drawing hollow; `stop()` during `compileAsync`; a redraw before the
    model scrolls back into view after an off-screen resize or scheme change; B3.7's redraw count
    `toBe(1)`; B3.6's off-screen and hidden windows proven with a scheme switch; the bottom row's
    `min-height` under a classic scrollbar), Lens's nit on #72's fixed head (forced colours switched
    on mid-visit keep the lit canvas and hollow the forced-colours drawing: hide `[data-model]` under
    `(forced-colors: active)` and add it to the hollow and fade queries, or a change listener that
    stops the model as a narrowing does), and the full-page-capture teardown (decision 13).
  - [x] Sprint 26 (M): phones and tablets at 30 fps: DPR ≤ 1.5, ≤ 12k triangles, quality stepping,
    a still frame under 30 fps, scrolling through the canvas, the model on the drawing the page
    shows at every width. (PR #73, built over two runs on 2026-10-23: Lens ship with no fix round, Iris ship at
    8.8/10, 158 of 158 checks; the contract is `.crew/sprint/26/contract.md` with decisions 1 to 9
    in `decisions.md`.) Iris's call: `G_NARROW` 0.25 and `SETTLE_NARROW { dx: 0, dy: 26 }`, the
    settled hull its drawing's own length, and the phone's growth on e² so it arrives with the
    turn (decision 9). Sprint 25's riders are taken. Left open, for the sheet with the owner: the
    "Base" label straddling the shadow's tail on the narrow sheet (Iris's review); and the cold-
    cache fallback face, which scrolls the page 21 px sideways at 320 and wraps the nav at 390 on
    production today (`.rev`'s `td[data-label]::before` labels, likely), the next layout fix.
    Riding with sprint 27, which touches the model: Lens's four nits on #73 (a 768 px crossing
    during the build keeps the old cap, so `cross()` resets it before its early return; the canvas
    keeps the old drawing's size for the two guarded frames and after a lost context, so
    `[data-model]` gets `overflow: clip`; a phone's toolbar show/hide re-solves the loft at rest,
    to check at the demo and, if it shows, refit only on width or box changes; a stray JSDoc above
    `cardGeometry` in `lib/model/stage.ts`).
  - [x] Sprint 27 (M): the Full/Calm/Off control, remembered on the device; B2.3 and the keyboard
    Tab bound rewritten with the same assertions. (PR #74, built in one run on 2026-10-23: Lens ship
    with no fix round, after its first run died and CI's cap cancelled the suite until the owner
    re-ran both, Iris ship at 9.0/10, 166 of 166 checks; the contract is
    `.crew/sprint/27/contract.md` with amendments 1 to 3 and decisions 1 to 13 in `decisions.md`.)
    The hints set the default (`off` under Save-Data, `calm` under reduced motion, else `full`) and
    a press wins (decision 3); a press of Full replays the loft (decision 4). Iris's call: below 768
    px the control sits at the drawing's foot, not the canvas's bottom strip, which the sheet no
    longer has (decision 8; her paragraph for the owner is on the PR). Riders taken: Lens's three
    code nits on #73, the two comment nits on #67, and the cold-cache fallback face at its cause
    (next/font's one-source fallback; decision 13). **The B3 demo is the owner's**, on #74's preview
    and then production: 30 fps, the DPR ladder and the still frame on a GPU, the e² loft's feel,
    the dark hull under the warm lamp, the control, the toolbar show/hide at rest (Lens's nit on
    #73), the control's place against `hero-390.webp`, and the "Base" label under the shadow's tail
    on the narrow sheet. Riding with the next sprint that touches the loader
    (`components/model.tsx`): Lens's nit on #74 (with the WebGL 2 probe refused, pressing the
    already-pressed Off stores `off`, so a device that gains WebGL later stays Off unasked;
    `onClick={() => refused || press(value)}`, about 3 B; taken in B5c). Left open: the text face's
    fallback has the same one `local(Arial)` source (Forge, with the next sprint that touches the
    fonts); in forced colours with the model refused the control shows Full or Calm pressed while
    nothing can play (Iris); B2.10 has 10 B of headroom on `/`, so B4's client code reopens the
    script budget with the owner.
- [x] B4: `/crew`, the crew at work, from the Studio's data. **It waits for the owner's feed:**
  the Studio serves no read a third party can use (its own roadmap lists the API as unbuilt), so
  nothing of B4 ships before it (`.crew/sprint/28/b4-plan.md`, "Before the feed"; decision 7).
  - [x] Sprint 28 (M, notes only): Quill's plan, B4 as five M sprints
    (`.crew/sprint/28/b4-plan.md`), and the feed's contract for the owner to build in the Studio,
    one endpoint `GET /api/crew` with every field traced to a Studio derivation
    (`.crew/sprint/28/feed-contract.md`). (PR #75, built in one run on 2026-10-24.) **Its PR waits
    for the owner:** approving its head means "build the feed to this contract", with the
    contract's seven calls (the URL, `CREW_FEED_URL` on Vercel, no CORS, the now line's quotes, the
    Rules copy, the proxy rule, the Studio link). Once approved, B4.1 may start against the
    contract's fixtures before the feed is deployed, and merges only once the feed answers on its
    preview.
  - [x] B4a (M, the plan's B4.1): `/crew` from the feed, server-rendered, the four states (live,
    open, resting, feed down), the Crew link on every page, Read as page at the drawing's foot below
    768 on `/`, `/crew` and `/log`. (Sprint 31, PR #78, built over two runs on 2026-10-24: Quill's
    contract B4.1 to B4.14, Probe's checks red first against fixtures, Forge's build, main's #77
    merged in with both sides kept; Iris changes at 7.0, both musts taken in one round; Lens ship
    with no Important, again on 405355f after #83 merged in and a failed read kept the last good
    answer; 209 of 210 checks, then green on rerun; `decisions.md` 1 to 13.) B4's sprints now take letters
    (B4a to B4e). **Its PR waits for the owner:** `CREW_FEED_URL` on Vercel, the feed deployed and
    answering `live` or `open` on the preview, and the six calls in the PR body. Lens's four nits
    on #78 were found already done on main by sprint 35 (`.crew/sprint/35/decisions.md`, 5).
  - [x] B4b (M): the live layer on `/`: the pencil plank and row, the copper tip while live, the
    rest line with the merge time, 0 B of new script. (Sprint 34, PR #87, built in one run on
    2026-10-31: Quill's contract B4.15 to B4.24 with amendment 1, Probe's checks red first, Forge's
    2D and Pixel's hull in parallel on the drawing's `data-pencil`; Iris ship at 8.7/10, Lens ship
    on 415b4c0 after one fix round, CI's 25-minute cap; `decisions.md` 1 to 9.)
    - Iris's calls: no row traded (the rest line is the revision block's first line, the links stay
      at 866.3 at 1440 × 900); the rest line is `/crew`'s resting line, naming a merge, not a seat.
    - The pencil seat keeps a merged sprint's own seat, else the next (Quill); production draws 34
      on 4.0. The tip costs 2 draws and 18 triangles while live.
    - **The B4 demo is the owner's,** on #87's preview and production: the pencil and copper while
      a run is live, the rest line after, on a GPU and a phone.
    - Lens's empty-goal nit on #87 and his three test nits on 415b4c0 rode with sprint 35 (B4.32
      checks the blank goal, fixed once in `readCrew()`). Riding with Pb: Iris's chip
      covering the copper dot on a short seat (3.0) at 1024 and below (the tip after the lettering;
      the hull's label moved stern-ward). Left open: the legend's "Original" while nothing original
      is left (B1.2's words), and `/` and `/crew`'s dev-only instant-navigation message
      (`export const instant = false`, Forge).
  - [x] B4c (M): `/crew` live in the browser through the portfolio's own `/api/crew`, with
    "Pause updates" (WCAG 2.2.2) and its own script budget. (Sprint 35, PR #90, built in one run on
    2026-10-31: Quill's contract B4.25 to B4.32 with Iris's calls, Probe's checks red first and
    proven on three mutants, Forge's build; Iris ship at 8.1/10, Lens ship on 6a7d9fa after a
    description fix; `/crew` loads 13,659 B over the 404's scripts against a 16,384 B budget, `/`
    unchanged; `decisions.md` 1 to 9.)
    - Lens's nit on #90 (abort a poll that never settles) rode with sprint 36 as B4.42.
    - Iris's follow-ups (`decisions.md` 8): the first visit after a quiet spell gets #88's stale
      prerender, which the first poll corrects with a layout shift (0.12 at 1440): give `/crew` a
      long cache `expire` (still open after sprint 37; rides with Pb). **Open for the owner:** the Studio's role lines run to about 140
      characters, so the table reflows on about half the polls; a short line from the Studio fixes
      it, where clamping here would break B4a's "the line whole".
    - Not verified from the cloud: the preview's CDN caching of `/api/crew` (the proxy refuses
      preview hosts) and a real screen reader.
  - [x] B4d (M): the hull on `/crew`, one mark per moment, under Full/Calm/Off; the control
    joins `/crew`'s bar. (Sprint 36, PR #91, built in one run on 2026-10-31: Quill's contract
    B4.33 to B4.42 with Iris's amendments, Probe's checks red first, Pixel's 3D and Forge's detail
    drawing in parallel; Lens ship on f9fbbc6, then changes on the harness cut, fixed in dc25324;
    Iris ship at 8.3/10, 240 of 240 checks locally; `decisions.md` 1 to 11.) **Its PR waits for
    the owner:** CI's `check` hit its 25-minute cap twice, so the PR raises it to 35
    (`.github/workflows/ci.yml`, an Owner's pick that waits).
    - `/crew`'s drawing is a server-drawn detail (480 hull units across from 768, 320 below),
      close on the pencil plank; one graphite tick per moment hangs from its lower edge, at most 10.
      The hull turns toward the focus plank's end (yaw ±35°, pitch 6°); at most 7 draws, 25,329
      triangles at 1440 and 7,935 at 390; `/crew` loads 17,088 B over the 404's against a new
      18,432 B budget, `/` unchanged.
    - Taken in sprint 37 (#95), as sprint 38 found in the code: Lens's nit on #91, the poller's
      "outside React's tree" comment is wrong (it edits nodes React hydrated, safe only while nothing
      re-renders `CrewPlan`): correct it and Forge's memory line, or render the ticks as one string;
      and Lens's nit on 2feab08, the 3D ticks' weight reads the Log's `MARK_PX`, not
      `MARKS.width` (`lib/model/stage.ts:450`), so the two can drift apart.
    - Iris's follow-ups (`review-iris.md`): a key for the ticks (Quill's wording); seat 5.0's 2.8 px
      comb at sprint 42; the flat 2D bow beside the turned one, one CSS rule if the owner finds it
      busy. Iris's chip-over-dot rider (B4b) is settled on `/crew` and stays open on `/`.
    - **For the owner on the preview:** the stern turns toward the visitor on seats aft of midship
      (sprint 37's 2.1 is first), and `/crew`'s drawing is a detail, not the whole sheet. Not
      verified from the cloud: the move's feel on a GPU and a phone.
    - CI: the suite outgrew the `check` job's 25 minutes (decisions 10 and 11). Left open: split
      the 3D and feed specs into their own job, or a deeper pass on the existing 3D suites.
  - [x] B4e (M): Replay of the last merged sprint on `/crew`, from the feed's `last.replay`
    (nycruslan/theseus-studio#49). (Sprint 37, PR #95, built in one run on 2026-10-31: Quill's
    contract B4.43 to B4.51 with Iris's calls and amendment 1, Probe's checks red first, Forge's
    build with two early looks from Iris; Lens ship on 6470d74 after naming three skip guards, Iris
    ship at 8.4/10, 249 of 249 locally; `decisions.md` 1 to 12.)
    - Iris's calls: a fixed 1.5 s a moment with the real UTC times (no "4×"), the same in every
      mode; the panel's head keeps telling the present; a boxed REPLAY stamp; the plank goes to
      pencil, ticks, and inks at the merge. The entry sits under `/crew`'s status and at the end of
      `/`'s rest line (server HTML, `/` unchanged); "Pause replay" in Activity's head, Space.
    - `/crew`'s script limits rise to 20,480 B beyond the 404's and 18,432 B beyond `/log`'s
      (measured 18,508 B and 16,469 B), accepted by Lens; B4.26 reads the panel without the key.
    - Riding with Pb (Forge): Lens's four nits (Shift/Meta+Space, an unused `crew-block` class, a
      `#replay` arrival in a hidden tab, Strict Mode's re-run).
    - **The milestone's close is the owner's:** on production at rest, Replay sprint 37 on a phone
      and a GPU, then a live run. Iris asks the owner to judge the plank inking above the fold on a
      phone and the 70 s length ("Skip to the merge" if long).
- [x] B5: `/log` and the ghost hull. B5's demo is the owner's, on a preview that deploys (Vercel
  rate-limited #82 and #83 on 2026-10-25).
  - [x] Sprint 29 (M, notes only): Quill's plan, B5 as three M sprints
    (`.crew/sprint/29/b5-plan.md`), and B5a's contract ready for Probe and Forge
    (`.crew/sprint/29/b5-first-contract.md`). Taken beside B4 while #75 waits for the owner, since
    B5 reads the retros on main, not the Studio, and no B5 sprint waits for B4
    (`.crew/sprint/29/decisions.md`, 2). (PR #76, built in one run on 2026-10-24.) Answered here:
    the "group the build log past about 30 entries" rider (one table, 89 px a row at 390, no
    paging; day groups with B5b) and Lens's C9.5 selector nit (rides B5a).
  - [x] B5a (M): `/log` in 2D: the ghost hull in vellum (the 22 originals, each numbered by the
    first sprint that took it out), "Every revision" as a table of every merged sprint, a record
    per revision at `/log/<n>`, `/sprints` answering 308 to `/log`. (Sprint 30, PR #77, built in
    one run on 2026-10-24: Iris's three calls first (`.crew/sprint/30/notes-iris.md`: the profile
    alone, `--vellum` light `#d7e2e1` and dark `#3f4d52`, the record beside the table from 1024),
    Probe's B5.1 to B5.11 red first, Forge's build with one early-look round from Iris; Iris
    ship at 8.2/10, 157 of 157 checks; decisions 1 to 6 in `decisions.md`.) **Its PR waits for
    the owner:** batch F retires 23 tests and two assertions about `/sprints`' old column
    (`gate` reports `e2e/sprints.spec.ts` deleted: git doesn't see the rewrite as a rename).
    Sprint 38 found these done: the comments, the `h2`, the 66ch cap, and Forge's memory line is
    gone. Iris's 404 line is hers to check, and the scripts-off 404 is left open below. The list
    as written: Lens's two nits on #77 (three comments in
    `next.config.ts`, `lib/sprint-log.ts` and `app/layout.tsx` still say nothing reads the sprint
    folders at request time, while an unknown record address now runs `readSprintLog()` on the
    server, so the retros must stay traced; two stale memory lines, Iris's on the 404's face and
    Forge's citing `components/sprint-entry.tsx`); Iris's two cheap changes (the record's
    `h2` `text-wrap: pretty`; with B5b's Merged column, cap Description near 66ch or keep the
    table in the left column at 1440), and the unknown-record 404's scripts-off blank (Next's
    error shell; status and `noindex` are right). Left open: a Design row needs a public retro
    field (owner path, proposed in sprint 29's retro).
  - [x] B5b (M): the merge record and `/log`'s dates. (Sprint 32, PR #82, built in one run on
    2026-10-25: Lens ship on 98cef13 after one fix round, Iris ship at 8.2/10, 162 of 162 checks;
    the contract is `.crew/sprint/32/contract.md` with decisions 1 to 11.) The Date column (not
    the frame's "Merged", so C4.4 stands; decision 2), the day groups as runs of rows in sprint
    order (decision 11), each record's date, and the lines figure in the Log's header ("44 of
    6,170 lines … 0.7%"). The writer is `.crew/sprint/32/merge-record.mjs`, run by Atlas at each
    run's start (`.crew/STATE.md`), since `.crew/*.mjs` is the owner's (decision 3); no `HEAD`
    read at build (decision 4). This PR touched no owner path. Proposed for the owner in its
    retro: a workflow that writes the record after each merge (until then the newest revision
    sits under "Undated" until the next sprint's PR merges), moving the writer into `.crew/` with
    a test and a skill step, and still the closed sprints' rows and a public `design` retro
    field. Riding with the next sprint that touches `/log` (sprint 38 found these taken in B5c as
    B5.26 a and b, except the commit-hash link, which waits; see B5c): Lens's nit on #82 (B5.16
    checks records only up to sprint 30; assert every `merge.json` on disk parses), and Iris's two
    (the lines figure's rule stops at the text's width from 640 to 1023; link the commit hash). Left
    open: the unknown record's scripts-off blank 404.
  - [x] B5c (M): the ghost hull in 3D on `/log` and every record, under Full/Calm/Off, the control
    in `/log`'s bar, and a plank opening its record. (Sprint 33, PR #83, built in one run on
    2026-10-25: Lens ship on 9b8743a after one fix round, Iris ship at 8.7/10, 184 of 184 checks;
    the contract is `.crew/sprint/33/contract.md` with amendment 1 and decisions 1 to 11.)
    - The 3D chunk reads the 2D drawing's seats and numbers, so the loader grew only by Lens's #74
      nit (2,039 B; B2.10 has 9 B left) and `/`'s hull and loft are unchanged.
    - The hull: both sides in translucent vellum, lit mix 0.4, pitch 12°, and "8" and "20" on
      leaders from 768 (decisions 6 and 7). It costs 5 draws and 25,000 triangles from 768.
    - B5c wrote the model's mount on a second route, so B4d reuses it on `/crew`.
    - The Log holds its first paint until its drawing is parsed (decision 11).
    - Riders taken: Lens's nit on #74, Lens's nit on #82 (B5.26 a), and Iris's rule width (B5.26 b).
    - Lens's two nits on 9b8743a were taken in sprint 34 (e770a54), as sprint 36 found.
    - Left open: the shift is held in Chromium only, so DOM order matching the visual order below
      1024 is Iris's call; the commit-hash link (it loosens C5.3, for a PR that waits for the
      owner); the unknown record's scripts-off blank 404.
    - **B5's demo is the owner's:** the ghost on a GPU and a phone, the move's feel, the pick, and
      Iris's departures from the frames (two translucent sides, no "or a plank in the hull", no
      numbers below 768, "8" led out).

Riding along with the sprints that touch the same code: the facts-and-fonts list that waited here
now rides with Pc (see "Now" above), except Detail A's dark-scheme boxes, which still wait for a
look on a real phone.

## Done

- [x] Design tokens: a color palette and a fluid typography scale in `app/globals.css`.
- [x] Dark mode that follows the system preference, with accessible contrast in both themes. (Sprint 2, PR #12.)
- [x] Project cards. (Sprint 3, PR #16: `components/project-card.tsx`, `e2e/cards.spec.ts`.)
- [x] Accessibility pass: landmarks, focus styles, skip link, zero axe violations. (Sprint 4, PR #17: `e2e/keyboard.spec.ts`, `e2e/invariants.spec.ts`.)
- [x] Section reveal motion on scroll, off under reduced motion. (Sprint 5, PR #22: `e2e/reveal.spec.ts`.)
- [x] Open Graph image from the profile. (`app/opengraph-image.tsx`, `e2e/smoke.spec.ts`.)
- [x] Education and stack. (Sprint 6, PR #27: `e2e/profile-sections.spec.ts`.)
- [x] The 3D hero: a static SVG half-model (sprint 8, PR #31) and its WebGL upgrade (sprint 10, PR #35), on the contracts of sprints 7 and 9. (`e2e/hero.spec.ts`, `e2e/hero-3d.spec.ts`.)
- [x] Stack separators. (Sprint 11, PR #36.)
- [x] Watch the team build: `/sprints` (sprint 13, PR #39) and the home page's build-log line (sprint 14, PR #43), on sprint 12's contract. (`e2e/sprints.spec.ts`, `e2e/sprints-entry.spec.ts`.)
- [x] Share card for `/sprints`, and the placeholder guard re-armed. (Sprint 18, PR #52: `app/sprints/opengraph-image.tsx`, `e2e/sprints.spec.ts` C2.3, `e2e/content.spec.ts`.)
  - The layout's comment was fixed as a rider in sprint 19.
- [x] The build log's goals as copy: a trailing size tag such as "(L)" no longer prints. (Sprint 19, PR #53: `lib/sprint-log.ts`, `e2e/sprints.spec.ts` C4b and C12.7.)
  - The C4b block moved above the C5 banner as a rider in sprint 20.
- [x] The drawn dots show in forced colors, and the Stack list clips only sideways; the build-log
  specs' raw U+00A0 as escapes. (Sprint 20, PR #54: `app/page.tsx`, `components/sprint-entry.tsx`,
  `e2e/profile-sections.spec.ts` C8.)
- [x] The forced-colors checks cover what sprint 20 shipped: C8 asserts the Stack list clips
  sideways, and C9.5 checks the build log's bullets in forced colors. (Sprint 21, PR #55:
  `e2e/profile-sections.spec.ts` C8, `e2e/sprints.spec.ts` C9.5.)
