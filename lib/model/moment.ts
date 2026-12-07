// The moment's beats (.crew/sprint/103/contract.md, "The moment's beats"; Iris's storyboard,
// .crew/sprint/100/direction-iris.md, 8), no three.js: where the leaving plank and the new one are
// at a share of the moment. The moment plays over the loft's tail, from its eased MOMENT_FROM to its
// end, so its clock is the loft's own and it ends on the loft's settled frame. lib/model/stage.ts
// turns a beat into the frame; lib/model/mount.ts sets the numbers by it.

import { ease, MOMENT_FROM, MOMENT_REWIND } from "./calls";

/** One frame of the moment, at a share s of it. */
export type Beat = {
  /**
   * The leaving plank, the one the newest merge replaced, while it is drawn: how far it has lifted
   * (a share of its lift), how far it has drifted astern (a share of its drift), how far it has
   * turned to pencil, how much of its own edge shows, and its alpha.
   */
  out: {
    lift: number;
    drift: number;
    pencil: number;
    edge: number;
    alpha: number;
  } | null;
  /**
   * The new plank while it comes in: how far out of its seat (a share of the way it comes in
   * from), its alpha, its edge, and how far it has washed from pencil to its week's card.
   */
  into: { proud: number; alpha: number; edge: number; wash: number } | null;
  /** The seat is open between the two: it shows the hull's inside, in shade. */
  open: boolean;
  /** The new plank is home on its seat: the numbers it or the old one hid come back. */
  home: boolean;
  /** The leaving number's alpha, and the new plank's own number's, inked at the end. */
  numbers: { out: number; into: number };
};

const clamp = (u: number) => Math.min(1, Math.max(0, u));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const outCubic = (u: number) => 1 - (1 - u) ** 3;
const inOut = (u: number) =>
  u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;

/**
 * The loft's share of its duration where its eased progress reaches MOMENT_FROM: 0.5028, 1,207 ms
 * of the 2.4 s, so the moment plays the loft's last 1,193 ms (the storyboard's 1.2 s).
 */
export const MOMENT_U = (() => {
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (ease(mid) < MOMENT_FROM) lo = mid;
    else hi = mid;
  }
  return hi;
})();

/** The thirds of the storyboard: lifted by 400 ms, crossed by 800, seated and inked at 1,200. */
const LIFTED = 1 / 3;
const CROSSED = 2 / 3;
/** The new plank drives home over the last third's first part, on the knock's cubic ease-in. */
const HOME = 0.8;
/** Then it washes from pencil to its week, and its number inks, ending on the settled frame. */
const WASHED = 0.96;
const INKED = 0.88;
/**
 * The share of its way in where the new plank stands proud of its seat, square to the viewer, as
 * the crossing ends; the knock drives it home from there (the yard's L, press.ts).
 */
const PROUD = 0.25;
/**
 * The crossing in sequence (Iris's E24 read, .crew/sprint/103/decisions.md 3.3): the leaving
 * plank drifts astern and is gone by GONE of the crossing; the seat then stands open with nothing
 * over it until COMES (52 ms, three frames at 60 Hz), when the new plank fades in from its way
 * out, whole by CAME (760 ms of the moment), so the two read as two planks, one out and one in.
 */
const GONE = 0.45;
const COMES = 0.58;
const CAME = 0.9;

/**
 * As the loft leaves the paper, the seat's share of the way from the drawing's plank to the one it
 * replaced, `ms` into the loft: 0 at frame 1, which is the drawing, 1 from MOMENT_REWIND on.
 */
export const rewound = (ms: number) => smoothstep(0, MOMENT_REWIND, ms);

/** The moment at share s, strictly inside it: at 1 the hull is the settled frame, drawn as such. */
export function beatAt(s: number): Beat {
  const lift = inOut(clamp(s / LIFTED));
  const cross = clamp((s - LIFTED) / (CROSSED - LIFTED));
  const leaving = clamp(cross / GONE);
  const out =
    cross >= GONE
      ? null
      : {
          lift,
          drift: inOut(leaving),
          pencil: smoothstep(0.08, 0.9, s / LIFTED),
          // Inked from the start: on its seat it covers the inner half of the seams round it.
          edge: 1,
          alpha: 1 - smoothstep(0, 1, leaving),
        };
  // In from its whole way out to PROUD while it fades in, then driven home and stopped dead, as
  // the yard's knock: no bounce.
  const coming = clamp((cross - COMES) / (1 - COMES));
  const drive = clamp((s - CROSSED) / (HOME - CROSSED));
  const proud =
    s < CROSSED
      ? PROUD + (1 - PROUD) * (1 - outCubic(coming))
      : PROUD * (1 - drive * drive * drive);
  const into =
    cross <= COMES
      ? null
      : {
          proud,
          alpha: smoothstep(COMES, CAME, cross),
          edge: 1,
          wash: smoothstep(HOME, WASHED, s),
        };
  return {
    out,
    into,
    open: s < HOME,
    home: s >= HOME,
    numbers: {
      out: out ? out.alpha : 0,
      into: smoothstep(INKED, 1, s),
    },
  };
}

