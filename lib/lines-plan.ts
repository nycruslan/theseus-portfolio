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
import { KEEL_TIMBER, keelRun, keelTop } from "./keel-timber";
import { KEEL_AT } from "./model/calls";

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
  /**
   * Which part of the text sits on the anchor; it is centred on it vertically, but for "below": a
   * number led out under the hull hangs centred under its anchor, its leader's lower end.
   */
  align: "start" | "middle" | "end" | "below";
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
  /** /read's Profile caption. */
  profile?: boolean;
  /**
   * The sheet's number that stands in its plank only from a scale on (`tier`, px a viewBox unit):
   * under it, the number is led out, moved by `dx` and `dy` (in % of the drawing's width, the
   * strip's cqw) to where "below" would set it, and its leader shows (app/globals.css, "The
   * lettering's tiers"). `give` where only the pencil's tally leads it out (Gc's give-way): below
   * 1024, where no tick shows, it stands in its plank (Lens on Gc, .crew/sprint/114/).
   */
  out?: { tier: number; dx: number; dy: number; give?: true };
  /**
   * The phone's drawing: a number never shown, in Off or in Full, which letters only the newest
   * merged plank and the pencil there (.crew/sprint/101/decisions.md, 2); its span keeps the
   * seat's record in the markup.
   */
  quiet?: boolean;
  /** The wide drawing's led-out number under the station figures' line. */
  deep?: boolean;
  /** The phone's number led out to a pocket: its leader runs from a dot on its plank (sprint 126). */
  dot?: boolean;
  /**
   * The phone's number on its plank whose box moves to stay inside the outline at the narrowest
   * phones (sprint 126): the top of the outline it stays under (`low`) or the foot it stays over
   * (`high`), in % of the drawing's box as `top` is; the stylesheet keeps the box clear of it.
   */
  low?: number;
  high?: number;
  /**
   * The wide drawing's makers (sprint 125): its plank's Drawn list, and the scales (px a viewBox
   * unit) from which the 2D shows it beside the number, inside the seams and while the sheet is
   * rimmed, null where it never does.
   */
  mark?: { text: string; tier: number | null; rim: number | null };
  /**
   * The wide drawing's pencil number, where the deploy after its merge letters it in its plank at
   * another height alone: that top, in % as `top` is, which the chunk's ink takes, so the inked
   * number stands where the deploy's will (lib/model/pen-live.ts; .crew/sprint/131/).
   */
  merged?: number;
};

/** Sets one piece of lettering at a point of the drawing, in its viewBox's units. */
type Letter = (
  text: string,
  at: Point,
  align: Lettering["align"],
  kind: Lettering["kind"],
  extra?: Pick<
    Lettering,
    | "minor"
    | "body"
    | "plank"
    | "profile"
    | "quiet"
    | "deep"
    | "dot"
    | "mark"
    | "low"
    | "high"
  > & {
    out?: { tier: number; at: Point; give?: true };
  },
) => void;

/**
 * A led-out number's leader, a path of its own, shown with its number (`tier` as `out`'s), and on
 * the phone, where it starts on its plank's face, the dot's centre and radius (viewBox units).
 */
type Lead = {
  seat: string;
  d: string;
  tier: number | null;
  /** As its number's `out.give`. */
  give?: true;
  dot?: { at: Point; r: number };
};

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
  /** The sheet's leaders, one path each; elsewhere they are `lines.leaders`. */
  leads: Lead[];
  /** The plank in pencil's copper tip, drawn only while the crew is live; null without one. */
  tip: Tip | null;
  /**
   * The tally (/crew's, and `/`'s wide drawing's): its ten tick slots on the plank in pencil, 0 the
   * newest; null without one.
   */
  marks: string[] | null;
  /**
   * `/`'s keel (lib/keel-timber.ts; .crew/sprint/133/contract.md, VB1): its run, the outline's
   * bottom from the transom's foot to the forefoot, which the stylesheet strokes in ink as deep as
   * the window's form asks, and its clip, the run then plumb down at both ends, which keeps the
   * stroke under the outline and squares its ends. Null off the sheet: /crew's, /read's and the
   * Log's hulls carry none.
   */
  keel: { run: string; clip: string } | null;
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
   * `/`'s sheet (.crew/sprint/100/first-contract.md, E1 and E4): the profile alone, every seated
   * plank lettered by Iris's rule, with stations 0, 5 and 10 and the DWL its only figures. On the
   * phone's drawing every number but `newest`'s and the pencil's is quiet.
   */
  sheet?: {
    phone: boolean;
    newest?: string;
    /** Each merged sprint's Drawn list as its mark, which the wide drawing carries (sprint 125). */
    marks?: ReadonlyMap<number, string>;
  };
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

// --- The sheet's lettering (.crew/sprint/100/direction-iris.md, call 5; first-contract.md, E1) ---
//
// Each seated plank's sprint in 13 px ink inside the plank where its box fits with 3 px of air,
// otherwise led out: below the hull if the plank meets the underside, else left of its own stern
// end. The box is the number's ink, its figures' height by its advance (Atlas's reading,
// .crew/sprint/101/decisions.md): a lift is 15 px deep at 1024 x 768, which holds the figures'
// 9 px with 3 px over and under, and no 13 px line box. The lettering is HTML at a fixed size over
// a drawing that scales with the window, so whether a number fits turns on the scale: the server
// sets each number in its plank, and where it fits only from some scale on, its led-out place as
// well, which the stylesheet takes below that scale.

/** A plank number's ink at 13 px, Sofia Sans 600 with tabular figures, in px: a digit's advance and the figures' height. */
const INK = { digit: 8, height: 9 } as const;
/**
 * The same at 16 px, the wide drawing's from sprint 125 (.crew/sprint/125/direction.md 1): the
 * phone's drawing keeps 13.
 */
const INK_WIDE = { digit: 10, height: 11 } as const;
/** Iris's air round a number in its plank, px. */
const AIR = 3;
/** The pencil's chip, each side of its figures (app/globals.css, `.plan-pencil.plan-middle`), px. */
const PENCIL_CHIP = 2;
/**
 * The scales (px a viewBox unit of WIDE, the band's --s) from which a number that needs more than
 * a whole lift stands in its plank, one container query each (app/globals.css, "The lettering's
 * tiers"). A plank's own scale is rounded up to the next, so a number is never set in a plank that
 * can't hold it; past the last it is always led out.
 */
const TIERS = [0.94, 1.05, 1.16, 1.8, 2.45] as const;
/** The scale at which a whole lift holds a number: under it nothing fits, and the numbers stay in. */
const WHOLE =
  (INK_WIDE.height + 2 * AIR) / ((seamDepth(1) - seamDepth(0)) * WIDE.s);
/**
 * The wide drawing's least scale, px a viewBox unit, where a led-out number's place is set to clear
 * what it must (every distance grows with the scale, and the number doesn't): its whole lift (no
 * pinned window is under it). The phone's is PHONE_LEAST ("The phone's lettering").
 */
const LEAST = { wide: WHOLE } as const;
/**
 * A led-out number under the hull (Iris's review of the build, .crew/sprint/101/): its leader runs
 * at least 8 px past the outline, and the number hangs 1 px under it, 13 px tall. Between the hull
 * and the base line where its ink (9 px, 1.5 px under its box's top) keeps 3 px over that line,
 * 22.5 px in all, a number's box being its ink (Atlas's ruling); where the hull leaves no such
 * room, under the station figures' row instead, 4 px clear of their 13 px line, so it never sits
 * on the rule or among the figures, where it would read as a station.
 */
