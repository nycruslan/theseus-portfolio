# Sprint 86 proposal (Iris): Under way

**The change.** The sheet folds along its waterline into the sea it was drawn for: the white-card
hull floats at the crease, under way, at the head of a wake in which every merged sprint is one
crest at its real merge time, and Ruslan's name moves into the sky above it, half again as large.

**Why.** The brief's direction is a hull "the live crew keeps rebuilding at sea"; 85 sprints in, she
has never left the drawing, and the last two milestones left `/` untouched by design. Today's first
screen is a well-made document: at 1440 × 900 the name is the fourth thing the eye meets (104 px at
y 567, bottom right), the AI-at-scale proof is a 13 px list, and the crew's record is a 13 px table
that needs reading. Between visits only one row changes. Production today, for the canvas:
`.crew/screenshots/86/home-{1440,390}-{light,dark}.png` (git-ignored).

## The first screen after it

- **1440 × 900.** The bar is unchanged. Sky, the top ~45%: "Ruslan Shulga" at 160 to 180 px on the
  40 px text edge, then the role and New York, the bio at 20 px in 60ch, and the four particulars at
  the sky's right at 17 px. The horizon is the drawing's own DWL, dash-dot, and it never moves. The
  hull sits on it centre-right, ~760 px long in a bow three-quarter, pencil plank and copper dot as
  today. The sea below is the half-breadth plan folded flat (its waterlines become the hull's
  reflection), then engraved ink lines at the plan's own weight. Astern, the wake runs at Kelvin's
  19°28′ (a lettered construction angle) back to the horizon: 84 crests, one per merged sprint,
  13 Oct to 22 Nov; the nearest five numbered and linked to their records; the eleven days since
  as flat water, dated. Foot: "84 sprints merged by AI agents Ruslan directs" with the newest row's
  crew, Log and Rebuild it yourself; Email, LinkedIn, GitHub at the right. The revision table
  opens the second screen.
- **390 × 844.** The order stays (scene, name, role, bio, links, particulars) and the scene keeps
  today's 240 px, so nothing below it moves. The scene turns portrait: the hull nearly bow-on, the
  wake climbing straight up behind it to a horizon in the band's top third, a ladder of sprints,
  oldest at the horizon. The name stays 60 px; it already spans the width.
- **States.** First paint and Off are the unfolded sheet with the wake drawn in plan astern on the
  half-breadth, server-rendered (the orthographic truth, as the profile is for the hull). Full: the
  loft continues into the fold once a visit, skippable. Calm and reduced motion land on the folded
  still. Only the sea's lines drift, in Full, pausable.
- **References.** Oryzo and Lusion (calibration 03, 04): one weighty object, calm frame, confident
  type. Sugimoto's *Seascapes*: a fixed, still horizon. Old charts' line-engraved coastal views: the
  water. Monge's descriptive geometry, plan and elevation unfolded along one folding line: the fold.

## What a hiring executive believes in 5 seconds that they don't now

At 1440, the name and role first, before the picture (today, last). Then, with no table read: this has been
moving for weeks, built in 84 dated steps by agents he directs, and it's being worked on now. Belief
2 becomes a picture of pace and scale; belief 3, a first frame no other portfolio has.

## What it lifts

Brief: "rebuilt at sea", the unbuilt half of its own direction; one new signature moment (the fold);
the live layer's "honest rest state" (flat water). PRODUCT.md: the name readable in a second;
principles 2 (the wake moves only on a merge) and 3 (it shows idleness too). Rubric: design quality
and originality, both ×2. Calibration 08: "the hull is the one distinct idea, and it's small." My
scale: today 8.1 (8, 8, 8.5, 8); this, about 8.7, discounted as my own unbuilt work.

**A call I reverse.** In sprint 17 I wrote "'At sea' is the designed waterline … never water". The
water now carries a fact, the record, so it earns its place. It stays drawn: ink on drafting film,
white card, copper for live only; no painted sea, sky gradient, foam or bob. **Defaults avoided:**
three.js's photoreal Water, an object pinned and turned by scroll, a camera riding the swell, a
kinetic name.

## Rejected

1. **Spiling:** the hull lays its planks flat as a map of the 22 seats and every sprint that held
   each. The truest Theseus diagram, but belief 2 only, obscure to a board, and the Log's job.
2. **The poster alone:** a bigger name and the particulars drawn as the hull's dimensions, no new
   moment. Cheapest lift for belief 1, but 2025's award grammar; its type move is folded in above.

## Sprint shape

1. **Ua (M), the name in the sky.** The first screen recomposed in 2D, hull and drawing kept; the
   table opens the second screen; contact links in every first window (`/trials`' dare depends on
   it). Rewrites the first-window checks (about 30 of 74 spec files open `/`) and re-runs the
   trials' sweep.
2. **Ub (M), the wake in plan.** Server-rendered from `.crew/sprint/*/merge.json`; five crest links
   to `/log/N`; the caption swapped by CSS `:has()`, 0 B of script (B2.10 has 10 B left on `/`).
3. **Uc (M, Pixel), the fold.** Registered: the half-breadth lands under the hull, the plan's wake on
   the water; one shader plane of procedural lines in the 3D chunk; the still for Calm and reduce.
4. **Ud (S to M), under way, live.** A merge births a crest at the stern for visitors present; the
   pausable swell; the phone's portrait pose; the share card redrawn.

## Risks

- **Perf.** No textures; the 3D chunk was 167 of 250 kB gzip at its last measure; DPR ≤ 1.5, the
  step-down and still frame as today; 30 fps checked on the owner's phone at the demo, as B3 was.
  LCP stays text (the larger name likely becomes it); CLS 0 with the fitted fallback.
- **Motion.** Horizon and camera fixed after the fold; the swell is a few px of line drift, Full only;
  reduce and Calm never fold; Off never loads it.
- **A11y.** The crests are drawing, not 84 Tab stops: five named links. Every fact stays HTML. Labels
  on the sea get knock-out fills, checked from pixels, since axe can't read a canvas.
- **Kitsch.** One slip from a maritime poster. The canvas prototypes the fold in the real renderer
  first; if it reads as stock, I fall back to rejected 2.
- **Honesty.** The flat water tells a hiring executive nothing merged for eleven days. That's
  principle 3; choose it knowing so.
