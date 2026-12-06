// The Log's ghost hull in the page (.crew/sprint/33/contract.md, "The numbers" and "The pick";
// notes-iris.md, sections 2 and 4): what the chunk reads off the 2D ghost the server drew, and its
// numbers riding their planks. The drawing is the record: the seats, their numbers, the record's
// own seat and the leaders all come from it, so the 3D can't disagree with the 2D. No three.js.

import { LENGTH, profile, sheer } from "@/lib/half-model";
import {
  depths,
  GHOST,
  type Layout,
  LEAD_OUT as LEAD_OUT_2D,
  ledOut,
  numberX,
  numberY,
  ORDER,
  PENCIL,
  PLANKS,
} from "@/lib/hull-layouts";
import { LEAD_GAP, LEAD_OUT, LED_OUT } from "./calls";
import { bandAt, type Ghost, nearSide, plankBody, type Vec3 } from "./hull";
import type { Loft } from "./loft";
import { dotOf, type Pencil } from "./pencil";

/** One of the drawing's numbers: its span, its seat, and where the drawing sets it. */
type Label = {
  span: HTMLElement;
  seat: string | undefined;
  /** Its anchor, as shares of the drawing's box (the span's own left and top). */
  share: [number, number];
  /** The same point in hull units. */
  anchor: [number, number];
  /** The span is right-aligned on its anchor: the 2D leads it out aft of the hull. */
  end: boolean;
  /**
   * The span hangs under its anchor, centred: the 2D leads it out below the hull, its anchor the
   * lower end of a vertical leader (`.plan-below`, sprint 101's lettering rule).
   */
  below?: boolean;
  /**
   * Led out aft of the hull from 768 px, with a leader into its plank: by the 2D drawing ("2d",
   * already there at frame 1), or by the 3D alone ("3d", LED_OUT's, riding out with e). Led out
   * below the hull ("below"), by the 2D or, on `/`, by the 3D where its turned plank can't hold the
   * number: straight down the screen from its plank, past the hull's lowest edge there, as the 2D's
   * rule leads one out (.crew/sprint/100/first-contract.md, E1). Or the sheet's pencil number on a
   * seat the 2D leads out ("in"), which the hull brings in from the 2D's place onto its plank, as
   * every other pencil number rides (.crew/sprint/43/placement.md, "Rider").
   */
  lead: "2d" | "3d" | "below" | "in" | undefined;
  /** A number led out below: its leader's ends and its anchor at rest, the place it settled. */
  via?: Via;
  /** The places along its plank's underside it may settle at, nearest its own first. */
  vias?: Via[];
  /** Where a led-out number's right edge stands at rest, in hull units. */
  out: [number, number];
  /** Its leader's inner end, on the plank, in hull units; an "in" number's place on its plank. */
  into: [number, number];
  /**
   * The pencil plank's copper dot in the model's frame, while the crew is live: an "in" number
   * keeps clear of it, and every pencil number's chip lets it through, so the pen paints over the
   * chip as the 2D's does (.crew/sprint/44/contract.md, W12; P13).
   */
  dot?: Vec3 | null;
  /**
   * Held at its own place, not settled among the others, which clear it: the sheet's pencil
   * number, whose place its chip and the copper dot set (.crew/sprint/44/contract.md, W12), now
   * that every plank on `/` carries its number (.crew/sprint/100/first-contract.md, E1).
   */
  pinned?: boolean;
};

/**
 * A number led out below at rest, in the model's frame: its leader's top on its plank and its foot
 * under the hull, and the number's anchor.
 */
type Via = { top: Vec3; foot: Vec3; at: Vec3; low: number };

/**
 * A number's place on its plank, drawn or not: what `riders` places, without the span; `pin`, a
 * pinned number's x in hull units, already chosen.
 */
type Spot = Pick<
  Label,
  "seat" | "anchor" | "end" | "below" | "lead" | "out" | "into" | "via" | "vias"
> & {
  pin?: number;
};

/**
 * A seat's number where the 2D would set it once the seat is filled (lib/lines-plan.ts,
 * `numberPlank`): in its body's middle, or led out aft with a leader for a body too short, or led
 * out by the 3D (LED_OUT).
 */
function standIn(plank: (typeof PLANKS)[number]): Spot {
  const mid = (plank.yTop + plank.yBot) / 2;
  if (ledOut(depths(plank))) {
    const at: [number, number] = [plank.x0 - LEAD_OUT_2D, mid];
    return {
      seat: plank.id,
      anchor: at,
      end: true,
      lead: "2d",
      out: at,
      into: [plank.x1 - 2, mid],
    };
  }
  const anchor: [number, number] = [
    numberX(plank.id, false),
    numberY(plank.id, false) ?? mid,
  ];
  const lead = LED_OUT.includes(plank.id) ? "3d" : undefined;
  return {
    seat: plank.id,
    anchor,
    end: false,
    below: false,
    lead,
    out: lead ? [plank.x0 - LEAD_OUT, mid] : anchor,
    into: anchor,
  };
}

/** Hull units from a drawing's own (its viewBox's). */
const toHull = (
  { ox, oy, s }: Layout,
  x: number,
  y: number,
): [number, number] => [(x - ox) / s, (y - oy) / s];

/** A number's span where `layout`'s drawing sets it: its share of the box, and in hull units. */
function placeOf(span: HTMLElement, layout: Layout) {
  const [bx, by, bw, bh] = layout.box;
  const share: [number, number] = [
    Number.parseFloat(span.style.left) / 100,
    Number.parseFloat(span.style.top) / 100,
  ];
  return {
    share,
    anchor: toHull(layout, share[0] * bw + bx, share[1] * bh + by),
  };
}

/**
 * The sheet's pencil number (.crew/sprint/34/): the wide drawing's span on the pencil plank, which
 * rides it on the hull as the Log's numbers ride theirs. A number the 2D leads out (5.0's) has no
 * place on its plank in the drawing, but the hull's only label is centred on its plank whatever
 * its depth (notes-iris.md, 4.4): it rides in from the 2D's place onto its body's middle, clear of
 * the copper dot while live (.crew/sprint/43/placement.md, "Rider"). Stood aft of the turned hull,
 * it sat on the Base line.
 */
export function pencilLabel(
  drawing: Element,
  pencil: Pencil,
  layout: Layout,
): Label | null {
  const spans = [
    ...drawing.querySelectorAll<HTMLElement>(":scope > .plan-plank"),
  ];
  const span =
    spans.find((candidate) => candidate.classList.contains("plan-pencil")) ??
    spans.find((candidate) => candidate.textContent === pencil.sprint);
  if (!span) return null;
  const plank = PLANKS[pencil.slot];
  const label = {
    ...riderLabel(span, pencil.seat, layout),
    dot: pencil.live && plank ? dotOf(plank, layout) : null,
    pinned: true,
  };
  const body = plank && plankBody(plank);
  // Led out by the 2D, aft (`.plan-end`) or below (`.plan-below`, sprint 101's rule): it rides in.
  const end = span.classList.contains("plan-end");
  const below = span.classList.contains("plan-below");
  if (!(end || below) || !plank || !body) return label;
  const x = (body[0] + body[1]) / 2;
  const [top, bottom] = bandAt(plank, x) ?? [label.anchor[1], label.anchor[1]];
  return { ...label, end, below, lead: "in", into: [x, (top + bottom) / 2] };
}

/**
 * A number that rides its plank alone, `fixed` at its 2D anchor: the sheet's pencil number, centred
 * between its plank's projected edges at `seat`; or with no seat, /crew's focus number, at its
 * anchor's own point on the hull (.crew/sprint/36/contract.md, "The hull on /crew").
 */
export function riderLabel(
  span: HTMLElement,
  seat: string | undefined,
  layout: Layout,
): Label {
  const { share, anchor } = placeOf(span, layout);
  return {
    span,
    seat,
    share,
    anchor,
    end: false,
    lead: undefined,
    out: anchor,
    into: anchor,
  };
}

export type GhostPage = ReturnType<typeof readGhost>;

