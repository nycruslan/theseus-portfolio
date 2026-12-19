// The week, replayed (.crew/sprint/107/contract.md, "The beats"; Iris's call 3, .crew/sprint/105/
// direction-iris.md), no three.js: where each replayed seat's leaving plank and new plank are at a
// time into the replay. It plays on the settled frame, after the loft, on a clock of its own: the
// leaving planks ripple out in the order, oldest first, by OUT ms whatever the count; the hull
// stands open OPEN ms; the new planks come back in the order, the first starting to the last inked
// within REFIT ms. Ec's one-plank moment is its case of one. lib/model/stage.ts turns the beats
// into the frame; lib/model/mount.ts sets the numbers by them.

import { MOMENT_REWIND } from "./calls";

/** The out phase ends by this many ms whatever the count (the contract's beat 3). */
const OUT = 900;
/** The hull stands open this long between the last plank gone and the first coming in (beat 4). */
const OPEN = 300;
/** From the first new plank's start to the last one inked, at most (beat 5). */
const REFIT = 1600;

/**
 * One leaving plank's own time, longest with few to ripple, and the most between two starts: with
 * many, the starts close up and each plank's own time shortens to its least, so the ripple still
 * ends by OUT. Twenty-two planks start 29 ms apart, past a 60 Hz frame, so each leaves on a frame
 * of its own, and about seven are in the air at once at the out's peak (ten started, the rest still
 * turning pencil in their seats), each reading as a plank, not a blanket of hatch (Iris's early
 * read, .crew/sprint/107/iris.md, change 3). The new planks ripple the same way, ending by REFIT.
 */
const OUT_PLANK: readonly [number, number] = [300, 700];
const OUT_STAGGER = 60;
const IN_PLANK: readonly [number, number] = [560, 800];
const IN_STAGGER = 90;

/**
 * A seat under the counter, by its outward normal in the model's frame: astern (x) and down (y)
 * past these (seats 1.0 to 5.0).
 */
const COUNTER: readonly [number, number] = [-0.12, -0.5];

/** The replay's clock for `n` seats: each one's starts, the planks' own times, and its end. */
export type Schedule = {
  n: number;
  /** ms between two leaving starts, and one leaving plank's time. */
  outStep: number;
  outPlank: number;
  /** When the first new plank starts, ms between two starts, and one new plank's time. */
  inFrom: number;
  inStep: number;
  inPlank: number;
  /** The last plank inked: the replay is done from here, on the settled frame. */
  end: number;
};

/** A ripple's step and one plank's time, so the last ends by `within` whatever the count. */
function ripple(
  n: number,
  within: number,
  [least, most]: readonly [number, number],
  stagger: number,
) {
  const step = n > 1 ? Math.min(stagger, (within - least) / (n - 1)) : 0;
  return { step, plank: Math.min(most, within - (n - 1) * step) };
}

export function scheduleOf(n: number): Schedule {
  const out = ripple(n, OUT, OUT_PLANK, OUT_STAGGER);
  const into = ripple(n, REFIT, IN_PLANK, IN_STAGGER);
  const inFrom = (n - 1) * out.step + out.plank + OPEN;
  return {
    n,
    outStep: out.step,
    outPlank: out.plank,
    inFrom,
    inStep: into.step,
    inPlank: into.plank,
    end: inFrom + (n - 1) * into.step + into.plank,
  };
}

/**
 * One replayed seat at a time into the replay. `seat` is what its seat on the card shows: the
 * leaving plank turning pencil in place (`was`, by `pencil`), the hull's inside through the open
 * seat (`open`), the new plank home and washing from pencil to its week (`own`, by `pencil`), or
 * the ship as it stands (`own` at 0). `out` and `into` are the planks off the seat, while drawn.
 */
export type Beat = {
  seat: { look: "was" | "open" | "own"; pencil: number };
  /** The leaving plank off its seat: how far it has lifted and drifted (shares), and its alpha. */
  out: { lift: number; drift: number; alpha: number } | null;
  /** The new plank off its seat: how far out of it (a share of its way in), and its alpha. */
  into: { proud: number; alpha: number } | null;
  /** The leaving plank has left its seat: its number rides it from here. */
  lifted: boolean;
  /** The leaving number's alpha, riding its plank, and the seat's own number's ink. */
  numbers: { out: number; into: number };
};

