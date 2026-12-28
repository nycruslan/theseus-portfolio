import { type Browser, expect } from "@playwright/test";
import { crewTest as test } from "./crew-feed";
import { DURATION, note } from "./model";
import {
  addPass,
  type Box,
  CLOCK_FRAME,
  type Median,
  mapOf,
  mapOfCodes,
  OUT_MS,
  pixelsOff,
  REFIT_MS,
  type Replay,
  restMap,
  type SeatMap,
  seatChanged,
  seatMedians,
  seatsFor,
} from "./moment";
import { deltaE, type Image } from "./pixels";
import {
  DEFAULT_TOLD,
  DESK,
  type Ink,
  LEAD,
  LEVELS,
  type Load,
  PHONE,
  replayLoad,
  type Step,
  sinceSite,
  TOLD,
  TOO_SMALL,
  type Told,
} from "./replay";
import { ORDER, PLANK_IDS } from "./retros";
import { oklabL } from "./wash";
import { at } from "./window";

// Sprint 107, Fb: G3 and G4 of the week, replayed (.crew/sprint/107/contract.md), in a file of its own
// since fix round 1, so they run in another shard than the rest of the moment's checks
// (e2e/ship-moment.spec.ts, shard 4's 30-minute cap). Its reads are e2e/replay.ts's and e2e/moment.ts's.

const SWIFTSHADER =
  "SwiftShader, headless Chromium's software WebGL: a floor, not a GPU's number";

/**
 * E20's tolerance for a plank the replay doesn't touch, against its own settled median: OKLab L
 * and CIE76 ΔE. The base's loft read 0.002 and 0.71 at worst at both windows, so these leave the
 * tail five times its room and catch a plank turned to pencil, faded or re-washed.
 */
const PLANK_L = 0.02;
const PLANK_DE = 4;
/**
 * A seat has left (its leaving plank turned pencil, lifted or gone) when this share of its settled
 * pixels is more than LEAVE_LEVELS off the rewound frame: three quarters, so a pencil plank of
 * another seat over part of it doesn't start it early (one passing wholly over it can: beatsOf).
 */
const LEFT_SHARE = 0.75;
const LEAVE_LEVELS = 16;
/**
 * A frame is still when at most this many covered pixels moved more than LEVELS since the frame
 * STILL_FRAMES before it. Against the frame just before, a new plank fading in under 8 levels a
 * frame read as still: on c502394's one-seat replay the open's last "still" frame came 552 ms into
 * an 800 ms refit (G4 read 272 ms). Four frames (64 ms) see that fade.
 */
const STILL_PX = 24;
const STILL_FRAMES = 4;
/**
 * The refit order allows a seat one frame ahead of the seat before it (Atlas's call, sprint 107): its
 * home is read off its fill reaching its done fill, and the chunk starts new planks 52 ms apart.
 */
const ORDER_SLACK = 1;
/**
 * The leaving order allows a seat 9 frames (144 ms) ahead of the seat before it (Atlas's call (b),
 * sprint 107), while the chunk starts seat i at i x 30 ms. A seat's leave is dated from the frame it
 * goes LEFT_SHARE off its rewound frame and never comes back to it before the open (`beatsOf`), so
 * another seat's leaving plank passing over it (both are pencil hatch) no longer dates it: with 111
 * seated on 1.0 (sprint 111's close-out, 9712ab2), 1.1's plank 70 crossed the thin 1.0 at frame 24
 * and 1.0 showed its rewound plank again until its own leave at 47. The slack still covers a plank
 * that crosses a seat and stays over it until that seat leaves. LEAVE_SPREAD keeps it honest: from
 * SPREAD_FROM read seats on, the last seat's leave comes more than the slack after the first's, so a
 * reversed or shuffled ripple still goes red (the reversed mutant in .crew/sprint/107/probe.md).
 */
const LEAVE_SLACK = 9;
const SPREAD_FROM = 10;

// ---------------------------------------------------------------------------------------------
// The replay on the clock, frame by frame (G3, G4, G5 and G6)

/** The rewind is over, with a frame's slack: from here each R letters in its N's place. */
const REWOUND = 240 + 2 * CLOCK_FRAME;

/** Two medians within E20's tolerance, the first opaque. */
const sameFill = (now: Median | undefined, settled: Median | undefined) => {
  if (!now || !settled) return false;
  const a = now.rgba.slice(0, 3) as [number, number, number];
  const b = settled.rgba.slice(0, 3) as [number, number, number];
  return (
    Math.abs(oklabL(a) - oklabL(b)) <= PLANK_L &&
    deltaE(a, b) <= PLANK_DE &&
    now.rgba[3] >= 250
  );
};

/** What a plain load's frames say of the replay, seat by seat, against a rest map. */
type Beats = {
  /** The steps read, and the k of the last frame before playing (the rewound hull), or null. */
  steps: Step[];
  ref: number | null;
  /** Each replayed seat's first frame k where it has left (LEFT_SHARE off the rewound frame). */
  left: Map<string, number | null>;
  /** Each replayed seat's first frame k from which its fill is its done fill to the end. */
  home: Map<string, number | null>;
  /** The open frames: every replayed seat left, none home, the canvas still since the frame before. */
  open: number[];
  /** The first frame k from which every replayed seat read is home (at its done fill) to the end. */
  settled: number | null;
  /** Per frame k, the replayed seats' greatest share off the rewound frame (for the notes). */
  most: Map<string, number>;
  /** The replayed seats read, in the order, and those too small to read (TOO_SMALL). */
  read: string[];
  unread: string[];
  /** Per frame k, the covered pixels moved more than LEVELS since STILL_FRAMES frames before. */
  moved: Map<number, number>;
  rest: Image | null;
  medians: Map<number, Map<string, Median>>;
};

/**
 * A plain load read frame by frame against `map` (the canvas at rest, seat by seat), its frames
 * folded as they come so no frame is kept: each frame's seat medians, its replayed seats' shares off
 * the rewound frame, and whether it moved since the frame before.
 */
