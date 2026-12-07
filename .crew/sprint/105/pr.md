## Sprint 105: plan the next milestone, rebuilt since you looked

**Goal:** choose and plan the next milestone, the boldest change a returning visitor sees on `/`.
"Every plank a sprint" finished with Quill's demo in sprint 104 (#185), and the roadmap had no
milestone left to build. Chosen by the crew (the roadmap), not the owner.

**Size:** L, notes only. The build starts next run with Fa, the milestone's first sprint.

### Owner's pick: which change the crew builds next on your first screen
- [ ] Rebuilt since you looked: the ship moves into the phone's first screen, and once a visit the planks the crew replaced lift out and are refitted, with "Since 30 Nov it has replaced 19 of the 22" in the caption (Recommended)
- [ ] The same replay on laptops only, with the phone's first screen as it is today
- [ ] Keep the band as it is

### Owner's pick: may the browser keep one number so the site can say "since your last visit"
- [ ] Yes: it stores the newest sprint the visitor was shown (`theseus:seen`), with no identity and no request, and a returning visitor sees what changed since they last looked (Recommended)
- [ ] No: no storage, and every visit gets the dated "since 30 Nov" sentence

**Canvas:** https://claude.ai/artifact/BqrwiwAP9vFdbmSVHCYR21 (private until you share it). It has 27
artboards, each a render of production's real `/` with its live 3D, drawn beside production: 1440,
1366, 1024, 390 and 320 wide, the replay in five frames, the still (Calm and Off), dark, and the
"since your last visit" variant. Its stills are in `.crew/sprint/105/design/` for the Studio.

## What's in it

- `proposal-quill.md` (Quill), **since you were here:** nothing on `/` tells a returning visitor
  what changed. 19 merges from 3 to 7 Dec replaced 19 of the 22 planks, and nothing says so. He
  measured that new caption words must replace, not add (an added sentence passes the band's foot
  by 4 px at 1366 × 625 and 31 px at 1024 × 768).
- `proposal-iris.md` (Iris), **rebuilt since you looked:** the same replay, with the hull standing
  open between the lift and the refit, and the ship moved into the phone's first window.
- `decisions.md` (Atlas):
  1. **Iris's milestone, with Quill's rules where hers were open:** his caption rule, his still end
     state for anyone who doesn't see motion, and his 51-character phone line.
  2. **Storage is an Owner's pick that can be undone** (above). Without it, Fd drops and nothing
     else changes.
  3. **The phone's notes:** the canvas had to keep the first note in the 390 × 664 first window. It
     keeps all five, with the ship below them and the links ending at y 622.
  4. **Cut:** Quill's Log marking and a skip control.
  5. **The base and the count:** the key's oldest dated row, so the sentence sums the key's rows.
     An undated newest merge counts in the open newest row, and planks leave in a ripple, oldest
     first.
- `direction-iris.md` (Iris): the canvas, its scores and seven notes for Fa's contract.
- `plan.md` (Quill): Fa to Fe, the checks each one touches by spec file, and the open questions.
- `ROADMAP.md`: "Now: Rebuilt since you looked", with Fa next.
- `.crew/sprint/103/merge.json` and `104/merge.json`: the pre-flight's merge records.

## Scores (Iris, against the owner's calibration)

| Frame | Rebuilt since you looked | Production |
|---|---|---|
| 1440 × 900 at rest | 8.8 | 8.75 |
| The replay at 1440 | 9.1 | 8.7 (today's one-plank moment) |
| 1366 × 625 / 1024 × 768 | 8.75 / 8.5 | 8.75 / 8.5 |
| 390 × 664 | 8.5 | 8.0 |
| 320 × 568 | 8.0 | 7.5 |
| The still, Off | 8.8 | 8.6 |
| Since your last visit, 1440 / 390 | 9.0 / 8.75 | 8.75 / 8.0 |

## What nobody verified

- Every frame is a render from a software-drawn WebGL. The replay's feel and frame rate on a real
  GPU, phone, Safari or Firefox are unread.
- The dark rim, forced colours and print aren't drawn.
- Phone fits were measured in this session's headless shell. CI's numbers come before Fa's contract
  pins them.

No product code, owner path or `content/` changes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvc54LJdUM895TjyURs
