import { develop, laidOf, type P2, type P3 } from "./develop";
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
  const flat = laidOf(develop(grid(plank)));
  const top = flat.map((station) => station[0] as P2);
  const bottom = flat.map((station) => station.at(-1) as P2).reverse();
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
