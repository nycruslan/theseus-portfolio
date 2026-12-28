import { type Browser, expect, type Page } from "@playwright/test";
import { type Crew, crewTest as test } from "./crew-feed";
import { watchLayoutShift } from "./helpers";
import { FIRST, note, pause, REST, whole } from "./model";
import {
  type Box,
  hooksNow,
  mapOf,
  paintSeats,
  passPaint,
  pixelsOff,
  type SeatMap,
  seatChanged,
  seatMedians,
  seatRegions,
  untilHooks,
} from "./moment";
import { decodePng, deltaE, type Image } from "./pixels";
import { ARRIVAL, holdRefusal } from "./plan";
import {
  DEFAULT_TOLD,
  DESK,
  LEVELS,
  PHONE,
  sinceSite,
  TOLD,
  TOO_SMALL,
  type Told,
} from "./replay";
import { PLANK_IDS } from "./retros";
import { boxesAbove, shipOf } from "./ship";
import { oklabL, tokenColors, washesOf } from "./wash";
import { type ModelOptions, type ModelRun, openModel } from "./webgl";
import { at } from "./window";

// Sprint 108, Fc: seen without WebGL (.crew/sprint/108/contract.md, M1 to M6). A visitor on / whose
// browser runs no script, or refuses WebGL 2, watches the server-drawn 2D hull play Fb's beats on
// the planks laid since the base, in CSS; whoever wouldn't see motion there (Off, reduced motion,
// print) gets the still drawing with those planks rimmed in pencil; and the sentence carries a
// swatch that says what a rim means. Written before the build, red on the sprint's base
// (e6ca686, main's code with the contract): no beats, no marks, no swatch. The readings the contract
// leaves open, and what Pixel and Forge build to, are in .crew/sprint/108/probe.md.
//
// The oracle for which seats replay, their order and each seat's leaving plank is Fb's
// (e2e/moment.ts's replayOf, through e2e/replay.ts's sites), never lib/. The beats are read as the
// browser declares them: every CSS animation in main > [data-plan] is caught as it starts, the
// real-time drawing is shot once at the contract's deadline, and then the animations are paused and
// sought together, frame by frame of beat time, so the order is read on a clock no CI load moves.

/** The contract's beats: 2.8 s from the start, which may come up to 600 ms after load. */
const BEATS_MS = 2800;
const FROM_LOAD_MS = 600;
/** The contract's "slack": Fb's (e2e/moment.ts SLACK_MS). */
const SLACK_MS = 200;
/** E20's per-plank tolerance (e2e/canvas-replay.spec.ts G3): its median within this OKLab L and ΔE. */
const PLANK_L = 0.02;
const PLANK_DE = 4;
/** E20's whole-drawing tolerance: all but this share of covered pixels within LEVELS. */
const OFF_SHARE = 0.01;
/**
 * The beats' end against the settled drawing is read at 48 levels, not LEVELS: a plank whose
 * animation holds its last frame (fill-mode forwards) paints as a group of its own, which redraws
 * the seams' and leaders' edges on a drawing a visitor sees as the same. On a scratch CSS build of
 * the beats (.crew/sprint/108/probe.md) that read, of covered pixels, 2.0% at 8 levels, 0.13% at 32
 * and under 0.1% at 48 at 1440 x 900, and 1.5% at 32 and 0.56% at 48 at 390 x 664. A rim left on
 * still reads (pencil is 53 levels or more off every light wash), and each seat's median is held to
 * E20's tolerance besides.
 */
const END_LEVELS = 48;
/** G3's "left": this share of a seat's mapped pixels more than LEAVE_LEVELS off the rewound frame. */
const LEFT_SHARE = 0.75;
const LEAVE_LEVELS = 16;
/**
 * The leaving order's slack: a leaving plank drifting astern over its neighbour reads as that seat
 * leaving, so each seat's first change may come this much before the one before it (G3's 9 frames,
 * 144 ms, rounded); from SPREAD_FROM seats the last must leave more than this after the first, which
 * a reversed ripple fails.
 */
const ORDER_SLACK = 150;
const SPREAD_FROM = 10;
/** Beat time's sampling: every 20 ms through the out (and past it), every 100 ms after. */
const STEP_OUT = 20;
const OUT_UNTIL = 1100;
const STEP_LATER = 100;
/** G6's marks: inside each replayed seat at least this share of its mapped pixels and this many px. */
const MARK_SHARE = 0.03;
const MARK_PX = 10;
/** A seat's region for "only inside": its mapped pixels and 3 px round them (G6's). */
const REGION_PX = 3;
/** A pixel this near --accent (CIE76) reads as copper. */
const COPPER_DE = 12;
/** M3: how long a marked still is watched for animations after its state. */
const WATCH_MS = 1000;
/** M3's placement: the drawing's top this far down the window, so print and screen shots align. */
const PLACED_TOP = 300;
/** The swatch (contract, "The legend"): 18 x 11 CSS px. */
const SWATCH: [number, number] = [18, 11];
/** Fa's phone line, at most 51 characters (e2e/phone-ship.spec.ts F4). */
const LINE_CHARS = 51;
/**
 * B2.10's bytes on / with Off stored (decoded scripts over a 404's), read on the sprint's base
 * (e6ca686) by this check's own read: 0 B of script for Fc. With WebGL refused G7 holds the same
 * 2,039 B (e2e/ship-moment.spec.ts BASE.scriptOver404), unedited.
 */
const OFF_SCRIPT_OVER_404 = 2039;
/** Beat time's sampling where the order matters less (the phone, no script): every 40 ms. */
const STEP_LEAN = 40;

// ---------------------------------------------------------------------------------------------
// Init scripts

type PlanWatch = {
  anims: Animation[];
  /** Each animation's name and play state when first seen. */
  seen: string[];
  refusedAt: number | null;
  starts: number[];
  t0: number;
  /** performance.now() at [data-model]'s first data-state (sprint 129, M4's arrival window). */
  stateAt?: number;
};

/**
 * Every animation in main > [data-plan] on the document's timeline, caught each frame from the
 * first and kept (so a finished one can still be sought), and the time the control turned refused
 * (Full and Calm disabled), read when the DOM changes.
 */
function watchPlan() {
  const plan: PlanWatch = {
    anims: [],
    seen: [],
    refusedAt: null,
    starts: [],
    t0: 0,
  };
  (window as Window & { __plan?: PlanWatch }).__plan = plan;
  // The refusal's time from the commit that disables the buttons, before the frame that styles it.
  const refused = () => {
    if (
      plan.refusedAt === null &&
      document.querySelector("[data-motion] button:disabled")
    )
      plan.refusedAt = performance.now();
  };
  new MutationObserver(() => {
    if (
      plan.stateAt === undefined &&
      document.querySelector("[data-model]")?.hasAttribute("data-state")
    )
      plan.stateAt = performance.now();
  }).observe(document, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["data-state"],
  });
  new MutationObserver(refused).observe(document, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["disabled"],
  });
  const poll = () => {
    for (const a of document.getAnimations()) {
      const target = (a.effect as KeyframeEffect | null)?.target;
      if (
        a.timeline === document.timeline &&
        target?.closest("main > [data-plan]") &&
        !plan.anims.includes(a)
      ) {
        plan.anims.push(a);
        plan.seen.push(
          `${(a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty ?? a.constructor.name} on <${target.tagName.toLowerCase()}> ${a.playState}`,
        );
      }
    }
    refused();
    requestAnimationFrame(poll);
  };
  requestAnimationFrame(poll);
}

