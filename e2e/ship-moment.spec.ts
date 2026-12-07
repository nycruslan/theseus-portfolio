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
  ease,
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
  type Box,
  CLOCK_FRAME,
  canvasAlone,
  canvasClip,
  catchNavigations,
  hooksNow,
  inertRead,
  inkRead,
  lateFrames,
  MOMENT_MS,
  type Moment,
  mapOf,
  momentLog,
  momentOf,
  offMap,
  paintSeats,
  passPaint,
  pathNow,
  recordMoment,
  restMap,
  type SeatMap,
  START_E,
  START_MS,
  seatMedian,
  seatsFor,
  untilHooks,
  valuesOf,
  watchScripts,
} from "./moment";
import { channelDelta, deltaE, type Image } from "./pixels";
import { MERGED, ORDER, PLANK_IDS, type Retro } from "./retros";
import { recordsUpTo, retrosUpTo } from "./ship";
import { homeWashes, oklabL } from "./wash";
import { type ModelRun, openModel, refuseWebGl } from "./webgl";
import { at, reachHome } from "./window";

// Sprint 103, Ec: one plank out, one plank in, and the press (.crew/sprint/103/contract.md, E18 to
// E23; E24 is Iris's read, not a test). A visitor on / in Full sees, once, as the loft settles, the
// plank the newest merge replaced lift out in pencil and the newest sprint's plank seated and inked
// in 1,200 ms; a press on a lettered plank opens /log/<n>. Written before the build, red on the
// sprint's base (71ae241). The oracle is e2e/moment.ts's momentOf, the contract's rule in this
// suite's own lines; the hooks are the contract's three on [data-model] (data-moment,
// data-moment-out, data-moment-in). Atlas's amendments (sprint 103, from Pixel's facts) are in
// .crew/sprint/103/decisions.md: E20 reads plank by plank, since the loft's tail runs under the
// moment; Off's press is markup (C9 in plan.spec.ts allows those links); where the chunk never
// loads, an absent data-moment reads as done.

const SPEC = "ship-moment";
/** The told sites are copies of this checkout's build, which a deployed base URL can't make. */
const TOLD = !process.env.PLAYWRIGHT_BASE_URL;
const SWIFTSHADER =
  "SwiftShader, headless Chromium's software WebGL: a floor, not a GPU's number";

const DESK = { width: 1440, height: 900 } as const;
const PHONE = { width: 390, height: 664 } as const;

/**
 * The early site: the records up to the 16th merged sprint, so six seats still hold their
 * originals and the moment's leaving plank is an original (E18's other branch, E22's original).
 * Frozen in the past, so its / doesn't change as sprints merge (E23's HTML weight is read there).
 */
const EARLY = MERGED[15]?.sprint ?? 0;
/** The live fixture with sprint 999 in pencil on the next seat (B4.15's, live-layer.spec.ts). */
const LIVE_999 = {
  fixture: "live" as const,
  patch: { current: { sprint: 999 } },
};
const PENCIL_SEAT = ORDER[MERGED.length % ORDER.length] ?? "";

/**
 * On the sprint's base (71ae241, the default build), read by E23's own method: the decoded bytes of
 * the scripts a fresh visit to / fetches with WebGL refused, less a 404's (B2.10's method), and the
 * early site's / as served, gzip at Node's default level. E23 holds the build to them. A later
 * sprint that changes /'s client code or markup re-records them on its own base, and says so.
 */
const BASE = { scriptOver404: 2039, earlyHtmlGzip: 28_410 };
/** E23's budget for /'s HTML (the contract): at most 256 B more gzip. */
const HTML_BUDGET = 256;

/**
 * E20's tolerance for a plank the moment doesn't touch, against its own settled median, while the
 * loft's tail turns the hull under the light: OKLab L and CIE76 ΔE. The base's loft at the same
 * frames read 0.002 and 0.71 at worst at both windows, so these leave the tail five times its
 * room and catch a plank turned to pencil, faded or re-washed (decisions.md, Probe's section).
 */
