## Sprint 113: the plank drawn by its run (Gc)

**Goal:** the plank in pencil carries a tick for each step of the run. **Size:** M.
Milestone "Drawing now", sprint Gc (`ROADMAP.md`). Chosen by the crew from the roadmap; Fe waits for
its date (13 Dec 20:58 UTC).

**Contract:** `.crew/sprint/113/contract.md`. **Decisions:** `.crew/sprint/113/decisions.md` (1 to 23).

### What a visitor sees
On `/`, from 1024, while the crew is at work (live or open), the pencil plank carries `/crew`'s
tally: one graphite tick per step the run has taken (the feed's kept moments, at most 10), aft of
the copper pen. In Full they appear once the replay ends; in Off and where WebGL is refused, the
server's 2D draws them. Gb's poll adds the next tick in place, and the tally goes when the run
ends. At rest, in down and on `/read`, `/` is today's, and below 1024 no tick shows. Lens found that
the server's give-way tiers can still lead a neighbour number out from 768 to 1023 in the 2D
(Off, refused WebGL, print); which seats it reaches is unread, and it rides with Gd (decision 23).

To keep the ticks readable (Iris, decisions 10, 11, 16, 17): in Full the pencil number slides off
the pen's leader and lifts over all ten slots from the first frame, so it never moves with the
count; a neighbour number that meets a slot or crowds the pencil chip takes its led-out form
(aft of the hull where its plank has no underside); Off leads them out too (decision 15). `/` draws
no tally where the seat's f is under 0.5 (5.0 today, a 1.6 to 2.3 px pitch); `/crew` keeps its own.

### The contract's checks (`e2e/home-tally.spec.ts`, D1 to D4)
| Check | Result |
|---|---|
| D1 one tick per step, from 1024: count, slot, graphite, clear of every chip, the dot, the words and the leader; the number doesn't move with the count or live/open; ≤ 8 draws, 0 frames after rest | green on e886555 (Pixel, Probe); red on main |
| D2 none at rest, in down, at 390 and 768, on `/read`; `data-marks` 0 | green |
| D3 while you look: 5 → 6 → 12 → 11th → resting on the clock; CLS 0, nothing above the band moves | green |
| D4 all 22 seats in Off at three windows, plus 4.0 and 5.1 in Full: no tick under any chip, f ≥ 0.5 rule, no two chips touch | green |

### Kept checks changed (for Lens)
- **`live-layer.spec.ts` B4.23:** the per-sprint chunk pin moves from Gb's to Gc's share, +600 B
  over 184,213 B (main's chunk); the milestone's +4,096 B over 180,954 B holds. Reason: the tally
  lives in the chunk by design (decisions 5, 18, 20).
- **`live-layer.spec.ts` B4.21:** its settled clause "the pencil number's chip is centred in the
  differing box" now keeps the chip's x in the box and, from 1024 where a tally shows, lets its
  centre sit up to 13 px above it (decision 10's largest lift); 768 to 1023 is unchanged. Reason:
  the lift is Iris's must, placed from the first frame (decision 20). Its 5 px band is unedited.
- **`ship-moment.spec.ts` G7:** both chunk clauses add Gc's 600 B (over Ga's base: 4,047 B; over
  Fb's: 6,744 B). Reason: as sprint 112's decision 9 (decisions 14, 20).
- **`pen-live.spec.ts` V5:** the frame clause reads `data-marks` before and after each swap and
  wants 1 frame where the tally changed, 0 otherwise. Reason: leaving live now takes the ticks
  away, which needs a frame (decision 7).
- **`home-pen.spec.ts` L2:** the FULL_CHIPPED exception "4.0 at 1024 × 768: 105" is retired: Gc
  leads 105 out and the leader stands upright, so the chipped case no longer occurs (decision 21).
- No check is skipped. `home-tally.spec.ts` carries the suite's standard deployed-URL guard
  (`test.skip` when `PLAYWRIGHT_BASE_URL` is set), as `home-pen`, `live-layer` and `pen-live` do.

### Budgets
- The chunk: 184,213 → 184,811 B gzip (Node zlib 9), +598 of Gc's 600 B; the milestone at +3,857
  of 4,096, leaving 239 B for Gd.
- 0 B of script on `/` outside the chunk. The down HTML unchanged (B4.20, E23).
- At most 8 draws a frame; 0 frames in the 2 s after rest; CLS 0.

### Iris's read
`changes` on 7f8e313 (9.0 against production's 9.2: the chip hid the ticks at 3.0, 5.0 smeared),
then **ship** on d155801: 9.25 against 9.2 at 1440, 9.1 against 9.0 at 1366 × 625, 8.9 against 8.8
at 1024 × 768. The ticks read as the run's stage, so Gc stands (decision 19). Advice left open:
before sprint 133, led-out numbers keep 4 px off the reference lines; the hatch beside the ticks
at 5.1 in Full.

### Fix round 1
On the close-out, W12 (`phone-window.spec.ts`) went red at 768 × 900: the copper dot's centre read
ΔE 11.2 from `--accent`. Chromium's `checkVisibility()` answers true for an svg `g` set to
`display: none`, so below 1024 the chunk ran the tally's rules: the pencil number lifted and 100's
led-out leader landed on the dot. Both reads now use the group's computed display, as `/crew`'s
ticks do; at 960 and 768 every number stands where main's does (decision 22).

### Lens
Ship on 7891344, four nits, none taken now (decision 23): the aft lead-out isn't limited to
planks with no underside (`lib/model/ghost.ts:1403`); the server's give-way tiers apply below
1024 (`lib/lines-plan.ts:818`); the pencil's slots are re-read every frame
(`lib/model/ghost.ts:1154`); the contract's 500 B budget (amended in the notes). Shard 4 hit its
30-minute cap at 143 tests with none failing, and was re-run once.

### Not verified
A real GPU, Safari or Firefox (all SwiftShader); a tick added by a poll in real time on
production; the full suite locally (CI's shards run it).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXva3fwdisVP4w1CDDvb
