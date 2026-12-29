// Iris's calls on the loft (.crew/sprint/25/notes-iris.md, calls 1 to 8; decision 7 records the
// ones that change a number the contract names). Each call is one constant here, so a change of
// mind is a one-line change. Call 5's hollow drawing and call 8's reduced-motion fade are CSS rules
// in app/globals.css, "The model": the fade is 240 ms, linear, under prefers-reduced-motion only.

/** The loft's length in ms (call 1: the direction's 2.4 s stands). */
export const DURATION = 2400;

/** The ease's exponent, 2^(−EASE_K·u), softer than the contract's 10 (call 2). */
const EASE_K = 7;
/** The ease-in's share of the duration: 120 ms at 2.4 s, so the move doesn't start at full speed. */
const EASE_IN = 0.05;

/**
 * The eased progress at u, the share of the duration (call 2, word for word): the exponential
 * ease-out normalised to reach 1 at u = 1, times a smoothstep over the first EASE_IN. The product
 * is C1, since the smoothstep's slope is 0 where it hands over.
 */
export function ease(u: number) {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  const t = Math.min(1, u / EASE_IN);
  return ((1 - 2 ** (-EASE_K * u)) / (1 - 2 ** -EASE_K)) * t * t * (3 - 2 * t);
}

/**
 * What `/`'s loft holds as the model lifts, at every width: its framed length (.crew/sprint/124/
 * contract.md, check 1, from 768; below it since sprint 126, `SETTLE_NARROW`). The scale pays back
 * the turn's foreshortening at every frame and never zooms past it, so the hull settles exactly as
 * long as the drawing it lofted from, and never runs longer on the way. Its height grows as the
 * turn shows the deck, by 1.34 to 1.39 at the band's scales (the lens foreshortens a bigger hull
 * more). Sprints 17 to 123 held the height and grew it 0.1 on e (call 3), which settled the hull at
 * 0.84 of its drawing's length; a held growth like the phone's 0.25 on e² (sprints 26 to 125) pays
 * back only at one scale, and ran the hull 2 to 3% past its drawing mid-turn.
 */
export const WIDE_HOLD: "height" | "width" = "width";

/**
 * The settled pose (sprint 17's approved three-quarter view): turn in degrees, and the offset
 * from the registered pose in the drawing's own units, so at 1024 it is the 1440 pose scaled by
 * the drawing's width (call 7). The lens is 30° over the viewport's height at every width. dx 0
 * since sprint 124: the framed box keeps the drawing's place across (lib/model/loft.ts), so the
 * band can lay out one box for both, the hull's length end to end over the drawing's; a fixed dx
 * left it 17 units left of the drawing at 768 x 1024 and 26 right at 1440 x 900, as the lens bent
 * it (sprint 17's −30 set the bow at station 9.1 at 1440, 70 px clear of the drawing's own).
 */
export const SETTLE = { dx: 0, dy: 24, yaw: -30, pitch: 15 };

/**
 * From 768 px, the settled bow tip's air under the band's top rule, CSS px (Iris's call 4,
 * .crew/sprint/124/direction.md). How far the bow rises over the drawing is the lens's: the turn
 * lifts it toward the camera, so it rises further the stronger the lens is for the hull's size,
 * and the band's room over the drawing is laid out for a rise it can't know (36.9 units at
 * 1920 x 950, where the bow ran off the band's top). So the loft reads the rise at each window's
 * own lens and, where the bow would come nearer the rule than this, pays it from the hull's size,
 * its lowest point and stern end held (lib/model/loft.ts).
 */
export const BOW_CLEAR = 8;
/**
 * Where the band lifts the settled model (`Frame.lift`), the bow's air shrinks by the lift, so the
 * hull keeps its size (VB3, .crew/sprint/133/contract.md), but never under this, which with the
 * outline's ink and half a row (`margin` in loft.ts) keeps its painted tip 4.5 px or more under
 * the rule's top: at 1366 x 625, 8 less the 5 px lift, the unlifted hull's own 4.7 (Iris's design).
 */
export const BOW_LIFTED = 3;