/** With no script, the same catch from the test, once (no frame callback runs there). */
function catchPlan() {
  const w = window as Window & { __plan?: PlanWatch };
  const anims = document.getAnimations().filter((a) => {
    const target = (a.effect as KeyframeEffect | null)?.target;
    return (
      a.timeline === document.timeline &&
      Boolean(target?.closest("main > [data-plan]"))
    );
  });
  w.__plan = {
    anims,
    seen: anims.map(
      (a) => `${(a as CSSAnimation).animationName} ${a.playState}`,
    ),
    refusedAt: null,
    starts: [],
    t0: 0,
  };
  return anims.length;
}

const planSeen = (page: Page) =>
  page.evaluate(
    () => (window as Window & { __plan?: PlanWatch }).__plan?.seen ?? null,
  );

// ---------------------------------------------------------------------------------------------
// The drawing's reads

/**
 * The shown drawing's box at the window, whole px, cut to the viewport, as e2e/moment.ts's offMap
 * takes it, and above the shown motion control where it overlaps (below 768 px main's slot lies on
 * the drawing's foot at 390 x 664, and its buttons restyle when the control turns refused); with
 * `top`, the page is first scrolled so the drawing's top lies `top` px down.
 */
async function drawingClip(page: Page, top?: number): Promise<Box | null> {
  const read = await page.evaluate((top) => {
    const svg = () =>
      [...document.querySelectorAll("main > [data-plan] .plan-view svg")].find(
        (el) => el.getClientRects().length > 0,
      );
    const first = svg()?.getBoundingClientRect();
    if (first && top !== null)
      scrollTo(0, Math.round(first.top + scrollY - top));
    const r = svg()?.getBoundingClientRect();
    const motion = [...document.querySelectorAll("[data-motion]")]
      .map((el) => el.getBoundingClientRect())
      .find(
        (m) =>
          r &&
          m.width > 0 &&
          m.left < r.right &&
          m.right > r.left &&
          m.top < r.bottom &&
          m.bottom > r.top,
      );
    return r
      ? {
          x: r.left,
          y: r.top,
          width: r.width,
          height: (motion ? Math.min(r.bottom, motion.top) : r.bottom) - r.top,
          vw: innerWidth,
          vh: innerHeight,
        }
      : null;
  }, top ?? null);
  if (!read) return null;
  const w = whole(read);
  const x = Math.max(0, w.x);
  const y = Math.max(0, w.y);
  const clip = {
    x,
    y,
    width: Math.min(read.vw, w.x + w.width) - x,
    height: Math.min(read.vh, Math.floor(read.y + read.height)) - y,
  };
  return clip.width > 0 && clip.height > 0 ? clip : null;
}

const shot = async (page: Page, clip: Box) =>
  decodePng(await page.screenshot({ clip }));

const frames = (page: Page) =>
  page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      ),
  );

type Rgb = [number, number, number];
const TOKENS = [
  "--wash-0",
  "--wash-1",
  "--wash-2",
  "--wash-3",
  "--card-old",
  "--accent",
] as const;

/** The server's settled drawing: shot, seat map and tokens, from a page whose refusal is held. */
type Settled = {
  clip: Box;
  image: Image;
  map: SeatMap;
  tokens: Record<string, Rgb | null>;
  /** Animations seen in the drawing before the refusal (none, by the contract). */
  seen: string[] | null;
  /** The lettering's boxes in `clip` (letterBoxes). */
  letters: ClipBox[];
};

/**
 * Print's own unmarked drawing (sprint 124, La; Atlas's call on M3): fit 1 is `screen and`, so on
 * paper the band keeps the full key plan and its split form (1408 x 309 at 1440 x 900, the drawing
 * 1798 px wide, where the screen's is 1408 x 439 and 2109 px), and the screen's settled drawing is
 * another scale. Print is always marked (app/globals.css, "The marked still": `--marked` on in print),
 * so its reference is the same printed page with that space toggle unset, the rims and the hull's
 * clip off: the drawing at print's scale, unmarked.
 */
const PRINT_UNMARKED =
  ".sheet > [data-plan][data-out] { --marked: initial !important; }";

async function settledRead(
  browser: Browser,
  base: string,
  size: { width: number; height: number },
  top?: number,
  print = false,
): Promise<Settled | null> {
  // The refusal is held, so there are no beats to wait out (`beats`).
  const run = await openModel(browser, { ...size, refuse: true, beats: true });
  try {
    await run.context.addInitScript(holdRefusal);
    await run.context.addInitScript(watchPlan);
    if (print) await run.page.emulateMedia({ media: "print" });
    await run.goto(`${base}/`);
    if (print) await run.page.addStyleTag({ content: PRINT_UNMARKED });
    await run.page.waitForSelector('[data-motion][data-mode="full"]', {
      state: "attached",
      timeout: 15_000,
    });
    await frames(run.page);
    const clip = await drawingClip(run.page, top);
    if (!clip) return null;
    const image = await shot(run.page, clip);
    const tokens = (await tokenColors(
      run.page,
      TOKENS,
      "main > [data-plan]",
    )) as Record<string, Rgb | null>;
    const seen = await planSeen(run.page);
    const letters = await letterBoxes(run.page, clip);
    // e2e/moment.ts's three passes, each plank painted through its data-wash, shot in this clip.
    const passes: Image[] = [];
    for (let pass = 0; pass < 3; pass++) {
      await run.page.evaluate(paintSeats, passPaint(pass));
      await frames(run.page);
      passes.push(await shot(run.page, clip));
    }
    const map = mapOf(passes, clip);
    return { clip, image, map, tokens, seen, letters };
  } finally {
    await run.close();
  }
}

const rgbOf = (rgba: readonly number[]): Rgb => [
  rgba[0] ?? 0,
  rgba[1] ?? 0,
  rgba[2] ?? 0,
];

/** E20's per-plank reading: within PLANK_L in OKLab L and PLANK_DE ΔE. */
const nearFill = (a: Rgb, b: Rgb) =>
  Math.abs(oklabL(a) - oklabL(b)) <= PLANK_L && deltaE(a, b) <= PLANK_DE;

/** The whole drawing against the settled one: covered pixels more than LEVELS off. */
function drawingOff(image: Image, settled: Image, levels = LEVELS) {
  const { covered, off } = pixelsOff(image, settled, levels);
  return { covered, off, share: covered ? off / covered : 1 };
}

/** Seats the map reads plank by plank (TOO_SMALL and under are named, not read). */
const readable = (map: SeatMap, seats: readonly string[]) =>
  seats.filter((s) => (map.seats[s]?.pixels ?? 0) >= TOO_SMALL);

/** A box in a clip's own pixels: [left, top, right, bottom). */
type ClipBox = [number, number, number, number];

/**
 * The drawing's lettering (each shown `.plan-view > span`), 2 px round, in `clip`'s pixels. The
 * copper read is the rim's ("never copper"), so it counts only the hull's planks (`hullOf`) and
 * leaves the numbers' glyphs on them out: CI's renderer gives text LCD antialiasing, whose coloured
 * fringes read near copper. In print the drawing's box also holds the page's text (the notes, the
 * key's values, the foot, the contact links), and those fringes were CI's 53 px, reproduced here
 * with an LCD fontconfig (.crew/sprint/108/probe.md, fix round 2).
 */