const LEAD = {
  run: 8,
  hang: 1,
  box: 13,
  ink: 1.5 + INK.height + AIR,
  clear: 4,
} as const;
/** The wide drawing's, for its 16 px numbers. */
const LEAD_WIDE = { ...LEAD, box: 16, ink: 1.5 + INK_WIDE.height + AIR };
/** A number led out left of its plank ends this far aft of the plank's stern end, viewBox units. */
const LEAD_LEFT = 4;
/**
 * The keel's lettering stood here until sprint 133, 0.1 units over the keel's lowest point (the 3D's
 * share, lib/model/calls.ts). Since then its box stands at midships, 0.5 of the length, and in wide
 * its words run forward from it about 145 units at 1440 (components/ship-key.tsx; app/globals.css,
 * "The ship's key"), mostly inside the stretch the led-out numbers keep off (KEEP_OFF), which stays
 * as it was so no number moves; Probe's VB5 holds the words clear of them.
 */
const KEEL_X = KEEL_AT * LENGTH;
/**
 * Where the wide drawing's led-out numbers and their leaders keep off, in hull x: the keel's
 * lettering, and stations 0, 5 and 10's figures where the hull comes down near them.
 */
const KEEP_OFF = [[KEEL_X - 8, KEEL_X + 140]] as const;
const FIGURES = [0, LENGTH / 2, LENGTH].map((x) => [x - 24, x + 24] as const);
/** The station figures' line, a viewBox unit under the base line's (drawProfile). */
const FIGURE_DROP = 12;
/** Each lift's butts, in hull units: where one of its planks ends and the next begins. */
const BUTT_LINES = PLANKS.flatMap((a) =>
  PLANKS.some(
    (b) =>
      b !== a &&
      b.id.split(".")[0] === a.id.split(".")[0] &&
      Math.abs(b.x0 - a.x1) < 0.01,
  )
    ? [{ x: a.x1, top: a.yTop, bottom: a.yBot }]
    : [],
);

// --- The phone's lettering (Lb2, .crew/sprint/126/direction.md 3) -------------------------------
//
// Below 768 the hull is drawn 1.5x and the band crops it (app/globals.css, "The sheet on a phone
// window"). Only the newest merged plank's number and the pencil's show, each in Ha's box: on its
// own plank, or led out to a pocket under the hull, by one list (PHONE_POCKETS) that holds in the
// 2D and on the settled 3D at every phone width, so the loft never moves a number. The 3D follows
// this markup: a `.plan-dot` span is a pocket, any other sits on its plank (lib/model/ghost.ts).
// Everything is read at the narrowest phone, 320 wide, where the box takes most of the hull.

/** px a NARROW unit at the narrowest phone, whose drawing is 1.875 (320 - 48) px wide. */
const PHONE_LEAST = (1.875 * (320 - 48)) / 390;
/** px a hull unit there. */
const PHONE_HULL = PHONE_LEAST * NARROW.s;

/** A led-out number's pocket: its box's centre as a share of the length, and whether it stands on the band's foot. */
type Pocket = { share: number; foot?: true };

/**
 * The seats that lead their number out (Iris's list, amended after the 2D's and the 3D's reads),
 * and their pocket: under the counter at 0.12 for the aft seats, whose frame is the stern's; for
 * 6.0, whose leader would graze the keel to the counter's pocket, and 5.1, whose leader to it would
 * cross 5.0's butt (Probe's E1), under the run at 0.20, the one place the settled 3D's underside
 * leaves the box room at every phone width (Pixel); and under the forefoot at 0.95 for 6.1, a bow
 * frame's. Those three stand on the band's foot, so their leaders fall to them. Pinned at the seat,
 * never slid along its plank.
 */
const PHONE_POCKETS: ReadonlyMap<string, Pocket> = new Map<string, Pocket>([
  ...["0.0", "1.0", "2.0", "3.0", "4.0", "5.0"].map(
    (seat): [string, Pocket] => [seat, { share: 0.12 }],
  ),
  ["5.1", { share: 0.2, foot: true }],
  ["6.0", { share: 0.2, foot: true }],
  ["6.1", { share: 0.95, foot: true }],
]);

/**
 * A phone number's box, px either side of its centre: its figures at 13 px, a 2 px chip either
 * side and the 1 px outline 2 px out (app/globals.css, "The phone's numbers"), 34 x 19 for three
 * figures. A number on its plank centres its figures' ink on its anchor, which puts the box's
 * centre 1 px under it.
 */
const phoneBox = (digits: number) =>
  [(digits * INK.digit) / 2 + 5, 9.5] as const;
const BOX_INK = 1;

/**
 * The phone's clearances, px at 320 (Iris): a box inside the outline; a pocket's box off the outline
 * and the band's foot; a leader's dot's face, its least depth, and its distance from the plank's
 * ends; a leader off every butt and number; and the stretch within `graze` px of the outline or a
 * seam a leader may run but where it crosses it, at PHONE_CROSSING degrees or more.
 */
const PHONE_CLEAR = {
  outline: 2,
  pocket: 4,
  face: 5,
  end: 4,
  butt: 2,
  graze: 3,
  run: 6,
} as const;
const PHONE_CROSSING = 15;
/** The step a leader is read at, px. */
const LEADER_STEP = 0.25;

/**
 * The band's foot in NARROW's units: the band keeps the height it had at 1.25x and centres the
 * hull's outline box in it (app/globals.css), so at every phone width its foot stands 9 px under
 * y 102.547, the hull's lowest point (99) less 3.547, a share of the drawing's width. A pocket's
 * box is centred between the outline over it and that foot: its centre stands half of those 9 px,
 * 4.5 px, under the midpoint of the two in NARROW's units, which the stylesheet adds.
 */
const BAND_FOOT = 102.547;
const BAND_FOOT_PX = 9;

/**
 * The settled 3D's forefoot hangs about 5 NARROW units under the 2D's at 0.95 (Pixel's loft, yaw
 * -32: 6.6 to 8.0 px from 320 to 430), and its counter at 0.12 just over it, so a pocket centres
 * on the lower of the two outlines.
 */
const FOREFOOT_3D = 5;

/** A dot where a led-out number's leader starts: 2.5 px across at 320, scaling with the drawing. */
const DOT_R = 1.25 / PHONE_LEAST;

/** A box, px at 320, in NARROW's units times PHONE_LEAST. */
type Box = { left: number; top: number; right: number; bottom: number };

/** A phone number's place, in NARROW's units. */
type PhonePlace = {
  /** The anchor. */
  at: Point;
  /** The pocket's: the dot its leader starts from, and the leader. */
  dot?: Point;
  lead?: string;
  /** The y a box on its plank must stay under (the sheer) or over (the keel), where it moves. */
  low?: number;
  high?: number;
  /** Its box at 320, px. */
  box: Box;
  pocket?: number;
  /** A pocket on the band's foot. */
  foot?: true;
};

/** Whether a point (hull units) lies on the hull's side, between the sheer and the outline. */
const onHull = (x: number, y: number) =>
  x >= 0 && x <= LENGTH && y >= sheer(x) && y <= profile(x);

/** The pockets' places, by seat, figures and the other number's box: the geometry never changes. */
const pockets = new Map<string, PhonePlace>();

const boxAt = (cx: number, cy: number, digits: number): Box => {
  const [w, h] = phoneBox(digits);
  return { left: cx - w, top: cy - h, right: cx + w, bottom: cy + h };
};