/**
 * The phone's settled turn (Iris, .crew/sprint/126/direction.md): yaw −32°, pitch 16°. Since sprint
 * 126 the phone's drawing is 1.5× and the band's edge crops it, so the loft holds the drawing's
 * length end to end at every frame, as from 768 (`WIDE_HOLD`), and its stern and bow settle on the
 * 2D's: whichever end the record frames (lib/phone-frame.ts), one scroll of the band frames the 2D
 * and the model alike. The framed box rides to the band's middle (lib/model/loft.ts). Held at
 * length, S5's −36° settled 124 px tall at 390, past the 126.7 px band's air; −32° settles 117
 * (Iris's canvas). Sprints 26 to 125 held the height, grown 0.25 on e², and the turn drew the stern
 * 35 px in from the 2D's at 1.5× (Quill's stand-in, .crew/sprint/126/contract.md, check 1).
 */
export const SETTLE_NARROW = { dx: 0, dy: 0, yaw: -32, pitch: 16 };

/**
 * How far the settled model stands further off the sheet than the registered one, in hull units
 * (scaled with the model): high enough that the stern's keel clears the sheet by 27 to 35 px at
 * 1440, where sprint 17's 57 left it 8 to 16 px behind the paper (Iris's early look).
 */
export const LIFT = 90;

// The Log's ghost hull (.crew/sprint/33/notes-iris.md, Iris's calls 1 to 4; contract.md, "What it
// shows" and "The view"). One constant a call, as the loft's are.

/**
 * Its one camera move, in ms: the loft's ease over a shorter span, the archive's quieter echo of
 * the sheet's 2.4 s (call 3).
 */
export const GHOST_DURATION = 1800;

/**
 * Its settled view at every width (call 3): sprint 17's ghost turn, yaw −20° and pitch 12°, with
 * the sheet's lift and lens. Its framed length holds at its drawing's, centred on the drawing's
 * box, so the settled hull stays inside the box the canvas lies on.
 */
export const SETTLE_GHOST = { dx: 0, dy: 0, yaw: -20, pitch: 12, lift: LIFT };

// The hull on /crew (.crew/sprint/36/contract.md, "The hull on /crew"): the card model lifting off
// the detail drawing of the plank being drawn now. One constant a call, as the loft's are.

/** Its one move, in ms, on the loft's ease, once a visit (the contract: 1.8 s). */
export const CREW_DURATION = 1800;

/**
 * Its settled pose (Iris's calls, .crew/sprint/36/notes-iris.md): a turn of `yaw` degrees toward
 * the end of the hull the focus plank is on, the bow (−35°) for a plank whose middle is at or
 * forward of midships and the stern (+35°) otherwise, so the plank being drawn comes toward the
 * visitor; pitch 6°; the sheet's lift and lens. It holds frame 1's framed height, as the sheet's
 * loft does with no growth, which settles it at about 0.75 to 0.85 of frame 1's scale, and turns
 * about the focus point, which keeps its frame-1 screen point.
 */
export const SETTLE_CREW = { yaw: 35, pitch: 6, lift: LIFT };

/**
 * The focus point while the plank is in pencil: on its lower edge, this many hull units × f aft of
 * the pen's dot, the middle of the ten slots' stretch, 10 to 55 (notes-iris.md, section 3).
 */
export const CREW_FOCUS = 27.5;

/**
 * The vellum (call 1): the card's lit material made translucent, at α 0.7 settled, its colour
 * solved so the unlit composite over the film is `--vellum`; at 0.4 of the card's lit mix, under
 * the rig at × 1.35 in light and the warm lamp at 1.6 in dark (`/`'s × 4 put 8 to 9 numbers under
 * 4.5:1: spike-pixel.md, section 4). Iris's 0.5 left the keel's planks at L 0.844 to 0.850 in
 * light, under her band's 0.85, and the inside above the near sheer at the film's 0.952; the
 * lower mix draws both ends toward the unlit `--vellum`, in both schemes.
 */
export const GHOST_ALPHA = 0.7;
export const GHOST_LIT = 0.4;
export const GHOST_GAIN = 1.35;
export const GHOST_DARK_GAIN = 1.6;

/**
 * The Log's Theseus in the dark scheme: its lit mix and its lamp's gain, set by its numbers, which
 * `/`'s model doesn't carry (`/` keeps × DARK_GAIN). At `/`'s × 4 its upper strakes read Y 0.375
 * under numbers whose ink is Y 0.809, 2.1:1 (review-iris.md, must 2); every numbered plank's ground
 * must be at or under Y 0.14, 4.5:1. Here the brightest reads 0.126, 4.88:1, at 1440 and 1024 on
 * /log/13, 23 and 40. The flat token in the mix keeps the originals' keel strakes above the page's
 * ground (Y 0.016 against 0.009), where the gain alone sank them under it.
 */
export const THESEUS_DARK_LIT = 0.8;
export const THESEUS_DARK_GAIN = 1.4;