function letterBoxes(page: Page, clip: Box): Promise<ClipBox[]> {
  return page.evaluate(
    (clip) =>
      [...document.querySelectorAll("main > [data-plan] .plan-view > span")]
        .filter((el) => el.getClientRects().length > 0)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return [
            Math.floor(r.left - clip.x - 2),
            Math.floor(r.top - clip.y - 2),
            Math.ceil(r.right - clip.x + 2),
            Math.ceil(r.bottom - clip.y + 2),
          ] as ClipBox;
        }),
    clip,
  );
}

const copper = (
  image: Image,
  accent: Rgb | null,
  letters: readonly ClipBox[] = [],
  within: (i: number) => boolean = () => true,
) => {
  if (!accent) return Number.NaN;
  const lettered = (i: number) => {
    const [x, y] = [i % image.width, Math.floor(i / image.width)];
    return letters.some(([l, t, r, b]) => x >= l && x < r && y >= t && y < b);
  };
  let n = 0;
  for (let i = 0; i < image.width * image.height; i++)
    if (
      (image.data[i * 4 + 3] ?? 0) > 200 &&
      within(i) &&
      !lettered(i) &&
      deltaE(
        [
          image.data[i * 4] ?? 0,
          image.data[i * 4 + 1] ?? 0,
          image.data[i * 4 + 2] ?? 0,
        ],
        accent,
      ) <= COPPER_DE
    )
      n++;
  return n;
};

// ---------------------------------------------------------------------------------------------
// The beats

type Sample = {
  t: number;
  medians: Map<string, { n: number; rgba: [number, number, number, number] }>;
  /** Each seat's share of mapped pixels more than LEAVE_LEVELS off the rewound frame. */
  fromRewound: Map<string, number>;
  /** … and off the settled drawing. */
  fromSettled: Map<string, number>;
};

type Beats = {
  /** Animations caught in the drawing, with their declared start and end (performance.now()). */
  count: number;
  seen: string[];
  loadStart: number;
  firstPaint: number | null;
  refusedAt: number | null;
  t0: number | null;
  end: number | null;
  infinite: string[];
  /** The drawing in real time at load + 2.8 s + 600 ms + slack, against the settled one. */
  real: { at: number; share: number } | null;
  samples: Sample[];
  /** The drawing with every animation at its end. */
  done: Image | null;
};

/**
 * One visit with the beats: scripts on with WebGL refused (the refusal on its own idle), or no
 * script. Catches the drawing's animations, shoots the drawing in real time at the contract's
 * deadline from load, then pauses every animation and seeks them together through beat time (0 at
 * the earliest start), sampling each seat's median and its change from the rewound (beat time 0)
 * and settled frames.
 */
async function beatsRead(
  browser: Browser,
  base: string,
  size: { width: number; height: number },
  scripts: boolean,
  settled: Settled,
  step = STEP_OUT,
): Promise<Beats> {
  const options: ModelOptions = scripts
    ? { ...size, refuse: true, beats: true }
    : { ...size, noScript: true, beats: true };
  const run = await openModel(browser, options);
  try {
    if (scripts) await run.context.addInitScript(watchPlan);
    await run.goto(`${base}/`);
    if (!scripts) {
      await run.page.evaluate(catchPlan);
      // With no script the first paint can come after load: wait for its entry, up to 2 s.
      const end = Date.now() + 2000;
      while (
        Date.now() < end &&
        !(await run.page.evaluate(
          () => performance.getEntriesByType("paint").length > 0,
        ))
      )
        await pause(50);
    } else {
      // The refusal comes on idle after load; its animations are caught from the next frame.
      const end = Date.now() + 10_000;
      while (Date.now() < end) {
        const caught = await run.page.evaluate(() => {
          const p = (window as Window & { __plan?: PlanWatch }).__plan;
          return p
            ? { refused: p.refusedAt !== null, n: p.anims.length }
            : null;
        });
        if (caught?.refused && caught.n > 0) break;
        if (caught?.refused) {
          await pause(500);
          break;
        }
        await pause(50);
      }
    }
    const timing = await run.page.evaluate(() => {
      const p = (window as Window & { __plan?: PlanWatch }).__plan;
      const [nav] = performance.getEntriesByType(
        "navigation",
      ) as PerformanceNavigationTiming[];
      const paint = performance
        .getEntriesByType("paint")
        .find((e) => e.name === "first-paint");
      const anims = p?.anims ?? [];
      const ends = anims.map((a) => {
        const end = Number(a.effect?.getComputedTiming().endTime ?? 0);
        return Number.isFinite(end) ? end : null;
      });
      return {
        loadStart: nav?.loadEventStart ?? 0,
        firstPaint: paint?.startTime ?? null,
        refusedAt: p?.refusedAt ?? null,
        seen: p?.seen ?? [],
        starts: anims.map((a) =>
          a.startTime === null ? null : Number(a.startTime),
        ),
        ends,
        names: anims.map(
          (a) => (a as CSSAnimation).animationName ?? a.constructor.name,
        ),
        now: performance.now(),
      };
    });
    const starts = timing.starts.filter((s): s is number => s !== null);
    const t0 = starts.length ? Math.min(...starts) : null;
    const infinite = timing.names.filter((_, i) => timing.ends[i] === null);
    const end = timing.starts.reduce<number | null>((max, s, i) => {
      const e = timing.ends[i];
      if (s === null || e === null || e === undefined) return max;
      return Math.max(max ?? 0, s + e);
    }, null);
    // The visitor's view at the deadline, in real time.
    const realAt = timing.loadStart + BEATS_MS + FROM_LOAD_MS + SLACK_MS;
    await pause(Math.max(0, realAt - timing.now) + 50);
    const realImage = await shot(run.page, settled.clip);
    const real = {
      at: realAt,
      share: drawingOff(realImage, settled.image, END_LEVELS).share,
    };
    const beats: Beats = {
      count: timing.starts.length,
      seen: timing.seen,
      loadStart: timing.loadStart,
      firstPaint: timing.firstPaint,
      refusedAt: timing.refusedAt,
      t0,
      end,
      infinite,
      real,
      samples: [],
      done: null,
    };
    if (t0 === null || end === null) return beats;
    await run.page.evaluate(
      ({ starts, t0 }) => {
        const p = (window as Window & { __plan?: PlanWatch }).__plan;
        if (!p) return;
        p.starts = starts.map((s) => s ?? t0);
        p.t0 = t0;
        for (const a of p.anims) a.pause();
      },
      { starts: timing.starts, t0 },
    );
    const seek = (t: number) =>
      run.page.evaluate((t) => {
        const p = (window as Window & { __plan?: PlanWatch }).__plan;
        if (!p) return;
        for (const [i, a] of p.anims.entries())
          a.currentTime = t - ((p.starts[i] ?? p.t0) - p.t0);
      }, t);
    const span = end - t0;
    const times: number[] = [];
    for (let t = 0; t <= Math.min(span, OUT_UNTIL); t += step) times.push(t);
    for (let t = OUT_UNTIL + STEP_LATER; t < span; t += STEP_LATER)
      times.push(t);
    times.push(span);
    let rewound: Image | null = null;
    for (const t of times) {
      await seek(t);
      const image = await shot(run.page, settled.clip);
      rewound ??= image;
      beats.samples.push({
        t,
        medians: seatMedians(image, settled.map),
        fromRewound: seatChanged(image, rewound, settled.map, LEAVE_LEVELS),
        fromSettled: seatChanged(
          image,
          settled.image,
          settled.map,
          LEAVE_LEVELS,
        ),
      });
      if (t === span) beats.done = image;
    }
    return beats;
  } finally {
    await run.close();
  }
}

