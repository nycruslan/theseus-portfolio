## Sprint 101: the ship takes the band (Ea)

**Goal:** the Theseus fills the band on `/`, every plank lettered with the sprint that laid it, with
a caption and key saying whose ship it is. Chosen by the crew (the roadmap's milestone "Every plank
a sprint", sprint Ea), not the owner.

**Size:** M. Forge built the band, the lettering, the caption, key and keel, the crew lines and the
wake's removal; Pixel the riders in Full and the 3D leaders; Probe the checks (E1 to E8); Iris read
the running build twice (E9, the stop rule).

**Contract:** `.crew/sprint/100/first-contract.md`. Decisions: `.crew/sprint/101/decisions.md`.

### Results

- **E1 to E8:** folded into the suite (W9, W10, W11, B2.3, B3.16 and the rest the contract lists).
  The first integrated head (9848472) had 18 red checks in CI; a fix round took them to green
  (decisions 8 to 11). The causes, in short: 3D leaders drawn into the canvas read as hull (B3.2,
  B3.16, W5); a stale CSS name in the riders; the phone hull's shadow clipped by the band on one
  server only (B4.21); the numbers' ink 1 px above centre at 1024 (W10); a mid-parse first paint on
  `/trials` (T8); and four checks out of step with the contract (W7, W11, T3, B4.3, B3.15, B3.7).
- **E9, Iris:** `ship`, 8.7 fresh (8.9 on her chain), after four fixes from her first read
  (`changes`, 8.6): the keel's words clear the foot rule, no number stands on another plank's face,
  8 px between numbers, and the phone's led-out number under the station figures. Better than
  production at 1440 × 900, 1366 × 625, 1024 × 768 and 390 × 664; Off at 1440 reads 9.0 against the
  8.75 bar (decision 12).
- **Budgets:** the 3D chunk 170,149 B gzip -9 (cap 250,000); at most 4 draws a frame; axe clean at
  the four pinned windows, light and dark; phone LCP 1.2 to 1.4 s, CLS 0 (Iris's first read).

- **Lens:** `ship` on 5aad60b after three reviews with `changes` (four Important findings, all
  fixed: switching numbers in print and forced colours, the hull fade after a resize, the phone's
  numbers on a neighbour's face, and the key's unbounded rows). The last two became decisions 14
  (Iris's dotted phone leader) and 15 (the key holds three rows, a contract change to E3).
- **CI:** every required check but `gate`'s own green on 5aad60b; the whole suite ran 531 of 533 on
  Probe's machine before the last round, and CI's four shards passed on the head.
- **Known gaps (decision 16):** 320 × 460 now sinks by 0.6 px on /trials; real paper prints without
  the key (decision 13). Both go to Eb.

### Checks retired or rewritten (for Lens)

As the contract lists, each because the wake and the half-breadth plan leave `/` (E4):
- `e2e/wake.ts` is gone with `lib/wake.ts` and `components/wake.tsx`; W6's wake exemption retires.
- U9 in W10, U10 and U11 in B3.16, U12 in B2.3, U13 in W9, U15 in W11, the wake's inking parts of
  W5, W6 and B1.8, and "Profile" / "Half-breadth plan" in B1.4's sheet views.
- "Body plan" in B1.4's sheet views at 768 to 1023: the band draws the profile alone at every width
  (`.crew/sprint/100/plan.md`), so the body plan's caption is gone with it.

Rewritten to a new target, same assertions:
- T3's two phone readings and `lib/trials-sweep.json`: E5's crew line puts the links 24 px lower
  below 1024 (decision 10).
- W11's phone band rows: re-read on the fixed build; the old rows came from a build that failed C9
  (decision 9), and M4 grows the band to hold the phone's number under the figures (decision 12).
- W7 sets aside the numbers and keel words that ride the 3D in Full; B4.3 allows the key's copper
  "Drawing now" row (E3); B3.15 compares the restore with the rest state before the loss; B3.7 reads
  the pixel it approves (decision 11).
- E3's rows fold to three (decision 15); B2.3 reads the rows' foot against the band's on a
  fourth-week site. T37 walks the Log in slices of 40 so its time no longer grows past its cap.
- New: E1's phone place with every seat as the newest, with and without a pencil (decision 14); B3.14
  reads switching numbers in print and forced colours after Full (decision 13).

### Screenshots

Kept out of git, in the run's scratchpad: Iris's shots of every pinned window, light and dark, Full
and Off, against production, and crops of the stern at 1366 and 1024, the keel at 1440, and the
phone's band at 390.

### Left for Eb

Leaders 4 px from numbers and station lines at every width (2.7 px at 768 × 1024 and 792 × 575), the
stern's density at 1024, "100 86" on one baseline at 1440, ruling 7's mid-strake air at 1024, and
the dark hull's face back to production's luminance.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01QrjXvdFujYF7fhErTey2ZS
