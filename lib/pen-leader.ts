import { type LinesPlan, linesPlans } from "./lines-plan";

// Where the pen's words are led out from (.crew/sprint/111/contract.md, "The place"; Iris's notes in
// .crew/sprint/110/direction-iris.md): a 1 px leader from 3 px above the copper dot's top (open: the
// pencil's number's), straight to an elbow at the label's first line, then 8 px toward the words.
// The elbow slides along the strip in 12 px steps, up to 160 px, until the leader clears every
// plank number by 4 px. The server picks the slide from the 2D drawing's own places, which it
// drew: the numbers stand at fixed points of the drawing in 13 px type, so the clearance changes
// with the strip's scale, and the slide is the smallest that clears at each band of scales a
// window from 1024 sets (1024 x 768's, 1366 x 625's and 1440 x 900's), and that keeps 4 px off the
// label's own two lines there. It tries away from the words first, aft where they run fore of the
// elbow at 1024 x 768, where the room is least, fore where they run aft, and never so far that the
// elbow leaves the strip's room at a pinned window. The stylesheet places the rest from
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
  /**
   * The elbow's slide along the strip, px, aft negative, by the strip's band as the chips take
   * theirs: 1 below 0.85 px a unit (1024 x 768), 2 to 1.1 (1366 x 625), 3 from there (1440 x 900).
   */
  slide: readonly [number, number, number];
  /** By band, 1 where the words stand on the other side of the elbow from the window's own. */
  flip: readonly [number, number, number];
  /** Drawn from 1366 only, with words shown there alone (open's line past the narrow cap). */
  wide?: boolean;
  /**
   * Open's number, led out below a scale of `tier` px a unit, `dx` units from its anchor: the
   * leader starts there, and the words stand over it.
   */
  tier?: number;
  dx?: number;
  /**
   * The numbers the leader passes under, by seat, each with the bands of scale it does at (1 the
   * strip's at 1024 x 768, 2 at 1366 x 625, 3 at 1440 x 900): they take a chip there.
   */
  chips?: Record<string, string>;
  /**
   * Where the leader breaks for them: each such number's anchor under the pencil number's, in
   * units (one or two), and the bands it breaks at.
   */
  gaps?: { at: number[]; bands: string };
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
/** Its text's box past its line box, over and under: the face's ascent and descent at 13 px. */
const GLYPHS_PX = [2, 1] as const;
/** The dot's radius (PENCIL.tip.dot / 2) and the leader's air above it, px. */
const DOT_PX = 4;
const AIR_PX = 3;
/** Clear of every number by this, px (Iris's notes), or else passing under its chip. */
const CLEAR_PX = 4;
/**
 * And chosen a pixel past it: the box read here is the digits' text box at the drawing's place,
 * about a pixel tighter than the glyphs the suite reads from the paint (sprint 111's close-out
 * renumbered the hull and set six slides 3.0 to 3.8 px off).
 */
const NUMBER_PX = CLEAR_PX + 1;
/**
 * The pencil's own number, beside the dot: the leader rising past it is that number's own, so it
 * only never touches its glyphs' box (1 px, about 2 to the ink past the digits' bearings; Iris).
 */
const OWN_PX = 1;
/**
 * A number the leader can't clear it passes under, through its chip: the film over its line box 1
 * px taller each way and 2 px wider each side (app/globals.css), which the leader's ink breaks for,
 * 2 px clear of the digits' ink (1 px under the box's top, 3 over its foot). The chip as Iris reads
 * it is the digits' text box (2 px over the line box, 1 under) grown 2 px, so 4 px over the line
 * box and 3 under: the leader enters by its top and leaves by its foot, with ink beyond both, and
 * keeps 3 px inside its sides from 4 rows over it to 4 under (FILM_PX, READ_PX, CROSS_LINE_PX), so
 * the break reads as the leader passing, never as a nick at a corner.
 */
