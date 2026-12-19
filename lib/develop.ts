// A plank's band unfolded flat (.crew/sprint/116/direction-iris.md, answer 1): the development the
// face's strake is cut from (lib/strake.ts, server only) and the 3D chunk lays an opened plank flat
// by (.crew/sprint/121/, the unloft), from the same points on lib/half-model.ts's surface. Its own
// module, so the chunk takes this and none of the strakes' top-level work.

/** A point on the hull, and one on the flat board. */
export type P3 = readonly [number, number, number];
export type P2 = [number, number];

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
export function develop(points: P3[][]): P2[][] {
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

/**
 * The developed band laid as the face draws it: seen from inside, so mirrored about its length, the
 * stern to the left, and its end-to-end chord level. y runs up the board, so its top seam is lowest.
 */
export function laidOf(flat: P2[][]): P2[][] {
  const mid = (station: P2[]) => {
    const [a, b] = [station[0] as P2, station.at(-1) as P2];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
  };
  const [s, e] = [mid(flat[0] as P2[]), mid(flat.at(-1) as P2[])];
  const turn = -Math.atan2(e[1] - s[1], e[0] - s[0]);
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  return flat.map((station) =>
    station.map((p): P2 => {
      const [x, y] = [p[0] - s[0], p[1] - s[1]];
      return [x * cos - y * sin, -(x * sin + y * cos)];
    }),
  );
}