/** The leaving plank's face (the contract's beat 1): its wash token, or an original's. */
function leavingFaces(told: Told, tokens: Record<string, Rgb | null>) {
  const washes = washesOf(told.retros);
  const faces = new Map<string, Rgb | null>();
  for (const [i, seat] of (told.replay?.seats ?? []).entries()) {
    const out = told.replay?.out[i];
    const wash = typeof out === "number" ? washes.get(out) : undefined;
    faces.set(
      seat,
      out === "original" || out === undefined
        ? (tokens["--card-old"] ?? null)
        : wash === undefined
          ? null
          : (tokens[`--wash-${wash}`] ?? null),
    );
  }
  return faces;
}

/** M1 and M2's reading of one visit, every clause soft. */
function expectBeats(
  beats: Beats,
  settled: Settled,
  told: Told,
  where: string,
  scripts: boolean,
) {
  const replayed = told.replay?.seats ?? [];
  const read = readable(settled.map, replayed);
  const untouched = readable(
    settled.map,
    PLANK_IDS.filter((s) => !replayed.includes(s)),
  );
  expect
    .soft(
      settled.seen,
      `with script, nothing in the drawing animates before the refusal, ${where}`,
    )
    .toEqual([]);
  expect
    .soft(
      beats.count,
      `CSS animations in main > [data-plan] (the beats), ${where}: ${beats.seen.join("; ") || "none"}`,
    )
    .toBeGreaterThan(0);
  expect
    .soft(beats.infinite, `animations that never end, ${where}`)
    .toEqual([]);
  if (beats.t0 === null || beats.end === null) return;
  if (scripts) {
    expect
      .soft(
        beats.refusedAt,
        `the control turned refused (Full and Calm disabled), ${where}`,
      )
      .not.toBeNull();
    expect
      .soft(
        beats.t0 - (beats.refusedAt ?? Number.NaN),
        `the beats start when the control turns refused, not before (ms from the refusal, a frame's slack), ${where}`,
      )
      .toBeGreaterThanOrEqual(-17);
    expect
      .soft(
        beats.end - (beats.refusedAt ?? Number.NaN),
        `the beats end at most ${BEATS_MS} + ${SLACK_MS} ms after the control turned refused (ms), ${where}`,
      )
      .toBeLessThanOrEqual(BEATS_MS + SLACK_MS);
  } else {
    expect
      .soft(
        beats.t0 - (beats.firstPaint ?? Number.NaN),
        `with no script the beats start on first paint (ms after it, at most 250), ${where}`,
      )
      .toBeLessThanOrEqual(250);
  }
  expect
    .soft(
      beats.end - beats.loadStart,
      `the beats end by ${BEATS_MS} + ${FROM_LOAD_MS} + ${SLACK_MS} ms from load (ms), ${where}`,
    )
    .toBeLessThanOrEqual(BEATS_MS + FROM_LOAD_MS + SLACK_MS);
  expect
    .soft(
      beats.real?.share,
      `in real time at load + ${BEATS_MS + FROM_LOAD_MS + SLACK_MS} ms the drawing is the settled one (share of covered pixels more than ${END_LEVELS} levels off), ${where}`,
    )
    .toBeLessThanOrEqual(OFF_SHARE);
  if (beats.done)
    expect
      .soft(
        drawingOff(beats.done, settled.image, END_LEVELS).share,
        `with every animation at its end the drawing is the server's settled one, unrimmed (share of covered pixels more than ${END_LEVELS} levels off), ${where}`,
      )
      .toBeLessThanOrEqual(OFF_SHARE);
  const first = beats.samples[0];
  const last = beats.samples.at(-1);
  const rest = seatMedians(settled.image, settled.map);
  // Beat 1: at beat time 0 each replayed seat shows the plank that held it at the base.
  const faces = leavingFaces(told, settled.tokens);
  const notRewound = read.filter((seat) => {
    const face = faces.get(seat);
    const now = first?.medians.get(seat);
    return !face || !now || !nearFill(rgbOf(now.rgba), face);
  });
  expect
    .soft(
      notRewound,
      `replayed seats not showing their leaving plank's face (its wash, or an original's) at the beats' start, ${where}`,
    )
    .toEqual([]);
  // Each replayed seat changes, then returns.
  const neverChanged = read.filter(
    (seat) =>
      !beats.samples.some((s) => (s.fromSettled.get(seat) ?? 0) >= LEFT_SHARE),
  );
  expect
    .soft(
      neverChanged,
      `replayed seats whose pixels never change (${LEFT_SHARE * 100}% of them more than ${LEAVE_LEVELS} levels off the settled drawing), ${where}`,
    )
    .toEqual([]);
  const notBack = read.filter((seat) => {
    const now = last?.medians.get(seat);
    const was = rest.get(seat);
    return !now || !was || !nearFill(rgbOf(now.rgba), rgbOf(was.rgba));
  });
  expect
    .soft(
      notBack,
      `replayed seats not back at their settled fill at the end, ${where}`,
    )
    .toEqual([]);
  // The order: each seat's first change from the rewound frame.
  const left = read.map((seat) => ({
    seat,
    t:
      beats.samples.find((s) => (s.fromRewound.get(seat) ?? 0) >= LEFT_SHARE)
        ?.t ?? null,
  }));
  expect
    .soft(
      left.filter((l) => l.t === null).map((l) => l.seat),
      `replayed seats that never leave the rewound frame, ${where}`,
    )
    .toEqual([]);
  const order = replayed
    .map((seat) => left.find((l) => l.seat === seat))
    .filter((l): l is { seat: string; t: number } => l?.t != null);
  const early = order.filter(
    (l, i) => i > 0 && l.t < (order[i - 1]?.t ?? 0) - ORDER_SLACK,
  );
  expect
    .soft(
      early.map((l) => `${l.seat} at ${l.t}`),
      `seats leaving more than ${ORDER_SLACK} ms before the seat before them in merge order (${order.map((l) => `${l.seat} ${l.t}`).join(", ")}), ${where}`,
    )
    .toEqual([]);
  if (order.length >= SPREAD_FROM)
    expect
      .soft(
        (order.at(-1)?.t ?? 0) - (order[0]?.t ?? 0),
        `from the first seat to the last in merge order, ms between their leaving (a ripple oldest first), ${where}`,
      )
      .toBeGreaterThan(ORDER_SLACK);
  // No plank outside the replayed seats changes.
  const moved: string[] = [];
  for (const s of beats.samples)
    for (const seat of untouched) {
      const now = s.medians.get(seat);
      const was = rest.get(seat);
      if (
        !now ||
        !was ||
        now.rgba[3] < 250 ||
        !nearFill(rgbOf(now.rgba), rgbOf(was.rgba))
      )
        moved.push(`${seat} at ${s.t}`);
    }
  expect
    .soft(
      moved.slice(0, 12),
      `planks outside the replayed seats off their settled fill (${PLANK_L} L, ${PLANK_DE} ΔE) at a sampled beat time (${untouched.length} read), ${where}`,
    )
    .toEqual([]);
}