const FILM_PX = 2;
const CHIP_EDGE_PX = [4, 3] as const;
const READ_PX = 4;
/**
 * The line's own inset there, which the ink's 3 px as the paint reads it follows to within a few
 * tenths (on 9ccbaf7, 4.0's line at 2.82 read 2.98 at 1366 x 625, 6.0's 1.53 read 1.6).
 */
const CROSS_LINE_PX = 3;
/**
 * Its own words (Iris's final look, .crew/sprint/111/decisions.md 11): their text starts 12 px from
 * the elbow (the fill 10 px off it, then its 2 px), and the lines run 2 to 32 px under the band's
 * rule, the characters' boxes from a pixel over the first. The leader keeps CLEAR_PX off them and
 * INK_PX more, its ink's width on a slant, so a slide that leans toward the words passes under
 * line 2.
 */
const WORDS_PX = 12;
const LINES_PX = [1, 32] as const;
const INK_PX = 1;
/**
 * The words may stand on the elbow's other side at a band where no slide clears them on their own
 * (Atlas, fix round 2), where the room holds them: their widest line at 6.4 px a character (13 px
 * Sofia Sans set 72 in 411 px, 51 in at most 318), and the fill's 4. Aft, the room ends 57 px past
 * the key's widest caption (236 px); fore, 16 px past the band's edge, and 520 px at most.
 */
const CHAR_PX = 6.4;
const KEY_PX = 236;
const STEP_PX = 12;
const MAX_PX = 160;
/**
 * The steepest a slid leader runs, its run over its rise (50°): past it the start's lowest row reads
 * more than 2 px off the dot (Atlas's bound past 45°; 1.0 at 1440 x 900 read 2.0 at 53°).
 */
const SLANT = 1.19;
type Box = { x0: number; y0: number; x1: number; y1: number };
type Point = readonly [number, number];

/** The slides to try, nearest first, in px: 0, 12, 24 … 156, signed by the side they go to. */
const STEPS = Array.from(
  { length: Math.floor(MAX_PX / STEP_PX) + 1 },
  (_, i) => i * STEP_PX,
);

/**
 * The pinned windows' bands from 1024 (B4.22's and the contract's), as the stylesheet reads them: the
 * band's content width (100cqw) and the strip's scale, px a unit (0.770 at 1024 x 768, 0.935 at
 * 1366 x 625, 1.237 at 1440 x 900). Each is read for its band's slide, which the windows between
 * and just past them take. 1024 x 768 first: the least room.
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

/**
 * The slides that keep the elbow in the strip's room at every pinned window, away from the words
 * first; `at` is the leader's start in units at a window's scale.
 */
