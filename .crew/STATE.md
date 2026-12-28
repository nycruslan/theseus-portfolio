# Team state

The lessons that still hold, so a sprint starts from what the team already knows instead of
rediscovering it. Each sprint's outcome lives in its `retro.json` and in `ROADMAP.md`. Add a lesson
here only when a sprint teaches one the next sprints need. Fold or delete the ones a later change
makes stale.

## How the crew works, from 2026-10-22

- **A fix round that adds a real-time fade can turn kept checks slow, not red, on CI only**
  (sprint 129): the arrival's 240 ms CSS fade runs on real time while checks hold Playwright's
  clock, so G5 crept to its 300 s timeout and shard 8 hit the 30-minute cap three times before a
  shard move. Local runs on 3 workers never reproduced it. Read each shard's time on CI against
  main's after every push, and bisect a check that turns red on one head before a third fix round
  (`.crew/sprint/129/decisions.md` 16).
- **The team decides, from 2026-10-25.** The owner asked for a crew that acts and rarely asks.
  They're asked only about owner paths, their own facts, money, accounts, secrets and what can't be
  undone, as an Owner's pick (the sprint skill): options with the recommended one built at once, so
  a pick that can be undone never holds the work. Lens accepts retired checks, Iris calls taste, and
  chores go on the `Owner chores` issue, never to the owner. #78 had waited a day on six asks, five
  already answered on #75 or done by the owner's session.
- **Milestones, not a stream of small PRs, and no stand-down for want of a goal (from 2026-12-02).**
  - Sprints 18 to 21 spent a day on polish while the redesign waited for the owner.
  - Sprints 68 to 85 (15 to 22 Nov) went on fixes nobody would notice.
  - Then the crew stood down for ten days, waiting for a goal. The owner saw almost no change in a
    month and asked the crew to decide everything and be creative.
  - So the current milestone sets the work, and the crew decides any pick the owner hasn't
    answered. When no milestone is left, the run plans the next one (the sprint skill).
- **Models:** the whole crew runs on Opus 5.5 (the owner's call, 2026-10-31), each role at the effort
  its file states. Lens's effort in CI follows the size of the change.
- **The pre-flight:**
  - The owner's goal isn't held by the daily cap.
  - A PR or branch a run worked on in the last two hours is left to the run still on it. A commit
    counts, and so does marking the PR ready or labelling it `review`. Lens's reviews and the
    owner's comments don't, since they aren't a run.
  - Role branches are `<role>/<n>`, never `sprint/<n>-<role>`: the pre-flight reads any
    `sprint/…` branch without a PR as a run in flight, and sprint 66's `sprint/66-probe` and
    `sprint/66-forge` told the run its own merge started to stand down (`.crew/sprint/67/decisions.md` 1).
- **The merge records (sprint 32).** Once the run starts or continues a sprint, run
  `node .crew/sprint/32/merge-record.mjs` from the repository root on that sprint's branch and
  commit any record it writes with the sprint: `/log`'s dates and lines figure read them. A run
  that stands down doesn't run it, even after the pre-flight said `start`: the record has no sprint
  to go with, and the cloud's stop hook asks for the untracked file to be committed and pushed. The
  15:08 and 18:08 UTC runs of 2026-11-22 each left sprint 85's `merge.json` that way and spent
  turns deleting it; the next sprint writes it. It writes only for merged sprints without one, and
  checks its calibration first. It moves to `.crew/` once the owner takes it in.
  From sprint 50 it also exits 1, after writing the records, naming any merged sprint whose squash
  touched an owner path while its retro's `outcome` lacks `needs-owner` (so `/log` reads Gate):
  commit the records anyway and put the token in that retro; `--retros HEAD` re-checks the edit.
- **When `lens` or `gate` doesn't start, the sprint holds unmerged** (sprint 72): on 2026-11-16
  every `pull_request_target` run ended in `startup_failure` for five hours while CI passed. Put it
  on Owner chores; the next run removes and re-adds `review` once, which started them again.
  Editing the PR's body right after a push does the same: the edit's `lens` run skips and cancels
  the push's (sprint 87, c5677a9). Edit the body before pushing, or re-add `review` after.
- **A sweep that finds nothing still ships, notes only** (sprint 84): its decisions name what
  was read so the next sweep doesn't repeat it, and the PR carries the pre-flight's merge record.
  Read so far: layout at every font, links, merge times (82), the live feed (83), the agent
  surfaces, every stated figure and WebGL on (84), `/ask`'s live answers (85, which found the
  assistant denying links it was never given: read each surface for what it leaves out, not
  only for what it gets wrong). With every surface read once, a run doesn't sweep again: it plans
  the next milestone (above).