function noteBeats(
  testInfo: Parameters<typeof note>[0],
  beats: Beats,
  told: Told,
  settled: Settled,
  where: string,
) {
  const replayed = told.replay?.seats ?? [];
  note(
    testInfo,
    "beats",
    `${where}: ${beats.count} animations (${[...new Set(beats.seen)].slice(0, 6).join("; ") || "none"}); load ${beats.loadStart.toFixed(0)}, first paint ${beats.firstPaint?.toFixed(0)}, refused ${beats.refusedAt?.toFixed(0) ?? "-"}, start ${beats.t0?.toFixed(0) ?? "-"}, end ${beats.end?.toFixed(0) ?? "-"}; real-time share off ${beats.real?.share.toFixed(4)}; ${beats.samples.length} samples; ${replayed.length} replayed, not read (too small) ${replayed.filter((s) => (settled.map.seats[s]?.pixels ?? 0) < TOO_SMALL).join(" ") || "none"}`,
  );
}

/** The told sites M1 and M3 read: the default server, and (on a local build) the one-since records. */
async function sites(crew: Crew | null): Promise<Told[]> {
  if (!TOLD || !crew) return [DEFAULT_TOLD];
  return [DEFAULT_TOLD, await sinceSite(crew, 1)];
}

// ---------------------------------------------------------------------------------------------

test(`M1 it plays with WebGL refused: in Full (scripts on, WebGL 2 refused) at 1440 x 900 and 390 x 664 on the default server, and at 1440 x 900 on the one-replayed-seat records: the drawing is the server's settled one until the control turns refused, then CSS animations in main > [data-plan] play the beats: at their start each replayed seat shows its leaving plank (its wash, or an original's face; E20's ${PLANK_L} L and ${PLANK_DE} ΔE), each replayed seat's pixels change (${LEFT_SHARE * 100}% more than ${LEAVE_LEVELS} levels off) and return to its settled fill, the seats start leaving in merge order (each no more than ${ORDER_SLACK} ms before the seat before it, the last after the first from ${SPREAD_FROM} seats), no plank outside the replayed seats leaves its settled fill at any sampled beat time; every animation ends by ${BEATS_MS} + ${FROM_LOAD_MS} + ${SLACK_MS} ms from load and ${BEATS_MS} + ${SLACK_MS} ms from the refusal, and at that deadline in real time, and with the animations finished, the drawing matches the settled one (all but ${OFF_SHARE * 100}% of covered pixels within ${END_LEVELS} levels, the seams' antialiasing aside)`, async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(300_000);
  const visits: {
    told: Told;
    size: typeof DESK | typeof PHONE;
    step: number;
  }[] = [
    { told: DEFAULT_TOLD, size: DESK, step: STEP_OUT },
    { told: DEFAULT_TOLD, size: PHONE, step: STEP_LEAN },
  ];
  const [, since] = await sites(crew);
  if (since) {
    expect
      .soft(since.seen, `${since.where} shows its records`)
      .toBe("dated as told");
    // One seat: no order to read, so beat time is sampled more coarsely.
    visits.push({ told: since, size: DESK, step: 50 });
  }
  for (const { told, size, step } of visits) {
    const where = `${told.where} at ${at(size.width, size.height)}`;
    expect(told.replay, `the oracle's replay, ${where}`).not.toBeNull();
    const settled = await settledRead(browser, told.base, size);
    expect(
      settled,
      `the settled drawing and its seat map, ${where}`,
    ).not.toBeNull();
    if (!settled) continue;
    const beats = await beatsRead(
      browser,
      told.base,
      size,
      true,
      settled,
      step,
    );
    noteBeats(testInfo, beats, told, settled, where);
    expectBeats(beats, settled, told, where, true);
  }
});

test(`M2 it plays with no script: at 1440 x 900 on the default server with javaScriptEnabled false, M1's reading: CSS animations in main > [data-plan] start on first paint (at most 250 ms after it) with each replayed seat at its leaving plank's face, each replayed seat changes and returns, the seats start leaving in merge order, nothing outside them moves, and by ${BEATS_MS} + ${FROM_LOAD_MS} + ${SLACK_MS} ms from load (in real time, and with the animations finished) the drawing is the server's settled one`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(120_000);
  const told = DEFAULT_TOLD;
  const where = `${told.where} at ${at(DESK.width, DESK.height)}, no script`;
  // The settled drawing and its map from a scripted page with the refusal held: the same server
  // HTML at the same window (pixel for pixel the no-script page's on the sprint's base).
  const settled = await settledRead(browser, told.base, DESK);
  expect(
    settled,
    `the settled drawing and its seat map, ${where}`,
  ).not.toBeNull();
  if (!settled) return;
  const beats = await beatsRead(
    browser,
    told.base,
    DESK,
    false,
    settled,
    STEP_LEAN,
  );
  noteBeats(testInfo, beats, told, settled, where);
  expectBeats(beats, settled, told, where, false);
});

/** One marked-still visit's read, the drawing placed at PLACED_TOP. */
async function markedRead(
  browser: Browser,
  base: string,
  how: "Off stored" | "reduced motion, WebGL refused" | "print, WebGL refused",
) {
  const options: ModelOptions =
    how === "Off stored"
      ? { ...DESK, stored: "off" }
      : how === "reduced motion, WebGL refused"
        ? { ...DESK, refuse: true, reducedMotion: "reduce" }
        : { ...DESK, refuse: true };
  const run = await openModel(browser, options);
  try {
    await run.context.addInitScript(watchPlan);
    if (how.startsWith("print"))
      await run.page.emulateMedia({ media: "print" });
    await run.goto(`${base}/`);
    if (how === "Off stored")
      await run.page.waitForSelector('[data-motion][data-mode="off"]', {
        state: "attached",
        timeout: 15_000,
      });
    // In print the loader never probes WebGL (it asks for a screen), so the control stays Full.
    else if (how === "print, WebGL refused")
      await run.page.waitForSelector("[data-motion][data-mode]", {
        state: "attached",
        timeout: 15_000,
      });
    else
      await run.page.waitForFunction(
        () =>
          (window as Window & { __plan?: PlanWatch }).__plan?.refusedAt != null,
        null,
        { timeout: 15_000 },
      );
    await pause(WATCH_MS);
    const running = await run.page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => {
          const target = (a.effect as KeyframeEffect | null)?.target;
          return (
            a.timeline === document.timeline &&
            a.playState === "running" &&
            Boolean(target?.closest("main > [data-plan]"))
          );
        })
        .map((a) => (a as CSSAnimation).animationName ?? a.constructor.name),
    );
    const seen = (await planSeen(run.page)) ?? [];
    const clip = await drawingClip(run.page, PLACED_TOP);
    return {
      running,
      seen,
      clip,
      image: clip ? await shot(run.page, clip) : null,
      letters: clip ? await letterBoxes(run.page, clip) : [],
    };
  } finally {
    await run.close();
  }
}

/** The hull's planks: every mapped seat's pixels and REGION_PX round them, where a rim can be. */
function hullOf(settled: Settled) {
  const regions = [
    ...seatRegions(
      settled.map,
      PLANK_IDS.filter((s) => settled.map.seats[s]),
      REGION_PX,
    ).values(),
  ];
  return (i: number) => regions.some((r) => r[i] === 1);
}

/** G6's reading: where a marked drawing differs from the unmarked one. */
function marksOf(
  marked: Image,
  settled: Settled,
  replayed: readonly string[],
  letters: readonly ClipBox[],
) {
  const regions = seatRegions(settled.map, replayed, REGION_PX);
  const inAny = (i: number) => [...regions.values()].some((r) => r[i] === 1);
  const outside = pixelsOff(marked, settled.image, LEVELS, (i) => !inAny(i));
  const changed = seatChanged(marked, settled.image, settled.map, LEVELS);
  const unmarked = readable(settled.map, replayed).filter((seat) => {
    const share = changed.get(seat) ?? 0;
    const px = share * (settled.map.seats[seat]?.pixels ?? 0);
    return share < MARK_SHARE || px < MARK_PX;
  });
  return {
    outsideShare: outside.covered ? outside.off / outside.covered : 1,
    outside,
    unmarked,
    copper: copper(
      marked,
      settled.tokens["--accent"] ?? null,
      letters,
      hullOf(settled),
    ),
  };
}

