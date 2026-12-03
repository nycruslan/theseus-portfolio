## Sprint 90: the drawing in the share card and the page view (Gd)

**Goal** (from the roadmap, milestone "the platform, drawn", its last sprint): a link to Ruslan's site, pasted anywhere, shows the platform he leads: his name, his role and his five AI systems drawn small with his figures on them, as `/`'s key plan draws them. `/read`, the printable page, carries the same drawing in each case study.

**Size:** M. Contract: `.crew/sprint/90/contract.md`. Iris's direction: `.crew/sprint/90/direction-iris.md` (sketch frames in `design/`). Quill's demo and the milestone's verdict: `demo.md`.

### What changed
- `lib/card.ts`: `cardText(profile, studies)` returns the name, the lead, `leads` and the five `systems` with their callouts from `keyPlan`. The particulars `rows` are gone; each of their figures is a callout.
- `app/opengraph-image.tsx`: Iris's corner composition. The name and lead stay at today's sizes, and the five systems are drawn at 160 px on the right with their figures. No crew lettering. Each "~" is set in a 1,576 B one-glyph subset of Liberation Sans Bold, renamed "Figure Tilde" (OFL, `assets/fonts/OFL-Liberation.txt`), kept outside `CARD_FONTS`. Sofia's tilde reads as a minus at a preview's size, so "~55%" read as "-55%".
- `/read`: each Case studies entry draws its system (`components/system-drawing.tsx`) in the title line's date slot, with its figures under the title. No link or heading added. It prints in ink, graphite and pencil.
- `lib/key-plan.ts`: one import made relative so the e2e runner can load `lib/card.ts`; its output is unchanged.

### Checks
- G26/G27: P15 rewritten in `e2e/facts-scan.spec.ts` (an independent oracle from `content/work.ts` and sprint 88's table, on seven fixtures; the alt; `/read`'s card identical; the key-plan import).
- G28: B2.4 extended (the drawing, stages against the plate, callouts verbatim, one link, 320/390 overflow).
- G29: B2.7 extended (print: stage lines 7:1, other strokes 3:1, every callout shown).
- G30: B2.10 unedited; the card is still prerendered (`○ /opengraph-image`).
- G31: Iris's verdict is **ship, 7.7**. The card and `/read` are both better than main, and she checked light, dark, forced colours, print and 320.
- Probe proved the new checks fail on main and catch three mutants: an unstroked svg, dropped callouts and a dropped stage.
- `pnpm verify` passes on the integrated tree. Forge ran facts-scan, read, headings and large-font: 22 passed.

**Retired:** P15's assertion that the card quotes the JPMorgan particulars as rows. The card no longer has rows: every figure they quoted (Several thousand, ~55%, ~8) is now a key-plan callout, checked verbatim by G26.

### Decisions
- Atlas approved the tilde face outside `CARD_FONTS`, on Iris's and Forge's recommendation. P15 keeps that list to Sofia.
- `/log`, `/ask` and `/crew` already re-exported the root card, so they show the new card. Iris judged that right.
- Atlas made `/read`'s drawing part of each Case studies entry rather than a section of its own, so read.spec's section list holds.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvaWMJtmzbP7RVRCtxi
