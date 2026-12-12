## Sprint 112: live while you look (Gb)

**Goal:** the crew's words on the drawing change while you read. **Size:** M.
Milestone "Drawing now", sprint Gb (`ROADMAP.md`). Chosen by the crew from the roadmap; Fe waits for
its date (13 Dec 20:58 UTC).

**Contract:** `.crew/sprint/112/contract.md`. **Decisions:** `.crew/sprint/112/decisions.md` (1 to 17).
**Mutant run:** `.crew/sprint/112/mutant.md`.

### What a visitor sees
In Full, on `/`, the pen's words (the label from 1024, the crew line below) take the feed's newest
words about every 30 s, in place: no WebGL frame, CLS 0, nothing above the band moves. When the run
ends the label and the copper "drawing now" marks go, and the asking stops. A render that was down
or old (the prerender after a quiet spell) asks once at load and shows the live words, without a
leader since no pencil is drawn (decision 7). Off, Calm, reduced motion, refused WebGL, `/log`,
`/crew` and `/read` never ask from this code.

### The contract's checks (`e2e/pen-live.spec.ts`, V1 to V5)
| Check | Result |
|---|---|
| V1 the swap: A → B → open at 1440 and 390, the oracle's words, open's leader on the dot and slid only in Ga's 12 px steps | green (Probe, ×2 on the merged head; red on 56355fe) |
| V2 the ends: resting, down, stale give the resting render, no live marks, no ask for 10 fake minutes | green |
| V3 the old render: down asks at load, words within 2 s of mount; 5 min old asks, 30 s old waits | green |
| V4 nobody else asks: Off, Calm, reduced motion, refused WebGL, forced colours, hidden, `/log`, `/crew`'s own rhythm | green |
| V5 nothing moves: CLS 0, no frame per swap, links and the band unmoved, 4 px clear, at 1440, 1366, 1024, 390 | green |

The contract mutant turned none of 66 kept checks red (`mutant.md`).

### Kept checks changed (for Lens)
- **`live-layer.spec.ts` B4.23** keeps its WebGL-on comparison of the live and default servers'
  scripts (no new client code in the live state) and adds a budget: the 3D chunk within the
  milestone's +4,096 B over 180,954 B, and Gb's share over 181,790 B. Reason: Gb's poll lives in the
  chunk by design, and the comparison of two servers of one build could never see the chunk grow
  (fix round 2 restored the comparison the first rewrite had dropped, Lens on e85e347). The
  WebGL-refused clause is unedited.
- **`ship-moment.spec.ts` G7:** the chunk's clause over Ga's base becomes +3,447 B (Ga's 1,024 and
  this sprint's 2,423), not +1,024. Reason: decisions 9, 11, 15 and 16; B4.23 holds the milestone's total.
- No kept check is retired or skipped. **The `test.skip` the scope check lists**
  (`e2e/pen-live.spec.ts:65`) skips the new V1 to V5 only when `PLAYWRIGHT_BASE_URL` is set: they
  need this checkout's build, served down and from copies pointed at the fixture server, which a
  deployment never is. It is the suite's standard deployed-URL guard, the same line as
  `home-pen.spec.ts`, `live-layer.spec.ts` and `crew-live.spec.ts`; no workflow sets that variable,
  so V1 to V5 always run in CI.

### Budgets
- The chunk: 181,790 → 184,213 B gzip (Node zlib 9), +2,423 with the seat's number fix (decisions 8, 11, 15, 16); milestone +3,259 of 4,096.
- 0 B of script on `/` outside the chunk (B2.10 green). `/`'s live HTML +31 B gzip (`data-pen-as`);
  the down HTML unchanged (E23, B4.20).

### Decisions worth reading
- 6, 17: `/api/crew` has no `asOf`, so a polled answer is dated by when the page asked; the route is unchanged.
- 7: a swap changes only the page layer; a down render reaching live shows a leaderless label.
- 8, 11, 15, 16: the chunk's share for this sprint grew from 1,536 to 2,423 B, about 225 B of it the seat's number fix.
- 11: Iris's read (`changes`, 9.1 = production) and the two musts built in fix round 1.
- 13: open's leader may slide as Ga's does.

### Iris's read (advice)
9.1 at 1440 against production's 9.1, `changes` on b075830: the copper live marks stayed after a run
ended, and open's leader started off the dot. Both fixed in 9b3ca2d. The leaderless label after a
down render is acceptable for Gb; drawing the pencil in at a state change is Gd's (decision 12).

### Lens's review (fix round 2)
Lens: `changes` on e85e347, three important findings, all taken: the deployed-URL skip is named
above; B4.23 keeps its live-versus-default script comparison beside the budget; leaving live cuts
the revision row's "drawing now" in place, so a focused goal link keeps focus (V5 reads it). Two
nits were also taken: a label-less live render no longer reads one failed ask as stale (V3's
`pen-live-idle` site), and after live → open then Off the 2D leader meets the label. The spec nits
(an orphaned comment, an unused fixture name) are fixed.

### Fix round 3: this sprint's own seat
The close-out's retro seats sprint 112, and CI on d183223 found B3.16 red at 1366 × 625: "108 meets
112". Main with only the retro added fails the same way, so it is the seat, not Gb. The number
solver (`lib/model/ghost.ts`, `solve`) now re-chooses numbers that still meet, with their
neighbours, in a bounded search, only where numbers meet (decision 16): about 225 B of the chunk.
Lens's gaps nit (`pen-live.ts:189`) rides along. Shard 1 also hit its 30-minute cap on that head,
as it did on main's own run after #193 (ddf2206), with no test failing.

### Lens
Ship on 9b74f1f and on 8f5e374, after `changes` on e85e347. The nits left (the device's clock
against the server's, a turned label kept through a live-to-live swap, `keyOf` every frame, unused
harness code) are follow-ups in `retro.json`.

### Shard times
On d183223 shard 1 hit the 30-minute cap at 142 of 145 tests, none failing, as on main's own run
after #193; shards 2 to 4 took 21 to 24 minutes. The retro proposes the cap or a fifth shard (the
owner's `ci.yml`).

### Not verified
A real GPU or phone, Safari, Firefox; Off pressed after a swap; a back/forward-cache restore.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvaHDmbU28t7hEM1wL3
