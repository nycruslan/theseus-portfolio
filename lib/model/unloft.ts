// Hc, the unloft (.crew/sprint/121/contract.md; Iris, .crew/sprint/121/direction.md), no three.js:
// a seat's plank in its own frame and developed flat, and every look of the unloft as a function
// of one clock, `u`, from 0 on its seat to 1 laid in the face's column. The put-back runs the same
// clock down, so a reversal turns it round where it stands and two motions never stack.
// lib/model/stage.ts draws the flyer by it; lib/model/mount.ts runs the clock and the page's layers.

import { develop, laidOf, type P2, type P3 } from "@/lib/develop";
import type { seatPiece, Vec3 } from "./hull";
import { clamp, inOut, outCubic, smoothstep } from "./moment";

/** The unloft's and the put-back's lengths, and Calm's fade, in ms (direction.md 1, 2 and 6). */
export const OUT_MS = 700;
export const HOME_MS = 500;
export const FADE_MS = 200;
/** The film the open face lays over the ship: Hb1's veil, in the canvas. */
export const FILM = 0.55;

const share = (u: number, a: number, b: number) => clamp((u - a) / (b - a));

/**
 * The unloft at `u` (direction.md 1's table, in shares of its 700 ms): the film, the lift (a share
 * of its 8 hull units), the half turn about the chord, the travel to the column and the flatten.
 * The page's layers keep the table's other rows on the same clock (lib/model/mount.ts).
 */
export const unloftAt = (u: number) => ({
  film: FILM * outCubic(share(u, 0, 0.343)),
  lift: outCubic(share(u, 0, 0.257)),
  turn: inOut(share(u, 0.357, 0.786)),
  travel: inOut(share(u, 0.143, 1)),
  lay: smoothstep(0.371, 0.914, u),
});

/** A seat's near-side plank (lib/model/hull.ts, `seatPiece`). */
type Piece = ReturnType<typeof seatPiece>;

const sub = (a: P3, b: P3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: P3): Vec3 => {
  const l = Math.hypot(...a);
  return [a[0] / l, a[1] / l, a[2] / l];
};
const mid = (a: P3, b: P3): Vec3 => [
  (a[0] + b[0]) / 2,
  (a[1] + b[1]) / 2,
  (a[2] + b[2]) / 2,
];
/** The `v`th point of a buffer of them. */
const point = (array: Float32Array, v: number) =>
  [...array.subarray(3 * v, 3 * v + 3)] as unknown as Vec3;

/**
 * A seat's plank in its own frame (direction.md 1, "The plank in flight"): about its chord's middle,
 * the chord stern-end middle to bow-end middle (x), toward its top seam across it (y) and out of the
 * hull (z, square to the chord from its middle vertex's normal), the frame's axes in the model's
 * frame (`basis`); its vertices and normals in that frame, and developed flat in it (`board`), by
 * `develop` run on the piece's own stations and rows, its chord level, so the flatten never
 * collapses the plank through its middle. `chord` is its length on its seat and laid flat; `box`
 * the board's extent, which lands in the face's column.
 */
export function boardOf(piece: Piece, rows: number) {
  const { position, normal } = piece;
  const count = position.length / 3;
  const grid = Array.from({ length: count / (rows + 1) }, (_, i) =>
    Array.from({ length: rows + 1 }, (_, j) =>
      point(position, i * (rows + 1) + j),
    ),
  );
  const end = (station: P3[] = []) =>
    mid(station[0] as P3, station[rows] as P3);
  const [stern, bow] = [end(grid[0]), end(grid.at(-1))];
  const centre = mid(stern, bow);
  const x = unit(sub(bow, stern));
  const n = point(normal, count >> 1);
  const along = dot(n, x);
  const z = unit([
    n[0] - along * x[0],
    n[1] - along * x[1],
    n[2] - along * x[2],
  ]);
  const basis: [Vec3, Vec3, Vec3] = [
    x,
    [
      z[1] * x[2] - z[2] * x[1],
      z[2] * x[0] - z[0] * x[2],
      z[0] * x[1] - z[1] * x[0],
    ],
    z,
  ];
  const framed = (array: Float32Array, from: Vec3 = [0, 0, 0]) =>
    array.map((_, i) =>
      dot(sub(point(array, Math.floor(i / 3)), from), basis[i % 3] ?? x),
    );
  // `laidOf` sets the stern end's middle at the origin and the bow end's on the x axis, y toward
  // the top seam: the chord's middle is half the bow end's x along.
  const laid = laidOf(develop(grid)).flat();
  const half = ((laid.at(-1) as P2)[0] + (laid.at(-1 - rows) as P2)[0]) / 4;
  const [a, b] = [laid.map((p) => p[0] - half), laid.map((p) => p[1])];
  return {
    board: {
      ...piece,
      position: framed(position, centre),
      normal: framed(normal),
      board: new Float32Array(a.flatMap((v, i) => [v, b[i] ?? 0])),
    },
    centre,
    basis,
    chord: [Math.hypot(...sub(bow, stern)), 2 * half] as const,
    box: [Math.min(...a), Math.min(...b), Math.max(...b)] as const,
  };
}
