import { type Browser, expect } from "@playwright/test";
import { crewTest as test } from "./crew-feed";
import { DURATION, note, runTo } from "./model";
import {
  addPass,
  type Box,
  CLOCK_FRAME,
  canvasAlone,
  canvasClip,
  hooksNow,
  inkRead,
  type Median,
  mapOf,
  mapOfCodes,
  OUT_MS,
  PLAYED_MS,
  paintSeats,
  passPaint,
  pixelsOff,
  REFIT_MS,
  type Replay,
  restMap,
  type SeatMap,
  SLACK_MS,
  seatChanged,
  seatMedians,
  seatsFor,
} from "./moment";
import { deltaE, type Image } from "./pixels";
import {
  DEFAULT_TOLD,
  DESK,
  LEVELS,
  landed,
  PHONE,
  sinceSite,
  TOLD,
  TOO_SMALL,
  type Told,
} from "./replay";
import { ORDER, PLANK_IDS } from "./retros";
import { oklabL } from "./wash";
import { openModel } from "./webgl";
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
 * sprint 107). A seat's first change can be another seat's leaving plank passing over it, since both
 * are pencil hatch: on the integrated head (d93ffa8) 5.1's plank 68 drifts astern over 4.0, which
 * read 6 frames before 1.3 at 1440 and 9 at 390, and the thin 1.0 read 3 after 5.1, while the chunk
 * starts seat i at i x 30 ms. LEAVE_SPREAD keeps it honest: from SPREAD_FROM read seats on, the last
 * seat's first change comes more than the slack after the first's, so a reversed or shuffled ripple
 * still goes red (the reversed mutant in .crew/sprint/107/probe.md).
 */
const LEAVE_SLACK = 9;
const SPREAD_FROM = 10;

// ---------------------------------------------------------------------------------------------
// The replay on the clock, frame by frame (G3, G4, G5 and G6)

/** Frames read before the loft's last, so the rewound hull at rest is read before the replay. */
const LEAD = 6 * CLOCK_FRAME;
/** The most frames a replay load steps: the lead, the start's slack, the replay and 10 frames. */
const MOST_FRAMES = Math.ceil(
  (LEAD + SLACK_MS + PLAYED_MS + 10 * CLOCK_FRAME) / CLOCK_FRAME,
);
/**
 * Iris's 3.5 kept for every seat: the loft's first 18 frames (each seat rewinds to its leaving
 * plank over the first 240 ms) and four in the loft after, where only the numbers are read.
 */
const REWIND = [
  ...Array.from({ length: 18 }, (_, k) => (k + 1) * CLOCK_FRAME),
  480,
  800,
  1600,
  2096,
];
/** The rewind is over, with a frame's slack: from here each R letters in its N's place. */
const REWOUND = 240 + 2 * CLOCK_FRAME;

type Ink = Awaited<ReturnType<typeof inkRead>>;

type Step = {
  /** The frame's index from the lead's first frame, the same instant in every load. */
  k: number;
  /** ms after the landed frame. */
  offset: number;
  moment: string | null;
  marked: string | null;
  state: string | null;
};

type Load = {
  clip: Box | null;
  steps: Step[];
  rest: Image | null;
  restInk: Ink;
  ink: Map<number, Ink>;
  restHooks: Awaited<ReturnType<typeof hooksNow>> | null;
  states: string;
  errors: string[];
};

/**
 * One load of `base`/ on the clock, held at its landed frame, then (with `ink`) stepped to each
 * REWIND offset for the numbers, then to LEAD before the loft's duration and frame by frame from
 * there until 4 frames past done (or `frames` frames, or MOST_FRAMES): each frame's hooks, the canvas
 * alone at every `every`th (handed to `shot`), the numbers at every other with `ink`; then 4 frames
 * more for the rest frame. `pass` paints the seats for a map pass, or null for the page as it is.
 * Every load is stepped alike from its landed frame, so a frame k of each is the same instant.
 */