/** The hull's highest sheer and lowest underside over [a, b], hull units. */
function outlineOver(a: number, b: number) {
  let top = Number.NEGATIVE_INFINITY;
  let bottom = Number.POSITIVE_INFINITY;
  let deepest = Number.NEGATIVE_INFINITY;
  for (let x = Math.max(0, a); x <= Math.min(LENGTH, b) + 1e-9; x += 0.25) {
    top = Math.max(top, sheer(x));
    bottom = Math.min(bottom, profile(x));
    deepest = Math.max(deepest, profile(x));
  }
  return { top, bottom, deepest };
}

/**
 * A number on its plank: its box centred on the seat's anchor, then moved up or down only as far as
 * keeps its outer edge 2 px inside the outline. The move is the stylesheet's, by the width (the
 * span's `top` is the anchor's or the edge's, whichever is lower or higher), so it is the least at
 * every width; this reads it at 320, where it is largest.
 */
function phoneOnPlank(
  plank: Plank,
  digits: number,
  pencil: boolean,
): PhonePlace {
  const x = numberX(plank.id, pencil);
  const y = numberY(plank.id, pencil) ?? (plank.yTop + plank.yBot) / 2;
  const [w, h] = phoneBox(digits);
  const reach = w / PHONE_HULL;
  const { top, bottom } = outlineOver(x - reach, x + reach);
  const keep = (h + PHONE_CLEAR.outline) / PHONE_HULL;
  const ink = BOX_INK / PHONE_HULL;
  const centre = Math.min(
    Math.max(y + ink, top + keep),
    Math.max(top + keep, bottom - keep),
  );
  const P = (u: number, v: number): Point => [
    NARROW.ox + u * NARROW.s,
    NARROW.oy + v * NARROW.s,
  ];
  const at = P(x, y);
  const [cx, cy] = P(x, centre).map((v) => v * PHONE_LEAST) as [number, number];
  return {
    at,
    ...(y + ink < top + keep ? { low: P(0, top)[1] } : {}),
    ...(y + ink > bottom - keep ? { high: P(0, bottom)[1] } : {}),
    box: boxAt(cx, cy, digits),
  };
}

/**
 * A pocket number: its box at its pocket's share of the length, centred between the lower of the
 * 2D's and the 3D's outlines over it and the band's foot, or for a `foot` pocket with its outer
 * edge 4 px over that foot; its leader one straight line from a dot on its plank to the box. The
 * dot is one hull point, which the 3D projects: on the plank's mid-depth line, where the plank is
 * at least 5 px deep and 4 px from its ends, nearest the box, of those whose leader keeps 2 px off
 * every butt and off `others`, crosses the outline at 15 degrees or more, and runs within 3 px of
 * the outline or a seam for 6 px at most, but where it crosses that line as steeply (Iris; px at
 * 320). The leader is drawn to a point inside the box, which covers its end, so it meets the box's
 * edge at every width.
 */
function phonePocket(
  plank: Plank,
  digits: number,
  pocket: Pocket,
  others: readonly Box[],
): PhonePlace {
  const key = `${plank.id}|${digits}|${others.map((o) => Object.values(o).join()).join("|")}`;
  const known = pockets.get(key);
  if (known) return known;
  const k = PHONE_LEAST;
  const px = pocket.share * LENGTH;
  const [w, h] = phoneBox(digits);
  const reach = w / PHONE_HULL;
  const lower =
    outlineOver(px - reach, px + reach).deepest +
    (pocket.share > 0.5 ? FOREFOOT_3D / NARROW.s : 0);
  const P = (u: number, v: number): Point => [
    NARROW.ox + u * NARROW.s,
    NARROW.oy + v * NARROW.s,
  ];
  // The anchor is NARROW's midpoint of the outline and the band's foot, the box's centre half the
  // foot's 9 px under it; or the foot's own point, the box's centre its outer edge and 4 px over
  // the foot (the stylesheet's translate, `.plan-dot` and `.plan-dot.plan-deep`).
  const drop = pocket.foot
    ? BAND_FOOT_PX - PHONE_CLEAR.pocket - h
    : BAND_FOOT_PX / 2;
  const at: Point = [
    P(px, 0)[0],
    pocket.foot ? BAND_FOOT : (P(0, lower)[1] + BAND_FOOT) / 2,
  ];
  const box = boxAt(at[0] * k, at[1] * k + drop, digits);
  const toHull = (x: number, y: number): Point => [
    (x / k - NARROW.ox) / NARROW.s,
    (y / k - NARROW.oy) / NARROW.s,
  ];
  // The leader's visible stretch, px at 320: from the dot toward the anchor until it meets the box.
  const stretch = (x: number, y: number): Point[] => {
    const [ax, ay] = [at[0] * k, at[1] * k];
    const n = Math.ceil(Math.hypot(ax - x, ay - y) / LEADER_STEP);
    const points: Point[] = [];
    for (let i = 0; i <= n; i++) {
      const [vx, vy] = [x + ((ax - x) * i) / n, y + ((ay - y) * i) / n];
      if (
        vx >= box.left &&
        vx <= box.right &&
        vy >= box.top &&
        vy <= box.bottom
      )
        break;
      points.push([vx, vy]);
    }
    return points;
  };
  const offButts = (hull: readonly Point[]) =>
    hull.every(
      ([ux, uy]) =>
        !onHull(ux, uy) ||
        !BUTT_LINES.some(
          (butt) =>
            uy >= butt.top &&
            uy <= butt.bottom &&
            Math.abs(ux - butt.x) * PHONE_HULL < PHONE_CLEAR.butt + 0.1,
        ),
    );
  const offOthers = (points: readonly Point[]) =>
    points.every(
      ([vx, vy]) =>
        !others.some(
          (o) =>
            vx > o.left - PHONE_CLEAR.butt &&
            vx < o.right + PHONE_CLEAR.butt &&
            vy > o.top - PHONE_CLEAR.butt &&
            vy < o.bottom + PHONE_CLEAR.butt,
        ),
    );
  const clear = (x: number, y: number) => {
    const points = stretch(x, y);
    const last = points.at(-1);
    if (!last) return false;
    const hull = points.map(([vx, vy]) => toHull(vx, vy));
    const heading: Point = [last[0] - x, last[1] - y];
    return (
      offButts(hull) &&
      offOthers(points) &&
      PHONE_LINES.every((line) => meets(line, hull, heading))
    );
  };
  const gap = (x: number, y: number) =>
    Math.hypot(
      Math.max(box.left - x, 0, x - box.right),
      Math.max(box.top - y, 0, y - box.bottom),
    );
  const spots: Point[] = [];
  const end = PHONE_CLEAR.end / PHONE_HULL;
  for (let x = plank.x0 + end; x <= plank.x1 - end; x += 0.25) {
    const band = bandAt(plank, x);
    if (!band || (band[1] - band[0]) * PHONE_HULL < PHONE_CLEAR.face) continue;
    const [dx, dy] = P(x, (band[0] + band[1]) / 2);
    spots.push([dx * k, dy * k]);
  }
  spots.sort((a, b) => gap(...a) - gap(...b));
  const spot = spots.find((s) => clear(...s)) ?? spots[0];
  const tenth = (v: number) => Math.round(v * 10) / 10;
  const dot: Point | undefined = spot
    ? [tenth(spot[0] / k), tenth(spot[1] / k)]
    : undefined;
  const place: PhonePlace = {
    at,
    box,
    pocket: pocket.share,
    ...(pocket.foot ? { foot: true } : {}),
    ...(dot ? { dot, lead: `M${pt(dot)}L${pt(at)}` } : {}),
  };
  pockets.set(key, place);
  return place;
}

