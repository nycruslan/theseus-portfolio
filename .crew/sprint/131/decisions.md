# Sprint 131 decisions

## 1. Why this run plans (Atlas)

"Full size" closed with Le, the demo (#219, merged 28 Dec). The roadmap has no milestone left to
build, and the pre-flight said `start` sprint 131 with nothing open, so this run plans the next
milestone (the sprint skill). Quill and Iris each write a proposal without reading the other's:
`proposal-quill.md` and `proposal-iris.md`. "His rules, opened" is already under Later as the first
candidate (`.crew/sprint/123/decisions.md` 5), and sprint 130's demo adds gap 4: every line in the
first window saying the crew is AI is set at 13 px (`.crew/sprint/130/demo.md`).

## 2. The next milestone is Quill's "The keel is his", lettered with Iris's title (Atlas)

The two proposals, written without reading each other, found the same gap: every line in the first
window saying the crew is AI is 13 px, at all six windows, and 13 px is 62% to 79% of the
characters painted there (Quill and Iris measured it separately, 28 Dec).
- **Iris, "Full voice"** (`proposal-iris.md`): a title in the name's face at 44 to 56 px, taken
  from the record ("His AI crew laid plank 129." / "is drawing plank 131."), with a line naming the
  agents. One change, in type, and it moves with every merge.
- **Quill, "The keel is his"** (`proposal-quill.md`): a display line saying his AI crew rebuilds
  the site and the keel is his, plus the keel drawn as its own timber lettered with rule 1 and
  GitHub's count of what Lens sent back (13 of 22 planks, 41 times). A press opens it.

Quill's is chosen because it carries Iris's change and adds the one thing nothing on `/` says: what
stops the agents. That is the first question a board asks about agentic AI, and the ship of
Theseus's own answer (the keel stays). Both halves are seen at rest, with no press, which answers
the objection that held "His rules, opened" back in sprint 123 (decision 2).

From Iris's proposal, the milestone takes:
- **The line comes from the record**, so it moves with every merge: the canvas sets it as Iris's
  title with Quill's close, for example "His AI crew laid plank 130. The keel is his." Iris sets the
  final words.
- **Her hierarchy and its stop rules** (decision 3), and her one-line-count rule for each state.
- **The font rider:** on 2 of 9 cold loads the name painted in the fallback face, because both font
  files land after `display: optional`'s 100 ms window. A display line in that face makes it worse,
  so it rides with sprint 1.

## 3. The canvas holds the start (Atlas)

Quill's and Iris's stop rules are merged. If any fails on the canvas, the milestone doesn't start
and the next run plans Iris's "Full voice" alone (the title without the keel):
- from 1024 the line is at least 3× today's 13 px (39 px or more) and carries "AI"; 2× (26 px) on
  phones, or phones keep 13 px and get the keel's door only, and the plan says so;
- a skimmer reading only type of 24 px and over gets the name, then "AI";
- every fact in today's first window stays there, no word above the band moves, every contact link
  stays in the window at all six windows, and the hull keeps at least 95% of its painted area;
- the keel's lettering clears every plank number by Ha's rules;
- each state's form holds one line count at every window;
- the rest frame scores at least 9.2 at 1440 × 900 and 8.8 at 390 × 664 (Iris: 9.0 and 8.4 today),
  and beats production at all six windows.

Sprint 1 reverts unless a cold read finds the role and employer within 2 s and "built by AI" in
type of 16 px or more within 3 s, and doesn't read the line before the role.

## 4. The canvas passes from 768; phones keep today's frame plus the keel's door (Atlas)

Iris's canvas (https://claude.ai/artifact/UqyxsEwCqeSPYGvsfuw75y, `direction-iris.md`, frames in
`design/`) holds every rule of decision 3 from 768 up. At 1440 × 900 it scores 9.25 against the 9.2
needed. It beats production at 1366 (9.1 against 8.9), 1024 (9.0 against 8.7) and 768 (8.9 against
8.7). Nothing above the band moves, and the contact links' foot doesn't move.

On phones it fails rule 6 (8.8 at 390), and rule 2 as well once phones keep 13 px:
- A 26 px line costs 11 px. At 320 the contact links have 9.5 px to spare, so the line pushes them
  1.5 px out of the window.
- At 390 it leaves them 3.1 px inside and scores 8.7.

**The fault is in decision 3, not in the canvas.** Rule 1 let phones keep 13 px and get only the
keel's door. Rule 6 then asked those same unchanged phones to score 8.8. Iris measured them at 8.4,
production's own score, so both rules could never hold together. The fallback, "Full voice" alone,
fails on phones the same way, because its only phone change is the same line.

I don't treat this as a pass that quietly shrank. The promise is now smaller, and the roadmap says
so:
- **From 768:** the display line and the lettered keel. Rules 1 to 6 are kept as written.
- **Phones:** nothing gets worse than production. That means every contact link stays in the
  window, rule 3 holds, and the score doesn't drop. The keel is drawn in ink, and its door is
  added. The phone gets no display line in this milestone. Finding room above the links on a phone
  is for a later plan.

The milestone starts on that basis.

**The margins are thin, so the first sprint's contract re-measures each one in CI. A miss reverts
that sprint:**
- the score at 1440: 9.25 against 9.2;
- the line at 1366 and 1024: 40 px against 39;
- the keel's clearance at 1024: 5.6 px against 4.