const PLANK_L = 0.02;
const PLANK_DE = 4;
/** E20's pixel tolerance at done against a settled open: B3.1's scheme-switch read, 8 levels, 1%. */
const LEVELS = 8;
const OFF_SETTLED = 0.01;

// ---------------------------------------------------------------------------------------------
// Sites

type Told = {
  base: string;
  where: string;
  retros: readonly Retro[];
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
      seen: await untilSeats(site.baseURL, retros),
    };
  });
}

/** The live fixture with sprint 999 in pencil, once per worker. */
function pencilSite(crew: Crew): Promise<Told> {
  return crew.once(`${SPEC} 999`, async () => {
    const site = await crew.site("home-999", LIVE_999, true);
    const layer = layerFor(crew.feed.body("home-999"), crew.feed.origin);
    const home = await untilHome(site.baseURL, layer.home, STATE_WAIT);
    return {
      base: site.baseURL,
      where: "the live fixture with sprint 999 in pencil",
      retros: MERGED,
      seen: home.seen === "live" ? "live" : `/ shows ${home.seen}`,
    };
  });
}

// ---------------------------------------------------------------------------------------------
// E18

test("E18 the moment names the real merge: in Full at 1440 x 900, [data-model]'s data-moment-in is the newest merged sprint and data-moment-out its seat's previous holder (the merged sprint one turn of the shipwright's order earlier) or original, by the merge records, on the default server, the live and resting fixtures, and a site on the records up to the 16th merged sprint (whose leaving plank is an original)", async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(300_000);
  const cases: Promise<Told>[] = [
    Promise.resolve({
      base: "",
      where: "the default server",
      retros: MERGED,
      seen: "default",
    }),
  ];
  if (TOLD) {
    for (const fixture of ["live", "resting"] as const)
      cases.push(
        reachHome(crew, fixture, SPEC).then((reached) => ({
          base: reached.base,
          where: `the ${fixture} fixture`,
          retros: MERGED,
          seen:
            reached.home.seen === reached.want
              ? fixture
              : `/ shows ${reached.home.seen}, not ${reached.want}`,
        })),
      );
    cases.push(earlySite(crew));
  }
  for (const pending of cases) {
    const told = await pending;
    expect
      .soft(told.seen, `${told.where} shows its state on /`)
      .not.toMatch(/not|shows/);
    const moment = momentOf(told.retros) as Moment;
    const run = await openModel(browser, DESK);
    await run.goto(`${told.base}/`);
    const read = await untilHooks(
      run.page,
      (h) => h.in !== null && h.out !== null && h.in !== "(none)",
    );
    note(
      testInfo,
      "E18",
      `${told.where}: in ${read.in}, out ${read.out}, data-moment ${read.moment}, data-state ${read.state}; the oracle ${moment.in} on ${moment.seat}, replacing ${moment.out}`,
    );
    expect
      .soft(read.in, `data-moment-in on ${told.where}`)
      .toBe(String(moment.in));
    expect
      .soft(read.out, `data-moment-out on ${told.where}`)
      .toBe(String(moment.out));
    expect.soft(run.errors, `console errors on ${told.where}`).toEqual([]);
    await run.close();
  }
  // The early site's leaving plank is an original, so its branch of the rule is read.
  if (TOLD)
    expect(momentOf(retrosUpTo(EARLY))?.out, "the early site's oracle").toBe(
      "original",
    );
});

// ---------------------------------------------------------------------------------------------
// E19

/** Opens / on the clock with the recorder and holds it at the landed frame; returns its time. */
async function landed(run: ModelRun, base = "") {
  await run.context.addInitScript(recordMoment);
  await run.goto(`${base}/`);
  const first = await run.until(SHOWN, 4, FIRST);
  const t =
    (await run.states()).find((s) => s.state === "landed")?.t ?? Number.NaN;
  return { first, t };
}

