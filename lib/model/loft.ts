// The loft's maths (.crew/sprint/24/spike/scene/loft.js and poses.js, ported), no three.js. The page
// never moves and the camera never turns. The canvas lies exactly over the drawing and its world is
// the sheet in CSS px: x right, y up (a CSS y is −y here), the sheet at z = 0. The camera looks
// straight down from the canvas's centre and only dolly-zooms: its frustum at z = 0 is the canvas
// at every frame, so the sheet, the shadow on it and the page stay registered. The model lifts
// toward the camera and turns to its three-quarter pose, its scale solved so its framed length
// holds frame 1's (calls.ts, WIDE_HOLD): from 768 px unless the bow would rise within BOW_CLEAR of
// the band's top rule, and below it riding to the band's middle (sprint 126).
//
// The camera's strength is carried as 1/D, the inverse of its distance: 0 is orthographic (frame
// 1), and it runs linearly with the eased progress to the lens's 1/D (contract, "The loft").

import { HEIGHT, LENGTH } from "@/lib/half-model";
import { GHOST, type Layout, NARROW, WIDE } from "@/lib/hull-layouts";
import {
  BOW_CLEAR,
  BOW_LIFTED,
  CREW_DURATION,
  DURATION,
  GHOST_DURATION,
  LIFT,
  SETTLE,
  SETTLE_CREW,
  SETTLE_GHOST,
  SETTLE_NARROW,
  WIDE_HOLD,
} from "./calls";
import type { Vec3 } from "./hull";

/** Where the model stands on the canvas: its centre (CSS px from the top left), lift and turn. */
type Screen = {
  cx: number;
  cy: number;
  lift: number;
  yaw: number;
  pitch: number;
};
/** The model's world transform: position, turn in degrees, scale. */
export type Pose = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  s: number;
};

/** The deck's greatest half-breadth and a margin, in hull units: the model clears the sheet. */
const STANDOFF = 76;
/**
 * What a turn in place keeps clear of its canvas's edge, in CSS px, besides half a buffer row: half
 * the outline's 1.4 px, and 0.25 for its sheer standing 0.4 units outboard of the deck's edge that
 * the skeleton frames (0.11 px above it at 1440). Chromium composites the canvas on whole pixels,
 * so its first and last buffer rows are the edge rows, and the outline's ink must cover under half
 * of them (B5.18, where at 390 it covered 54% of the top row).
 */
export const EDGE = 0.95;
/** Samples of the solved loft; the frame loop interpolates between them. */
const SAMPLES = 48;

const rad = (deg: number) => (deg * Math.PI) / 180;

/** The model's transform on one point: pitch about x, then yaw about y, scale, then place. */
export function place([x, y, z]: Vec3, pose: Pose): Vec3 {
  const [cp, sp] = [Math.cos(rad(pose.pitch)), Math.sin(rad(pose.pitch))];
  const [cy, sy] = [Math.cos(rad(pose.yaw)), Math.sin(rad(pose.yaw))];
  const [y1, z1] = [y * cp - z * sp, y * sp + z * cp];
  const [x2, z2] = [x * cy + z1 * sy, -x * sy + z1 * cy];
  return [pose.x + pose.s * x2, pose.y + pose.s * y1, pose.z + pose.s * z2];
}

/** `place` undone: the model's-frame point a world point is the pose's image of. */
function unplace([wx, wy, wz]: Vec3, pose: Pose): Vec3 {
  const [cp, sp] = [Math.cos(rad(pose.pitch)), Math.sin(rad(pose.pitch))];
  const [cy, sy] = [Math.cos(rad(pose.yaw)), Math.sin(rad(pose.yaw))];
  const [x2, y1, z2] = [
    (wx - pose.x) / pose.s,
    (wy - pose.y) / pose.s,
    (wz - pose.z) / pose.s,
  ];
  const [x, z1] = [x2 * cy - z2 * sy, x2 * sy + z2 * cy];
  return [x, y1 * cp + z1 * sp, -y1 * sp + z1 * cp];
}

/**
 * A world point on the canvas, in CSS px from its top left, with the camera at 1/D = invD, looking
 * from (cx, cy): the canvas's centre, or on the Log a ship's own drawing's (makeLoft).
 */
