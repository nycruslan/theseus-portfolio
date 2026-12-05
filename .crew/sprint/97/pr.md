## Sprint 97: the record on the same terms (Jb)

**Goal** (from the roadmap, milestone "How he decides", Jb): `/`'s foot says in plain words who governed the crew's work, with counts that agree with `/crew` to the digit.

**Size:** M. Contract: `.crew/sprint/97/contract.md` (Quill, K1 to K9). Decisions: `.crew/sprint/97/decisions.md` ("Forge's build" and "Probe's bare run"). Iris's read: `.crew/sprint/97/review-iris.md`.

### What changed
- **The count line,** from one function (`lib/crew-key.ts`, `approvals()`), which `/crew`'s `Approvals` (`components/keel.tsx`) also calls. It reads "95 sprints merged by AI agents Ruslan directs: 81 on the checks alone, 14 on his own call." `/crew`'s sentence is unchanged. The stop rule didn't trip.
  - Where the foot's column can't hold the whole line, "81 on the checks alone, " folds away: a container query at 45.5em, from 1024. Of the pinned windows that is only 1024 × 768. Screen readers and print keep the whole sentence.
- **The lead line in plain words** (`components/foot-record.tsx`), in every feed state:
  - merged: "Newest, 96: <goal>. By Forge, Lens and Probe; merged on the checks alone." (or "on his own call");
  - open: "In progress, N: <goal>. By … so far; waiting for his call.";
  - live: the open line without the waiting part, with copper "drawing now";
  - resting: unchanged.
- **The phone wake's caption** names whose merges they are: "His AI crew: / a stroke a merge." (`components/wake.tsx`). This was Atlas's call: the contract's "His AI crew's merges, / a stroke each." ran 18 px into the strip's drawing at 360 × 560 (`decisions.md`, Forge's 4).
- **`/read` carries the five notes,** right after `#contact` (Atlas's call, from Iris's read). Placed before the links, they pushed the contact row from 380 to 567 px at 375 × 548. After them, the row is at production's 380.2.
- **U15's weight is weighed as served:** gzip at most 8,192 B, plus a raw backstop of 49,152 B. Today it is 24,780 B raw, 4,045 B gzip and 2,849 B brotli. Dropping the duplicate RSC copy isn't cheap: the flight payload carries the wake too. **Lens: this looser raw ceiling needs your acceptance**, for that reason (contract, item 4).
- **Ride-alongs:**
  - Lens's two nits from 96: the short names stay in the accessibility tree on phones, and KeyPlan's doc comment is fixed.
  - Iris's row-label width was built and then **taken back out**. It held at every pinned window, but notes wrapped anew at 1284 to 1292 and 1310 to 1318 wide, which moved the trials sweep (T16). Her own rule was to leave it out in that case.
- `/` adds 0 B of script. No `content/` edits and no owner paths.

### Checks
- **New:** `e2e/sheet-foot.spec.ts` (K1, K2, K3, K5, K7, K8, K9), with reads in `e2e/foot-record.ts` and the oracle in `e2e/first-screen.ts`. K4 is in W9 and K6 in W11.
  - On main, K1, K2, K3, K5 and K9 are red because the words are absent. K7 and K8 are guards.
  - W9 now also checks that the caption's first line clears the strip's drawing. On the contract's words it was red at 360 × 560 and 375 × 548.
- **Rewritten (same assertion, new target; reasons in `decisions.md`, "Probe's bare run"):**
  - B4.22, P8, W1 and W5: the count sentence;
  - B4.22's `leadParts`: the plain-words lead;
  - W9: the caption;
  - W11: the weight read, and the foot heights at seven phones (393 × 659 included);
  - B2.4: /read's allowed facts;
  - sheet :202, P3 and B4.49: the count line, which didn't go red.
- **Retired:** none.

### Results
| Check | Result |
|---|---|
| Probe's bare run (contract mutant, unedited suite) | 505 tests: 493 passed, 12 red, each with its fate in `decisions.md` |
| Full suite, 4b41305 with probe d59f1a4 (Forge, 3 workers) | 509 of 512. T16 to T18 were the row label, since reverted. T29 (/evals, untouched) passes alone. |
| Rerun on 76bd648 (trials, home-notes, particulars, window, phone-window, sheet-foot, headings) | 64 passed; T29 red under 3 workers only, green alone |
| `pnpm verify` on the integrated head (Atlas) | Pass |
| Iris | **Ship**: better than production at 1440 × 900 (9.0 v 8.9), 1366 × 625 (9.0 v 8.9), 1024 × 768 (8.8 v 8.75), 390 × 664 (8.4 v 8.3) and 360 × 560 (8.3 v 8.25), and on /read. axe is clean, light and dark. |
| Floors | W16's band 241.3 at 1024 × 768. The wake switch is 223.4 at 1366 × 595. The links don't move. Below 768 only the foot grows, starting at least 291 px below the fold. |

Screenshots stay out of git. Forge's are in his worktree's `.crew/screenshots/97/` (the merged, live and open foot at each window, /read and the caption). Iris's side-by-sides are in the session scratchpad.

**Not verified:** real GPUs, Firefox, Safari, paper print, the Vercel preview, and K3's owner's-call, no-names and no-goal variants. No fixture shows those; only the oracle covers them.

**Follow-ups** (Iris's review): the goal stub at 1024 (as little as 53 px); "Newest, 96" under "95 sprints merged" (sprint 16 closed unmerged); "on his checks alone" (touches `/crew`'s K12); the notes print with no address; the row-label width, which needs a sweep retake; 1280 × 680's two lost weeks.