/** A line a leader meets: its signed distance (hull units), its slope, and where it is drawn. */
type HullLine = {
  signed: (x: number, y: number) => number;
  slope: (x: number) => number;
  spans: (x: number) => boolean;
};

/** The hull's underside and sheer, and each seam between its lifts, as the phone's leaders meet them. */
const PHONE_LINES: readonly HullLine[] = [
  {
    signed: (x, y) => y - profile(x),
    slope: (x) => (profile(x + 0.5) - profile(x - 0.5)) / 1,
    spans: (x) => x >= 0 && x <= LENGTH,
  },
  {
    signed: (x, y) => y - sheer(x),
    slope: (x) => (sheer(x + 0.5) - sheer(x - 0.5)) / 1,
    spans: (x) => x >= 0 && x <= LENGTH,
  },
  ...SEAMS.map((depth): HullLine => {
    const [a, b] = ends(depth);
    return {
      signed: (_x, y) => y - depth,
      slope: () => 0,
      spans: (x) => x >= a && x <= b,
    };
  }),
];

/**
 * Whether a leader's hull points, read along it with its heading (px), meet `line` as Iris's rule
 * has it: every crossing at 15 degrees or more to the line's tangent, and no stretch of more than
 * 6 px within 3 px of it but one that holds such a crossing. Distances along a near-horizontal or
 * gently sloped line are read vertically, scaled by its slope.
 */
function meets(line: HullLine, hull: readonly Point[], heading: Point) {
  const step = LEADER_STEP;
  let run = 0;
  let crossed = false;
  let side = 0;
  for (const [ux, uy] of hull) {
    if (!line.spans(ux)) {
      if (run > PHONE_CLEAR.run && !crossed) return false;
      run = 0;
      crossed = false;
      continue;
    }
    const signed = line.signed(ux, uy);
    const now = Math.sign(signed);
    if (side !== 0 && now !== 0 && now !== side) {
      const slope = line.slope(ux);
      const [hx, hy] = heading;
      const sine =
        Math.abs(hx * slope - hy) / (Math.hypot(hx, hy) * Math.hypot(1, slope));
      if ((Math.asin(Math.min(1, sine)) * 180) / Math.PI < PHONE_CROSSING) {
        return false;
      }
      crossed = true;
    }
    if (now !== 0) side = now;
    const distance =
      (Math.abs(signed) / Math.hypot(1, line.slope(ux))) * PHONE_HULL;
    if (distance < PHONE_CLEAR.graze) run += step;
    else {
      if (run > PHONE_CLEAR.run && !crossed) return false;
      run = 0;
      crossed = false;
    }
  }
  return run <= PHONE_CLEAR.run || crossed;
}

/**
 * A lettering span's `top`: its anchor's, or for a phone number whose box moves to stay inside the
 * outline, the anchor's or the edge's, whichever keeps the box's outer edge 2 px inside it at the
 * window's width. Its centre stands 1 px under the anchor (BOX_INK), its outer edge 9.5 px from it.
 */
export function letterTop({ top, low, high }: Lettering) {
  const [, h] = phoneBox(0);
  const anchor = `${top}%`;
  const under =
    low === undefined
      ? anchor
      : `max(${anchor}, calc(${low}% + ${h + PHONE_CLEAR.outline - BOX_INK}px))`;
  return high === undefined
    ? under
    : `min(${under}, calc(${high}% - ${h + PHONE_CLEAR.outline + BOX_INK}px))`;
}

/** Whether two numbers' figures come within 8 px at any phone width (Ha's rule), px at 320. */
function phoneCrowded(a: Box, b: Box) {
  // A box at 320 shrinks to its figures', 9 px tall and 8 px a figure, inside its chip and outline.
  const ink = (box: Box): Box => ({
    left: box.left + 5,
    right: box.right - 5,
    top: box.top + 5,
    bottom: box.bottom - 5,
  });
  const [p, q] = [ink(a), ink(b)];
  // Their centres' distance grows with the width, their size doesn't: 320 is the closest.
  const apart = Math.max(
    p.left - q.right,
    q.left - p.right,
    p.top - q.bottom,
    q.top - p.bottom,
  );
  return apart < 8;
}

/**
 * The phone's places for the pencil's number and the newest merged plank's, the pencil's first: the
 * newest's hides where it would crowd the pencil's, or share its pocket.
 */
function phonePlaces(
  seats: ReadonlyMap<string, number>,
  newest: string | undefined,
  pencil: string | undefined,
) {
  const places = new Map<string, PhonePlace>();
  const place = (seat: string, inPencil: boolean, others: Box[]) => {
    const plank = PLANKS.find((p) => p.id === seat);
    const sprint = seats.get(seat);
    if (!plank || sprint === undefined) return null;
    const digits = String(sprint).length;
    const pocket = PHONE_POCKETS.get(seat);
    return pocket === undefined
      ? phoneOnPlank(plank, digits, inPencil)
      : phonePocket(plank, digits, pocket, others);
  };
  const first = pencil === undefined ? null : place(pencil, true, []);
  if (pencil !== undefined && first) places.set(pencil, first);
  if (newest !== undefined && newest !== pencil) {
    const next = place(newest, false, first ? [first.box] : []);
    const crowded =
      first &&
      next &&
      ((first.pocket !== undefined && first.pocket === next.pocket) ||
        phoneCrowded(first.box, next.box));
    if (next && !crowded) places.set(newest, next);
  }
  return places;
}

/**
 * A phone plank's number at its place, its pocket's leader and dot with it; quiet (the record's,
 * never shown) where it has none: every plank but the pencil's and the newest's, and the newest's
 * where it gives way.
 */
function letterPhone(
  plank: Plank,
  sprint: number,
  place: PhonePlace | undefined,
  letter: Letter,
  leads: Lead[],
) {
  const seat = { plank: plank.id };
  const text = String(sprint);
  if (!place) {
    letter(text, [0, 0], "middle", "plank", { ...seat, quiet: true });
    return;
  }
  if (place.dot && place.lead) {
    leads.push({
      seat: plank.id,
      d: place.lead,
      tier: null,
      dot: { at: place.dot, r: DOT_R },
    });
  }
  letter(text, place.at, "middle", "plank", {
    ...seat,
    ...(place.dot ? { dot: true } : {}),
    ...(place.foot ? { deep: true } : {}),
    ...(place.low === undefined ? {} : { low: place.low }),
    ...(place.high === undefined ? {} : { high: place.high }),
  });
}

/** A number's place in its plank, in hull units, and the least px a hull unit at which it fits. */
type Spot = { x: number; y: number; k: number };

/** Each plank's best spot by its number's count of figures: the geometry never changes. */
const spots = new Map<string, Spot | null>();

/**
 * Where a number of `figures` fits `plank` from the smallest scale: for each x along it, the least
 * px a hull unit at which the box, centred there between the plank's edges across its width,
 * clears both by `air` px. The least wins, and of equals the nearest the body's middle
 * (`numberX`), where a whole-lift plank's number has always stood. Null where it never fits.
 */