/**
 * The ghost as the server drew it, read off `drawing` (`.plan-ghost`); or any drawing whose
 * numbers ride its planks, on `layout`: the Log's Theseus, and since Ea the sheet's
 * (.crew/sprint/100/first-contract.md, E1), whose every plank is lettered. `ledOut`, the seats the
 * 3D leads out aft whatever the pose (the Log's LED_OUT); `/` leads out by the pose (`riders`).
 */
export function readGhost(
  drawing: Element,
  layout: Layout = GHOST,
  ledOut: readonly string[] = LED_OUT,
) {
  /** Each seat's number, the sprint that took its original out. */
  const numbers = new Map<string, number>();
  const seatOf = new Map<string, string>();
  for (const path of drawing.querySelectorAll(
    "path[data-plank][data-sprint]",
  )) {
    const seat = path.getAttribute("data-plank") ?? "";
    const sprint = path.getAttribute("data-sprint") ?? "";
    numbers.set(seat, Number(sprint));
    seatOf.set(sprint, seat);
  }
  const current =
    drawing.querySelector("path[data-current]")?.getAttribute("data-plank") ??
    undefined;
  // A quiet number (`/`'s narrow drawing but its newest and its pencil, sprint 101) isn't shown.
  const labels: Label[] = [
    ...drawing.querySelectorAll<HTMLElement>(
      ":scope > .plan-plank:not(.plan-quiet)",
    ),
  ].map((span) => {
    const { share, anchor } = placeOf(span, layout);
    const seat = seatOf.get(span.textContent ?? "");
    const end = span.classList.contains("plan-end");
    const below = span.classList.contains("plan-below");
    const plank = PLANKS.find((candidate) => candidate.id === seat);
    // The 3D's own: at its lift's mid-depth, LEAD_OUT units aft of the plank, its leader into the
    // plank where the 2D sets its number, so the leader has no length at frame 1.
    const lead: Label["lead"] = end
      ? "2d"
      : below
        ? "below"
        : seat && plank && ledOut.includes(seat)
          ? "3d"
          : undefined;
    const out: [number, number] =
      lead === "3d" && plank
        ? [plank.x0 - LEAD_OUT, (plank.yTop + plank.yBot) / 2]
        : anchor;
    return { span, seat, share, anchor, end, below, lead, out, into: anchor };
  });
  // The drawing's leaders, each from its number to inside its plank: "M x y H x" leads one out aft
  // and "M x y V y" below, where the leader's second end is the leader's into its plank. On `/`
  // each is a path of its own naming its seat (data-lead, .crew/sprint/101/interface.md); on the
  // Log one path holds them all, and an aft leader's y, its number's, names the number.
  const LEADER = /M(-?[\d.]+)[ ,](-?[\d.]+)([HV])(-?[\d.]+)/g;
  for (const path of drawing.querySelectorAll(".ln-leader")) {
    const seat = path.getAttribute("data-lead");
    for (const [, x0, y0, axis, to] of (path.getAttribute("d") ?? "").matchAll(
      LEADER,
    )) {
      const into =
        axis === "V"
          ? toHull(layout, Number(x0), Number(to))
          : toHull(layout, Number(to), Number(y0));
      const label = labels.find((candidate) =>
        seat
          ? candidate.seat === seat
          : candidate.end && Math.abs(candidate.anchor[1] - into[1]) < 0.5,
      );
      if (label) label.into = into;
    }
  }
  const hull: Ghost = { seats: new Set(numbers.keys()) };
  return { numbers, current, labels, hull };
}

/**
 * A led-out number's leader at eased progress e, as a polyline on the near side in the model's
 * frame: from LEAD_GAP units short of the number into its plank. The 3D's own rides out with its
 * number from the plank, so at frame 1 it has no length.
 */
function leaderAt(label: Spot, e: number): Vec3[] {
  // Led out below: from its plank straight down the screen, growing to its foot with e.
  if (label.lead === "below") {
    const { top, foot } = label.via ?? { top: [0, 0, 0], foot: [0, 0, 0] };
    return [top, top.map((v, i) => v + ((foot[i] ?? v) - v) * e) as Vec3];
  }
  const [ox, oy] = [label.out[0] + LEAD_GAP, label.out[1]];
  const [ax, ay] =
    label.lead === "3d"
      ? [
          label.into[0] + (ox - label.into[0]) * e,
          label.into[1] + (oy - label.into[1]) * e,
        ]
      : [ox, oy];
  const [bx, by] = label.into;
  return Array.from({ length: 9 }, (_, i) =>
    nearSide(ax + ((bx - ax) * i) / 8, ay + ((by - ay) * i) / 8),
  );
}

type Box = { l: number; r: number; t: number; b: number };
type Plank = (typeof PLANKS)[number];
type Point = readonly [number, number];

/** A number with a leader to its plank: led out by the 2D or the 3D, not one the hull brings in. */
const leads = (label: Spot) =>
  label.lead === "2d" ||
  label.lead === "3d" ||
  (label.lead === "below" && label.via !== undefined);

/**
 * The film chip's padding on each side of a pencil number on the hull, in CSS px (app/globals.css,
 * "The pencil's number"): an "in" number takes it once the loft begins, its digits where they were.
 */
const CHIP = 2;

/** What an "in" number's chip keeps clear of the copper dot's centre: its radius and 2 px of air. */
const DOT_CLEAR = PENCIL.tip.dot / 2 + 2;

/**
 * How far an "in" number's centre stays above its plank's lower edge, in CSS px: inside the hull's
 * outline by more than the outline's half width and a device pixel's rounding of the offset.
 */
const KEEL = 3;

/**
 * How clear of every line a number's digits must be to stay on its plank, in CSS px: 1 px past the
 * widest line's half (the outline's). Iris's bar is that no line crosses a digit's ink
 * (.crew/sprint/33/early-look-iris.md).
 */
const INK = 1 + 0.7;

/**
 * On `/`, Iris's air (her early look on sprint 101, must 3; E1's lettering rule): a number stays on
 * its plank only where its digits' ink and 3 px more lie inside its plank's face as the turned hull
 * draws it, measured from the lines' centres (half the outline's ink more, and half a device pixel
 * for the snap); and numbers keep APART px between their boxes.
 */
const AIR = 3;
const APART = 4;

/**
 * How far a leader led out below runs past the hull's lowest edge under its number, in CSS px,
 * before the number hangs from it: the 2D's 8 px past the outline (.crew/sprint/101/interface.md).
 */
const DROP = 8;
/** The shortest leader below, where the band's foot leaves no room for DROP: still one to read. */
const DROP_MIN = 5;

/**
 * How far a number led out below keeps clear of the drawing's base rule and station figures when
 * it hangs below them, in CSS px (Iris's must 4); between the hull and the rule it keeps AIR.
 */
const RULE_CLEAR = 4;

/**
 * Where on `plank` its lower edge is the hull's underside (the keel's outline, not a seam), with a
 * band at least half a unit deep there: up to 12 stations, 3 units apart at least, nearest `near`
 * first; none where its lower edge is a seam all along.
 */
function undersides(plank: Plank, near: number): number[] {
  const found: number[] = [];
  for (let i = 0; i <= 96; i++) {
    const x = plank.x0 + ((plank.x1 - plank.x0) * i) / 96;
    const band = bandAt(plank, x);
    if (band && band[1] - band[0] >= 0.5 && profile(x) < plank.yBot - 0.05) {
      found.push(x);
    }
  }
  found.sort((a, b) => Math.abs(a - near) - Math.abs(b - near));
  const kept: number[] = [];
  for (const x of found) {
    if (kept.length < 12 && kept.every((k) => Math.abs(k - x) >= 3)) {
      kept.push(x);
    }
  }
  return kept;
}

/** A plank's stern end, a few units in, at its band's middle: where an aft leader goes into it. */
function sternOf(plank: Plank): [number, number] {
  for (let i = 0; i <= 96; i++) {
    const x = plank.x0 + ((plank.x1 - plank.x0) * i) / 96;
    const band = bandAt(plank, x);
    if (band && band[1] - band[0] >= 0.5) {
      const at = Math.min(x + 4, (x + plank.x1) / 2);
      const [top, bottom] = bandAt(plank, at) ?? band;
      return [at, (top + bottom) / 2];
    }
  }
  return [plank.x0, (plank.yTop + plank.yBot) / 2];
}

