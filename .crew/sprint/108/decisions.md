# Sprint 108's decisions (Fc)

1. **The work (Atlas).** The pre-flight after #188's merge said start 108; the roadmap's next
   sprint is Fc. Atlas wrote the contract from Quill's plan (`.crew/sprint/105/plan.md`, "Fc"),
   Iris's calls 3 and 4, and Fb's rule, with four calls the plan left open:
   - **M, not S:** it adds a behaviour with checks of its own, so Probe writes them first.
   - **Who gets the beats:** no script (`scripting: none`) and WebGL refused, which the page already
     says without new script (the control's Off with Full and Calm disabled). Off pressed or saved
     and reduced motion get the marked still, as the roadmap says. Full or Calm with WebGL never
     plays the 2D beats, so a visitor never sees two replays.
   - **Each load, not once a visit,** for the 2D: no script means nowhere to remember the visit.
     It's 2.8 s, once per load of `/`.
   - **The swatch legend rides with Fc** (Fb's decision 1), Forge's, on the sentence everywhere it
     shows.
2. **The crew (Atlas).** Probe writes M1 to M6 and the list of kept checks the change turns red;
   Pixel builds the beats and the marks on `main > [data-plan]` (`components/lines-plan.tsx`,
   `lib/lines-plan.ts`, the drawing's section of `app/globals.css`); Forge builds the swatch
   (`components/since-sentence.tsx` and its own rules in `app/globals.css`); Iris reads the running
   build early.
3. **The 2D beats (Pixel).** CSS alone on `main > [data-plan]` (`components/lines-plan.tsx`, and
   "The 2D replay" in `app/globals.css`), no new script.
   - **Who sees what.** Two space toggles on the wrapper, which carries `data-out` whenever there's a
     replay. `--beats` is set on screen with motion allowed and no forced colours, under
     `@media (scripting: none)` or `:root:has([data-motion] button:disabled)`. `--marked` is set for
     `:has([data-mode="off"])` with no disabled button (Off pressed or stored, Save-Data), for reduced
     motion under either of the beats' two conditions, and in `@media print`, which depends on
     nothing else (in print the control never turns refused). Every beat is an animation whose name
     only resolves with `--beats` on, so all of them start in the one style change that sets it.
     Before hydration, in Full or Calm with WebGL, and with the refusal held, neither toggle is set.
   - **The markup.** It costs no new hooks. Each sheet drawing puts its laid planks after the rest,
     in merge order, in a bare `<g>` inside the hull's clip and before the pencil's plank. Their seams
     are the ink their neighbours' are, so the order changes no pixel. The stylesheet takes each
     plank's place (`--i`) from `:nth-child` and the count (`--n`) from `:has()`. Under every plank
     there's a bare `<rect>` for the hull's inside. Each laid seat's number, leader and dot carry
     `--i` in their style. On the strip only, a number whose seat held a sprint at the base carries
     `data-out`, the leaving plank's sprint. A path carries its own `data-out-wash` only where the
     wrapper's is a list.
   - **The clock** is `scheduleOf`'s. The links carry the moves: transforms and opacity, which
     composite (CDP's layer tree reads "active accelerated transform/opacity animation" on SVG
     elements in Chromium 156). The looks (the leaving face, pencil, the plank's own wash) change by
     cuts, which are zero-length `fill`/`stroke` animations on the path with `fill-mode: backwards`.
     The rewind shows from beat 0 this way, and nothing is sampled between the cuts. The hull's clip
     moves to each plank while the beats play, so a lifted plank keeps its own shape past the sheer.
     At `--end` the group clips again and every held value is the identity, so done is the server's
     drawing.
   - **The leaving plank carries its number**, on the strip, where it costs 0 B on the early site
     (all originals, which carry none) and is part of today's +795 B. A `::before` letters
     `attr(data-out)` in ink over the rewound seat, turns pencil on a film chip with its plank, then
     rides its lift and drift and fades. A number the tiers lead out cuts onto its plank at the lift,
     its leader dropping, as Fb's does. The phone letters no leaving number, as the 3D's quiet seats
     letter none. The new number, its leader and its dot wait hidden until their plank inks.
   - **Pencil is the plank drawn, not inked:** the pencil's dashed graphite edge and no fill. An
     opaque film fill hid the neighbours a plank drifts over, and M1 read 1.2 and 1.3 off their fill
     on the one-seat records. A seat that has turned already shows the inside through its outline.
   - **The open beat** is the hull's inside under every plank, `#8c9491` light and `#080e10` dark
     (Fb's `INSIDE_LIGHT` and `REPLAY_INSIDE_DARK`), shown only while the beats play. With all 22
     replayed it is the whole hull for 300 ms, as the 3D's unlit back faces are. Since Iris's read
     (`iris.md`, D) the hull's frames stand across it: a second path with the stations' `d`, right
     after the inside's rect and shown exactly while it is. It is `--muted` 1.5 px on the strip and
     1 px on the phone, and `--pencil` in dark.
   - **The rim:** an SVG filter per drawing on each laid plank's link. It erodes the plank's own alpha
     twice and lays the band between in `--pencil` (the swatch's token, light and dark) over the
     plank, and in dark `--background` (Iris's A, on screen only; the swatch's outline follows it).
     On the strip that's 2.25 to 3.75 units in, about 1.5 px wide and 2.25 px in at 1440; on
     the phone 0.9 to 1.8 units, about 1 px and 1 px (Fb's `RIM_WIDE` and `RIM_NARROW`). The path is
     clipped to the hull on its own, so the rim follows the sheer and the keel too. It stands in for
     Iris's stroke, clip and stroke, which needs a clip path per plank. Strokes without one bleed
     across two laid neighbours of different washes.
   - **The bytes** (decision 5): the early site serves 28,726 B gzip, +601 B over this branch's base
     (329 B for the two filters, 272 B for the beats' markup). Today's `/` serves 29,851 B, +795 B.
     Iris's frames (D) add 45 B on the early site (28,773 B, +663 B raw) and 40 B today (29,894 B).
     The script bytes are unchanged (M6), and so is the 3D chunk.
4. **The phone's sentence drops "has" (Atlas, on Forge's measure).** The legend's 22 px wraps
   "Since 30 Nov his crew has replaced 21 of the 22." at 320 × 568 in the suite's Chromium (277 px
   of a 288 px column before it), which pushed the contact links to 567.5 px against W8's 560. Every
   two-digit count wraps the same way. Where the sentence reads "his crew" (the phone's line and
   `/read`), it now says "his crew replaced", which sets one line with about 10 px to spare and
   matches the returning visitor's form Fd will use. The key's "it has replaced" is unchanged.
   Rejected: a -0.5rem gutter margin (didn't hold in the suite's renderer), negative letter-spacing
   (a change to the type) and a -1rem margin (2 px from the window's edge). Probe moves the phone
   oracle (`e2e/ship.ts`) and F4's words with it; Iris reads it.
5. **E23's pin is re-recorded (Atlas, on Pixel's measure).** Fc adds 601 B gzip to the early
   site's `/` (28,726 B against the pin's 28,410 + 256): 329 B for the rim's two `feMorphology`
   filters, one per drawing, and 272 B for the beats' markup. A CSS data-URL filter would cost 0 B
   of HTML, but Safari is unreliable on data-URL filter references, so the rim would be missing
   there. Correct rims in every browser are worth the bytes, which are HTML and not script. Today's
   `/` grows 795 B gzip. B2.10's script bytes are unchanged.
6. **Iris's read taken whole (Atlas).** Iris scored the build 8.6 with `changes`
   (`.crew/sprint/108/iris.md`). All four of her changes are cheap, so all four are built:
   - **A:** the dark rim and the swatch's outline in `--background`. In dark, `--pencil` read 1.26:1 on
     wash-1, so the rim showed on 6 of 22 planks.
   - **B:** no swatch on `/read`, where nothing rims.
   - **C:** the phone and `/read` sentence keeps "has" and drops "the": "Since 30 Nov his crew has
     replaced 19 of 22." "Since" with a date needs the perfect. This supersedes decision 4's words.
     The reason holds: it fits at 320 with the swatch (Iris measured 277 to 280 px of 288).
   - **D:** the open beat draws the hull's station lines across the inside, so an all-open hull
     reads as a hull in frame rather than a shadow.
7. **Lens's ship, nits to Fd (Atlas).** Lens shipped f23e36a with two nits and no important finding.
   Both are in the code Fd reworks (the beats' fill modes, the `--i` selectors), so they ride with
   it (`retro.json`, followUps) rather than costing a re-review here.