/**
 * `/`'s card at rest since the wash (.crew/sprint/102/contract.md): each seated plank's albedo is
 * its week's `--wash-n`, and the lit share is cut so a week reads as one tone, in both schemes. At
 * the whole share the shaded lower strakes read a week older (Iris, .crew/sprint/100/
 * direction-iris.md, "The wash, measured"), and at Iris's 0.25 seat 6.0 strayed 0.032 from its
 * week at 390 x 664. 0.2 held (.crew/sprint/102/decisions.md, 4) until sprint 121's records put the
 * shaded lower plank 4.0 in a two-plank week: 0.031 under its swatch at 390, and week 1's spread
 * 0.040 against a 0.038 gap. 0.15 gives 0.025 against 0.042 but reads 0.0's refit a frame later in
 * G3, two after 1.0's; 0.17 gives 0.037 against 0.040 and keeps G3's frames (.crew/sprint/121/,
 * decisions 23 and 24). The dark rig at x 1: the washes' own tokens set the dark hull's face
 * (E14), not the lamp.
 */
export const WASH_LIT = 0.17;
export const WASH_DARK_GAIN = 1;

/**
 * The seam light on `/`'s card (Lc: .crew/sprint/123/direction-iris.md, decision 8; Iris's
 * .crew/sprint/128/direction.md, "The light"): the light from the upper left catches the lap under
 * the top seam of every plank in lifts 1 to 6, never under the sheer, which no plank laps. Inside
 * the plank under the seam, a lit line `lap` px deep under the seam's ink (SEAM_PX), its face mixed
 * `lift` of the way toward the lamp's colour in linear light (white, or DARK_LIGHT), then a shadow
 * whose smoothstep runs `shade` px, the face × (1 − `dark`) under the line. Both come in with the
 * loft's lit share, so frame 1 is the 2D's fills (S4), and draw nothing but the card's own pass;
 * the pencil's hatched plank takes none, by its pencil share. Widths are CSS px at the hull's rest
 * scale at 390 × 664 and at 1440 × 900 (SEAM_SCALES), and follow the hull's own scale between:
 * shade is 10, 6.9, 6.3 and 4 px at 1440, 1366, 1024 and 390.
 *
 * Dark is not light inverted: its seam ink is light, so a strong lap doubles every seam (0.25 took
 * it from 73 to 144 levels at 1440); at 0.1 the lap is a warm hairline under the ink and the
 * shadow carries the light. A line wider than 1.2 px under the 0.9 px ink turned the drawing's ink
 * into white lines (Iris).
 */
export type Seam = {
  lap: readonly [number, number];
  lift: number;
  shade: readonly [number, number];
  dark: number;
};
export const SEAM_LIGHT: Seam = {
  lap: [1, 1.2],
  lift: 0.5,
  shade: [4, 10],
  dark: 0.2,
};
export const SEAM_DARK: Seam = {
  lap: [0.75, 1],
  lift: 0.1,
  shade: [4, 9],
  dark: 0.4,
};
/**
 * The most of a plank's own face depth at a point (top seam to lower edge, on screen) the shadow
 * may run (Iris's cap): a phone's plank is 11 to 12 px and every plank's ends taper to points,
 * which filled with shadow without it. With the whole run, the stern's 1.0 and the keel's 6.0 and
 * 6.1 read 0.037 to 0.046 in L under their week at 1440 × 900 by B1.8's E11 as written.
 */
export const SEAM_ROOM = 0.35;
/**
 * The hull's settled px a unit on `/` at 390 × 664 and 1440 × 900, where the widths are set (read
 * off the loft in sprint 128; 1.236 at 1024 × 768 and 1.339 at 1366 × 625 lie between).
 */
const SEAM_SCALES: readonly [number, number] = [0.823, 1.901];

/** A seam light's width given at 390 and 1440, in CSS px at rest scale `s`. */
export const seamPx = (
  [at390, at1440]: readonly [number, number],
  s: number,
) => {
  const [lo, hi] = SEAM_SCALES;
  return (
    at390 + (at1440 - at390) * Math.min(1, Math.max(0, (s - lo) / (hi - lo)))
  );
};

/**
 * The seats whose numbers the 3D leads out aft, as the 2D leads out 5.0's, from 768 px: 3.0's "8",
 * where the turned stern leaves its plank no place to clear the outline (Iris's decision on must 2,
 * .crew/sprint/33/early-look-iris.md). Each goes at its lift's mid-depth, LEAD_OUT units aft of its
 * plank's stern end, right-aligned, with a leader LEAD_GAP units short of it into the plank, as the
 * 2D's rule sets 5.0 (lib/lines-plan.ts). The Off drawing keeps them on their planks.
 */