async function replayLoad(
  browser: Browser,
  base: string,
  size: { width: number; height: number },
  options: {
    pass: number | null;
    every: number;
    ink: boolean;
    frames?: number;
    shot?: (step: Step, image: Image, ink: Ink | null) => void;
  },
): Promise<Load> {
  const run = await openModel(browser, { ...size, clock: true });
  const out: Load = {
    clip: null,
    steps: [],
    rest: null,
    restInk: [],
    ink: new Map(),
    restHooks: null,
    states: "",
    errors: run.errors,
  };
  try {
    if (options.pass !== null)
      await run.context.addInitScript(paintSeats, passPaint(options.pass));
    const { t } = await landed(run, base);
    out.clip = await canvasClip(run.page);
    if (!out.clip || Number.isNaN(t)) return out;
    if (options.ink)
      for (const offset of REWIND) {
        await runTo(run, t + offset);
        out.ink.set(offset, await inkRead(run.page));
      }
    await runTo(run, t + DURATION - LEAD);
    let doneFor = 0;
    const most = options.frames ?? MOST_FRAMES;
    for (let k = 0; k < most && doneFor < 4; k++) {
      const [now, hooks] = await Promise.all([
        run.page.evaluate(() => performance.now()),
        hooksNow(run.page),
      ]);
      const step: Step = {
        k,
        offset: Math.round(now - t),
        moment: hooks.moment,
        marked: hooks.marked,
        state: hooks.state,
      };
      out.steps.push(step);
      const ink = options.ink && k % 2 === 0 ? await inkRead(run.page) : null;
      if (ink) out.ink.set(step.offset, ink);
      if (options.shot && k % options.every === 0)
        options.shot(step, await canvasAlone(run.page, out.clip), ink);
      if (hooks.moment === "done" && options.frames === undefined) doneFor++;
      await run.step(CLOCK_FRAME);
    }
    await run.step(4 * CLOCK_FRAME);
    out.rest = await canvasAlone(run.page, out.clip);
    out.restHooks = await hooksNow(run.page);
    if (options.ink) out.restInk = await inkRead(run.page);
    out.states = (await run.states())
      .map((s) => `${s.state}@${(s.t - t).toFixed(0)}`)
      .join(" > ");
    return out;
  } finally {
    await run.close();
  }
}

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
  // A seat has left at its first frame LEFT_SHARE off the rewound frame. That can be another
  // seat's plank passing over it (4.0 under 5.1's 68 on de71f1f, 6 frames early at 1440, 9 at 390),
  // so the leaving order is read from the leaving numbers (`liftsOf`), and this read stands for
  // "every replayed seat's pixels change". Reading "stays left until the open" instead dated a
  // seat's last return into the band on 317e39a (63 inverted pairs at 1440): with 21 planks
  // crossing the stern over an open hull, a seat's pixels go in and out of it several times.
  for (const seat of read) {
    left.set(seat, ks.find((k) => off(k, seat) >= LEFT_SHARE) ?? null);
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
    hidden: boolean;
    ink: string;
  }[];
};