test(`E19 it starts on the loft's 92% and plays once: in Full on Playwright's clock at 1440 x 900, data-moment is waiting from mount through the landed frame, turns playing on the first loft frame whose eased progress reaches ${START_E} (${START_MS} ms after landed on the clock's 16 ms frames, never before, at most one frame late), and done ${MOMENT_MS} ms later within a frame; it never plays a second time on that page: not on a wheel scroll, a resize within the drawing (1280 x 800), a theme switch, a focus change (Tab, the window's blur and focus) or a resize across 768`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  const moment = momentOf() as Moment;
  const run = await openModel(browser, { ...DESK, clock: true });
  const { first, t: tL } = await landed(run);
  expect(first, "frame 1 is landed").toBe("landed");
  expect(tL, "the landed frame's time").not.toBeNaN();
  await runTo(run, tL + START_MS + MOMENT_MS + 4 * CLOCK_FRAME);
  await run.until(REST, CLOCK_FRAME, 20_000);
  const log = await momentLog(run.page);
  const moments = log.filter((e) => e.name === "data-moment");
  note(
    testInfo,
    "E19",
    `landed at ${tL}; ${moments.map((e) => `${e.value}@${(e.t - tL).toFixed(0)}`).join(" > ") || "no data-moment"} (ms after landed); states ${(await run.states()).map((s) => `${s.state}@${(s.t - tL).toFixed(0)}`).join(" > ")}`,
  );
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
  const tP = (playing?.t ?? Number.NaN) - tL;
  expect
    .soft(
      ease(tP / DURATION),
      `the loft's eased progress at the first playing frame (${tP} ms after landed)`,
    )
    .toBeGreaterThanOrEqual(START_E);
  expect
    .soft(
      tP,
      `ms from landed to playing: the first frame at ${START_E}, at most one frame late`,
    )
    .toBeLessThanOrEqual(START_MS + CLOCK_FRAME);
  const span = (done?.t ?? Number.NaN) - (playing?.t ?? Number.NaN);
  expect
    .soft(span, `ms playing, against ${MOMENT_MS} within a frame`)
    .toBeGreaterThanOrEqual(MOMENT_MS - CLOCK_FRAME - 1);
  expect
    .soft(span, `ms playing, against ${MOMENT_MS} within a frame`)
    .toBeLessThanOrEqual(MOMENT_MS + CLOCK_FRAME + 1);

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
    "E19 after",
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
    .toEqual([[String(moment.in)], [String(moment.out)]]);
  expect.soft(run.errors, "console errors").toEqual([]);
  await run.close();
});

// ---------------------------------------------------------------------------------------------
// E20

/** E20's frame before the moment, and five through it (the per-plank read at 390 x 664). */
const BEFORE = START_MS - 4 * CLOCK_FRAME;
const DURING = [0.1, 0.3, 0.5, 0.7, 0.9].map(
  (k) => START_MS + Math.round((k * MOMENT_MS) / CLOCK_FRAME) * CLOCK_FRAME,
);
/** At 1440 x 900, every other frame of the moment, so a number covered is seen as it's covered. */
const DENSE = Array.from(
  { length: 37 },
  (_, k) => START_MS + 2 * CLOCK_FRAME * k,
);
/**
 * Iris's 3.5: the loft's first 18 frames (the seat rewinds to the replaced plank over its first
 * 240 ms) and three in the wait before 0.92, where only the numbers are read.
 */
const REWIND = [
  ...Array.from({ length: 18 }, (_, k) => (k + 1) * CLOCK_FRAME),
  480,
  800,
  1104,
];
/** The rewind is over, with a frame's slack: from here R letters in N's place. */
const REWOUND = 240 + 2 * CLOCK_FRAME;
/** The moment's lift: its first third, where the leaving plank is off its seat at full alpha. */
const LIFT_MS = MOMENT_MS / 3;

type Frames = {
  clip: Box | null;
  /** The offsets after landed, as stepped. */
  offsets: number[];
  /** The canvas alone at each offset from BEFORE on (none earlier). */
  shots: Map<number, Image>;
  rest: Image | null;
  ink: Map<number, Awaited<ReturnType<typeof inkRead>>>;
  restInk: Awaited<ReturnType<typeof inkRead>>;
  moment: Map<number, string | null>;
  states: string;
};

/**
 * One load of / on the clock, stepped from its landed frame to each offset and read there: the
 * hooks and (for the plain page) the numbers at every offset, the canvas alone from BEFORE on; then
 * to rest. `pass` paints the seats for a map pass, or null for the page as it is. Every load is
 * stepped alike, so a frame of each is the same instant of the loft.
 */