export const LED_OUT: readonly string[] = ["3.0"];
export const LEAD_OUT = 22;
export const LEAD_GAP = 2;

// The press (.crew/sprint/55/press-iris.md, Iris's calls, section 4): one plank between the two
// ships, in beats. Times in ms; a length given at 1440 and 390 scales with the drawing's width
// between them (`byWidth`). No beat bounces, overshoots or recoils: in the yard a bounce is a fix
// round.

/** The lift: the leaving plank rises off its seat along its outward normal, on the site's ease. */
export const PRESS_LIFT = 140;
/** The carry to the ghost's seat on one path, cubic in-out: from 768 px, and below. */
export const PRESS_CARRY = 480;
export const PRESS_CARRY_NARROW = 400;
/** Steps 24 to 51: the lifted card plank fades out where it stands, linear. */
export const PRESS_FADE = 200;
/** The knock: the new card plank fades in L proud of its gap, then drives in on a cubic ease-in. */
export const PRESS_KNOCK = 140;
export const KNOCK_FADE = 60;
/** The ghost's far twin fades in over the carry's last this many ms, ending at touchdown. */
export const FAR_FADE = 240;
/** Calm and reduced motion: the site's fade, linear, in place. */
export const CALM_FADE = 240;
/** The look's morph, opaque card to vellum, over this share of the carry (smoothstep). */
export const MORPH: readonly [number, number] = [0.4, 0.9];
/** The lift's height L, and how far the carry may rise over the lift point, at 390 and 1440. */
export const LIFT_PX: readonly [number, number] = [6, 14];
export const RISE_PX: readonly [number, number] = [6, 16];
/**
 * The carry's bow toward the camera: its length on screen at most this × its seated length (Iris,
 * section 7: 1.06, less a margin for her measure, its gap's ends).
 */
export const PRESS_GROW = 1.05;
/**
 * The carry's sway toward the bow, screen right, the way Next points: this × the drawing's width at
 * mid-carry, on a sin envelope over the path (Iris, section 7: 27 px at 1440, 11 at 390).
 */
export const SWAY = 0.03;
/** Its roll about its long axis at mid-carry, in degrees, outer face up to the light. */
export const ROLL = 6;
/**
 * The Theseus's inside, which a gap shows while a press moves its plank (Iris, section 7): in
 * shadow, about Y 0.28 in light; in dark, this share of the way from the film to the original
 * planks' token, below the darkest plank and above the ground.
 */
export const INSIDE_LIGHT = "#8c9491";
export const INSIDE_DARK = 0.55;
/**
 * `/`'s replay's inside in the dark scheme (.crew/sprint/107/iris.md, change 2): this share of the
 * way from the film to black, below the ground, so an open seat reads as a hole beside the oldest
 * planks (#080e10 against #222b2f, 1.35:1) where the yard's share toward the originals' token
 * (#1b2529, 1.09:1) read as one more dark plank.
 */
export const REPLAY_INSIDE_DARK = 0.55;
/**
 * The marked still's rim (.crew/sprint/107/contract.md; Iris's call 4), in CSS px: from this far
 * inside a replayed plank's seams to this far, and the clear middle a small plank keeps, the rim
 * drawing in toward its seams in proportion where it can't. On the three views 1.5 px wide, its
 * outer edge 2.25 px in, as the 2D's 7.5 px stroke clipped to the plank under a 4.5 px stroke in
 * its own fill; on the phone's drawing, whose planks are 7 to 14 px tall, 1 px wide and 1 px in, so
 * each keeps about half its face (.crew/sprint/107/iris.md, change 5).
 */
export const RIM_WIDE: readonly [number, number, number] = [2.25, 3.75, 1];
export const RIM_NARROW: readonly [number, number, number] = [1, 2, 1];

// The riffle (.crew/sprint/56/riffle-iris.md, Iris's calls; contract.md, settled point 2): a held
// press steps faster and faster, a flip book riffled. Each gap is a fixed share of the one before,
// since tempo is heard in ratios, from 400 ms to the 80 ms floor on the sixth gap, 1,163 ms into
// the hold (section 1). One constant a call, as the loft's are.

/** The first gap, the hold's own 400 ms; the floor; each gap's share of the one before. */
const RIFFLE_FIRST = 400;
const RIFFLE_FLOOR = 80;
const RIFFLE_RATIO = 0.725;

