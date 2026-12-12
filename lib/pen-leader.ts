import { type LinesPlan, linesPlans } from "./lines-plan";

// Where the pen's words are led out from (.crew/sprint/111/contract.md, "The place"; Iris's notes in
// .crew/sprint/110/direction-iris.md): a 1 px leader from 3 px above the copper dot's top (open: the
// pencil's number's), straight to an elbow at the label's first line, then 8 px toward the words.
// The elbow slides along the strip in 12 px steps, up to 160 px, until the leader clears every
// plank number by 4 px. The server picks the slide from the 2D drawing's own places, which it
// drew: the numbers stand at fixed points of the drawing in 13 px type, so the clearance changes
// with the strip's scale, and the slide is the smallest that clears at every scale a window from
// 1024 sets. It slides away from the words, so it never takes their room: aft where they run fore
// of the elbow at 1024 x 768, where the room is least, fore where they run aft, and never so far
// that the elbow leaves the strip's room at a pinned window. The stylesheet places the rest from
// the band's own sizes (app/globals.css, "The pen's words"). In the drawing's viewBox units (WIDE,
// 1408 by 476) unless named px.

/** The leader's place, as the drawing and the label read it. */
export type PenLeader = {
  /** From the copper dot while live, in ink; from the pencil's number in open, in graphite. */
  state: "live" | "open";
  /** The start's x: the dot's (live) or the pencil number's anchor's (open). */
  at: number;
  /** The dot from the number's anchor, live; 0 and 0 in open, where the leader starts on it. */
  x: number;
  y: number;
  /** The number's anchor under the stations' tops (82), which sets the elbow's height. */
  v: number;
  /** The elbow's slide along the strip, px: aft is negative. */
  slide: number;
};

/** The viewBox's width and height (WIDE): a lettering's place is in % of them. */
const BOX = [1408, 476] as const;
/** The stations' tops, 29 px under the band's top at every scale (app/globals.css, "The band"). */
const TOPS = 82;
const TOPS_PX = 29;
/** The label's first line's middle under the band's rule: the fill's 2 px, then half its 15 px
 * line (app/globals.css, --pen-elbow). */
const ELBOW_PX = 9.5;
/** A plank number: 13 px type on a 13 px line, its digits 8 px each (tabular, whole px). */
const NUMBER = { height: 13, digit: 8 };
/** The dot's radius (PENCIL.tip.dot / 2) and the leader's air above it, px. */
const DOT_PX = 4;
const AIR_PX = 3;
/** Clear of every number by this, px (Iris's notes). */
const CLEAR_PX = 4;
/** The pencil's own number, beside the dot: the leader misses it by a pixel. */
const OWN_PX = 1;
const STEP_PX = 12;
const MAX_PX = 160;
/**
 * The strip's scales the slide is read at, px a unit: 0.770 at 1024 x 768, 0.935 at 1366 x 625,
 * 1.237 at 1440 x 900, and between and just past them. Wider strips have more room between the
 * numbers. Where no slide clears every one at all of them, the one that keeps farthest from them.
 */
const SCALES = [0.76992, 0.93469, 1.23676];

type Box = { x0: number; y0: number; x1: number; y1: number };
type Point = readonly [number, number];

/** The slides to try, nearest first, in px: 0, 12, 24 … 156, signed by the side they go to. */
const STEPS = Array.from(
  { length: Math.floor(MAX_PX / STEP_PX) + 1 },
  (_, i) => i * STEP_PX,
);

/**
 * The pinned windows' bands from 1024 (B4.22's and the contract's), as the stylesheet reads them: the
 * band's content width (100cqw) and the strip's scale. 1024 x 768 first: the least room.
 */
const WINDOWS = [
  { w: 942, s: 0.76992 },
  { w: 1284, s: 0.93469 },
  { w: 1358, s: 1.23676 },
];
/** The DWL's end, 28 px inside the band's content edge (app/globals.css, "The band"). */
const DWL_END = 931.4;
/** The elbow's room on the band: past the key's widest caption (23 + 236 px), 24 px, then 10. */
const ELBOW_MIN_PX = 293;
/** And short of the band's edge by 24 px and 10: the padding box is the content box and 50 px. */
const ELBOW_EDGE_PX = 50 - 34;

/** A drawing x on the band's padding box at a window, as `.pen`'s --x. */
const onBand = (at: number, { w, s }: (typeof WINDOWS)[number]) =>
  w - 3 - (DWL_END - at) * s;

/** Whether the words run aft of the elbow at a window: 80 px past the band's middle, to the bow. */
const aftAt = (at: number, window: (typeof WINDOWS)[number]) =>
  onBand(at, window) > window.w / 2 + 25 + 80;

/** The slides that keep the elbow in the strip's room at every pinned window, away from the words. */
function slidesFor(at: number) {
  const sign = aftAt(at, WINDOWS[0] ?? { w: 942, s: 0.77 }) ? 1 : -1;
  return STEPS.flatMap((step) =>
    step ? [sign * step, -sign * step] : [0],
  ).filter((d) =>
    WINDOWS.every((window) => {
      const e = onBand(at, window) + d;
      return e >= ELBOW_MIN_PX && e <= window.w + ELBOW_EDGE_PX;
    }),
  );
}