test(`M3 the marked still: at 1440 x 900 with Off stored, with reduced motion and WebGL refused, and in print (emulateMedia print, WebGL refused) on the default server, and with Off stored on the one-replayed-seat records: no animation in main > [data-plan] runs or starts over load and ${WATCH_MS} ms past the mode; the drawing differs from the unmarked settled one (the refusal held) only inside the replayed seats (at most ${OFF_SHARE * 100}% of covered pixels outside their regions, ${REGION_PX} px round them, more than ${LEVELS} levels off) and inside each of them (at least ${MARK_SHARE * 100}% of its mapped pixels and ${MARK_PX} px); no copper pixel is added on the hull's planks (the rim's place; their numbers' glyphs left out, since CI fringes text in colour); and print against its own unmarked drawing at print's scale, the same printed page with the marking toggle unset (since sprint 124, La: fit 1 is screen-only, so print keeps the full key plan and the split band, another scale than the screen's; until then print's hull was read against Off's marked hull, inside the planks)`, async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(240_000);
  const [def, since] = await sites(crew);
  const plan: { told: Told; hows: Parameters<typeof markedRead>[2][] }[] = [
    {
      told: def ?? DEFAULT_TOLD,
      hows: [
        "Off stored",
        "reduced motion, WebGL refused",
        "print, WebGL refused",
      ],
    },
  ];
  if (since) {
    expect
      .soft(since.seen, `${since.where} shows its records`)
      .toBe("dated as told");
    plan.push({ told: since, hows: ["Off stored"] });
  }
  for (const { told, hows } of plan) {
    const replayed = told.replay?.seats ?? [];
    const screen = await settledRead(browser, told.base, DESK, PLACED_TOP);
    expect(
      screen,
      `the unmarked settled drawing, ${told.where}`,
    ).not.toBeNull();
    if (!screen) continue;
    // Sprint 124 (La, Atlas's call): print keeps the full key plan, so its drawing is another scale
    // and is read against its own unmarked reference (PRINT_UNMARKED), the screen's modes against the
    // screen's, with the same levels and shares.
    const paper = hows.includes("print, WebGL refused")
      ? await settledRead(browser, told.base, DESK, PLACED_TOP, true)
      : null;
    for (const how of hows) {
      const where = `${how}, ${told.where} at ${at(DESK.width, DESK.height)}`;
      const printed = how === "print, WebGL refused";
      if (printed)
        expect(paper, `print's unmarked drawing, ${told.where}`).not.toBeNull();
      const settled = printed ? paper : screen;
      if (!settled) continue;
      const reference = copper(
        settled.image,
        settled.tokens["--accent"] ?? null,
        settled.letters,
        hullOf(settled),
      );
      const read = await markedRead(browser, told.base, how);
      expect
        .soft(
          [...read.running, ...read.seen],
          `animations in main > [data-plan] (running now, or seen since load), ${where}`,
        )
        .toEqual([]);
      expect(
        read.clip && [read.clip.width, read.clip.height],
        `the drawing's shot is the settled one's size, ${where}`,
      ).toEqual([settled.clip.width, settled.clip.height]);
      if (!read.image) continue;
      const marks = marksOf(read.image, settled, replayed, read.letters);
      note(
        testInfo,
        "marks",
        `${where}: outside the replayed seats ${marks.outside.off} of ${marks.outside.covered} covered px off; unmarked ${marks.unmarked.join(" ") || "none"} of ${readable(settled.map, replayed).length} read; copper ${marks.copper} (unmarked ${reference})`,
      );
      expect
        .soft(
          marks.unmarked,
          `replayed seats with no mark inside (under ${MARK_SHARE * 100}% of their pixels or ${MARK_PX} px off the unmarked drawing), ${where}`,
        )
        .toEqual([]);
      expect
        .soft(
          marks.copper,
          `copper pixels in the drawing (the unmarked has ${reference}), ${where}`,
        )
        .toBeLessThanOrEqual(reference);
      expect
        .soft(
          marks.outsideShare,
          `share of covered pixels outside the replayed seats more than ${LEVELS} levels off the unmarked drawing${printed ? " (print's own, at print's scale)" : ""}, ${where}`,
        )
        .toBeLessThanOrEqual(OFF_SHARE);
    }
  }
});

