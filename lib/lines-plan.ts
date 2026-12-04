// The sheet's lines plan (.crew/sprint/22/notes-iris.md, sections 4 and 5): the hull's profile with
// every plank drawn, its half-breadth plan and its body plan, as a draughtsman lays them out. The
// maths is sprint 17's render (.crew/sprint/17/render/hull.mjs and drawing.mjs) on this repo's own
// hull (lib/half-model.ts). It runs once, on the server, at build time: the page receives finished
// path strings and the lettering's places, and no script.
//
// Hull units throughout, as in lib/half-model.ts: x from the stern (0) to the bow (LENGTH), y down
// from the bow tip, z the half-breadth. Each layout maps them onto its own viewBox. The planks and
// the layouts are in lib/hull-layouts.ts, which the 3D model shares; this file draws.

import {
  BUTTS,
  clamp,
  ends,
  HEIGHT,
  halfBreadth,
  LENGTH,
  profile,
  seamDepth,
  sheer,
} from "./half-model";
import {
  bandAt,
  CREW_NARROW,
  CREW_WIDE,
  crewLayout,
  type Detail,
  depths,
  GHOST,
  type Layout,
  LEAD_OUT,
  ledOut,
  MARKS,
  markX,
  NARROW,
  numberX,
  numberY,
  ORDER,
  PENCIL,
  PLANKS,
  type Plank,
  plankBody,
  type Tally,
  tallyOf,
  WIDE,
} from "./hull-layouts";

type Point = readonly [number, number];

/**
 * Each plank's label: the last sprint to seat it, from the merged sprints in ascending order. A
 * plank missing from the map is original.
 */
export function seatPlanks(merged: readonly number[]): Map<string, number> {
  const seats = new Map<string, number>();
  for (const [i, sprint] of merged.entries()) {
    const id = ORDER[i % ORDER.length];
    if (id) seats.set(id, sprint);
  }
  return seats;
}

/**
 * The seat the next merged sprint takes after `merged` sprints: where the sprint in progress is
 * drawn in pencil (.crew/sprint/34/contract.md, "The pencil seat": ORDER[k mod 22]).
 */
export function nextSeat(merged: number): string {
  return ORDER[merged % ORDER.length] as string;
}

/** The seat a merged sprint's retro holds, from the merged sprints in ascending order, if it does. */
export function seatOf(
  merged: readonly number[],
  sprint: number,
): string | undefined {
  const i = merged.indexOf(sprint);
  return i < 0 ? undefined : ORDER[i % ORDER.length];
}

/**
 * Each seat's holders, the merged sprints that seated it, oldest first, from the merged sprints in
 * ascending order (.crew/sprint/29/b5-first-contract.md, "The seat"). A seat missing from the map
 * has none: its original is still sailing.
 */
export function seatHolders(merged: readonly number[]): Map<string, number[]> {
  const holders = new Map<string, number[]>();
  for (const [i, sprint] of merged.entries()) {
    const id = ORDER[i % ORDER.length];
    if (id) holders.set(id, [...(holders.get(id) ?? []), sprint]);
  }
  return holders;
}

/**
 * The ghost hull's numbers: each seat's first holder, the sprint that took its original out. A seat
 * replaced twice keeps the older number, so the ghost is the original ship reassembled from what the
 * crew removed (contract, "The ghost hull"), where the sheet's label is the newest.
 */
function ghostPlanks(merged: readonly number[]): Map<string, number> {
  const ghost = new Map<string, number>();
  for (const [id, [first]] of seatHolders(merged)) {
    if (first !== undefined) ghost.set(id, first);
  }
  return ghost;
}

/** The yard's two ships after one step: `k` merges seated, each ship's numbers by seat. */
export type Ships = {
  k: number;
  /** Each seat's last holder; a seat missing from the map shows its original. */
  theseus: Map<string, number>;
  /** Each seat's first holder; a seat missing from the map is a gap. */
  ghost: Map<string, number>;
};