/** The distance from a point to a box, 0 inside it. */
function pointToBox([x, y]: Point, b: Box) {
  const dx = Math.max(b.x0 - x, 0, x - b.x1);
  const dy = Math.max(b.y0 - y, 0, y - b.y1);
  return Math.hypot(dx, dy);
}

/** The distance from a segment to a box, sampled finely enough for 13 px boxes. */
function segmentToBox(a: Point, b: Point, box: Box) {
  const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
  let least = Number.POSITIVE_INFINITY;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    least = Math.min(
      least,
      pointToBox([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], box),
    );
  }
  return least;
}

type Number_ = LinesPlan["lettering"][number];

/** A number's box at scale s, in px from the drawing's top left, as the stylesheet sets it. */
function boxOf(letter: Number_, s: number, chip: boolean): Box {
  const ax = (letter.left / 100) * BOX[0] * s;
  const ay = (letter.top / 100) * BOX[1] * s;
  const led = letter.out !== undefined && s < letter.out.tier;
  const w =
    letter.text.length * NUMBER.digit +
    (chip || led || letter.align !== "middle" ? 4 : 0);
  const h = NUMBER.height;
  if (led && letter.out) {
    const cx = ax + (letter.out.dx / 100) * BOX[0] * s;
    const top = ay + (letter.out.dy / 100) * BOX[0] * s + 1;
    return { x0: cx - w / 2, y0: top, x1: cx + w / 2, y1: top + h };
  }
  switch (letter.align) {
    case "end":
      return { x0: ax - w, y0: ay - h / 2, x1: ax, y1: ay + h / 2 };
    case "below":
      return { x0: ax - w / 2, y0: ay + 1, x1: ax + w / 2, y1: ay + 1 + h };
    default:
      return {
        x0: ax - w / 2,
        y0: ay + 1 - h / 2,
        x1: ax + w / 2,
        y1: ay + 1 + h / 2,
      };
  }
}

/** The tip's dot, the end of its zero-length stroke ("M x y h0"). */
function dotOf(plan: LinesPlan): Point | null {
  const match = plan.tip?.dot.match(/^M(-?[\d.]+)[ ,](-?[\d.]+)/);
  return match ? [Number(match[1]), Number(match[2])] : null;
}

/**
 * The leader for the pencil's number on the sheet's wide drawing: live from its copper dot, open
 * from the number itself. Null where the drawing letters no number on the seat.
 */
function penLeaderOf(
  plan: LinesPlan,
  seat: string,
  live: boolean,
): PenLeader | null {
  const own = plan.lettering.find(
    (letter) => letter.kind === "plank" && letter.plank === seat,
  );
  if (!own) return null;
  const anchor: Point = [(own.left / 100) * BOX[0], (own.top / 100) * BOX[1]];
  const dot = live ? dotOf(plan) : null;
  if (live && !dot) return null;
  const numbers = plan.lettering.filter(
    (letter) =>
      letter.kind === "plank" && !letter.quiet && (live || letter !== own),
  );
  // The leader at scale s and slide d, in px from the drawing's top left.
  const leader = (s: number, d: number): [Point, Point] => {
    const start: Point = dot
      ? [dot[0] * s, dot[1] * s - DOT_PX - AIR_PX]
      : (() => {
          const box = boxOf(own, s, true);
          return [(box.x0 + box.x1) / 2, box.y0 - AIR_PX];
        })();
    const x = (dot ? dot[0] : anchor[0]) * s + d;
    return [start, [x, TOPS * s - TOPS_PX + ELBOW_PX]];
  };
  // How far the leader keeps from the numbers, less what each needs: the pencil's own number sits
  // beside its dot (the dot paints over its chip on a short seat), so the leader need only miss it.
  const clearance = (d: number) =>
    Math.min(
      ...SCALES.flatMap((s) => {
        const [a, b] = leader(s, d);
        return numbers.map((letter) =>
          letter === own
            ? segmentToBox(a, b, boxOf(letter, s, true)) - OWN_PX + CLEAR_PX
            : segmentToBox(a, b, boxOf(letter, s, false)),
        );
      }),
    );
  let slide = 0;
  let best = Number.NEGATIVE_INFINITY;
  for (const d of slidesFor(dot ? dot[0] : anchor[0])) {
    const clear = clearance(d);
    if (clear >= CLEAR_PX) {
      slide = d;
      break;
    }
    if (clear > best) [best, slide] = [clear, d];
  }
  if (process.env.PEN_DEBUG)
    console.log(
      "DEBUG",
      seat,
      live,
      slide,
      clearance(slide).toFixed(1),
      slidesFor(dot ? dot[0] : anchor[0]).join(","),
    );
  const round = (v: number) => Math.round(v * 10) / 10;
  return {
    state: live ? "live" : "open",
    at: round(dot ? dot[0] : anchor[0]),
    x: dot ? round(dot[0] - anchor[0]) : 0,
    y: dot ? round(dot[1] - anchor[1]) : 0,
    v: round(anchor[1] - TOPS),
    slide,
  };
}

/** The leader on the sheet's wide drawing, as components/lines-plan.tsx draws it (`linesPlans`). */
export function penLeaderFor(
  seats: ReadonlyMap<string, number>,
  pencil: { seat: string; sprint: number },
  live: boolean,
): PenLeader | null {
  const { wide } = linesPlans(
    new Map(seats).set(pencil.seat, pencil.sprint),
    pencil.seat,
  );
  return penLeaderOf(wide, pencil.seat, live);
}
