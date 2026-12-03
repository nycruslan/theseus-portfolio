## Sprint 88 (M): Gb, the platform Ruslan leads, drawn in the first screen

**Goal** (the milestone "the platform, drawn", `ROADMAP.md`; the crew's, not the owner's): the
platform Ruslan leads, drawn in the first screen. A key plan of his five AI systems takes the
drawing's right-hand corner of `/` in place of the body plan, with his figures as its callouts,
quoted word for word from `content/work.ts`, and each system's title linking to its case study.

**Size:** M. **Contract:** `.crew/sprint/88/contract.md` (G9 to G16), Quill's, measured on a
stand-in at every window the kept checks pin. Atlas's calls on it: `decisions.md` 1. Probe's
contract mutant: `mutant.md`. Iris's review of the build: `review-iris.md`.

### What changed

- `lib/key-plan.ts` and `components/key-plan.tsx` (new): the key plan, server HTML with no script.
  Each row has its title link, a silhouette drawn from `plateGeometry` (`lib/plate.ts`, the plate's
  own geometry at small scale, `aria-hidden`), and its callouts. The Leads row stays verbatim.
- Where it stands (`app/globals.css`, `components/sheet.tsx`, `components/lines-plan.tsx`):
  - From 1024 wide it sits in the drawing's corner, and the body plan is no longer drawn there.
    Iris's A2 rows show where the drawing has room. Short laptops get compact rows, in two columns
    sized by the corner (a container query).
  - Below 1024 it follows the contact links.
  - From 1024 to 1279 under 720 tall, it is a strip under the sheet, and the particulars stay
    beside the drawing as on main (decisions 1).
  - From 960 tall at 1024 to 1279, the drawing narrows so the corner keeps 23rem.
- G15: each Case studies row's `.when` names the company instead of repeating its plate's first
  figure (`components/facts.tsx`).
- Ride-alongs:
  - sprint 87's plate nits (the riser's checkpoint letter, `[data-key]` scoped to `.plate-key`,
    two stale comments);
  - the tilde that read as a minus: a one-glyph `@font-face` for U+007E from local fallback faces,
    presentation only. `content/` is unchanged.
- The trials' published words for fits 2, 5 and 7, W1, W13 and P3 are Iris's (`lib/trials.ts`,
  `lib/trials-fits.ts`), and the sweep has been re-run (`lib/trials-sweep.json`).

### Results

| Check | Result |
|---|---|
| G9 drawn verbatim, without script | pass; the block is about 5.0 KB of 8,192 B |
| G10 in the corner, whole (15 windows) | pass |
| G11 after the links where the corner can't hold it | pass. Row 1 has 26 to 47 px to spare at the four phone windows, and at 1024 × 640 the dl equals main's. |
| G12 one press to each system | pass; Tab reaches the five links right after the contact links (B2.3: 31 stops) |
| G13 nothing else moves | pass; W2's boxes at 1440 × 900 are main's apart from the recorded key plan |
| G14 accessible, still, printed | pass |
| G15 the rows stop repeating the plate | pass |
| G16 better than production | Iris: better at 390, 1024 × 768, 1366 × 625 and 1440 × 900, averaging 8.3 against production's 8.1. Five changes from her early look are fixed, and the re-check reads ship. |

Links' foot, main → this build (`next start`, WebGL refused):
- 1440 × 900: 866.3 → 866.3. The band ends at 547.3, unchanged.
- 1280 × 720: 673.7 → 673.7. Eleven more laptop windows are unchanged.
- 1024 × 768: 632 → 701.5, because the band grows (sprint 86 decision 3).
- 1180 × 740: 697.2 → 709.2.
- 1024 × 640: unchanged.
- Phones: unchanged.

The trials sweep, against main's: 13,103 windows. From 1024 wide and 620 tall, 0 windows lose
their links. Below 1024, all 5,686 equal main within 0.5 px.

**Budgets:**
- Script: 0 B on `/`. B2.10 is unedited and no `"use client"` was added.
- The suite stays at 496 tests, and `--list --shard=n/4` gives 124 per shard with the same files
  as before.

**Runs:**
- `pnpm verify` passes on the integrated head 1f5df13.
- The whole suite on cfb166c: 495 passed, 1 failed. The failure was plates G5, a 22 px sideways
  scroll at 320 × 568 with a 28 px font. 1f5df13 fixes it, and on 1f5df13 these passed:
  - the plates, particulars, large-font, window, phone, tablet and sheet specs, 60 tests;
  - T4.

  CI runs the whole suite on the head.

### Kept checks rewritten (for Lens)

None is retired whole. The contract and `mutant.md` name each rewrite:
- **The first-window checks:**
  - `e2e/window.ts`'s `BLOCK` is read per window. This carries W1, W3, W5, W7, W13, W14 and W16.
  - W2's particulars entry becomes the key plan's box, recorded on 15a2b0c.
  - W8 holds the Leads row and the first system row.
- **The particulars and the drawing:**
  - particulars.spec: P1 and P3 to P7 now carry G9 to G12 and G14.
  - plan.spec: B1.4 keeps three views at 768, and from 1024 shows two with no "Body plan". C9's
    interactive read leaves out `[data-key-plan]`.
  - plates.spec: G4's particulars entry goes, and the rows below shift by one shared amount at 390.
    G3 carries G15.
- **Tab order:** keyboard B2.3 counts 31 stops, and `tabUntil`'s bound is 31. live-layer B4.24 and
  crew-replay-home B4.49 put the replay and keel stops after the key plan's last link.
- **The trials:** the published words for W1, W13 and P3, and for fits 2, 5 and 7, are Iris's.

### Decisions

- The particulars stay beside the drawing from 1024 to 1279 under 720 tall, so W13 holds unedited
  and those windows keep his facts in the first screen (`decisions.md` 1).
- The type sizes are steps on the site's scale, not Iris's px sizes, because kept check B4.24 holds
  every text on `/` to a step. Iris accepted this.
- The note reads "Each opens its case study", Iris's wording. In Gb a press opens the case study;
  the plate opening is Gc's.

No Owner's pick: nothing here touches an owner path or `content/`, and every call can be undone.

### Not verified

- Real Safari, iOS and an iPad.
- The Vercel preview and production cold loads, which the cloud's proxy refuses.
- CI's LCD text rendering.
- Forced colours on a light system theme.