function bestSpot(
  plank: Plank,
  figures: number,
  air: number,
  chip = 0,
): Spot | null {
  const key = `${plank.id}|${figures}|${air}|${chip}`;
  const known = spots.get(key);
  if (known !== undefined) return known;
  const half = (figures * INK_WIDE.digit) / 2 + chip + air;
  const rise = INK_WIDE.height / 2 + air;
  /** The box's y at x and k, the middle of the plank's edges across it, where it fits. */
  const at = (x: number, k: number) => {
    const [a, b] = [x - half / k, x + half / k];
    if (a < plank.x0 || b > plank.x1) return null;
    let [top, bottom] = [Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY];
    for (let i = 0; i <= 24; i++) {
      const band = bandAt(plank, a + ((b - a) * i) / 24);
      if (!band) return null;
      top = Math.max(top, band[0]);
      bottom = Math.min(bottom, band[1]);
    }
    return bottom - top >= (2 * rise) / k ? (top + bottom) / 2 : null;
  };
  const middle = numberX(plank.id, false);
  const found: Spot[] = [];
  const step = Math.min(0.25, (plank.x1 - plank.x0) / 80);
  for (let x = plank.x0 + step; x < plank.x1; x += step) {
    let [lo, hi] = [0.2, 20];
    if (at(x, hi) === null) continue;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (at(x, mid) === null) lo = mid;
      else hi = mid;
    }
    const y = at(x, hi);
    if (y !== null) found.push({ x, y, k: hi });
  }
  // Where the number fits from a whole lift's scale, which is all a tier ever needs, it stands as
  // near the middle as that allows; a plank that needs more takes its least.
  const least = Math.max(
    Math.min(...found.map((spot) => spot.k)),
    WHOLE * WIDE.s,
  );
  const best =
    found
      .filter((spot) => spot.k <= least + 1e-4)
      .reduce<Spot | null>(
        (a, b) =>
          a && Math.abs(a.x - middle) <= Math.abs(b.x - middle) ? a : b,
        null,
      ) ?? null;
  spots.set(key, best);
  return best;
}

/**
 * A marked plank's spot with its y on the middle of its plank's edges straight across its x, where
 * the number still fits there from a whole lift's scale: the line is centred on that x, and where an
 * edge slopes (the deck lift's sheer, a cut plank) the middle across the number's box stands a
 * pixel or two off it (Iris's centring, direction.md 1).
 */
function centred(plank: Plank, spot: Spot, figures: number, chip: number) {
  const band = bandAt(plank, spot.x);
  if (!band) return spot;
  const y = (band[0] + band[1]) / 2;
  // Read at the least scale a number is set at, a whole lift's, where it isn't its own least.
  const k = Math.max(spot.k, WHOLE * WIDE.s);
  const half = ((figures * INK_WIDE.digit) / 2 + chip + AIR) / k;
  const rise = (INK_WIDE.height / 2 + AIR) / k;
  for (let i = 0; i <= 24; i++) {
    const at = bandAt(plank, spot.x - half + (2 * half * i) / 24);
    if (!at || y - rise < at[0] || y + rise > at[1]) return spot;
  }
  return { ...spot, y };
}

/** A tally slot in hull units: its x, and the y its tick hangs from (its plank's lower edge). */
type Slot = readonly [number, number];

/**
 * A wide sheet number's painted box at 16 px, in px: a tabular figure's advance (Sofia Sans 600),
 * its line box's half, and the 1 px a middle-aligned box stands under its anchor (sprint 101; at
 * 16 px the figures fill rows 1 to 12 of its 16, so the 1 px holds).
 */
const BOX = { digit: 10, half: 8, under: 1 } as const;

/**
 * The least scale, px a hull unit, from which a number of `figures` set at `spot` keeps 1 px off
 * every tick the tally can hang from `slots` (MARKS.length down, MARKS.width wide); 0 where it does
 * at every window's (WHOLE's). The ticks and the box keep their sizes in px as the drawing scales,
 * so past one scale none meet (Iris's third must, .crew/sprint/113/decisions.md 10).
 */
function clearOfSlots(spot: Spot, figures: number, slots: readonly Slot[]) {
  const meets = (k: number) =>
    slots.some(
      ([x, y]) =>
        Math.abs(x - spot.x) * k <
          (figures * BOX.digit + MARKS.width) / 2 + 1 &&
        (y - spot.y) * k < BOX.half + BOX.under + 1 &&
        (spot.y - y - MARKS.length) * k < BOX.half - BOX.under + 1,
    );
  if (!meets(WHOLE * WIDE.s)) return 0;
  let [lo, hi] = [WHOLE * WIDE.s, 20];
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (meets(mid)) lo = mid;
    else hi = mid;
  }
  return hi;
}

// --- The makers (.crew/sprint/125/direction.md, sections 1 and 2, and its amendment) ---
//
// From 768 a plank that holds its number and has a Drawn list carries the names beside it, "117
// Forge": the number, 5 px, then the names at 13 px 400, one line centred on the number's own spot
// (the span's translate centres whatever it holds), its figures where a number's stand. In the 2D
// the line stands only from the scale at which it keeps Ha's air inside its plank, one container
// query a tier (app/globals.css, "The makers"), and two tiers a plank: inside its seams, for the
// first frame, no WebGL and no script; and inside Off's rim, while the sheet is rimmed. Under them,
// and wherever the number is led out, the number stands alone as before. The 3D decides its own
// (lib/model/ghost.ts).

/** The names' advance at 13 px, Sofia Sans 400, in px: the suite's whole-pixel advances. */
const NAMES: Readonly<Record<string, number>> = {
  Forge: 32,
  Pixel: 25,
  Iris: 18,
  Quill: 24,
};
/** ", " between two names, and a name the table doesn't hold, a letter at a time, px. */
const JOIN = 6;
const LETTER = 8;
/** The gap from the number's box to the names' (the stylesheet's margin), px. */
const MARK_GAP = 5;
/**
 * The line's ink rows about its number's anchor, px, as painted in the suite's Chromium: its bulk,
 * the figures and every name at or above the baseline; under the baseline the last row of the
 * figures and names, or a descender's three (a g, a Q's tail or a comma, `HUNG`).
 */
const LINE_INK = { top: -6, base: 5, under: 6, hung: 8 } as const;
/** A mark with a descender. */
const HUNG = /[gQ,]/;
/**
 * How far each edge line's pixels reach in from a plank's edge at scale s, px: its seam, the
 * plank's 0.9 px stroke with its anti-aliasing; and Off's rim on a laid plank (Rim, components/
 * lines-plan.tsx), 3.75 units in from the painted plank's edge, which the seam's half stroke puts
 * 0.45 px outside the plank's.
 */
const EDGES = {
  seam: () => SEAM_REACH,
  rim: (s: number) => RIM_REACH * s - 0.45,
};
const SEAM_REACH = 1.2;
const RIM_REACH = 3.75;
/**
 * Ha's air round the line's ink (direction.md, rule 1 and its amendment), px: three rows of face
 * round its bulk and one under its baseline, read by pixels, each with a quarter pixel for where
 * the rows fall. Read on every pinned window from 768, rimmed and not, no line the tiers show here
 * has less (e2e/makers.ts reads it).
 */
