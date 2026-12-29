// The Log's ghost hull in the page (.crew/sprint/33/contract.md, "The numbers" and "The pick";
// notes-iris.md, sections 2 and 4): what the chunk reads off the 2D ghost the server drew, and its
// numbers riding their planks. The drawing is the record: the seats, their numbers, the record's
// own seat and the leaders all come from it, so the 3D can't disagree with the 2D. No three.js.

import { halfBreadth, LENGTH, profile, sheer } from "@/lib/half-model";
import {
  depths,
  GHOST,
  type Layout,
  LEAD_OUT as LEAD_OUT_2D,
  ledOut,
  NARROW,
  numberX,
  numberY,
  ORDER,
  PENCIL,
  PLANKS,
} from "@/lib/hull-layouts";
import { KEEL_TIMBER } from "@/lib/keel-timber";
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
  /**
   * Where its straight leader stands across at rest, in the canvas's CSS px: on the page pixel its
   * plank's point falls in, which the number then rounds to (`place`, `leaders`).
   */
  across?: number;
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
  /**
   * `/`'s pencil number over its tally (Gc, Iris's call, .crew/sprint/113/): the ten tick slots, as
   * segment pairs in the model's frame, where the tally can show; none elsewhere. Its chip stands
   * straight up off every slot its width spans, whatever the count shown, so no tick moves it.
   */
  slots?: () => Float32Array;
  /** The copper dot's place in the model's frame, live or open: the upright leader's foot. */
  pen?: Vec3 | null;
  /**
   * `/`'s makers (sprint 125): the plank's Drawn list the wide drawing paints after the number
   * (`data-drawn`), measured at each settle (`markOf`); none on the boxed plank, whose face signs it.
   */
  mark?: Mark | null;
  /**
   * On a phone, where the 2D can't hang the number under its plank's underside: the radius of the
   * dot it sets on the plank, in the drawing's units, from which an inclined leader runs to the
   * number's top (`.plan-dot`, `circle.ln-dot`; Iris's ruling on Lens's round, decisions.md).
   */
  disc?: number;
  /** That dot's centre in hull units: a point on its plank's mid-depth line (sprint 126). */
  dotAt?: [number, number];
  /**
   * On a phone, how far its box moves up or down the screen at rest, CSS px, so its outer edge
   * keeps OUTLINE_CLEAR inside the hull's outline (Iris, .crew/sprint/126/direction.md 3).
   */
  lift?: number;
};

/**
 * A number led out below at rest, in the model's frame: its leader's top on its plank and its foot
 * under the hull, and the number's anchor.
 */
type Via = {
  top: Vec3;
  foot: Vec3;
  at: Vec3;
  /** Its top is a dot on the plank's face, its leader inclined (a phone's case b). */
  dotted?: boolean;
  /** Led out over the hull, its leader rising to the number's foot (`over`, sprint 132). */
  over?: boolean;
};

/**
 * A number's place on its plank, drawn or not: what `riders` places, without the span; `pin`, a
 * pinned number's x in hull units, already chosen.
 */
type Spot = Pick<
  Label,
  | "seat"
  | "anchor"
  | "end"
  | "below"
  | "lead"
  | "out"
  | "into"
  | "via"
  | "vias"
  | "slots"
  | "pen"
  | "lift"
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
  // A phone's anchor the stylesheet holds off the outline (`max(A%, calc(…))`, sprint 126) is read
  // as laid out, or, its drawing hidden, at its own share.
  const box = span.parentElement?.getBoundingClientRect();
  const share = (["left", "top"] as const).map((side, k) => {
    const value = span.style[side];
    const laid = k ? box?.height : box?.width;
    return laid && value.includes("(")
      ? Number.parseFloat(getComputedStyle(span)[side]) / laid
      : Number.parseFloat(/-?[\d.]+/.exec(value)?.[0] ?? "") / 100;
  }) as [number, number];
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
  const pen = plank && dotOf(plank, layout);
  const label = {
    ...riderLabel(span, pencil.seat, layout),
    dot: pencil.live ? pen : null,
    pen,
    pinned: true,
  };
  const body = plank && plankBody(plank);
  // Led out by the 2D, aft (`.plan-end`) or below (`.plan-below`, sprint 101's rule), or below a
  // window's scale (a switching span, `--dx`: 5.0's below 2.675 px a unit, every pinned laptop
  // window; .crew/sprint/101/interface.md): it rides in, clear of the dot. Held at its 2D anchor,
  // 86 on 5.0 covered the dot's centre at 1366 x 625 (Wa).
  const end = span.classList.contains("plan-end");
  const below = span.classList.contains("plan-below");
  const switching = Boolean(span.style.getPropertyValue("--dx"));
  if (!(end || below || switching) || !plank || !body) return label;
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
 * One straight run of a drawing's path, "M x y H x" or "M x y V y": the 2D's leaders, and its
 * reference lines (the stations, waterlines, DWL and base), each path a list of them.
 */