/**
 * The ships as they stood after step `sprint` (.crew/sprint/52/first-contract.md, "The rule, word
 * for word"): the steps are the merged sprints in ascending order, and after the i-th the first i
 * have seated their planks, so k is i. With no step, the newest: every merged sprint.
 */
export function shipsAt(merged: readonly number[], sprint?: number): Ships {
  const k = sprint === undefined ? merged.length : merged.indexOf(sprint) + 1;
  const seated = merged.slice(0, k);
  return { k, theseus: seatPlanks(seated), ghost: ghostPlanks(seated) };
}

// --- Path strings ---------------------------------------------------------------------------

/** One decimal and no leading zero: a tenth of a unit is under a pixel at every width. */
const num = (v: number) =>
  (Math.round(v * 10) / 10).toString().replace(/^(-?)0\./, "$1.");
const pt = ([x, y]: Point) => `${num(x)} ${num(y)}`;

/**
 * A smooth run through the points, starting where the path already is (the first point): a
 * Catmull-Rom spline as cubic Béziers. Its tangents are symmetric at each joint, so every segment
 * after the first is an `S`, which keeps the markup small.
 */
function spline(points: readonly Point[]) {
  const at = (i: number) => points[clamp(i, 0, points.length - 1)] as Point;
  let d = "";
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1: Point = [
      p1[0] + (p2[0] - p0[0]) / 6,
      p1[1] + (p2[1] - p0[1]) / 6,
    ];
    const c2: Point = [
      p2[0] - (p3[0] - p1[0]) / 6,
      p2[1] - (p3[1] - p1[1]) / 6,
    ];
    d += i === 0 ? `C${pt(c1)} ${pt(c2)} ${pt(p2)}` : `S${pt(c2)} ${pt(p2)}`;
  }
  return d;
}

const curve = (points: readonly Point[]) =>
  points[0] ? `M${pt(points[0])}${spline(points)}` : "";

/** n + 1 values from a to b, closer together toward both ends, where the hull's lines bend. */
const spaced = (a: number, b: number, n: number) =>
  Array.from(
    { length: n + 1 },
    (_, i) => a + (b - a) * (0.5 - 0.5 * Math.cos((Math.PI * i) / n)),
  );

// --- Layouts --------------------------------------------------------------------------------

/**
 * /read's one drawing at every width: the narrow geometry, numbered. Its column is at most 760 px,
 * so a lift stays 14 to 15 px deep from 768 px, room for an 11 px number; below 768 the numbers are
 * hidden as on / (.crew/sprint/23/notes-iris.md, section 6).
 */
const PAGE: Layout = { ...NARROW, numbers: true };

// --- The drawing ----------------------------------------------------------------------------

/** The kinds of line, one path each, styled in app/globals.css ("The lines plan"). */
type Lines = {
  /** Stations and the half-breadth plan's waterlines: pencil, 0.6. */
  construction: string;
  /** The profile's and the body plan's waterlines: pencil, 0.5. */
  waterlines: string;
  /** Base lines: graphite, 0.75. */
  base: string;
  /** The designed waterline and centrelines: graphite, 0.75, dash-dot. */
  centrelines: string;
  /** Body plan sections: ink, 0.9. */
  sections: string;
  /** The half-breadth plan's deck line and transom: ink, 1.4. */
  deck: string;
  /** Leaders from a number set outside the hull to its plank: graphite, 0.75. */
  leaders: string;
  /** The hull's outline and the midship section: ink, 1.6. */
  outline: string;
};