/**
 * The near side's sections from `from` to `to` (hull units, clamped to the hull) every 2 units,
 * each sampled from the sheer to the keel: what the turned hull's lower edge is drawn from.
 */
function sections(from: number, to: number): Vec3[] {
  const points: Vec3[] = [];
  for (let at = Math.max(0, from); at <= Math.min(LENGTH, to); at += 2) {
    const [top, bottom] = [sheer(at), profile(at)];
    for (let k = 0; k <= 12; k++) {
      points.push(nearSide(at, top + ((bottom - top) * k) / 12));
    }
  }
  return points;
}

/**
 * The lowest the settled hull reaches on the canvas within `half` px of x = sx, in CSS px: its
 * near side within 90 hull units of station `x` (a number's width is under 20 units on the turned
 * hull at every width).
 */
function lowestUnder(loft: Loft, sx: number, half: number, x: number) {
  let low = Number.NEGATIVE_INFINITY;
  for (const [px, py] of loft.screen(sections(x - 90, x + 90), 1)) {
    if (Math.abs(px - sx) <= half) low = Math.max(low, py);
  }
  return low;
}

/**
 * The near side's lowest point on the canvas at rest, in the model's frame: where the keel's
 * lettering's leader starts in Full (.crew/sprint/101/interface.md, `[data-keel]`).
 */
export function lowestPoint(loft: Loft): Vec3 {
  const points = sections(0, LENGTH);
  let best: Vec3 = points[0] ?? [0, 0, 0];
  let low = Number.NEGATIVE_INFINITY;
  loft.screen(points, 1).forEach(([, py], i) => {
    if (py > low) {
      best = points[i] ?? best;
      low = py;
    }
  });
  return best;
}

/** The distance from a point to a box, 0 inside it. */
const apartFrom = (box: Box, [x, y]: Point) =>
  Math.hypot(
    Math.max(box.l - x, 0, x - box.r),
    Math.max(box.t - y, 0, y - box.b),
  );

/** A plank's edges on the near side as polylines in the model's frame: top, bottom and butts. */
function edgesOf(plank: Plank) {
  const xs = Array.from(
    { length: 97 },
    (_, i) => plank.x0 + ((plank.x1 - plank.x0) * i) / 96,
  ).filter((x) => bandAt(plank, x));
  const bands: [number, number][] = xs.map((x) => bandAt(plank, x) ?? [0, 0]);
  const butt = (i: number) => {
    const [top, bottom] = bands[i] ?? [0, 0];
    const x = xs[i] ?? 0;
    return Array.from({ length: 7 }, (_, j) =>
      nearSide(x, top + ((bottom - top) * j) / 6),
    );
  };
  return [
    xs.map((x, i) => nearSide(x, bands[i]?.[0] ?? 0)),
    xs.map((x, i) => nearSide(x, bands[i]?.[1] ?? 0)),
    butt(0),
    butt(xs.length - 1),
  ];
}

/**
 * The middle half of a plank's body, where its number may ride: the 2D's rule for the body
 * (`plankBody` in lib/lines-plan.ts: nearly a whole lift deep, or nearly as deep as the plank ever
 * gets), whose middle is the drawing's place. Searching the whole plank let numbers settle at its
 * ends, clumped at the stern and the bow (.crew/sprint/33/review-iris.md, Must 1).
 */
function middleOf(plank: Plank): Point | null {
  const body = plankBody(plank);
  if (!body) return null;
  const [first, last] = body;
  const [mid, quarter] = [(first + last) / 2, (last - first) / 4];
  return [mid - quarter, mid + quarter];
}

/** One canvas for measuring the digits' ink, made once. */
let measure: CanvasRenderingContext2D | null | undefined;

/**
 * How far a number's ink sits inside its span's box, in CSS px on each side: the glyphs' actual
 * bounds from the canvas's text metrics, against the baseline that a line box as tall as the font
 * (line-height 1) sets. Iris's bar is that no line crosses a digit's ink (early-look-iris.md).
 */
function inkInsets(span: HTMLElement) {
  measure ??= document.createElement("canvas").getContext("2d");
  const style = getComputedStyle(span);
  const [w, h] = [span.offsetWidth, span.offsetHeight];
  if (!measure || !w || !h) return { l: 0, r: 0, t: 0, b: 0 };
  measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const m = measure.measureText(span.textContent ?? "");
  const content = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
  const baseline = (h - content) / 2 + m.fontBoundingBoxAscent;
  return {
    l: Math.max(0, -m.actualBoundingBoxLeft),
    r: Math.max(0, w - m.actualBoundingBoxRight),
    t: Math.max(0, baseline - m.actualBoundingBoxAscent),
    b: Math.max(0, h - baseline - m.actualBoundingBoxDescent),
  };
}

/** The distance from a segment to a box, 0 where they meet. */
function reach(box: Box, [ax, ay]: Point, [bx, by]: Point) {
  const inside = (x: number, y: number) =>
    x >= box.l && x <= box.r && y >= box.t && y <= box.b;
  if (inside(ax, ay) || inside(bx, by)) return 0;
  // Sampled along the segment: the segments are a pixel or two long.
  let best = Number.POSITIVE_INFINITY;
  for (let i = 0; i <= 4; i++) {
    const [x, y] = [ax + ((bx - ax) * i) / 4, ay + ((by - ay) * i) / 4];
    const dx = Math.max(box.l - x, 0, x - box.r);
    const dy = Math.max(box.t - y, 0, y - box.b);
    best = Math.min(best, Math.hypot(dx, dy));
  }
  return best;
}

/**
 * Settled numbers, by their pose and what they settled (`riders`' settle): a riffle swaps both
 * drawings a step, up to twelve times a second, and each swap's numbers would solve again, 16 ms
 * a step at 1x CPU at 1440. A number's place depends only on its own plank and the pose, so the
 * same numbers on the same pose are where they were. The newest SETTLED are kept.
 */
const settledOn = new Map<string, Map<string, { x: number; home: boolean }>>();
/** How far a drawn number's spot may be from its stand-in's and still be it, in hull units. */
const ROUNDED = 0.05;
/** A number's box and ink insets by its digits and the page's type for numbers (`bySize`). */
const boxes = new Map<
  string,
  {
    w: number;
    h: number;
    inset: { l: number; r: number; t: number; b: number };
  }
>();
const SETTLED = 64;

/**
 * Points in the model's frame, in general position, whose settled projection fingerprints a pose:
 * a quality step remakes the lofts, and the step back to the cap makes the same pose again.
 */
const POSE_PROBE: Vec3[] = [
  [0, 0, 0],
  [100, 0, 0],
  [0, 40, 0],
  [0, 0, 40],
  [100, 40, 40],
  [50, -20, -30],
  [30, 10, 20],
];

/**
 * The numbers riding their planks: each span's offset from its place in the drawing to its point as
 * the frame draws it, in custom properties that app/globals.css applies only while the model has a
 * state. A number's point is the screen midpoint between its plank's projected top and bottom edges,
 * since on the turned hull a band's projected middle isn't its middle's projection
 * (.crew/sprint/33/early-look-iris.md, must 2). At rest each takes the place in the middle half of
 * its plank's body 2 px clear of the other numbers and 1 px clear of every line drawn (both sides'
 * seams through the vellum, the outline, the record's mark, the leaders), nearest the 2D's place;
 * where none is, the 2D's place, the hardest planks placed first. A led-out number (5.0's in the
 * 2D, LED_OUT's in the 3D alone) stands aft at its leader's end. In the move each rides from the
 * 2D's place with e, so frame 1 is the drawing. `layout` is the drawing the spans are set on: the
 * Log's ghost, or on `/` the sheet's wide drawing, whose one number, the pencil plank's, is `fixed`
 * at its 2D anchor, centred on its plank wherever the turn leaves it (.crew/sprint/34/notes-iris.md,
 * 4.4): the hull's only label, it clears nothing.
 */
