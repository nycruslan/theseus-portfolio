import { gzipSync } from "node:zlib";
import { type Browser, expect, type Page } from "@playwright/test";
import {
  type Crew,
  STATE_WAIT,
  crewTest as test,
  untilHome,
} from "./crew-feed";
import { layerFor } from "./live-layer";
import {
  DURATION,
  FIRST,
  note,
  pause,
  REST,
  runTo,
  SHOWN,
  TRIANGLES_AT,
  touchDrag,
} from "./model";
import {
  addPass,
  type Box,
  CLOCK_FRAME,
  canvasAlone,
  canvasClip,
  catchNavigations,
  hooksNow,
  inertRead,
  inkRead,
  lateFrames,
  type Median,
  type Moment,
  mapOf,
  mapOfCodes,
  momentLog,
  momentOf,
  OUT_MS,
  offMap,
  PLAYED_MS,
  paintSeats,
  passPaint,
  pathNow,
  pixelsOff,
  REFIT_MS,
  type Replay,
  recordMoment,
  replayOf,
  restMap,
  type SeatMap,
  SLACK_MS,
  seatChanged,
  seatMedians,
  seatRegions,
  seatsFor,
  untilHooks,
  valuesOf,
  watchScripts,
} from "./moment";
import { deltaE, type Image } from "./pixels";
import { MERGED, ORDER, PLANK_IDS, type Retro } from "./retros";
import {
  type Last,
  type Pencil,
  recordsSince,
  recordsUpTo,
  retrosUpTo,
  shipOf,
} from "./ship";
import { homeWashes, oklabL } from "./wash";
import { type ModelRun, openModel, refuseWebGl } from "./webgl";
import { at, reachHome } from "./window";

// Sprint 103, Ec: one plank out, one plank in, and the press (.crew/sprint/103/contract.md, E18 to
// E23); sprint 107, Fb: the week, replayed (.crew/sprint/107/contract.md, G1 to G7). A visitor on /
// in Full watches, once the hull settles, every plank laid since the sentence's date lift out in a
// ripple oldest first, the hull stand open, and the new planks go back in merge order, each inking
// as it seats; whoever doesn't see it move ends on the still hull with those planks rimmed (the
// marked still). E18 to E21 became G1 to G6, keeping every assertion that still describes the
// visitor's view; E22 (the press) stands as written, and E23 (the costs) is G7's first half. Written
// before Fb's build, red on the sprint's base (main's code at d375af1; .crew/sprint/107/probe.md).
// The oracle is e2e/moment.ts's replayOf, the contract's rule in this suite's own lines; the hooks
// are the contract's on [data-model] (data-moment, data-moment-in, data-moment-out, data-marked).

const SPEC = "ship-moment";
/** The told sites are copies of this checkout's build, which a deployed base URL can't make. */
const TOLD = !process.env.PLAYWRIGHT_BASE_URL;
const SWIFTSHADER =
  "SwiftShader, headless Chromium's software WebGL: a floor, not a GPU's number";

const DESK = { width: 1440, height: 900 } as const;
const PHONE = { width: 390, height: 664 } as const;

/**
 * The early site: the records up to the 16th merged sprint, so six seats still hold their
 * originals and its replay's leaving planks include originals (G1's other branch, E22's original).
 * Frozen in the past, so its / doesn't change as sprints merge (G7's HTML weight is read there).
 */
const EARLY = MERGED[15]?.sprint ?? 0;

/**
 * On the sprint's base (71ae241, the default build), read by E23's own method: the decoded bytes of
 * the scripts a fresh visit to / fetches with WebGL refused, less a 404's (B2.10's method), and the
 * early site's / as served, gzip at Node's default level. G7 holds the build to them. A later
 * sprint that changes /'s client code or markup re-records them on its own base, and says so.
 */
const BASE = { scriptOver404: 2039, earlyHtmlGzip: 28_410 };
/** E23's budget for /'s HTML (the contract): at most 256 B more gzip. */
const HTML_BUDGET = 256;
/**
 * The 3D chunk on main (d375af1, sprint 107's base), by B3.6's method at 1440 x 900: the scripts /
 * fetches with the model less those it fetches with WebGL refused, gzip -9. G7 holds Fb to it plus
 * 6 KB (6,144 B), under B3.6's 250,000 B cap.
 */
const MAIN_CHUNK = 178_427;
const CHUNK_BUDGET = 6 * 1024;

/**
 * E20's tolerance for a plank the replay doesn't touch, against its own settled median: OKLab L
 * and CIE76 ΔE. The base's loft read 0.002 and 0.71 at worst at both windows, so these leave the
 * tail five times its room and catch a plank turned to pencil, faded or re-washed.
 */
const PLANK_L = 0.02;
const PLANK_DE = 4;
/** E20's pixel tolerance against a settled open: B3.1's scheme-switch read, 8 levels, 1%. */
const LEVELS = 8;
const OFF_SETTLED = 0.01;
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
/**
 * A seat that maps fewer pixels than this at rest (5.0's led-out wedge maps none at 1440 once
 * inset) can't be read plank by plank: it is named, not read, in G3, G4 and G6, where it is also
 * too small to hold a rim 2 px inside its seams.
 */
const TOO_SMALL = 60;

// ---------------------------------------------------------------------------------------------
// Sites

type Told = {
  base: string;
  where: string;
  retros: readonly Retro[];
  replay: Replay | null;
  seen: string;
};

/** The seats / serves at `base`, from its HTML: each path[data-plank]'s data-sprint. */
async function servedSeats(base: string) {
  const html = await fetch(`${base}/`)
    .then((r) => r.text())
    .catch(() => "");
  const seats = new Map<string, number>();
  for (const [tag] of html.matchAll(/<path\b[^>]*>/g)) {
    const seat = tag.match(/\sdata-plank="([^"]+)"/)?.[1];
    const sprint = tag.match(/\sdata-sprint="(\d+)"/)?.[1];
    if (seat && sprint) seats.set(seat, Number(sprint));
  }
  return seats;
}