test("M4 Full with WebGL is untouched: at 1440 x 900 in Full (to data-moment done) and in Calm stored (to rest), with WebGL, no animation in main > [data-plan] starts or runs from the first frame to 500 ms past done, but in Calm the settled frame's arrival (decision 13: transitions of opacity, fill, stroke or visibility on the planks, outline, erase marks, leaders, tips and marks, 240 ms linear, started within 100 ms of the first data-state and finished); the model came up in each (the G-checks hold the rest unedited)", async ({
  browser,
}) => {
  test.setTimeout(150_000);
  for (const [mode, stored] of [
    ["Full", undefined],
    ["Calm", "calm"],
  ] as const) {
    const where = `${mode} with WebGL at 1440 x 900`;
    const run: ModelRun = await openModel(browser, { ...DESK, stored });
    try {
      await run.context.addInitScript(watchPlan);
      await run.goto("/");
      const rest = await run.waitFor(REST, FIRST).catch(() => "never");
      expect(rest, `the model came to rest, ${where}`).not.toBe("never");
      const hooks = await untilHooks(run.page, (h) => h.moment === "done");
      expect.soft(hooks.moment, `data-moment, ${where}`).toBe("done");
      await pause(500);
      if (mode === "Full")
        expect
          .soft(
            await planSeen(run.page),
            `animations in main > [data-plan] under the model, ${where}`,
          )
          .toEqual([]);
      else {
        // Since sprint 129 (Ld, call 2; decision 13) Calm arrives settled with a 240 ms fade from
        // the 2D: the planks' fill and opacity, the outline's and the leaders' (26 on 804f15c).
        // That arrival is admitted (e2e/plan.ts ARRIVAL: its targets and properties, 240 ms linear,
        // started within its window of the first data-state, finished by now), and nothing else.
        const others = await run.page.evaluate((arrival) => {
          const plan = (window as Window & { __plan?: PlanWatch }).__plan;
          const stateAt = plan?.stateAt;
          return (plan?.anims ?? []).flatMap((a, i) => {
            const target = (a.effect as KeyframeEffect | null)?.target;
            const timing = a.effect?.getComputedTiming();
            const start = a.startTime === null ? null : Number(a.startTime);
            const admitted =
              a instanceof CSSTransition &&
              arrival.properties.includes(a.transitionProperty) &&
              target?.matches(arrival.targets) &&
              timing?.duration === arrival.ms &&
              // Chromium reports a transition's timing function in its computed timing (an `ease`
              // one reads "ease" here, its keyframes "linear"); the keyframes are read as well, in
              // case an engine carries it there instead (sprint 129, Lens's nit).
              timing.easing === "linear" &&
              (a.effect as KeyframeEffect)
                .getKeyframes()
                .every((k) => k.easing === "linear") &&
              !timing.delay &&
              stateAt !== undefined &&
              start !== null &&
              start >= stateAt - 20 &&
              start <= stateAt + arrival.startMs &&
              a.playState === "finished";
            return admitted
              ? []
              : [
                  `${plan?.seen[i]} (start ${start === null ? "none" : Math.round(start - (stateAt ?? 0))} ms from the first data-state, ${a.playState})`,
                ];
          });
        }, ARRIVAL);
        expect
          .soft(
            others,
            `animations in main > [data-plan] under the model other than the settled frame's arrival, ${where}`,
          )
          .toEqual([]);
      }
      expect
        .soft((await hooksNow(run.page)).state, `data-state, ${where}`)
        .not.toBeNull();
    } finally {
      await run.close();
    }
  }
});
/** The shown [data-since] and its swatch: the one aria-hidden element inside it. */
function legendRead(page: Page, tally: string) {
  return page.evaluate((tally) => {
    const squashed = (t: string) => t.replace(/\s+/g, " ").trim();
    const shown = [...document.querySelectorAll("[data-since]")].filter(
      (el) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
    );
    const since = shown[0];
    if (!since) return { shown: shown.length, text: null } as const;
    const hidden = [...since.querySelectorAll('[aria-hidden="true"]')];
    const swatch = hidden[0] ?? null;
    // The count: the first text node holding the tally's first word as a word. Sprint 122: a bare
    // indexOf took the 4 of "4 of the 22" from the date "14 Dec" before it, on next week's records.
    const first = (tally.split(" ")[0] ?? tally).replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&",
    );
    const word = new RegExp(
      `(?<![\\p{L}\\p{N}])${first}(?![\\p{L}\\p{N}])`,
      "u",
    );
    const walker = document.createTreeWalker(since, NodeFilter.SHOW_TEXT);
    let count: Text | null = null;
    let offset = -1;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const i = (n.textContent ?? "").search(word);
      if (i >= 0) {
        if (squashed(since.textContent ?? "").includes(tally)) {
          count = n as Text;
          offset = i;
          break;
        }
      }
    }
    const glyph = document.createRange();
    if (count) glyph.setStart(count, offset);
    if (count) glyph.setEnd(count, offset + 1);
    const g = count ? glyph.getBoundingClientRect() : null;
    const s = swatch?.getBoundingClientRect();
    // The sentence's lines, from its text alone (the swatch's box would read as a line of its own).
    const lines = () => {
      const tops: number[] = [];
      const w = document.createTreeWalker(since, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        const r = document.createRange();
        r.selectNodeContents(n);
        for (const rect of r.getClientRects())
          if (rect.width > 0 && !tops.some((t) => Math.abs(t - rect.top) < 4))
            tops.push(rect.top);
      }
      return tops.length;
    };
    const withSwatch = lines();
    const boxes = () =>
      [...document.querySelectorAll("main *")]
        .filter((el) => el.getClientRects().length > 0)
        .slice(0, 400)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return `${Math.round(r.top * 10)},${Math.round(r.height * 10)}`;
        })
        .join(" ");
    let withoutSwatch = withSwatch;
    if (swatch instanceof HTMLElement || swatch instanceof SVGElement) {
      const was = swatch.style.display;
      swatch.style.display = "none";
      withoutSwatch = lines();
      swatch.style.display = was;
    }
    return {
      shown: shown.length,
      text: squashed(since.textContent ?? ""),
      hidden: hidden.length,
      swatchText: swatch ? (swatch.textContent ?? "") : null,
      swatchShown: swatch
        ? swatch.getClientRects().length > 0 &&
          swatch.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          })
        : false,
      box: s ? { x: s.left, y: s.top, width: s.width, height: s.height } : null,
      before: Boolean(
        swatch &&
          count &&
          swatch.compareDocumentPosition(count) &
            Node.DOCUMENT_POSITION_FOLLOWING,
      ),
      glyph: g ? { x: g.left, y: g.top, height: g.height } : null,
      lines: withSwatch,
      linesWithout: withoutSwatch,
      boxes: boxes(),
    };
  }, tally);
}

test(`M5 the legend: on / at 1024 x 768, 1440 x 900 (the key's caption), 390 x 664 and 320 x 568 (the phone's caption), WebGL refused, and at 320 x 568 with no script, and on /read at 390 x 844 (where the sentence carries none: Iris's read B, sprint 108): the shown [data-since] carries one aria-hidden element, the swatch, with no text, shown, ${SWATCH[0]} x ${SWATCH[1]} (within 0.5 px), before the count in the DOM and left of its first glyph on its line, painting something; the sentence's words (its text, the swatch's none) are the oracle's; its lines are the same with the swatch as without it, one on the phone's caption, within ${LINE_CHARS} characters; and at 1440 x 900 the key keeps the oracle's rows`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(120_000);
  const ship = shipOf();
  const since = ship.since;
  expect(since, "the oracle's sentence").not.toBeNull();
  if (!since) return;
  const visits = [
    { path: "/", size: { width: 1024, height: 768 }, scripts: true },
    { path: "/", size: DESK, scripts: true },
    { path: "/", size: PHONE, scripts: true },
    { path: "/", size: { width: 320, height: 568 }, scripts: true },
    { path: "/", size: { width: 320, height: 568 }, scripts: false },
    { path: "/read", size: { width: 390, height: 844 }, scripts: true },
  ];
  for (const { path, size, scripts } of visits) {
    const where = `on ${path} at ${at(size.width, size.height)}${scripts ? ", WebGL refused" : ", no script"}`;
    const desk = path === "/" && size.width >= 1024;
    const words = desk ? since.desk : since.phone;
    const run = await openModel(browser, {
      ...size,
      ...(scripts ? { refuse: true } : { noScript: true }),
      // The sentence, not the drawing: no need to wait out the beats.
      beats: true,
    });
    try {
      await run.goto(path);
      // The count as these words say it: the phone's drops "the" (decisions.md 6).
      const tally = words.slice(words.indexOf(" replaced ") + 10, -1);
      const read = await legendRead(run.page, tally);
      expect.soft(read.shown, `[data-since] shown, ${where}`).toBe(1);
      if (read.text === null) continue;
      expect.soft(read.text, `the sentence's words, ${where}`).toBe(words);
      // Iris's read B (.crew/sprint/108/iris.md): /read draws no rims, so its sentence has no legend.
      if (path === "/read") {
        expect
          .soft(read.hidden, `aria-hidden elements in the sentence, ${where}`)
          .toBe(0);
        continue;
      }
      expect
        .soft(
          read.hidden,
          `aria-hidden elements in the sentence (the swatch), ${where}`,
        )
        .toBe(1);
      expect.soft(read.swatchText, `the swatch's text, ${where}`).toBe("");
      expect.soft(read.swatchShown, `the swatch shows, ${where}`).toBe(true);
      expect
        .soft(
          read.box &&
            [read.box.width, read.box.height].map((v) => Math.round(v * 2) / 2),
          `the swatch's size (CSS px), ${where}`,
        )
        .toEqual(SWATCH);
      expect
        .soft(
          read.before,
          `the swatch comes before the count in the sentence, ${where}`,
        )
        .toBe(true);
      if (read.box && read.glyph) {
        expect
          .soft(
            read.box.x + read.box.width - read.glyph.x,
            `the swatch's right edge against the count's first glyph's left (px; on its left), ${where}`,
          )
          .toBeLessThanOrEqual(0.5);
        expect
          .soft(
            Math.min(
              read.box.y + read.box.height,
              read.glyph.y + read.glyph.height,
            ) - Math.max(read.box.y, read.glyph.y),
            `the swatch and the count's first glyph share a line (px of overlap), ${where}`,
          )
          .toBeGreaterThan(0);
        const png = decodePng(
          await run.page.screenshot({ clip: whole(read.box) }),
        );
        let inked = 0;
        const bg = await run.page.evaluate(
          () => getComputedStyle(document.body).backgroundColor,
        );
        const [br, bgG, bb] = (bg.match(/\d+/g) ?? []).map(Number);
        for (let i = 0; i < png.width * png.height; i++)
          if (
            Math.max(
              Math.abs((png.data[i * 4] ?? 0) - (br ?? 0)),
              Math.abs((png.data[i * 4 + 1] ?? 0) - (bgG ?? 0)),
              Math.abs((png.data[i * 4 + 2] ?? 0) - (bb ?? 0)),
            ) > 32
          )
            inked++;
        expect
          .soft(
            inked / (png.width * png.height),
            `share of the swatch's box painted off the page's ground by more than 32 levels, ${where}`,
          )
          .toBeGreaterThanOrEqual(0.1);
      }
      expect
        .soft(
          read.lines,
          `the sentence's lines with the swatch, against without it (${read.linesWithout}), ${where}`,
        )
        .toBe(read.linesWithout);
      if (!desk) {
        expect
          .soft(
            read.lines,
            `the phone caption's sentence is one line, ${where}`,
          )
          .toBe(1);
        expect
          .soft(words.length, `the sentence's characters, ${where}`)
          .toBeLessThanOrEqual(LINE_CHARS);
      }
      if (size === DESK) {
        const rows = await run.page.evaluate(
          () =>
            [
              ...document.querySelectorAll("[data-ship-key] [data-week]"),
            ].filter((el) => el.getClientRects().length > 0).length,
        );
        expect
          .soft(rows, `the key's week rows, ${where}`)
          .toBe(ship.rows.length);
      }
      note(
        testInfo,
        "legend",
        `${where}: swatch ${read.box ? `${read.box.width} x ${read.box.height} at ${read.box.x.toFixed(1)},${read.box.y.toFixed(1)}` : "none"}, count's glyph at ${read.glyph?.x.toFixed(1)}; lines ${read.lines} (${read.linesWithout} without)`,
      );
    } finally {
      await run.close();
    }
  }
});