const RUN = /M(-?[\d.]+)[ ,](-?[\d.]+)([HV])(-?[\d.]+)/g;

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
    // A dotted number stands centred in its pocket, its leader from a dot on its plank (sprint 126).
    const dotted = span.classList.contains("plan-dot");
    const below = span.classList.contains("plan-below");
    const plank = PLANKS.find((candidate) => candidate.id === seat);
    const circle = dotted
      ? drawing.querySelector(`.ln-dot[data-dot="${seat}"]`)
      : null;
    const [disc, dx, dy] = ["r", "cx", "cy"].map((name) =>
      Number(circle?.getAttribute(name)),
    );
    // The 3D's own: at its lift's mid-depth, LEAD_OUT units aft of the plank, its leader into the
    // plank where the 2D sets its number, so the leader has no length at frame 1.
    const lead: Label["lead"] = end
      ? "2d"
      : below || dotted
        ? "below"
        : seat && plank && ledOut.includes(seat)
          ? "3d"
          : undefined;
    const out: [number, number] =
      lead === "3d" && plank
        ? [plank.x0 - LEAD_OUT, (plank.yTop + plank.yBot) / 2]
        : anchor;
    return {
      span,
      seat,
      share,
      anchor,
      end,
      below,
      lead,
      out,
      into: anchor,
      ...(disc ? { disc, dotAt: toHull(layout, dx ?? 0, dy ?? 0) } : {}),
    };
  });
  // The drawing's leaders, each from its number to inside its plank: "M x y H x" leads one out aft
  // and "M x y V y" below, where the leader's second end is the leader's into its plank. On `/`
  // each is a path of its own naming its seat (data-lead, .crew/sprint/101/interface.md); on the
  // Log one path holds them all, and an aft leader's y, its number's, names the number.
  for (const path of drawing.querySelectorAll(".ln-leader")) {
    const seat = path.getAttribute("data-lead");
    for (const [, x0, y0, axis, to] of (path.getAttribute("d") ?? "").matchAll(
      RUN,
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

/**
 * What the pencil number's chip keeps clear of its tally's slots on `/` (Gc): Iris's 1 px, the
 * corner a leaning tick's square end lifts past its end point, and the MSAA'd row over that.
 */
const SLOT_CLEAR = 2.5;

/**
 * How far a centred number's painted box stands under its point on `/`: the 1 px its figures' ink
 * is centred by (app/globals.css, sprint 101), which KEEL allows for too. The lift keeps it, and
 * the half device pixel `place` may snap the chip down, over SLOT_CLEAR: without them the chip's
 * foot stood 1.1 px over slot 9's top at 1024 on seat 3.0, not 2.5, and the tick's MSAA'd row
 * read within 1 px of it (D1, .crew/sprint/122/).
 */
const INK_DROP = 1;

/** Segment pairs in the model's frame, flat, as the points `Loft.screen` takes. */
const pointsOf = (flat: Float32Array = new Float32Array(0)) =>
  Array.from(
    { length: flat.length / 3 },
    (_, k) => [...flat.subarray(3 * k, 3 * k + 3)] as Vec3,
  );

/**
 * What its chip keeps off the dot's x, the pen's upright leader: Iris's 4 px from its ink, the 1 px
 * line's half, the half pixel a leader at rest is snapped by (mount.ts, leadersAt), and 1 px for
 * one Ga's chooser leans past the chip's top corner (3.0 at 1366 read 4.0 at 5.5). The lift then
 * takes the chip up beside the leader, so the room is kept whatever the chip's height.
 */
const PEN_CLEAR = 6.5;

/** What an "in" number's chip keeps clear of the copper dot's centre: its radius and 2 px of air. */
const DOT_CLEAR = PENCIL.tip.dot / 2 + 2;

/**
 * How far an "in" number's centre stays above its plank's lower edge, in CSS px: inside the hull's
 * outline by more than the outline's half width and a device pixel's rounding of the offset, and
 * the 1 px a middle-aligned span's box stands under its anchor since sprint 101 (its ink centred as
 * painted, app/globals.css): at 3, 86 on 5.0's wedge read 0.37 of the hull at 1536 x 715 (Wa).
 */
const KEEL = 4;

/**
 * How clear of every line a number's digits must be to stay on its plank, in CSS px: 1 px past the
 * widest line's half (the outline's). Iris's bar is that no line crosses a digit's ink
 * (.crew/sprint/33/early-look-iris.md).
 */
const INK = 1 + 0.7;

/**
 * How clear of every line a number's line with its makers keeps (sprint 125, direction.md 1 and 3),
 * in CSS px from the lines' middles: the settled card's rim, 3.75 px in from each plank edge with
 * its anti-aliasing, then Ha's 2.5 px of face round the names' ink as the pixels fall, three rows,
 * and half a pixel for where the glyphs' rows land.
 */
const LINE = 3.75 + 0.5 + 3 + 0.5;
/** The same for the line's rows under its baseline, a descender's: one row of face (the amendment). */
const UNDER = 3.75 + 0.5 + 1 + 0.5;

/** A mark's fade, its first or last 300 ms of the loft (direction.md 3), in ms. */
const MARK_FADE = 300;

/**
 * A number's mark: its names' width with the gap before them, the gap alone, px, and whether a
 * descender hangs.
 */
type Mark = { w: number; gap: number; hang: boolean };

/**
 * A number's box and its ink's insets in it, px; for a line with its makers, also its bulk's ink
 * (the figures and names at or above the baseline), which keeps LINE where a number keeps INK, and
 * its rows under the baseline, which keep UNDER.
 */
type Size = { w: number; h: number; inset: Box; bulk?: Box; under?: Box };

/**
 * How far a leader led out below runs past the hull's lowest edge under its number, in CSS px,
 * before the number hangs from it: Iris's 8 px of leader at least (.crew/sprint/101/
 * decisions.md, 6), with the outline's half-stroke and its anti-aliasing (1 px) and the
 * device pixel a number's snapped offset can move it (1 px at DPR 1) on top.
 */
const DROP = 8 + 1 + 1;

/**
 * Iris's air around the base rule for a number led out below (.crew/sprint/101/decisions.md,
 * 6), in CSS px from the rule's middle to the figures' ink: 3 over it, or 4 under it. The ink is
 * read as the suite reads it, 9 px figures centred in the 13 px box (2 px under its top, 2 over its
 * foot), and the box stands 0 to 1 px under the leader's foot by its alignment; SNAP is the half
 * device pixel a snapped offset moves it.
 */
const OVER_RULE = 3;
const UNDER_RULE = 4;
const SNAP = 0.5;

/** How clear of a station figure or DWL a number led out below keeps, in CSS px (Iris, 6). */
const FIGURE_CLEAR = 4;

/** How far a number's box keeps off another's leader, in CSS px (ruling 7; Iris's E9 read, M3). */
const LEADER_CLEAR = 4;

/**
 * What a number led out aft or over the sheer keeps, in CSS px (Iris, .crew/sprint/132/): its box
 * off the band's edges and the reference lines, and its leader off the pencil's chip and pen and
 * the drawing's upright lines.
 */
const EDGE = 4;

/**
 * A phone's box on its plank keeps its outer edge, the chip's outline CHIP_OUT px round its box
 * (app/globals.css), OUTLINE_CLEAR px inside the hull's outline (Iris, .crew/sprint/126/
 * direction.md 3). CSS px.
 */
const OUTLINE_CLEAR = 2;
const CHIP_OUT = 3;
/**
 * A phone's pocket in the 3D (E1, sprint 126): its dot on its plank's face nearest the 2D's dot,
 * DOT_END units in from the plank's ends and DOT_AIR px over the painted underside (`dotOn`); its
 * box POCKET_AIR px under the painted hull (Iris's 4, the outline's ink and its
 * antialiasing), slid aft at most POCKET_SLIDE px where the 3D's underside hangs lower than the
 * 2D's.
 */
const DOT_AIR = 1;
const DOT_END = 6;
const POCKET_AIR = 5.5;
const POCKET_SLIDE = 60;
/**
 * On `/`, the least room between two numbers' boxes on overlapping lines, in CSS px: Iris's E9
 * read of sprint 101 (M3), ruling 7's 4 px doubled, so two numbers never read as one line.
 */
const NUMBER_GAP = 8;

/**
 * Where on `plank` its lower edge is the hull's underside (the keel's outline, not a seam), with a
 * band at least half a unit deep there: up to 16 stations, 2 units apart at least, nearest `near`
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
    if (kept.length < 16 && kept.every((k) => Math.abs(k - x) >= 2)) {
      kept.push(x);
    }
  }
  return kept;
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
 * A phone pocket's dot on the settled canvas (E1, sprint 126): on `plank`'s face, DOT_END units in
 * from its ends, at the face's middle or, where the turned face runs into the hull's underside, as
 * low as keeps the dot DOT_AIR px over the painted underside (`sole`). Of the places whose leader
 * to the box (`box`: its middle and half sizes) keeps Iris's cap (80 px, 100 within 15° of flat),
 * the one nearest `x` whose dot stays on its plank's face, or where none does, the one with the
 * most room. The stern's turned faces are 3 to 5 px deep, and the 2D's own point there put the dot
 * off the painted hull.
 */
function dotOn(
  plank: Plank,
  x: number,
  loft: Loft,
  r: number,
  sole: ReadonlyMap<number, number>,
  [bx, by, hw, hh]: readonly [number, number, number, number],
): Vec3 {
  let [near, roomy]: [Vec3 | null, Vec3] = [null, nearSide(x, plank.yBot)];
  let [gap, most] = [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];
  for (let at = plank.x0 + DOT_END; at <= plank.x1 - DOT_END; at++) {
    const band = bandAt(plank, at);
    if (!band) continue;
    const points = Array.from({ length: 9 }, (_, k) =>
      nearSide(at, band[0] + ((band[1] - band[0]) * k) / 8),
    );
    const shown = loft.screen(points, 1);
    const ys = shown.map(([, y]) => y);
    const [high, low] = [Math.min(...ys), Math.max(...ys)];
    let k = 0;
    ys.forEach((y, j) => {
      if (
        Math.abs(y - (high + low) / 2) <
        Math.abs((ys[k] ?? y) - (high + low) / 2)
      )
        k = j;
    });
    const [px = 0, py = 0] = shown[k] ?? [];
    let floor = Number.POSITIVE_INFINITY;
    for (let c = Math.round(px - r); c <= Math.round(px + r); c++) {
      floor = Math.min(floor, sole.get(c) ?? floor);
    }
    const y = Math.min(py, floor - r - DOT_AIR);
    const [dx, dy] = [
      Math.min(Math.max(px, bx - hw), bx + hw) - px,
      Math.min(Math.max(y, by - hh), by + hh) - y,
    ];
    if (Math.hypot(dx, dy) > (Math.abs(dy) <= Math.abs(dx) * 0.268 ? 100 : 80))
      continue;
    const point = loft.unproject([px, y], points[k] ?? roomy, 1);
    if (y >= high && Math.abs(at - x) < gap)
      [near, gap] = [point, Math.abs(at - x)];
    if (y - high > most) [roomy, most] = [point, y - high];
  }
  return near ?? roomy;
}

/**
 * The settled hull's outline on the canvas by whole CSS px column, its highest point and its
 * lowest: its near side's sections, as `soleOf` reads them.
 */
function outlineOf(loft: Loft) {
  const high = new Map<number, number>();
  const low = new Map<number, number>();
  for (const [px, py] of loft.screen(sections(0, LENGTH), 1)) {
    const column = Math.round(px);
    high.set(column, Math.min(high.get(column) ?? py, py));
    low.set(column, Math.max(low.get(column) ?? py, py));
  }
  return { high, low };
}

/**
 * The hull's lowest edge on the canvas at eased progress e, by whole CSS px column: its near side's
 * sections every 2 units, as `lowestUnder` reads the settled hull's.
 */
function soleOf(loft: Loft, e: number) {
  const sole = new Map<number, number>();
  for (const [px, py] of loft.screen(sections(0, LENGTH), e)) {
    const column = Math.round(px);
    sole.set(
      column,
      Math.max(sole.get(column) ?? Number.NEGATIVE_INFINITY, py),
    );
  }
  return sole;
}

/**
 * `/`'s keel at rest (Vb, .crew/sprint/133/contract.md, VB4): the settled hull's lowest ink by
 * whole CSS px column under its keel line, the outline's half stroke under it, each station joined
 * to the next as the outline draws it. Along the keel's run that is the hull's lowest ink
 * (hull.ts, `keelMesh`), where the keel's lettering rides to the timber's foot.
 */
export function keelSole(loft: Loft) {
  const sole = new Map<number, number>();
  const flat = loft.screen(
    Array.from({ length: LENGTH + 1 }, (_, x) => nearSide(x, profile(x))),
    1,
  );
  flat.forEach(([bx = 0, by = 0], i) => {
    const [ax = bx, ay = by] = flat[i - 1] ?? [];
    for (let c = Math.ceil(Math.min(ax, bx)); c <= Math.max(ax, bx); c++)
      sole.set(
        c,
        ay + ((by - ay) * (c - ax)) / (bx - ax || 1) + KEEL_TIMBER.ink,
      );
  });
  return sole;
}

/**
 * The hull's topmost ink on the canvas at eased progress e, by whole CSS px column: the near sheer
 * and the far one every 2 units, the far gunwale wherever the pose shows the deck.
 */
function crownOf(loft: Loft, e: number) {
  const crown = new Map<number, number>();
  const points: Vec3[] = [];
  for (let at = 0; at <= LENGTH; at += 2) {
    const y = sheer(at);
    points.push(nearSide(at, y), nearSide(at, y, -2 * halfBreadth(at, y)));
  }
  for (const [px, py] of loft.screen(points, e)) {
    const column = Math.round(px);
    crown.set(column, Math.min(crown.get(column) ?? py, py));
  }
  return crown;
}

/**
 * Where a number crossing the outline in the loft reads the hull's edge: within 2 px of its box's
 * middle column (the sections are 2 units apart, 2.5 px at 1440 and closer toward the stern).
 */
const CROSS = 2;

/** The distance from a point to a box, 0 inside it. */
const apartFrom = (box: Box, [x, y]: Point) =>
  Math.hypot(
    Math.max(box.l - x, 0, x - box.r),
    Math.max(box.t - y, 0, y - box.b),
  );

/** Whether two boxes stand at least `gap` apart across or down. */
const apartBy = (box: Box, other: Box, gap: number) =>
  Math.max(box.l, other.l) - Math.min(box.r, other.r) >= gap ||
  Math.max(box.t, other.t) - Math.min(box.b, other.b) >= gap;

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

/**
 * A number's mark as the stylesheet sets it (app/globals.css, "The makers"): its names' advance at
 * the ::after's own type, by the canvas, and the margin before them; none without a Drawn list or on
 * the boxed plank.
 */
function markOf(span: HTMLElement): Mark | null {
  const text = span.dataset.drawn;
  if (!text || span.hasAttribute("data-boxed")) return null;
  measure ??= document.createElement("canvas").getContext("2d");
  if (!measure) return null;
  const style = getComputedStyle(span, "::after");
  measure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const gap = Number.parseFloat(style.marginLeft) || 0;
  return {
    w: measure.measureText(text).width + gap,
    gap,
    hang: /[gQ,]/.test(text),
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
   * where its plank meets the underside; one whose plank has no underside stays on it (ruling 7).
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
  /**
   * `/`'s makers (sprint 125): whether the settled frame shows each number's line (`settleOwn`),
   * and whether frame 1, the 2D, showed it (read at frame 1).
   */
  let signs: boolean[] = [];
  let twos: boolean[] = [];

  /** Each span's width, read with the places: a 3D-led number's right edge goes on its point. */
  let widths: number[] = [];
  /** Each "in" number's height, read with its place: a hanging one's top goes on its point. */
  const heights: number[] = [];
  /**
   * `/`'s keel at rest (Vb): its foot by canvas column along its run, the shown drawing's depth
   * under the keel line's ink, read once a loft. A number led out below under it hangs from the
   * timber's foot, not the planking's, so its leader keeps its length (B3.16's 8 px).
   */
  let keelOn: Loft | null = null;
  let feet = new Map<number, number>();
  const keelFoot = (loft: Loft, from: number, to: number) => {
    if (!own) return Number.NEGATIVE_INFINITY;
    if (keelOn !== loft) {
      keelOn = loft;
      const view = labels[0]?.span.parentElement;
      const depth =
        (view &&
          Number.parseFloat(
            getComputedStyle(view).getPropertyValue("--keel-depth"),
          )) ||
        3.5;
      const [[aft = 0] = [], [fore = 0] = []] = loft.screen(
        [KEEL_TIMBER.aft, KEEL_TIMBER.fore].map((x) => nearSide(x, profile(x))),
        1,
      );
      feet = new Map(
        [...keelSole(loft)]
          .filter(([c]) => c >= aft && c <= fore)
          .map(([c, y]) => [c, y + depth]),
      );
    }
    let low = Number.NEGATIVE_INFINITY;
    for (let c = Math.floor(from); c <= to; c++)
      low = Math.max(low, feet.get(c) ?? low);
    return low;
  };
  /** How low a number may reach on the canvas at rest (`place`'s `bottom`). */
  let floor = Number.POSITIVE_INFINITY;
  /** The drawing's top left in the canvas (`place`'s `origin`). */
  let corner: readonly [number, number] = [0, 0];
  /** The drawing's CSS px a unit (`place`'s `k`). */
  let scale = 1;
  /**
   * The pencil's tally slots (`Label.slots`), read once a settle: they change only with the
   * drawing's tally, whose change resets the places (Lens on Gc).
   */
  let slotted: Float32Array | undefined;

  /** How far the canvas's left edge stands past the page's pixel grid (`place`'s `grid`). */
  let phase = 0;
  /**
   * Where a leader or dot at canvas x is painted at rest: on the middle of the page's device pixel
   * it falls in (mount.ts, leadersAt), up to half a pixel off x.
   */
  const paintedX = (x: number) =>
    (Math.floor((x + phase) * devicePixelRatio) + 0.5) / devicePixelRatio -
    phase;
  /**
   * What a number led out below keeps clear of on `/`'s drawing, on the canvas in CSS px: the base
   * rule's middle, and the boxes of the station figures and DWL (`.plan-figure`), which stay
   * through the loft (.crew/sprint/101/decisions.md, 6).
   */
  const ruled = () => {
    const view = labels[0]?.span.parentElement;
    const at = view?.getBoundingClientRect();
    if (!view || !at) return { base: null, marks: [] };
    const rule = view.querySelector(".ln-base")?.getBoundingClientRect();
    const [dx, dy] = [corner[0] - at.left, corner[1] - at.top];
    return {
      base:
        rule?.height || rule?.width ? (rule.top + rule.bottom) / 2 + dy : null,
      marks: [...view.querySelectorAll(":scope > .plan-figure")]
        .map((figure) => figure.getBoundingClientRect())
        .filter((r) => r.width > 0)
        .map((r) => ({
          l: r.left + dx,
          r: r.right + dx,
          t: r.top + dy,
          b: r.bottom + dy,
        })),
    };
  };

  /**
   * Where frame 1 shows each number against its own place, in CSS px: a span the stylesheet moves
   * until the loft starts (.crew/sprint/101/interface.md: a switching span's `--dx` and `--dy` to
   * its led-out place) stands elsewhere at frame 1, and
   * from the first lofting frame its box is back at its own; it rides from where it stood. Its box
   * is read at frame 1 (`firsts`) and again at the first lofting frame, once the move has gone.
   */
  let starts: (readonly [number, number] | null)[] = [];
  let firsts: (readonly [number, number] | null)[] = [];
  /** A span's box middle in CSS px from its drawing's top left, with no riding offset on it. */
  const boxMiddle = ({ span }: Label) => {
    span.style.removeProperty("--ghost-x");
    span.style.removeProperty("--ghost-y");
    // On a phone against the drawing as painted, its svg, which the band's pan slides with it.
    const parent = span.parentElement;
    const view = (
      (layout === NARROW && parent?.querySelector("svg")) ||
      parent
    )?.getBoundingClientRect();
    const box = span.getBoundingClientRect();
    if (!view || !box.width) return null;
    return [
      box.left + box.width / 2 - view.left,
      box.top + box.height / 2 - view.top,
    ] as const;
  };
  const moved = ({ span }: Label) =>
    Boolean(span.style.getPropertyValue("--dx"));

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
      probe.removeAttribute("data-drawn");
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
    pointOf(labels[i], planks[i], widths[i] ?? 0, loft, x, e, heights[i]);

  /** The same for any seat's number, a drawn one's or one the step doesn't draw (`settle`). */
  const pointOf = (
    label: Spot | undefined,
    plank: Plank | undefined,
    width: number,
    loft: Loft,
    x: number,
    e: number,
    height = 0,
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
    let cx = (tx + bx) / 2;
    let cy = (ty + by) / 2;
    // Over the tally (Gc, Iris's calls, .crew/sprint/113/): the chip slides along the screen by
    // the shortfall to PEN_CLEAR px off the dot's upright leader (where the live one stands, in
    // open too), then its painted foot keeps SLOT_CLEAR px over the top of every slot its width
    // spans.
    const ends = loft.screen(pointsOf(label.slots && slotted), e);
    // With no pen, a dot at infinity, which no chip comes near.
    const [dx = Number.POSITIVE_INFINITY] =
      (label.pen && loft.screen([label.pen], e)[0]) || [];
    const gap = Math.abs(cx - dx) - width / 2;
    if (ends.length && gap < PEN_CLEAR)
      cx += Math.sign(cx - dx || -1) * (PEN_CLEAR - gap);
    // An "in" number's seat is a stern wedge whose lower edge is the keel's outline, and where its
    // chip clears the dot the wedge is a pixel or two deep: its centre keeps KEEL px above that
    // edge, so it stays on the hull and not on its shadow. The edge is read at the chip's own
    // column, its slope a unit aft carrying it from x: the turned hull slants a section, so the
    // band's middle stands off its foot's column (and the tally's slide moves it on), and the
    // counter rises half a px a px there. Read at x, 5.0's centre hung 1.2 px under the full-size
    // hull at 1440 x 900 (Wa, .crew/sprint/124/).
    if (label.lead === "in") {
      const aft = bandAt(plank, x - 1);
      const [ax, ay] = (aft &&
        loft.screen([nearSide(x - 1, aft[1])], e)[0]) || [bx - 1, by];
      cy = Math.min(cy, by + ((cx - bx) * (ay - by)) / (ax - bx || 1) - KEEL);
    }
    for (let k = 0; k + 1 < ends.length; k += 2) {
      const [[px, py] = [0, 0], [qx, qy] = [0, 0]] = [ends[k], ends[k + 1]];
      // A slot within SLOT_CLEAR and its ink's half width of the chip's sides counts as under it.
      if (
        Math.abs(px + qx - 2 * cx) <
        width + Math.abs(px - qx) + 2 * SLOT_CLEAR + 2
      )
        cy = Math.min(
          cy,
          Math.min(py, qy) -
            SLOT_CLEAR -
            INK_DROP -
            0.5 / devicePixelRatio -
            height / 2,
        );
    }
    return {
      at: [cx, cy + (label.lift ?? 0) * e] as const,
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
    // The anchor's offset from the box's middle: a right-aligned number's right edge, the top of
    // one the 2D hangs below the hull, or a middle-aligned one's middle (a switching span's).
    const [dx, dy] = labels[i]?.end
      ? [(widths[i] ?? 0) / 2, 0]
      : labels[i]?.below
        ? [0, -(heights[i] ?? 0) / 2]
        : [0, 0];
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

  /**
   * Settles with every mark down, so each number is measured alone: the 2D shows its marks at frame
   * 1, where the places are solved (`place`'s first call), and a mark's own width is `markOf`'s.
   */
  const settle = (loft: Loft, drawn: Float32Array) => {
    // The Log's numbers carry no mark: its riffle settles a step at a time, untouched.
    if (!own) return settleOn(loft, drawn);
    for (const { span } of labels)
      span.style.setProperty("--mark-show", "none");
    try {
      for (const label of labels) label.mark = markOf(label.span);
      return settleOn(loft, drawn);
    } finally {
      for (const { span } of labels) span.style.removeProperty("--mark-show");
    }
  };

  const settleOn = (loft: Loft, drawn: Float32Array) => {
    // Every seat's number, as the 2D numbers it: the drawing's own, and the step's others where the
    // 2D would set them once their seats are filled (Iris, press-iris.md 7, "Second look"). Each is
    // placed as if all were drawn, at its seat's box (`bySize`), so a number's place depends only
    // on its own plank and the pose: a step changes no number but its own seat's, and cold loads of
    // two steps agree. The seats a step doesn't number stand in, placed but never shown.
    const drawnSeats = new Set(labels.map((label) => label.seat));
    slotted = labels.find((label) => label.slots)?.slots?.();
    widths = labels.map(({ span }) => span.offsetWidth);
    labels.forEach(({ span }, i) => {
      heights[i] = span.offsetHeight;
    });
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
   * none led out below the hull where its plank meets the underside (or, with none, kept on its
   * plank: ruling 7), and the rest settled again around it, until none is left without a place.
   */
  const settleOwn = (
    loft: Loft,
    drawn: Float32Array,
    spots: readonly Spot[],
    sizes: readonly Size[],
  ) => {
    labels.forEach((label, i) => {
      // The 2D's lead-outs too, from the 3D's own underside: one led aft may go below. One that
      // finds no place under the hull stays on its plank, as any number may (ruling 7).
      if (label.lead === "below" || label.lead === "2d") {
        if (!lead(i, loft, sizes[i])) {
          Object.assign(label, {
            lead: undefined,
            via: undefined,
            vias: undefined,
          });
        }
      }
    });
    // A phone's numbers (Iris, .crew/sprint/126/direction.md 3) solve nothing: each pocket's stays
    // in its pocket, and each other stands on its plank at its anchor, its box over the seams there,
    // moved up or down the screen as little as keeps its outer edge OUTLINE_CLEAR inside the hull's
    // outline over its width. The pencil's keeps its own place.
    if (layout === NARROW) {
      const { high, low } = outlineOf(loft);
      return labels.map((label, i) => {
        const x = spots[i]?.pin ?? label.anchor[0];
        label.lift = 0;
        if (label.pinned || leads(label)) return x;
        const [px, py] = pointAt(i, loft, x, 1).at;
        const [hw, hh] = [
          (widths[i] ?? 0) / 2 + CHIP_OUT,
          (heights[i] ?? 0) / 2 + CHIP_OUT + OUTLINE_CLEAR,
        ];
        let [top, bottom] = [-Infinity, Infinity];
        for (let c = Math.floor(px - hw); c <= Math.ceil(px + hw); c++) {
          top = Math.max(top, (high.get(c) ?? -Infinity) + hh);
          bottom = Math.min(bottom, (low.get(c) ?? Infinity) - hh);
        }
        label.lift = Math.min(Math.max(py, top), bottom) - py;
        return x;
      });
    }
    /** The numbers with no room under the hull, which stay on their planks. */
    const stays = new Set<number>();
    let { xs, scores } = solve(loft, drawn, spots, sizes);
    // Iris's third must (Gc, .crew/sprint/113/): a number whose place would meet the pencil's
    // tally, or come within 4 px of the pencil number's chip where it stands over it, or beside it
    // closer than the pen's leader can pass between (Ga's 4 + 1 + 5 px), takes its led-out form,
    // and never slides along its plank to dodge them.
    const p = labels.findIndex((label) => label.slots);
    const tally = loft.screen(pointsOf(slotted), 1);
    const [cx = 0, cy = 0] = p < 0 ? [] : pointAt(p, loft, xs[p] ?? 0, 1).at;
    const { w: cw = 0, h: ch = 0 } = sizes[p] ?? {};
    labels.forEach((label, i) => {
      const { w = 0, h = 0 } = sizes[i] ?? {};
      const [x, y] = pointAt(i, loft, xs[i] ?? 0, 1).at;
      if (
        !label.pinned &&
        label.lead === undefined &&
        (tally.some(
          ([px, py]) =>
            Math.abs(px - x) < w / 2 + 2 && Math.abs(py - y) < h / 2 + 2,
        ) ||
          (tally.length &&
            Math.abs(cx - x) < (cw + w) / 2 + 10 &&
            Math.abs(cy - y) < (ch + h) / 2 + 4)) &&
        !lead(i, loft, sizes[i]) &&
        !(planks[i] && undersides(planks[i], 0).length)
      ) {
        // No underside (the sheer plank): aft of the hull, the 2D's own "end" form, its leader
        // into the plank's stern end (Iris's ruling on seat 1.0). Only there: one with an
        // underside but no room under it stays, as ruling 7 has it (Lens on Gc). A sheer strake's
        // whose aft box would come within EDGE px of the band's edge goes over the sheer instead
        // (`over`), or with no place there stays.
        const [x0, y0] = [planks[i]?.x0 ?? 0, label.anchor[1]];
        const out: [number, number] = [x0 - LEAD_OUT, y0];
        const [ox = 0] = loft.screen([nearSide(...out)], 1)[0] ?? [];
        const [pen = cx] =
          (labels[p]?.pen && loft.screen([labels[p].pen], 1)[0]) || [];
        const dot = PENCIL.tip.dot / 2;
        if (ox - w >= EDGE || (planks[i]?.yTop ?? 0) > 0)
          Object.assign(label, { lead: "3d", out, into: [x0 + 2, y0] });
        else if (
          !over(i, loft, w, h, [
            Math.min(cx - cw / 2, pen - dot),
            Math.max(cx + cw / 2, pen + dot),
          ])
        )
          stays.add(i);
      }
    });
    ({ xs, scores } = solve(loft, drawn, spots, sizes));
    for (let pass = 0; pass < 4; pass++) {
      const cramped = labels
        .map((_, i) => i)
        .filter(
          (i) =>
            !labels[i]?.pinned &&
            labels[i]?.lead === undefined &&
            !stays.has(i) &&
            planks[i] &&
            (scores[i] ?? 0) < INK,
        );
      if (!cramped.length) break;
      // The most cramped first, a few at a time: once one leaves, its neighbour may have room.
      cramped.sort((a, b) => (scores[a] ?? 0) - (scores[b] ?? 0));
      for (const i of cramped.slice(0, 3)) {
        if (!lead(i, loft, sizes[i])) stays.add(i);
      }
      ({ xs, scores } = solve(loft, drawn, spots, sizes));
      chosen(xs);
    }
    chosen(xs);
    // The makers (sprint 125, direction.md 1 to 3): each number standing in its plank with a mark
    // tries its line, the number and then its names, where the line keeps LINE px off every line
    // drawn, the others' room and the tally's ticks; a line no place holds gives its mark up and the
    // rest settle again round it, three times at most, then once more with the last marks given up,
    // so each of those numbers stands where it would alone (direction.md 1; Lens on 7b794e9). Each
    // number led out keeps the via it has, its only place in these solves (the next settle's `lead`
    // lays them all again), so every line clears the leaders as they are drawn.
    const lines = labels.map((label, i) => {
      if (label.via) label.vias = [label.via];
      return label.mark &&
        label.lead === undefined &&
        !label.pinned &&
        planks[i]
        ? label.mark
        : null;
    });
    let dropping = lines.some(Boolean);
    for (let pass = 0; dropping; pass++) {
      // The line's ink in its box (16 px, laid 1 px under its point, as a number's): the figures
      // and names at or above the baseline, rows 1 to 11, and under it row 12, or to 14 under a
      // descender, in the names alone (app/globals.css, "The makers").
      const lined = sizes.map((size, i): Size => {
        const mark = lines[i];
        return mark
          ? {
              w: size.w + mark.w,
              h: size.h,
              inset: { ...size.inset, r: 1, b: mark.hang ? 0 : size.inset.b },
              bulk: { l: size.inset.l, r: 1, t: 2, b: 3 },
              under: {
                l: mark.hang ? size.w + mark.gap : size.inset.l,
                r: 1,
                t: 13,
                b: mark.hang ? 0 : 2,
              },
            }
          : size;
      });
      const solved = solve(loft, drawn, spots, lined);
      xs = solved.xs;
      const fails = (i: number, { w, h }: Size) => {
        if ((solved.scores[i] ?? 0) < INK) return true;
        const [x, y] = pointAt(i, loft, xs[i] ?? 0, 1).at;
        const box = { l: x - w / 2, r: x + w / 2, t: y - h / 2, b: y + h / 2 };
        for (let k = 0; k + 1 < tally.length; k += 2) {
          const [a, b] = [tally[k], tally[k + 1]];
          if (a && b && reach(box, a, b) < LINE - 3.75) return true;
        }
        // And, as a number's, out of the way of the pen's leader beside the pencil's chip.
        return (
          tally.length > 0 &&
          Math.abs(cx - x) < (cw + w) / 2 + 10 &&
          Math.abs(cy - y) < (ch + h) / 2 + 4
        );
      };
      dropping = false;
      lined.forEach((size, i) => {
        if (lines[i] && pass < 3 && fails(i, size)) {
          lines[i] = null;
          dropping = true;
        }
      });
    }
    chosen(xs);
    signs = lines.map(Boolean);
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
   * under the number, the number hung from the leader's foot (`via`). A plank whose lower edge is
   * a seam all along leads nothing out (Iris's E9 read, M2). A number the 2D already hangs below
   * keeps the 2D's leader's place on its plank first. Whether it led the number out: under a hull
   * with no room left below it, or from a plank with no underside, it doesn't.
   */
  const lead = (
    i: number,
    loft: Loft,
    size: { w: number; h: number } | undefined,
  ): boolean => {
    const label = labels[i];
    const plank = planks[i];
    if (!label || !plank) return false;
    // The 2D's own leader first, where the 2D hangs it below; then along the underside. A plank
    // whose lower edge is a seam all along leads nothing out: led aft of its stern end, 84 stood on
    // 100's plank at 1024 x 768 (Iris's E9 read, M2), so it stays on its own (ruling 7).
    const hung = label.lead === "below";
    const [w, h] = [size?.w ?? 0, size?.h ?? 0];
    // A phone's pocket number stays in its pocket, its leader from a dot on its plank's face.
    if (hung && label.disc && layout === NARROW) {
      const dotted = dotPlace(label, plank, loft, w, h);
      if (!dotted) return false;
      label.vias = [dotted];
      label.via = dotted;
      return true;
    }
    const near = hung ? label.into[0] : label.anchor[0];
    const xs = undersides(plank, near);
    if (hung) xs.unshift(label.into[0]);
    if (!xs.length) return false;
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
        low: Math.max(
          py,
          lowestUnder(loft, px, w / 2 + 2, x),
          keelFoot(loft, px - w / 2 - 2, px + w / 2 + 2),
        ),
      };
    });
    const { base, marks } = ruled();
    // The foot's y for a row: between the hull and the base rule, the figures' ink OVER_RULE clear
    // of it, or else under it, UNDER_RULE clear (Iris, 6). The box stands 0 to 1 px under the foot
    // and its ink 2 px inside it.
    const clearOfRule = (y: number) => {
      if (base === null) return y;
      const over = base - OVER_RULE - SNAP - (1 + h - 2);
      const under = base + UNDER_RULE + SNAP - 2;
      return y <= over || y >= under ? y : under;
    };
    // Each station's leader in a row, then a row lower where the stern crowds them, a number's
    // height and the gap between numbers further: nearest the number's own place first.
    const rows = [0, 1, 2].map((row) => DROP + row * (h + 3));
    const vias = rows.flatMap((drop, row) =>
      reach.flatMap(({ top, px, low }): Via[] => {
        const y = clearOfRule(low + drop);
        // A lower row pushed under the rule onto an upper one's place isn't a place of its own.
        if (rows.slice(0, row).some((up) => clearOfRule(low + up) === y)) {
          return [];
        }
        const foot: Point = [px, y];
        // Inside the band: a number below its foot is clipped.
        if (y + 1 + h > floor) return [];
        // Clear of the station figures and DWL.
        const box = { l: px - w / 2, r: px + w / 2, t: y, b: y + 1 + h };
        if (marks.some((mark) => !apartBy(box, mark, FIGURE_CLEAR))) return [];
        // The number hangs centred under the foot. A span the 2D hangs below anchors on its top,
        // one it leads aft on its right edge, and one it sets on its plank on its middle.
        const at: Point = label.below
          ? foot
          : [px + (label.end ? w / 2 : 0), y + h / 2];
        return [
          {
            top,
            foot: loft.unproject(foot, top, 1),
            at: loft.unproject(at, top, 1),
          },
        ];
      }),
    );
    // No room under the hull: the number stays on its plank (ruling 7).
    if (!vias.length) return false;
    label.lead = "below";
    label.vias = vias;
    label.via = vias[0];
    return true;
  };

  /**
   * Leads the sheer strake's number i out over the hull (Iris, .crew/sprint/132/), where the third
   * must leads it out and its aft place would leave the drawing: 0.0's over the pencil on 1.0, as
   * La's full-size hull (sprint 124) stands the stern about 22 px inside the band. Its leader rises
   * straight up the screen from its plank's mid-depth, its aft end first, across the deck to DROP
   * px over the hull's topmost ink, the far gunwale, and the number stands on it in the film, under
   * the title and the face's words (VA7 reads them 4 px apart at every row from 1024). Each place
   * keeps EDGE px: its leader off the pencil's columns (`pencil`, its chip's and pen's); its box
   * inside the band, risen past each level reference line it would meet, and with its leader off
   * every upright one (the stations). Whether it led the number out.
   */
  const over = (
    i: number,
    loft: Loft,
    w: number,
    h: number,
    pencil: readonly [number, number],
  ) => {
    const [label, plank] = [labels[i], planks[i]];
    const view = label?.span.parentElement;
    const at = view?.getBoundingClientRect();
    if (!label || !plank || !view || !at) return false;
    // The drawing's reference lines on the canvas, as `ruled` reads the base: each upright's x and
    // each level's y, the lowest first, as a box rises past them in turn.
    const ups: number[] = [];
    const levels: number[] = [];
    for (const path of view.querySelectorAll<SVGPathElement>(
      ".ln-construction,.ln-waterline,.ln-centreline,.ln-base",
    )) {
      const m = path.getScreenCTM();
      for (const [, x, y, axis] of (path.getAttribute("d") ?? "").matchAll(RUN))
        if (m)
          axis === "V"
            ? ups.push(m.a * Number(x) + m.e + corner[0] - at.left)
            : levels.push(m.d * Number(y) + m.f + corner[1] - at.top);
    }
    levels.sort((a, b) => b - a);
    // The title's left edge on the canvas: a box under it stands flush with it or clear of it,
    // never across it (Iris, .crew/sprint/132/decisions.md 18: 6 px right at 1024 x 768).
    const title = view
      .closest(".sheet")
      ?.querySelector("[data-title]")
      ?.getBoundingClientRect();
    const flush = title
      ? title.left + corner[0] - at.left
      : Number.NEGATIVE_INFINITY;
    const crown = crownOf(loft, 1);
    for (let x = plank.x0 + 1; x < plank.x1; x++) {
      const band = bandAt(plank, x);
      if (!band) continue;
      const top = nearSide(x, (band[0] + band[1]) / 2);
      const [px = 0] = loft.screen([top], 1)[0] ?? [];
      // The box stands 0 to 1 px over the leader's foot, as one below hangs under it.
      let foot = Number.POSITIVE_INFINITY;
      for (let c = Math.floor(px - w / 2 - 2); c <= px + w / 2 + 2; c++)
        foot = Math.min(foot, crown.get(c) ?? foot);
      foot -= DROP;
      for (const y of levels)
        if (foot > y - EDGE && foot - h < y + EDGE + 2) foot = y - EDGE;
      if (
        (px > pencil[0] - EDGE && px < pencil[1] + EDGE) ||
        px - w / 2 < EDGE ||
        foot - 1 - h < EDGE ||
        Math.abs(px - flush) < w / 2 ||
        ups.some((u) => Math.abs(u - px) < w / 2 + EDGE + 1)
      )
        continue;
      const via: Via = {
        top,
        foot: loft.unproject([px, foot], top, 1),
        at: loft.unproject([px, foot - 1 - h / 2], top, 1),
        over: true,
      };
      Object.assign(label, { lead: "below", via, vias: [via] });
      return true;
    }
    return false;
  };

  /**
   * A phone's pocket number (Iris, .crew/sprint/126/direction.md 3): its box where the 2D centres
   * it, under the counter or the forefoot, which already clears the 3D's outline there; its leader
   * one straight line from the 2D's dot, a point on its plank's mid-depth line projected through
   * the pose, to the box's nearest edge. The dot is the leader's top.
   */
  const dotPlace = (
    label: Label,
    plank: Plank,
    loft: Loft,
    w: number,
    h: number,
  ): Via | null => {
    if (!label.dotAt) return null;
    // The anchor stays where the 2D sets it, unless the 3D's underside comes within POCKET_AIR of
    // the box: then the box goes aft as far as it fits, or stays (Iris, direction.md 3). The box's
    // middle is its own, which the stylesheet sets below the anchor.
    const [hw, hh] = [w / 2 + CHIP_OUT, h / 2 + CHIP_OUT];
    let [ax, ay] = [
      corner[0] + label.share[0] * BW * scale,
      corner[1] + label.share[1] * BH * scale,
    ];
    const [mx, my] = boxMiddle(label) ?? [ax - corner[0], ay - corner[1]];
    let [cx, cy] = [corner[0] + mx, corner[1] + my];
    const sole = soleOf(loft, 1);
    const clear = (at: number) => {
      for (let c = Math.floor(at - hw); c <= Math.ceil(at + hw); c++) {
        if ((sole.get(c) ?? -Infinity) + POCKET_AIR > cy - hh) return false;
      }
      return true;
    };
    let aft = 0;
    while (!clear(cx - aft) && aft < POCKET_SLIDE) aft++;
    if (clear(cx - aft)) [ax, cx] = [ax - aft, cx - aft];
    const top = dotOn(
      plank,
      label.dotAt[0],
      loft,
      (label.disc ?? 0) * scale,
      sole,
      [cx, cy, hw, hh],
    );
    const [x, y] = loft.screen([top], 1)[0] ?? [cx, cy];
    return {
      top,
      foot: loft.unproject(
        [
          Math.min(Math.max(x, cx - hw), cx + hw),
          Math.min(Math.max(y, cy - hh), cy + hh),
        ],
        top,
        1,
      ),
      at: loft.unproject([ax, ay], top, 1),
      dotted: true,
    };
  };

  /** Every spot's settled x in hull units, clear of the lines `drawn` and of each other. */
  const solve = (
    loft: Loft,
    drawn: Float32Array,
    spots: readonly Spot[],
    sizes: readonly Size[],
  ) => {
    // The clearances hold after each box is rounded to the device's pixels; a line's ink is
    // measured from its centre, so 1 px past the widest line's half (the outline's, 1.4 px).
    const round = 1 / devicePixelRatio;
    const gap = 2 + round;
    const ink = INK;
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
    /** A place: its x (a via's index for one led out), its box, its leader's on the canvas. */
    type Place = { x: number; box: Box; score: number; d: number; lead?: Box };
    /** Each number's places along its plank, with how clear each is of the plank's lines. */
    const places = spots.map((label, i): Place[] => {
      const plank = spotPlanks[i];
      const {
        w = 0,
        h = 0,
        inset = { l: 0, r: 0, t: 0, b: 0 },
        bulk,
        under,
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
            box: boxAt(pointOf(label, plank, w, loft, label.pin, 1, h).at),
            score: ink,
            d: 0,
          },
        ];
      }
      // Led out below: each of its places along the underside, nearest its own first.
      if (label.lead === "below" && label.vias?.length) {
        return label.vias.map((via, k) => {
          const [[tx, ty] = [0, 0], [fx, fy] = [0, 0]] = loft.screen(
            [via.top, via.foot],
            1,
          );
          return {
            x: k,
            box: boxAt(loft.screen([via.at], 1)[0] ?? [0, 0]),
            score: ink,
            d: k,
            lead: {
              l: Math.min(tx, fx) - 0.5,
              r: Math.max(tx, fx) + 0.5,
              t: Math.min(ty, fy),
              b: Math.max(ty, fy),
            },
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
      const clearance = (outer: Box, within = inset) => {
        // The digits' ink, not the span's box: a line through its margin doesn't show.
        const box: Box = {
          l: outer.l + within.l,
          r: outer.r - within.r,
          t: outer.t + within.t,
          b: outer.b - within.b,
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
        return score;
      };
      // The 2D's place, then every place a unit apart in the middle half of the plank's body.
      const [lo, hi] = middleOf(plank) ?? [label.anchor[0], label.anchor[0]];
      const xs = [label.anchor[0]];
      for (let x = Math.ceil(lo); x <= hi; x += 1) xs.push(x);
      const found: Place[] = [];
      for (const x of xs) {
        const box = boxAt(pointOf(label, plank, w, loft, x, 1).at);
        found.push({
          x,
          box,
          // A line's bulk keeps LINE and its rows under the baseline UNDER: its score is what the
          // tightest leaves over INK.
          score:
            bulk && under
              ? Math.min(
                  clearance(box),
                  clearance(box, bulk) - LINE + ink,
                  clearance(box, under) - UNDER + ink,
                )
              : clearance(box),
          d: Math.abs(x - label.anchor[0]),
        });
      }
      return found;
    });
    // On `/` two numbers on overlapping lines keep NUMBER_GAP px between their boxes, read as one
    // line of text otherwise ("100 86" at 4.2 px at 1366 x 625: Iris's E9 read, M3).
    const across = own ? NUMBER_GAP + round : gap;
    const sideways = (box: Box, other: Box) =>
      Math.max(box.l, other.l) - Math.min(box.r, other.r);
    const down = (box: Box, other: Box) =>
      Math.max(box.t, other.t) - Math.min(box.b, other.b);
    /**
     * How much room a place leaves another past what each needs, in CSS px, the least of: its box
     * against the other's, and on `/` each box against the other's leader, which keeps LEADER_CLEAR
     * px (Iris's E9 read, M3: a leader run through a number made "90" and "86" one at 1366 x 625).
     * Apart at 0 or more.
     */
    const room = (place: Place, other: Place) =>
      Math.min(
        Math.max(
          sideways(place.box, other.box) - across,
          down(place.box, other.box) - gap,
        ),
        ...[
          [place.box, other.lead],
          [other.box, place.lead],
        ].map(([box, lead]) =>
          box && lead
            ? Math.max(sideways(box, lead), down(box, lead)) -
              LEADER_CLEAR -
              round
            : Number.POSITIVE_INFINITY,
        ),
      );
    const apart = (place: Place, other: Place) => room(place, other) >= 0;
    /**
     * Of a number's places 2 px clear of the others, nearest the 2D's place: the first clear of the
     * lines; where none is, the first, so the number keeps its plank's middle and touches a line
     * (Iris accepts the stern's and keel's touches; review-iris.md, the decision on the touches).
     * Where no place is clear of the others, the 2D's place, held so the others make way.
     */
    const choose = (i: number, others: readonly Place[]) => {
      const open = (places[i] ?? [])
        .filter((place) => others.every((other) => apart(place, other)))
        .sort((a, b) => a.d - b.d);
      return (
        open.find((place) => place.score >= ink) ??
        open[0] ??
        (own ? roomiest(places[i] ?? [], others) : undefined) ??
        places[i]?.[0]
      );
    };
    /**
     * On `/`, where no place keeps the room from every other number, the one with the most (where
     * two numbers on overlapping lines stand furthest apart), so a crowded stern spreads its
     * numbers rather than setting them touching.
     */
    const roomiest = (list: readonly Place[], others: readonly Place[]) => {
      let best: Place | undefined;
      let most = Number.NEGATIVE_INFINITY;
      for (const place of list) {
        const r = Math.min(0, ...others.map((other) => room(place, other)));
        if (r > most) [best, most] = [place, r];
      }
      return best;
    };
    // The hardest first, the planks whose clearest place is least clear (the keel's and the
    // stern's), so the roomier ones make way; then each again with all the others set.
    const hardest = (i: number) =>
      Math.max(...(places[i] ?? []).map((place) => place.score));
    const order = spots
      .map((_, i) => i)
      .sort((a, b) => hardest(a) - hardest(b));
    const chosen: (Place | undefined)[] = spots.map(() => undefined);
    const boxes = () =>
      chosen.filter((place): place is Place => Boolean(place));
    for (const i of order) chosen[i] = choose(i, boxes());
    for (let pass = 0; pass < 2; pass++) {
      for (const i of order) {
        const mine = chosen[i];
        chosen[i] = undefined;
        chosen[i] = choose(i, boxes()) ?? mine;
      }
    }
    // On `/`, numbers the passes leave meeting choose again together with every number whose
    // places reach theirs: each in turn its nearest place apart from those set, clear of the
    // lines first, backing up where none is, for a bounded number of tries. The passes move one
    // number at a time: at 1366 x 625, once sprint 112 seated, 112 fits under the stern only with
    // 108 and 100 both moved (.crew/sprint/112/).
    if (own) {
      const reach = (i: number) => {
        const all = (places[i] ?? []).flatMap((p) =>
          p.lead ? [p.box, p.lead] : [p.box],
        );
        return {
          l: Math.min(...all.map((b) => b.l)),
          r: Math.max(...all.map((b) => b.r)),
          t: Math.min(...all.map((b) => b.t)),
          b: Math.max(...all.map((b) => b.b)),
        };
      };
      const set = order.filter((i) => {
        const mine = chosen[i];
        return chosen.some(
          (other, j) => mine && other && j !== i && !apart(mine, other),
        );
      });
      for (const i of order)
        if (
          !set.includes(i) &&
          set.some(
            (j) =>
              sideways(reach(i), reach(j)) < 16 &&
              down(reach(i), reach(j)) < 16,
          )
        )
          set.push(i);
      const held = chosen.map((place, i) =>
        set.includes(i) ? undefined : place,
      );
      let tries = 4000;
      const setFrom = (k: number): boolean => {
        const i = set[k];
        if (i === undefined) return true;
        const others = held.filter((place): place is Place => Boolean(place));
        for (const place of [...(places[i] ?? [])].sort(
          (a, b) =>
            Number(b.score >= ink) - Number(a.score >= ink) || a.d - b.d,
        )) {
          if (--tries < 0) break;
          if (!others.every((other) => apart(place, other))) continue;
          held[i] = place;
          if (setFrom(k + 1)) return true;
        }
        held[i] = undefined;
        return false;
      };
      if (set.length && setFrom(0)) for (const i of set) chosen[i] = held[i];
    }
    return {
      xs: spots.map((spot, i) => chosen[i]?.x ?? spot.anchor[0]),
      /** How clear each chosen place is of the lines, and none where it meets another number. */
      scores: spots.map((_, i) => {
        const mine = chosen[i];
        if (!mine) return Number.NEGATIVE_INFINITY;
        const others = chosen.filter((place, j) => place && j !== i);
        return others.every((other) => !other || apart(mine, other))
          ? mine.score
          : Number.NEGATIVE_INFINITY;
      }),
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
      /** How low on the canvas a number may reach, in CSS px: past it, the page clips it. */
      bottom = Number.POSITIVE_INFINITY,
      /** How far the canvas's left edge stands past the page's pixel grid, in CSS px. */
      grid = 0,
      /** The loft's clock, ms since its start and its length, while it plays: the marks' fades. */
      clock: readonly [number, number] | null = null,
      /** Whether the marks may show: no mark while a replay letters older planks (`/`'s moment). */
      signed = true,
      /**
       * The plank whose face is open, by its number: its number stands alone, as the stylesheet
       * hides its mark (app/globals.css, "The makers"), so the open seat's box rings the figures.
       */
      open: string | null = null,
    ) {
      if (!shown) return this.clear();
      floor = bottom;
      corner = origin;
      phase = grid;
      scale = k;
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
      if (e === 0) {
        firsts = labels.map((label) =>
          moved(label) ? boxMiddle(label) : null,
        );
        starts = [];
        // The marks frame 1 shows, the 2D's, before any is the chunk's.
        twos = labels.map(
          ({ span }) =>
            own &&
            Boolean(span.dataset.drawn) &&
            getComputedStyle(span, "::after").display !== "none",
        );
      } else if (firsts.length) {
        starts = labels.map((label, i) => {
          const [from, own] = [firsts[i], firsts[i] && boxMiddle(label)];
          if (!from || !own) return null;
          const [dx, dy] = [from[0] - own[0], from[1] - own[1]];
          return Math.hypot(dx, dy) > 0.5 ? ([dx, dy] as const) : null;
        });
        firsts = [];
      }
      // The hull's lowest edge at this frame and its topmost ink, read once and only for a number
      // crossing it (data-led).
      let sole: Map<number, number> | undefined;
      let crown: Map<number, number> | undefined;
      labels.forEach((label, i) => {
        const [ax] = label.anchor;
        // A span the 2D hangs below that stays on its plank (no place under the hull) is centred
        // there, as its place was solved: its anchor is its top.
        const hang =
          own && label.below && label.lead === undefined
            ? (heights[i] ?? 0) / 2
            : 0;
        const at = (t: number): Point => {
          if (label.lead === "in") {
            return inAt(i, loft, now[i] ?? label.into[0], t);
          }
          const [x, y] = pointAt(i, loft, ax + ((now[i] ?? ax) - ax) * t, t).at;
          return [x, y - hang];
        };
        let [px, py] = at(e);
        // At rest a number straight under its leader stands on the leader's pixel: the leader is
        // drawn on the page pixel its plank's point falls in (mount.ts, leadersAt), and the number
        // rounds to it, so the two meet within half a pixel. Rounded each from its own point, a
        // leader stood 1.1 px off 119's middle at 1366 x 625, and B3.16 found none
        // (.crew/sprint/124/). The leader keeps its own place, clear of the station lines.
        label.across = undefined;
        const via = label.lead === "below" && label.via;
        if (e >= 1 && via && !via.dotted) {
          label.across = paintedX(loft.screen([via.top], e)[0]?.[0] ?? px);
          px = label.across + (label.end ? (widths[i] ?? 0) / 2 : 0);
        }
        // A mark rides with its number (sprint 125, direction.md 3): the number's own middle rides
        // from where the 2D set it to where the 3D does, and the span's box, whose middle `px` is,
        // takes half the names more while they are laid out, so their coming and going moves no
        // figure. A mark only the 2D shows fades over the loft's first MARK_FADE ms, one only the
        // 3D shows over its last; none shows on the boxed plank, the open one, or while a replay
        // letters older planks.
        const { mark } = label;
        let signing = false;
        if (mark && e > 0) {
          const [two, three] = [twos[i] ?? false, signs[i] ?? false];
          const [t, length] = clock ?? [0, 0];
          const fade =
            e >= 1 || !clock
              ? Number(three)
              : two && three
                ? 1
                : two
                  ? 1 - t / MARK_FADE
                  : three
                    ? (t - length + MARK_FADE) / MARK_FADE
                    : 0;
          signing =
            signed &&
            fade > 0 &&
            !label.span.hasAttribute("data-boxed") &&
            label.span.dataset.n !== open;
          px +=
            (mark.w / 2) *
            (Number(signing) - (Number(two) * (1 - e) + Number(three) * e));
          label.span.style.setProperty("--mark", `${Math.min(1, fade)}`);
        }
        if (mark || label.span.hasAttribute("data-signed"))
          label.span.toggleAttribute("data-signed", signing);
        // The span's own place on the canvas, which lies on the drawing's box: frame 1's point.
        const [x0, y0] = [
          origin[0] + label.share[0] * BW * k,
          origin[1] + label.share[1] * BH * k,
        ];
        // A number frame 1 set elsewhere rides from there (`starts`) once the loft moves.
        const [sx, sy] = e > 0 ? (starts[i] ?? [0, 0]) : [0, 0];
        // On `/` every number rides, and its frame-1 point (the near side's depth under the
        // camera, the middle of its plank's band where the 2D sets it off the middle) can stand a
        // pixel off its span's own place: "79" rose 1 px at frame 1 at 1440 (B3.1). That miss is
        // taken out of the move as it goes, so frame 1 moves no number and the rest frame is the
        // settled place.
        const [fx, fy] = own && e < 1 ? at(0) : [x0, y0];
        const [gx, gy] = [
          snap(px - x0 + (sx - (fx - x0)) * (1 - e)),
          snap(py - y0 + (sy - (fy - y0)) * (1 - e)),
        ];
        const { style } = label.span;
        style.setProperty("--ghost-x", `${gx}px`);
        style.setProperty("--ghost-y", `${gy}px`);
        // On `/` a number on the film says so (data-led), and keeps the film's ink where its
        // plank's wash would give it the plank's (.crew/sprint/102/decisions.md, 4; app/globals.css).
        // Frame 1 is the drawing's own. A number frame 1 and the rest set on the same ground keeps
        // it; one that crosses the hull's outline in the loft takes the film's ink while its box's
        // middle is under the hull's lowest edge at its column, as the pose sets it, so its ink
        // changes as it crosses (Iris's ruling 5.3, read by frames: no one progress of the move
        // does, since at 1024 x 768 97 is wholly on the film before 94 leaves its plank).
        if (own) {
          const film = leads(label);
          const first = label.below || label.end || Boolean(starts[i]);
          let led = film;
          if (e < 1 && film !== first) {
            const [w, h] = [widths[i] ?? 0, heights[i] ?? 0];
            const cx = Math.round(x0 + gx - (label.end ? w / 2 : 0));
            const cy = y0 + gy + (label.below ? h / 2 : 0);
            // One led out over the sheer is on the film while over the hull's topmost ink.
            const up = label.via?.over;
            if (up) crown ??= crownOf(loft, e);
            else sole ??= soleOf(loft, e);
            const edge = (up ? crown : sole) ?? new Map<number, number>();
            let y = up ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
            for (let column = cx - CROSS; column <= cx + CROSS; column++) {
              y = (up ? Math.min : Math.max)(y, edge.get(column) ?? y);
            }
            led = up ? cy < y : cy > y;
          }
          label.span.toggleAttribute("data-led", e > 0 && led);
        }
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
     * model's frame: none at frame 1, since the 2D draws its own, and none below 768 px. One
     * straight down to its number carries, at rest, the place across its number rounded to (`x`).
     */
    leaders(e: number, shown: boolean) {
      if (!shown || e <= 0) return [];
      return labels
        .filter((label) => leads(label) && label.seat)
        .map((label) => ({
          seat: label.seat ?? "",
          points: leaderAt(label, e),
          x: label.across,
          // A dotted number's dot, its leader's top, at its size in CSS px.
          dot:
            label.disc && label.via?.dotted
              ? { at: label.via.top, r: label.disc * scale }
              : null,
        }));
    },
    /** Every number back at its place in the drawing. */
    clear() {
      for (const { span } of labels) {
        for (const name of [
          "--ghost-x",
          "--ghost-y",
          "--dot-x",
          "--dot-y",
          "--mark",
        ]) {
          span.style.removeProperty(name);
        }
        span.removeAttribute("data-led");
        span.removeAttribute("data-signed");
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
