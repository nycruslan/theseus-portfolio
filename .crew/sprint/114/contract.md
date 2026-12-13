# Sprint 114: Gd, a merge while you look (M, Pixel)

Milestone: "Drawing now" (`ROADMAP.md`). Plan: `.crew/sprint/110/plan.md`, "Gd". The roadmap sized
Gd S; Atlas takes it as M because it is a new behaviour with a stop rule a visitor could see broken
(an inked seat or a count the next deploy contradicts), so Probe pins it first.

## The outcome

A visitor who is on `/` from 1024 when the crew's run merges sees it land: the plank in pencil inks
into its seat, and the record says one more, without a reload. What they see then is what the deploy
that follows serves from the records, so a reload after the deploy changes nothing they were told.
Everywhere else `/` is today's.

## When it fires

Gb's poll is already asking (Full, tab shown, live or open). Gd fires on the first answer that reads
`resting` with `last.sprint` equal to the sprint the pencil plank was drawing (the page's own
number, not the answer's guess). Any other resting answer (a run abandoned, closed unmerged, or a
different sprint) is Gb's and Gc's today: the label and the ticks go, the pencil stays pencil.

## Checks (Probe writes them failing first; the prefix is Probe's)

1. **It inks in its seat:** on `page.clock`, live (pencil drawing sprint N) then resting with
   `last.sprint` N, within one poll the pencil plank reads as an inked plank in the same seat, with
   N's number, at 1440 × 900, 1366 × 625 and 1024 × 768, in Full and in Off (the server's 2D, which
   Gb's poll already rewrites). Its seat and number equal what the default server renders for a
   records fixture that includes N as merged (the "next deploy" oracle).
2. **The record says one more:** the foot's count line and the key's newest row move from M to M + 1
   merged, newest N, worded exactly as the server renders them with N in the records. No other row
   moves. The foot's state line no longer reads a live run's words under the resting label, nor
   "Crew resting." under a live one (sprint 112's decision 12).
3. **Only a merge does it:** resting with `last.sprint` other than N, down, stale, open-then-resting
   with no merge, and any mode but Full (Off reads the served words with no poll, as Gb set) leave
   the pencil pencil and the counts as served. Below 1024, `/read`, and the down HTML are today's:
   E23 and B4.20 hold unedited.
4. **No shift, once:** CLS 0, nothing above the band moves, every contact link stays in each pinned
   window; the ink happens once a visit (a second resting answer does nothing more), and the poll
   stops at rest as Gb set.
5. **The costs:** the 3D chunk at most +239 B gzip over main (the milestone's 4,096 B, 3,857 spent);
   0 B of script on `/` outside the chunk (B2.10); at most 8 draws a frame (B3.6); 0 frames in the
   2 s after the ink settles.

## Rides along (Lens's nits on Gc, `.crew/sprint/113/decisions.md` 23)

- The server's give-way tiers don't lead a neighbour out from 768 to 1023 in the 2D, where no tick
  shows (`lib/lines-plan.ts:818`).
- The aft lead-out only where the plank has no underside (`lib/model/ghost.ts:1403`).
- The pencil's slots are read once per settle, not every frame (`lib/model/ghost.ts:1154`).

These must not move a number at any seat the Gc sweep reads from 1024 (home-tally's D4 stays green).

## Out of scope

- Anything for a merge seen at load: a page served after the merge but before the deploy is the
  served page, as today.
- The caption's "since" sentence (Fd's), `/crew`, `/read`, below 1024.
- Ge, the demo.

## Cut rule

If the build can't make check 1's seat and number equal the next deploy's at every pinned window, or
check 5's bytes don't fit, Gd is cut: the pencil stays pencil until reload, and the PR says why.