/** A word or figure on the drawing, set in HTML over the SVG (notes-iris.md, section 4). */
export type Lettering = {
  text: string;
  /** The anchor, in % of the drawing's box. */
  left: number;
  top: number;
  /** Which part of the text sits on the anchor; it is always centred on it vertically. */
  align: "start" | "middle" | "end";
  /** Captions in ink, figures in graphite, plank numbers in ink. */
  kind: "caption" | "figure" | "plank";
  /**
   * A station between 0, 5 and 10, or the Base line's name: the sheet's strip from 1024 px letters
   * only those three stations and the DWL (.crew/sprint/91/direction-iris.md, "The band, Ua").
   */
  minor?: boolean;
  /** The body plan's: shown only where it is drawn, below 1024 px (app/globals.css). */
  body?: boolean;
  /** A plank number's seat, "k.j". */
  plank?: string;
  /**
   * The profile's caption, which leaves the phone's strip where the wake draws: right-aligned
   * there, it would sit under Read as page (.crew/sprint/93/ruling-iris.md, 3.2.2).
   */
  profile?: boolean;
};

/** Sets one piece of lettering at a point of the drawing, in its viewBox's units. */
type Letter = (
  text: string,
  at: Point,
  align: Lettering["align"],
  kind: Lettering["kind"],
  extra?: Pick<Lettering, "minor" | "body" | "plank" | "profile">,
) => void;

const noLines = (): Lines => ({
  construction: "",
  waterlines: "",
  base: "",
  centrelines: "",
  sections: "",
  deck: "",
  leaders: "",
  outline: "",
});

type PlankShape = { id: string; d: string; sprint?: number };

export type LinesPlan = {
  viewBox: string;
  /** The hull's outline as a closed shape: the planks are clipped to it. */
  hull: string;
  planks: PlankShape[];
  lines: Lines;
  /**
   * The body plan's lines, apart from the profile's and the half-breadth plan's, so the stylesheet
   * can take the view away from 1024 px, where the sheet's strip is the other two alone
   * (.crew/sprint/91/direction-iris.md); null where the layout draws none.
   */
  body: Lines | null;
  lettering: Lettering[];
  /** The plank in pencil's copper tip, drawn only while the crew is live; null without one. */
  tip: Tip | null;
  /** /crew's tally: its ten tick slots on the plank in pencil, 0 the newest; null without one. */
  marks: string[] | null;
};

/** The tip's run, and its dot at the run's forward end: a zero-length stroke, drawn by its round cap. */
type Tip = { run: string; dot: string };

/**
 * The copper tip (.crew/sprint/34/notes-iris.md, 3.4; main.webp's 17): the pen on the plank's
 * visible lower edge, from under its number toward the bow, where the pencil is drawing now
 * (PENCIL.tip). `s` is the layout's scale, which turns the tip's inset from viewBox units into the
 * hull's.
 */
function tipOf(
  plank: Plank | undefined,
  P: (x: number, y: number) => Point,
  s: number,
): Tip | null {
  const at = plank && plankBody(depths(plank));
  if (!plank || !at) return null;
  const { from, to, inset } = PENCIL.tip;
  const length = at[1] - at[0];
  const points = spaced(at[0] + length * from, at[0] + length * to, 6).flatMap(
    (x) => {
      const band = bandAt(plank, x);
      return band ? [P(x, band[1] - inset / s)] : [];
    },
  );
  const end = points.at(-1);
  return end ? { run: curve(points), dot: `M${pt(end)}h0` } : null;
}

const BASE = HEIGHT + 10;
const DWL = seamDepth(3) + 7;
/** The seams between lifts, as depths: the waterlines the drawing carries. */
const SEAMS = Array.from({ length: BUTTS.length - 1 }, (_, i) =>
  seamDepth(i + 1),
);

/** What one pass draws beside the layout and the seats. */
type Pass = {
  /**
   * One of the Log's two ships, each the profile alone: the ghost draws only the planks in
   * `seats`, the Theseus every plank, an original where `seats` has none.
   */
  ship?: "ghost" | "theseus";
  /** The seat of the sprint in progress, whose number `seats` carries: it gets the tip. */
  pencil?: string;
  /**
   * /crew's detail (.crew/sprint/36/contract.md, "The detail drawing"): the seat it is centred on,
   * whose number is lettered at every width, clear of the pen when it is in pencil. The profile
   * alone, its ticks, and nothing lettered whose anchor falls outside the box.
   */
  focus?: string;
};