export function riders(
  { labels: given }: { labels: readonly Label[] },
  layout: Layout = GHOST,
  fixed = false,
  /**
   * The 3D leads out what its pose can't hold (`/`, .crew/sprint/100/first-contract.md, E1): a
   * number with no place on its turned plank clear of the lines and the others goes below the hull
   * where its plank meets the underside, else aft of its stern end, by the 2D's own rule.
   */
  own = false,
) {
  // A settle may lead a number out anew, so it works on copies, each settle from the drawing's.
  const labels = given.map((label) => ({ ...label }));
  const [, , BW, BH] = layout.box;
  const planks = labels.map((label) =>
    PLANKS.find((plank) => plank.id === label.seat),
  );
  /** Each label's settled x in hull units; a led-out one rides out instead. */
  let targets: number[] | null = null;

  /** Each span's width, read with the places: a 3D-led number's right edge goes on its point. */
  let widths: number[] = [];
  /** Each "in" number's height, read with its place: a hanging one's top goes on its point. */
  const heights: number[] = [];
  /** How low a number may reach on the canvas at rest (`place`'s `bottom`). */
  let floor = Number.POSITIVE_INFINITY;
  /** What else on the canvas the numbers keep clear of at rest (`place`'s `avoid`). */
  let blocks: readonly Box[] = [];
  /** The drawing's base rule on the canvas, in CSS px, and its station figures' boxes (`/`). */
  let rule = Number.POSITIVE_INFINITY;
  let figures: readonly Box[] = [];
  /** The drawing's horizontal rules on the canvas (the base rule and the DWL), in CSS px. */
  let rules: readonly number[] = [];
  /** How clear of the lines a number on its plank must be: Iris's air on `/`, INK elsewhere. */
  const airOf = () => (own ? AIR + 0.5 / devicePixelRatio : INK);

  /**
   * The drawing's furniture a number led out below keeps clear of (`/`): the base rule, read off
   * the drawing's own `.ln-base` path ("M x y H x"), and the station figures shown, as boxes on the
   * canvas, which lies on the drawing's box. `k` is CSS px a viewBox unit.
   */
  const furnish = (k: number) => {
    const view = labels[0]?.span.parentElement;
    const d =
      view?.querySelector(":scope > svg > path.ln-base")?.getAttribute("d") ??
      "";
    const y = /M(-?[\d.]+)[ ,](-?[\d.]+)/.exec(d)?.[2];
    rule =
      y === undefined
        ? Number.POSITIVE_INFINITY
        : (Number(y) - layout.box[1]) * k;
    // The DWL, the profile's one horizontal centreline, which a number led aft keeps clear of too.
    const centre =
      view
        ?.querySelector(":scope > svg > path.ln-centreline")
        ?.getAttribute("d") ?? "";
    rules = [
      rule,
      ...[...centre.matchAll(/M(-?[\d.]+)[ ,](-?[\d.]+)H/g)].map(
        ([, , at]) => (Number(at) - layout.box[1]) * k,
      ),
    ].filter(Number.isFinite);
    // The numbers keep APART px from them, which is RULE_CLEAR.
    const frame = view?.getBoundingClientRect();
    figures = frame
      ? [...(view?.querySelectorAll(":scope > .plan-figure") ?? [])]
          .filter((figure) => figure.getClientRects().length > 0)
          .filter((figure) => getComputedStyle(figure).visibility === "visible")
          .map((figure) => {
            const r = figure.getBoundingClientRect();
            return {
              l: r.left - frame.left,
              r: r.right - frame.left,
              t: r.top - frame.top,
              b: r.bottom - frame.top,
            };
          })
      : [];
  };

  /**
   * Where frame 1 shows each number against its own place, in CSS px, read at frame 1: a switching
   * span (`plan-out-<tier>`, .crew/sprint/101/interface.md) stands at its led-out place below the
   * hull at frame 1 where the drawing is small enough, and from the first lofting frame its box is
   * back at its own; it rides from where it stood.
   */
  let starts: (readonly [number, number] | null)[] = [];
  const startOf = ({ span, share }: Label) => {
    if (![...span.classList].some((name) => name.startsWith("plan-out-"))) {
      return null;
    }
    span.style.removeProperty("--ghost-x");
    span.style.removeProperty("--ghost-y");
    const view = span.parentElement?.getBoundingClientRect();
    const box = span.getBoundingClientRect();
    if (!view || !box.width) return null;
    // Its own place is a middle-aligned anchor, the box's middle.
    const dx = box.left + box.width / 2 - view.left - share[0] * view.width;
    const dy = box.top + box.height / 2 - view.top - share[1] * view.height;
    return Math.hypot(dx, dy) > 0.5 ? ([dx, dy] as const) : null;
  };

  /**
   * A number's box and its digits' ink insets by its count of digits, at the record's bold weight.
   * The figures are tabular, so every number with as many digits is as wide, and a seat keeps its
   * first holder's number on every step: each seat's box is the same on every step, holds the
   * record's bold number, and moves no other number with the record.
   */
  const bySize = () => {
    const span = labels[0]?.span;
    const parent = span?.parentElement;
    const none = { w: 0, h: 0, inset: { l: 0, r: 0, t: 0, b: 0 } };
    if (!span || !parent) return () => none;
    // The numbers' type as the page sets it: a box probed once serves each drawing swapped in
    // after it, a riffle's a step, where each probe was a layout of the page.
    const style = getComputedStyle(span);
    const type = `${style.font}|${style.padding}|${style.letterSpacing}|${span.className}|${document.fonts.status}`;
    return (digits: number) => {
      const key = `${digits}|${type}`;
      const known = boxes.get(key);
      if (known) return known;
      const probe = span.cloneNode(false) as HTMLElement;
      probe.classList.remove("plan-end");
      probe.classList.add("plan-current");
      probe.textContent = "8".repeat(digits);
      probe.style.visibility = "hidden";
      parent.append(probe);
      const size = {
        w: probe.offsetWidth,
        h: probe.offsetHeight,
        inset: inkInsets(probe),
      };
      probe.remove();
      boxes.set(key, size);
      return size;
    };
  };

  /** A number's point (its box's anchor) and its plank's projected depth there, at x and e. */
  const pointAt = (i: number, loft: Loft, x: number, e: number) =>
    pointOf(labels[i], planks[i], widths[i] ?? 0, loft, x, e);

  /** The same for any seat's number, a drawn one's or one the step doesn't draw (`settle`). */
  const pointOf = (
    label: Spot | undefined,
    plank: Plank | undefined,
    width: number,
    loft: Loft,
    x: number,
    e: number,
  ) => {
    if (label?.lead === "3d") {
      const [ax, ay] = label.anchor;
      const [ox, oy] = label.out;
      const [px, py] = loft.screen(
        [nearSide(ax + (ox - ax) * e, ay + (oy - ay) * e)],
        e,
      )[0] ?? [0, 0];
      // Centred in the 2D, right-aligned on its leader's end once out.
      return { at: [px - (width / 2) * e, py] as const, depth: 0 };
    }
    if (label?.lead === "below") {
      // From the 2D's place to its own under the hull, in the model's frame.
      const from = nearSide(...label.anchor);
      const to = label.via?.at ?? from;
      const p = from.map((v, k) => v + ((to[k] ?? v) - v) * e) as Vec3;
      return { at: loft.screen([p], e)[0] ?? [0, 0], depth: 0 };
    }
    if (!label || !plank || leads(label)) {
      return {
        at: loft.screen([nearSide(...(label?.anchor ?? [0, 0]))], e)[0] ?? [
          0, 0,
        ],
        depth: 0,
      };
    }
    const band = bandAt(plank, x) ?? [label.anchor[1], label.anchor[1]];
    const [top, bottom] = loft.screen(
      [nearSide(x, band[0]), nearSide(x, band[1])],
      e,
    );
    const [tx, ty] = top ?? [0, 0];
    const [bx, by] = bottom ?? [0, 0];
    // An "in" number's seat is a stern wedge whose lower edge is the keel's outline, and where its
    // chip clears the dot the wedge is a pixel or two deep: its centre keeps KEEL px above that
    // edge, so it stays on the hull and not on its shadow.
    const keel = label.lead === "in" ? by - KEEL : Number.POSITIVE_INFINITY;
    return {
      at: [(tx + bx) / 2, Math.min((ty + by) / 2, keel)] as const,
      depth: Math.hypot(bx - tx, by - ty),
    };
  };

  /**
   * An "in" number's point at eased progress e, its digits' right edge: from the 2D's place riding
   * the hull, right-aligned there, to its place x on its plank, centred there, so frame 1 is the
   * drawing and the rest frame has it half its width on.
   */
  const inAt = (i: number, loft: Loft, x: number, e: number): Point => {
    const [ax, ay] = loft.screen(
      [nearSide(...(labels[i]?.out ?? [0, 0]))],
      e,
    )[0] ?? [0, 0];
    const [bx, by] = pointAt(i, loft, x, e).at;
    // The anchor's offset from the box's middle: a right-aligned number's right edge, or the top of
    // one the 2D hangs below the hull.
    const [dx, dy] = labels[i]?.below
      ? [0, -(heights[i] ?? 0) / 2]
      : [(widths[i] ?? 0) / 2, 0];
    return [ax + (bx + dx - ax) * e, ay + (by + dy - ay) * e];
  };

  /**
   * Where an "in" number settles on its plank, in hull units: its body's middle, or while live,
   * where its chip there would come within DOT_CLEAR of the copper dot's centre (the chip is HTML
   * over the canvas and would hide it), the first place toward the plank's stern end that clears
   * it, a quarter unit apart (.crew/sprint/43/placement.md, "Rider"). Its digits' width is read
   * with it, since the number ends centred on that place: 11 px below 712 px tall, 13 above.
   */
  const seatIn = (i: number, loft: Loft) => {
    const label = labels[i];
    const plank = planks[i];
    if (!label || !plank) return label?.anchor[0] ?? 0;
    const { span } = label;
    const style = getComputedStyle(span);
    // The layout box, not offsetWidth, which rounds to a whole px; a translate doesn't size it.
    const size = span.getBoundingClientRect();
    const digits =
      size.width -
      Number.parseFloat(style.paddingLeft) -
      Number.parseFloat(style.paddingRight);
    widths[i] = digits;
    heights[i] = size.height;
    const [x, dot] = [label.into[0], label.dot];
    if (!dot) return x;
    const [w, h] = [digits + 2 * CHIP, size.height];
    const centre = loft.screen([dot], 1)[0] ?? [0, 0];
    // Each offset is snapped to a device pixel (place), which moves the box by up to half of one.
    const clear = DOT_CLEAR + 1 / devicePixelRatio;
    let last = x;
    for (let at = x; at >= plank.x0 && bandAt(plank, at); at -= 0.25) {
      const [px, py] = pointAt(i, loft, at, 1).at;
      const box = {
        l: px - w / 2,
        r: px + w / 2,
        t: py - h / 2,
        b: py + h / 2,
      };
      if (apartFrom(box, centre) >= clear) return at;
      last = at;
    }
    return last;
  };

  /** A pinned number's x in hull units: an "in" number's place clear of the dot, else the 2D's. */
  const pinAt = (i: number, loft: Loft) =>
    labels[i]?.lead === "in" ? seatIn(i, loft) : (labels[i]?.anchor[0] ?? 0);

  const settle = (loft: Loft, drawn: Float32Array) => {
    // Every seat's number, as the 2D numbers it: the drawing's own, and the step's others where the
    // 2D would set them once their seats are filled (Iris, press-iris.md 7, "Second look"). Each is
    // placed as if all were drawn, at its seat's box (`bySize`), so a number's place depends only
    // on its own plank and the pose: a step changes no number but its own seat's, and cold loads of
    // two steps agree. The seats a step doesn't number stand in, placed but never shown.
    const drawnSeats = new Set(labels.map((label) => label.seat));
    widths = labels.map(({ span }) => span.offsetWidth);
    // A pose leads out its own (`own`): each settle starts from the drawing's leads.
    if (own) {
      labels.forEach((label, i) => {
        const from = given[i];
        if (from) {
          Object.assign(label, {
            lead: from.lead,
            out: from.out,
            into: from.into,
          });
        }
        label.via = undefined;
        label.vias = undefined;
      });
    }
    // A pinned number (the sheet's pencil) keeps its own place, chosen first, at its own box: the
    // others clear its chip too. `/` has no steps to agree with, so no stand-ins: a seat it doesn't
    // number (one quiet, or one the records can't name) holds no place.
    const spots: Spot[] = [
      ...labels.map((label, i) =>
        label.pinned ? { ...label, pin: pinAt(i, loft) } : label,
      ),
      ...(own
        ? []
        : PLANKS.filter((plank) => !drawnSeats.has(plank.id)).map(standIn)),
    ];
    // A stand-in's number is its seat's first holder to come, with as many digits as the seat's
    // place in ORDER counts: sprints 1 to 9 each took a seat, in ORDER's first nine.
    const size = bySize();
    const sizes = spots.map((spot, i) => {
      const span = labels[i]?.span;
      if (span && spot.pin !== undefined) {
        const { width, height } = span.getBoundingClientRect();
        return { w: width, h: height, inset: inkInsets(span) };
      }
      return size(
        span?.textContent?.trim().length ||
          String(ORDER.indexOf(spot.seat ?? "") + 1).length,
      );
    });
    if (own) return settleOwn(loft, drawn, spots, sizes);
    // The same spots at the same sizes on this pose settle where they did: a riffle's step, whose
    // drawings are new nodes, reuses its neighbour's places. A drawn number's spot is its seat's
    // stand-in as the 2D rounds it (to 0.01% of the drawing: 0.03 hull units at most, about 0.1
    // px), so it is keyed as the stand-in, and the steps 1 to 22, each numbering one seat more,
    // share one solve. A number the solve set at its 2D place keeps its own (`home`).
    const canon = (spot: Spot, i: number): Spot => {
      const plank = i < labels.length ? planks[i] : undefined;
      if (!plank) return spot;
      const stand = standIn(plank);
      const near = (a: readonly number[], b: readonly number[]) =>
        Math.abs((a[0] ?? 0) - (b[0] ?? 0)) <= ROUNDED &&
        Math.abs((a[1] ?? 0) - (b[1] ?? 0)) <= ROUNDED;
      return spot.pin === undefined &&
        stand.end === spot.end &&
        stand.lead === spot.lead &&
        near(spot.anchor, stand.anchor) &&
        near(spot.out, stand.out) &&
        near(spot.into, stand.into)
        ? stand
        : spot;
    };
    const key = [
      loft.screen(POSE_PROBE, 1).flat(),
      devicePixelRatio,
      drawn.length,
      // By seat: the drawn come first, so a step that numbers one more reorders them.
      ...spots
        .map((spot, i) => {
          const c = canon(spot, i);
          return `${c.seat}:${c.anchor}:${c.end}:${c.lead}:${c.out}:${c.into}:${c.pin}:${sizes[i]?.w}:${sizes[i]?.h}:${Object.values(sizes[i]?.inset ?? {})}`;
        })
        .sort(),
    ].join("|");
    const found = settledOn.get(key);
    if (found) {
      return labels.map((label) => {
        const place = found.get(label.seat ?? "");
        return !place || place.home ? label.anchor[0] : place.x;
      });
    }
    const { xs } = solve(loft, drawn, spots, sizes);
    settledOn.set(
      key,
      new Map(
        spots.map((spot, i) => {
          const x = xs[i] ?? spot.anchor[0];
          return [spot.seat ?? "", { x, home: x === spot.anchor[0] }];
        }),
      ),
    );
    for (const old of settledOn.keys()) {
      if (settledOn.size <= SETTLED) break;
      settledOn.delete(old);
    }
    return labels.map((label, i) => xs[i] ?? label.anchor[0]);
  };

  /**
   * `/`'s settle (.crew/sprint/100/first-contract.md, E1, by Iris's lettering rule): every number
   * on its turned plank where one place there is clear of the lines and the others; each that has
   * none led out, below the hull where its plank meets the underside, or else aft of its stern
   * end, and the rest settled again around it, until none is left without a place.
   */
  const settleOwn = (
    loft: Loft,
    drawn: Float32Array,
    spots: readonly Spot[],
    sizes: readonly { w: number; h: number; inset: Box }[],
  ) => {
    labels.forEach((label, i) => {
      // The 2D's lead-outs too, from the 3D's own underside: one led aft may go below.
      if (label.lead === "below" || label.lead === "2d") {
        lead(i, loft, sizes[i]);
      }
    });
    /** The numbers with no room under the hull, which stay on their planks. */
    const stays = new Set<number>();
    let { xs, lines } = solve(loft, drawn, spots, sizes);
    for (let pass = 0; pass < labels.length; pass++) {
      const cramped = labels
        .map((_, i) => i)
        .filter(
          (i) =>
            !labels[i]?.pinned &&
            labels[i]?.lead === undefined &&
            !stays.has(i) &&
            planks[i] &&
            (lines[i] ?? 0) < airOf(),
        );
      if (!cramped.length) break;
      // The most cramped first, a few at a time: once one leaves, its neighbour may have room.
      cramped.sort((a, b) => (lines[a] ?? 0) - (lines[b] ?? 0));
      for (const i of cramped.slice(0, 3)) {
        if (!lead(i, loft, sizes[i])) stays.add(i);
      }
      ({ xs, lines } = solve(loft, drawn, spots, sizes));
      chosen(xs);
    }
    chosen(xs);
    return labels.map((label, i) => xs[i] ?? label.anchor[0]);
  };

  /**
   * Each number led out below takes the place under the hull the solve chose for it: its x there
   * is the place's index among its `vias`.
   */
  const chosen = (xs: readonly number[]) => {
    labels.forEach((label, i) => {
      label.via = label.vias?.[xs[i] ?? 0] ?? label.vias?.[0];
    });
  };

  /**
   * Leads number i out (`own`): below the hull, its leader from where its plank meets the
   * underside nearest its own place, straight down the screen DROP px past the hull's lowest edge
   * under the number, the number hung from the leader's foot (`via`); or, for a plank whose lower
   * edge is a seam all along, aft of its stern end at its middle, a leader into its plank, as the
   * 3D's LED_OUT are. A number the 2D already hangs below keeps the 2D's leader's place on its plank
   * first. Whether it led the number out: under a hull with no room left below it, it doesn't.
   */
  const lead = (
    i: number,
    loft: Loft,
    size: { w: number; h: number; inset: Box } | undefined,
  ): boolean => {
    const label = labels[i];
    const plank = planks[i];
    if (!label || !plank) return false;
    // The 2D's own leader first, where the 2D hangs it below; then along the underside.
    const hung = label.lead === "below";
    const near = hung ? label.into[0] : label.anchor[0];
    const xs = undersides(plank, near);
    if (hung) xs.unshift(label.into[0]);
    // Aft at its stern end's middle, unless its digits would come within AIR of a rule there (the
    // DWL runs past the stern), where it stays on its plank.
    const aft = () => {
      const stern = sternOf(plank);
      const out: [number, number] = [plank.x0 - LEAD_OUT, stern[1]];
      const [, py = 0] = loft.screen([nearSide(...out)], 1)[0] ?? [];
      const ink = size?.inset ?? { l: 0, r: 0, t: 0, b: 0 };
      const [top, foot] = [
        py - (size?.h ?? 0) / 2 + ink.t,
        py + (size?.h ?? 0) / 2 - ink.b,
      ];
      if (rules.some((y) => y > top - AIR && y < foot + AIR)) return false;
      label.lead = "3d";
      label.out = out;
      label.into = stern;
      return true;
    };
    // Aft only from a plank whose stern end is the hull's: from one further forward the number
    // would stand on its neighbour, so it stays on its own plank.
    const stern = plank.id.endsWith(".0");
    if (!xs.length) return stern ? aft() : false;
    const [w, h] = [size?.w ?? 0, size?.h ?? 0];
    // Each station's leader, and where the stern crowds them, a row lower, a number's height and
    // the gap between numbers further: the nearer row first, nearest the number's own place first.
    const reach = xs.map((x, k) => {
      const band = bandAt(plank, x);
      const into: [number, number] =
        hung && k === 0
          ? label.into
          : [x, band ? (band[0] + band[1]) / 2 : label.anchor[1]];
      const top = nearSide(...into);
      const [px, py] = loft.screen([top], 1)[0] ?? [0, 0];
      return {
        top,
        px,
        low: Math.max(py, lowestUnder(loft, px, w / 2 + 2, x)),
      };
    });
    const [inkTop, inkFoot] = [size?.inset.t ?? 0, size?.inset.b ?? 0];
    /**
     * Where a number may hang under the hull's edge `low` (its box's top): between the hull and the
     * base rule with AIR from each to its ink, or under the rule RULE_CLEAR from it and from the
     * station figures, which are `blocks` (Iris's must 4), each with a row under it where the
     * stern crowds them; never past `floor`, the band's foot and the first window's, where a
     * number is clipped or unseen.
     */
    const rows = (low: number) => {
      const start = low + DROP;
      const between = Math.max(start, low + AIR - inkTop);
      const fits = (top: number) => top + h - inkFoot <= rule - AIR;
      const under = Math.max(start, rule + RULE_CLEAR - inkTop);
      return [
        ...(fits(between) ? [between] : []),
        ...(fits(between + h + APART) ? [between + h + APART] : []),
        under,
        under + h + APART,
        // Where the band's foot leaves no more, the shortest leader that still reads as one.
        Math.max(low + DROP_MIN, rule + RULE_CLEAR - inkTop),
      ].filter((top) => Number.isFinite(top) && top + h <= floor);
    };
    const tops = reach.map(({ low }) => rows(low));
    // The nearer rows first, each nearest the number's own place first.
    const vias = Array.from(
      { length: Math.max(0, ...tops.map((each) => each.length)) },
      (_, row) => row,
    ).flatMap((row) =>
      reach.flatMap(({ top, px, low }, k): Via[] => {
        const y = tops[k]?.[row];
        if (y === undefined) return [];
        const foot: Point = [px, y];
        // The number hangs centred under the foot. A span the 2D hangs below anchors on its top,
        // one it leads aft on its right edge, and one it sets on its plank on its middle.
        const at: Point = label.below
          ? foot
          : [px + (label.end ? w / 2 : 0), foot[1] + h / 2];
        return [
          {
            top,
            foot: loft.unproject(foot, top, 1),
            at: loft.unproject(at, top, 1),
            low,
          },
        ];
      }),
    );
    // No room under the hull: a number the 2D sets on its plank stays there, and one the 2D leads
    // out goes aft of its plank's stern end, the rule's other way out.
    if (!vias.length) return hung && stern ? aft() : false;
    label.lead = "below";
    label.vias = vias;
    label.via = vias[0];
    return true;
  };

  /** Every spot's settled x in hull units, clear of the lines `drawn` and of each other. */
  const solve = (
    loft: Loft,
    drawn: Float32Array,
    spots: readonly Spot[],
    sizes: readonly { w: number; h: number; inset: Box }[],
  ) => {
    // The clearances hold after each box is rounded to the device's pixels; a line's ink is
    // measured from its centre, so 1 px past the widest line's half (the outline's, 1.4 px). On
    // `/`, Iris's air (`fit`, AIR) and 4 px between numbers.
    const round = 1 / devicePixelRatio;
    const gap = (own ? APART : 2) + round;
    const ink = airOf();
    // `/`'s numbers stay inside the hull's lower edge as the turned hull draws it, which past the
    // turn of the bilge is its near side's silhouette, not a line: traced by each section's lowest
    // point on the canvas, stern to bow (a section slants across columns, so a column's own points
    // are no edge).
    const silhouette: Point[] = [];
    if (own) {
      const points = loft.screen(sections(0, LENGTH), 1);
      for (let i = 0; i + 12 < points.length; i += 13) {
        const section = points.slice(i, i + 13);
        const lowest = section.reduce((a, b) => (b[1] > a[1] ? b : a));
        silhouette.push(lowest);
      }
      silhouette.sort((a, b) => a[0] - b[0]);
    }
    /** The silhouette's height at x on the canvas, between its two nearest sections. */
    const edgeAt = (x: number) => {
      let [lo, hi] = [0, silhouette.length - 1];
      if (
        hi < 1 ||
        x < (silhouette[0]?.[0] ?? 0) ||
        x > (silhouette[hi]?.[0] ?? 0)
      ) {
        return Number.NEGATIVE_INFINITY;
      }
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if ((silhouette[mid]?.[0] ?? 0) <= x) lo = mid;
        else hi = mid;
      }
      const [ax, ay] = silhouette[lo] ?? [0, 0];
      const [bx, by] = silhouette[hi] ?? [0, 0];
      return bx > ax
        ? ay + ((by - ay) * (x - ax)) / (bx - ax)
        : Math.max(ay, by);
    };
    /** The silhouette's slack under a box: how far above the hull's lower edge its foot is. */
    const inside = (box: Box) => {
      let slack = Number.POSITIVE_INFINITY;
      for (let x = box.l; x <= box.r + 0.5; x += 1) {
        const low = edgeAt(Math.min(x, box.r));
        if (low > Number.NEGATIVE_INFINITY)
          slack = Math.min(slack, low - box.b);
      }
      return slack;
    };
    // Every line the settled frame draws, on screen, in 24 px cells: the far side's seams show
    // through the near side's vellum, so a number clears them too; and the leaders.
    const CELL = 24;
    const cells = new Map<string, [Point, Point][]>();
    const add = (a: Point, b: Point) => {
      for (
        let cx = Math.floor(Math.min(a[0], b[0]) / CELL);
        cx <= Math.floor(Math.max(a[0], b[0]) / CELL);
        cx++
      ) {
        for (
          let cy = Math.floor(Math.min(a[1], b[1]) / CELL);
          cy <= Math.floor(Math.max(a[1], b[1]) / CELL);
          cy++
        ) {
          const key = `${cx}:${cy}`;
          const list = cells.get(key) ?? [];
          list.push([a, b]);
          cells.set(key, list);
        }
      }
    };
    const pairs: Vec3[] = [];
    for (let i = 0; i + 5 < drawn.length; i += 3) {
      if ((i / 3) % 2 === 0) {
        pairs.push(
          [drawn[i] ?? 0, drawn[i + 1] ?? 0, drawn[i + 2] ?? 0],
          [drawn[i + 3] ?? 0, drawn[i + 4] ?? 0, drawn[i + 5] ?? 0],
        );
      }
    }
    const flat = loft.screen(pairs, 1);
    for (let i = 0; i + 1 < flat.length; i += 2) {
      const [a, b] = [flat[i], flat[i + 1]];
      if (a && b) add(a, b);
    }
    const spotPlanks = spots.map((spot) =>
      PLANKS.find((plank) => plank.id === spot.seat),
    );
    for (const label of spots) {
      if (!leads(label)) continue;
      const line = loft.screen(leaderAt(label, 1), 1);
      for (let j = 1; j < line.length; j++) {
        const [a, b] = [line[j - 1], line[j]];
        if (a && b) add(a, b);
      }
    }
    /** The lines whose cells a box, grown by `ink`, touches. */
    const nearBox = (box: Box) => {
      const found = new Set<[Point, Point]>();
      for (
        let cx = Math.floor((box.l - ink) / CELL);
        cx <= Math.floor((box.r + ink) / CELL);
        cx++
      ) {
        for (
          let cy = Math.floor((box.t - ink) / CELL);
          cy <= Math.floor((box.b + ink) / CELL);
          cy++
        ) {
          for (const segment of cells.get(`${cx}:${cy}`) ?? [])
            found.add(segment);
        }
      }
      return found;
    };
    type Place = {
      x: number;
      box: Box;
      /** A number led out below: its leader's run under the hull. */
      leader?: Box;
      score: number;
      d: number;
    };
    /** Each number's places along its plank, with how clear each is of the plank's lines. */
    const places = spots.map((label, i): Place[] => {
      const plank = spotPlanks[i];
      const {
        w = 0,
        h = 0,
        inset = { l: 0, r: 0, t: 0, b: 0 },
      } = sizes[i] ?? {};
      // An "in" number ends centred on its place, chip and all; one the 2D hangs below the hull
      // hangs from its point.
      const boxAt = ([x, y]: Point): Box =>
        label.lead === "in"
          ? { l: x - w / 2, r: x + w / 2, t: y - h / 2, b: y + h / 2 }
          : label.end
            ? { l: x - w, r: x, t: y - h / 2, b: y + h / 2 }
            : label.below && label.lead === "below"
              ? { l: x - w / 2, r: x + w / 2, t: y, b: y + h }
              : { l: x - w / 2, r: x + w / 2, t: y - h / 2, b: y + h / 2 };
      if (label.pin !== undefined) {
        return [
          {
            x: label.pin,
            box: boxAt(pointOf(label, plank, w, loft, label.pin, 1).at),
            score: ink,
            d: 0,
          },
        ];
      }
      // Led out below: each of its places under the hull, nearest its own first, with its leader's
      // run from the hull's edge, a strip no other number or leader comes near.
      if (label.lead === "below" && label.vias?.length) {
        return label.vias.map((via, k) => {
          const [fx = 0, fy = 0] = loft.screen([via.foot], 1)[0] ?? [];
          return {
            x: k,
            box: boxAt(loft.screen([via.at], 1)[0] ?? [0, 0]),
            leader: { l: fx - 0.5, r: fx + 0.5, t: via.low + 2, b: fy },
            score: ink,
            d: k,
          };
        });
      }
      if (label.lead || !plank) {
        const x = label.anchor[0];
        return [
          {
            x,
            box: boxAt(pointOf(label, plank, w, loft, x, 1).at),
            score: ink,
            d: 0,
          },
        ];
      }
      const [top, bottom, ...butts] = edgesOf(plank).map((line) =>
        loft.screen(line, 1),
      );
      /**
       * How clear a number's digits are of the lines, in px: their slack to the plank's projected
       * top and bottom edges over their width (negative where a seam crosses them), and their
       * distance from its butts and every other line drawn. At least `ink` is clear.
       */
      const clearance = (outer: Box) => {
        // The digits' ink, not the span's box: a line through its margin doesn't show.
        const box: Box = {
          l: outer.l + inset.l,
          r: outer.r - inset.r,
          t: outer.t + inset.t,
          b: outer.b - inset.b,
        };
        const ys = (line: readonly Point[] | undefined) => {
          const found: number[] = [];
          (line ?? []).forEach(([x, y], j) => {
            if (x >= box.l && x <= box.r) found.push(y);
            const [px, py] = line?.[j - 1] ?? [x, y];
            for (const edge of [box.l, box.r]) {
              if ((px - edge) * (x - edge) < 0) {
                found.push(py + ((y - py) * (edge - px)) / (x - px));
              }
            }
          });
          return found;
        };
        const above = ys(top);
        const below = ys(bottom);
        let score = Math.min(
          above.length ? box.t - Math.max(...above) : Number.POSITIVE_INFINITY,
          below.length ? Math.min(...below) - box.b : Number.POSITIVE_INFINITY,
        );
        for (const line of butts) {
          for (let j = 1; j < line.length; j++) {
            score = Math.min(
              score,
              reach(box, line[j - 1] ?? [0, 0], line[j] ?? [0, 0]),
            );
          }
        }
        for (const [a, b] of nearBox(box)) {
          score = Math.min(score, reach(box, a, b));
        }
        return own ? Math.min(score, inside(box)) : score;
      };
      // The 2D's place, then every place a unit apart in the middle half of the plank's body. On
      // `/` (Iris's ruling: anywhere on its own plank), then on along the plank toward amidships
      // to its end, the first place that fits taken before the number is led out.
      const [lo, hi] = middleOf(plank) ?? [label.anchor[0], label.anchor[0]];
      const xs = [label.anchor[0]];
      for (let x = Math.ceil(lo); x <= hi; x += 1) xs.push(x);
      if (own) {
        const forward = plank.x0 + plank.x1 < LENGTH;
        for (
          let x = forward ? Math.floor(hi) + 1 : Math.ceil(lo) - 1;
          forward ? x <= plank.x1 : x >= plank.x0;
          x += forward ? 1 : -1
        ) {
          if (bandAt(plank, x)) xs.push(x);
        }
      }
      const found: Place[] = [];
      for (const x of xs) {
        const box = boxAt(pointOf(label, plank, w, loft, x, 1).at);
        found.push({
          x,
          box,
          score: clearance(box),
          d: Math.abs(x - label.anchor[0]),
        });
      }
      return found;
    });
    const apart = (box: Box, other: Box) =>
      Math.max(box.l, other.l) - Math.min(box.r, other.r) >= gap ||
      Math.max(box.t, other.t) - Math.min(box.b, other.b) >= gap;
    /**
     * Of a number's places 2 px clear of the others, nearest the 2D's place: the first clear of the
     * lines; where none is, the first, so the number keeps its plank's middle and touches a line
     * (Iris accepts the stern's and keel's touches; review-iris.md, the decision on the touches).
     * Where no place is clear of the others, the 2D's place, held so the others make way.
     */
    /** A place's boxes: its number's, and a leader's run where it has one. */
    const of = (place: Place) =>
      place.leader ? [place.box, place.leader] : [place.box];
    /** Whether a place keeps apart from every box of the others. */
    const clear = (place: Place, others: readonly Box[]) =>
      of(place).every((box) => others.every((other) => apart(box, other)));
    const choose = (i: number, others: readonly Box[]) => {
      const open = (places[i] ?? [])
        .filter((place) => clear(place, others))
        .sort((a, b) => a.d - b.d);
      // On `/` a number that fits nowhere on its plank and can't be led out takes its clearest
      // place; elsewhere the nearest, as the Log's always has.
      const fallback = own
        ? open.reduce<Place | undefined>(
            (best, place) => (!best || place.score > best.score ? place : best),
            undefined,
          )
        : open[0];
      return (
        open.find((place) => place.score >= ink) ?? fallback ?? places[i]?.[0]
      );
    };
    // The hardest first, the planks whose clearest place is least clear (the keel's and the
    // stern's), so the roomier ones make way; then each again with all the others set.
    const hardest = (i: number) =>
      Math.max(...(places[i] ?? []).map((place) => place.score));
    const order = spots
      .map((_, i) => i)
      .sort((a, b) => hardest(a) - hardest(b));
    const chosen: (Place | undefined)[] = spots.map(() => undefined);
    const boxes = () => [
      ...blocks,
      ...chosen.filter((place): place is Place => Boolean(place)).flatMap(of),
    ];
    for (const i of order) chosen[i] = choose(i, boxes());
    for (let pass = 0; pass < 2; pass++) {
      for (const i of order) {
        const mine = chosen[i];
        chosen[i] = undefined;
        chosen[i] = choose(i, boxes()) ?? mine;
      }
    }
    return {
      xs: spots.map((spot, i) => chosen[i]?.x ?? spot.anchor[0]),
      /**
       * How clear of the lines each chosen place is: a number with no place that fits leaves its
       * plank (`settleOwn`); one that meets another moves along its own in the next solve.
       */
      lines: spots.map((_, i) => chosen[i]?.score ?? Number.NEGATIVE_INFINITY),
    };
  };

  return {
    /** A new fit or loft: the places are solved again at the next frame. */
    reset() {
      targets = null;
    },
    /**
     * Sets each number at eased progress e on `loft`, whose drawing is `k` CSS px a unit, clear of
     * the lines `drawn` gives (segment pairs in the model's frame, read when the places are solved);
     * below 768 px, where the numbers are hidden, it clears them instead.
     */
    place(
      loft: Loft,
      k: number,
      e: number,
      shown: boolean,
      drawn: () => Float32Array,
      /** The drawing's top left in the canvas, where the canvas holds two (the Log's ships). */
      origin: readonly [number, number] = [0, 0],
      /** How low on the canvas a number may reach, in CSS px, read once a settle: past it, the
       * page clips it or the first window ends. */
      bottom: () => number = () => Number.POSITIVE_INFINITY,
      /** Other lettering on the canvas at rest that the numbers keep clear of (`/`'s keel's). */
      avoid: () => readonly Box[] = () => [],
    ) {
      if (!shown) return this.clear();
      if (!targets && own) {
        floor = bottom();
        furnish(k);
        blocks = [...avoid(), ...figures];
      }
      targets ??= fixed
        ? labels.map((_, i) => pinAt(i, loft))
        : settle(loft, drawn());
      const now = targets;
      // Each offset is a whole number of device pixels, in the move (so frame 1 moves nothing) and
      // at rest, so a span's translate never carries a fraction that a composited span would draw
      // its digits between pixels by (Iris's review of sprint 34). The places' clearances allow
      // the device pixel this can move a box (settle's `round`).
      const step = 1 / devicePixelRatio;
      const snap = (n: number) => Math.round(n / step) * step;
      if (e === 0) starts = labels.map(startOf);
      labels.forEach((label, i) => {
        const [ax] = label.anchor;
        const [px, py] =
          label.lead === "in"
            ? inAt(i, loft, now[i] ?? label.into[0], e)
            : pointAt(i, loft, ax + ((now[i] ?? ax) - ax) * e, e).at;
        // The span's own place on the canvas, which lies on the drawing's box: frame 1's point.
        const [x0, y0] = [
          origin[0] + label.share[0] * BW * k,
          origin[1] + label.share[1] * BH * k,
        ];
        // A number frame 1 set elsewhere rides from there (`startOf`) once the loft moves.
        const [sx, sy] = e > 0 ? (starts[i] ?? [0, 0]) : [0, 0];
        const [gx, gy] = [
          snap(px - x0 + sx * (1 - e)),
          snap(py - y0 + sy * (1 - e)),
        ];
        const { style } = label.span;
        style.setProperty("--ghost-x", `${gx}px`);
        style.setProperty("--ghost-y", `${gy}px`);
        // The copper dot from the number's anchor where it now stands: the chip's hole for the pen
        // (app/globals.css, "The pen over the chip"), at the dot's exact place in every frame. The
        // hole is placed from the box's middle, but a right-aligned number's from its anchor; a
        // hanging number's anchor is its top.
        const dot = label.dot && loft.screen([label.dot], e)[0];
        if (dot) {
          const hang = label.below ? (heights[i] ?? 0) / 2 : 0;
          style.setProperty("--dot-x", `${dot[0] - x0 - gx}px`);
          style.setProperty("--dot-y", `${dot[1] - y0 - gy - hang}px`);
        }
      });
    },
    /**
     * The led-out numbers' leaders at eased progress e, each with its seat, as polylines in the
     * model's frame: none at frame 1, since the 2D draws its own, and none below 768 px.
     */
    leaders(e: number, shown: boolean) {
      if (!shown || e <= 0) return [];
      return labels
        .filter((label) => leads(label) && label.seat)
        .map((label) => ({
          seat: label.seat ?? "",
          points: leaderAt(label, e),
        }));
    },
    /** Every number back at its place in the drawing. */
    clear() {
      for (const { span } of labels) {
        for (const name of ["--ghost-x", "--ghost-y", "--dot-x", "--dot-y"]) {
          span.style.removeProperty(name);
        }
      }
    },
  };
}

/** Whether (x, y) is within `reach` of a polyline. */
export function near(
  points: readonly (readonly [number, number])[],
  x: number,
  y: number,
  reach: number,
) {
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i] ?? [0, 0];
    const [bx, by] = points[i + 1] ?? [0, 0];
    const [dx, dy] = [bx - ax, by - ay];
    const t = Math.min(
      1,
      Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)),
    );
    if (Math.hypot(x - (ax + t * dx), y - (ay + t * dy)) <= reach) return true;
  }
  return false;
}