function project([x, y, z]: Vec3, cx: number, cy: number, invD: number) {
  const k = 1 / (1 - z * invD);
  return [cx + (x - cx) * k, cy - (y + cy) * k] as const;
}

function framed(
  points: Vec3[],
  pose: Pose,
  cx: number,
  cy: number,
  invD: number,
) {
  let [top, bottom, left, right] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const p of points) {
    const [sx, sy] = project(place(p, pose), cx, cy, invD);
    top = Math.min(top, sy);
    bottom = Math.max(bottom, sy);
    left = Math.min(left, sx);
    right = Math.max(right, sx);
  }
  return {
    top,
    bottom,
    left,
    height: bottom - top,
    width: right - left,
    cx: (left + right) / 2,
    cy: (top + bottom) / 2,
  };
}

/** The canvas the loft plays on: its CSS size, the drawing's width and the viewport's height. */
export type Frame = {
  width: number;
  height: number;
  drawing: number;
  viewport: number;
  /** Buffer pixels per CSS px, where a turn in place needs it (the ghost's room). */
  ratio?: number;
  /**
   * The drawing's box inside the canvas, in CSS px from its top left, where the canvas holds more
   * than one drawing (the Log's two ships, .crew/sprint/55/contract.md); the whole canvas if none.
   * The model registers on it and turns in place inside it, while the camera stays the canvas's.
   */
  box?: { left: number; top: number; height: number };
  /** What a turn in place keeps clear of its box's edge besides half a buffer row; EDGE if none. */
  edge?: number;
  /**
   * On `/` from 768 px, the foot of the band's top rule on the canvas, CSS px: the wide drawing's
   * settled bow keeps BOW_CLEAR under it, its outline's ink and half a buffer row besides (`edge`).
   */
  rule?: number;
  /**
   * On `/`, how much higher than its drawing's own settle the model comes to rest, CSS px: the
   * shown drawing's `--model-lift` (11 in the band's wide form, 5 in column; .crew/sprint/133/
   * decisions.md 4 and 11). Frame 1 stays on the unmoved 2D, and the loft makes the rise.
   */
  lift?: number;
};

/** Where the model settles on one drawing: its offset in the drawing's units, its turn in
 * degrees, how much its framed height grows, and the curve the growth follows in e. */
type Settle = {
  dx: number;
  dy: number;
  yaw: number;
  pitch: number;
  /** How much further off the sheet it stands, in hull units (LIFT on the sheet). */
  lift: number;
  /** What the move holds: the framed length on `/` and the ghost (calls.ts, WIDE_HOLD). */
  hold: "height" | "width";
  /** Whether the framed box keeps its registered centre (the ghost's, on its drawing's box). */
  centre: boolean;
  /**
   * Whether the framed box rides from its registered height to the canvas's middle, which below
   * 768 is the band's (sprint 126): the band crops the 1.5× drawing, and Iris's air holds above and
   * below the hull alike (.crew/sprint/126/direction.md).
   */
  band?: boolean;
  /** The move's length in ms. */
  duration: number;
};

/** Each drawing's settled pose (lib/model/calls.ts): sprint 17's on the three views, the phone's
 * on the narrow drawing (sprint 126's, with the length held as from 768), the ghost's on the Log. */
const sheet = {
  lift: LIFT,
  hold: WIDE_HOLD,
  centre: false,
  duration: DURATION,
};
const settleOn = (layout: Layout): Settle =>
  layout === GHOST
    ? {
        ...SETTLE_GHOST,
        hold: "width",
        centre: true,
        duration: GHOST_DURATION,
      }
    : layout === NARROW
      ? { ...SETTLE_NARROW, ...sheet, band: true }
      : { ...SETTLE, ...sheet };

/**
 * The registered and settled poses for a drawing shown `drawing` CSS px wide: the registered pose
 * is the drawing's own (lib/hull-layouts.ts, WIDE or NARROW), the settled one its turn and lift,
 * both scaled by the drawing's width (call 7). The lens is 30° over the viewport.
 */