/**
 * Iris's 3.1, both ways, kept for Fb ("no number stands on a moving plank that isn't its own"),
 * over the numbers of the seats the replay doesn't touch that stand on their own plank at rest: a
 * number whose plank shows none of its own pixels round its middle (opaque, so a plank is over it)
 * on two sampled frames running is covered, and must be hidden at the second and at every sample
 * it stays covered; a number whose plank shows round its middle at every sample keeps its settled
 * ink. A number between the two (a fading plank partly over it) is left to the build either way.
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
  const before = new Set<number>();
  const clouded = new Set<number>();
  for (const cover of covers) {
    const now = new Set<number>();
    for (const read of cover.reads) {
      if (!keys.has(read.key)) continue;
      const rest = onPlank.find((n) => n.key === read.key);
      const over = read.share === 0 && read.opaque;
      if (over) now.add(read.key);
      if (read.share < 0.6) clouded.add(read.key);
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
  return { onPlank: onPlank.map((n) => n.text), seen, shouldHide, shouldKeep };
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

/** G3's sampling of the map passes: every fourth frame (64 ms on the clock). */
const MAP_EVERY = 4;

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
  const codes = new Map<number, Int16Array>();
  const seats = seatsFor(told.retros);
  const untouched = ORDER.filter((s) => !replay.seats.includes(s));
  let map: SeatMap | null = null;
  if (untouched.length === 0) {
    // Every seat replays (the default server since 107's retro), so no plank is left to keep its
    // fill and no untouched number to cover: the three clocked map passes, which read only those,
    // would cost shard 4 about 3 minutes a window for nothing. The rest map is restMap's (the
    // unmarked settled hull after a played replay, the same frame the passes' rests read).
    map = await restMap(browser, told.base, size);
    expect(map, `the seat map at rest, ${where}`).not.toBeNull();
  } else {
    const rests: Image[] = [];
    const clips: (Box | null)[] = [];
    for (let pass = 0; pass < 3; pass++) {
      const load = await replayLoad(browser, told.base, size, {
        pass,
        every: MAP_EVERY,
        ink: false,
        shot: (step, image) =>
          codes.set(step.k, addPass(codes.get(step.k), image, pass)),
      });
      clips.push(load.clip);
      if (load.rest) rests.push(load.rest);
    }
    const first = clips[0] ?? null;
    expect(first, `the canvas's clip, ${where}`).not.toBeNull();
    if (first) {
      expect
        .soft(clips, `each pass's canvas clip, the first's, ${where}`)
        .toEqual([first, first, first]);
      map = mapOf(rests, first);
    }
  }
  if (!map) return;
  const clip = map.clip;
  const frameMedians = new Map<number, Map<string, Median>>();
  const covers: Cover[] = [];
  const seatOfText = new Map([...seats].map(([seat, n]) => [String(n), seat]));
  const { beats, load } = await beatsOf(browser, told.base, size, map, replay, {
    ink: true,
    shot: (step, image, ink) => {
      const raw = codes.get(step.k);
      if (!raw) return;
      codes.delete(step.k);
      const frameMap = mapOfCodes(raw, clip);
      frameMedians.set(step.k, seatMedians(image, frameMap));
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
  const playingAt =
    beats.steps.find((s) => s.moment === "playing")?.offset ??
    Number.POSITIVE_INFINITY;
  // Every plank the replay doesn't touch keeps its settled fill, on each sampled frame's own map.
  const settled = beats.rest ? seatMedians(beats.rest, map) : new Map();
  const off: string[] = [];
  let worst = { dE: 0, at: "" };
  for (const [k, medians] of frameMedians) {
    if (beats.ref !== null && k < beats.ref) continue;
    for (const seat of untouched) {
      const [now, rest] = [medians.get(seat), settled.get(seat)];
      if (!now || !rest || now.n < 12 || rest.n < 12) continue;
      const dE = deltaE(now.rgba.slice(0, 3), rest.rgba.slice(0, 3));
      if (dE > worst.dE)
        worst = { dE, at: `${seat} at ${offsetOf(beats.steps, k)}` };
      if (!sameFill(now, rest))
        off.push(
          `${seat} (${seats.get(seat)}) at ${offsetOf(beats.steps, k)}: ΔE ${dE.toFixed(1)}, alpha ${now.rgba[3]}`,
        );
    }
  }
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
      `${where}: untouched numbers on their own planks ${cover.onPlank.join(" ") || "none"}; ${cover.seen.join(", ") || "none covered"}`,
    );
    expect
      .soft(
        cover.shouldHide,
        `numbers shown though a moving plank covered them, ${where}`,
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

test(`G3 only the replayed seats move, in the order: in Full on the clock at 1440 x 900 and 390 x 664 on the default server, and at both on the one-replayed-seat records (the only ones with untouched planks since 107), from the loft's last ${LEAD} ms to done: every plank outside the replayed seats keeps its settled fill (its median within ${PLANK_L} in OKLab L and ${PLANK_DE} ΔE of its own settled median, opaque, read on a seat map of that very frame, every fourth); each replayed seat's pixels leave the rewound hull (${LEFT_SHARE * 100}% of them more than ${LEAVE_LEVELS} levels off its last frame before playing), the seats leave in the order (each seat's first change no earlier than the one before it less ${LEAVE_SLACK} frames, since a plank passing over a seat reads as it leaving, and from ${SPREAD_FROM} seats the last more than ${LEAVE_SLACK} frames after the first), the hull stands open (a frame unmoved over 4 frames with every replayed seat left and none refitted) before any seat is refitted, and they are refitted in the order (each no earlier than the seat before it less ${ORDER_SLACK} frame); seats mapping fewer than ${TOO_SMALL} pixels are named, not read; the numbers (Iris's 3.1 and 3.5, kept for every seat): at 1440 a number the replay doesn't touch that a moving plank covers on two samples running is hidden while covered, and one its plank never stops showing round keeps its ink; at 390 every number but the replay's keeps its ink; at both no seat's leaving and new numbers show together from the loft's first frame, and once rewound each leaving number stands in its new number's lettering place until the replay plays`, async ({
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

test(`G4 the refit is capped: in Full on the clock at 1440 x 900, on the one-replayed-seat records, the default server and the 22-replayed-seat records, from the first new plank's start (the open's last still frame) to the last replayed seat's settled pixels (every one read at its done fill to the end) is at most ${REFIT_MS} ms (a frame's slack for the clock's 16 ms grid), and the out is over within ${OUT_MS} ms of playing`, async ({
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
