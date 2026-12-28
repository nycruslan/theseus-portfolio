import type { Browser } from "@playwright/test";
import { type Crew, STATE_WAIT } from "./crew-feed";
import { DURATION, FIRST, pause, runTo, SHOWN } from "./model";
import {
  type Box,
  CLOCK_FRAME,
  canvasAlone,
  canvasClip,
  hooksNow,
  inkRead,
  PLAYED_MS,
  paintSeats,
  passPaint,
  type Replay,
  recordMoment,
  replayOf,
  SLACK_MS,
  slideToOtherEnd,
} from "./moment";
import type { Image } from "./pixels";
import { MERGED, type Retro } from "./retros";
import { recordsSince } from "./ship";
import { type ModelRun, openModel } from "./webgl";
// The replay's shared reads (sprint 107, Fb), for e2e/ship-moment.spec.ts and
// e2e/canvas-replay.spec.ts: the sites and fixtures, the tolerances, and the clocked loads with their
// frame-by-frame folds. Moved out of ship-moment.spec.ts in fix round 1, so that G3 and G4, the
// heaviest checks, run from a file of its own in another shard (shard 4's 30-minute cap). The reads
// assert nothing.

export const SPEC = "ship-moment";
/** The told sites are copies of this checkout's build, which a deployed base URL can't make. */
export const TOLD = !process.env.PLAYWRIGHT_BASE_URL;

export const DESK = { width: 1440, height: 900 } as const;
export const PHONE = { width: 390, height: 664 } as const;
/** E20's pixel tolerance against a settled open: B3.1's scheme-switch read, 8 levels, 1%. */
export const LEVELS = 8;
/**
 * A seat that maps fewer pixels than this at rest (5.0's led-out wedge maps none at 1440 once
 * inset) can't be read plank by plank: it is named, not read, in G3, G4 and G6, where it is also
 * too small to hold a rim 2 px inside its seams.
 */
export const TOO_SMALL = 60;

// ---------------------------------------------------------------------------------------------
// Sites

export type Told = {
  base: string;
  where: string;
  retros: readonly Retro[];
  replay: Replay | null;
  seen: string;
};

/** The base Monday ("2026-11-30") of a replay, as [data-since]'s data-base writes it. */
export const baseDay = (replay: Replay | null) =>
  replay ? new Date(replay.base).toISOString().slice(0, 10) : "";

/**
 * Reads / until its [data-since] carries the replay's base and count (the since fixtures seat every
 * plank as the default records do, so only the sentence tells their records are read).
 */
async function untilSince(base: string, replay: Replay | null) {
  const want = `${baseDay(replay)} ${replay?.count}`;
  const t = Date.now();
  let seen = "";
  while (Date.now() - t < STATE_WAIT + 15_000) {
    const html = await fetch(`${base}/`)
      .then((r) => r.text())
      .catch(() => "");
    const tag = html.match(/<[^>]*\sdata-since[\s=>][^>]*>/)?.[0] ?? "";
    seen = `${tag.match(/\sdata-base="([^"]+)"/)?.[1]} ${tag.match(/\sdata-count="(\d+)"/)?.[1]}`;
    if (seen === want) return "dated as told";
    await pause(1000);
  }
  return `not dated as told after ${Date.now() - t} ms: ${seen}`;
}

/**
 * A since fixture, once per worker: the feed down, the records' merge times moved so the base's week
 * holds the newest `n` merges (e2e/ship.ts's recordsSince, F6's), so the replay has `n` seats, and
 * one more for each merged sprint still undated (below).
 */
export function sinceSite(crew: Crew, n: number): Promise<Told> {
  return crew.once(`${SPEC} since ${n}`, async () => {
    const { dir, retros } = recordsSince(n);
    const site = await crew.site(
      `${SPEC}-since-${n}`,
      { status: 500 },
      true,
      dir,
    );
    const replay = replayOf(retros);
    // The records' own count, not n: a merged sprint with no merge.json yet (the one before the
    // newest, until a sprint's run writes it: .crew/STATE.md, "The merge records") stays undated,
    // and an undated plank replays too, so the 1-since records replayed 2 seats on sprint 125's
    // branch (124 had no record).
    const count = replay?.seats.length ?? 0;
    return {
      base: site.baseURL,
      where: `the ${n}-since records (${count} replayed seat${count === 1 ? "" : "s"})`,
      retros,
      replay,
      seen: await untilSince(site.baseURL, replay),
    };
  });
}

/** The default server: the checkout's records, the feed down. */
export const DEFAULT_TOLD: Told = {
  base: "",
  where: "the default server",
  retros: MERGED,
  replay: replayOf(),
  seen: "default",
};

// ---------------------------------------------------------------------------------------------
// G2

/** Opens / on the clock with the recorder and holds it at the landed frame; returns its time. */
export async function landed(run: ModelRun, base = "") {
  await run.context.addInitScript(recordMoment);
  await run.goto(`${base}/`);
  const first = await run.until(SHOWN, 4, FIRST);
  const t =
    (await run.states()).find((s) => s.state === "landed")?.t ?? Number.NaN;
  return { first, t };
}

// ---------------------------------------------------------------------------------------------
// The replay on the clock, frame by frame (G3, G4 and N1): replayLoad, moved from
// e2e/canvas-replay.spec.ts in sprint 109 so N1 reads a returning visitor's rewound hull with G3's own
// loads. It asserts nothing.

/** Frames read before the loft's last, so the rewound hull at rest is read before the replay. */
export const LEAD = 6 * CLOCK_FRAME;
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

export type Ink = Awaited<ReturnType<typeof inkRead>>;

export type Step = {
  /** The frame's index from the lead's first frame, the same instant in every load. */
  k: number;
  /** ms after the landed frame. */
  offset: number;
  moment: string | null;
  marked: string | null;
  state: string | null;
};

export type Load = {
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
export async function replayLoad(
  browser: Browser,
  base: string,
  size: { width: number; height: number },
  options: {
    pass: number | null;
    every: number;
    ink: boolean;
    frames?: number;
    /** Each `every`th frame: its step, the canvas alone, its numbers (with `ink`) and the clip. */
    shot?: (step: Step, image: Image, ink: Ink | null, clip: Box) => void;
    /** `theseus:seen` before the load (sprint 109, openModel's `visited`); absent, a first visit. */
    visited?: string;
    /** Below 768, the canvas slid to the end the band doesn't frame from the landed frame on. */
    slide?: boolean;
  },
): Promise<Load> {
  const run = await openModel(browser, {
    ...size,
    clock: true,
    visited: options.visited,
  });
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
    if (options.slide) await slideToOtherEnd(run.page);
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
        options.shot(
          step,
          await canvasAlone(run.page, out.clip),
          ink,
          out.clip,
        );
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