const AIR_BULK = 3.25;
const AIR_UNDER = 1.25;
/** The outline's half weight and its anti-aliasing, and half a pixel for the drawn spline, px. */
const OUTLINE = 0.8 + 0.5 + 0.5;
/**
 * The marks' tiers, px a viewBox unit, one container query each (app/globals.css, "The makers"),
 * inside the seams and inside the rim: the least scales the 22 seats give the six marks the records
 * can write ("Forge" to "Iris, Quill") at two and three figures with no pencil, to a hundredth, a
 * few merged where no pinned window falls between, and a coarser run past them for a pencil's
 * neighbours. A line's least scale is rounded up to the next, and never under its number's own
 * tier; past the last the 2D never shows it.
 */
const SEAM_TIERS = [
  0.88, 0.9, 0.91, 1.02, 1.04, 1.06, 1.07, 1.08, 1.1, 1.12, 1.14, 1.16, 1.2,
  1.25, 1.3, 1.4, 1.49, 1.6, 1.7, 1.8, 1.9, 2, 2.13, 2.2, 2.4, 2.5,
] as const;
const RIM_TIERS = [
  0.99, 1.02, 1.05, 1.09, 1.2, 1.32, 1.35, 1.38, 1.4, 1.47, 1.49, 1.5, 1.58,
  1.6, 1.65, 1.68, 1.76, 1.9, 2.04, 2.08, 2.13, 2.3, 2.36, 2.5,
] as const;

/** A mark's width at 13 px, px. */
const markWidth = (mark: string) =>
  mark
    .split(", ")
    .reduce(
      (w, name, i) =>
        w + (i ? JOIN : 0) + (NAMES[name] ?? name.length * LETTER),
      0,
    );

/**
 * Whether `mark`'s line, centred on the number's spot, fits `plank` at scale s (px a viewBox unit)
 * inside `edge`'s lines: its bulk AIR_BULK px clear of them, of the outline where it cuts the
 * plank, of the tally's ticks and of the copper dot (`dot`, hull units), and its rows under the
 * baseline AIR_UNDER px.
 */
function lineFits(
  plank: Plank,
  spot: Spot,
  digits: number,
  mark: string,
  s: number,
  edge: keyof typeof EDGES,
  slots: readonly Slot[],
  dot: Point | null,
) {
  const k = s * WIDE.s;
  const u = (px: number) => px / k;
  const n = digits * INK_WIDE.digit;
  const w = n + MARK_GAP + markWidth(mark);
  const hung = HUNG.test(mark);
  const reach = u(EDGES[edge](s));
  const grown = (l: number, r: number, t: number, b: number, air: number) => ({
    l: spot.x + u(l - air),
    r: spot.x + u(r + air),
    t: spot.y + u(t - air),
    b: spot.y + u(b + air),
  });
  const bulk = grown(-w / 2, w / 2, LINE_INK.top, LINE_INK.base, AIR_BULK);
  const under = grown(
    hung ? n + MARK_GAP - w / 2 : -w / 2,
    w / 2,
    LINE_INK.base,
    hung ? LINE_INK.hung : LINE_INK.under,
    AIR_UNDER,
  );
  // The outline is kept off in every direction, its steep stem and transom too: the box's band
  // is read that far past each side of it. Each plank is clipped to the hull before it is rimmed,
  // so on the rimmed sheet the rim runs 3.75 units inside the outline too, where no seam's stroke
  // stands outside it.
  const off = u(
    edge === "rim" ? Math.max(OUTLINE, RIM_REACH * s + 0.3) : OUTLINE,
  );
  for (const box of [bulk, under]) {
    if (box.l < plank.x0 + reach || box.r > plank.x1 - reach) return false;
    for (let i = 0; i <= 32; i++) {
      const x = box.l - off + ((box.r - box.l + 2 * off) * i) / 32;
      const inside = x >= box.l && x <= box.r;
      if (
        box.t < sheer(x) + off ||
        box.b > profile(x) - off ||
        (inside && (box.t < plank.yTop + reach || box.b > plank.yBot - reach))
      )
        return false;
    }
  }
  // The ticks hang MARKS.length from their slots; the line's ink keeps the air off them.
  const tick = u(MARKS.width / 2);
  return !(
    slots.some(
      ([x, y]) =>
        x > bulk.l - tick &&
        x < bulk.r + tick &&
        y < bulk.b &&
        y + MARKS.length > bulk.t,
    ) ||
    (dot !== null &&
      Math.hypot(
        Math.max(bulk.l - dot[0], 0, dot[0] - bulk.r),
        Math.max(bulk.t - dot[1], 0, dot[1] - bulk.b),
      ) < u(PENCIL.tip.dot / 2 + 0.5))
  );
}

/**
 * A mark's tiers (px a viewBox unit): the least scales from which its line fits inside its plank's
 * seams and inside its rim, each rounded up to its list's next and never under its number's own
 * (`from`); null where the 2D never shows it there.
 */
function markTiers(
  plank: Plank,
  spot: Spot,
  digits: number,
  mark: string,
  from: number,
  slots: readonly Slot[],
  dot: Point | null,
) {
  const least = (edge: keyof typeof EDGES, tiers: readonly number[]) => {
    const fits = (s: number) =>
      lineFits(plank, spot, digits, mark, s, edge, slots, dot);
    const last = tiers.at(-1) ?? 0;
    if (!fits(last)) return null;
    let [lo, hi] = [WHOLE, last];
    if (!fits(lo)) {
      for (let i = 0; i < 24; i++) {
        const mid = (lo + hi) / 2;
        if (fits(mid)) hi = mid;
        else lo = mid;
      }
    } else hi = lo;
    const at = Math.max(hi, from);
    return tiers.find((tier) => tier >= at - 1e-6) ?? null;
  };
  return { tier: least("seam", SEAM_TIERS), rim: least("rim", RIM_TIERS) };
}

/** Where a plank's number is led out, in hull units: its anchor, its leader's end in the plank. */
type Led = { align: "below" | "end"; at: Point; into: Point };

/**
 * A wide plank's led-out place. Below the hull, for a plank that meets the underside: at the x
 * nearest its body's middle where its lower edge is the outline, keeping off the keel's lettering,
 * the figures and the stretches other led-out numbers took (`taken`, hull x, each grown by
 * `half`); or else left of its stern end, at its mid-depth there.
 */
function ledPlace(
  plank: Plank,
  taken: readonly (readonly [number, number])[],
  half: number,
  roomy: (x: number) => boolean,
): Led {
  const middle = numberX(plank.id, false);
  let best: number | null = null;
  let room = false;
  for (let x = plank.x0 + 4; x <= plank.x1 - 4; x += 0.5) {
    const band = bandAt(plank, x);
    if (!band || profile(x) >= plank.yBot - 0.05 || band[1] - band[0] < 3) {
      continue;
    }
    const zones = [
      ...KEEP_OFF,
      ...(profile(x) > 100 ? FIGURES : []),
      ...taken.map(([a, b]) => [a - half, b + half] as const),
    ];
    if (zones.some(([a, b]) => x > a && x < b)) continue;
    // A place with room under the hull for the number wins over one without, then the nearer
    // the body's middle.
    const fits = roomy(x);
    if (
      best === null ||
      (fits && !room) ||
      (fits === room && Math.abs(x - middle) < Math.abs(best - middle))
    ) {
      best = x;
      room = fits;
    }
  }
  if (best !== null) {
    const [top, bottom] = bandAt(plank, best) ?? [plank.yTop, plank.yBot];
    return {
      align: "below",
      at: [best, profile(best)],
      into: [best, (top + bottom) / 2],
    };
  }
  const x = plank.x0 + 1;
  const [top, bottom] = bandAt(plank, x) ?? [plank.yTop, plank.yBot];
  const y = (top + bottom) / 2;
  return { align: "end", at: [plank.x0, y], into: [x, y] };
}