/** Reads / until it seats every plank as `retros` do (a told site serves the build's prerender first). */
async function untilSeats(base: string, retros: readonly Retro[]) {
  const want = JSON.stringify([...seatsFor(retros)].sort());
  const t = Date.now();
  let seen = "";
  while (Date.now() - t < STATE_WAIT + 15_000) {
    seen = JSON.stringify([...(await servedSeats(base))].sort());
    if (seen === want) return "seated as told";
    await pause(1000);
  }
  return `not seated as told after ${Date.now() - t} ms`;
}

/** The base Monday ("2026-11-30") of a replay, as [data-since]'s data-base writes it. */
const baseDay = (replay: Replay | null) =>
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

/** The early site, once per worker: the feed down (500), the records up to EARLY. */
function earlySite(crew: Crew): Promise<Told> {
  return crew.once(`${SPEC} early`, async () => {
    const site = await crew.site(
      `${SPEC}-early`,
      { status: 500 },
      true,
      recordsUpTo(EARLY).dir,
    );
    const retros = retrosUpTo(EARLY);
    return {
      base: site.baseURL,
      where: `the records up to sprint ${EARLY}, the feed down`,
      retros,
      replay: replayOf(retros),
      seen: await untilSeats(site.baseURL, retros),
    };
  });
}

/**
 * The live fixture with a merged sprint in pencil on its own seat (the layer's rule: a sprint in
 * pencil takes its own retro's seat), once per worker, for E22's pencil plank. Until sprint 107 it
 * was sprint 999 on the next seat, which walks the hull a seat a merge (.crew/STATE.md): with 107's
 * retro it reached 5.0, the counter's edge-on strake, which maps no pixel to press. So E22 pencils
 * the merged sprint on a seat it can press, chosen from the seat maps.
 */
function pencilSite(crew: Crew, sprint: number): Promise<Told> {
  return crew.once(`${SPEC} pencil ${sprint}`, async () => {
    const name = `${SPEC}-pencil-${sprint}`;
    const site = await crew.site(
      name,
      { fixture: "live", patch: { current: { sprint } } },
      true,
    );
    const layer = layerFor(crew.feed.body(name), crew.feed.origin);
    const home = await untilHome(site.baseURL, layer.home, STATE_WAIT);
    return {
      base: site.baseURL,
      where: `the live fixture with sprint ${sprint} in pencil on its own seat`,
      retros: MERGED,
      replay: replayOf(MERGED, null, { sprint, live: true }),
      seen: home.seen === "live" ? "live" : `/ shows ${home.seen}`,
    };
  });
}

/**
 * A since fixture, once per worker: the feed down, the records' merge times moved so the base's week
 * holds the newest `n` merges (e2e/ship.ts's recordsSince, F6's), so the replay has `n` seats.
 */
function sinceSite(crew: Crew, n: number): Promise<Told> {
  return crew.once(`${SPEC} since ${n}`, async () => {
    const { dir, retros } = recordsSince(n);
    const site = await crew.site(
      `${SPEC}-since-${n}`,
      { status: 500 },
      true,
      dir,
    );
    const replay = replayOf(retros);
    return {
      base: site.baseURL,
      where: `the ${n}-since records (${n} replayed seat${n === 1 ? "" : "s"})`,
      retros,
      replay,
      seen: await untilSince(site.baseURL, replay),
    };
  });
}

/** The default server: the checkout's records, the feed down. */
const DEFAULT_TOLD: Told = {
  base: "",
  where: "the default server",
  retros: MERGED,
  replay: replayOf(),
  seen: "default",
};

/** The feed's `last`, as the site checks its number, from a fixture's body. */
function lastOf(body: unknown): Last {
  const last =
    typeof body === "object" && body !== null
      ? (body as { last?: unknown }).last
      : null;
  if (typeof last !== "object" || last === null) return null;
  const { sprint, mergedAt } = last as { sprint?: unknown; mergedAt?: unknown };
  return typeof sprint === "number" && typeof mergedAt === "string"
    ? { sprint, mergedAt }
    : null;
}

/** A kept fixture's site and its replay: live draws its sprint in pencil, whose seat never replays. */
async function fixtureSite(
  crew: Crew,
  fixture: "live" | "resting",
): Promise<Told> {
  const reached = await reachHome(crew, fixture, SPEC);
  const layer = layerFor(reached.body, crew.feed.origin);
  const pencil: Pencil =
    layer.n === null ? null : { sprint: layer.n, live: layer.home === "live" };
  return {
    base: reached.base,
    where: `the ${fixture} fixture${pencil ? ` (${pencil.sprint} in pencil on ${layer.seat})` : ""}`,
    retros: MERGED,
    replay: replayOf(MERGED, lastOf(reached.body), pencil),
    seen:
      reached.home.seen === reached.want
        ? fixture
        : `/ shows ${reached.home.seen}, not ${reached.want}`,
  };
}

/** The shown [data-since]'s words and hooks, with how many are shown. */
function sinceShown(page: Page) {
  return page.evaluate(() => {
    const shown = [...document.querySelectorAll("[data-since]")].filter(
      (el) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
    );
    const one = shown[0];
    return {
      shown: shown.length,
      text: (one?.textContent ?? "").replace(/\s+/g, " ").trim(),
      count: one?.getAttribute("data-count") ?? null,
    };
  });
}

/** A list hook's tokens: "86 87 88" to its numbers' words, "" or absent to none. */
const tokens = (value: string | null) =>
  (value ?? "").split(/\s+/).filter((t) => t !== "");

// ---------------------------------------------------------------------------------------------
// G1