async function beatsOf(
  browser: Browser,
  base: string,
  size: { width: number; height: number },
  map: SeatMap,
  replay: Replay,
  options: {
    ink: boolean;
    shot?: (step: Step, image: Image, ink: Ink | null) => void;
    /** Below 768, the canvas slid to the end the band doesn't frame (replayLoad's `slide`). */
    slide?: boolean;
  } = {
    ink: false,
  },
): Promise<{ beats: Beats; load: Load }> {
  const medians = new Map<number, Map<string, Median>>();
  const offRef = new Map<number, Map<string, number>>();
  const moved = new Map<number, number>();
  const recent: Image[] = [];
  let candidate: { k: number; image: Image } | null = null;
  let ref: { k: number; image: Image } | null = null;
  const load = await replayLoad(browser, base, size, {
    pass: null,
    every: 1,
    ink: options.ink,
    slide: options.slide,
    shot: (step, image, ink) => {
      options.shot?.(step, image, ink);
      if (step.moment === "waiting") candidate = { k: step.k, image };
      else if (!ref && candidate) ref = candidate;
      medians.set(step.k, seatMedians(image, map));
      if (ref)
        offRef.set(step.k, seatChanged(image, ref.image, map, LEAVE_LEVELS));
      if (recent.length === STILL_FRAMES)
        moved.set(step.k, pixelsOff(recent[0] as Image, image, LEVELS).off);
      recent.push(image);
      if (recent.length > STILL_FRAMES) recent.shift();
    },
  });
  const steps = load.steps;
  const rest = load.rest;
  const final = rest ? seatMedians(rest, map) : new Map<string, Median>();
  const refK = (ref as { k: number } | null)?.k ?? null;
  const left = new Map<string, number | null>();
  const home = new Map<string, number | null>();
  const most = new Map<string, number>();
  const ks = steps.map((s) => s.k).filter((k) => refK !== null && k > refK);
  const still = (k: number) =>
    (moved.get(k) ?? Number.POSITIVE_INFINITY) <= STILL_PX;
  const read = replay.seats.filter(
    (seat) => (map.seats[seat]?.pixels ?? 0) >= TOO_SMALL,
  );
  const unread = replay.seats.filter((seat) => !read.includes(seat));
  const off = (k: number, seat: string) => offRef.get(k)?.get(seat) ?? 0;
  const open = ks.filter(
    (k) =>
      still(k) &&
      read.every(
        (seat) =>
          off(k, seat) >= LEFT_SHARE &&
          !sameFill(medians.get(k)?.get(seat), final.get(seat)),
      ),
  );
  // A seat has left at the first frame LEFT_SHARE off its rewound frame from which it never shows
  // its own plank again (at most 1 - LEFT_SHARE off) before the open. A plank passing over a seat
  // gives it back once it has passed: crossings come back to 0.00 to 0.11 off, while a seat whose
  // plank has left stays 0.35 off or more until the open (1.0 under 1.1's 70 at frame 24 on
  // 9712ab2, back until frame 47). Only the frames before the open are read: with 21 planks
  // crossing the stern over an open hull, a seat's pixels go in and out of it several times after
  // (reading "stays left" through the open dated a seat's last return, 63 inverted pairs at 1440 on
  // 317e39a).
  const openFrom = open[0] ?? Number.POSITIVE_INFINITY;
  for (const seat of read) {
    let gone: number | null = null;
    for (const k of ks) {
      if (k >= openFrom) break;
      const v = off(k, seat);
      if (v <= 1 - LEFT_SHARE) gone = null;
      else if (v >= LEFT_SHARE && gone === null) gone = k;
    }
    left.set(seat, gone);
    most.set(
      seat,
      Math.max(0, ...ks.map((k) => offRef.get(k)?.get(seat) ?? 0)),
    );
    let from: number | null = null;
    for (const k of ks) {
      const ok = sameFill(medians.get(k)?.get(seat), final.get(seat));
      if (ok && from === null) from = k;
      if (!ok) from = null;
    }
    home.set(seat, from);
  }
  let settled: number | null = null;
  for (const k of ks) {
    // Each seat at its done fill, not the whole canvas still: on de71f1f every frame the replay
    // drew differed from the settled frame at 1,011 px (both faces drawn; fixed in 317e39a), so
    // "still to the end" never held, and a seat's settled pixels are its own.
    const ok = read.every((seat) =>
      sameFill(medians.get(k)?.get(seat), final.get(seat)),
    );
    if (ok && settled === null) settled = k;
    if (!ok) settled = null;
  }
  return {
    beats: {
      steps,
      ref: refK,
      left,
      home,
      open,
      settled,
      most,
      read,
      unread,
      moved,
      rest,
      medians,
    },
    load,
  };
}

/** The moved pixels of each frame from `from` ms on, "offset:px", for the notes. */
const movedFrom = (beats: Beats, from: number) =>
  beats.steps
    .filter((s) => s.offset >= from)
    .map((s) => `${s.offset}:${beats.moved.get(s.k) ?? "-"}`)
    .join(" ");

/** A step's offset by its k, for the notes. */
const offsetOf = (steps: Step[], k: number | null | undefined) =>
  k === null || k === undefined
    ? "never"
    : `${steps.find((s) => s.k === k)?.offset ?? "?"} ms`;

/**
 * Seats read earlier than the seat before them in the order by more than `slack` (each seat's
 * frame k, or null when it never came; a seat between two read ones that never came is skipped).
 */