/**
 * The number on a seated plank: in the middle of its body, at the band's mid-depth, or, for a body
 * too short for it, aft of the hull at its lift's mid-depth with a leader to the plank. On /crew,
 * the plank in pencil's number stands clear of the pen and of the edge its ticks hang from
 * (`numberX`, `numberY`).
 */
function numberPlank(
  plank: Plank,
  sprint: number,
  pencil: boolean,
  draw: { P: (x: number, y: number) => Point; letter: Letter; lines: Lines },
) {
  const { P, letter, lines } = draw;
  const seat = { plank: plank.id };
  if (ledOut(depths(plank))) {
    const yMid = (plank.yTop + plank.yBot) / 2;
    letter(String(sprint), P(plank.x0 - LEAD_OUT, yMid), "end", "plank", seat);
    lines.leaders += `M${pt(P(plank.x0 - LEAD_OUT + 2, yMid))}H${num(P(plank.x1 - 2, 0)[0])}`;
    return;
  }
  const y = numberY(plank.id, pencil);
  if (y !== null) {
    letter(
      String(sprint),
      P(numberX(plank.id, pencil), y),
      "middle",
      "plank",
      seat,
    );
  }
}

/**
 * The tally's ten tick slots on the plank in pencil, 0 the newest, nearest the pen: each a vertical
 * stroke hanging MARKS.length from the plank's lower edge (the seam, or the keel's outline).
 */
function marksOf(
  plank: Plank,
  tally: Tally,
  P: (x: number, y: number) => Point,
) {
  return Array.from({ length: MARKS.max }, (_, k) => {
    const x = markX(tally, k);
    const bottom = bandAt(plank, x)?.[1] ?? plank.yBot;
    return `M${pt(P(x, bottom))}V${num(P(x, bottom + MARKS.length)[1])}`;
  });
}

/**
 * Draws one layout. A ship's pass draws the profile alone, the outline, its planks, each seated one
 * numbered, and its leader; the ghost leaves a gap where a seat has none (.crew/sprint/30/
 * notes-iris.md, section 1.1), and otherwise a plank missing from `seats` is drawn as an original.
 */