/**
 * A wide sheet plank's number and, where it is led out at some scale, its leader: the number stands
 * in its plank from its tier on. `taken` gathers the shown led-out numbers' stretches of the hull,
 * as wide as each is at a whole lift's scale, the smallest a tier is shown at and where every one
 * may be led out at once, so they stand 6 px apart. The phone's are `letterPhone`'s.
 */
function numberSheet(
  plank: Plank,
  sprint: number,
  draw: {
    s: number;
    P: (x: number, y: number) => Point;
    letter: Letter;
    leads: Lead[];
    taken: [number, number][];
    /** The tally's slots its number must clear, where the wide drawing carries one (Gc). */
    slots?: readonly Slot[];
    /** Its plank's Drawn list, the mark the wide drawing carries beside its number (sprint 125). */
    mark?: string;
    /** The copper dot's centre in hull units, while a plank is in pencil: a mark clears it. */
    dot?: Point | null;
    /** The number is the pencil's, on its chip. */
    chip?: boolean;
  },
) {
  const { s, P, letter, leads, taken, slots = [], mark, dot = null } = draw;
  const text = String(sprint);
  // A mark rides with its number into the 3D, which may set in its plank a number the 2D leads out,
  // so every plank with one carries it; `tier` is where the 2D shows it, null where it never does.
  const marked = (spot: Spot | null, from: number) =>
    mark === undefined
      ? {}
      : {
          mark: {
            text: mark,
            ...(spot
              ? markTiers(plank, spot, text.length, mark, from, slots, dot)
              : { tier: null, rim: null }),
          },
        };
  const seat = { plank: plank.id };
  // The pencil's number stands on a film chip 2 px wider each side (app/globals.css), which its air
  // is read from at 16 px (E1, sprint 125).
  const chip = draw.chip ? PENCIL_CHIP : 0;
  const whole = bestSpot(plank, text.length, AIR, chip);
  // A whole lift holds its number from WHOLE exactly, as the lift's edges are straight. A plank the
  // outline cuts is set by the drawn outline, a spline through the hull's profile, and its number
  // by a box rounded to a hundredth of a percent: it takes its tier with half a pixel to spare.
  const spot =
    whole && whole.k / s <= WHOLE + 1e-4
      ? whole
      : bestSpot(plank, text.length, AIR + 0.5, chip);
  // A number that would meet the tally's slots stands in its plank only from the scale that
  // clears them, led out under it, as the 3D's solver leads it (Iris's third must, Gc).
  const clears = spot ? clearOfSlots(spot, text.length, slots) / s : 0;
  const scale = spot ? Math.max(spot.k / s, clears) : Number.POSITIVE_INFINITY;
  // A whole lift's number fits from WHOLE, to the search's precision. One the tally alone leads
  // out gives way only where the tally shows (`give`).
  const give = spot && spot === whole ? ({ give: true } as const) : {};
  // A marked plank's number stands where its line is centred.
  const centre =
    spot && mark !== undefined ? centred(plank, spot, text.length, chip) : spot;
  if (spot && centre && spot === whole && !clears) {
    letter(text, P(centre.x, centre.y), "middle", "plank", {
      ...seat,
      ...marked(centre, 0),
    });
    return;
  }
  const tier = TIERS.find((t) => t >= scale);
  const half = ((text.length * INK_WIDE.digit) / 2 + AIR) / (WHOLE * WIDE.s);
  // Under the hull: between it and the base line where the room holds the leader's run and the
  // number's ink with its air at the drawing's least scale, else under the figures' line.
  const least = LEAST.wide;
  const lead = LEAD_WIDE;
  const rule = P(0, BASE)[1];
  const roomy = (x: number) =>
    (rule - P(x, profile(x))[1]) * least >= lead.run + lead.hang + lead.ink;
  const led = ledPlace(plank, taken, half, roomy);
  if (led.align === "below") {
    taken.push([led.at[0] - half, led.at[0] + half]);
  }
  const [ax, ay] = P(...led.at);
  const between = roomy(led.at[0]);
  const deep = led.align === "below" && !between;
  const at: Point =
    led.align === "end"
      ? [ax - LEAD_LEFT, ay]
      : between
        ? [ax, ay + lead.run / least]
        : [
            ax,
            rule +
              FIGURE_DROP +
              (lead.box / 2 + lead.clear - lead.hang) / least,
          ];
  const into = P(...led.into);
  leads.push({
    seat: plank.id,
    d:
      led.align === "below"
        ? `M${pt(at)}V${num(into[1])}`
        : `M${pt([at[0] + 1, at[1]])}H${num(into[0] + LEAD_LEFT)}`,
    tier: tier ?? null,
    ...(tier === undefined ? {} : give),
  });
  if (tier !== undefined && spot) {
    const own = centre ?? spot;
    letter(text, P(own.x, own.y), "middle", "plank", {
      ...seat,
      out: { tier, at, ...give },
      ...marked(own, tier),
    });
    return;
  }
  letter(text, at, led.align, "plank", {
    ...seat,
    ...(deep ? { deep } : {}),
    ...marked(null, 0),
  });
}

/**
 * The least f (lib/hull-layouts.ts, `tallyOf`) at which `/`'s wide drawing carries the tally (Iris's
 * call, .crew/sprint/113/): under it the pitch is under 2.6 px at 1024 and 1440 alike, the smudge
 * she cut below 1024. Only 5.0's stern wedge (0.34) is under it; /crew's zoomed detail keeps its.
 */