async function clockFrames(
  browser: Browser,
  size: { width: number; height: number },
  pass: number | null,
  offsets: number[],
): Promise<Frames> {
  const run = await openModel(browser, { ...size, clock: true });
  try {
    if (pass !== null)
      await run.context.addInitScript(paintSeats, passPaint(pass));
    const { t } = await landed(run);
    const clip = await canvasClip(run.page);
    const out: Frames = {
      clip,
      offsets,
      shots: new Map(),
      rest: null,
      ink: new Map(),
      restInk: [],
      moment: new Map(),
      states: "",
    };
    if (!clip || Number.isNaN(t)) return out;
    for (const offset of offsets) {
      await runTo(run, t + offset);
      out.moment.set(offset, (await hooksNow(run.page)).moment);
      if (pass === null) out.ink.set(offset, await inkRead(run.page));
      if (offset >= BEFORE)
        out.shots.set(offset, await canvasAlone(run.page, clip));
    }
    await runTo(run, t + START_MS + MOMENT_MS + 4 * CLOCK_FRAME);
    await run.until(REST, CLOCK_FRAME, 20_000);
    await run.step(4 * CLOCK_FRAME);
    out.rest = await canvasAlone(run.page, clip);
    if (pass === null) out.restInk = await inkRead(run.page);
    out.states = (await run.states())
      .map((s) => `${s.state}@${(s.t - t).toFixed(0)}`)
      .join(" > ");
    return out;
  } finally {
    await run.close();
  }
}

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

/**
 * The new plank is home at 0.8 of the moment (Pixel's rule, interface.md): until then a number
 * once hidden stays hidden (the contract, amended for Iris's 3.1), after it each may show again.
 */
const HOME_MS = 0.8 * MOMENT_MS;

/**
 * Iris's 3.1, both ways, at one window (1440 x 900, where every plank is lettered): each drawing
 * number that stands on its own plank at rest (other than N's and R's) is read at every other frame
 * of the moment against that frame's seat map round its middle. During the lift, where the leaving
 * plank is off its seat at full alpha, a number whose plank shows none of its own pixels round its
 * middle (opaque, so a plank is over it) on two frames running is covered, and must be hidden from
 * then until the new plank is home. The second frame is a frame's slack between the painted edge
 * this reads and the outline the build tests. A number whose plank shows round its middle at every
 * frame so far keeps its settled ink. A number between the two (a fading plank partly over it, or
 * one held hidden past its cover) is left to the build either way.
 */
function coverRead(
  plain: Frames,
  maps: Map<number, SeatMap>,
  restMap: SeatMap,
  seats: Map<string, number>,
  moment: Moment,
) {
  const seatOfText = new Map([...seats].map(([seat, n]) => [String(n), seat]));
  const skip = new Set([String(moment.in), String(moment.out)]);
  const onPlank = plain.restInk.filter((n) => {
    const seat = seatOfText.get(n.text);
    return (
      n.from === "drawing" &&
      n.shown &&
      !skip.has(n.text) &&
      seat !== undefined &&
      seat !== moment.seat &&
      shareAt(restMap, seat, n.x, n.y) >= 0.6
    );
  });
  const shouldHide: string[] = [];
  const shouldKeep: string[] = [];
  const once = new Set<string>();
  const covered = new Set<string>();
  const clouded = new Set<string>();
  const seen: string[] = [];
  for (const offset of DENSE) {
    const map = maps.get(offset);
    const shot = plain.shots.get(offset);
    const ink = plain.ink.get(offset) ?? [];
    if (!map || !shot) continue;
    const s = offset - START_MS;
    for (const rest of onPlank) {
      const now = ink.find((n) => n.key === rest.key);
      if (!now) continue;
      const seat = seatOfText.get(rest.text) ?? "";
      const share = shareAt(map, seat, now.x, now.y);
      const opaque = alphaAt(shot, map.clip, now.x, now.y) >= 250;
      const over = share === 0 && opaque && s > 0 && s < LIFT_MS;
      if (over && once.has(rest.text) && !covered.has(rest.text)) {
        covered.add(rest.text);
        seen.push(`${rest.text} covered at ${s} ms`);
      }
      if (over) once.add(rest.text);
      else once.delete(rest.text);
      if (share < 0.6) clouded.add(rest.text);
      const hidden = !now.shown || now.opacity < 0.01;
      if (covered.has(rest.text) && s < HOME_MS && !hidden)
        shouldHide.push(
          `${rest.text} at ${s} ms into the moment (opacity ${now.opacity})`,
        );
      if (
        !clouded.has(rest.text) &&
        `${now.color} ${now.opacity} ${now.shown}` !==
          `${rest.color} ${rest.opacity} ${rest.shown}`
      )
        shouldKeep.push(
          `${rest.text} at ${s} ms: ${now.color} ${now.opacity} ${now.shown}, at rest ${rest.color} ${rest.opacity}`,
        );
    }
  }
  return {
    onPlank: onPlank.map((n) => n.text),
    seen,
    shouldHide,
    shouldKeep,
  };
}

