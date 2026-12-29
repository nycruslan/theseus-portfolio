// The full hull as plain arrays (.crew/sprint/24/spike/scene/hull-mesh.js, ported): both halves of
// lib/half-model.ts's planks, the deck and the transom, the seams and the outline. No three.js
// here: lib/model/stage.ts wraps the arrays. The planks are the 22 of lib/hull-layouts.ts, which
// draws nothing, so the 3D chunk doesn't pull in the SVG drawing (contract, build note 8).
//
// Hull units as in lib/half-model.ts (x from the stern, y down from the bow tip, z the
// half-breadth), mapped to the model's own frame: centred on the profile's box, y up, z out of the
// page.

import {
  BUTTS,
  ends,
  HEIGHT,
  halfBreadth,
  LENGTH,
  profile,
  seamDepth,
  sheer,
} from "@/lib/half-model";
import { PLANKS, type Plank } from "@/lib/hull-layouts";
import { KEEL_TIMBER } from "@/lib/keel-timber";

export type Vec3 = [number, number, number];

/** A level of detail: stations along the whole length (cosine-spaced) and rows across each lift. */
export type Level = { stations: number; rows: number };

/**
 * S2's two levels (.crew/sprint/26/contract.md, "Quality"): the desktop's from 768 px, about 25,000
 * triangles a frame with the lines; the phone's below, about a quarter of that. The level follows
 * the drawing shown, never the device.
 */
export const DESKTOP: Level = { stations: 120, rows: 8 };
export const PHONE: Level = { stations: 56, rows: 4 };
/**
 * The ghost's pick hull (.crew/sprint/33/spike-pixel.md, section 3): never drawn. Every level's
 * stations include each plank's ends and its rows its seams, so its plank edges are the drawn
 * hull's; only the curve between them is coarser.
 */
export const PICK: Level = { stations: 24, rows: 2 };
/**
 * The Log's two hulls in one canvas (.crew/sprint/55/contract.md, call 2; spike-pixel.md, section
 * 2): both drop to these from 768 px and below, so the pair is at most 26,619 and 10,499 triangles
 * against 30,000 and 12,000. `/` keeps DESKTOP and PHONE.
 */
export const YARD_DESKTOP: Level = { stations: 72, rows: 6 };
export const YARD_PHONE: Level = { stations: 40, rows: 3 };
/** On the Log a far side's plank takes its slot + SIDE, so either side can change alone. */
export const SIDE = 32;

/** The state lookup's slot for the deck and the transom, after the 22 planks: always card. */
export const DECK = PLANKS.length;

/** The model's frame: centred on the profile's box, y up. */
const toLocal = (x: number, y: number, z: number): Vec3 => [
  x - LENGTH / 2,
  HEIGHT / 2 - y,
  z,
];

/** A plank's depth at station x, top and bottom, or null where it has none. */
export const bandAt = (plank: Plank, x: number): [number, number] | null => {
  const top = Math.max(plank.yTop, sheer(x));
  const bottom = Math.min(plank.yBot, profile(x));
  return bottom - top > 0.05 ? [top, bottom] : null;
};

const LIFT_DEPTH = seamDepth(1) - seamDepth(0);

/**
 * A plank's body, stern to bow, as the 2D finds it (`plankBody` in lib/lines-plan.ts): where it is
 * nearly a whole lift deep, or nearly as deep as it ever gets, for one the stem, stern or keel cuts.
 * Its number is set in it, and the pencil's copper tip runs along it.
 */
export function plankBody(plank: Plank): [number, number] | null {
  const stations = Array.from({ length: 49 }, (_, i) => {
    const x = plank.x0 + ((plank.x1 - plank.x0) * i) / 48;
    const band = bandAt(plank, x);
    return { x, depth: band ? band[1] - band[0] : 0 };
  });
  const deepest = Math.max(...stations.map((station) => station.depth));
  const deep = stations.filter(
    (station) => station.depth >= 0.9 * Math.min(deepest, LIFT_DEPTH),
  );
  const [first, last] = [deep[0]?.x, deep.at(-1)?.x];
  return first === undefined || last === undefined ? null : [first, last];
}

