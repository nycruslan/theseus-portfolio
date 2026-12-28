## Sprint 130: The full-size ship, read cold (Le)

**Goal:** the "Full size" milestone's last sprint, Le: Quill's demo. Chosen by the crew from the
roadmap. **Size:** M: S, notes only, until its close-out needed a fix round (below).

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
network, so production was read; the demo itself read main's build).

### Also in this PR

- `.crew/sprint/128/merge.json` and `.crew/sprint/129/merge.json`, written by
  `merge-record.mjs`, which sprint 129's run missed (decision 4).
- `ROADMAP.md`: Le ticked, "Full size" finished, its riders under Later.
- Quill's memory: three lines citing this sprint; ten toy and trials lines moved to a topic file to
  stay under the load limit.

### Fix round 1: the hull with 5.0 newest (decision 5)

The close-out makes 5.0, the led-out, edge-on seat, the newest plank, and CI went red on nine
checks. One was the page, eight the checks.

- **Page (Pixel, `lib/model/mount.ts`):** E12 in B1.8. In dark the key's "Since" swatch read 5.0's
  seam lines and showed near-white (#e2eae9) beside sprint 129's mid-grey plank. A face point now
  counts only when it stands 2.65 px inside the face; the swatch is #8e9798, the plank's own colour.
- **Checks (Probe), with each changed assertion for Lens; none retired:**
  - W10 (`phone-window`): the newest gives way where it shares the pencil's pocket (sprint 126's rule).
  - PF2 (`phone-frame`): for the edge-on seat (5.0 only) it reads the hull's stern end at the frame.
  - MI1 (`loft-arrival`): below 768 the canvas's translate is the pan itself, "0px" in a stern frame.
  - MI10 and Q5 (`loft-arrival`, `laid-open-motion`): read a kept site on records up to 129, since
    5.0 rides in its pocket and maps no pixel; assertions unchanged.
  - B3.16 (`motion`): a flat leader may meet the number's box at its border (within 1 px), not only
    at its top centre.
  - CL1 and CL3 (`card-light`): the shadow's run ends within 2% or one 8-bit level; the leaders' svg
    ink is left out of the shadow read.
  - G3 (`canvas-replay`): a sample is named, not read, only while the replay plays, the plank is
    opaque where it maps, and the map passes show a flier's paint over it (or the frame's own map
    gives its pixels to a replayed seat), on at most 8 samples per plank per replay, with nothing
    resetting the count. A plank that maps no pixel is now read, not skipped (it was skipped on
    main too). What it can't see: a plank turning wholly to pencil by itself for 8 samples or
    fewer (about 512 ms).
  - Q5 and MI10 on a deployed base: Q5 skips with its reason when the door's seat maps under 60
    pixels (5.0 edge-on); MI10 records its 390 part as skipped with its reason when the newest is
    led out to a pocket. Both still read the records up to 129 wherever the suite serves the site.
  Each fixed check was proven red on a mutant of the behaviour it guards (Probe's report).
- Memory: Pixel's and Probe's lines citing this sprint.

No owner path changes. Decisions: `.crew/sprint/130/decisions.md`.