/**
 * The ms between the starts of a hold's step n and step n + 1, n = 0 being the press's own step
 * (Iris's gap(k) at k = n + 1): in Full 400, 290, 210, 152, 111, then 80; in Calm, and under
 * reduced motion with no mode stored, 400 every gap. Whole ms, so a timer and a check's clock
 * agree. The controller (lib/model/yard.ts) passes it to `go` as the step's pace.
 */
export const riffleGap = (n: number, calm: boolean) =>
  calm
    ? RIFFLE_FIRST
    : Math.max(RIFFLE_FLOOR, Math.round(RIFFLE_FIRST * RIFFLE_RATIO ** n));

/**
 * Inside a step (Iris, section 2). From KNOCK_PACE up, the step flies: Yc's press on a faster
 * clock, every beat fitted into PACE_FILL of the pace, then still, so each page reads; below it a
 * carry would cross 234 px in three frames, a smear, so the step plays its last beat alone: a cut
 * to Yc's knock, the new card L proud at α 1, driven home over KNOCK_DRIVE ms on the knock's
 * cubic ease-in. A plank still moving when the next step comes hurries home in at most HURRY ms,
 * the rest of its beats on a faster clock: nothing teleports.
 */
export const PACE_FILL = 0.8;
/**
 * The still page's least, in ms: two frames at 60 Hz, as Iris asks, and the frame a landing
 * waits for, since a step lands on the first frame past its span. At 152 ms its flight is then
 * 102 ms, where 0.8 alone left 30 ms, which a late frame cut to 9 (the stand-in's riffle).
 */
export const STILL = 50;
export const KNOCK_PACE = 150;
export const KNOCK_DRIVE = 32;
export const HURRY = 80;
/** The drawing's width at 390 × 844 and at 1440 × 900, where the lengths above are Iris's. */
const PRESS_WIDTHS: readonly [number, number] = [358, 900];

/** A length Iris gave at 390 and 1440, at a drawing `width` CSS px wide. */
export const byWidth = (
  [at390, at1440]: readonly [number, number],
  width: number,
) =>
  at390 +
  ((at1440 - at390) * (width - PRESS_WIDTHS[0])) /
    (PRESS_WIDTHS[1] - PRESS_WIDTHS[0]);

/** The ghost's line weights in CSS px: the seams and butts, the outline, and the ink mark of a
 * record's plank or the hovered one (calls 1 and 4); the leaders are the seams' weight. */
export const GHOST_EDGE_PX = 0.75;
export const GHOST_OUTLINE_PX = 1.4;
export const MARK_PX = 1.4;
/** The Theseus's mark on a record's seat, heavier than the ghost's since its seams are ink too. */
export const THESEUS_MARK_PX = 2;

/** The shadow's darkness: --foreground over the sheet in light, black over it in dark (call 4). */
export const SHADOW_LIGHT = 0.18;
export const SHADOW_DARK = 0.6;
/** The shadow's blur radius in texels: a lobe edge of about 18 px, as main.webp's (Iris's early look). */
export const SHADOW_BLUR = 2;
/**
 * On /crew, where the detail's box cuts the shadow, how far inside each edge it fades out, in CSS
 * px: about two of its lobe edges (.crew/sprint/36/), so the box never rules a line across it. On
 * `/` since sprint 128, how far from the band's caption, its head and its weeks it fades out, by
 * distance to their boxes: their opaque, borderless film ruled a 13 to 33 level edge across it at
 * 1440 (Iris, .crew/sprint/128/direction.md, "The film shadow" 4).
 */
export const SHADOW_FADE = 40;
/**
 * On `/`, how far under the settled hull's lowest point its shadow ends, in CSS px, fading out over
 * that run, never past 2 px over the band's foot: on the phone's drawing the band clips the layer
 * at its foot, 27 px under the hull at 390, while the shadow cast down the sheet runs on 52 px. Cut
 * there, it ruled a line across itself, and lower where a deep number grows the band (B4.21;
 * Atlas's call, .crew/sprint/101/: the rest frame fits the band on every server). Tied to the hull,
 * not the band, so every server draws the same shadow. From 768 since sprint 128, where the full-
 * size hull's shadow saturated between the keel and the foot rule, a slab the rule cut (Iris,
 * direction.md, "The film shadow" 3).
 */