test("G1 it names the week: in Full at 1440 x 900, [data-model]'s data-moment-in is the replayed sprints in merge order and data-moment-out each one's leaving plank (the plank that held its seat at the base, or original), by the contract's rule on the merge records (e2e/moment.ts's replayOf, never lib/), and their length is the shown sentence's data-count, on the default server, the live fixture (its pencil's seat never replayed), the resting fixture, the one-replayed-seat records (which read as Ec's did) and the records up to the 16th merged sprint (whose leaving planks include originals)", async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(420_000);
  const cases: Promise<Told>[] = [Promise.resolve(DEFAULT_TOLD)];
  if (TOLD)
    cases.push(
      fixtureSite(crew, "live"),
      fixtureSite(crew, "resting"),
      sinceSite(crew, 1),
      earlySite(crew),
    );
  for (const pending of cases) {
    const told = await pending;
    expect
      .soft(told.seen, `${told.where} shows its state on /`)
      .not.toMatch(/not|shows/);
    const replay = told.replay;
    expect(replay, `the oracle's replay on ${told.where}`).not.toBeNull();
    if (!replay) continue;
    expect
      .soft(
        replay.seats.length,
        `the oracle's replayed seats against its own count, ${told.where}`,
      )
      .toBe(replay.count);
    const run = await openModel(browser, DESK);
    await run.goto(`${told.base}/`);
    const read = await untilHooks(
      run.page,
      (h) => h.in !== null && h.out !== null && h.in !== "(none)",
    );
    const since = await sinceShown(run.page);
    note(
      testInfo,
      "G1",
      `${told.where}: in "${read.in}", out "${read.out}", data-moment ${read.moment}, data-state ${read.state}, the sentence's data-count ${since.count}; the oracle ${replay.count} seats since ${baseDay(replay)}: in "${replay.in.join(" ")}", out "${replay.out.join(" ")}" on ${replay.seats.join(" ")}`,
    );
    expect
      .soft(read.in, `data-moment-in on ${told.where}`)
      .toBe(replay.in.join(" "));
    expect
      .soft(read.out, `data-moment-out on ${told.where}`)
      .toBe(replay.out.join(" "));
    expect
      .soft(
        [tokens(read.in).length, tokens(read.out).length],
        `data-moment-in's and data-moment-out's lengths against the shown sentence's data-count (${since.count}), ${told.where}`,
      )
      .toEqual([Number(since.count), Number(since.count)]);
    expect.soft(run.errors, `console errors on ${told.where}`).toEqual([]);
    await run.close();
  }
  // The early site's replay has an original among its leaving planks, so that branch is read.
  if (TOLD)
    expect(
      replayOf(retrosUpTo(EARLY))?.out,
      "the early site's oracle's leaving planks",
    ).toContain("original");
});

// ---------------------------------------------------------------------------------------------
// G2

/** Opens / on the clock with the recorder and holds it at the landed frame; returns its time. */
async function landed(run: ModelRun, base = "") {
  await run.context.addInitScript(recordMoment);
  await run.goto(`${base}/`);
  const first = await run.until(SHOWN, 4, FIRST);
  const t =
    (await run.states()).find((s) => s.state === "landed")?.t ?? Number.NaN;
  return { first, t };
}

/**
 * Runs the clock to two frames before the loft's duration, then frame by frame to its rest: a
 * 16 ms tick per real-time read from landed would take the loft's 150 frames past a loaded run's
 * real-time bound.
 */
async function toRest(run: ModelRun, tL: number) {
  await runTo(run, tL + DURATION - 2 * CLOCK_FRAME);
  return run.until(REST, CLOCK_FRAME, 30_000);
}

/** The time of the loft's last frame: the first rest state it took. */
const restTime = (states: { state: string; t: number }[]) =>
  states.find((s) => REST.includes(s.state))?.t ?? Number.NaN;

test(`G2 it starts on the settled frame and plays once: in Full on Playwright's clock at 1440 x 900, data-moment is waiting from mount through the loft, turns playing never before the loft's last frame (the first rest state) and within ${SLACK_MS} ms after it, and done at most ${PLAYED_MS} ms after that (900 + 300 + 1,600 ms and ${SLACK_MS} ms of slack); the loft settles; it never plays a second time on that page: not on a wheel scroll, a resize within the drawing (1280 x 800), a theme switch, a focus change (Tab, the window's blur and focus) or a resize across 768; data-moment-in and data-moment-out are each set once, to the oracle's`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  const replay = replayOf() as Replay;
  const run = await openModel(browser, { ...DESK, clock: true });
  const { first, t: tL } = await landed(run);
  expect(first, "frame 1 is landed").toBe("landed");
  expect(tL, "the landed frame's time").not.toBeNaN();
  const end = await toRest(run, tL);
  const tR = restTime(await run.states());
  await runTo(run, tR + SLACK_MS + PLAYED_MS + 4 * CLOCK_FRAME);
  const log = await momentLog(run.page);
  const moments = log.filter((e) => e.name === "data-moment");
  note(
    testInfo,
    "G2",
    `landed at ${tL}, the loft's last frame ${(tR - tL).toFixed(0)} ms later (${end}); ${moments.map((e) => `${e.value}@${(e.t - tR).toFixed(0)}`).join(" > ") || "no data-moment"} (ms after the loft's last frame); states ${(await run.states()).map((s) => `${s.state}@${(s.t - tL).toFixed(0)}`).join(" > ")}`,
  );
  expect.soft(end, "the loft's rest on the clock").toBe("settled");
  expect
    .soft(
      moments.map((e) => e.value),
      "data-moment's values from mount: waiting, playing, done",
    )
    .toEqual(["waiting", "playing", "done"]);
  const waiting = moments.find((e) => e.value === "waiting");
  const playing = moments.find((e) => e.value === "playing");
  const done = moments.find((e) => e.value === "done");
  expect
    .soft(waiting?.t ?? Number.NaN, "waiting set by the landed frame")
    .toBeLessThanOrEqual(tL);
  const tP = (playing?.t ?? Number.NaN) - tR;
  expect
    .soft(
      tP,
      "ms from the loft's last frame to the first playing frame: never before it",
    )
    .toBeGreaterThanOrEqual(0);
  expect
    .soft(
      tP,
      `ms from the loft's last frame to the first playing frame: within ${SLACK_MS}`,
    )
    .toBeLessThanOrEqual(SLACK_MS);
  expect
    .soft(
      (done?.t ?? Number.NaN) - (playing?.t ?? Number.NaN),
      `ms playing, at most ${PLAYED_MS}`,
    )
    .toBeLessThanOrEqual(PLAYED_MS);

  // Never twice: each visitor's act, then 1.5 s of frames on the clock.
  const settle = () => run.step(1500);
  await run.page.mouse.move(700, 400);
  await run.page.mouse.wheel(0, 400);
  await settle();
  await run.page.mouse.wheel(0, -400);
  await settle();
  await run.page.setViewportSize({ width: 1280, height: 800 });
  await settle();
  await run.page.setViewportSize(DESK);
  await settle();
  await run.page.emulateMedia({ colorScheme: "dark" });
  await settle();
  await run.page.emulateMedia({ colorScheme: "light" });
  await settle();
  for (let i = 0; i < 3; i++) await run.page.keyboard.press("Tab");
  await run.page.evaluate(() => {
    dispatchEvent(new Event("blur"));
    dispatchEvent(new Event("focus"));
  });
  await settle();
  await run.page.setViewportSize({ width: 700, height: 900 });
  await settle();
  await run.page.setViewportSize(DESK);
  await settle();
  const after = await momentLog(run.page);
  note(
    testInfo,
    "G2 after",
    after
      .map((e) => `${e.name}=${e.value}@${(e.t - tL).toFixed(0)}`)
      .join(" > "),
  );
  expect
    .soft(
      valuesOf(after, "data-moment").filter((v) => v === "playing").length,
      "times data-moment turned playing on the page, through a scroll, two resizes, a theme switch and a focus change",
    )
    .toBe(1);
  expect
    .soft((await hooksNow(run.page)).moment, "data-moment at the end")
    .toBe("done");
  expect
    .soft(
      [valuesOf(after, "data-moment-in"), valuesOf(after, "data-moment-out")],
      "data-moment-in and data-moment-out, each set once",
    )
    .toEqual([[replay.in.join(" ")], [replay.out.join(" ")]]);
  expect.soft(run.errors, "console errors").toEqual([]);
  await run.close();
});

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