const spaced = (a: number, b: number, n: number) =>
  Array.from(
    { length: n + 1 },
    (_, i) => a + (b - a) * (0.5 - 0.5 * Math.cos((Math.PI * i) / n)),
  );

/** The stations inside (x0, x1), with both ends. */
const stationsIn = (stations: number[], x0: number, x1: number) => [
  x0,
  ...stations.filter((x) => x > x0 + 0.05 && x < x1 - 0.05),
  x1,
];

/** A point on one side of the hull (side 1 or -1) and its outward normal, in the model's frame. */
function surface(x: number, y: number, side: number) {
  const at = (u: number, v: number) => toLocal(u, v, side * halfBreadth(u, v));
  const p = at(x, y);
  const h = 0.02;
  const [xa, xb, ya, yb] = [
    at(x - h, y),
    at(x + h, y),
    at(x, y - h),
    at(x, y + h),
  ];
  const [dx0, dx1, dx2] = [xb[0] - xa[0], xb[1] - xa[1], xb[2] - xa[2]];
  const [dy0, dy1, dy2] = [yb[0] - ya[0], yb[1] - ya[1], yb[2] - ya[2]];
  let n: Vec3 = [
    dx1 * dy2 - dx2 * dy1,
    dx2 * dy0 - dx0 * dy2,
    dx0 * dy1 - dx1 * dy0,
  ];
  const len = Math.hypot(...n) || 1;
  const flip = n[2] * side < 0 ? -1 : 1;
  n = [(flip * n[0]) / len, (flip * n[1]) / len, (flip * n[2]) / len];
  return { p, n };
}

/** A vertex that isn't on a plank's near side: the far side, the deck, the transom. */
const NO_EDGE = [-1, -1, -1, -1] as const;

/**
 * The card mesh as it grows: positions, normals, each vertex's state slot, the indices, and for a
 * plank's near side each vertex's distance in hull units from the plank's stern and bow ends and
 * its top and bottom seams (NO_EDGE elsewhere), so a shader can draw a rim at a constant width on
 * screen inside the plank's seams, wherever it lies (.crew/sprint/107/contract.md, "The marked
 * still").
 */
class Card {
  position: number[] = [];
  normal: number[] = [];
  slot: number[] = [];
  edge: number[] = [];
  index: number[] = [];

  get count() {
    return this.position.length / 3;
  }

  vertex(p: Vec3, n: Vec3, slot: number, edge: readonly number[] = NO_EDGE) {
    this.position.push(...p);
    this.normal.push(...n);
    this.slot.push(slot);
    this.edge.push(...edge);
  }
}

/**
 * A plank's band at each of its stations. Where a lift runs out against the stem, the counter or
 * the keel its band closes to a point: keep that point, or the card stops a station short and
 * leaves a notch in the silhouette (S4).
 */
function plankStations(plank: Plank, stations: number[]) {
  const band = (x: number): [number, number] | null => {
    const open = bandAt(plank, x);
    if (open || (x !== plank.x0 && x !== plank.x1)) return open;
    const y = Math.min(Math.max(plank.yTop, sheer(x)), profile(x));
    return [y, y];
  };
  const xs = stationsIn(stations, plank.x0, plank.x1).filter((x) => band(x));
  return { band, xs };
}

/**
 * One plank, on the sides given (both on the sheet), into the card mesh with its slot; on the Log,
 * with `far`, the far side's slot is `slot + far`, and `ranges` takes each side's run of indices.
 */
