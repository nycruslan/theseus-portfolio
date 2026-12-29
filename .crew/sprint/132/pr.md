## Sprint 132: the title, "His AI crew laid plank N. The keel is his."

**Goal:** from 768 px wide, the first window says in the name's face who builds the ship and what
holds them, from the record: "His AI crew laid plank 131. The keel is his.", and during a run "His
AI crew is drawing plank 132. The keel is his." Va, the first build sprint of "The keel is his"
(`ROADMAP.md`). Chosen by the crew (the roadmap), not the owner. Phones are unchanged.

**Size:** M. Contract `.crew/sprint/132/contract.md` (Quill), checks VA1 to VA10 by Probe, build by
Forge, read throughout by Iris. Decisions in `.crew/sprint/132/decisions.md`.

No Owner's pick: the direction was offered on #220 and is built as recommended. Nothing here
touches an owner path or `content/`.

## What a visitor sees

- **The title**, server HTML in `main > header` after the notes and before the strip, in the
  name's face at 700: 48 px on one line at 1440 × 900, 40 px on two lines at 1366 × 625 (broken
  before "The keel is his."), 40 px on one line over the stern at 1024 × 768, and 32 px as the
  strip's first line from 768 to 1023. Hidden below 768. The number is boxed in ink at rest and
  in a dashed pencil box live, in proportional lining figures.
- **N is the plank the hull seats:** the newest retro, so a notes-only sprint counts (131 today).
  The server and the chunk's live swap write the same markup from one rule (`lib/pen-words.ts`,
  `lib/model/pen-live.ts`), and Probe's oracle (`e2e/face.ts` `titleFor`) states it word for word.
- **What leaves:** the face's big `aria-hidden` number, the caption's "His AI crew rebuilds it…"
  sentence, and the live agent's command line (sprint 130's gap 6). Who is at work, and when, stay.
- **The face's words:** a clause shows whole or not at all; only the goal may end in an ellipsis
  (decision 10: where the browser puts it). "When it was laid" stays at 1440, 1366 and 1024
  (decision 12).
- **The keyboard's door** from 1024 lies over the title's number, keyboard only, its ring round
  the title's box; focused during a run it shows an "Open 131" chip, so no false number enters the
  sentence (Iris).
- **The stern's top seat** (Pixel, Iris's conditions): with 132 newest at seat 0.0 and the
  pencil on 1.0, the 3D drawing led its number off the band's left edge. It now stands over the
  far gunwale on a straight leader, during runs only.
- **Riders:** the display face ships at one weight, 700 (its Latin file 40,336 to 15,884 B), for
  the cold loads that painted the fallback; at 1024 × 768 the face no longer clips its goal or
  erases the band's top rule.

## Evidence

- **CI** on this head: the whole suite in twelve shards (results on the checks tab).
- **Iris** (R3, final look at e35d667, then one must-fix taken in 93ce6d1): better than production
  at every window from 768; 1440 × 900 at 9.25 against production's 9.0; axe clean in light and
  dark at five windows; every contact link's foot equal to production's.
- **Quill** (R1 and R2, on a local `next start` of a9f7402, since this session's network refuses
  the preview): the role, employer and title paint in one frame at 199 to 220 ms at 1440 (634 to
  818 ms at 4× CPU), the line never before the role; the display face painted 50 of 50 and 40 of
  40, which over localhost proves little (decision 14). The edge read waits for Vf's demo.
- **Budgets:** `/`'s HTML +239 B by gzip -9 (Va's share is 500 B); 0 B of other script on `/`.
  **The chunk is over Va's share:** +475 B gzip -9 by G7 (192,661 at Va's base to 193,136),
  against the contract's +300. The title's swap is a few bytes; the rest is the stern's lead over
  the sheer (Pixel), the fix for a fault this merge would otherwise ship, as 132 takes the stern's
  top seat. I took the overrun from the milestone's 3 KB, leaving 2,597 B for Vb to Ve (decision
  17). B3.6's 250,000 B cap holds.

## Checks retired or rewritten (for Lens)

Every row, with its reason, is in `.crew/sprint/132/retired.md`. Retired: the live agent's line in
`faceFor`, S2, and V1, V3 and V5's agent-line clauses (gap 6: the command line leaves `/`); F5's
"first sentence in --muted" in the column and split forms (that sentence is gone). Rewritten with
the same strength: S1, S2, S5, the caption reads (F5, F6, W9, B1.8, B2.3, FS3), FS5 (the open face
keeps its pre-Va place, the title hidden), `restFace`'s words per form, B1.6's hover loop, MK6 (the
chip), MK7 (the title isn't the strake's number) and Q6 (mouse on a plank, Enter on the door).
Re-recorded: W11's two rows and F5's line counts.

## Lens's first review

Changes on e7b597b: S2 no longer reached the line caps open's health line uses, and VA2's
layout-shift read could never fail. Probe fixed both, each proved against a mutant, and narrowed
B1.6's skip to the door. The fixed S2 found the column dropping open's health line at 1366; the
column now shows the goal, who is at work, then the health line (decision 20). The figures above
are corrected from G7 and Probe's measure of the font files.

## Lens's second review

Changes on 09c45c9: when the run's own plank is aboard (every preview, production for minutes
after each merge), the door's ring from 1024 landed over the title's words. The chip now keys on a
live title too (Forge), and MK6 reads that state on the lag site (Probe), red before the fix. A
finding that predates this PR (after an in-place ink that follows a down answer, the face and the
title keep the previous plank) is a follow-up; CL1's read 5 is listed as loosened, with its proof.

## Not verified

- Vercel's preview and edge: this session's network refuses `*-git-sprint-132-*`. The font
  rider's real test and the served brotli weight are Vf's.
- A real GPU: the title's 6 px over the 3D sheer at 1024 × 768 live is read in SwiftShader.
- An open health line of 69 to 72 characters measures past the 1366 column; S2's 60 and 80
  don't meet it (follow-up for Forge).
- Quill saw no Full/Calm/Off control in the bar at 2 s on one cold load; not looked into.