/**
 * Iris's 3.5 at one window. N's lettering place is the drawing's span that letters N at rest (the
 * same element at every frame, by its place in the DOM). At no frame read do R's number and N's
 * both show, whichever element carries them; and once the seat has rewound, before 0.92, R's number
 * shows with its middle inside N's span's box (1 px out allowed), whether the build letters R in
 * that span or lays a copy over it.
 */
function swapRead(plain: Frames, moment: Moment) {
  const together: string[] = [];
  const misplaced: string[] = [];
  let read = 0;
  const place = plain.restInk.find(
    (n) => n.from === "drawing" && n.text === String(moment.in) && n.shown,
  )?.key;
  if (moment.out === "original" || place === undefined)
    return { together, misplaced, read, place };
  const shown = (n: { shown: boolean; opacity: number }) =>
    n.shown && n.opacity > 0;
  for (const offset of plain.offsets) {
    const ink = plain.ink.get(offset) ?? [];
    const outs = ink.filter((n) => n.text === String(moment.out) && shown(n));
    const ins = ink.filter((n) => n.text === String(moment.in) && shown(n));
    if (outs.length && ins.length) together.push(`${offset} ms`);
    if (offset >= REWOUND && offset < START_MS) {
      read++;
      const at = ink.find((n) => n.key === place)?.box;
      const inside = outs.some(
        (n) =>
          at &&
          n.x >= at.left - 1 &&
          n.x <= at.right + 1 &&
          n.y >= at.top - 1 &&
          n.y <= at.bottom + 1,
      );
      if (!inside)
        misplaced.push(
          `${offset} ms: ${outs.length ? `${moment.out} at ${outs.map((n) => `${n.x.toFixed(1)},${n.y.toFixed(1)}`).join(" ")}, ${moment.in}'s box ${JSON.stringify(at)}` : `${moment.out} not shown`}`,
        );
    }
  }
  return { together, misplaced, read, place };
}