function poses(
  { drawing, viewport, box: on }: Frame,
  layout: Layout,
  settle: Settle,
) {
  const { box, ox, oy, s } = layout;
  const k = drawing / box[2];
  const scale = s * k;
  const from: Screen = {
    cx: (on?.left ?? 0) + (ox - box[0] + (LENGTH / 2) * s) * k,
    cy: (on?.top ?? 0) + (oy - box[1] + (HEIGHT / 2) * s) * k,
    lift: STANDOFF * scale,
    yaw: 0,
    pitch: 0,
  };
  const to: Screen = {
    cx: from.cx + settle.dx * k,
    cy: from.cy + settle.dy * k,
    lift: from.lift + settle.lift * scale,
    yaw: settle.yaw,
    pitch: settle.pitch,
  };
  const lens = viewport / (2 * Math.tan(rad(15)));
  return { from, to, scale, lens };
}

export type Loft = ReturnType<typeof makeLoft>;

/** /crew's move: the point it turns about, in the model's frame, and its settled yaw in degrees. */
export type Crew = { focus: Vec3; yaw: number };

/**
 * The loft for one canvas over `layout`'s drawing: the pose and the camera's 1/D at eased progress
 * e. With `crew`, /crew's move instead: a turn of `yaw` degrees about `focus`, a point in the
 * model's frame.
 */