function slidesFor(at: (s: number) => number) {
  const first = WINDOWS[0] ?? { w: 942, s: 0.77 };
  const sign = aftAt(at(first.s), first) ? 1 : -1;
  return STEPS.flatMap((step) =>
    step ? [sign * step, -sign * step] : [0],
  ).filter((d) =>
    WINDOWS.every((window) => {
      const e = onBand(at(window.s), window) + d;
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

/**
 * How far inside a number's chip's sides the leader from a (its start, below) to b (the elbow,
 * above) keeps from READ_PX rows over the chip to READ_PX under it; -1 where it doesn't run past
 * the chip both ways. `box` is the number's line box (CHIP_EDGE_PX).
 */
function crossing(a: Point, b: Point, box: Box) {
  const [y0, y1] = [box.y0 - CHIP_EDGE_PX[0], box.y1 + CHIP_EDGE_PX[1]];
  if (!(a[1] > y1 + 1 && b[1] < y0 - 1)) return -1;
  const at = (y: number) => a[0] + ((b[0] - a[0]) * (a[1] - y)) / (a[1] - b[1]);
  const [top, foot] = [
    at(Math.max(y0 - READ_PX, b[1])),
    at(Math.min(y1 + READ_PX, a[1])),
  ];
  return Math.min(
    Math.min(top, foot) - (box.x0 - FILM_PX),
    box.x1 + FILM_PX - Math.max(top, foot),
  );
}

type Number_ = LinesPlan["lettering"][number];

/**
 * A number's box at scale s, in px from the drawing's top left, as the stylesheet sets it: its 13 px
 * line box, or with `glyphs` its text's own box, the face's content area, 2 px over the line box
 * and 1 px under it, and as wide as its digits (a chip's padding is outside it).
 */
function boxOf(letter: Number_, s: number, glyphs = false): Box {
  const ax = (letter.left / 100) * BOX[0] * s;
  const ay = (letter.top / 100) * BOX[1] * s;
  const led = letter.out !== undefined && s < letter.out.tier;
  const w = letter.text.length * NUMBER.digit;
  const h = NUMBER.height;
  const [over, under] = glyphs ? GLYPHS_PX : [0, 0];
  const at = (x0: number, y0: number): Box => ({
    x0,
    y0: y0 - over,
    x1: x0 + w,
    y1: y0 + h + under,
  });
  if (led && letter.out) {
    const cx = ax + (letter.out.dx / 100) * BOX[0] * s;
    return at(cx - w / 2, ay + (letter.out.dy / 100) * BOX[0] * s + 1);
  }
  switch (letter.align) {
    case "end":
      return at(ax - w - 2, ay - h / 2);
    case "below":
      return at(ax - w / 2, ay + 1);
    default:
      return at(ax - w / 2, ay + 1 - h / 2);
  }
}

/**
 * The words' two lines from the elbow, on its side of them at a window: aft, the text ends WORDS_PX
 * short of it; else it starts WORDS_PX past it. Each line runs on as far as the leader can reach.
 */
function wordsBox(elbow: Point, aft: boolean): Box {
  const top = elbow[1] - ELBOW_PX;
  return {
    x0: aft ? Number.NEGATIVE_INFINITY : elbow[0] + WORDS_PX,
    y0: top + LINES_PX[0],
    x1: aft ? elbow[0] - WORDS_PX : Number.POSITIVE_INFINITY,
    y1: top + LINES_PX[1],
  };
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
  chars: readonly number[],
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
          const box = boxOf(own, s);
          return [(box.x0 + box.x1) / 2, box.y0 - AIR_PX];
        })();
    // The elbow from where the leader starts: in open, a number a tier leads out starts it there.
    return [start, [start[0] + d, TOPS * s - TOPS_PX + ELBOW_PX]];
  };
  // A slide read at a band's scale: how near it comes to a number it doesn't cross cleanly or to
  // its words (-1 touching its own number), and the numbers whose chip it passes under cleanly.
  const read = (d: number, band: number, flip: boolean) => {
    let clear = Number.POSITIVE_INFINITY;
    let crosses = true;
    const chips = new Map<string, number[]>();
    const window = WINDOWS[band];
    if (window) {
      const { s } = window;
      const [a, b] = leader(s, d);
      const aft = aftAt(a[0] / s, window) !== flip;
      // Turned, the words must fit the room on their new side.
      const e = onBand(a[0] / s, window) + d;
      const room = aft ? e - 57 - KEY_PX : window.w + 16 - e;
      if (
        (flip && Math.min(520, room) < (chars[band] ?? 99) * CHAR_PX + 4) ||
        Math.abs(d) > SLANT * (a[1] - b[1])
      )
        clear = -2;
      // The pencil's own number: the dot may sit on its chip, the leader 2 px off its glyphs.
      if (live && segmentToBox(a, b, boxOf(own, s, true)) < OWN_PX) {
        crosses = false;
        clear = -1;
      }
      // Its own words, on their side at this window, which it never crosses.
      const words = segmentToBox(a, b, wordsBox(b, aft)) - INK_PX;
      if (words < CLEAR_PX || clear < -1) {
        crosses = false;
        clear = Math.min(clear, words);
      }
      for (const letter of numbers) {
        if (letter === own) continue;
        const box = boxOf(letter, s, true);
        const near = segmentToBox(a, b, box);
        if (near >= NUMBER_PX) continue;
        if (letter.plank && crossing(a, b, boxOf(letter, s)) >= CROSS_LINE_PX)
          chips.set(letter.plank, [band + 1]);
        else {
          crosses = false;
          clear = Math.min(clear, near);
        }
      }
    }
    return { d, flip, clear, crosses, chips };
  };
  // At each band, the nearest slide that clears every number by 4 px and its words by theirs, the
  // words on the window's side of the elbow, else turned to the other; else the nearest whose every
  // near number it crosses through its chip (Iris: ink on both sides, 3 px or more inside the
  // chip's sides), the same way round; else the one that keeps farthest from what it neither clears
  // nor crosses so, either way round, under the chips it does cross. The words keep their side of the elbow by the
  // window, so a slide one band takes can run through them at another.
  const slides = slidesFor((s) => leader(s, 0)[0][0] / s);
  const chosen = WINDOWS.map((_, band) => {
    const [kept, turned] = [false, true].map((flip) =>
      slides.map((d) => read(d, band, flip)),
    );
    const clean = (r: { crosses: boolean; chips: Map<string, number[]> }) =>
      r.crosses && r.chips.size === 0;
    const crossing = (r: { crosses: boolean }) => r.crosses;
    return (
      kept?.find(clean) ??
      turned?.find(clean) ??
      kept?.find(crossing) ??
      turned?.find(crossing) ??
      [...(kept ?? []), ...(turned ?? [])].reduce((best, r) =>
        r.clear > best.clear ? r : best,
      )
    );
  });
  const chips = new Map<string, number[]>();
  for (const reading of chosen)
    for (const [plank, bands] of reading?.chips ?? [])
      chips.set(plank, [...(chips.get(plank) ?? []), ...bands]);
  const [s1 = 0, s2 = s1, s3 = s2] = chosen.map((reading) => reading?.d ?? 0);
  const [f1 = 0, f2 = f1, f3 = f2] = chosen.map((reading) =>
    reading?.flip ? 1 : 0,
  );
  const round = (v: number) => Math.round(v * 10) / 10;
  return {
    state: live ? "live" : "open",
    at: round(dot ? dot[0] : anchor[0]),
    x: dot ? round(dot[0] - anchor[0]) : 0,
    y: dot ? round(dot[1] - anchor[1]) : 0,
    v: round(anchor[1] - TOPS),
    slide: [s1, s2, s3],
    flip: [f1, f2, f3],
    // Open's number, where a tier leads it out, starts the leader there: its threshold and move.
    ...(!dot && own.out
      ? {
          tier: own.out.tier,
          dx: round((own.out.dx / 100) * BOX[0]),
        }
      : {}),
    ...(chips.size
      ? {
          gaps: {
            at: numbers
              .filter((letter) => letter.plank && chips.has(letter.plank))
              .map((letter) => round((letter.top / 100) * BOX[1] - anchor[1]))
              .sort((a, b) => a - b),
            bands: [...new Set([...chips.values()].flat())].sort().join(" "),
          },
          chips: Object.fromEntries(
            [...chips].map(([plank, bands]) => [
              plank,
              [...new Set(bands)].join(" "),
            ]),
          ),
        }
      : {}),
  };
}

/**
 * The slide by band, as the label and the leader's number carry it: px without the unit, which the
 * stylesheet turns into --pen-slide at the strip's scale (app/globals.css, "The pen's words").
 */
export const slideVars = ({
  slide: [s1, s2, s3],
  flip: [f1, f2, f3],
}: PenLeader) => ({
  "--pen-s1": s1,
  "--pen-s2": s2,
  "--pen-s3": s3,
  "--pen-o1": f1,
  "--pen-o2": f2,
  "--pen-o3": f3,
});

/** The leader on the sheet's wide drawing, as components/lines-plan.tsx draws it (`linesPlans`). */
export function penLeaderFor(
  seats: ReadonlyMap<string, number>,
  pencil: { seat: string; sprint: number },
  live: boolean,
  chars: readonly number[],
): PenLeader | null {
  const { wide } = linesPlans(
    new Map(seats).set(pencil.seat, pencil.sprint),
    pencil.seat,
  );
  return penLeaderOf(wide, pencil.seat, live, chars);
}
