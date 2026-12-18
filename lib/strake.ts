import { halfBreadth } from "./half-model";
import { bandAt, PLANKS, type Plank } from "./hull-layouts";

// A plank's strake (.crew/sprint/116/direction-iris.md, answer 1; .crew/sprint/118/contract.md,
// check 3): the shape a shipwright cuts from the board, its band on lib/half-model.ts's surface
// unfolded flat. The face on `/` draws the shown plank's at one scale for all 22, so a long plank
// reads long and the stern's wedge short. Server only: the page carries the shown plank's path, and
// nothing here reaches the 3D chunk.

/** Stations along the plank and points across its girth at each, Iris's grid. */
const STATIONS = 61;
const ROWS = 8;

type P3 = readonly [number, number, number];
type P2 = [number, number];

/** The plank's band as a grid on the hull's surface: each station's points, its top seam first. */
function grid(plank: Plank): P3[][] {
  // The band's own ends: a plank the profile or the sheer cuts tapers to nothing before its box ends.
  const step = (plank.x1 - plank.x0) / 600;
  let a = plank.x0;
  while (a < plank.x1 && !bandAt(plank, a)) a += step;
  let b = plank.x1;
  while (b > a && !bandAt(plank, b)) b -= step;
  return Array.from({ length: STATIONS }, (_, i) => {
    const x = a + ((b - a) * i) / (STATIONS - 1);
    const [top, bottom] = bandAt(plank, x) ?? [0, 0];
    return Array.from({ length: ROWS + 1 }, (_, j) => {
      const y = top + ((bottom - top) * j) / ROWS;
      return [x, y, halfBreadth(x, y)] as const;
    });
  });
}

const dist3 = (p: P3, q: P3) =>
  Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

/**
 * The point `r1` from `c1` and `r2` from `c2` on the side `ahead` points to; where the surface
 * doesn't develop exactly and the two circles miss, the nearest point between them.
 */
function meet(c1: P2, r1: number, c2: P2, r2: number, ahead: P2): P2 {
  const dx = c2[0] - c1[0];
  const dy = c2[1] - c1[1];
  const d = Math.hypot(dx, dy);
  if (d < 1e-9) return [c1[0] + ahead[0] * r1, c1[1] + ahead[1] * r1];
  const a = Math.min(Math.max((r1 * r1 - r2 * r2 + d * d) / (2 * d), -r1), r1);
  const h = Math.sqrt(Math.max(r1 * r1 - a * a, 0));
  const [mx, my] = [c1[0] + (a * dx) / d, c1[1] + (a * dy) / d];
  const [nx, ny] = [-dy / d, dx / d];
  const side = nx * ahead[0] + ny * ahead[1] >= 0 ? 1 : -1;
  return [mx + side * h * nx, my + side * h * ny];
}

/**
 * The band unfolded edge to edge from its deepest station outward, keeping each length along the
 * seams and across the girth: the deepest station stands straight, and each next one is laid from
 * the one before it, point by point down its girth.
 */
function develop(points: P3[][]): P2[][] {
  const girth = (station: P3[]) =>
    station.slice(1).reduce((sum, p, j) => sum + dist3(p, station[j] as P3), 0);
  let deepest = 0;
  points.forEach((station, i) => {
    if (girth(station) > girth(points[deepest] as P3[])) deepest = i;
  });
  const flat: P2[][] = Array.from({ length: points.length }, () => []);
  const start = points[deepest] as P3[];
  let v = 0;
  flat[deepest] = start.map((p, j) => {
    if (j > 0) v += dist3(p, start[j - 1] as P3);
    return [0, v];
  });
  const lay = (i: number, from: number, ahead: P2) => {
    const was = points[from] as P3[];
    const now = points[i] as P3[];
    const placed = flat[from] as P2[];
    const out: P2[] = [];
    now.forEach((p, j) => {
      out.push(
        j === 0
          ? meet(
              placed[0] as P2,
              dist3(p, was[0] as P3),
              placed[1] as P2,
              dist3(p, was[1] as P3),
              ahead,
            )
          : meet(
              placed[j] as P2,
              dist3(p, was[j] as P3),
              out[j - 1] as P2,
              dist3(p, now[j - 1] as P3),
              ahead,
            ),
      );
    });
    flat[i] = out;
  };
  for (let i = deepest + 1; i < points.length; i++) lay(i, i - 1, [1, 0]);
  for (let i = deepest - 1; i >= 0; i--) lay(i, i + 1, [-1, 0]);
  return flat;
}

/** The largest distance from a point of the run to the chord between its ends. */
function simplify(points: readonly P2[], tolerance: number): P2[] {
  if (points.length < 3) return [...points];
  const first = points[0] as P2;
  const last = points.at(-1) as P2;
  const [dx, dy] = [last[0] - first[0], last[1] - first[1]];
  const length = Math.hypot(dx, dy) || 1;
  let far = 0;
  let at = 0;
  points.forEach(([x, y], i) => {
    const off = Math.abs((x - first[0]) * dy - (y - first[1]) * dx) / length;
    if (off > far) [far, at] = [off, i];
  });
  if (far <= tolerance) return [first, last];
  return [
    ...simplify(points.slice(0, at + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(at), tolerance),
  ];
}

/** A plank's strake, in hull units: its outline as a path in a box `w` by `h` from the origin. */
export type Strake = { d: string; w: number; h: number };

/** A tenth of a hull unit, a seventh of a pixel at the largest scale. */
const tenth = (v: number) => Math.round(v * 10) / 10;

/**
 * The strake of the plank on `seat`, as the face draws it: seen from inside, so mirrored about its
 * length, the stern to the left, and laid with its end-to-end chord level. Its outline goes along
 * the top seam to the bow, back along the lower one, simplified to within 0.1 unit.
 */
export function strakeOf(seat: string): Strake | null {
  const plank = PLANKS.find((p) => p.id === seat);
  if (!plank) return null;
  const flat = develop(grid(plank));
  const mid = (station: P2[]) => {
    const [a, b] = [station[0] as P2, station.at(-1) as P2];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
  };
  const [s, e] = [mid(flat[0] as P2[]), mid(flat.at(-1) as P2[])];
  const turn = -Math.atan2(e[1] - s[1], e[0] - s[0]);
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  // Level the chord, then mirror about it: y runs up the board, so the top seam is drawn lowest.
  const laid = (p: P2): P2 => {
    const [x, y] = [p[0] - s[0], p[1] - s[1]];
    return [x * cos - y * sin, -(x * sin + y * cos)];
  };
  const top = flat.map((station) => laid(station[0] as P2));
  const bottom = flat.map((station) => laid(station.at(-1) as P2)).reverse();
  const outline = [...simplify(top, 0.1), ...simplify(bottom, 0.1)];
  const xs = outline.map(([x]) => x);
  const ys = outline.map(([, y]) => y);
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
  const w = tenth(Math.max(...xs) - x0);
  const h = tenth(Math.max(...ys) - y0);
  const d = `M${outline.map(([x, y]) => `${tenth(x - x0)} ${tenth(y - y0)}`).join("L")}Z`;
  return { d, w, h };
}

/**
 * The longest strake's length in hull units, the column the face draws every strake against
 * (Iris: 0.1 fills it, 380 px at 1440), so each one's width is its share of it.
 */
export const LONGEST = Math.max(
  ...PLANKS.map((plank) => strakeOf(plank.id)?.w ?? 0),
);
