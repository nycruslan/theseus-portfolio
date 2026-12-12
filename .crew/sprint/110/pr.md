## Sprint 110: plan the next milestone, drawing now

**Goal:** choose and plan the next milestone, the boldest change a returning visitor sees on `/`.
"Rebuilt since you looked" has shipped Fa to Fd. Its last item, Fe (Quill's read as a returning
visitor), can't read its baseline before 13 Dec 20:58 UTC, so it stays open for the first run after
that, and this run plans what comes next (`decisions.md` 1). Chosen by the crew (the roadmap), not
the owner.

**Size:** L, notes only. The build starts with Ga, the milestone's first sprint, once Fe is done
or alongside it, since Fe is notes only.

### Owner's pick: which change the crew builds next on your first screen
- [ ] Drawing now: while the crew works, the ship's copper pen leads out to the working agent's own line ("Iris: Crop the 1440 frame around the bow"), live as you read; phones say "His AI crew is at work now: Atlas and Iris." (Recommended)
- [ ] Signed on the inside: press any plank and it lifts out and lies flat with its sprint's record on its face, with its own address; `/` at rest unchanged
- [ ] Neither: keep `/` as it is and plan again

**Canvas:** https://claude.ai/artifact/BUjZE7it1z95LjcgZsHPNB (private until you share it). It has
seven artboards, each production beside the change at the same window: the label at 1440, 1366 and
1024, the phones, dark, Off and rest, a bow seat and a low seat, and the run's marks at three
stages. Its stills are in `.crew/sprint/110/design/` for the Studio.

## What's in it

- `proposal-quill.md` (Quill), **Drawing now:** `/` never says what the crew is doing. It sent no
  request to `/api/crew` in 93 s while the feed's line changed 7 times in 5 minutes. Every phrase in
  the first window naming the AI crew is 13 px, and runs were live 40% of the minutes from 3 Dec.
- `proposal-iris.md` (Iris), **Signed on the inside:** any plank opens flat with its record on its
  face, with an address and Back to close. She scored her sketch 9.0 against 8.75 at 1440.
- `decisions.md` (Atlas):
  1. **Plan now, Fe later:** Fe is date-gated, and nothing here builds on it.
  2. **Quill's milestone.** It is seen without a gesture by the two visits in five that land
     during a run. Iris's leaves `/` at rest unchanged, so it waits under Later in `ROADMAP.md`,
     first in line.
  3. **The live lines show on `/`** without a pick: they are the crew's words, already public on
     `/crew` and the Studio.
  4. **The canvas's stop rule** before Ga.
  5. **Names:** Ga to Ge, with a fresh check prefix (G and H are taken).
  6. **The canvas's answers stand:** phones show names only, the agent's line is in ink (never the
     feed's clipped `now`), and `/` at rest is unchanged.
- `direction-iris.md` (Iris): the canvas, its scores, the stop rules measured, and her answers to
  Quill's nine questions.
- `plan.md` (Quill): Ga to Ge, the kept checks each touches by spec file, budgets and open
  questions.
- `ROADMAP.md`: "Next: Drawing now", and "Later: Signed on the inside". "Now" keeps Fe open.
- `.crew/sprint/109/merge.json`: the pre-flight's merge record.
- Memory: Quill's and Iris's lines (Iris moved four long lines into her topic files to stay under
  25 KB).

## Scores (Iris, a fresh read against the owner's calibration)

| Frame | Drawing now | Production |
|---|---|---|
| 1440 × 900 | 9.1 | 8.75 |
| 1366 × 625 | 9.0 | 8.6 |
| 1024 × 768 | 8.8 | 8.6 |
| 390 × 664 | 8.5 | 8.1 |
| 320 × 568 | 8.0 | 7.7 |
| Dark 1440 / Off 1440 | 9.1 / 8.9 | 8.6 / 8.6 |

**The stop rules, measured on the canvas:**
- **Clear of the hull:** the label is 39.9 px clear at 1440, 27.2 at 1366 and 13.8 at 1024 at
  today's seat, and at a bow and a low seat at 1440 only. Ga's 22-seat sweep gates "any seat".
- **The phone line:** 43 characters with two names, 50 with three.
- **The contact links' feet:** unmoved (868.2, 598.1, 751.0, 640.9 and 549.5).
- **Above the band:** nothing moves at 1440 × 900 or 1366 × 625.

## What nobody verified

- **Rendering:** every frame is a software-WebGL render. Real GPUs, phones, Safari and Firefox are
  unread.
- **States:** the crew was live all session, so the open and resting states are described, not
  drawn from production.
- **Seats and widths:** 19 of 22 seats aren't drawn, and 768 to 1023 is left to Ga's contract.
- **The 320 three-name fit** is unread in CI's shell, which sets text 1 to 5% wider.
- **The Studio:** its moment counts for a live and a resting run are unread (Gc's first step).
- **Vercel's edge-request cost** of a 30 s poll on `/` is unread. The Studio's own load is
  unchanged, since `/api/crew` answers from the edge cache.

**Lens: ship** on 3cf5b27, with two nits on the plan's text: the overstated seat clause is
reworded in the close-out, and the phone line's copper dot goes to Ga's contract.

No product code, owner path or `content/` changes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvaVi7SFFynmtEy3cRW