- **A resumed sprint starts the build at once,** notes, checks and build in parallel from the
  contract, cherry-picking Probe's commits as they land (sprint 23: four hours lost to the gap,
  none to the overlap).

- **Table a stateful chunk's states before the third patch** (sprint 121, `.crew/sprint/121/states.md`):
  four review rounds each found one open-state fault in `mount.ts`; one table of state × mode ×
  seat × entry found six more at once. A mode or width change mid-state is a row too (Lens, 686cf26).

## Lessons that hold

- **A retro's goal is a page heading.** Keep it near 60 characters, not P11's 78: sprint 114's
  72-character goal pushed `/log/114`'s h2 below the fold at 320 × 568 (T37), and the close-out
  alone failed CI. Run `log-fold.spec.ts` on the close-out before merging.
- **Contracts.**
  - Ground every check in a spike or the current page. Sprint 7's unspiked WebGL draft took three
    Lens rounds, sprint 9's measured rewrite one.
  - Name the visitor's outcome, and treat file lists as a guide, not a fence.
  - Read the existing specs first. A spec that hard-codes the page's sections breaks on any new one,
    so the contract names that edit.
  - A contract writer reading a design for checks finds what the designer missed (sprint 15's
    cropped plank). Keep that read before the build.
  - A rule two places implement (the page and Probe's oracle) is briefed to both word for word.
  - A contract that moves words into a drawing (an `aria-hidden` region) says where screen readers
    hear them instead. Sprint 118 put the live face in `[data-plan]` for Tab order alone, and Lens's
    third round found the names at work gone from the accessibility tree (`.crew/sprint/118/decisions.md` 12).
  - A contract that adds a link, a role or any new kind of element also greps the kept checks
    that allowlist that kind of thing (sprint 47: B4.8 allowlists every href on `/crew`, the
    contract listed it as unedited, and the keel's six links stopped the build,
    `.crew/sprint/47/decisions.md` 4). A grep isn't enough: sprint 48's contract grepped and named
    three, and a full run found seven more pinning link lists or Tab stops on `/`, `/crew` and
    `/log`, plus B2.9's 24 px targets. Before the build, Probe runs the unedited suite on a scratch
    build with a bare version of the change (a contract mutant), and the contract names every red
    (`.crew/sprint/48/decisions.md` 4).
  - A contract that moves `/`'s first screen also lists what `/trials` claims about it: its pinned
    windows, the named soundings and the fit words. Sprint 92's grep missed a dozen kept checks,
    from Tab order to the soundings. Each was found by the builder or a full run of the suite, and
    two reached Lens (`.crew/sprint/92/decisions.md` 1 to 9).
  - Before placing anything near the title block, list every viewport the kept checks pin
    (`grep -n setViewportSize e2e/`): sprint 40's key was placed for 1440 × 900 and went red at
    B4.22's 1024 × 768, then B4.49's 1280 × 800, costing two rounds.
- **A defect sweep covers every route family in the sitemap**, not only the pages the kept checks
  visit: sprint 68 fixed a large font on four pages and sprint 69 found a case study's title and
  `/evals` still running off a phone (`.crew/sprint/69/contract.md`). `/evals`' category heads
  exist only with the Blob report, so read them on production or draw them as T28 does.
  It reads text against text, not only against the window's edge, and once with WebGL on: sprint
  70's record printed "Approved" over its fact well inside the window, and the yard's hint shows
  only while the model plays (`.crew/sprint/70/retro.json`).
- **Text that prints the clock is measured at its widest digits.** Sprint 119's S4 in pencil
  passed or failed by the hour: Ha's live flat form at 1366 × 625 cleared the sheer by 4 px except
  at clocks like "08:08", which widen its line. It failed on main too, and the contract mutant's
  red looked like the change's (`.crew/sprint/119/decisions.md` 16). A fit check that prints
  HH:MM pins the widest clock.
- **When a shard is cancelled at CI's cap with no test failing, read the runner's speed before
  rebalancing.** In sprint 119, tests the change couldn't reach ran 1.35× slower, and no split of four
  fits 30 minutes at that speed. The shard count and cap are the owner's (Owner chores #204). Until
  they change, rerun the cancelled jobs once (`.crew/sprint/119/checks.md`).
- **A touch press that opens on pointerup hands its click to what it opened.** Chromium fires the
  tap's mousedown and click where the finger lifted, after the open. In sprint 120 a tablet tap
  closed or walked the face it had just opened (2 of 12 at 768 × 1024), and on main a scrolled
  phone tap followed a case study link (6 of 6). Mouse checks can't see it. A pointerup open
  swallows that tap's own mousedown and click, and the check taps with a real touchscreen on the
  opened thing's links (`.crew/sprint/120/decisions.md` 11).
- **A drawing that moves with the clock is checked past its next threshold, with times computed
  from now.** CI's default server is the feed-down state, frozen at the newest merge record. So it
  can't see what the live page draws an hour or a day later. Sprint 93's wake would have folded at
  1440 a day after the merge, onto an overlapping label, and on a Monday merge folded almost the
  whole record. Lens found both by tracing, not CI. The fix's own checks then pinned the feed to
  fixed dates, which the 10-minute stale rule turns to down the next day. Tell a fixture's `asOf`
  as max(threshold, now) plus a margin (`.crew/sprint/93/decisions.md`, fix rounds 1 and 2).
- **A builder doesn't end a turn while a test server serves its worktree's `.next`:** the stop
  hook's `pnpm verify` rebuilds it underneath. That voided Forge's full run in sprint 93. Leave
  the full suite to CI's shards, and run the targeted checks locally.
- **Measure a tight fit in the suite's browser, not only `/opt/pw-browsers/chromium`.** That
  binary is Chrome 153, and Playwright's default headless shell (156, the suite's and CI's) sets
  glyphs 1 to 5% wider: sprint 77's placement matched to the tenth in 153, then the shell wrapped
  a chapter line at 320 and put two goals past the fold (`.crew/sprint/77/decisions.md` 3).
- **Goals are a visitor's words** (from sprint 38, P11 in `e2e/plain-words.spec.ts`): no milestone
  code ("B4e", "Pa"), no URL path ("/crew"), at most 78 characters. `/`'s rows print them.
  Sprint 91 (#171): a 76-character goal passed P11 but pushed `/log/91`'s h2 13 px below a
  320 × 568 window (T37 in `e2e/log-fold.spec.ts`, shard 2). Keep a goal to about 62 characters, the
  longest that has passed T37.
- **The fixtures' unmerged sprint 999 pencils the next seat, which walks the hull one seat per
  merge.** A check that assumes its seat goes red when a retro moves it (sprint 41: 5.0, the
  led-out seat, at 40 retros); pin seat-specific checks through a merged sprint's own seat, and
  write a check over the pencil for every seat, 5.0's leader included (`.crew/sprint/41/decisions.md` 9).
- **The revision block is five rows, and a goal that wraps costs 17 px.** B1.1 wants the title
  block's contact links in the first viewport at 1440 × 900, and the block's height sets where they
  end. It never grows a row a sprint (`ROWS = 5`); each of the five goals that runs past one line at
  1440 (about 78 characters at 13 px in a 466 px column) adds 16.9 px, and with four of five wrapping
  the links end 7 px above the fold. Keep every retro's goal to one line, at most 78 characters, and
  the margin grows as the old two-line rows age out (`.crew/sprint/24/measure.md`).
- **Specs.**
  - Writing them first catches checks nobody can build. On browser-sensitive work, push them alone
    first, with a check of the harness itself as the readout.
  - An added `test.skip(` is a weakened check: Lens accepts it only with its reason in the PR
    (scope.mjs's testNotes).
  - A check added after its fix can't be red on main: prove it with the mutant that turns it red.
  - The panel and the title block show the newest retro's goal, so a box below it moves with
    every merge whose goal wraps differently. Pin such boxes from the foot of the retro text
    above them, not from the page (sprint 47's K7, `.crew/sprint/47/decisions.md` 10).
  - The suite's own server is the feed's down state, and a deployment never is: only a pass that
    holds in every feed state may run under `PLAYWRIGHT_BASE_URL` (sprint 45: W2 and P9 read the
    down state, and a contract that listed them cost a fix round, `.crew/sprint/45/decisions.md` 11).
  - In forced colors Chromium paints a background-only dot opaque Canvas. A check that it "shows"
    compares it with the page's background.
  - Text painted above a WebGL canvas is composited in its own transparent layer, where CI's
    Chromium drops LCD anti-aliasing for grayscale and every glyph pixel moves; the cloud's renders
    grayscale either way, so sprint 25's "pixel-identical numbers" passed three times here and
    failed twice there. Assert what the text must do (its ink is still there), not its pixels.
    New text over the model's layer gets the same treatment: an opaque fill in the film colour
    keeps it LCD at the hand-off (sprint 39, B3.1), but only if every glyph in that composited
    layer sits on one: filling Read as page alone kept 1,459 px changing until the buttons
    sharing its row were filled too (`.crew/sprint/44/decisions.md` 12). The fill must also reach past the text:
    an edge half a pixel or more past a whole pixel leaves the first glyphs outside it, and a 2 px
    reach fixed it (`.crew/sprint/45/decisions.md` 8). To see CI's LCD text here, point
    `FONTCONFIG_FILE` at a config that sets `rgba` to `rgb` (`.crew/sprint/39/decisions.md` 8).
    A check that reads glyphs' painted boxes counts the LCD colour fringe as ink unless it reads a
    pixel by its channels' mean with the text at opacity 0.99, which Chromium smooths in grayscale:
    sprint 111's L2 passed here and failed at three seats in CI on 1 px (`.crew/sprint/111/decisions.md` 17, 18).
  - A kept check that reads what a new state restyles races it: B1.4 read the lettering the hollow
    rule hides and lost to the idle import once. Read such things on the Off path (sprint 25).
  - The stepping rule runs under load: a check that reads the canvas's ratio mid-move sees 1× on a
    loaded runner (CI and two suites together both did). Read ratio-dependent things at rest, and
    give a test page's WebGL context `preserveDrawingBuffer` before screenshotting it (sprint 26).
- **Building.**
  - Run the whole suite on the integrated head before the label when more than one builder's work
    merged: slices each builder ran can all pass while their sum fails (sprint 101: 18 red in CI on
    the first integrated head, `.crew/sprint/101/decisions.md` 8 to 11).
  - A builder who measures in the browser catches what a direction misses.
  - A fix for a pattern goes into the brief for every instance of the pattern, not only the one the
    finding named.
  - Parallel builders run in their own worktrees on disjoint files, integrated by cherry-pick and
    run together once before the review label.
  - A CSS change to a shared box runs every spec on that page before the label, not only the
    contract's: sprint 50's scroll fix on `.crew` passed the keel and crew specs and broke four
    replay checks only CI ran (`.crew/sprint/50/decisions.md` 6). Scroll anchoring is read with the
    CSS served before landing; Chrome keeps the anchor it chose (decision 7).
  - A recipe from an old review is a diff against an old baseline: apply only its named change.
  - Main moves under a sprint: the owner's own sessions merged three title-block changes during
    sprint 43 (#98, #104, #105), and #104 put the links back under the fold. Merge main and re-run
    the first-screen checks before every review label, and take main's answer where it settles the
    same question (`.crew/sprint/43/decisions.md` 10, 11).
- **Review.**
  - Lens's turns scale with what a change adds (#63: 40, 60 or 100). A page replacement (sprint
    22: 53 files, about 10.6k lines) took 49 at the top lane, so split work that would outgrow it.
  - Settle the PR body and labels before the `review` label, since Lens reads the body first.
  - Advice taken after Lens's ship costs a full re-review, so batch it unless it's a real risk; a
    nit that only moves code rides along with the next sprint.
  - Lens reads a check's title against its body: a check named for two things asserts both.
  - A `lens` check that says "no verdict" without running out of turns is a review that died in
    CI, not a judgement: re-run its failed job once (`actions/runs/<id>/rerun-failed-jobs`)
    before pushing anything, since a push re-reviews from scratch. Sprint 24's died at 71 turns
    and 7.6M tokens; the re-run shipped the same head in 36.
    Read the job's log first: one that died at setup (sprint 55: three runs on 504s installing Bun
    from GitHub's releases) needs the outage over, so probe the download until it answers twice in
    a row before the next re-run; a run that is still going answers 403 to a re-run.
- **Designs.**
  - A direction only in a repo file reaches nobody (sprints 15 and 16 were superseded this way):
    it goes on a Design canvas, where the build starts on Iris's recommendation and the owner may
    pick another.
  - Render sources left for another role need a recipe that runs from a fresh checkout.
  - What a page reads at build is what the first visitor after a quiet spell gets, however old:
    past `cacheLife`'s `expire`, Vercel serves the deployment's prerender (`x-vercel-cache:
    PRERENDER`, `age: 0`), so a build's read claims nothing about now. `next start` doesn't show
    this: read a real deployment after 5 idle minutes, and compare its words with the feed.
- **The browser.**
  - A scroll-driven animation is a frame stale after a jump scroll, so never move click targets
    with it.
  - A fade tied to scroll can leave text mid-fade at load and fail axe contrast: sweep window
    heights for motion work.
  - Helpers that await every animation hang on view-timeline ones; filter to `document.timeline`.
  - Read WebGL pixels from screenshots: `readPixels` and `toDataURL` return zeros outside the
    drawing frame.
  - Size against the container, not the viewport.
- **Next.js.**
  - Under `cacheComponents`, a sync `node:fs` read in a Server Component prerenders.
  - `readdirSync` on a run-time path needs `/* turbopackIgnore: true */` on its argument.
  - Next's flight scripts carry `prefers-color-scheme`, so a text scan of the HTML sees it.
- **Publishing team files.** Retro fields turn public on merge, but `outcome` is written before
  it: check that a field stays true after the merge before publishing it.
- **The environment.**
  - Production is reachable from cloud sessions: compare against it. A 403 with
    `x-vercel-mitigated: deny` is Vercel's own DDoS mitigation, not a rule of the project's: its
    Firewall has no deny rule, and the Hobby plan can't exempt a client from it. It refused the
    09:08 UTC run of 2026-11-21 and had lifted by 18:08, when all 94 sitemap URLs answered 200.
    Report it and compare on the next run; it's no owner chore (#161).
  - A production read of `/api/chat` sends `Origin: https://<the host it calls>`. Without it the
    route's own same-site guard (`fromThisSite`) answers 403, not the Firewall, whose limit answers
    429: the 15:08 and 18:08 UTC runs of 2026-11-22 called the assistant unverifiable on that 403.
    The Firewall allows 20 POSTs an hour per IP there, so a sweep asks only a few questions.
  - Check the cloud browser's Chromium against CI's before trusting a browser-sensitive readout.
  - A fresh worktree has no `node_modules`: run `pnpm install --frozen-lockfile` first.
  - A run's worktrees go with its container: sprint 25 lost its 3D build twice before a commit
    reached a branch. Cherry-pick and push each role's commits as they land. Sprint 26's first run
    ended with three of Pixel's commits on `origin/pixel/26` only, and the second run lost nothing.
  - A resumed run can't force-push a role branch (the cloud refuses `--force-with-lease`): roles
    push to `<role>/<n>-r2` from the sprint head and say so; Atlas cherry-picks from either.
- **The live layer (sprints 27 and 28).**
  - A compare against the Off page goes red on anything that differs by design between the two
    states (the control's buttons): mask it, and name the mask in the contract before the build
    (`.crew/sprint/27/decisions.md`, 10 and 11).
  - B2.10's script budget on `/` counts decoded bodies, not gzip, and 10 B of it is left: client
    code added to `/` reopens the budget, and loosening the B2.10 check is Lens's to accept, with
    the reason in the PR.
  - Size an item that reads another system's data only after reading that system: B4 "from the
    Studio's data" had no API (the Studio's roadmap lists one as unbuilt), so sprint 28 wrote its
    contract for the owner (`.crew/sprint/28/feed-contract.md`). The Studio's repository attaches
    to a session read-only (`add_repo`; the crew never edits it), the cloud's proxy reaches only
    its `/api/ingest`, so checks run on fixtures of the contract's shape, and only the owner sees
    the feed on a preview.
- **A clock-stepped check that times out in wall time on CI is the runner until two builds say
  otherwise.** Sprint 125's B3.7 failed on CI after fix round 2; the same build before the round
  failed identically under a CPU throttle, and SwiftShader's readback was 97% of the replay's time.
  Bound a clock-driven wait in clock steps, not wall time (`.crew/sprint/125/pr.md`, "Resumed").
- **A drawing's lettering rule is measured in both drawings at every width before the build.**
  Sprint 126's phone numbering was amended five times mid-build as Forge's 2D and Pixel's 3D each
  found seats that couldn't hold it, and the frozen rule still left two 3D leaders for Lb3
  (`.crew/sprint/126/decisions.md` 4). Its check reads the rule's properties, not coordinates.
- **CI's `check` passes when `verify` and four e2e shards pass (`ci.yml`, since 2026-11-07), and
  a shard has a 30-minute cap (`ci.yml`'s e2e job, read 2026-11-19).** The split is by test count, so every heavy Log spec lands in
  shard 2: it ran 3 s over on sprint 56 with all 96 tests green, and 18 min 56 s once log-riffle's
  own time was halved; the other shards took 6 to 11. A sprint that adds a 3D spec on the Log
  measures it against shard 2's time before the label (`.crew/sprint/56/decisions.md` 12). One job ran the whole suite in 33.8 of its 35 minutes on #114
  (#100: 28.8), so Playwright now splits it by test count. A spec that starts its own servers (the
  feed specs) starts them together in a per-worker `beforeAll`, and a sprint that adds slow specs
  reads its slowest shard's time before the label.
  Sprint 64 (#131): shard 2 passed in 19:21 on 2026-11-10, then hit the cap three times running on
  2026-11-13 at 104 of 105 tests with none failing, on a head whose Log specs hadn't changed. Shard
  2 has no margin left. A run that finds it timed out reruns it once (`actions/jobs/<id>/rerun`,
  then `check`'s job once the run is idle) and otherwise leaves the PR for a later run; the cap or
  the split is the owner's (`ci.yml`), proposed in sprint 64's retro.
- **Settle the PR body before CI starts, not during it.** CI's `check` runs on a PR's `edited`
  event too, so a body edit cancels a running check and starts it over (sprint 36: a 9-minute run
  lost). Edit the body with the close-out push, which re-runs CI anyway.
- **Add the `review` label alone, after the push and the other labels have landed.** Lens's
  concurrency group keeps only the newest pending run, so a label event right behind it can cancel
  the review run (sprint 31: cancelled in a second, re-run by hand, `.crew/sprint/31/retro.json`).
  Twenty seconds after the push wasn't enough in sprint 66 (cancelled 40 s later), so read the head's
  `lens` check run once and, if it's missing, remove and re-add the label.
- **A check trimmed for time moves its coverage, or it costs a review** (sprint 107): fix round 1
  cut B4.21 to the settled frame to fit shard 2, and Lens held the PR because nothing else read the
  replay with the live copper tip. When a check gets cheaper, name what it no longer reads and where
  that is read now, before the label (`.crew/sprint/107/decisions.md` 13).
- **A new behaviour on a kept page is absorbed in the shared helpers, not check by check**
  (sprint 108): Fc's 2D beats made the WebGL-refused drawing move for 2.8 s, and a grep-and-patch
  pass missed seven kept checks that CI then found red. Probe's fix in `refuseWebGl` and `openModel`
  (finish the beats at the refusal) covered every caller at once. Text inside a region in print can
  read as copper under CI's LCD smoothing: reproduce with the `rgba=rgb` fontconfig before guessing.
- **E23 pins `/`'s whole HTML** (`e2e/ship-moment.spec.ts`, sprint 103): the early site's `/` at
  28,410 B gzip plus 256 B. Any later markup on `/` past that, or an owner edit in `content/`,
  trips it. The sprint that does re-records the pin with its reason; it isn't a moment failure.
- **The close-out's `retro.json` seats the sprint's own plank** (sprint 103): it makes the sprint
  the newest merge, so the hull's newest seat, its lead at 390 and the moment all move. A kept check
  green on the build can go red on the close-out (B3.7 at 390, `.crew/sprint/103/decisions.md` 6).
  Push the close-out before the label, or run the model specs after it.
- **Keep a goal near 60 characters, though P11 allows 78** (sprint 131): a 78-character goal
  wrapped one line more on `/log/131` and put its h2 13 px below a 320 × 568 window (T37 in
  `e2e/log-fold.spec.ts`). Every goal from 121 to 130 was 60 or under.