function backwards(
  order: readonly string[],
  at: Map<string, number | null>,
  slack = ORDER_SLACK,
) {
  const out: string[] = [];
  const read = order.filter((seat) => (at.get(seat) ?? null) !== null);
  for (let i = 1; i < read.length; i++) {
    const [a, b] = [read[i - 1] ?? "", read[i] ?? ""];
    const [ka, kb] = [at.get(a) ?? 0, at.get(b) ?? 0];
    if (kb < ka - slack)
      out.push(`${b} (frame ${kb}) before ${a} (frame ${ka})`);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// G3

/** The share of the 5 x 5 px round a viewport point that a map gives to `seat`. */
function shareAt(map: SeatMap, seat: string, x: number, y: number) {
  const own = ORDER.includes(seat) ? PLANK_IDS.indexOf(seat) : -1;
  let n = 0;
  let mine = 0;
  for (let dy = -2; dy <= 2; dy++)
    for (let dx = -2; dx <= 2; dx++) {
      const px = Math.floor(x - map.clip.x) + dx;
      const py = Math.floor(y - map.clip.y) + dy;
      if (px < 0 || py < 0 || px >= map.clip.width || py >= map.clip.height)
        continue;
      n++;
      if (map.index[py * map.clip.width + px] === own) mine++;
    }
  return n ? mine / n : 0;
}

/** A canvas pixel's alpha at a viewport point, in an image of `clip`. */
const alphaAt = (image: Image, clip: Box, x: number, y: number) =>
  image.data[
    (Math.floor(y - clip.y) * clip.width + Math.floor(x - clip.x)) * 4 + 3
  ] ?? 0;

/** At one sampled frame, each drawing number's text, ink and whether its own plank shows round it. */
type Cover = {
  offset: number;
  reads: {
    text: string;
    key: number;
    share: number;
    opaque: boolean;
    /** The alpha the plank over its middle is drawn at (`coverAlpha`), or null where unread. */
    alpha: number | null;
    hidden: boolean;
    ink: string;
  }[];
};

/**
 * A plank under a flier (sprint 130's fix rounds 1 and 2). Every replayed plank flies by sprint
 * 103's rule (up, toward the viewer, rolled, fading astern) and crosses its neighbours: on 130's
 * records 2.0 (118) lay under a flier drawn at alpha 0.72 and 0.53 at 3008 and 3072 ms at 1440 and
 * its median went 0.02 in L off its settled fill (on the records up to 129 as well), and 5.2 (120)
 * at 3968 ms at 390 was 89% covered, its median read off the fringe still mapped to it: a page
 * Pixel read as designed. The seat map of a frame can't tell that from the plank changing, so the
 * map passes are read a pixel at a time on a GRID px grid: frame = a x over + (1 - a) x under in
 * every pass, the under its pass's rest, which gives a (`coverAlpha`'s least squares) and then what
 * is over it, pass by pass. A flier is the pencil, light and the same in every pass (2.0's at 3008
 * ms: 229, 237, 234 over 0.64), or an arriving plank in its replayed seat's digits, which the
 * frame's own map gives to that seat where it is opaque. A plank that changes by itself has
 * something else over it: dimmed or re-washed, a dark or coloured "over"; faded inside the canvas,
 * the far side's digits, which differ by pass, or the canvas's own alpha, which maps no pixel (read
 * since fix round 2, never skipped). So a sample is named, not read, only while the replay plays
 * (data-moment playing), the plank opaque where it maps, and either COVERED_SHARE of its grid
 * pixels covered with FLIER_SHARE of those under a flier's paint, or COVERED_SHARE of its rest
 * pixels given a replayed seat by the frame's map; and a plank is named on at most FLIGHT_SAMPLES
 * samples in the whole replay, never reset by a sample between (Lens on e472302): two crossings of
 * about four.
 */
const GRID = 3;
const FLIER_ALPHA = 0.1;
const COVERED_SHARE = 0.2;
const FLIER_SHARE = 0.5;
const FLIGHT_SAMPLES = 8;
/** The pencil's "over": every channel this light in every pass, and within PENCIL_SPREAD across them. */
const PENCIL_LEAST = 170;
const PENCIL_SPREAD = 30;

/** The clip's pixels on a GRID px grid, RGB, so a sampled frame's passes are kept cheaply. */
function gridOf(image: Image) {
  const out: number[] = [];
  for (let y = 0; y < image.height; y += GRID)
    for (let x = 0; x < image.width; x += GRID) {
      const k = (y * image.width + x) * 4;
      out.push(
        image.data[k] ?? 0,
        image.data[k + 1] ?? 0,
        image.data[k + 2] ?? 0,
      );
    }
  return Uint8Array.from(out);
}

/**
 * A lit paint's digit, as e2e/moment.ts paints them (blue 0, red 1, green 2, magenta 3), by each
 * channel against the brightest: 0.6 of it or more on, 0.35 or less off; else -1 (film, ink, grey).
 */
function paintDigit(rgb: readonly number[]) {
  const top = Math.max(...rgb);
  if (!(top >= 60)) return -1;
  const bits = rgb.map((v) => (v / top >= 0.6 ? 1 : v / top <= 0.35 ? 0 : -1));
  if (bits.includes(-1)) return -1;
  return { "001": 0, "100": 1, "010": 2, "101": 3 }[bits.join("")] ?? -1;
}

/** A seat's digits in the three map passes: its code (index in PLANK_IDS plus 1) in base 4. */
const digitsOf = (seat: string) =>
  [0, 1, 2].map((p) => Math.floor((PLANK_IDS.indexOf(seat) + 1) / 4 ** p) % 4);

/**
 * On one sampled frame, `seat`'s grid pixels in the rest map: the share drawn under something at
 * FLIER_ALPHA or more, and of those the share whose "over", pass by pass, is a flier's
 * paint (the pencil, or a replayed seat's own digits, `flying`). A pixel whose unders differ too
 * little between passes reads nothing.
 */
function underFlier(
  map: SeatMap,
  seat: string,
  at: readonly (Uint8Array | undefined)[],
  rests: readonly (Uint8Array | undefined)[],
  flying: readonly string[],
) {
  const own = PLANK_IDS.indexOf(seat);
  const across = Math.ceil(map.clip.width / GRID);
  const fliers = flying.map((s) => digitsOf(s).join());
  let [read, covered, flier] = [0, 0, 0];
  for (let y = 0; y < map.clip.height; y += GRID)
    for (let x = 0; x < map.clip.width; x += GRID) {
      if (map.index[y * map.clip.width + x] !== own) continue;
      const g = ((y / GRID) * across + x / GRID) * 3;
      let [num, den] = [0, 0];
      for (let p = 0; p < at.length; p++)
        for (let q = p + 1; q < at.length; q++) {
          const [fp, fq, cp, cq] = [at[p], at[q], rests[p], rests[q]];
          if (!fp || !fq || !cp || !cq) continue;
          for (let c = 0; c < 3; c++) {
            const dc = (cp[g + c] ?? 0) - (cq[g + c] ?? 0);
            num += ((fp[g + c] ?? 0) - (fq[g + c] ?? 0)) * dc;
            den += dc * dc;
          }
        }
      if (den < 60 * 60) continue;
      read++;
      const a = 1 - num / den;
      if (a < FLIER_ALPHA) continue;
      covered++;
      const overs = [0, 1, 2].map((p) => {
        const [f, c] = [at[p], rests[p]];
        return [0, 1, 2].map((ch) =>
          f && c ? ((f[g + ch] ?? 0) - (1 - a) * (c[g + ch] ?? 0)) / a : -1,
        );
      });
      const pencil = [0, 1, 2].every((ch) => {
        const vs = overs.map((o) => o[ch] ?? -1);
        return (
          Math.min(...vs) >= PENCIL_LEAST &&
          Math.max(...vs) - Math.min(...vs) <= PENCIL_SPREAD
        );
      });
      const digits = overs.map(paintDigit).join();
      if (pencil || fliers.includes(digits)) flier++;
    }
  return {
    covered: read ? covered / read : 0,
    flier: covered ? flier / covered : 0,
  };
}

/**
 * Iris's sprint 103 ruling 3.1 (.crew/sprint/103/decisions.md): a number under a moving plank is
 * hidden while that plank is drawn at alpha 0.5 or more; under a fainter one the build may show it.
 */
const COVER_ALPHA = 0.5;
/** The half-width of the round a number's cover alpha is read over: 5 x 5 px, as shareAt's. */
const ROUND = 2;

/** The RGB of the 5 x 5 px round a viewport point in an image of `clip`, row by row. */
function roundAt(image: Image, clip: Box, x: number, y: number) {
  const out = new Uint8Array(3 * (2 * ROUND + 1) ** 2);
  let i = 0;
  for (let dy = -ROUND; dy <= ROUND; dy++)
    for (let dx = -ROUND; dx <= ROUND; dx++) {
      const px = Math.floor(x - clip.x) + dx;
      const py = Math.floor(y - clip.y) + dy;
      const at = (py * clip.width + px) * 4;
      for (let c = 0; c < 3; c++) out[i++] = image.data[at + c] ?? 0;
    }
  return out;
}

/** A number's round in each map pass at one frame, and the same pixels in each pass's rest frame. */
type Round = {
  x: number;
  y: number;
  at: (Uint8Array | null)[];
  rest: (Uint8Array | null)[];
};

/**
 * The alpha of whatever is drawn over a number's round, read from the map passes, which paint its
 * own plank in a different pure colour in at least two passes (all but code 21, digits 1 1 1) and
 * leave a moving plank's look as it is: at a pixel, frame = a x over + (1 - a) x under in every
 * pass, so two passes' frames differ by (1 - a) times their unders (each pass's rest frame there,
 * its plank untouched). Least squares over the round, the channels and the pairs of passes; null
 * where the unders don't differ enough to read it.
 */
function coverAlpha(round: Round | undefined) {
  if (!round) return null;
  let [num, den] = [0, 0];
  for (let p = 0; p < round.at.length; p++)
    for (let q = p + 1; q < round.at.length; q++) {
      const [fp, fq, cp, cq] = [
        round.at[p],
        round.at[q],
        round.rest[p],
        round.rest[q],
      ];
      if (!fp || !fq || !cp || !cq) continue;
      for (let i = 0; i < fp.length; i++) {
        const dc = (cp[i] ?? 0) - (cq[i] ?? 0);
        num += ((fp[i] ?? 0) - (fq[i] ?? 0)) * dc;
        den += dc * dc;
      }
    }
  // An under differing by less than 60 levels a pixel on average reads nothing.
  if (den < 60 * 60 * (2 * ROUND + 1) ** 2) return null;
  return Math.min(1, Math.max(0, 1 - num / den));
}

/**
 * Iris's 3.1, both ways, kept for Fb ("no number stands on a moving plank that isn't its own"),
 * over the numbers of the seats the replay doesn't touch that stand on their own plank at rest: a
 * number whose plank shows none of its own pixels round its middle (opaque, so a plank is over it)
 * under a plank drawn at COVER_ALPHA or more (`coverAlpha`; a round whose alpha can't be read counts
 * as covered) on two sampled frames running is covered, and must be hidden at the second and at
 * every sample it stays covered; a number whose plank shows round its middle at every sample keeps
 * its settled ink. A number between the two (a plank fading in or out over it under COVER_ALPHA,
 * or partly over it) is left to the build either way. On sprint 125's branch (the 1-since records
 * replaying 2.1 and 6.1) 6.1's incoming plank lay over 120 at 0.16 and 0.43 on two samples running
 * (3648 and 3712 ms) while the build showed it, then 0.55 with 120 hidden; 6.1's leaving plank over
 * it at 1.00 to 0.65 (2816 to 3008 ms) had it hidden, as the rule asks.
 */
function coverRead(
  covers: Cover[],
  restInk: Ink,
  restMap: SeatMap,
  seats: Map<string, number>,
  replay: Replay,
) {
  const seatOfText = new Map([...seats].map(([seat, n]) => [String(n), seat]));
  const moving = new Set(replay.seats);
  const skip = new Set([...replay.in, ...replay.out].map(String));
  const onPlank = restInk.filter((n) => {
    const seat = seatOfText.get(n.text);
    return (
      n.from === "drawing" &&
      n.shown &&
      !skip.has(n.text) &&
      seat !== undefined &&
      !moving.has(seat) &&
      shareAt(restMap, seat, n.x, n.y) >= 0.6
    );
  });
  const keys = new Set(onPlank.map((n) => n.key));
  const shouldHide: string[] = [];
  const shouldKeep: string[] = [];
  const seen: string[] = [];
  /** Every sample with a plank over a number, its alpha and whether the number was hidden. */
  const faint: string[] = [];
  const before = new Set<number>();
  const clouded = new Set<number>();
  for (const cover of covers) {
    const now = new Set<number>();
    for (const read of cover.reads) {
      if (!keys.has(read.key)) continue;
      const rest = onPlank.find((n) => n.key === read.key);
      const over =
        read.share === 0 && read.opaque && (read.alpha ?? 1) >= COVER_ALPHA;
      if (over) now.add(read.key);
      if (read.share < 0.6) clouded.add(read.key);
      if (read.share === 0 && read.opaque)
        faint.push(
          `${read.text} ${cover.offset} ms α${read.alpha?.toFixed(2) ?? " unread"}${read.hidden ? " hidden" : ""}`,
        );
      if (over && before.has(read.key)) {
        seen.push(`${read.text} covered at ${cover.offset} ms`);
        if (!read.hidden)
          shouldHide.push(`${read.text} at ${cover.offset} ms (${read.ink})`);
      }
      if (
        rest &&
        !clouded.has(read.key) &&
        read.ink !== `${rest.color} ${rest.opacity} ${rest.shown}`
      )
        shouldKeep.push(
          `${read.text} at ${cover.offset} ms: ${read.ink}, at rest ${rest.color} ${rest.opacity} ${rest.shown}`,
        );
    }
    before.clear();
    for (const key of now) before.add(key);
  }
  return {
    onPlank: onPlank.map((n) => n.text),
    seen,
    faint,
    shouldHide,
    shouldKeep,
  };
}

/**
 * The leaving order, read from the numbers that ride the leaving planks (Iris's call 3: each plank
 * "drifts astern with its own number riding it"): for each replayed seat whose leaving plank has a
 * number, its lift is the first frame read from playing on where no shown copy of that number lies
 * within 2 px of where it stood on the last frame read before playing (it rides off, or cuts to its
 * plank's face at the lift). The numbers are read every other frame, so two seats may share one.
 * A seat whose leaving number never showed before playing (an original, or one the drawing doesn't
 * letter below 768) has no lift and is left to the pixels.
 */
function liftsOf(load: Load, replay: Replay, playingAt: number) {
  const frames = [...load.ink].sort((a, b) => a[0] - b[0]);
  const lifts = new Map<string, number | null>();
  replay.seats.forEach((seat, i) => {
    const nOut = String(replay.out[i]);
    if (nOut === "original") return;
    const shown = (ink: Ink) =>
      ink.filter((n) => n.text === nOut && n.shown && n.opacity > 0);
    const rewound = frames.filter(([offset]) => offset < playingAt).at(-1);
    const at = rewound ? shown(rewound[1])[0] : undefined;
    if (!at) return;
    const lift = frames.find(
      ([offset, ink]) =>
        offset >= playingAt &&
        !shown(ink).some((n) => Math.hypot(n.x - at.x, n.y - at.y) <= 2),
    );
    lifts.set(seat, lift ? lift[0] : null);
  });
  return lifts;
}

/**
 * Iris's 3.5, kept for every replayed seat whose leaving plank has a number: R's number and N's
 * never show together at any frame read, whichever element carries them; and once the seat has
 * rewound, until the replay plays, R's number shows with its middle inside the box of the span that
 * letters N at rest (1 px out allowed), whether the build letters R in that span or lays a copy
 * over it. A seat N isn't lettered on at rest (below 768 only the newest is) is read for the first.
 */
function swapRead(load: Load, replay: Replay, playingAt: number) {
  const together: string[] = [];
  const misplaced: string[] = [];
  let read = 0;
  const shown = (n: { shown: boolean; opacity: number }) =>
    n.shown && n.opacity > 0;
  replay.seats.forEach((seat, i) => {
    const [nIn, nOut] = [String(replay.in[i]), String(replay.out[i])];
    if (nOut === "original") return;
    const place = load.restInk.find(
      (n) => n.from === "drawing" && n.text === nIn && n.shown,
    )?.key;
    for (const [offset, ink] of [...load.ink].sort((a, b) => a[0] - b[0])) {
      const outs = ink.filter((n) => n.text === nOut && shown(n));
      const ins = ink.filter((n) => n.text === nIn && shown(n));
      if (outs.length && ins.length) together.push(`${seat} at ${offset} ms`);
      if (place === undefined || offset < REWOUND || offset >= playingAt)
        continue;
      read++;
      const box = ink.find((n) => n.key === place)?.box;
      const inside = outs.some(
        (n) =>
          box &&
          n.x >= box.left - 1 &&
          n.x <= box.right + 1 &&
          n.y >= box.top - 1 &&
          n.y <= box.bottom + 1,
      );
      if (!inside)
        misplaced.push(
          `${seat} at ${offset} ms: ${outs.length ? `${nOut} at ${outs.map((n) => `${n.x.toFixed(1)},${n.y.toFixed(1)}`).join(" ")}, ${nIn}'s box ${JSON.stringify(box)}` : `${nOut} not shown`}`,
        );
    }
  });
  return { together, misplaced, read };
}

/**
 * A seat the window's edge cuts below 768 (sprint 127): its mapped pixels reach the clip's first or
 * last column (the map is inset 1 px), so only a sliver of the plank shows. A sliver can't date the
 * plank's leaving: the planks crossing the band's edge pass over it and give it back, so its first
 * lasting change comes late (c340af3's close-out framed the stern at 390 and cut 4.2 there: its
 * first change read at frame 49 where 0.1's, after it in the order, read at 30; on the bow frame
 * before it, 4.2 lay whole and left in its place).
 */
function cutByEdge(map: SeatMap, seat: string) {
  const box = map.seats[seat]?.box;
  return (
    box !== undefined &&
    (box.x <= map.clip.x + 2 ||
      box.x + box.width >= map.clip.x + map.clip.width - 2)
  );
}

/** G3's sampling of the map passes: every fourth frame (64 ms on the clock). */
const MAP_EVERY = 4;

/** Three map passes on the clock: each sampled frame's codes and grid by k, and the rests'. */
type Passes = {
  codes: Map<number, Int16Array>;
  grids: Map<number, (Uint8Array | undefined)[]>;
  restGrids: (Uint8Array | undefined)[];
  /** The rest map, from the passes' rest frames; null with no canvas. */
  map: SeatMap | null;
};

/**
 * A plain load read for the untouched planks' fills against one set of passes: per sampled frame,
 * each plank's median on that frame's own map, and each untouched plank's share of its rest pixels
 * that the frame's map gives a replayed seat.
 */
type Fills = {
  passes: Passes;
  medians: Map<number, Map<string, Median>>;
  over: Map<number, Map<string, number>>;
};

/**
 * G3 at one window on one site: three map passes on the clock (their frames' codes kept by k, their
 * rest frames the rest map), then the plain load read frame by frame against the rest map, with each
 * sampled frame's own map for the planks the replay doesn't touch and the numbers it covers.
 */
async function onlyTheReplayed(
  browser: Browser,
  told: Told,
  size: { width: number; height: number },
  testInfo: Parameters<Parameters<typeof test>[2]>[1],
) {
  const where = `${at(size.width, size.height)} on ${told.where}`;
  const replay = told.replay as Replay;
  const wide = size.width >= 768;
  const seats = seatsFor(told.retros);
  const untouched = ORDER.filter((s) => !replay.seats.includes(s));
  /** Per sampled frame k, each drawing number's round in each pass, by its key (`coverAlpha`). */
  const rounds = new Map<number, Map<number, Round>>();
  /**
   * The three map passes on the clock, as served or (below 768, `slide`) with the canvas slid to
   * the end the band doesn't frame. At 1440 the first pass also reads where the numbers stand, so
   * each pass keeps their rounds.
   */
  const passesOf = async (slide: boolean): Promise<Passes> => {
    const out: Passes = {
      codes: new Map(),
      grids: new Map(),
      restGrids: [],
      map: null,
    };
    const rests: Image[] = [];
    const clips: (Box | null)[] = [];
    const slid = slide ? ", the canvas slid to the other end" : "";
    for (let pass = 0; pass < 3; pass++) {
      const load = await replayLoad(browser, told.base, size, {
        pass,
        every: MAP_EVERY,
        ink: wide && pass === 0,
        slide,
        shot: (step, image, ink, clip) => {
          out.codes.set(step.k, addPass(out.codes.get(step.k), image, pass));
          const kept = out.grids.get(step.k) ?? [];
          kept[pass] = gridOf(image);
          out.grids.set(step.k, kept);
          if (!wide) return;
          if (pass === 0)
            rounds.set(
              step.k,
              new Map(
                (ink ?? [])
                  .filter((n) => n.from === "drawing")
                  .map((n) => [
                    n.key,
                    { x: n.x, y: n.y, at: [], rest: [] } as Round,
                  ]),
              ),
            );
          for (const round of rounds.get(step.k)?.values() ?? [])
            round.at[pass] = roundAt(image, clip, round.x, round.y);
        },
      });
      clips.push(load.clip);
      if (load.rest) rests.push(load.rest);
      out.restGrids[pass] = load.rest ? gridOf(load.rest) : undefined;
      const [rest, clip] = [load.rest, load.clip];
      if (rest && clip)
        for (const frame of rounds.values())
          for (const round of frame.values())
            round.rest[pass] = roundAt(rest, clip, round.x, round.y);
    }
    const first = clips[0] ?? null;
    expect(first, `the canvas's clip${slid}, ${where}`).not.toBeNull();
    if (first) {
      expect
        .soft(clips, `each pass's canvas clip, the first's${slid}, ${where}`)
        .toEqual([first, first, first]);
      out.map = mapOf(rests, first);
    }
    return out;
  };
  // Every seat replays (the default server since 107's retro), so no plank is left to keep its
  // fill and no untouched number to cover: the three clocked map passes, which read only those,
  // would cost shard 4 about 3 minutes a window for nothing. The rest map is restMap's (the
  // unmarked settled hull after a played replay, the same frame the passes' rests read).
  const passes = untouched.length === 0 ? null : await passesOf(false);
  const map = passes ? passes.map : await restMap(browser, told.base, size);
  if (!passes) expect(map, `the seat map at rest, ${where}`).not.toBeNull();
  if (!map) return;
  const clip = map.clip;
  const replayedIds = new Set(replay.seats.map((s) => PLANK_IDS.indexOf(s)));
  /**
   * A sampled frame's own map, from its passes' codes, with each plank's median on it and the share
   * of each untouched plank's rest pixels it gives a replayed seat; null where no pass sampled it.
   */
  const fillShot = (fills: Fills | null, step: Step, image: Image) => {
    const raw = fills?.passes.codes.get(step.k);
    const rest = fills?.passes.map;
    if (!fills || !raw || !rest) return null;
    fills.passes.codes.delete(step.k);
    const frameMap = mapOfCodes(raw, rest.clip);
    fills.medians.set(step.k, seatMedians(image, frameMap));
    const over = new Map<string, number>();
    for (const seat of untouched) {
      const own = PLANK_IDS.indexOf(seat);
      let [all, theirs] = [0, 0];
      for (let i = 0; i < frameMap.index.length; i++) {
        if (rest.index[i] !== own) continue;
        all++;
        if (replayedIds.has(frameMap.index[i] ?? -1)) theirs++;
      }
      over.set(seat, all ? theirs / all : 0);
    }
    fills.over.set(step.k, over);
    return frameMap;
  };
  const fillsOf = (from: Passes): Fills => ({
    passes: from,
    medians: new Map(),
    over: new Map(),
  });
  const asServed = passes ? fillsOf(passes) : null;
  const covers: Cover[] = [];
  const seatOfText = new Map([...seats].map(([seat, n]) => [String(n), seat]));
  // Below 768 the band frames one end of the hull, so a seat at the window's edge shows as a
  // sliver: those seats are read in the order on a second rest map and load with the canvas slid to
  // the other end, where they stand whole (the same instants: every load steps alike from its
  // landed frame), and a seat cut at both ends is named, not read.
  const cut = wide
    ? []
    : replay.seats.filter(
        (seat) =>
          (map.seats[seat]?.pixels ?? 0) >= TOO_SMALL && cutByEdge(map, seat),
      );
  const served: Replay = cut.length
    ? { ...replay, seats: replay.seats.filter((seat) => !cut.includes(seat)) }
    : replay;
  const { beats, load } = await beatsOf(browser, told.base, size, map, served, {
    ink: true,
    shot: (step, image, ink) => {
      const frameMap = fillShot(asServed, step, image);
      if (!frameMap) return;
      // The frame's numbers against its own map (MAP_EVERY is even, so the ink was read here).
      covers.push({
        offset: step.offset,
        reads: (ink ?? [])
          .filter((n) => n.from === "drawing")
          .map((n) => ({
            text: n.text,
            key: n.key,
            share: shareAt(frameMap, seatOfText.get(n.text) ?? "", n.x, n.y),
            opaque: alphaAt(image, clip, n.x, n.y) >= 250,
            alpha: coverAlpha(rounds.get(step.k)?.get(n.key)),
            hidden: !n.shown || n.opacity < 0.01,
            ink: `${n.color} ${n.opacity} ${n.shown}`,
          })),
      });
    },
  });
  expect
    .soft(
      beats.ref,
      `a frame before the replay (data-moment waiting) in the loft's last ${LEAD} ms, ${where}`,
    )
    .not.toBeNull();
  // An untouched plank the window's edge cuts below 768 is read for its fill where it stands whole,
  // with the canvas slid, as a cut replayed seat is for the order; one cut at both ends is read as
  // served. A sliver holds too few pixels to tell a flier from a change: sprint 131's seat 3.3
  // framed the bow at 390, which cut 4.0 to 70 px (20 x 5) with one GRID row. At 3008 ms a pencil
  // plank flying over it left 9 pixels on the frame's own map, under the 12 a median needs, and its
  // grid row lay under the pencil's edge ink (its face over the rows above), so the flier read 0%
  // where every pixel read 47%; slid, 4.0 stands whole (119 px) and keeps its fill
  // (.crew/sprint/131/).
  const edge =
    wide || !asServed ? [] : untouched.filter((seat) => cutByEdge(map, seat));
  let edgeWhole: string[] = [];
  let slidFills: Fills | null = null;
  let slidBeats: Beats | null = null;
  if (cut.length || edge.length) {
    const other = cut.length
      ? await restMap(browser, told.base, size, true)
      : null;
    if (cut.length)
      expect
        .soft(
          other,
          `the seat map at rest, the canvas slid to the other end, ${where}`,
        )
        .not.toBeNull();
    const whole = cut.filter(
      (seat) =>
        other !== null &&
        (other.seats[seat]?.pixels ?? 0) >= TOO_SMALL &&
        !cutByEdge(other, seat),
    );
    const cutBoth = cut.filter((seat) => !whole.includes(seat));
    const slidPasses = edge.length ? await passesOf(true) : null;
    const slidMap = slidPasses?.map ?? null;
    edgeWhole = edge.filter(
      (seat) =>
        slidMap !== null &&
        (slidMap.seats[seat]?.pixels ?? 0) > 0 &&
        !cutByEdge(slidMap, seat),
    );
    slidFills = slidPasses && edgeWhole.length ? fillsOf(slidPasses) : null;
    const on = other && whole.length ? other : slidFills ? slidMap : null;
    if (on) {
      const slid = await beatsOf(
        browser,
        told.base,
        size,
        on,
        { ...replay, seats: on === other ? whole : [] },
        {
          ink: false,
          slide: true,
          shot: (step, image) => {
            fillShot(slidFills, step, image);
          },
        },
      );
      for (const seat of on === other ? whole : []) {
        beats.left.set(seat, slid.beats.left.get(seat) ?? null);
        beats.home.set(seat, slid.beats.home.get(seat) ?? null);
        beats.most.set(seat, slid.beats.most.get(seat) ?? 0);
      }
      if (on === other)
        beats.read = replay.seats.filter(
          (seat) => beats.read.includes(seat) || whole.includes(seat),
        );
      slidBeats = slid.beats;
      if (slidFills)
        expect
          .soft(
            slid.beats.ref,
            `a frame before the replay (data-moment waiting) in the loft's last ${LEAD} ms, the canvas slid to the other end, ${where}`,
          )
          .not.toBeNull();
    }
    note(
      testInfo,
      "G3 cut",
      `${where}: cut by the window's edge as served ${cut.join(" ") || "none"}; read whole with the canvas slid ${whole.join(" ") || "none"}; cut at both ends (not read) ${cutBoth.join(" ") || "none"}; untouched planks cut as served ${edge.join(" ") || "none"}, their fills read whole with the canvas slid ${edgeWhole.join(" ") || "none"} (${edge
        .filter((seat) => edgeWhole.includes(seat))
        .map(
          (seat) =>
            `${seat} ${map.seats[seat]?.pixels ?? 0} px as served, ${slidMap?.seats[seat]?.pixels ?? 0} slid`,
        )
        .join(", ")})`,
    );
  }
  const playingAt =
    beats.steps.find((s) => s.moment === "playing")?.offset ??
    Number.POSITIVE_INFINITY;
  // Every plank the replay doesn't touch keeps its settled fill, on each sampled frame's own map.
  const off: string[] = [];
  const flown: string[] = [];
  let worst = { dE: 0, at: "" };
  const fillRead = (fills: Fills, read: Beats, planks: readonly string[]) => {
    const rest = fills.passes.map;
    if (!rest) return;
    const settled = read.rest ? seatMedians(read.rest, rest) : new Map();
    const named = new Map<string, number>();
    const playing = new Set(
      read.steps.filter((st) => st.moment === "playing").map((st) => st.k),
    );
    for (const [k, medians] of [...fills.medians].sort(([a], [b]) => a - b)) {
      if (read.ref !== null && k < read.ref) continue;
      for (const seat of planks) {
        const [now, settledFill] = [medians.get(seat), settled.get(seat)];
        if (!settledFill || settledFill.n < 12) continue;
        // A plank that maps no pixel in a frame was skipped until fix round 2, so a plank the replay
        // made translucent read nothing (Lens on e472302): it is read as covered or off too.
        const shown = now !== undefined && now.n >= 12;
        const dE = shown
          ? deltaE(now.rgba.slice(0, 3), settledFill.rgba.slice(0, 3))
          : Number.NaN;
        if (dE > worst.dE)
          worst = { dE, at: `${seat} at ${offsetOf(read.steps, k)}` };
        if (shown && sameFill(now, settledFill)) continue;
        const under = underFlier(
          rest,
          seat,
          fills.passes.grids.get(k) ?? [],
          fills.passes.restGrids,
          replay.seats,
        );
        const theirs = fills.over.get(k)?.get(seat) ?? 0;
        const flier =
          playing.has(k) &&
          (!shown || now.rgba[3] >= 250) &&
          ((under.covered >= COVERED_SHARE && under.flier >= FLIER_SHARE) ||
            theirs >= COVERED_SHARE);
        const count = (named.get(seat) ?? 0) + (flier ? 1 : 0);
        const what = `${seat} (${seats.get(seat)}) at ${offsetOf(read.steps, k)}${fills === asServed ? "" : ", the canvas slid"}: ${shown ? `ΔE ${dE.toFixed(1)}, alpha ${now.rgba[3]}` : `${now?.n ?? 0} pixels mapped`}, ${Math.round(under.covered * 100)}% covered, ${Math.round(under.flier * 100)}% of it a flier's paint, ${Math.round(theirs * 100)}% mapped to a replayed seat, ${playing.has(k) ? "playing" : "not playing"}`;
        if (flier && count <= FLIGHT_SAMPLES) {
          named.set(seat, count);
          flown.push(what);
        } else
          off.push(
            flier
              ? `${what}, its ${count}th sample under a flier (${FLIGHT_SAMPLES} at most in a replay)`
              : what,
          );
      }
    }
  };
  if (asServed)
    fillRead(
      asServed,
      beats,
      untouched.filter((seat) => !edgeWhole.includes(seat)),
    );
  if (slidFills && slidBeats) fillRead(slidFills, slidBeats, edgeWhole);
  note(
    testInfo,
    "G3 flown",
    `${where}: off their settled fill under a flier (named, not read) ${flown.join("; ") || "none"}`,
  );
  note(
    testInfo,
    "G3",
    `${where}: ${replay.seats.length} replayed (${replay.seats.join(" ")}), ${untouched.length} untouched, not read (too small) ${beats.unread.join(" ") || "none"}; the rewound frame ${offsetOf(beats.steps, beats.ref)}, playing at ${playingAt} ms; left at ${replay.seats.map((s) => `${s} ${offsetOf(beats.steps, beats.left.get(s))}`).join(", ")}; home from ${replay.seats.map((s) => `${s} ${offsetOf(beats.steps, beats.home.get(s))}`).join(", ")}; open frames ${beats.open.length} (${offsetOf(beats.steps, beats.open[0])} to ${offsetOf(beats.steps, beats.open.at(-1))}); worst untouched ΔE ${worst.dE.toFixed(2)} at ${worst.at || "none"}; states ${load.states}. ${SWIFTSHADER}.`,
  );
  expect
    .soft(
      off,
      `planks outside the replayed seats off their settled fill, ${where}`,
    )
    .toEqual([]);
  expect
    .soft(
      beats.read
        .filter((s) => beats.left.get(s) === null)
        .map(
          (s) =>
            `${s}: at most ${((beats.most.get(s) ?? 0) * 100).toFixed(0)}% off the rewound frame`,
        ),
      `replayed seats whose pixels never left the rewound frame (${LEFT_SHARE * 100}% of them more than ${LEAVE_LEVELS} levels off), ${where}`,
    )
    .toEqual([]);
  // The leaving order (Atlas's call (b), sprint 107): each seat's first frame of change is no
  // earlier than its predecessor's less LEAVE_SLACK, and the ripple spreads past it. The riding
  // numbers' lifts (liftsOf) are noted beside it: a covered number hides, so they can't order it.
  const lifts = liftsOf(load, replay, playingAt);
  note(
    testInfo,
    "G3 lifts",
    `${where}: the leaving numbers ride off at ${
      replay.seats
        .filter((seat) => lifts.has(seat))
        .map((seat) => `${seat} ${lifts.get(seat) ?? "never"}`)
        .join(", ") || "none shown before playing"
    } (ms after landed)`,
  );
  expect
    .soft(
      backwards(beats.read, beats.left, LEAVE_SLACK),
      `replayed seats whose first change comes more than ${LEAVE_SLACK} frames before their predecessor's, ${where}`,
    )
    .toEqual([]);
  const ends = beats.read.filter(
    (seat) => (beats.left.get(seat) ?? null) !== null,
  );
  if (ends.length >= SPREAD_FROM) {
    const [first, last] = [ends[0] ?? "", ends.at(-1) ?? ""];
    expect
      .soft(
        (beats.left.get(last) ?? 0) - (beats.left.get(first) ?? 0),
        `frames from the first replayed seat's first change (${first}) to the last's (${last}): more than ${LEAVE_SLACK}, ${where}`,
      )
      .toBeGreaterThan(LEAVE_SLACK);
  }
  expect
    .soft(
      beats.open.length,
      `frames of the open (every replayed seat left, none at its done fill, nothing moving), ${where}`,
    )
    .toBeGreaterThan(0);
  const lastOpen = beats.open.at(-1) ?? Number.POSITIVE_INFINITY;
  expect
    .soft(
      beats.read
        .filter(
          (s) => (beats.home.get(s) ?? Number.POSITIVE_INFINITY) <= lastOpen,
        )
        .map(
          (s) => `${s} home from ${offsetOf(beats.steps, beats.home.get(s))}`,
        ),
      `replayed seats refitted before the open's last frame (${offsetOf(beats.steps, beats.open.at(-1))}), ${where}`,
    )
    .toEqual([]);
  expect
    .soft(
      backwards(beats.read, beats.home),
      `replayed seats refitted more than ${ORDER_SLACK} frame before their predecessor, ${where}`,
    )
    .toEqual([]);
  // The numbers.
  if (wide) {
    const cover = coverRead(covers, load.restInk, map, seats, replay);
    note(
      testInfo,
      "G3 cover",
      `${where}: untouched numbers on their own planks ${cover.onPlank.join(" ") || "none"}; ${cover.seen.join(", ") || "none covered"}; under a plank (the alpha it is drawn at): ${cover.faint.join(", ") || "none"}`,
    );
    expect
      .soft(
        cover.shouldHide,
        `numbers shown though a moving plank drawn at alpha ${COVER_ALPHA} or more covered them, ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        cover.shouldKeep,
        `numbers whose plank showed round them at every frame, off their settled ink, ${where}`,
      )
      .toEqual([]);
  } else {
    // The ink at 390: every number but the replay's keeps its colour, opacity and shown state.
    const skip = new Set([...replay.in, ...replay.out].map(String));
    const line = (n: Ink[number]) =>
      `${n.text} ${n.color} ${n.opacity} ${n.shown}`;
    const want = load.restInk
      .filter((n) => n.from === "drawing" && !skip.has(n.text))
      .map(line)
      .sort();
    const changed = [...load.ink]
      .filter(([offset]) => offset >= DURATION - LEAD)
      .flatMap(([offset, ink]) => {
        const now = ink
          .filter((n) => n.from === "drawing" && !skip.has(n.text))
          .map(line)
          .sort();
        return JSON.stringify(now) === JSON.stringify(want)
          ? []
          : [`${offset} ms: ${now.join(", ")}`];
      });
    expect
      .soft(
        changed,
        `frames where the numbers but the replay's are off their ink at rest, ${where}`,
      )
      .toEqual([]);
  }
  const swap = swapRead(load, replay, playingAt);
  note(
    testInfo,
    "G3 swap",
    `${where}: ${swap.read} seat frames read in the loft; together at ${swap.together.join(", ") || "none"}; ${swap.misplaced.slice(0, 6).join("; ") || "each R in its N's place"}`,
  );
  expect
    .soft(
      swap.together,
      `frames showing a seat's leaving number and its new number together, ${where}`,
    )
    .toEqual([]);
  expect
    .soft(
      swap.misplaced,
      `frames after the rewind and before playing where a leaving number isn't in its new number's lettering place, ${where}`,
    )
    .toEqual([]);
  expect.soft(load.errors, `console errors, ${where}`).toEqual([]);
}

test(`G3 only the replayed seats move, in the order: in Full on the clock at 1440 x 900 and 390 x 664 on the default server, and at both on the 1-since records (the only ones with untouched planks since 107: one replayed seat, and one more for each merged sprint not yet dated by its merge record), from the loft's last ${LEAD} ms to done: every plank outside the replayed seats keeps its settled fill (its median within ${PLANK_L} in OKLab L and ${PLANK_DE} ΔE of its own settled median, opaque, read on a seat map of that very frame, every fourth; a plank mapping no pixel read too; a sample where a flier is read over it from the map passes, while the replay plays, named, not read, on at most ${FLIGHT_SAMPLES} samples a replay); each replayed seat's pixels leave the rewound hull (${LEFT_SHARE * 100}% of them more than ${LEAVE_LEVELS} levels off its last frame before playing), the seats leave in the order (each seat's first change no earlier than the one before it less ${LEAVE_SLACK} frames, since a plank passing over a seat reads as it leaving, and from ${SPREAD_FROM} seats the last more than ${LEAVE_SLACK} frames after the first), the hull stands open (a frame unmoved over 4 frames with every replayed seat left and none refitted) before any seat is refitted, and they are refitted in the order (each no earlier than the seat before it less ${ORDER_SLACK} frame); seats mapping fewer than ${TOO_SMALL} pixels are named, not read; the numbers (Iris's 3.1 and 3.5, kept for every seat): at 1440 a number the replay doesn't touch that a moving plank drawn at alpha ${COVER_ALPHA} or more covers on two samples running is hidden while covered (Iris's sprint 103 ruling; the alpha read from the map passes), and one its plank never stops showing round keeps its ink; at 390 every number but the replay's keeps its ink; at both no seat's leaving and new numbers show together from the loft's first frame, and once rewound each leaving number stands in its new number's lettering place until the replay plays`, async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(1_200_000);
  await onlyTheReplayed(browser, DEFAULT_TOLD, DESK, testInfo);
  await onlyTheReplayed(browser, DEFAULT_TOLD, PHONE, testInfo);
  if (TOLD) {
    const one = await sinceSite(crew, 1);
    expect
      .soft(one.seen, `${one.where} shows its records`)
      .toBe("dated as told");
    await onlyTheReplayed(browser, one, DESK, testInfo);
    // At 390 too (Lens on 1a9da83): since 107's retro every seat replays on the default server, so
    // only these records hold untouched planks and numbers to read at the phone's window, as E20
    // read them.
    await onlyTheReplayed(browser, one, PHONE, testInfo);
  }
});

// ---------------------------------------------------------------------------------------------
// G4

test(`G4 the refit is capped: in Full on the clock at 1440 x 900, on the 1-since records, the default server and the 22-since records, from the first new plank's start (the open's last still frame) to the last replayed seat's settled pixels (every one read at its done fill to the end) is at most ${REFIT_MS} ms (a frame's slack for the clock's 16 ms grid), and the out is over within ${OUT_MS} ms of playing`, async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(900_000);
  const cases: Promise<Told>[] = [];
  if (TOLD) cases.push(sinceSite(crew, 1));
  cases.push(Promise.resolve(DEFAULT_TOLD));
  if (TOLD) cases.push(sinceSite(crew, 22));
  const counts = new Set<number>();
  for (const pending of cases) {
    const told = await pending;
    const where = `on ${told.where}`;
    expect
      .soft(told.seen, `${told.where} shows its records`)
      .not.toMatch(/not|shows/);
    const replay = told.replay as Replay;
    // A count already read is the same replay (the chunk's schedule is the count's): since 107's
    // retro the default server replays all 22, so the 22-since records add only shard 4's minutes.
    if (counts.has(replay.seats.length)) {
      note(
        testInfo,
        "G4",
        `${where}: ${replay.seats.length} replayed, a count already read; not read again`,
      );
      continue;
    }
    counts.add(replay.seats.length);
    const map = await restMap(browser, told.base, DESK);
    expect(map, `the seat map at rest, ${where}`).not.toBeNull();
    if (!map) continue;
    const { beats, load } = await beatsOf(
      browser,
      told.base,
      DESK,
      map,
      replay,
    );
    const time = (k: number | null | undefined) =>
      k === null || k === undefined
        ? Number.NaN
        : (beats.steps.find((s) => s.k === k)?.offset ?? Number.NaN);
    const playing =
      beats.steps.find((s) => s.moment === "playing")?.offset ?? Number.NaN;
    const start = time(beats.open.at(-1));
    const end = time(beats.settled);
    const lastLeft = Math.max(
      ...beats.read.map((s) => time(beats.left.get(s))),
    );
    note(
      testInfo,
      "G4",
      `${where}: ${replay.seats.length} replayed, not read (too small) ${beats.unread.join(" ") || "none"}; playing at ${playing} ms, the last seat left at ${lastLeft} ms, the open ${offsetOf(beats.steps, beats.open[0])} to ${offsetOf(beats.steps, beats.open.at(-1))}, settled from ${offsetOf(beats.steps, beats.settled)}: refit ${end - start} ms; moved px per frame from playing ${movedFrom(beats, playing)}; states ${load.states}. ${SWIFTSHADER}.`,
    );
    expect
      .soft(beats.open.length, `frames of the open, ${where}`)
      .toBeGreaterThan(0);
    expect
      .soft(
        end - start,
        `ms from the open's last still frame to every replayed seat settled, ${where}`,
      )
      .toBeLessThanOrEqual(REFIT_MS + CLOCK_FRAME);
    expect
      .soft(
        lastLeft - playing,
        `ms from playing to the last replayed seat leaving its seat, ${where}`,
      )
      .toBeLessThanOrEqual(OUT_MS);
    expect.soft(load.errors, `console errors, ${where}`).toEqual([]);
  }
});