test(`G3 only the replayed seats move, in the order: in Full on the clock at 1440 x 900 and 390 x 664 on the default server, and at 1440 x 900 on the one-replayed-seat records, from the loft's last ${LEAD} ms to done: every plank outside the replayed seats keeps its settled fill (its median within ${PLANK_L} in OKLab L and ${PLANK_DE} ΔE of its own settled median, opaque, read on a seat map of that very frame, every fourth); each replayed seat's pixels leave the rewound hull (${LEFT_SHARE * 100}% of them more than ${LEAVE_LEVELS} levels off its last frame before playing), the seats leave in the order (each seat's first change no earlier than the one before it less ${LEAVE_SLACK} frames, since a plank passing over a seat reads as it leaving, and from ${SPREAD_FROM} seats the last more than ${LEAVE_SLACK} frames after the first), the hull stands open (a frame unmoved over 4 frames with every replayed seat left and none refitted) before any seat is refitted, and they are refitted in the order (each no earlier than the seat before it less ${ORDER_SLACK} frame); seats mapping fewer than ${TOO_SMALL} pixels are named, not read; the numbers (Iris's 3.1 and 3.5, kept for every seat): at 1440 a number the replay doesn't touch that a moving plank covers on two samples running is hidden while covered, and one its plank never stops showing round keeps its ink; at 390 every number but the replay's keeps its ink; at both no seat's leaving and new numbers show together from the loft's first frame, and once rewound each leaving number stands in its new number's lettering place until the replay plays`, async ({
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

// ---------------------------------------------------------------------------------------------
// G5 and G6's settled opens

/**
 * A played replay's done frame and the reload of its tab: one load of `base`/ on the clock stepped
 * to 4 frames past done, the canvas alone there, then the tab reloaded (this visit's loft played,
 * so it opens settled) and stepped to rest, the canvas alone again, and both pages' hooks and log.
 */
async function playedAndReloaded(
  browser: Browser,
  base: string,
  size: { width: number; height: number },
) {
  const run = await openModel(browser, { ...size, clock: true });
  try {
    const { t: tL } = await landed(run, base);
    const clip = await canvasClip(run.page);
    await toRest(run, tL);
    const tR = restTime(await run.states());
    await runTo(run, tR + SLACK_MS + PLAYED_MS + 4 * CLOCK_FRAME);
    const played = {
      log: await momentLog(run.page),
      hooks: await hooksNow(run.page),
      image: clip ? await canvasAlone(run.page, clip) : null,
    };
    await run.page.reload();
    await run.page.evaluate(() => document.fonts.ready);
    await run.until(REST, CLOCK_FRAME, 30_000);
    await untilHooks(run.page, (h) => h.moment !== null, 5000);
    await run.step(4 * CLOCK_FRAME);
    const reloaded = {
      log: await momentLog(run.page),
      hooks: await hooksNow(run.page),
      image: clip ? await canvasAlone(run.page, clip) : null,
    };
    return { clip, played, reloaded, errors: [...run.errors] };
  } finally {
    await run.close();
  }
}

test(`G5 done is the settled frame: in Full on the clock at 1440 x 900 and 390 x 664, on the default server, 4 frames after data-moment turns done the canvas is within ${LEVELS} levels of a settled open (the same tab reloaded, which opens settled since this visit's loft played) on all but ${OFF_SETTLED * 100}% of its covered pixels, data-moment is done, and data-marked is absent there and was never set on the page`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  for (const size of [DESK, PHONE]) {
    const where = at(size.width, size.height);
    const read = await playedAndReloaded(browser, "", size);
    expect(read.played.image, `the canvas at done, ${where}`).not.toBeNull();
    expect(read.reloaded.image, `the canvas reloaded, ${where}`).not.toBeNull();
    const d =
      read.played.image && read.reloaded.image
        ? pixelsOff(read.played.image, read.reloaded.image, LEVELS)
        : { covered: 0, off: 0 };
    note(
      testInfo,
      "G5",
      `${where}: data-moment ${JSON.stringify(valuesOf(read.played.log, "data-moment"))}, data-marked ${JSON.stringify(valuesOf(read.played.log, "data-marked"))}; ${d.off} of ${d.covered} covered px more than ${LEVELS} levels off the reload's settled open (data-moment ${read.reloaded.hooks.moment}, data-marked ${read.reloaded.hooks.marked})`,
    );
    expect
      .soft(
        valuesOf(read.played.log, "data-moment"),
        `data-moment's values on the played page, ${where}`,
      )
      .toContain("playing");
    expect
      .soft(read.played.hooks.moment, `data-moment at the end, ${where}`)
      .toBe("done");
    expect
      .soft(
        [read.played.hooks.marked, valuesOf(read.played.log, "data-marked")],
        `data-marked at done, and every value it took on the played page, ${where}`,
      )
      .toEqual([null, []]);
    expect(d.covered, `covered px at done, ${where}`).toBeGreaterThan(0);
    expect
      .soft(
        d.off / d.covered,
        `share of the canvas at done off a settled open, ${where}`,
      )
      .toBeLessThanOrEqual(OFF_SETTLED);
    expect.soft(read.errors, `console errors, ${where}`).toEqual([]);
  }
});

// ---------------------------------------------------------------------------------------------
// G6

/**
 * The marked still against an unmarked settled open, at 1440 x 900 on one site: the Calm still M,
 * the reload after a played replay U (unmarked: data-marked absent, the contract's "absent after a
 * played replay"), and the replayed seats' regions from a Calm seat map. M and U may differ only
 * inside the replayed seats (at most OFF_SETTLED of the covered pixels outside them), and do differ
 * inside each (a rim round each plank, so at least 3% of its mapped pixels and 10 px). A seat that
 * maps fewer than TOO_SMALL pixels is too small to hold a rim inside its seams and is only named.
 */
async function marksRead(browser: Browser, told: Told) {
  const replay = told.replay as Replay;
  const map = await restMap(browser, told.base, DESK);
  const calm = await openModel(browser, { ...DESK, stored: "calm" });
  let marked: Image | null = null;
  try {
    await calm.goto(`${told.base}/`);
    await calm.waitFor(REST, FIRST);
    await untilHooks(calm.page, (h) => h.marked !== null, 5000);
    const clip = map?.clip ?? (await canvasClip(calm.page));
    if (clip) marked = await canvasAlone(calm.page, clip);
  } finally {
    await calm.close();
  }
  const open = await playedAndReloaded(browser, told.base, DESK);
  const unmarked = open.reloaded.image;
  if (!map || !marked || !unmarked)
    return {
      map,
      open,
      outside: null,
      inside: [] as string[],
      small: [] as string[],
      covered: 0,
    };
  const regions = seatRegions(map, replay.seats, 3);
  const anyRegion = (i: number) =>
    [...regions.values()].some((r) => r[i] === 1);
  const all = pixelsOff(marked, unmarked, LEVELS);
  const outside = pixelsOff(marked, unmarked, LEVELS, (i) => !anyRegion(i));
  const inside: string[] = [];
  const small: string[] = [];
  for (const seat of replay.seats) {
    const region = regions.get(seat) as Uint8Array;
    const own = PLANK_IDS.indexOf(seat);
    const mine = (i: number) =>
      region[i] === 1 && ((map.index[i] ?? -1) < 0 || map.index[i] === own);
    const d = pixelsOff(marked, unmarked, LEVELS, mine);
    const n = map.seats[seat]?.pixels ?? 0;
    const least = Math.max(10, 0.03 * n);
    // A seat whose plank maps too few pixels to hold a rim inside its seams (5.0's wedge at 1440
    // maps none once inset) is named, not read.
    if (n < TOO_SMALL) small.push(`${seat} (${n} mapped)`);
    else if (d.off < least)
      inside.push(
        `${seat}: ${d.off} px off (${n} mapped; at least ${Math.ceil(least)})`,
      );
  }
  return { map, open, outside, inside, small, covered: all.covered, all };
}

test(`G6 nobody misses it: at 1440 x 900 with Calm stored, with reduced motion, and with a loft that gives up for the still frame (each frame's time 40 ms after the last, E21's), data-moment ends done (Calm and reduced motion done from their first value and never waiting or playing, and drawing no frame over 1.5 s after their rest frame), data-marked equals data-moment-in (the oracle's replayed sprints), and the sentence ([data-since]) is shown with the oracle's words; Off and WebGL refused keep E21's reading (done from the first value, or absent where the chunk never loads); the marked still (Calm) differs from an unmarked settled open (the reload of a tab whose replay played, which opens done with no data-marked) only inside the replayed seats (at most ${OFF_SETTLED * 100}% of the covered pixels outside them, more than ${LEVELS} levels) and inside each of them, on the default server and the one-replayed-seat records`, async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(600_000);
  const replay = replayOf() as Replay;
  const desk = shipOf().since?.desk ?? "(no sentence by the oracle)";
  const cases = [
    { name: "Calm", options: { stored: "calm" }, chunk: true },
    {
      name: "reduced motion",
      options: { reducedMotion: "reduce" as const },
      chunk: true,
    },
    { name: "Off", options: { stored: "off" }, chunk: false },
    { name: "WebGL refused", options: { refuse: true }, chunk: false },
  ];
  for (const c of cases) {
    const run = await openModel(browser, { ...DESK, ...c.options });
    await run.context.addInitScript(recordMoment);
    await run.goto();
    if (c.chunk) {
      await run.waitFor(REST, FIRST);
      await untilHooks(
        run.page,
        (h) => h.moment !== null && h.marked !== null,
        5000,
      );
      const drawn = (await run.frames()).length;
      await pause(1500);
      expect
        .soft(
          (await run.frames()).length - drawn,
          `frames drawn over 1.5 s after rest, ${c.name}`,
        )
        .toBe(0);
    } else await pause(2000);
    const log = await momentLog(run.page);
    const values = valuesOf(log, "data-moment");
    const hooks = await hooksNow(run.page);
    const since = await sinceShown(run.page);
    note(
      testInfo,
      "G6",
      `${c.name}: data-moment ${JSON.stringify(values)}, data-marked "${hooks.marked}", data-moment-in "${hooks.in}", data-state ${hooks.state}; ${since.shown} sentence shown: "${since.text}"`,
    );
    expect
      .soft(values, `data-moment's values, ${c.name}`)
      .toEqual(c.chunk ? ["done"] : values.length ? ["done"] : []);
    if (c.chunk) {
      expect
        .soft(
          [hooks.marked, hooks.in],
          `data-marked and data-moment-in, ${c.name}: the oracle's replayed sprints, both`,
        )
        .toEqual([replay.in.join(" "), replay.in.join(" ")]);
      expect
        .soft([since.shown, since.text], `the sentence shown, ${c.name}`)
        .toEqual([1, desk]);
    }
    expect.soft(run.errors, `console errors, ${c.name}`).toEqual([]);
    await run.close();
  }
  // A loft that gives up: six frames over 33.4 ms at DPR 1 end it still. Each frame's time comes
  // 40 ms later than the last whatever the machine's load (E21's Probe's mutant run). The replay
  // then plays on the settled frame or ends marked (Ed's gap 3); either way it ends done, marked.
  const hog = await openModel(browser, DESK);
  await hog.context.addInitScript(lateFrames, 40);
  await hog.context.addInitScript(recordMoment);
  await hog.goto();
  const rest = await hog.waitFor(REST, FIRST);
  const hooks = await untilHooks(
    hog.page,
    (h) => h.moment === "done" && h.marked !== null,
    15_000,
  );
  const since = await sinceShown(hog.page);
  note(
    testInfo,
    "G6 late frames",
    `${rest}; data-moment ${JSON.stringify(valuesOf(await momentLog(hog.page), "data-moment"))}, data-marked "${hooks.marked}"; states ${(await hog.states()).map((s) => s.state).join(" > ")}; ${since.shown} sentence shown`,
  );
  // The loft's rest is the harness's own read: it is still when six slow frames come before u = 1,
  // and settled when real frames come over about 400 ms apart under load (d375af1 on 3 workers,
  // Pixel's read of tick). Either way the replay then runs slow, and G6's claim is that it ends
  // marked (below).
  expect
    .soft(REST, "the rest state of a loft whose frames come 40 ms late")
    .toContain(rest);
  expect
    .soft(
      [hooks.moment, hooks.marked],
      "data-moment and data-marked after the loft gave up",
    )
    .toEqual(["done", replay.in.join(" ")]);
  expect
    .soft(
      [since.shown, since.text],
      "the sentence shown after the loft gave up",
    )
    .toEqual([1, desk]);
  await hog.close();

  // The marks, in pixels, and the reload after a played replay.
  const sites: Promise<Told>[] = [Promise.resolve(DEFAULT_TOLD)];
  if (TOLD) sites.push(sinceSite(crew, 1));
  for (const pending of sites) {
    const told = await pending;
    const where = `on ${told.where}`;
    const read = await marksRead(browser, told);
    expect(read.map, `the Calm seat map, ${where}`).not.toBeNull();
    note(
      testInfo,
      "G6 marks",
      `${where}: ${read.all?.off ?? "?"} of ${read.covered} covered px differ between the marked still and the reload's open, ${read.outside?.off ?? "?"} of them outside the ${told.replay?.seats.length} replayed seats; seats with too little: ${read.inside.join("; ") || "none"}; too small to read: ${read.small.join(", ") || "none"}; the reload's data-moment ${JSON.stringify(valuesOf(read.open.reloaded.log, "data-moment"))}, data-marked ${read.open.reloaded.hooks.marked}`,
    );
    expect
      .soft(
        valuesOf(read.open.reloaded.log, "data-moment"),
        `data-moment's values on a reload of a tab whose replay played, ${where}`,
      )
      .toEqual(["done"]);
    expect
      .soft(
        read.open.reloaded.hooks.marked,
        `data-marked on that reload (the unmarked settled open), ${where}`,
      )
      .toBeNull();
    expect
      .soft(
        (read.outside?.off ?? Number.NaN) / Math.max(1, read.covered),
        `share of the covered px outside the replayed seats where the marked still and the unmarked open differ, ${where}`,
      )
      .toBeLessThanOrEqual(OFF_SETTLED);
    expect
      .soft(
        read.inside,
        `replayed seats where the marked still doesn't differ from the unmarked open, ${where}`,
      )
      .toEqual([]);
    expect.soft(read.open.errors, `console errors, ${where}`).toEqual([]);
  }
});

// ---------------------------------------------------------------------------------------------
// E22

/** Where a seat's middle is, in Full at rest and in Off, at one window, on the default server. */
type Aim = { full: SeatMap | null; off: SeatMap | null };

async function aimAt(
  browser: Browser,
  size: { width: number; height: number },
): Promise<Aim> {
  const full = await restMap(browser, "", size);
  const run = await openModel(browser, { ...size, stored: "off" });
  await run.goto();
  const off = await offMap(run.page);
  await run.close();
  return { full, off };
}

/** E22's named planks: the newest, one of the oldest wash aboard, and the largest at the stern. */
function namedSeats(aim: Aim, moment: Moment) {
  const washes = homeWashes();
  const shown = (seat: string) =>
    Math.min(
      aim.full?.seats[seat]?.pixels ?? 0,
      aim.off?.seats[seat]?.pixels ?? 0,
    );
  const oldest = Math.max(
    ...Object.values(washes).map((w) => (w === null ? -1 : w)),
  );
  const pick = (list: string[]) =>
    [...list].sort((a, b) => shown(b) - shown(a))[0] ?? "";
  const old = pick(
    ORDER.filter((s) => s !== moment.seat && washes[s] === oldest),
  );
  const stern = pick(
    ORDER.filter((s) => s.endsWith(".0") && s !== moment.seat && s !== old),
  );
  return [
    { seat: moment.seat, why: "the newest" },
    { seat: old, why: `wash ${oldest}, the oldest aboard` },
    { seat: stern, why: "at the stern" },
  ];
}

/** Clicks at `point` and reports where the page went within 800 ms: a caught navigation, a soft one, or nowhere. */
async function pressAt(
  page: Page,
  nav: Awaited<ReturnType<typeof catchNavigations>>,
  point: { x: number; y: number } | undefined,
) {
  if (!point) return "no place to press";
  nav.arm();
  const before = pathNow(page);
  await page.mouse.click(point.x, point.y);
  await pause(800);
  nav.disarm();
  const soft = pathNow(page) !== before ? pathNow(page) : null;
  return nav.caught[0] ?? soft ?? "nothing";
}

/** Opens `base`/ in `mode`, at rest (Full: the moment done), with navigations caught. */
async function pressPage(
  browser: Browser,
  size: { width: number; height: number },
  base: string,
  mode: "full" | "off",
) {
  const run = await openModel(browser, {
    ...size,
    touch: size.width < 768,
    ...(mode === "off" ? { stored: "off" } : {}),
  });
  const nav = await catchNavigations(run.page);
  await run.goto(`${base}/`);
  if (mode === "full") {
    await run.waitFor(REST, FIRST);
    await untilHooks(run.page, (h) => h.moment === "done", 10_000);
  }
  return { run, nav };
}

test("E22 a press opens the sprint: at 1440 x 900 and 390 x 664 (with touch), in Full at rest and in Off, a mouse click at the middle of three named merged planks (the newest, one of the oldest wash, the largest at the stern; each found by a seat map painted through data-wash) goes to /log/<its number>, and Full's presses fetch no script; a click on an original plank (the records up to the 16th merged sprint) or on the pencil's (a merged sprint in pencil on its own seat, live, the seat both maps show most of) goes nowhere; at 390 a touch drag from the newest plank scrolls the page and goes nowhere; and nothing in [data-plan] or [data-model] is a Tab stop or a link or focusable element outside aria-hidden (B2.3's bound and C9's walk hold the rest)", async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(600_000);
  const moment = momentOf() as Moment;
  const seats = seatsFor(MERGED);
  const early = TOLD ? earlySite(crew) : null;
  let pencil: Promise<Told> | null = null;
  let pencilSeat = "";
  const earlySeats = seatsFor(retrosUpTo(EARLY));
  const originals = ORDER.filter((s) => !earlySeats.has(s));
  for (const size of [DESK, PHONE]) {
    const where = at(size.width, size.height);
    const aim = await aimAt(browser, size);
    expect(aim.full, `the 3D seat map, ${where}`).not.toBeNull();
    expect(aim.off, `the 2D seat map, ${where}`).not.toBeNull();
    const named = namedSeats(aim, moment);
    // The pencil's seat: the one both maps show most of at 1440, other than the newest's.
    if (TOLD && !pencil) {
      const shown = (seat: string) =>
        Math.min(
          aim.full?.seats[seat]?.pixels ?? 0,
          aim.off?.seats[seat]?.pixels ?? 0,
        );
      pencilSeat =
        ORDER.filter((seat) => seat !== moment.seat).sort(
          (a, b) => shown(b) - shown(a),
        )[0] ?? "";
      pencil = pencilSite(crew, seats.get(pencilSeat) ?? 0);
    }
    note(
      testInfo,
      "E22 aim",
      `${where}: ${named.map((n) => `${n.seat} (${seats.get(n.seat)}, ${n.why}) at ${JSON.stringify(aim.full?.seats[n.seat]?.centre)} in Full, ${JSON.stringify(aim.off?.seats[n.seat]?.centre)} in Off`).join("; ")}`,
    );
    for (const mode of ["full", "off"] as const) {
      const map = mode === "full" ? aim.full : aim.off;
      const { run, nav } = await pressPage(browser, size, "", mode);
      const scripts = watchScripts(run.page);
      for (const n of named) {
        const went = await pressAt(run.page, nav, map?.seats[n.seat]?.centre);
        expect
          .soft(went, `a click on ${n.seat}, ${n.why}, in ${mode}, ${where}`)
          .toBe(`/log/${seats.get(n.seat)}`);
        if (pathNow(run.page) !== "/") {
          await run.goto("/");
          if (mode === "full") await run.waitFor(REST, FIRST);
        }
      }
      if (mode === "full")
        expect
          .soft(scripts, `scripts fetched by Full's presses, ${where}`)
          .toEqual([]);
      const inert = await inertRead(run.page);
      expect
        .soft(
          inert,
          `Tab stops, and links or focusables outside aria-hidden, in [data-plan] and [data-model], ${mode}, ${where}`,
        )
        .toEqual({ stops: [], exposed: [] });
      expect.soft(run.errors, `console errors, ${mode}, ${where}`).toEqual([]);
      await run.close();
    }
    // Nothing: an original plank and the pencil's.
    const elsewhere: [Promise<Told> | null, string[], string][] = [
      [early, originals, "an original plank"],
      [pencil, [pencilSeat], "the pencil's plank"],
    ];
    for (const [pending, candidates, what] of elsewhere) {
      if (!pending) continue;
      const told = await pending;
      expect
        .soft(told.seen, `${told.where} shows its state`)
        .not.toMatch(/not|shows/);
      for (const mode of ["full", "off"] as const) {
        const map = mode === "full" ? aim.full : aim.off;
        const seat =
          [...candidates].sort(
            (a, b) =>
              (map?.seats[b]?.pixels ?? 0) - (map?.seats[a]?.pixels ?? 0),
          )[0] ?? "";
        const { run, nav } = await pressPage(browser, size, told.base, mode);
        const went = await pressAt(run.page, nav, map?.seats[seat]?.centre);
        expect
          .soft(
            went,
            `a click on ${what} (${seat}) on ${told.where}, ${mode}, ${where}`,
          )
          .toBe("nothing");
        await run.close();
      }
    }
    // A touch drag that starts on a plank scrolls and opens nothing.
    if (size.width < 768)
      for (const mode of ["full", "off"] as const) {
        const map = mode === "full" ? aim.full : aim.off;
        const from = map?.seats[moment.seat]?.centre;
        const { run, nav } = await pressPage(browser, size, "", mode);
        nav.arm();
        if (from) await touchDrag(run.page, from.x, from.y, 150);
        await pause(800);
        const scrolled = await run.page.evaluate(() => scrollY);
        expect
          .soft(
            scrolled,
            `px scrolled by a 150 px touch drag from the newest plank, ${mode}, ${where}`,
          )
          .toBeGreaterThanOrEqual(100);
        expect
          .soft(
            [...nav.caught, pathNow(run.page)],
            `where the drag went, ${mode}, ${where}`,
          )
          .toEqual(["/"]);
        await run.close();
      }
  }
});