function plankMesh(
  card: Card,
  plank: Plank,
  slot: number,
  stations: number[],
  rows: number,
  sides: readonly number[],
  far = 0,
  ranges?: Map<number, [number, number]>,
) {
  const { band, xs } = plankStations(plank, stations);
  for (const side of sides) {
    const base = card.count;
    const start = card.index.length;
    const own = side === 1 ? slot : slot + far;
    for (const x of xs) {
      const [top, bottom] = band(x) ?? [0, 0];
      for (let j = 0; j <= rows; j++) {
        const y = top + ((bottom - top) * j) / rows;
        const { p, n } = surface(x, y, side);
        card.vertex(
          p,
          n,
          own,
          side === 1
            ? [x - plank.x0, plank.x1 - x, y - top, bottom - y]
            : NO_EDGE,
        );
      }
    }
    // Front faces point out of the hull on either side, so back faces can be culled.
    for (let i = 0; i < xs.length - 1; i++) {
      for (let j = 0; j < rows; j++) {
        const a = base + i * (rows + 1) + j;
        const b = a + rows + 1;
        const [c, d] = [a + 1, b + 1];
        if (side === 1) card.index.push(a, c, b, c, d, b);
        else card.index.push(a, b, c, c, b, d);
      }
    }
    ranges?.set(own, [start, card.index.length - start]);
  }
}

const deckBreadth = (x: number) =>
  profile(x) - sheer(x) > 0 ? halfBreadth(x, sheer(x)) : 0;

/** The transom's rows, from the sheer to the keel at the stern. */
const transomRows = (rows: number) => {
  const [top, bottom] = [sheer(0), profile(0)];
  return Array.from(
    { length: rows * 2 + 1 },
    (_, i) => top + ((bottom - top) * i) / (rows * 2),
  );
};