/** The decoded bytes of the scripts a fresh visit to `url` fetches (B2.10's method, G7's read). */
async function scriptBytes(
  browser: Browser,
  url: string,
  options: ModelOptions,
) {
  const run = await openModel(browser, options);
  const bodies: Promise<number>[] = [];
  run.page.on("response", (response) => {
    if (response.request().resourceType() === "script")
      bodies.push(
        response
          .body()
          .then((b) => b.length)
          .catch(() => Number.NaN),
      );
  });
  try {
    await run.goto(url);
    await pause(1500);
    return (await Promise.all(bodies)).reduce((a, b) => a + b, 0);
  } finally {
    await run.close();
  }
}

test(`M6 it costs nothing: / with Off stored fetches B2.10's script bytes over a 404's unchanged (${OFF_SCRIPT_OVER_404} B on the sprint's base; with WebGL refused G7 holds them, and E23's HTML budget, unedited); at 1440 x 900 and 1366 x 625 with WebGL refused, from before the refusal through the beats to their end, CLS stays 0 and no box above the band (E5's) moves, nor with the swatch hidden; and at 1440 x 900 the LCP element is text outside the drawing, with no url`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(120_000);
  const off: ModelOptions = { stored: "off" };
  const home = await scriptBytes(browser, "/", off);
  const missing = await scriptBytes(browser, "/probe-no-such-page", off);
  note(
    testInfo,
    "script",
    `/ (Off stored) ${home} B, a 404 ${missing} B: ${home - missing} B over`,
  );
  expect
    .soft(home - missing, "decoded script bytes on / over a 404's, Off stored")
    .toBe(OFF_SCRIPT_OVER_404);
  for (const size of [DESK, { width: 1366, height: 625 }]) {
    const where = `at ${at(size.width, size.height)}, WebGL refused`;
    const run = await openModel(browser, {
      ...size,
      refuse: true,
      beats: true,
    });
    try {
      await watchLayoutShift(run.page);
      await run.context.addInitScript(holdRefusal);
      await run.context.addInitScript(watchPlan);
      await run.goto("/");
      await run.page.waitForSelector('[data-motion][data-mode="full"]', {
        state: "attached",
        timeout: 15_000,
      });
      const before = await boxesAbove(run.page);
      await run.page.evaluate(() =>
        (window as Window & { __release?: () => void }).__release?.(),
      );
      await run.page.waitForFunction(
        () =>
          (window as Window & { __plan?: PlanWatch }).__plan?.refusedAt != null,
        null,
        { timeout: 15_000 },
      );
      await pause(1000);
      const during = await boxesAbove(run.page);
      await pause(BEATS_MS - 1000 + SLACK_MS + 300);
      const after = await boxesAbove(run.page);
      const cls = await run.page.evaluate(
        () => (window as Window & { __cls?: number }).__cls ?? Number.NaN,
      );
      expect
        .soft(
          during,
          `boxes above the band 1 s into the beats against before the refusal, ${where}`,
        )
        .toEqual(before);
      expect
        .soft(
          after,
          `boxes above the band after the beats against before the refusal, ${where}`,
        )
        .toEqual(before);
      expect
        .soft(cls, `layout shift from load through the beats, ${where}`)
        .toBe(0);
      if (size === DESK) {
        // The page's largest contentful paint, buffered (no input came, so it stands).
        const lcp = await run.page.evaluate(
          () =>
            new Promise<{
              tag: string;
              url: string;
              inPlan: boolean;
              text: string;
            } | null>((done) => {
              new PerformanceObserver((list) => {
                const last = list.getEntries().at(-1) as
                  | (PerformanceEntry & {
                      element: Element | null;
                      url: string;
                    })
                  | undefined;
                done(
                  last
                    ? {
                        tag: last.element?.tagName.toLowerCase() ?? "(removed)",
                        url: last.url,
                        inPlan: Boolean(last.element?.closest("[data-plan]")),
                        text: (last.element?.textContent ?? "")
                          .trim()
                          .slice(0, 40),
                      }
                    : null,
                );
              }).observe({ type: "largest-contentful-paint", buffered: true });
              setTimeout(() => done(null), 1000);
            }),
        );
        expect(lcp, `an LCP entry, ${where}`).not.toBeNull();
        if (lcp) {
          expect
            .soft(
              lcp.inPlan,
              `LCP <${lcp.tag}> "${lcp.text}" is in the drawing, ${where}`,
            )
            .toBe(false);
          expect.soft(lcp.url, `LCP has a url, ${where}`).toBe("");
          expect
            .soft(lcp.tag, `LCP is text, not an image or drawing, ${where}`)
            .not.toMatch(/^(?:img|image|video|svg|canvas|path)$/);
        }
      }
      await run.page.evaluate(async () => {
        for (const el of document.querySelectorAll(
          '[data-since] [aria-hidden="true"]',
        ))
          (el as HTMLElement).style.display = "none";
        await new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        );
      });
      expect
        .soft(
          await boxesAbove(run.page),
          `boxes above the band with the swatch hidden, against with it, ${where}`,
        )
        .toEqual(after);
    } finally {
      await run.close();
    }
  }
});