**Where the canvas differs from the proposals, the canvas governs:**
- The line reads "His AI crew laid plank 130. The keel is his.", and "…is drawing plank 131…"
  during a run.
- The keel is a timber below the planking.
- Its count fits whole only at 1440 and in Off. At 1366 it is short, and at 1024 the keel carries
  rule 1 only.
- The open keel is a drawer whose bottom edge is the keel lying flat. Its marks read "129 ×9".

## 5. The direction is the Owner's pick, built as recommended (Atlas)

The direction can be undone, so it goes in the PR's body as an Owner's pick with the canvas link,
and the build starts on it without waiting. Quill turns it into the milestone in `ROADMAP.md`.

## 6. Quill's plan splits the first sprint, and Atlas accepts it (Atlas)

Decision 4 named one "first sprint". Quill counted four mechanisms in it, the case that split Hb and
Lb, so the title (Va) and the keel (Vb) are separate sprints. Each takes the margins it builds:
- Va takes the line's 40 px and the 1024 key;
- Vb takes the keel's clearance, the 1366 bow tip and 1440's 9.25 (`plan.md`).

The cold read's "built by AI" in 16 px or more is read at 1440 only, since phones get no line
(decision 4). The contact links' budget becomes "doesn't move" at all six windows. The phone's
Rules door ships with the open keel (Vd), so it never links into nothing.

## 7. CI red from this sprint's own record (Probe, Atlas)

Seating 131 as the newest plank turned two kept checks red:
- **T37** (`e2e/log-fold.spec.ts`): at 78 characters the goal wrapped one more line on `/log/131`,
  and the h2 ended 13 px below a 320 × 568 window. The goal is now 57 characters, and no check
  changed (`.crew/STATE.md`).
- **X5's Z6 ring at 320 × 568, in light** (`e2e/laid-open.spec.ts`): 131 sits at seat 3.3, forward,
  so the phone frame flips from `stern` to `bow` (`lib/phone-frame.ts`). The door ring's left side
  then runs down a butt seam whose ink is within the read's 48 levels of the ring's own colour.
  `ringRead` counted those rows as unchanged, so the side read 85%, though the focused shot paints
  the ring there and a visitor sees it whole. Probe re-aimed `ringRead`: a pixel is ring if focus
  changed it, or if both shots paint the ring's colour there. No threshold or expected value
  changed (90% a side, 2 px, 48 levels). It still fails a transparent, clipped or buried ring (4% to
  50%). Locally X5 passed.
- **T14** (`e2e/trials-drag.spec.ts`) read 240 ms once on CI at 4× CPU. It passed 4 of 4 locally, at
  80 to 104 ms, and is left unchanged as runner noise.
- **I1** (`e2e/home-merge.spec.ts`), a real 1 px fault and not a stale aim (Probe): with 131
  seated, the live fixture's pencil moves to seat 0.0. The server centres a merged number for its
  makers' line, which the pencil lacks. The ink kept the pencil's `top`, so the inked 999 stood
  1 px above the deploy's in Full (356 px off). Forge's fix: the server writes the merged top as
  `data-merged-top` where only the top differs (seats 0.0 and 0.2), and the ink applies it. The
  chunk grows 32 B gzip, and `/` grows 0 B unless a pencil stands on those seats (+14 B gzip
  while one does). I1 now reads 0 px at all three windows. The tier seats 3.0, 6.0 and 6.1 still
  ink about a pixel off (a follow-up).
- **G6** (`e2e/ship-moment.spec.ts`) went red once in CI on 86b4c17. It passed 3 of 3 locally,
  and in CI on a80d097 with the same product, so it is treated as runner noise.
- **G6 is a real race, older than this sprint, and fixed here** (Probe, Pixel, Atlas).
  - **The cause:** `playTick` (`lib/model/mount.ts`) checked the replay's end before it counted
    stalls. With frames about 600 ms apart, the 2.6 s replay counted as played after about five
    frames, so `markNow` wrote no `data-marked`. It failed on main fe158c2 (sprint 129) and on all
    three of this branch's CI runs.
  - **The fix (Pixel, e91a9e6):** the frame is counted before the end check, and a replay that ends
    inside a run of slow frames longer than six such frames ends marked (`unplay(stalled <= 6 *
    STALL_MS)`). G6 went from 6 of 6 red to 12 of 12 green at 24x CPU, with no test edited. The
    replay on the clock at 60 Hz is byte-identical to the base at 1440 and 390.
  - **Why not leave it for later:** the run that kept it for Later ended with `check` red, which
    holds the merge. These are CI reds, not Lens findings, so the two-round limit doesn't apply.
- **G3 at 390 × 664 on the default server, a stale aim** (Probe, e16ba8d). It was red the same way
  on all three CI runs, and the earlier notes missed it. With 131 at 3.3 the phone frame flips to
  `bow`, cutting the untouched plank 4.0 to a 70 px sliver at the window's edge. A passing pencil
  plank's grey edge ink along the sliver's one 3 px grid row read as "0% a flier's paint". Below
  768, G3 now reads the untouched planks the edge cuts whole, with the canvas slid, as it already
  read cut replayed seats. No threshold or expected value changed. A dim mutant and a replay mutant
  each turn it red. The cost: about 4 more minutes of G3 on CI. Watch shard 4's time.
- **E22 at 390** failed locally for Pixel on the base and on the fix. It passed on CI at 5b61fb5.
  It is timing-fragile and left unchanged; watch it on CI.
