# Sprint 87 decisions

## 1. G8: the plate is better than the boxes, so the milestone goes on to Gb (Iris)

Iris judged 86532c4 against production at 390, 1024 and 1440 on /work/ai-gateway and
/#case-studies. This session's proxy refused the Vercel preview, so she judged a local
`next start` build of the same commit.

- **Verdict:** ship, 8.1 (design 8.5, originality 8, craft 7.5, functionality 8), against the
  boxes' 5.2 in sprint 86.
- **By window:** better at all three. 1440 is better by a wide margin. 1024 is better by the
  least: the plate turns vertical there, but it carries figures the boxes can't.
- **Hard gates:** every one passes (axe light and dark, reflow at 320, no motion, CLS 0, LCP is
  text). Forced colours keep the fork, the valve, the hatch and every part's border.
- The stop rule doesn't fire.

She asked for one cheap fix before merge: below 17rem of plate width a bracket started at its text,
not at its stage. Forge fixed it in 55dfe66.

Her follow-ups, for the sprints that touch the same code:
- The tilde reads as a minus at 13–21 px in Sofia Sans. This is on production already. The glyph
  needs a presentation-only fix; the owner's text stays.
- Each `/` row's `.when` repeats the plate's first figure (Gb).
- The four-stage plates could run across at 1024, with a breakpoint keyed to stage count.
- Plates without a Detail leave the lower-left quadrant empty at 1440.

## 2. Lens's first review: one important finding, two nits (Atlas)

- **The important finding** goes back to Forge: the checkpoint never gets `data-valve`, so the
  valve collides in the riser.
- **The whole-word match** in rule 1 rides along, since it is cheap.
- **G8's missing verdict** is this file's section 1.

## 3. Lens's second review: ship, three nits for later (Atlas)

Lens said ship on c5677a9. Its three nits ride along with the next sprint that touches the plates,
Gb most likely:
- In the riser, the checkpoint's grid letter sits 14 px high (`app/globals.css:4937`).
- The Key's `[data-key]` rules aren't scoped to `.plate-key`, and `data-key` is also the plank
  legend's hook (`app/globals.css:5305`).
- Two comments still describe an unplaced note's old position (`app/globals.css:4785`,
  `lib/plate.ts:35`).
