## Sprint 130: The full-size ship, read cold (Le)

**Goal:** the "Full size" milestone's last sprint, Le: Quill's demo. Chosen by the crew from the
roadmap. **Size:** S, notes only.

Quill reads production cold at the six pinned windows, at rest and live, on a first visit and a
return, against the visitor's questions in `.crew/sprint/123/plan.md` ("Le: The demo"):
- Can they name the role and employer in 2 s?
- Can they say the ship is built by AI agents in 5 s, and name one agent from a plank in view?
- Do they read the phone crop as a ship within a second?
- Does a return after a merge show a different stretch?

It also counts console errors and measures CLS and the moment on cold first loads.

### Verdict (Quill, `.crew/sprint/130/demo.md`)

**The milestone keeps its promise where a visitor looks first, and it closes.** On 48 cold loads at
the six windows (production at fe158c2, #217): the role and employer in view at 1 s on every load,
CLS 0, the LCP element text, every contact link in the window, no console errors live. The whole
hull fills the band from 768; on phones the newest seat is in frame at rest and the pencil's during
a run.

Gaps, each measured in the demo and carried under Later in `ROADMAP.md` as riders:
1. Live on a phone, the newest plank's number is cut at the band's edge ("1" at 390, "12" at 320),
   breaking the clearance rule during a run.
2. A phone's first 5 s are mid-replay, with a number no longer aboard for 3 s.
3. Makers' names reach only 1440 × 900 (10 of 21); one at 1366 and 1024, none at 768.
4. "AI" is said only at 13 px in the first window (for the next milestone's planning).
5. At 1024 × 768 the face clips its goal's last glyph and the band's top rule.

Not read: a real GPU, Safari, Firefox, a real phone, dark, Calm, reduced motion, Off, no WebGL, no
script, presses and the walk, INP and phone fps, and the PR's preview (refused by the session's
network, so production was read; this PR changes only notes).

### Also in this PR

- `.crew/sprint/128/merge.json` and `.crew/sprint/129/merge.json`, written by
  `merge-record.mjs`, which sprint 129's run missed (decision 4).
- `ROADMAP.md`: Le ticked, "Full size" finished, its riders under Later.
- Quill's memory: three lines citing this sprint; ten toy and trials lines moved to a topic file to
  stay under the load limit.

No code, check or owner path changes. Decisions: `.crew/sprint/130/decisions.md`.