test(`E20 only the replaced plank moves (Atlas's per-plank reading, decisions.md): in Full on the clock at 1440 x 900 and 390 x 664, at a frame before the moment and through it, every plank but the newest's seat keeps its settled fill (its median within ${PLANK_L} in OKLab L and ${PLANK_DE} ΔE of its own settled median, opaque, read on a seat map of that very frame) while the loft's tail may move it; the newest's seat shows the moment (its settled pixels change past the tolerance while playing); at done the canvas is within ${LEVELS} levels of a settled open on all but ${OFF_SETTLED * 100}% of its covered pixels. The numbers (Iris's 3.1 and 3.5, the contract as amended): at 1440 x 900, on every other frame of the moment, a number on its own plank that the lifted plank covers on two frames running is hidden from then until the new plank is home (0.8 of the moment), and one its plank never stops showing round keeps its ink; at 390 x 664 every number but N's and R's keeps its ink; at both, R's number and N's never show together from the loft's first frame, and once the seat has rewound R's stands in N's lettering place (inside the box of the span that letters N) until 0.92`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(900_000);
  const moment = momentOf() as Moment;
  const seats = seatsFor(MERGED);
  for (const size of [DESK, PHONE]) {
    const where = at(size.width, size.height);
    const wide = size.width >= 768;
    const during = wide ? DENSE : DURING;
    const offsets = [...REWIND, BEFORE, ...during];
    const plain = await clockFrames(browser, size, null, offsets);
    const passes: Frames[] = [];
    for (let pass = 0; pass < 3; pass++)
      passes.push(await clockFrames(browser, size, pass, offsets));
    expect(plain.clip, `the canvas's clip, ${where}`).not.toBeNull();
    for (const p of passes)
      expect
        .soft(p.clip, `each pass's canvas clip, the plain load's, ${where}`)
        .toEqual(plain.clip);
    const clip = plain.clip as Box;
    expect
      .soft(
        [BEFORE, ...during].map((o) => `${o} ${plain.moment.get(o)}`),
        `data-moment at frames before and through the moment (ms after landed), ${where}`,
      )
      .toEqual([`${BEFORE} waiting`, ...during.map((o) => `${o} playing`)]);
    const restMapAt = mapOf(
      passes.map((p) => p.rest as Image),
      clip,
    );
    const maps = new Map<number, SeatMap>();
    const rows: string[] = [];
    let worst = { dL: 0, dE: 0, at: "" };
    let seatMoved = 0;
    for (const offset of [BEFORE, ...during]) {
      const shot = plain.shots.get(offset);
      const frameMap = mapOf(
        passes.map((p) => p.shots.get(offset) as Image),
        clip,
      );
      maps.set(offset, frameMap);
      if (!shot || !plain.rest) continue;
      const changed: string[] = [];
      for (const seat of ORDER) {
        if (seat === moment.seat) continue;
        const now = seatMedian(shot, frameMap, seat);
        const settled = seatMedian(plain.rest, restMapAt, seat);
        if (!now || !settled || now.n < 12 || settled.n < 12) continue;
        const rgbNow = now.rgba.slice(0, 3) as [number, number, number];
        const rgbRest = settled.rgba.slice(0, 3) as [number, number, number];
        const dL = Math.abs(oklabL(rgbNow) - oklabL(rgbRest));
        const dE = deltaE(rgbNow, rgbRest);
        if (dE > worst.dE) worst = { dL, dE, at: `${seat} at ${offset} ms` };
        if (dL > PLANK_L || dE > PLANK_DE || now.rgba[3] < 250)
          changed.push(
            `${seat} (${seats.get(seat)}): ΔL ${dL.toFixed(3)}, ΔE ${dE.toFixed(1)}, alpha ${now.rgba[3]}`,
          );
      }
      if (changed.length) rows.push(`${offset} ms: ${changed.length} off`);
      expect
        .soft(
          changed,
          `planks other than seat ${moment.seat} off their settled fill ${offset} ms after landed, ${where}`,
        )
        .toEqual([]);
      // The newest's seat: its settled pixels, read in this frame, while playing.
      if (offset >= START_MS) {
        const own = seatMedian(shot, restMapAt, moment.seat);
        const settled = seatMedian(plain.rest, restMapAt, moment.seat);
        if (own && settled)
          seatMoved = Math.max(
            seatMoved,
            deltaE(own.rgba.slice(0, 3), settled.rgba.slice(0, 3)),
          );
      }
      if (!wide) {
        // The ink at 390: every number but the moment's two keeps its colour, opacity and shown state.
        const skip = new Set([String(moment.in), String(moment.out)]);
        const line = (n: Awaited<ReturnType<typeof inkRead>>[number]) =>
          `${n.text} ${n.color} ${n.opacity} ${n.shown}`;
        expect
          .soft(
            (plain.ink.get(offset) ?? [])
              .filter((n) => n.from === "drawing" && !skip.has(n.text))
              .map(line)
              .sort(),
            `the numbers' ink but ${[...skip].join(" and ")}'s, ${offset} ms after landed, against at rest, ${where}`,
          )
          .toEqual(
            plain.restInk
              .filter((n) => n.from === "drawing" && !skip.has(n.text))
              .map(line)
              .sort(),
          );
      }
    }
    note(
      testInfo,
      "E20",
      `${where}: ${rows.join("; ") || "no plank off at any frame"}; worst untouched plank ΔE ${worst.dE.toFixed(2)} (ΔL ${worst.dL.toFixed(3)}) at ${worst.at}; seat ${moment.seat}'s largest ΔE while playing ${seatMoved.toFixed(1)}; states ${plain.states}. ${SWIFTSHADER}.`,
    );
    expect
      .soft(
        seatMoved,
        `seat ${moment.seat}'s largest ΔE from its settled fill while playing (the moment shows), ${where}`,
      )
      .toBeGreaterThan(PLANK_DE);
    if (wide) {
      // Iris's 3.1, both ways.
      const cover = coverRead(plain, maps, restMapAt, seats, moment);
      note(
        testInfo,
        "E20 cover",
        `${where}: numbers on their own planks ${cover.onPlank.join(" ")}; ${cover.seen.join(", ") || "none covered in the lift"}`,
      );
      expect
        .soft(
          cover.shouldHide,
          `numbers shown though the lifted plank covered them, until done, ${where}`,
        )
        .toEqual([]);
      expect
        .soft(
          cover.shouldKeep,
          `numbers whose plank showed round them at every frame, off their settled ink, ${where}`,
        )
        .toEqual([]);
    }
    // Iris's 3.5.
    const swap = swapRead(plain, moment);
    note(
      testInfo,
      "E20 swap",
      `${where}: ${swap.read} frames read in the wait; together at ${swap.together.join(", ") || "none"}; ${swap.misplaced.join("; ") || "R in N's place at each"}`,
    );
    expect
      .soft(
        swap.together,
        `frames showing ${moment.out} and ${moment.in} together, ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        swap.misplaced,
        `frames after the rewind and before 0.92 where ${moment.out} isn't in ${moment.in}'s lettering place, ${where}`,
      )
      .toEqual([]);
    // Done: the frame a settled open draws.
    const calm = await openModel(browser, { ...size, stored: "calm" });
    await calm.goto();
    await calm.waitFor(REST, FIRST);
    const settledOpen = await canvasAlone(calm.page, clip);
    await calm.close();
    if (plain.rest) {
      const d = channelDelta(plain.rest, settledOpen);
      let covered = 0;
      let differ = 0;
      for (let i = 0; i < d.length; i++) {
        const a = Math.max(
          plain.rest.data[i * 4 + 3] ?? 0,
          settledOpen.data[i * 4 + 3] ?? 0,
        );
        if (a < 5) continue;
        covered++;
        if ((d[i] ?? 0) > LEVELS) differ++;
      }
      note(
        testInfo,
        "E20 done",
        `${where}: ${differ} of ${covered} covered px more than ${LEVELS} levels off a settled open`,
      );
      expect(covered, `covered px at done, ${where}`).toBeGreaterThan(0);
      expect
        .soft(
          differ / covered,
          `share of the canvas at done off a settled open, ${where}`,
        )
        .toBeLessThanOrEqual(OFF_SETTLED);
    }
  }
});

// ---------------------------------------------------------------------------------------------
// E21

test("E21 Calm, Off and reduced motion show the ship as it stands: at 1440 x 900, with Calm stored, with reduced motion, with Off stored and with WebGL refused, data-moment is done from its first value (absent where the chunk never loads, which reads as done: Atlas's amendment) and never waiting or playing, and Calm and reduced motion draw no frame after their rest frame; so do the rule's other last-frame opens: a loft that gives up for the still frame (each frame's time 40 ms after the last, so the ladder's six slow frames end it still) never plays and ends done, and a reload of that tab opens done", async ({
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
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
      await untilHooks(run.page, (h) => h.moment !== null, 5000);
      const drawn = (await run.frames()).length;
      await pause(1500);
      expect
        .soft(
          (await run.frames()).length - drawn,
          `frames drawn over 1.5 s after rest, ${c.name}`,
        )
        .toBe(0);
    } else await pause(2000);
    const values = valuesOf(await momentLog(run.page), "data-moment");
    note(
      testInfo,
      "E21",
      `${c.name}: data-moment ${JSON.stringify(values)}, data-state ${(await hooksNow(run.page)).state}`,
    );
    expect
      .soft(values, `data-moment's values, ${c.name}`)
      .toEqual(c.chunk ? ["done"] : values.length ? ["done"] : []);
    expect.soft(run.errors, `console errors, ${c.name}`).toEqual([]);
    await run.close();
  }
  // A loft that gives up: six frames over 33.4 ms at DPR 1 end it still, long before 0.92. Each
  // frame's time comes 40 ms later than the last whatever the machine's load, where a real hog's
  // spins could let a loaded run reach u = 1 in four frames and end settled (Probe's mutant run).
  const hog = await openModel(browser, DESK);
  await hog.context.addInitScript(lateFrames, 40);
  await hog.context.addInitScript(recordMoment);
  await hog.goto();
  const rest = await hog.waitFor(REST, FIRST);
  await untilHooks(hog.page, (h) => h.moment === "done", 5000);
  const given = valuesOf(await momentLog(hog.page), "data-moment");
  note(
    testInfo,
    "E21 late frames",
    `${rest}; data-moment ${JSON.stringify(given)}; states ${(await hog.states()).map((s) => s.state).join(" > ")}`,
  );
  expect
    .soft(rest, "the rest state of a loft whose frames come 40 ms late")
    .toBe("still");
  expect
    .soft(given.includes("playing"), "a loft that gave up played the moment")
    .toBe(false);
  expect.soft(given.at(-1), "data-moment after the loft gave up").toBe("done");
  await hog.page.reload();
  await hog.page.evaluate(() => document.fonts.ready);
  await hog.waitFor(REST, FIRST);
  await untilHooks(hog.page, (h) => h.moment !== null, 5000);
  expect
    .soft(
      valuesOf(await momentLog(hog.page), "data-moment"),
      "data-moment's values on a reload of a tab that lofted",
    )
    .toEqual(["done"]);
  await hog.close();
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

test("E22 a press opens the sprint: at 1440 x 900 and 390 x 664 (with touch), in Full at rest and in Off, a mouse click at the middle of three named merged planks (the newest, one of the oldest wash, the largest at the stern; each found by a seat map painted through data-wash) goes to /log/<its number>, and Full's presses fetch no script; a click on an original plank (the records up to the 16th merged sprint) or on the pencil's (sprint 999, live) goes nowhere; at 390 a touch drag from the newest plank scrolls the page and goes nowhere; and nothing in [data-plan] or [data-model] is a Tab stop or a link or focusable element outside aria-hidden (B2.3's bound and C9's walk hold the rest)", async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(600_000);
  const moment = momentOf() as Moment;
  const seats = seatsFor(MERGED);
  const early = TOLD ? earlySite(crew) : null;
  const pencil = TOLD ? pencilSite(crew) : null;
  const earlySeats = seatsFor(retrosUpTo(EARLY));
  const originals = ORDER.filter((s) => !earlySeats.has(s));
  for (const size of [DESK, PHONE]) {
    const where = at(size.width, size.height);
    const aim = await aimAt(browser, size);
    expect(aim.full, `the 3D seat map, ${where}`).not.toBeNull();
    expect(aim.off, `the 2D seat map, ${where}`).not.toBeNull();
    const named = namedSeats(aim, moment);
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
      [pencil, [PENCIL_SEAT], "the pencil's plank"],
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
// E23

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

test(`E23 it costs nothing new: / with WebGL refused fetches exactly the base's script bytes over a 404's (B2.10's method; B2.10 and B3.6 hold the rest unedited); the early site's / as served grows at most ${HTML_BUDGET} B gzip over the base's; and on the clock at 1440 x 900 and 1366 x 625, through the loft and the moment, CLS stays 0, no box above the band moves, and every frame drawn while playing has at most 8 draws and the level's triangles`, async ({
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
    const { t } = await landed(run);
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
    await runTo(run, t + START_MS + MOMENT_MS + 4 * CLOCK_FRAME);
    await run.until(REST, CLOCK_FRAME, 20_000);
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
});