/** The deck and the transom into the card mesh: they close the model's top and stern. */
function deckMesh(card: Card, stations: number[], rows: number) {
  const base = card.count;
  stations.forEach((x, i) => {
    const y = sheer(x);
    const z = deckBreadth(x);
    // The deck follows the sheer: its normal leans with the sheer's slope.
    const slope = sheer(x + 0.5) - sheer(x - 0.5);
    const len = Math.hypot(slope, 1);
    const n: Vec3 = [slope / len, 1 / len, 0];
    card.vertex(toLocal(x, y, -z), n, DECK);
    card.vertex(toLocal(x, y, z), n, DECK);
    if (i > 0) {
      const a = base + (i - 1) * 2;
      card.index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  const ys = transomRows(rows);
  const ring = [
    ...ys.map((y) => toLocal(0, y, halfBreadth(0, y))),
    ...ys
      .slice(0, -1)
      .reverse()
      .map((y) => toLocal(0, y, -halfBreadth(0, y))),
  ];
  const aft: Vec3 = [-1, 0, 0];
  const centre = card.count;
  card.vertex(toLocal(0, (sheer(0) + profile(0)) / 2, 0), aft, DECK);
  for (const p of ring) card.vertex(p, aft, DECK);
  for (let i = 1; i < ring.length; i++)
    card.index.push(centre, centre + i + 1, centre + i);
  card.index.push(centre, centre + 1, centre + ring.length);
}

/**
 * `/`'s keel (Vb, .crew/sprint/133/contract.md, VB2; decision 7): the near side from the sheer to
 * the keel line along the keel's run (lib/keel-timber.ts) and 20 units past each end, twice, into
 * the card's vertices, its triangles returned apart, so /crew's card, which shares the hull, never
 * draws them. The card's shader moves each copy's keel line down the screen, square to it, the
 * ink's by the timber's depth and the lit edge's by its 1 px, both by the outline's half stroke
 * besides, its sheer staying put, and lays the copies behind all the card and the lines draw, the
 * lit edge's in front of the ink's: what shows is the timber hanging under the hull's lowest ink,
 * which along the run is the keel line from frame 1 to rest (0.06 px off the card's at 1440),
 * its first px lit (stage.ts). Each vertex's edge is -2, its copy, 1 on the keel line, and the
 * keel line's rise, the tangent the shader turns square. A hair inboard, so a press picks the
 * plank in front.
 */
function keelMesh(card: Card, stations: number[]) {
  const index: number[] = [];
  const xs = stations.filter(
    (x) => x > KEEL_TIMBER.aft - 20 && x < KEEL_TIMBER.fore + 20,
  );
  for (const copy of [0, 1]) {
    const base = card.count;
    xs.forEach((x, i) => {
      for (const row of [0, 1]) {
        card.vertex(
          nearSide(x, row ? profile(x) : sheer(x), -0.05),
          [0, 0, 1],
          DECK,
          [-2, copy, row, profile(x - 0.5) - profile(x + 0.5)],
        );
      }
      // Wound as the near side's planks are, so its front faces are theirs.
      const a = base + 2 * i;
      if (i) index.push(a - 2, a - 1, a, a - 1, a + 1, a);
    });
  }
  return new Uint16Array(index);
}

/** A polyline as segment pairs, for one batch of fat lines. */
const segments = (points: Vec3[], out: number[]) => {
  for (let i = 0; i < points.length - 1; i++) {
    out.push(...(points[i] as Vec3), ...(points[i + 1] as Vec3));
  }
};

/** A plank's lift, k in "k.j". */
const lift = (plank: Plank) => Number(plank.id.split(".")[0]);

/**
 * The seams between lifts and the butts between planks, both sides: the ink the drawing gives
 * every plank's edge. On the surface itself: the card's polygon offset lets them win the depth
 * test, where a lift along the normal would move the lower seams down in the side view (S4).
 */
function seamLines(
  stations: number[],
  rows: number,
  seats?: ReadonlySet<string>,
) {
  const out: number[] = [];
  const on = (x: number, y: number, side: number) => surface(x, y, side).p;
  // The ghost's seats: seam k runs only beside a plank it has, from that plank's butt to its butt,
  // so a gap leaves none. Whole station spans would run a seam past a plank's end into the gap
  // beside it, 2 to 3 px at 1440, off the 2D's edge (B5.18 on a partial step). With every seat,
  // the one run is the whole seam, drawn as the sheet draws it.
  const runs = (k: number, a: number, b: number) => {
    if (!seats) return [[a, b]];
    const spans = PLANKS.filter(
      (plank) =>
        seats.has(plank.id) && (lift(plank) === k - 1 || lift(plank) === k),
    )
      .map((plank) => [Math.max(plank.x0, a), Math.min(plank.x1, b)])
      .filter(([x0 = 0, x1 = 0]) => x1 > x0)
      .sort((p, q) => (p[0] ?? 0) - (q[0] ?? 0));
    const joined: number[][] = [];
    for (const [x0 = 0, x1 = 0] of spans) {
      const last = joined.at(-1);
      if (last && x0 <= (last[1] ?? 0)) last[1] = Math.max(last[1] ?? 0, x1);
      else joined.push([x0, x1]);
    }
    return joined;
  };
  for (let k = 1; k < BUTTS.length; k++) {
    const y = seamDepth(k);
    const [a, b] = ends(y);
    for (const side of [1, -1]) {
      for (const [x0 = 0, x1 = 0] of runs(k, a, b)) {
        segments(
          stationsIn(stations, x0, x1).map((x) => on(x, y, side)),
          out,
        );
      }
    }
  }
  PLANKS.forEach((plank, i) => {
    const previous = PLANKS[i - 1];
    if (!previous || lift(previous) !== lift(plank)) return;
    if (seats && !seats.has(plank.id) && !seats.has(previous.id)) return;
    const band = bandAt(plank, plank.x0);
    if (!band) return;
    const ys = Array.from(
      { length: rows + 1 },
      (_, j) => band[0] + ((band[1] - band[0]) * j) / rows,
    );
    for (const side of [1, -1])
      segments(
        ys.map((y) => on(plank.x0, y, side)),
        out,
      );
  });
  return new Float32Array(out);
}

/** The outline in heavier ink: the sheer on both sides, the stem and keel, the transom. */
function outlineLines(stations: number[], rows: number) {
  const out: number[] = [];
  const deck = stations.filter((x) => deckBreadth(x) > 0 || x >= LENGTH);
  for (const side of [1, -1]) {
    segments(
      deck.map((x) => toLocal(x, sheer(x), side * (deckBreadth(x) + 0.4))),
      out,
    );
  }
  segments(
    stations.map((x) => toLocal(x, profile(x), 0)),
    out,
  );
  const ys = transomRows(rows);
  for (const side of [1, -1]) {
    segments(
      ys.map((y) => toLocal(0, y, side * halfBreadth(0, y))),
      out,
    );
  }
  return new Float32Array(out);
}

/** The silhouette's skeleton: what framing the model needs, without reading the GPU. */
function skeleton() {
  const out: Vec3[] = [];
  for (const x of spaced(0, LENGTH, 48)) {
    const z = deckBreadth(x);
    out.push(toLocal(x, sheer(x), z), toLocal(x, sheer(x), -z));
    out.push(toLocal(x, profile(x), 0));
    // The turn of the bilge, where the side stands out furthest below the sheer at three-quarters.
    const mid = (sheer(x) + profile(x)) / 2;
    out.push(
      toLocal(x, mid, halfBreadth(x, mid)),
      toLocal(x, mid, -halfBreadth(x, mid)),
    );
  }
  return out;
}

/**
 * One plank's four edges on one side, as segment pairs: the ghost's ink mark for a record's plank or
 * the one under the pointer (.crew/sprint/33/notes-iris.md, section 4), as the 2D ghost strokes a
 * plank path.
 */
export function plankEdges(
  { stations: count, rows }: Level,
  id: string,
  side: number,
) {
  const plank = PLANKS.find((candidate) => candidate.id === id);
  if (!plank) return new Float32Array(0);
  const out: number[] = [];
  const on = (x: number, y: number) => surface(x, y, side).p;
  const { band, xs } = plankStations(plank, stationsAt(count));
  const bands: [number, number][] = xs.map((x) => band(x) ?? [0, 0]);
  segments(
    xs.map((x, i) => on(x, bands[i]?.[0] ?? 0)),
    out,
  );
  segments(
    xs.map((x, i) => on(x, bands[i]?.[1] ?? 0)),
    out,
  );
  // The butts: the plank's two ends, where it has depth there.
  for (const i of [0, xs.length - 1]) {
    const x = xs[i];
    const [top, bottom] = bands[i] ?? [0, 0];
    if (x === undefined || bottom - top < 0.05) continue;
    segments(
      Array.from({ length: rows + 1 }, (_, j) =>
        on(x, top + ((bottom - top) * j) / rows),
      ),
      out,
    );
  }
  return new Float32Array(out);
}

/**
 * A point on the hull's near side (z > 0, toward the camera at every pose of the ghost's move),
 * `out` hull units off it, in the model's frame; aft of the stern, on the transom's breadth.
 */
export const nearSide = (x: number, y: number, out = 0): Vec3 =>
  toLocal(x, y, halfBreadth(Math.min(Math.max(x, 0), LENGTH), y) + out);

/**
 * A plank's near-side outline as one closed polygon in the model's frame, its top edge stern to bow
 * and its lower edge back: what a flying plank hides of the numbers under it (press-iris.md, 7).
 */
export function plankOutline({ stations: count }: Level, id: string): Vec3[] {
  const plank = PLANKS.find((candidate) => candidate.id === id);
  if (!plank) return [];
  const { band, xs } = plankStations(plank, stationsAt(count));
  const on = (x: number, y: number) => surface(x, y, 1).p;
  const edge = (end: 0 | 1) => xs.map((x) => on(x, band(x)?.[end] ?? 0));
  return [...edge(0), ...edge(1).reverse()];
}

/**
 * A seat's near-side plank as the press moves it (.crew/sprint/55/press-iris.md, section 4): its
 * middle, on its body's middle station at mid-depth, and the outward normal there, the line it
 * lifts along, in the model's frame.
 */
export function seatFrame(id: string): { centre: Vec3; normal: Vec3 } {
  const plank = PLANKS.find((candidate) => candidate.id === id);
  const body = plank && plankBody(plank);
  const x = body ? (body[0] + body[1]) / 2 : LENGTH / 2;
  const band = plank ? bandAt(plank, x) : null;
  const y = band ? (band[0] + band[1]) / 2 : HEIGHT / 2;
  const { p, n } = surface(x, y, 1);
  return { centre: p, normal: n };
}

/**
 * One seat's near-side plank as the card draws it at a level, alone (.crew/sprint/103/contract.md,
 * "The moment's beats"): its positions and normals, its triangles, and for each vertex its distance
 * in hull units from the plank's stern and bow ends and its top and bottom seams, so a shader can
 * ink its edges at a constant width on screen wherever it flies, in its own draw.
 */
export function seatPiece({ stations: count, rows }: Level, id: string) {
  const plank = PLANKS.find((candidate) => candidate.id === id);
  const card = new Card();
  if (plank) plankMesh(card, plank, 0, stationsAt(count), rows, [1]);
  return {
    position: new Float32Array(card.position),
    normal: new Float32Array(card.normal),
    edge: new Float32Array(card.edge),
    index: new Uint16Array(card.index),
  };
}

/** The ghost's seats: the planks the crew took out. */
export type Ghost = { seats: ReadonlySet<string> };

/**
 * A level's stations: cosine-spaced along the whole length, with every lift's ends among them, so
 * the card and the outline turn the stem and the counter at the same points (S4, rule 2; build
 * note 3).
 */
export function stationsAt(count: number) {
  const liftEnds = Array.from({ length: BUTTS.length - 1 }, (_, k) =>
    ends(seamDepth(k + 1)),
  ).flat();
  return [...spaced(0, LENGTH, count), ...liftEnds].sort((a, b) => a - b);
}

export type Hull = ReturnType<typeof buildHull>;

/**
 * Everything the scene draws. The card is one mesh, every plank, the deck and the transom, with
 * a per-vertex slot into the state lookup (contract, build note 1), so the planks are one draw on
 * every stack (S3), at either level.
 */
export function buildHull({ stations: count, rows }: Level, ghost?: Ghost) {
  const stations = stationsAt(count);
  const card = new Card();
  // The ghost (.crew/sprint/33/notes-iris.md, section 1): the originals the crew took out on both
  // sides, with no deck or transom face. The far side's triangles come first, so the scene draws
  // each side's range once, the far side and then the near (spike-pixel.md, section 2).
  let far = 0;
  let keel = new Uint16Array(0);
  if (ghost) {
    for (const side of [-1, 1]) {
      if (side === 1) far = card.index.length;
      PLANKS.forEach((plank, slot) => {
        if (ghost.seats.has(plank.id)) {
          plankMesh(card, plank, slot, stations, rows, [side]);
        }
      });
    }
  } else {
    PLANKS.forEach((plank, slot) => {
      plankMesh(card, plank, slot, stations, rows, [1, -1]);
    });
    deckMesh(card, stations, rows);
    keel = keelMesh(card, stations);
  }
  return {
    position: new Float32Array(card.position),
    normal: new Float32Array(card.normal),
    slot: new Float32Array(card.slot),
    edge: new Float32Array(card.edge),
    index: new Uint16Array(card.index),
    /** `/`'s keel's triangles, over the card's own vertices (`keelMesh`): none on the ghost. */
    keel,
    /** Where the near side's triangles start in `index`: the ghost's far range is before it. */
    far,
    seams: seamLines(stations, rows, ghost?.seats),
    outline: outlineLines(stations, rows),
    points: skeleton(),
  };
}

/** A line batch's seat tag that is always shown: the Theseus's lines, the outlines, the marks. */
export const ALWAYS = 63;

const slotOf = new Map(PLANKS.map((plank, slot) => [plank.id, slot]));

/**
 * The ghost's seams with every seat built (.crew/sprint/55/contract.md: all 22 ghost seats, gaps
 * hidden by state): each seam is cut at every butt of the lifts on both sides of it, so each run
 * borders one plank above and one below, and each segment carries those two planks' slots (the far
 * side's + SIDE). A segment shows while either plank does, so a gap's seams stop butt to butt, as
 * the 2D's do (sprint 53, `seamLines`).
 */
function taggedSeams(stations: number[], rows: number) {
  const out: number[] = [];
  const tags: number[] = [];
  const on = (x: number, y: number, side: number) => surface(x, y, side).p;
  const push = (points: Vec3[], a: number, b: number) => {
    const before = out.length;
    segments(points, out);
    for (let n = (out.length - before) / 6; n > 0; n--) tags.push(a, b);
  };
  for (let k = 1; k < BUTTS.length; k++) {
    const y = seamDepth(k);
    const [a, b] = ends(y);
    const above = PLANKS.filter((plank) => lift(plank) === k - 1);
    const below = PLANKS.filter((plank) => lift(plank) === k);
    const cuts = [
      ...new Set([
        a,
        b,
        ...[...above, ...below]
          .flatMap((plank) => [plank.x0, plank.x1])
          .filter((x) => x > a && x < b),
      ]),
    ].sort((p, q) => p - q);
    const at = (list: Plank[], x: number) =>
      slotOf.get(
        list.find((plank) => plank.x0 <= x && x <= plank.x1)?.id ?? "",
      );
    for (const side of [1, -1]) {
      const off = side === 1 ? 0 : SIDE;
      for (let i = 1; i < cuts.length; i++) {
        const [x0 = 0, x1 = 0] = [cuts[i - 1], cuts[i]];
        if (x1 - x0 < 1e-6) continue;
        const mid = (x0 + x1) / 2;
        const up = at(above, mid);
        const down = at(below, mid);
        const one = up ?? down;
        const other = down ?? up;
        push(
          stationsIn(stations, x0, x1).map((x) => on(x, y, side)),
          one === undefined ? ALWAYS : one + off,
          other === undefined ? ALWAYS : other + off,
        );
      }
    }
  }
  PLANKS.forEach((plank, i) => {
    const previous = PLANKS[i - 1];
    if (!previous || lift(previous) !== lift(plank)) return;
    const band = bandAt(plank, plank.x0);
    if (!band) return;
    const ys = Array.from(
      { length: rows + 1 },
      (_, j) => band[0] + ((band[1] - band[0]) * j) / rows,
    );
    for (const side of [1, -1]) {
      const off = side === 1 ? 0 : SIDE;
      push(
        ys.map((y) => on(plank.x0, y, side)),
        i - 1 + off,
        i + off,
      );
    }
  });
  return { seams: new Float32Array(out), tags: new Float32Array(tags) };
}

export type Ship = ReturnType<typeof buildShip>;

/**
 * One of the Log's two ships at a level (.crew/sprint/55/contract.md): the Theseus, every plank on
 * both sides with the deck and the transom, as the sheet's card; or the ghost, all 22 seats on
 * both sides with no deck, its far side's triangles first. A far side's plank takes its slot +
 * SIDE, and `ranges` holds each side's run of indices by that slot, so one plank can be drawn
 * alone. The ghost's seams carry their seats (`tags`); the Theseus's are whole.
 */
export function buildShip(
  { stations: count, rows }: Level,
  ship: "theseus" | "ghost",
) {
  const stations = stationsAt(count);
  const card = new Card();
  const ranges = new Map<number, [number, number]>();
  let far = 0;
  if (ship === "ghost") {
    for (const side of [-1, 1]) {
      if (side === 1) far = card.index.length;
      PLANKS.forEach((plank, slot) => {
        plankMesh(card, plank, slot, stations, rows, [side], SIDE, ranges);
      });
    }
  } else {
    PLANKS.forEach((plank, slot) => {
      plankMesh(card, plank, slot, stations, rows, [1, -1], SIDE, ranges);
    });
    deckMesh(card, stations, rows);
  }
  const seams =
    ship === "ghost"
      ? taggedSeams(stations, rows)
      : { seams: seamLines(stations, rows), tags: null };
  return {
    position: new Float32Array(card.position),
    normal: new Float32Array(card.normal),
    slot: new Float32Array(card.slot),
    index: new Uint16Array(card.index),
    far,
    ranges,
    seams: seams.seams,
    tags: seams.tags,
    outline: outlineLines(stations, rows),
    points: skeleton(),
  };
}