function draw(
  layout: Layout,
  seats: ReadonlyMap<string, number>,
  { ship, pencil, focus }: Pass = {},
): LinesPlan {
  const { box, ox, oy, s, hbY, body } = layout;
  const alone = ship !== undefined;
  const ghost = ship === "ghost";
  const crew = focus !== undefined;
  const P = (x: number, y: number): Point => [ox + x * s, oy + y * s];
  const outside = ([x, y]: Point) =>
    x < box[0] || x > box[0] + box[2] || y < box[1] || y > box[1] + box[3];
  const lettering: Lettering[] = [];
  const letter: Letter = (text, at, align, kind, extra) => {
    if (crew && outside(at)) return;
    lettering.push({
      text,
      left: Math.round(((at[0] - box[0]) / box[2]) * 10000) / 100,
      top: Math.round(((at[1] - box[1]) / box[3]) * 10000) / 100,
      align,
      kind,
      ...(extra?.minor ? { minor: true } : {}),
      ...(extra?.body ? { body: true } : {}),
      ...(extra?.plank ? { plank: extra.plank } : {}),
      ...(extra?.profile ? { profile: true } : {}),
    });
  };

  const lines = noLines();

  // The profile's construction. Stations 0 to 10 run down through the half-breadth plan too, or,
  // on /crew's detail, which has none, to just past the base line.
  if (!alone) {
    drawProfile(layout, crew ? oy + BASE * s + 4 : hbY + 6, lines, letter);
  }

  // The outline: the sheer from the transom to the bow tip, then the stem and keel back, and the
  // transom closes it.
  const hull = `${curve(spaced(0, LENGTH, 8).map((x) => P(x, sheer(x))))}${spline(
    spaced(LENGTH, 0, 28).map((x) => P(x, profile(x))),
  )}Z`;
  lines.outline += hull;

  // Each plank is its lift's box between two butts, cut by the outline; the seated ones carry
  // their sprint's number (numberPlank). On /crew's detail the focus plank is numbered at every
  // width, and the others where the layout numbers them.
  const tally = crew && pencil ? tallyOf(pencil) : null;
  const drawn = ghost ? PLANKS.filter((plank) => seats.has(plank.id)) : PLANKS;
  const planks = drawn.map((plank): PlankShape => {
    // The deck lift's box starts above the hull for the outline to cut. A ship's box hugs the
    // hull, so there it starts at the hull's top, the bow tip (y = 0): the cut plank is the same,
    // and the path stays inside the drawing.
    const [x0, y0] = P(plank.x0, alone ? Math.max(plank.yTop, 0) : plank.yTop);
    const [x1, y1] = P(plank.x1, plank.yBot);
    const sprint = seats.get(plank.id);
    const focused = plank.id === focus;
    if (sprint !== undefined && (layout.numbers || focused)) {
      numberPlank(plank, sprint, focused && tally !== null, {
        P,
        letter,
        lines,
      });
    }
    return {
      id: plank.id,
      d: `M${num(x0)} ${num(y0)}H${num(x1)}V${num(y1)}H${num(x0)}Z`,
      ...(sprint === undefined ? {} : { sprint }),
    };
  });

  let bodyLines: Lines | null = null;
  if (!alone && !crew) {
    drawHalfBreadth(layout, lines, letter);
    if (body) {
      bodyLines = noLines();
      drawBody(body, bodyLines, (text, at, align, kind, extra) =>
        letter(text, at, align, kind, { ...extra, body: true }),
      );
    }
  }

  const inPencil = PLANKS.find((plank) => plank.id === pencil);
  return {
    viewBox: box.join(" "),
    hull,
    planks,
    lines,
    body: bodyLines,
    lettering,
    tip: pencil ? tipOf(inPencil, P, s) : null,
    marks: inPencil && tally ? marksOf(inPencil, tally, P) : null,
  };
}

/**
 * The profile's construction: the stations, from above the sheer down to `foot`, numbered under
 * the base line; the seams' waterlines; the base line and the designed waterline.
 */
function drawProfile(
  { ox, oy, s }: Layout,
  foot: number,
  lines: Lines,
  letter: Letter,
) {
  const P = (x: number, y: number): Point => [ox + x * s, oy + y * s];
  const X = (x: number) => num(ox + x * s);
  for (let i = 0; i <= 10; i++) {
    const [x] = P((LENGTH * i) / 10, 0);
    lines.construction += `M${num(x)} ${num(oy - 14)}V${num(foot)}`;
    letter(
      String(i),
      [x, oy + BASE * s + 12],
      "middle",
      "figure",
      i % 5 === 0 ? undefined : { minor: true },
    );
  }
  for (const y of SEAMS) {
    const [a, b] = ends(y);
    lines.waterlines += `M${pt(P(a - 18, y))}H${X(b + 18)}`;
  }
  lines.base += `M${pt(P(-30, BASE))}H${X(LENGTH + 30)}`;
  lines.centrelines += `M${pt(P(-30, DWL))}H${X(LENGTH + 30)}`;
  letter("DWL", P(LENGTH + 34, DWL), "start", "figure");
  letter("Base", P(LENGTH + 34, BASE), "start", "figure", { minor: true });
  letter("Profile", [ox, oy - 30], "start", "caption", { profile: true });
}

/** The half-breadth plan: each seam's breadth along the hull, the deck line and the transom. */
function drawHalfBreadth({ ox, s, hbY }: Layout, lines: Lines, letter: Letter) {
  const H = (x: number, z: number): Point => [ox + x * s, hbY - z * s];
  const X = (x: number) => num(ox + x * s);
  // Shorter than the profile's lines, which run on to their DWL and Base lettering: past the
  // transom it would point into the particulars' column on / and read as labelling a row
  // (.crew/sprint/43/decisions.md, 10).
  lines.centrelines += `M${pt(H(-30, 0))}H${X(LENGTH + 12)}`;
  for (const y of SEAMS) {
    const [a, b] = ends(y);
    lines.construction += curve(
      spaced(a, b, 16).map((x) => H(x, halfBreadth(x, y))),
    );
  }
  const deck = (x: number) => halfBreadth(x, sheer(x));
  lines.deck += `${curve(spaced(0, LENGTH, 20).map((x) => H(x, deck(x))))}M${pt(
    H(0, 0),
  )}V${num(H(0, deck(0))[1])}`;
  letter("Half-breadth plan", [ox, hbY + 16], "start", "caption");
}