export const clamp = (u: number) => Math.min(1, Math.max(0, u));
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const outCubic = (u: number) => 1 - (1 - u) ** 3;
export const inOut = (u: number) =>
  u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;

/**
 * A leaving plank's own time, in shares of it: it turns pencil in its seat, then lifts, drifts
 * astern and fades, its number riding it (Iris's call 3: "each plank turns pencil in its seat,
 * then lifts and drifts astern with its own number riding it").
 */
const PENCILLED = 0.3;
const LIFTED = 0.62;
const DRIFT_FROM = 0.4;
const FADE_FROM = 0.6;
/**
 * A new plank's own time: it comes in, in pencil, from its way out to PROUD of its seat, square to
 * the viewer, fading in; the knock drives it home by HOME and stops it dead (the yard's L,
 * press.ts); it washes to its week by WASHED, and its number inks from INK_FROM to the end.
 */
const PROUD = 0.25;
const CAME = 0.5;
const SHOWN = 0.4;
export const HOME = 0.66;
const WASHED = 0.9;
const INK_FROM = 0.78;

/** The seat `i` of the schedule's `n` at `ms` into the replay. */
export function beatAt(ms: number, i: number, plan: Schedule): Beat {
  const u = (ms - i * plan.outStep) / plan.outPlank;
  const v = (ms - plan.inFrom - i * plan.inStep) / plan.inPlank;
  if (u < PENCILLED) {
    return {
      seat: { look: "was", pencil: smoothstep(0, PENCILLED, u) },
      out: null,
      into: null,
      lifted: false,
      numbers: { out: 0, into: 0 },
    };
  }
  if (v <= 0) {
    const out =
      u < 1
        ? {
            lift: inOut(clamp((u - PENCILLED) / (LIFTED - PENCILLED))),
            drift: inOut(clamp((u - DRIFT_FROM) / (1 - DRIFT_FROM))),
            alpha: 1 - smoothstep(FADE_FROM, 1, u),
          }
        : null;
    return {
      seat: { look: "open", pencil: 1 },
      out,
      into: null,
      lifted: true,
      numbers: { out: out?.alpha ?? 0, into: 0 },
    };
  }
  const ink = smoothstep(INK_FROM, 1, v);
  if (v >= HOME) {
    return {
      seat: { look: "own", pencil: 1 - smoothstep(HOME, WASHED, v) },
      out: null,
      into: null,
      lifted: true,
      numbers: { out: 0, into: ink },
    };
  }
  // In from its whole way out to PROUD while it fades in, then driven home and stopped dead, as
  // the yard's knock: no bounce.
  const drive = clamp((v - CAME) / (HOME - CAME));
  const proud =
    v < CAME
      ? PROUD + (1 - PROUD) * (1 - outCubic(v / CAME))
      : PROUD * (1 - drive * drive * drive);
  return {
    seat: { look: "open", pencil: 1 },
    out: null,
    into: { proud, alpha: smoothstep(0, SHOWN, v) },
    lifted: true,
    numbers: { out: 0, into: 0 },
  };
}

/**
 * As the loft leaves the paper, each replayed seat's share of the way from the drawing's plank to
 * the one that held it at the base, `ms` into the loft: 0 at frame 1, which is the drawing, 1 from
 * MOMENT_REWIND on.
 */
export const rewound = (ms: number) => smoothstep(0, MOMENT_REWIND, ms);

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
export function movesAt(beat: Beat, normal: Vec, units: Units, roll: number) {
  // The counter's planks don't roll: their strakes run off the long axis and curl under the
  // counter, so a roll about it swings their ends through an arc and they fan into torn shards
  // (Iris's early read, .crew/sprint/107/iris.md, change 1). They lift and drift as the strip they
  // are; the keel's strakes keep the roll they need.
  const turn = normal[0] < COUNTER[0] && normal[1] < COUNTER[1] ? 0 : roll;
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