export const SHADOW_UNDER = 24;
/**
 * On `/`, the least height above the sheet the bake casts any point from, in texels: the turned
 * stern stands behind the sheet's plane, and cast from there its shadow fell up and to the left, a
 * halo up to 24 levels dark over the phone's stern deck (Iris, direction.md, "The film shadow" 2).
 */
export const SHADOW_FLOOR = 14;

/** Line weights in CSS px, the drawing's own: the seams and the outline (call 5; SVG untouched). */
export const SEAM_PX = 0.9;
export const OUTLINE_PX = 1.6;
/**
 * Iris's switch (.crew/sprint/100/direction-iris.md, "Craft fixes"; .crew/sprint/101/): how much
 * the 2D hull's own lines (its outline and its planks' edges) fade as the loft settles on `/`, so
 * the drawing's outline above the lofted hull doesn't read as a second outline at hero scale. 0 is
 * off (main's look); 0.8 leaves them at a fifth of their ink. They fade over the loft's last
 * FADE_FROM of e, so a settled frame (Calm, a return visit) shows them faded at once. The chunk
 * writes `--hull-fade` on the drawing shown; app/globals.css applies it only while the model has a
 * state, on screen, without forced colours. The construction (stations, waterlines, DWL, base) and
 * the lettering stay.
 */
export const FADE_HULL = 0.8;
export const FADE_FROM = 0.75;
/**
 * Where the 2D sets the keel's lettering's leader, as a share of the length, so its ride starts
 * where its L stands (.crew/sprint/101/interface.md, `[data-keel]`): lib/lines-plan.ts's KEEL_AT,
 * 0.53 of the length. At 0.52 the L settled 6.24 units forward of the hull's lowest point (Lens).
 */
export const KEEL_AT = 0.53;

// The replay (.crew/sprint/107/contract.md, "The beats"; Ec's moment, .crew/sprint/103/, its case
// of one): every plank laid since the base out, the hull open, the new planks in, once a loft and
// after it. One constant a call, as the loft's are; its clock is lib/model/moment.ts's.

/**
 * As the hull leaves the paper, each replayed seat cross-fades from the drawing's plank to the one
 * that held it at the base, over this many ms of the loft, while every plank moves: the replay
 * then plays forward from the ship as it stood at the base. Frame 1 is the drawing (B3.1, B3.7).
 */
export const MOMENT_REWIND = 240;
/**
 * The moment's lengths are CSS px at the hull's rest scale at 390 × 664 and 1440 × 900 (0.525 and
 * 1.356 px a unit), and follow the hull's own scale between: the drawing's width, which Iris's
 * yard lengths follow (`byWidth`), is 1,741 px at 1440 since the hull took the band, past any
 * width those lengths were set at.
 */
const MOMENT_SCALES: readonly [number, number] = [0.525, 1.356];

/** A length given at 390 and 1440 (MOMENT_SCALES), in the model's units at rest scale `s`. */
export const byScale = (
  [at390, at1440]: readonly [number, number],
  s: number,
) => {
  const [lo, hi] = MOMENT_SCALES;
  const t = Math.min(1, Math.max(0, (s - lo) / (hi - lo)));
  return (at390 + (at1440 - at390) * t) / s;
};

/**
 * The leaving plank's lift off its seat, halfway between its outward normal and the viewer
 * (lib/model/moment.ts, `movesAt`): clear of its seat, so the seat reads open, and inside the band
 * whatever the seat (the keel's strake drops 15 px at 1440, 28 over the band's foot).
 */
export const MOMENT_LIFT: readonly [number, number] = [6, 14];
/**
 * How far a plank off its seat rolls its face toward the viewer about the hull's long axis, a share
 * of the angle between its seat's normal and the view: the keel's strake, which the pose shows
 * edge-on, then shows its face and its number as it lifts.
 */
export const MOMENT_TURN = 0.5;
/** The leaving plank's drift astern, toward the transom, as it fades. */
export const MOMENT_DRIFT: readonly [number, number] = [30, 72];
/** How far out the new plank comes in from, the way the old one left. */
export const MOMENT_IN: readonly [number, number] = [8, 18];

/** Every light's intensity × DARK_GAIN in the dark scheme, so the lit card isn't darker than its
 * own token (call 6). */
export const DARK_GAIN = 4;
/**
 * The lamp's colour in the dark scheme: warm, so the card's blue-grey token lit × 4 reads as card
 * under a lamp, as night-1440.webp does (upper strake about 159, 169, 168), not blue steel
 * (Iris's review). Light is white in the light scheme; frame 1 is the flat token in either.
 */
export const DARK_LIGHT = "#fff4e7";