// ---------------------------------------------------------------------------------------------
// G7 (E23, and the chunk)

/** The decoded bytes of the scripts a fresh visit to `url` fetches, B2.10's method. */
async function scriptBytes(browser: Browser, url: string, refuse: boolean) {
  const context = await browser.newContext();
  if (refuse) await context.addInitScript(refuseWebGl);
  const page = await context.newPage();
  const bodies: Promise<number>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script")
      bodies.push(
        response
          .body()
          .then((b) => b.length)
          .catch(() => Number.NaN),
      );
  });
  await page.goto(url);
  await page.evaluate(() => new Promise((done) => setTimeout(done, 1500)));
  const sizes = await Promise.all(bodies);
  await context.close();
  return sizes.reduce((a, b) => a + b, 0);
}

test(`G7 it costs no more (E23 kept, and the chunk): / with WebGL refused fetches exactly the base's script bytes over a 404's (B2.10's method; B2.10 and B3.6 hold the rest unedited); the early site's / as served grows at most ${HTML_BUDGET} B gzip over the base's; on the clock at 1440 x 900 and 1366 x 625, through the loft and the replay to done, CLS stays 0, no box above the band moves, and every frame drawn while playing has at most 8 draws and the level's triangles; and the 3D chunk (B3.6's method at 1440 x 900, gzip -9) grows at most ${CHUNK_BUDGET} B over main's ${MAIN_CHUNK} B and stays under 250,000 B`, async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(300_000);
  const home = await scriptBytes(browser, "/", true);
  const missing = await scriptBytes(browser, "/probe-no-such-page", true);
  note(
    testInfo,
    "E23 script",
    `/ (WebGL refused) ${home} B, a 404 ${missing} B: ${home - missing} B over, the base's ${BASE.scriptOver404}`,
  );
  expect
    .soft(
      home - missing,
      "decoded script bytes on / over a 404's, against the base's",
    )
    .toBe(BASE.scriptOver404);
  if (TOLD) {
    const told = await earlySite(crew);
    expect
      .soft(told.seen, `${told.where} shows its records`)
      .toBe("seated as told");
    const html = await fetch(`${told.base}/`).then((r) => r.text());
    const gzip = gzipSync(Buffer.from(html)).length;
    note(
      testInfo,
      "E23 html",
      `${told.where}: / ${Buffer.byteLength(html)} B raw, ${gzip} B gzip; the base's ${BASE.earlyHtmlGzip} B gzip`,
    );
    expect
      .soft(
        gzip - BASE.earlyHtmlGzip,
        `gzip bytes / grew over the base's, ${told.where}`,
      )
      .toBeLessThanOrEqual(HTML_BUDGET);
  }
  for (const size of [DESK, { width: 1366, height: 625 }]) {
    const where = at(size.width, size.height);
    const run = await openModel(browser, { ...size, clock: true });
    const { t: tL } = await landed(run);
    const above = () =>
      run.page.evaluate(() => {
        const band = document.querySelector("main > [data-plan]");
        const top = band?.getBoundingClientRect().top ?? 0;
        return [...document.querySelectorAll("body *")]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return (
              r.width > 0 &&
              r.bottom <= top &&
              !el.closest("[data-model], main > [data-plan], script, style")
            );
          })
          .map((el, i) => {
            const r = el.getBoundingClientRect();
            return `${i} <${el.tagName.toLowerCase()}> ${r.left.toFixed(1)},${r.top.toFixed(1)} ${r.width.toFixed(1)}x${r.height.toFixed(1)}`;
          });
      });
    const first = await above();
    await toRest(run, tL);
    const tR = restTime(await run.states());
    await runTo(run, tR + SLACK_MS + PLAYED_MS + 4 * CLOCK_FRAME);
    const last = await above();
    const log = await momentLog(run.page);
    const playing =
      log.find((e) => e.name === "data-moment" && e.value === "playing")?.t ??
      Number.NaN;
    const done =
      log.find((e) => e.name === "data-moment" && e.value === "done")?.t ??
      Number.NaN;
    const during = (await run.frames()).filter(
      (f) => f.t >= playing && f.t <= done,
    );
    const cls = await run.page.evaluate(
      () => (window as Window & { __cls?: number }).__cls ?? Number.NaN,
    );
    note(
      testInfo,
      "E23 moment",
      `${where}: ${first.length} boxes above the band; CLS ${cls}; ${during.length} frames while playing, at most ${Math.max(0, ...during.map((f) => f.draws))} draws and ${Math.max(0, ...during.map((f) => f.triangles))} triangles`,
    );
    expect
      .soft(during.length, `frames drawn while playing, ${where}`)
      .toBeGreaterThan(0);
    expect.soft(cls, `layout shift through the moment, ${where}`).toBe(0);
    expect
      .soft(last, `the boxes above the band, at rest against landed, ${where}`)
      .toEqual(first);
    expect
      .soft(
        Math.max(0, ...during.map((f) => f.draws)),
        `draws in a frame while playing, ${where}`,
      )
      .toBeLessThanOrEqual(8);
    expect
      .soft(
        Math.max(0, ...during.map((f) => f.triangles)),
        `triangles in a frame while playing, ${where}`,
      )
      .toBeLessThanOrEqual(TRIANGLES_AT(size.width));
    await run.close();
  }
  // The 3D chunk: the scripts / fetches with the model, less those it fetches with WebGL refused.
  const full = await openModel(browser, DESK);
  await full.goto();
  await full.waitFor(REST, FIRST);
  await pause(500);
  const list = (await full.scripts()).list;
  await full.close();
  const off = await openModel(browser, { ...DESK, refuse: true });
  await off.goto();
  await pause(3500);
  const offPaths = new Set(
    (await off.scripts()).list.map((s) => new URL(s.url).pathname),
  );
  await off.close();
  const chunk = list.filter((s) => !offPaths.has(new URL(s.url).pathname));
  const gzip9 = chunk.reduce((n, s) => n + s.gzip9, 0);
  note(
    testInfo,
    "G7 chunk",
    `${chunk.map((s) => `${new URL(s.url).pathname} ${s.gzip9} B`).join("; ")}: ${gzip9} B gzip -9, ${gzip9 - MAIN_CHUNK >= 0 ? "+" : ""}${gzip9 - MAIN_CHUNK} B against main's ${MAIN_CHUNK} (budget +${CHUNK_BUDGET}); ${250_000 - gzip9} B left of 250,000`,
  );
  expect(
    chunk.length,
    "scripts / fetches with the model beyond the refused page's",
  ).toBeGreaterThan(0);
  expect
    .soft(
      gzip9 - MAIN_CHUNK,
      "the 3D chunk's growth over main's, gzip -9 bytes",
    )
    .toBeLessThanOrEqual(CHUNK_BUDGET);
  expect
    .soft(gzip9, "the 3D chunk, gzip -9 bytes")
    .toBeLessThanOrEqual(250_000);
});
