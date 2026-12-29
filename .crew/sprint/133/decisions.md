# Sprint 133 decisions

1. **VB2's 2 px is read at frame 1, registered as B3.1** (Atlas, on Pixel's question). At rest the
   turned hull's bottom stands 20 to 30 px under the flat 2D's at 1440, so at rest VB2 reads that the
   3D keel hangs under the settled hull's lowest ink, in one draw. The 3D keel starts at the first
   lofting frame, so the 2D timber shows through frame 1 and B3.1 is unchanged. The 2D timber fades
   with the hull's lines (`--hull-fade`, `--arrive`), and the leader keeps `[data-ship-key] [data-keel]`
   so the chunk's ride stays.
2. **The keel's run is read literally** (Atlas, on Probe's question): a slope within 0.55 per px over
   a 12 px chord. It runs from the transom's foot (hull x 0) to the forefoot, at hull x 559.85 of 624
   in `lib/keel-timber.ts`. At 1440 that is about x 40 to 1140. Iris's frame (about 460 to 1090)
   was an overlay scanned with a 30 px running median, which sets the look and not the span. Iris
   reads the span on the branch. A shorter span would be a contract change.
3. **The lifts move the drawing inside its box, not the containers** (Atlas, on Forge's question).
   The band's form is a container query on `[data-plan]`'s own box, so that box can't take a
   form-dependent `top`. `.plan-wide`'s `top` moves by `--lift`: 22 px wide, 5 px column, 0
   elsewhere. There is no transform anywhere. VB3 reads the painted hull, 2D and 3D, rising, and
   `[data-plan]`, `[data-model]` and the canvas keeping their boxes. The station lines still reach
   the foot rule, which Iris's prototype lost. Pixel lets the 3D roof allow the 1366 bow tip's 4.7 px
   (contract bar: 4) without shrinking the hull.
4. **The lifts are the 3D's alone** (a contract change to VB3, Atlas, on Forge's measure; supersedes
   decision 3's 2D half). Lifting the 2D 22 px at 1440 leaves the stern's sheer 3 px under the
   face's signature (FS3 and S4 hold Ha's 4). Iris's canvas never lifted Off ("Off has room without
   the lift"): in the 2D the timber's foot stands 76 px over the foot rule. A 2D lift only in Full
   would shift layout when the chunk mounts. So the 2D sheet and frame 1 move at no window. In Full
   and Calm the settled model stands 22 px higher at 1440 and 5 px higher at 1366, through `loft.ts`'s
   settle, reading `--lift` from the shown `.plan-view`. The 1440 words stand under the 2D timber in
   Off and ride the 3D timber on `[data-keel]` in Full. VB3 reads the settled 3D hull's rise and pins
   the 2D as unmoved.
5. **At 1366 and 1024 the foot's lead line leaves in every state** (Atlas, on Probe's question;
   the canvas point 4 and the plan: "rule 1 takes the foot's first line… the 'Newest' line it
   replaces goes"). Rest, live and open alike: since Va the face carries the plank's state, live
   and open included, at those windows. Rule 1 holds the first line and the foot's second line
   stays as it is until Vc writes the record there. K3's clause pinning the lead line from 1024 is
   retired with this reason; below 1024 and above 1366's column form it holds.
   At rest this takes "Crew resting. Sprint N merged …" off the first screen at 1366 and 1024
   (Forge's measure): the title says "His AI crew laid plank N" and the face keeps when it was laid
   (132 decision 12), so it goes; the revisions block below still says it. The hooks are now
   `[data-keel-ride]` (the box the chunk rides), `[data-keel-leader]` and `[data-keel-words]`, so
   `main [data-keel]` counts 0 (VB4).
6. **The keel rides in the card's own draw** (a contract change to VB2, Atlas, on Pixel's
   measure). The contract asked for one mesh and one draw. Today's worst frame (a press while the
   crew is live, the flyer unlofting) already holds 8 draws, so a ninth would breach B3.6 on a frame
   CI's default server never shows. Pixel indexes the keel's triangles, ink then lit edge, into the
   card mesh behind the planks (`lib/model/hull.ts` `keelMesh`, `stage.ts`). `/crew`'s card never
   indexes them. VB2 reads draws of at most today's plus one and never more than 8 (this build:
   today's 4, 4, 4). Triangles at rest: 26,751 of 30,000 at the desk level, 9,519 of 12,000 at
   390 × 844.