/** A point in the model's frame where a plank's move puts it (`movesAt`): turned about the hull's
 * long axis through `centre`, then shifted, as the stage's `rigid` moves the plank. */
export function movePoint(
  [x, y, z]: Vec,
  { shift, angle }: Move,
  [, cy, cz]: Vec,
): [number, number, number] {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const [dy, dz] = [y - cy, z - cz];
  return [
    x + shift[0],
    cy + dy * c - dz * s + shift[1],
    cz + dy * s + dz * c + shift[2],
  ];
}

type Vec = readonly [number, number, number];

/**
 * The moment's lengths on the drawing shown, in the model's units (the leaving plank's lift and
 * drift, and the new one's way in), and, in the model's frame at the settled pose, the directions
 * toward the camera and up the screen.
 */
export type Units = {
  lift: number;
  drift: number;
  into: number;
  view: Vec;
  up: Vec;
};

/** One plank's place off its seat: turned by `angle` about `axis` through its middle, then
 * moved by `shift`, in the model's frame. */
export type Move = { shift: Vec; axis: Vec; angle: number };

const unit = ([x, y, z]: Vec, fallback: Vec): Vec => {
  const length = Math.hypot(x, y, z);
  return length > 1e-6 ? [x / length, y / length, z / length] : fallback;
};

/**
 * The directions toward the camera and up the screen in the model's frame, at a pose's yaw and
 * pitch in degrees: the world's +z and +y turned back through the pose (lib/model/loft.ts,
 * `place`, which pitches about x and then yaws about y).
 */
export function viewOf(yaw: number, pitch: number): { view: Vec; up: Vec } {
  const [y, p] = [(yaw * Math.PI) / 180, (pitch * Math.PI) / 180];
  return {
    view: [-Math.sin(y), Math.sin(p) * Math.cos(y), Math.cos(p) * Math.cos(y)],
    up: [0, Math.cos(p), -Math.sin(p)],
  };
}

/**
 * Where each plank stands off its seat at a beat, in the model's frame. A plank leaves its seat up
 * the screen and as far toward the viewer, so it stands in front of the planks above it and inside
 * the band whatever its seat (the keel's strake has 15 px under it at 1440), and rolls about the
 * hull's long axis to turn its face `turn` of the way to the viewer, as the yard's carry rolls: a
 * seat the pose shows edge-on still shows its plank lifted clear, along its strake. The leaving
 * plank then drifts astern, toward the transom (−x), while the new one comes down from forward
 * (+x) the way the old one rose, so the two cross apart, out at the stern and in from the bow. The
 * stage moves the planks by it and the mount the leaving number, so the two agree.
 */
export function movesAt(beat: Beat, normal: Vec, units: Units, turn: number) {
  const { view, up } = units;
  // Half as far toward the viewer as up the screen: held a little closer, a little larger.
  const out = [
    up[0] + view[0] / 2,
    up[1] + view[1] / 2,
    up[2] + view[2] / 2,
  ] as const;
  // The roll: from the normal's direction across the hull toward the view's.
  const [, vy, vz] = unit([0, view[1], view[2]], [0, 0, 1]);
  const axis: Vec = [1, 0, 0];
  const full = Math.atan2(
    normal[1] * vz - normal[2] * vy,
    normal[1] * vy + normal[2] * vz,
  );
  const lifted = beat.out?.lift ?? 0;
  const rise = units.lift * lifted;
  const astern = units.drift * (beat.out?.drift ?? 0);
  const proud = beat.into?.proud ?? 0;
  const away = units.into * proud;
  const leaving: Move = {
    shift: [out[0] * rise - astern, out[1] * rise, out[2] * rise],
    axis,
    angle: turn * full * lifted,
  };
  const ahead = units.drift * clamp((proud - PROUD) / (1 - PROUD));
  const coming: Move = {
    shift: [out[0] * away + ahead, out[1] * away, out[2] * away],
    axis,
    // Turned while it stands proud, and square to its seat as it drives home.
    angle: turn * full * clamp(proud / PROUD),
  };
  return { out: leaving, into: coming };
}
