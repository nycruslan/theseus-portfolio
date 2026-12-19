// Hc, the unloft (.crew/sprint/121/contract.md; Iris, .crew/sprint/121/direction.md), no three.js:
// a seat's plank in its own frame and developed flat, and every look of the unloft as a function
// of one clock, `u`, from 0 on its seat to 1 laid in the face's column. The put-back runs the same
// clock down, so a reversal turns it round where it stands and two motions never stack.
// lib/model/stage.ts draws the flyer by it; lib/model/mount.ts runs the clock and the page's layers.

import { develop, laidOf, type P2, type P3 } from "@/lib/develop";
import type { seatPiece, Vec3 } from "./hull";

/** The unloft's and the put-back's lengths, and Calm's fade, in ms (direction.md 1, 2 and 6). */
export const OUT_MS = 700;
export const HOME_MS = 500;
export const FADE_MS = 200;
/** The film the open face lays over the ship: Hb1's veil, in the canvas. */
export const FILM = 0.55;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const share = (u: number, a: number, b: number) => clamp((u - a) / (b - a));
export const outCubic = (v: number) => 1 - (1 - v) ** 3;
export const inOut = (v: number) =>
  v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2;
const smooth = (v: number) => v * v * (3 - 2 * v);

/**
 * The unloft at `u` (direction.md 1's table, in shares of its 700 ms): the closed face going, the
 * film, the lift (a share of its 8 hull units), the half turn about the chord, the travel to the
 * column, the flatten, the open face's words, and how much of the hull's perspective it keeps,
 * all gone before the turn starts.
 */
export function unloftAt(u: number) {
  return {
    closed: 1 - share(u, 0, 0.171),
    film: FILM * outCubic(share(u, 0, 0.343)),
    lift: outCubic(share(u, 0, 0.257)),
    turn: inOut(share(u, 0.143, 0.657)),
    travel: inOut(share(u, 0.143, 1)),
    lay: smooth(share(u, 0.371, 0.914)),
    words: share(u, 0.771, 1),
    keep: 1 - share(u, 0, 0.143),
  };
}

/** A seat's near-side plank (lib/model/hull.ts, `seatPiece`). */
type Piece = ReturnType<typeof seatPiece>;

const sub = (a: P3, b: P3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: P3): Vec3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const mid = (a: P3, b: P3): Vec3 => [
  (a[0] + b[0]) / 2,
  (a[1] + b[1]) / 2,
  (a[2] + b[2]) / 2,
];

/**
 * A seat's plank in its own frame (direction.md 1, "The plank in flight"): about its chord's middle,
 * the chord stern-end middle to bow-end middle (x), toward its top seam across it (y) and out of the
 * hull (z), the frame's axes in the model's frame (`basis`); its vertices in that frame, and
 * developed flat in it (`board`), by `develop` run on the piece's own stations and rows, its chord
 * level, so the flatten never collapses the plank through its middle. `box` is the board's extent,
 * which lands in the face's column.
 */
export function boardOf(piece: Piece, rows: number) {
  const { position, normal } = piece;
  const count = position.length / 3;
  const at = (v: number): P3 => [
    position[3 * v] ?? 0,
    position[3 * v + 1] ?? 0,
    position[3 * v + 2] ?? 0,
  ];
  const grid: P3[][] = [];
  for (let v = 0; v < count; v++) {
    const station = Math.floor(v / (rows + 1));
    const points = grid[station] ?? [];
    points.push(at(v));
    grid[station] = points;
  }
  const end = (station: P3[]) => mid(station[0] as P3, station[rows] as P3);
  const stern = end(grid[0] as P3[]);
  const bow = end(grid.at(-1) as P3[]);
  const centre = mid(stern, bow);
  const x = unit(sub(bow, stern));
  // Out of the hull: the piece's mean normal, square to its chord.
  const mean = [0, 1, 2].map((k) =>
    normal.reduce((sum, v, i) => (i % 3 === k ? sum + v : sum), 0),
  ) as unknown as Vec3;
  const across = dot(mean, x);
  const z = unit([
    mean[0] - across * x[0],
    mean[1] - across * x[1],
    mean[2] - across * x[2],
  ]);
  const y: Vec3 = [
    z[1] * x[2] - z[2] * x[1],
    z[2] * x[0] - z[0] * x[2],
    z[0] * x[1] - z[1] * x[0],
  ];
  const own = new Float32Array(count * 3);
  const turned = new Float32Array(count * 3);
  for (let v = 0; v < count; v++) {
    const d = sub(at(v), centre);
    const n: P3 = [
      normal[3 * v] ?? 0,
      normal[3 * v + 1] ?? 0,
      normal[3 * v + 2] ?? 0,
    ];
    own.set([dot(d, x), dot(d, y), dot(d, z)], 3 * v);
    turned.set([dot(n, x), dot(n, y), dot(n, z)], 3 * v);
  }
  // `laidOf` sets the stern end's middle at the origin and the bow end's on the x axis, y toward
  // the top seam: the chord's middle is half the bow end's x along.
  const laid = laidOf(develop(grid)).flat();
  const half = ((laid.at(-1) as P2)[0] + (laid.at(-1 - rows) as P2)[0]) / 4;
  const board = new Float32Array(laid.flatMap(([a, b]) => [a - half, b]));
  const box = [Infinity, -Infinity, Infinity, -Infinity];
  laid.forEach(([a, b]) => {
    box[0] = Math.min(box[0] ?? 0, a - half);
    box[1] = Math.max(box[1] ?? 0, a - half);
    box[2] = Math.min(box[2] ?? 0, b);
    box[3] = Math.max(box[3] ?? 0, b);
  });
  return {
    board: { ...piece, position: own, normal: turned, board },
    centre,
    basis: [x, y, z] as const,
    chord: [Math.hypot(...sub(bow, stern)), 2 * half] as const,
    box: box as [number, number, number, number],
  };
}