7. **Iris's early read (83008bf, Off): changes; 9.1 at 1440 as built, 9.25 with her must-fixes.**
   Taken whole, as contract changes where named (Atlas):
   - **VB1, the span** (supersedes decision 2): the literal run climbs the counter (never steeper
     than 0.49) above the waterline and reads as a heavier outline. The keel runs the garboard's
     length, `ends(seamDepth(6))` in `lib/half-model.ts`, hull x 180.83 to 514.66 (0.2898 to
     0.8248 L), where the seam, the outline and the timber's square end meet. Probe reads both ends
     there, ± 1 px, plumb; Pixel uses the same hull x.
   - **VB7, dark ink:** `color-mix(in oklab, var(--foreground) 85%, var(--background))` (#bec7c6),
     in 2D and 3D; light and the lit edge as built.
   - **VB4 at 1440: one 16 px line**, ending flush with the keel's fore end (about 612 to 1043 in
     Off), which leaves the second line for Vc's count. Two lines ended 4.3 px over the foot rule in
     Full. No film box under the words once the model shows (it cut the hull's shadow); keep it in
     Off.
   - **Split at 1024 keeps "Merged on the checks alone" and drops "· Laid …"** (Iris's pick over
     Forge's three options: a goal cut to one line breaks sprint 124's rule, and a key without its
     head reads as the face above it). The title says "laid plank N", the key dates its week, and
     1440 and 1366 keep the time. FS6's 1024 clause (132 decision 12) is retired with this reason,
     and decision 5's "the face keeps when it was laid" holds at 1440 and 1366 only.
   - **Pixel:** the 1440 words ride the 3D keel, 2 px under its foot, 4 px from every 3D number.
   - Advice taken as Forge's call: the garboard's numbers 115 and 124 by the keel's aft end, judged
     after the span change.
   Decision 4's property is `--model-lift` (4990ab2).
8. **In Full the 1440 words ride down only** (a contract change to VB4's 1440 clause, Atlas, on
   Pixel's options; Iris reads it at her final look). The ride lowers them 33 px under the 3D keel
   (21 px over the foot rule, VB5 clear). There the 3D leads 115 out 91.8 px left of the words,
   against the canvas's 100, and the words overhang the 3D keel's fore end by about 36 px. Flush
   with the 3D fore end would put them 56 px from 115; clearing 100 would overhang more, and
   costs chunk bytes Vb hasn't got. VB4's 100 px is read in Off and with WebGL refused; in Full it
   holds 90 px. If Iris finds "115 His rules" reading as a list number, the ride's x is the fix.
9. **B1.4's raw-bytes clause (E4) is re-recorded for the keel** (Atlas, on Forge's measure). E4's
   "at least 20,000 B smaller raw than main's 268,099" (dd70259) guarded sprint 100's wake removal,
   which its other clauses still pin (no `[data-wake]`, no 19°28′, `lib/wake.ts` gone). It was never
   the HTML's growth budget: the milestone's is E23's gzip. Forge slimmed the timber to two `<use>`
   strokes of each drawing's own hull clip under a mask (no path of its own): E23 reads +652 of Vb's
   +1,000 B, and raw `/` about 250,158 B, +3,233 over main, where the ceiling is 248,099. Probe
   re-records the ceiling with Vb's raw growth and this reason, and Lens judges it as a re-record,
   not a loosening of what E4 guards.
10. **Iris's final look (525bbdb): ship.** 9.25 at 1440 × 900 in Full (the 9.2 bar holds), 9.3 in
    Off, 9.1 dark; better than main at 1366 (9.0), 1024 (9.1) and 768 (9.0), the same on phones
    (8.5, 8.0). axe clean in 24 runs, CLS 0, the 1440 words 6.74:1 over the hull's shadow at worst.
    Decision 8 holds: at 91.8 px 115 reads as the stern's cascade, not a list number. One
    follow-up: at 1366 in Full, 115 sits on the keel's aft end (the keel under its glyphs' lower
    half); lead it out below as 1440 and 1024 do. It rides with Ve, which reworks the labels code.
11. **The 1440 lift is 11 px, not 22** (a contract change to VB3, Atlas, on Pixel's measure in fix
    round 1). CI's full run on 2f40e03 found S4 (the face's ink within 4 px of the settled hull at
    1440) and VA7 (the title over hull ink at 1280 × 800) red. Measured unlifted on CI's fixture
    sites: S4's least clearance at 1440 is 15.2 px (holder 126), so 11 px leaves 4.2; VA7's tightest
    row a lift reaches is 1280 × 680 at 17.6, leaving 6.6. The 1440 words need at least 5 px to keep
    4 px over the foot rule; at 11 they end 10.2 px clear. The column's 5 px stands (S4 56.5). Pixel
    also caps the lift by the unlifted bow's air, so the roof never makes the hull grow (the second
    cause of VA7's red: `max(8 - lift, 3)`), and at roof-bound wide windows the lift falls to about
    5. Led-out numbers under the keel's run drop from the timber's foot, not the sole (B3.16's 5 px
    leader). B3.2's yaw fit at 390 fits a silhouette with no keel, which is the read's, for Probe.
    Iris's 9.25 named the 22 px lift's 21 px over the foot rule; she re-reads 1440 at 11.
12. **Iris's re-read at the 11 px lift (8dc538f): 1440 holds at 9.25 (9.1 dark), but one
    must-fix she missed at 525bbdb.** In Full at wide-form windows under 1440 the 3D's led-out 115
    closes on the words' row: 11.3 px at 1280 × 800 (VA7's window) and 14.7 at 1300 × 900, so it
    reads "115 His rules: nothing merges…". The gap passes 90 only at about 1437 wide. Decision 8
    named the fix: **in Full the ride also moves the words right**, to start at least 90 px past any
    led-out number on their row (about x 548 to 979 at 1280 × 800, 80 px clear of the key), at the
    cost of a longer overhang past the 3D keel's fore end. Pixel builds it inside Vb's chunk share
    (+451 B left). If it doesn't fit, the fallback is the foot form below the 1440 band, which takes
    a decision on where how the plank merged goes. Probe sweeps VB4's 90 px across the wide form's
    windows in Full, not at 1440 alone.
13. **The sprint stops unshipped: #222 was closed** (Atlas, 22:20 UTC). The owner's account closed
    #222 at 21:16 UTC, mid fix round 2. #223 (`redesign/night-shift`, opened 21:07) says it replaces
    #222 with a redesign the owner asked for, and changes the crew's own setup. None of this sprint's
    roles closed it (their transcripts hold no close call). Since 21:16 CI hasn't run on the branch,
    so nothing after 1091232 has a CI read. The crew doesn't reopen a PR the owner's login closed, or
    race #223. The work stays on `sprint/133-the-keel` at 92d81d8: VB1 to VB8 green locally, Iris at
    9.25, fix round 2 built (the ride clears 115 by 91.1 px at 47 wide windows), the chunk +970 of
    +1,200 B. If the owner reopens #222, the next run finishes it: CI's full run, Iris's motion read
    of decision 12's ride, then Lens.