export function makeLoft(
  frame: Frame,
  points: Vec3[],
  layout: Layout,
  crew?: Crew,
) {
  const { width, height, ratio = 1 } = frame;
  const margin = (frame.edge ?? EDGE) + 0.5 / ratio;
  // Where the camera looks from: the canvas's centre, or on the Log the ship's own drawing's, so
  // each ship is seen on its own line of sight as the ghost was on a canvas of its own (Iris's
  // twins, press-iris.md, section 0); lib/model/ships.ts shears each ship into the one camera.
  // From 768 the drawing's middle, inside the band. Below 768 the canvas's, the band's: the 1.5×
  // drawing's middle lies 75 px under the band at 390, and the lens, which pushes the near bow
  // away from where it looks, lifted it 9 px past the band's top (sprint 126).
  const [cx, cy] =
    frame.box && layout !== NARROW
      ? [
          frame.box.left + frame.drawing / 2,
          frame.box.top + frame.box.height / 2,
        ]
      : [width / 2, height / 2];
  // The box the model turns in place inside: its drawing's, or the canvas.
  const room = frame.box?.height ?? height;
  const middle = (frame.box?.top ?? 0) + room / 2;
  const settle = settleOn(layout);
  const { from, to, scale, lens } = poses(frame, layout, settle);
  const lerp = (a: number, b: number, e: number) => a + (b - a) * e;

  // Where the camera looks from at eased progress e: where the band lifts the model (`Frame.lift`,
  // `lift` once solved below) it rises with it, so the settled hull, its shadow included, is the
  // unlifted one moved up whole, every depth alike, while the sheet at z = 0 stays put. Moved
  // alone, the bow, nearer the lens, rose 1.32 times the lift at 1440 x 900.
  let lift = 0;
  const rise = (e: number) => cy - lift * Math.min(1, Math.max(0, e));
  // Unproject the wanted screen centre at the model's lift, so it appears where it was asked to.
  const worldPose = (screen: Screen, s: number, invD: number, y = cy): Pose => {
    const k = 1 - screen.lift * invD;
    return {
      x: cx + (screen.cx - cx) * k,
      y: -(y + (screen.cy - y) * k),
      z: screen.lift,
      yaw: screen.yaw,
      pitch: screen.pitch,
      s,
    };
  };
  const registered = framed(points, worldPose(from, scale, 0), cx, cy, 0);
  const target = registered[settle.hold];

  // On `/` the framed box keeps the drawing's place across as it lifts and turns, so the hull
  // settles over its own drawing, end to end (calls.ts, SETTLE, SETTLE_NARROW and WIDE_HOLD).
  const across = !settle.centre && settle.hold === "width";
  /** How high the wide drawing's settled bow may stand on the canvas (`Frame.rule`); none elsewhere. */
  const roof =
    layout === WIDE && frame.rule !== undefined
      ? frame.rule + BOW_CLEAR + margin
      : null;
  const solve = (e: number) => {
    const screen: Screen = {
      cx: lerp(from.cx, to.cx, e),
      cy: lerp(from.cy, to.cy, e) - lift * e,
      lift: lerp(from.lift, to.lift, e),
      yaw: lerp(from.yaw, to.yaw, e),
      pitch: lerp(from.pitch, to.pitch, e),
    };
    const invD = e / lens;
    const y = rise(e);
    let s = scale;
    // Moving the hull across moves it in the lens, so the sheet's centred length takes more rounds
    // to hold to a hundredth of a px.
    for (let i = 0; i < (across ? 12 : 4); i++) {
      const box = framed(points, worldPose(screen, s, invD, y), cx, y, invD);
      s *= target / box[settle.hold];
      // The ghost turns in place inside the box its canvas lies on: never taller than the canvas
      // less a margin on each side, so the outline's ink covers no edge row (0.9% of its length at
      // 1440 × 900 at DPR 1, 0.6% at DPR 2), its framed box keeping the registered centre across
      // and riding to the canvas's centre down, so both margins are kept.
      if (settle.centre) {
        const tall = (box.height * target) / box[settle.hold];
        const inside = room - 2 * margin;
        if (tall > inside) s *= inside / tall;
        screen.cx += registered.cx - box.cx;
        screen.cy += lerp(registered.cy, middle, e) - box.cy;
      } else if (across) {
        screen.cx += registered.cx - box.cx;
        if (settle.band)
          screen.cy += lerp(registered.cy, height / 2, e) - box.cy;
      }
    }
    // The bow's rise is the lens's (calls.ts, BOW_CLEAR): where this window's would bring it within
    // BOW_CLEAR of the band's top rule, the hull pays the rest from its size, its lowest point and
    // stern end where the length held them, so the keel's room and the words' edge keep, and the
    // bow draws back from the caption's column. Its factor is 1 where it starts to bind, so the loft
    // stays continuous in e; frame 1, the drawing's place, lies well under the rule.
    // A lifted hull keeps the unlifted one's roof, risen with it: it never binds anew.
    const bound = roof === null ? null : roof - lift * e;
    const held = framed(points, worldPose(screen, s, invD, y), cx, y, invD);
    if (bound !== null && held.top < bound) {
      const [foot, stern] = [held.bottom, held.left];
      for (let i = 0; i < 12; i++) {
        const now = framed(points, worldPose(screen, s, invD, y), cx, y, invD);
        s *= (foot - bound) / now.height;
        screen.cx += stern - now.left;
        screen.cy += foot - now.bottom;
      }
    }
    return worldPose(screen, s, invD, y);
  };
  // The band's lift (VB3), as much of the shown drawing's as the unlifted bow's air over the rule
  // leaves BOW_LIFTED of: the hull keeps its size and its roof at every window, and where the roof
  // binds unlifted (1920 x 950) the lift is 5 px at most.
  if (frame.lift) {
    const air =
      roof === null
        ? frame.lift
        : framed(points, solve(1), cx, cy, 1 / lens).top -
          (roof - BOW_CLEAR) -
          BOW_LIFTED;
    lift = Math.min(frame.lift, Math.max(0, air));
  }

  // /crew's detail (.crew/sprint/36/contract.md, "Full"; notes-iris.md): the model turns and lifts
  // about the focus point, which keeps its frame-1 screen point through the move, so the plank being
  // drawn stays where the visitor's eye is. Given the scale, the pose is closed form: the focus,
  // turned and scaled, lies at depth z_F = z + s (R F).z; its frame-1 point is unprojected at that
  // depth, and the origin set off it.
  const crewAt = crew
    ? (e: number, s: number): Pose => {
        const yaw = crew.yaw * e;
        const pitch = SETTLE_CREW.pitch * e;
        const invD = e / lens;
        const z = from.lift + SETTLE_CREW.lift * scale * e;
        const r = place(crew.focus, { x: 0, y: 0, z: 0, yaw, pitch, s });
        const k = 1 - (z + r[2]) * invD;
        const [fx, fy] = [
          from.cx + crew.focus[0] * scale,
          from.cy - crew.focus[1] * scale,
        ];
        return {
          x: cx + (fx - cx) * k - r[0],
          y: -(cy + (fy - cy) * k) - r[1],
          z,
          yaw,
          pitch,
          s,
        };
      }
    : null;
  /**
   * /crew's scale at e: the one that holds frame 1's framed height, with no growth. Its own height,
   * not `target`: /crew's details are neither GHOST nor NARROW, so `settleOn` gives them `/`'s
   * wide hold, the length since sprint 124, and frame 1 held its height to its length, the hull
   * drawn that much larger, 12 px off its 2D at 1440 x 900 and 390 x 844 (B4.36).
   */
  const crewScale = (e: number) => {
    let s = scale;
    for (let i = 0; i < 4 && crewAt; i++) {
      s *=
        registered.height /
        framed(points, crewAt(e, s), cx, cy, e / lens).height;
    }
    return s;
  };

  // Solved once at SAMPLES + 1 points; a frame interpolates instead of solving. On /crew only the
  // scale is tabled: each frame places the model off the focus point exactly, so it holds to the
  // float's precision between samples too.
  const table = crewAt
    ? []
    : Array.from({ length: SAMPLES + 1 }, (_, i) => solve(i / SAMPLES));
  const scales = crewAt
    ? Array.from({ length: SAMPLES + 1 }, (_, i) => crewScale(i / SAMPLES))
    : [];
  const at = (e: number): { pose: Pose; invD: number } => {
    if (crewAt) {
      const u = Math.min(1, Math.max(0, e));
      const f = u * SAMPLES;
      const i = Math.min(SAMPLES - 1, Math.floor(f));
      const s = lerp(scales[i] ?? scale, scales[i + 1] ?? scale, f - i);
      return { pose: crewAt(u, s), invD: u / lens };
    }
    const f = Math.min(1, Math.max(0, e)) * SAMPLES;
    const i = Math.min(SAMPLES - 1, Math.floor(f));
    const a = table[i] as Pose;
    const b = table[i + 1] as Pose;
    const u = f - i;
    const pose: Pose = {
      x: lerp(a.x, b.x, u),
      y: lerp(a.y, b.y, u),
      z: lerp(a.z, b.z, u),
      yaw: lerp(a.yaw, b.yaw, u),
      pitch: lerp(a.pitch, b.pitch, u),
      s: lerp(a.s, b.s, u),
    };
    return { pose, invD: Math.min(1, Math.max(0, e)) / lens };
  };
  return {
    /** The pose and the camera's 1/D at eased progress e. */
    at,
    /** Points in the model's frame on the canvas at eased progress e, in CSS px from its top
     * left: the frame stage.ts draws, without reading the GPU. */
    screen: (points: readonly Vec3[], e: number) => {
      const { pose, invD } = at(e);
      return points.map((p) => project(place(p, pose), cx, rise(e), invD));
    },
    /**
     * The point in the model's frame that lies at `[sx, sy]` on the canvas at eased progress e, at
     * the depth `beside`, a point in the model's frame, stands at: what a line drawn in the model's
     * frame needs to run straight down the screen (a number led out below the hull).
     */
    unproject: (
      [sx, sy]: readonly [number, number],
      beside: Vec3,
      e: number,
    ) => {
      const { pose, invD } = at(e);
      const z = place(beside, pose)[2];
      const k = 1 / (1 - z * invD);
      const y = rise(e);
      return unplace([cx + (sx - cx) / k, (y - sy) / k - y, z], pose);
    },
    /** The move's length in ms. */
    duration: crew ? CREW_DURATION : settle.duration,
    /** Where the camera looks from, CSS px from the canvas's top left, unlifted. */
    centre: [cx, cy] as const,
    /** The camera's look-from y at eased progress e, risen with the model by its lift. */
    rise,
    /** The scale of the drawing: what the shadow's texels follow. */
    scale,
    /** The camera's nearest distance D (1/D peaks at 1/lens): the depth range must stay in
     * front of it. */
    lens,
  };
}