/**
 * The body plan: a section at each station, the aft half to the left of the centreline and the
 * forward half to the right, as the convention draws them; the midship section both sides.
 */
function drawBody(
  { bx, by, bs }: NonNullable<Layout["body"]>,
  lines: Lines,
  letter: Letter,
) {
  const B = (z: number, y: number): Point => [bx + z * bs, by + y * bs];
  const across = (half: number, y: number) =>
    `M${pt(B(-half, y))}H${num(B(half, y)[0])}`;
  lines.centrelines += `M${pt(B(0, -12))}V${num(B(0, BASE + 8)[1])}${across(84, DWL)}`;
  lines.base += across(80, BASE);
  for (const y of SEAMS) lines.waterlines += across(76, y);
  for (let i = 0; i <= 10; i++) {
    const x = Math.min(LENGTH - 0.5, (LENGTH * i) / 10);
    const [top, bottom] = [sheer(x), profile(x)];
    if (bottom - top < 0.5) continue;
    const depths = spaced(top, bottom, 8);
    const side = (sign: number) =>
      curve(depths.map((y) => B(sign * halfBreadth(x, y), y)));
    const sign = i <= 5 ? -1 : 1;
    if (i === 5) {
      lines.outline += side(-1) + side(1);
      continue;
    }
    lines.sections += side(sign);
  }
  // Its sections go unnumbered: the body plan is drawn only from 768 to 1023 px, where 13 px
  // station numbers would touch (app/globals.css, "The lines plan").
  letter("Body plan", [bx, by - 30], "middle", "caption");
}

/**
 * The two drawings the sheet carries, one shown per width (app/globals.css, "The lines plan"), with
 * the sprint in progress at `pencil`, its number in `seats`, when the crew has one.
 */
export function linesPlans(
  seats: ReadonlyMap<string, number>,
  pencil?: string,
) {
  return {
    wide: draw(WIDE, seats, { pencil }),
    narrow: draw(NARROW, seats, { pencil }),
  };
}

/**
 * /crew's two detail drawings, one shown per width as the sheet's are, centred on `focus`: the seat
 * in pencil, `pencil`, whose number `seats` carries, or else the newest retro's seat
 * (.crew/sprint/36/contract.md, call 2).
 */
export function crewPlans(
  seats: ReadonlyMap<string, number>,
  focus: string,
  pencil?: string,
) {
  const at = (detail: Detail) =>
    draw(crewLayout(detail, focus, pencil !== undefined), seats, {
      pencil,
      focus,
    });
  return { wide: at(CREW_WIDE), narrow: at(CREW_NARROW) };
}

/** The one drawing /read carries. */
export function pagePlan(seats: ReadonlyMap<string, number>) {
  return draw(PAGE, seats);
}

/**
 * The Log's ghost hull: the profile alone, with only the originals the crew has taken out, from
 * `ghostPlanks` (.crew/sprint/30/notes-iris.md, section 1).
 */
export function ghostPlan(seats: ReadonlyMap<string, number>) {
  return draw(GHOST, seats, { ship: "ghost" });
}

/**
 * The Log's Theseus (.crew/sprint/52/first-contract.md): the ghost's profile and size with every
 * plank, each seat's last holder numbered and the rest originals, from `seatPlanks`.
 */
export function theseusPlan(seats: ReadonlyMap<string, number>) {
  return draw(GHOST, seats, { ship: "theseus" });
}