const SHEET_TALLY = 0.5;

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
  { ship, pencil, focus, sheet }: Pass = {},
): LinesPlan {
  const { box, ox, oy, s, hbY, body } = layout;
  const alone = ship !== undefined;
  const ghost = ship === "ghost";
  const crew = focus !== undefined;
  const P = (x: number, y: number): Point => [ox + x * s, oy + y * s];
  const outside = ([x, y]: Point) =>
    x < box[0] || x > box[0] + box[2] || y < box[1] || y > box[1] + box[3];
  const pct = (v: number) => Math.round(v * 10000) / 100;
  const lettering: Lettering[] = [];
  const letter: Letter = (text, at, align, kind, extra) => {
    if (crew && outside(at)) return;
    const out = extra?.out;
    lettering.push({
      text,
      left: pct((at[0] - box[0]) / box[2]),
      top: pct((at[1] - box[1]) / box[3]),
      align,
      kind,
      ...(extra?.minor ? { minor: true } : {}),
      ...(extra?.body ? { body: true } : {}),
      ...(extra?.plank ? { plank: extra.plank } : {}),
      ...(extra?.profile ? { profile: true } : {}),
      ...(out
        ? {
            out: {
              tier: out.tier,
              dx: pct((out.at[0] - at[0]) / box[2]),
              dy: pct((out.at[1] - at[1]) / box[2]),
              ...(out.give ? { give: out.give } : {}),
            },
          }
        : {}),
      ...(extra?.quiet ? { quiet: true } : {}),
      ...(extra?.deep ? { deep: true } : {}),
      ...(extra?.dot ? { dot: true } : {}),
      ...(extra?.mark ? { mark: extra.mark } : {}),
      ...(extra?.low === undefined
        ? {}
        : { low: pct((extra.low - box[1]) / box[3]) }),
      ...(extra?.high === undefined
        ? {}
        : { high: pct((extra.high - box[1]) / box[3]) }),
    });
  };

  const lines = noLines();
  const leads: Lead[] = [];
  const taken: [number, number][] = [];

  // The profile's construction. Stations 0 to 10 run down through the half-breadth plan too, or,
  // on /crew's detail, which has none, to just past the base line; on the sheet, whose band clips
  // them, to its foot as before.
  if (!alone) {
    drawProfile(
      layout,
      crew ? oy + BASE * s + 4 : hbY + 6,
      lines,
      letter,
      sheet !== undefined,
      sheet?.phone !== true,
    );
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
  // The tally: /crew's, and since Gc the sheet's wide drawing's, the same slots on the plank in
  // pencil, shown from 1024 only (.crew/sprint/113/contract.md; app/globals.css), and only where
  // its pitch holds at the sheet's scale (SHEET_TALLY).
  const tallied = pencil ? tallyOf(pencil) : null;
  const tally =
    crew || (sheet?.phone === false && (tallied?.f ?? 0) >= SHEET_TALLY)
      ? tallied
      : null;
  const drawn = ghost ? PLANKS.filter((plank) => seats.has(plank.id)) : PLANKS;
  // The tally's slots, which every number on the sheet but the pencil's own clears (Gc).
  const tallyPlank = PLANKS.find((plank) => plank.id === pencil);
  const slots: Slot[] =
    sheet && tally && tallyPlank
      ? Array.from({ length: MARKS.max }, (_, k) => {
          const x = markX(tally, k);
          return [x, bandAt(tallyPlank, x)?.[1] ?? tallyPlank.yBot];
        })
      : [];
  // The copper dot's centre, where a plank is in pencil (`tipOf`'s, in hull units): a mark clears it.
  const penBody = tallyPlank ? plankBody(depths(tallyPlank)) : null;
  const dotX = penBody
    ? penBody[0] + (penBody[1] - penBody[0]) * PENCIL.tip.to
    : null;
  const dotAt: Point | null =
    tallyPlank && dotX !== null
      ? [dotX, bandAt(tallyPlank, dotX)?.[1] ?? tallyPlank.yBot]
      : null;
  // The phone's two shown numbers, the pencil's and the newest's, placed together.
  const phone = sheet?.phone ? phonePlaces(seats, sheet.newest, pencil) : null;
  /**
   * The pencil's number as the deploy after its merge letters it, a merged plank's: with no chip,
   * no tally to clear, and centred for a makers' line (sprint 125), which takes no names to place.
   * Lettered on the stretches taken so far, then taken back off the list.
   */
  const mergedOf = (plank: Plank, sprint: number) => {
    const from = lettering.length;
    numberSheet(plank, sprint, {
      s,
      P,
      letter,
      leads: [],
      taken: [...taken],
      mark: "",
    });
    return lettering.splice(from)[0];
  };
  const numberOnSheet = (plank: Plank, sprint: number) => {
    if (!sheet) return;
    if (phone) {
      letterPhone(plank, sprint, phone.get(plank.id), letter, leads);
      return;
    }
    const pencilled = plank.id === pencil;
    const deploy = pencilled ? mergedOf(plank, sprint) : undefined;
    const from = lettering.length;
    const mark = pencilled ? undefined : sheet.marks?.get(sprint);
    numberSheet(plank, sprint, {
      s,
      P,
      letter,
      leads,
      taken,
      ...(pencilled ? { chip: true } : { slots }),
      ...(mark === undefined ? {} : { mark, dot: dotAt }),
    });
    // Where both stand in their plank at one left, the merged number's height is all the ink needs:
    // on 0.0 the pencil's, centred for no line, stood 1 px over the deploy's in Full (I1, sprint
    // 131). A tier's number differs in its tier too, and inks as it did (lib/model/pen-live.ts).
    const own = lettering[from];
    const inPlank = (one: Lettering) => one.align === "middle" && !one.out;
    if (
      own &&
      deploy &&
      inPlank(own) &&
      inPlank(deploy) &&
      own.left === deploy.left &&
      own.top !== deploy.top
    )
      own.merged = deploy.top;
  };
  const planks = drawn.map((plank): PlankShape => {
    // The deck lift's box starts above the hull for the outline to cut. A ship's box hugs the
    // hull, so there it starts at the hull's top, the bow tip (y = 0): the cut plank is the same,
    // and the path stays inside the drawing.
    const [x0, y0] = P(plank.x0, alone ? Math.max(plank.yTop, 0) : plank.yTop);
    const [x1, y1] = P(plank.x1, plank.yBot);
    const sprint = seats.get(plank.id);
    const focused = plank.id === focus;
    if (sprint !== undefined && sheet) {
      numberOnSheet(plank, sprint);
    } else if (sprint !== undefined && (layout.numbers || focused)) {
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
  if (!alone && !crew && !sheet) {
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
    leads,
    tip: pencil ? tipOf(inPencil, P, s) : null,
    marks: inPencil && tally ? marksOf(inPencil, tally, P) : null,
    keel: sheet ? keelOf(layout) : null,
  };
}

/**
 * The keel on the sheet (lib/keel-timber.ts): its run through the profile as the outline's own
 * spline draws it, closer together toward both ends, where the bottom bends; and its clip, the same
 * run, then plumb down past the deepest timber and back along under it. The stroke's upper half
 * lies over the planks and the clip cuts it at the outline's path, which paints over its own
 * lower half, so the timber starts at the hull's lowest ink.
 */
function keelOf(layout: Layout) {
  const { ox, oy, s } = layout;
  const run = curve(
    spaced(KEEL_TIMBER.aft, KEEL_TIMBER.fore, 20).map(
      (x): Point => [ox + x * s, keelTop(layout, x)],
    ),
  );
  const [aft] = keelRun(layout);
  const foot = num(oy + (HEIGHT + 24) * s);
  return { run, clip: `${run}V${foot}H${num(aft)}Z` };
}

/**
 * The profile's construction: the stations, from above the sheer down to `foot`, numbered under
 * the base line; the seams' waterlines; the base line and the designed waterline. On the sheet
 * only stations 0, 5 and 10 are numbered, and the DWL is the only other figure: no Base, and no
 * Profile caption, where the drawing is the profile alone (.crew/sprint/100/first-contract.md, E4).
 * The phone's sheet has no `figures`: its crop leaves the band no row for them, and its lines stay
 * in graphite (.crew/sprint/126/direction.md 3).
 */
function drawProfile(
  { ox, oy, s }: Layout,
  foot: number,
  lines: Lines,
  letter: Letter,
  sheet: boolean,
  figures: boolean,
) {
  const P = (x: number, y: number): Point => [ox + x * s, oy + y * s];
  const X = (x: number) => num(ox + x * s);
  for (let i = 0; i <= 10; i++) {
    const [x] = P((LENGTH * i) / 10, 0);
    lines.construction += `M${num(x)} ${num(oy - 14)}V${num(foot)}`;
    if (!figures || (sheet && i % 5 !== 0)) continue;
    letter(
      String(i),
      [x, oy + BASE * s + FIGURE_DROP],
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
  if (figures) letter("DWL", P(LENGTH + 34, DWL), "start", "figure");
  if (sheet) return;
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
  newest?: string,
  marks?: ReadonlyMap<number, string>,
) {
  return {
    wide: draw(WIDE, seats, {
      pencil,
      sheet: { phone: false, newest, ...(marks ? { marks } : {}) },
    }),
    narrow: draw(NARROW, seats, { pencil, sheet: { phone: true, newest } }),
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
