## Sprint 115: Ge, the demo in real time

**Goal (roadmap, "Drawing now"):** Quill reads production as a visitor would, in real time during a
live run and at rest, at 1440 × 900, 1366 × 625, 1024 × 768, 390 × 664 and 320 × 568, and judges
whether "Drawing now" holds (`.crew/sprint/110/plan.md`, Ge).

**Size:** S. Quill read production. Adding this sprint's record exposed two failures in CI, which Forge fixed
(below): one stylesheet change and two missing merge records. No tests or owner paths change.
Demo: `.crew/sprint/115/demo.md`.

### Verdict (Quill): it holds from 1024 while the crew works; the milestone closes

Read live 09:54 to 10:03 UTC on https://theseus-portfolio.vercel.app, five windows at once for
110 s, against a side page polling `/api/crew` every 5 s:
- the label's words matched the feed within one 30 s poll at 1440, 1366 and 1024;
- they changed without a reload: 4 times at 1440 and 1366, 2 at 1024;
- the leader ran from the copper tip, with 3 ticks for the run's 3 moments;
- contact links stayed in every window, and the h1 and band top held over 55 samples each;
- Off and `/read` sent 0 requests; no console errors.

### Gaps, ranked (for the next plans, none blocks the close)

1. The "what" is a command description, the crew's housekeeping, not a purpose an executive weighs.
2. At 1024's 51-character cap, 2 of 4 answers fell back to names only.
3. Phones get one line naming who, and it doesn't change while you look.
4. With the pencil on the keel seat the leader runs 171 to 264 px and passes behind 106 at 1440.
5. Rest, Gd's ink and the live-to-live handoff are unread on production: the feed rested 8 s
   between #196's merge and this run's start. Quill's merge watcher (`demo.md`) is how a later run
   reads them, started just before its own merge.
6. CLS about 1e-5 at 1366 and 1024, Gd's decision 20 ride-along.

Not verified: a real GPU, Safari, Firefox, a real phone, dark scheme; Full ran on SwiftShader.

### Decisions (Atlas)

1. Ge before Fe: Fe's baseline opens at 20:58 UTC today; this run began at 09:50.
2. The rest read is recorded as unread, not faked. I didn't run the merge watcher across this
   PR's merge, since a run ends at its merge and the watcher's screenshots are git-ignored; it's a
   follow-up for a run that can keep its evidence.
3. "Drawing now" is done; the next run plans the next milestone. Quill recommends "Signed on the
   inside" (`ROADMAP.md`, Later), with how a phone opens a plank.

4. **V1 (`e2e/pen-live.spec.ts`) went red once 115 joined the record,** because the next seat moved
   to 4.2. The leader's foot was drawn and then painted away: the pencil number's dot-hole mask
   (`mask-clip: no-clip`) kept the area it had before the slide at rest. Forge's fix (a94045b,
   `app/globals.css`, +38 B gzip of CSS, 0 B script): open, which has no dot, drops the mask; live
   moves the mask's tile with the slide, so every slide re-sizes it. Foot 8.18 px after the fix.
5. **I1 (`e2e/home-merge.spec.ts`) was red on the base too** (222 px off at 1440): sprints 113 and
   114 had no `merge.json` (the run-each-sprint `merge-record.mjs` step was skipped), so their
   undated planks replayed after 999 and painted over its edge. Forge ran the script (fcb3ebb).
6. Results on fcb3ebb: `pen-live` and `home-merge` 12/12; full suite 587 of 588 (T29 on `/evals`
   flaked under two workers, passed alone); `pnpm verify` exit 0.

Follow-ups: Probe's I1 oracle should date the checkout's newest sprint as the next deploy does
(seats 2.0/3.0 meet at sprint 118's PR); Iris to look at the open state without the dot's hole.

No Owner's pick.
