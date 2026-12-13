import { type Browser, expect, type Page } from "@playwright/test";
import {
  type Answer,
  type Crew,
  crewOf,
  STATE_WAIT,
  crewTest as test,
  untilHome,
} from "./crew-feed";
import {
  type Box,
  boxToPoint,
  cssLength,
  cssOf,
  type DetailRead,
  fitOf,
  overlaps,
  readDetail,
  seatGeometry,
  TICK,
} from "./crew-hull";
import { FIXTURE_STUDIO, feedOf, toAnswer } from "./crew-live";
import { canvasOnly } from "./crew-model";
import { installRgba, resolveColors, SCHEMES } from "./helpers";
import { tokenRgba } from "./log";
import {
  type Box as Clip,
  note,
  pause,
  REST,
  restPlayed,
  whole,
} from "./model";
import {
  CAP_NARROW,
  CAP_WIDE,
  dotRead,
  leaderInk,
  lineAtCap,
  penRead,
} from "./pen";
import {
  openPen,
  type PenLive,
  type Reply,
  servedAsOf,
  stillRead,
} from "./pen-live";
import { deltaE } from "./pixels";
import { beatsDone } from "./plan";
import { ORDER, SEAT_OF, SEATED } from "./retros";
import { openModel, refuseWebGl } from "./webgl";
import { at } from "./window";

// Sprint 113, Gc: the plank drawn by its run (.crew/sprint/113/contract.md, checks 1 to 5, written
// before the build). A visitor on / from 1024 while the crew is at work sees the pencil plank carry
// one graphite tick for each step the run has taken (the answer's moments the site keeps, at most
// 10), aft of the copper pen: /crew's tally as it is (lib/hull-layouts.ts MARKS, tallyOf, markX).
// Gb's 30 s poll adds a tick while you look. At rest, in down, below 1024 and on /read, / is today's.
//
// The oracle is /crew's (e2e/crew-hull.ts): seatGeometry's slots (tip − (10 + 5k)·f) on the pencil
// seat, placed in CSS px through the drawing's own fit of its planks (fitOf), and B4.34's reads of
// the shown [data-mark]s (readDetail). The expected count is the route's own answer's (toAnswer, at
// most 10), never a literal. The hooks are the brief's: the 2D ticks are `[data-mark]` paths in the
// shown wide drawing's svg, and `[data-model]`'s `data-marks` is the ticks the 3D drew (the hook
// /crew already has, asked of / in this sprint's brief), read once the replay is done (Pixel: the
// 3D's ticks wait for Fb's replay to end). The 3D's ticks are proved by pixels: the canvas alone,
// shot before and after a polled answer that changes only the moments (Gb's harness, e2e/pen-live.ts,
// on Playwright's clock), the difference being the ticks.
//
// Check 5's chunk budget (+500 B over main) is B4.23's per-sprint pin in live-layer.spec.ts, and
// B2.10's script bytes, E23's markup and B4.20's down HTML hold in their own specs as written.

test.describe.configure({ mode: "default" });
test.skip(
  Boolean(process.env.PLAYWRIGHT_BASE_URL),
  "PLAYWRIGHT_BASE_URL is set: these checks need this checkout's build, served without a feed (the down state) and from copies pointed at the fixture server",
);
test.use({ timezoneId: "America/Los_Angeles" });
test.beforeEach(async ({ context }) => {
  await context.addInitScript(installRgba);
  await context.addInitScript(refuseWebGl);
});

/** Check 1's windows: the tally shows from 1024. */
const WIDE: readonly [number, number][] = [
  [1440, 900],
  [1366, 625],
  [1024, 768],
];
/** Check 2's windows below 1024. */
const NARROW: readonly [number, number][] = [
  [390, 664],
  [768, 1024],
];
/** Check 4's clearance from the copper dot's centre, px (B4.34's). */
const DOT_CLEAR = 4;
/**
 * In Full, read in pixels: a stroke box DOT_CLEAR px off the centre antialiases into pixels whose
 * centres stand up to 1 px nearer, and the canvas's 4x MSAA moves the dot's own rim (its 8 px, so
 * 4 px past the centre, and 1 px of antialiasing) by a few levels when the ticks are drawn or taken:
 * on fdcaae1 at 1440, 4 rim pixels forward of the centre changed with no tick near them.
 */
const PIXEL_SLACK = 1;
/** Decision 10: `/` draws a seat's tally only where its f is at least this. */
const MIN_F = 0.5;
/** Check 4 in Full beyond D1's 3.0: stern seats whose numbers crowd the tally (Atlas's pick). */
const FULL_SEATS = ["4.0", "5.1"];
/** And the seat whose f leaves it no tally (decision 10), read for data-marks 0 in Full. */
const NO_TALLY = "5.0";
const DOT_RIM = 5;
/** A canvas pixel differs past this, any channel (B3.7's and B4.21's 8 levels). */
const LEVELS = 8;
/** ΔE under which a pixel reads as copper (B3.7's test). */
const COPPER = 10;
/** Sites per seat started at once (L2's pool). */
const POOL = 3;

// --- The answers ---------------------------------------------------------------------------

type MomentIn = { kind: string; at: string; who?: string; text: string };
const told = (feed: unknown) => toAnswer(feed, FIXTURE_STUDIO);
/** The live fixture's moments as the route tells them: valid, newest first (9 of its 12). */
const LIVE_MOMENTS = (told(feedOf("live")).run as { moments: MomentIn[] })
  .moments;
/** A moment newer than the live fixture's newest (01:58:40 UTC on 24 Oct), on the same day. */
const moment = (minute: number, text: string): MomentIn => ({
  kind: "report",
  at: `2026-10-24T02:${String(minute).padStart(2, "0")}:00.000Z`,
  who: "qa-engineer",
  text,
});
/** `count` moments: the live fixture's newest, then newer ones made up past its 9, plus `extra`. */
function momentsOf(count: number, extra: MomentIn[] = []) {
  const made = Array.from(
    { length: Math.max(0, count - LIVE_MOMENTS.length) },
    (_, i) => moment(20 + i, `Moment ${i + 1} made up for the count.`),
  );
  return [...extra, ...made, ...LIVE_MOMENTS.slice(0, count)];
}
/** The live run told with these moments, as `/api/crew` answers a poll. */
const liveWith = (moments: MomentIn[], sprint?: number): Reply => ({
  json: told(
    feedOf("live", {
      current: sprint === undefined ? { moments } : { moments, sprint },
    }),
  ),
});
/** Twelve: the site keeps ten (MAX_MOMENTS), the tally's whole. */
const TWELVE = momentsOf(12);

/** The kept sites (other specs' names and answers, so a worker that ran them serves them at once). */
const KEPT: Record<string, Partial<Answer>> = {
  "home-live": { fixture: "live" },
  "home-open": { fixture: "open" },
  "home-resting": { fixture: "resting" },
};
/** This spec's own: the live run with 5 moments, and with 12 (10 kept). */
const COUNTS: Record<string, Partial<Answer>> = {
  "tally-5": { fixture: "live", patch: { current: { moments: momentsOf(5) } } },
  "tally-12": { fixture: "live", patch: { current: { moments: TWELVE } } },
};

type Site = {
  base: string;
  where: string;
  /** The ticks the oracle wants: the answer's moments, at most 10. */
  ticks: number;
  sprint: number;
  seat: string;
};

function reach(crew: Crew, name: string, answer: Partial<Answer>) {
  return crew.once(`tally ${name}`, async () => {
    const site = await crew.site(name, answer, true);
    const body = crew.feed.body(name);
    const exp = toAnswer(body, crew.feed.origin);
    const home = await untilHome(site.baseURL, exp.state, STATE_WAIT);
    return { base: site.baseURL, exp, home };
  });
}

async function siteOn(crew: Crew, name: string): Promise<Site> {
  const answer = KEPT[name] ?? COUNTS[name] ?? {};
  const { base, exp, home } = await reach(crew, name, answer);
  expect(
    home.seen,
    `the state / shows on the ${name} site within ${STATE_WAIT} ms`,
  ).toBe(exp.state);
  const run = exp.run as { sprint: number | null; moments: unknown[] } | null;
  const sprint = run?.sprint ?? Number.NaN;
  return {
    base,
    where: `the ${name} site`,
    ticks: Math.min(TICK.max, run?.moments.length ?? 0),
    sprint,
    seat: SEAT_OF.get(sprint) ?? "",
  };
}

test.beforeAll(async () => {
  const crew = await crewOf();
  for (const [name, answer] of Object.entries({ ...KEPT, ...COUNTS }))
    void reach(crew, name, answer);
});

// --- The 2D reads ----------------------------------------------------------------------------

/** Opens `base`'s `path` with WebGL refused (the beforeEach's), its 2D beats finished. */
async function open2d(
  page: Page,
  base: string,
  width: number,
  height: number,
  path = "/",
) {
  await page.setViewportSize({ width, height });
  const response = await page.goto(`${base}${path}`);
  expect(
    response?.status(),
    `status of ${path} on ${base || "the default server"}`,
  ).toBe(200);
  await page.evaluate(() => document.fonts.ready);
  if (path === "/") await beatsDone(page);
}

/** Resizes and waits a moment in Node's time; every read after it forces layout. */
async function resize(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await pause(100);
}

/**
 * B4.34's places, on `/`'s shown drawing: the shown ticks matched to slots by x (stern-most last),
 * each within 1 px of its slot's x, its top on the plank's lower edge there within 1 px, hanging
 * the tick's length within 1 px, inside the plank's ends. The list of failures.
 */
function tickPlaces(read: DetailRead, seat: string) {
  const fit = fitOf(read);
  const g = seatGeometry(seat);
  const length = cssLength(read, fit, TICK.length);
  const ends = [
    cssOf(read, fit, [g.plank.x0, 0])[0],
    cssOf(read, fit, [g.plank.x1, 0])[0],
  ];
  const ticks = [...read.marks].sort((a, b) => b.cx - a.cx);
  return ticks.flatMap((m, k) => {
    const x0 = g.slot(k);
    const [x, y] = cssOf(read, fit, [x0, g.bottom(x0)]);
    const wrong: string[] = [];
    if (!(Math.abs(m.cx - x) <= 1))
      wrong.push(`x ${m.cx.toFixed(1)} not ${x.toFixed(1)}`);
    if (!(Math.abs(m.line.top - y) <= 1))
      wrong.push(`top ${m.line.top.toFixed(1)} not the edge's ${y.toFixed(1)}`);
    const hung = m.line.bottom - m.line.top;
    if (!(Math.abs(hung - length) <= 1))
      wrong.push(`length ${hung.toFixed(1)} not ${length.toFixed(1)}`);
    if (!(m.cx >= (ends[0] ?? Number.NaN) && m.cx <= (ends[1] ?? Number.NaN)))
      wrong.push(
        `outside the plank's ends ${ends.map((e) => e?.toFixed(1)).join(" to ")}`,
      );
    return wrong.length > 0 ? [`slot ${k}: ${wrong.join(", ")}`] : [];
  });
}

const same = (a: number[] | null | undefined, b: number[] | null | undefined) =>
  Boolean(
    a &&
      b &&
      a.slice(0, 3).every((v, i) => Math.abs(v - (b[i] ?? -9)) <= 1) &&
      Math.abs((a[3] ?? 1) - (b[3] ?? 1)) <= 0.02,
  );

/** Every shown `[data-mark]` in the document (any drawing, any page). */
const shownTicks = (page: Page) =>
  page.evaluate(
    () =>
      [...document.querySelectorAll("[data-mark]")].filter(
        (el) =>
          el.getClientRects().length > 0 &&
          el.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          }),
      ).length,
  );

/**
 * The pencil number's painted chip: the shown `.plan-view > span.plan-plank` lettering `n`, its own
 * box (its film background and padding), Atlas's ruling for check 4 (.crew/sprint/113/decisions.md):
 * not Ga's leader clearance (numbersRead's range rect grown 2 px).
 */
const chipOf = (page: Page, n: number | string) =>
  page.evaluate((text) => {
    const span = [
      ...document.querySelectorAll(
        "main > [data-plan] .plan-view > span.plan-plank",
      ),
    ].find(
      (el) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({
          opacityProperty: true,
          visibilityProperty: true,
        }) &&
        (el.textContent ?? "").trim() === text,
    );
    const r = span?.getBoundingClientRect();
    return r
      ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
      : null;
  }, String(n));

/** `[data-model]`'s data-marks as written (null without it). */
const marksHook = (page: Page) =>
  page.evaluate(
    () =>
      document.querySelector("[data-model]")?.getAttribute("data-marks") ??
      null,
  );

// --- The 3D reads ----------------------------------------------------------------------------

type Pt = { x: number; y: number };

/** The band's box in the viewport, whole px. */
async function bandClip(page: Page) {
  const r = await page.evaluate(() => {
    const b = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    return b
      ? {
          x: Math.max(0, b.left),
          y: Math.max(0, b.top),
          width: Math.min(innerWidth, b.right) - Math.max(0, b.left),
          height: Math.min(innerHeight, b.bottom) - Math.max(0, b.top),
        }
      : { x: 0, y: 0, width: 1, height: 1 };
  });
  return whole(r);
}

/** The canvas alone over nothing, `clip` (the band). */
const canvasShot = async (page: Page, clip: Clip) => ({
  clip,
  image: (await canvasOnly(page, clip)).image,
});
type Shot = Awaited<ReturnType<typeof canvasShot>>;

/** The pixels (page px, centres) where two shots of one clip differ past LEVELS. */
function changed(a: Shot, b: Shot): Pt[] {
  const out: Pt[] = [];
  const { width, height } = a.image;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (
        [0, 1, 2, 3].some(
          (c) =>
            Math.abs((a.image.data[i + c] ?? 0) - (b.image.data[i + c] ?? 0)) >
            LEVELS,
        )
      )
        out.push({ x: a.clip.x + x + 0.5, y: a.clip.y + y + 0.5 });
    }
  return out;
}

/** A shot's pixel at a page point, composited over `ground`. */
function rgbAt(shot: Shot, p: Pt, ground: number[]) {
  const i =
    (Math.floor(p.y - shot.clip.y) * shot.image.width +
      Math.floor(p.x - shot.clip.x)) *
    4;
  const a = (shot.image.data[i + 3] ?? 0) / 255;
  return [0, 1, 2].map(
    (c) => (shot.image.data[i + c] ?? 0) * a + (ground[c] ?? 0) * (1 - a),
  );
}

/** The canvas's copper dot: the columns with 5 or more copper pixels (W12's read), their centre. */
function copperDot(shot: Shot, accent: number[], ground: number[]): Pt | null {
  const columns = new Map<number, number[]>();
  for (let y = 0; y < shot.image.height; y++)
    for (let x = 0; x < shot.image.width; x++) {
      const p = { x: shot.clip.x + x + 0.5, y: shot.clip.y + y + 0.5 };
      if ((shot.image.data[(y * shot.image.width + x) * 4 + 3] ?? 0) < 5)
        continue;
      if (deltaE(rgbAt(shot, p, ground), accent) >= COPPER) continue;
      columns.set(p.x, [...(columns.get(p.x) ?? []), p.y]);
    }
  const dot = [...columns.entries()].filter(([, ys]) => ys.length >= 5);
  if (dot.length === 0) return null;
  const ys = dot.flatMap(([, v]) => v);
  return {
    x: dot.reduce((s, [x]) => s + x, 0) / dot.length,
    y: ys.reduce((s, v) => s + v, 0) / ys.length,
  };
}

/** Runs of occupied columns among `pts` (a count of ticks where they stand apart; reported). */
const columnRuns = (pts: Pt[]) => {
  const xs = [...new Set(pts.map((p) => Math.floor(p.x)))].sort(
    (a, b) => a - b,
  );
  return xs.filter((x, i) => i === 0 || x - (xs[i - 1] ?? 0) > 1).length;
};

const mean = (vs: number[]) =>
  vs.reduce((s, v) => s + v, 0) / Math.max(1, vs.length);
const inBox = (p: Pt, b: Box, inset = 0) =>
  p.x > b.left + inset &&
  p.x < b.right - inset &&
  p.y > b.top + inset &&
  p.y < b.bottom - inset;

/** The page's frames so far (B3's recorder). */
const framesOf = async (live: PenLive) => (await live.run.frames()).length;

/** One poll answered with `reply`, stopped at the request, then 200 ms of frames to draw it. */
async function pollTo(live: PenLive, reply: Reply) {
  live.answer(reply);
  const before = await framesOf(live);
  const asks = await live.tickToAsk();
  await live.page.clock.runFor(200);
  await pause(300);
  return {
    asks,
    frames: (await framesOf(live)) - before,
    marks: await marksHook(live.page),
  };
}

/** `/` on `site` in Full on Playwright's clock (Gb's harness), at rest with the replay done. */
async function openFull(
  browser: Browser,
  base: string,
  width: number,
  height: number,
) {
  const served = await servedAsOf(base);
  return openPen(browser, `${base}/`, {
    width,
    height,
    // Just after the served answer, so no request goes at load: the first is the test's tick.
    start: (served ?? Date.now()) + 1000,
    first: liveWith(LIVE_MOMENTS),
    wait: "rest",
  });
}

/** Every shown plank number's painted chip in the shown drawing (its span's box), by its words. */
const numberChips = (page: Page) =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll(
        "main > [data-plan] .plan-view > span.plan-plank",
      ),
    ]
      .filter(
        (el) =>
          el.getClientRects().length > 0 &&
          el.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          }),
      )
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          text: (el.textContent ?? "").trim(),
          box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
        };
      }),
  );

/** A box grown by `r` px on every side. */
const grownBy = (b: Box, r: number): Box => ({
  left: b.left - r,
  top: b.top - r,
  right: b.right + r,
  bottom: b.bottom + r,
});

/** A point's distance to a box (0 inside). */
const toBox = (p: Pt, b: Box) => boxToPoint(b, p.x, p.y);

/** Two boxes equal to half a pixel. */
const sameBox = (a: Box | null, b: Box | null) =>
  Boolean(
    a &&
      b &&
      (["left", "top", "right", "bottom"] as const).every(
        (k) => Math.abs(a[k] - b[k]) <= 0.5,
      ),
  );

/**
 * One Full visit to `/` on `base` (live, sprint `n`'s pencil) at a window, on Gb's clock: the served
 * tally at rest, then polled answers with 12 moments (all ten slots) and with none, the canvas shot
 * after each, so the ten slots' pixels are what the two shots differ in; with `open`, a third answer,
 * open on the same run with 12 moments. Reads the pencil number's painted chip after each, every
 * other shown number's, the pen's words, the live leader's ink and the canvas's copper dot with the
 * ten drawn. Nothing here asserts.
 */
async function readFull(
  browser: Browser,
  base: string,
  width: number,
  height: number,
  n: number,
  open = false,
) {
  const pen = await openFull(browser, base, width, height);
  try {
    const { page } = pen;
    const colors = await resolveColors(page);
    const accent = colors["--accent"]?.rgba ?? [0, 0, 0];
    const muted = colors["--muted"]?.rgba ?? [0, 0, 0];
    const ground = colors["--background"]?.rgba ?? [255, 255, 255];
    const ink = colors["--foreground"]?.rgba ?? [0, 0, 0, 1];
    const served = await marksHook(page);
    const rested = await framesOf(pen);
    await page.clock.runFor(2000);
    await pause(300);
    const still = (await framesOf(pen)) - rested;
    const clip = await bandClip(page);
    // Each answer names the served run's sprint: another sprint's takes the tally away (Pixel's rule).
    const ten = await pollTo(pen, liveWith(TWELVE, n));
    const tenShot = await canvasShot(page, clip);
    const chipTen = await chipOf(page, n);
    const numbers = (await numberChips(page)).filter(
      (x) => x.text !== String(n),
    );
    const label = (await penRead(page)).box;
    const leader = ((await leaderInk(page, ink))?.points ?? []).filter(
      (p) => p.cover >= 0.5,
    );
    const none = await pollTo(pen, liveWith([], n));
    const noneShot = await canvasShot(page, clip);
    const chipNone = await chipOf(page, n);
    const ticks = changed(tenShot, noneShot);
    const dot = copperDot(tenShot, accent, ground);
    let opened: Awaited<ReturnType<typeof pollTo>> | null = null;
    let chipOpen: Box | null = null;
    if (open) {
      opened = await pollTo(pen, {
        json: told(
          feedOf("live", {
            current: { live: false, moments: TWELVE, sprint: n },
          }),
        ),
      });
      chipOpen = await chipOf(page, n);
    }
    // Then resting on the same run: n lettered as a record again, where Gc moves nothing, so each
    // number's chip there says whether Gc moved it (decision 13).
    await pollTo(pen, {
      json: told(feedOf("resting", { last: { sprint: n } })),
    });
    const chipRest = await chipOf(page, n);
    const numbersRest = await numberChips(page);
    const frames = await pen.run.frames();
    return {
      served,
      still,
      ten,
      none,
      opened,
      ticks,
      copper: ticks.filter(
        (p) => deltaE(rgbAt(tenShot, p, ground), accent) < COPPER,
      ).length,
      toMuted: mean(ticks.map((p) => deltaE(rgbAt(tenShot, p, ground), muted))),
      toAccent: mean(
        ticks.map((p) => deltaE(rgbAt(tenShot, p, ground), accent)),
      ),
      dot,
      chips: { ten: chipTen, none: chipNone, open: chipOpen, rest: chipRest },
      numbersRest,
      numbers,
      label,
      leader,
      draws: Math.max(...frames.map((f) => f.draws)),
      errors: [...pen.run.errors],
    };
  } finally {
    await pen.close();
  }
}
type FullRead = Awaited<ReturnType<typeof readFull>>;

/**
 * Check 4 in Full, the list of failures: the ten slots' pixels none within DOT_CLEAR of the dot's
 * centre (a pixel's centre PIXEL_SLACK nearer) or past its forward rim; none within 1 px of the
 * pencil number's painted chip (decision 10's lift) or under any other number's chip (its third
 * must) or the pen's words or the leader's ink; the pencil's chip the same box with 10 moments and
 * none (and open: decision 11's slide holds in both), 4 px or more off the live leader's ink and
 * from every other shown number's chip.
 */
function fullClear(read: FullRead, where: string) {
  const wrong: string[] = [];
  const { ticks, dot, label } = read;
  const chip = read.chips.ten;
  if (ticks.length === 0) wrong.push(`${where}: no tick pixels`);
  if (!dot) wrong.push(`${where}: no copper dot read`);
  if (!chip) wrong.push(`${where}: no pencil number read`);
  const count = (what: string, hit: (p: Pt) => boolean) => {
    const at = ticks.filter(hit);
    if (at.length > 0)
      wrong.push(
        `${where}: ${at.length} tick px ${what} (first ${at[0]?.x}, ${at[0]?.y})`,
      );
  };
  if (dot) {
    count(
      `past the copper dot's forward rim (x ${(dot.x + DOT_RIM).toFixed(1)})`,
      (p) => p.x >= dot.x + DOT_RIM,
    );
    count(
      `within ${DOT_CLEAR} px of the dot's centre`,
      (p) => Math.hypot(p.x - dot.x, p.y - dot.y) < DOT_CLEAR - PIXEL_SLACK,
    );
  }
  if (chip)
    count("within 1 px of the pencil number's chip", (p) =>
      inBox(p, grownBy(chip, 1)),
    );
  for (const other of read.numbers)
    count(`under ${other.text}'s chip`, (p) => inBox(p, other.box, 0.5));
  if (label) count("under the pen's words", (p) => inBox(p, label, 0.5));
  const leaderAt = new Set(
    read.leader.map((p) => `${Math.floor(p.x)},${Math.floor(p.y)}`),
  );
  count("under the leader's ink", (p) =>
    leaderAt.has(`${Math.floor(p.x)},${Math.floor(p.y)}`),
  );
  if (chip) {
    if (!sameBox(chip, read.chips.none))
      wrong.push(
        `${where}: the pencil number moved from 10 moments to none: ${JSON.stringify(chip)} to ${JSON.stringify(read.chips.none)}`,
      );
    if (read.opened && !sameBox(chip, read.chips.open))
      wrong.push(
        `${where}: the pencil number moved from live to open: ${JSON.stringify(chip)} to ${JSON.stringify(read.chips.open)}`,
      );
    const leaderGap = read.leader.length
      ? Math.min(...read.leader.map((p) => toBox(p, chip)))
      : Number.POSITIVE_INFINITY;
    if (leaderGap < DOT_CLEAR)
      wrong.push(
        `${where}: the pencil number's chip ${leaderGap.toFixed(1)} px from the live leader's ink`,
      );
    // Decision 13 (Atlas's ruling): where Gc moved the pencil's chip (lifted or slid) or led a
    // neighbour out, the two keep 4 px; between chips Gc didn't move, the rule is that they don't
    // touch. Moved means off the place it has once the run rests (the record's lettering).
    const pencilMoved = !sameBox(chip, read.chips.rest);
    for (const other of read.numbers) {
      const rested =
        read.numbersRest.find((x) => x.text === other.text)?.box ?? null;
      const moved = pencilMoved || !sameBox(other.box, rested);
      const gap = boxGap(chip, other.box);
      if (moved ? gap < DOT_CLEAR : overlaps(chip, other.box))
        wrong.push(
          `${where}: the pencil number's chip ${gap.toFixed(1)} px from ${other.text}'s (${moved ? `${DOT_CLEAR} px where Gc moved one` : "touching, where Gc moved neither"})`,
        );
    }
  }
  for (const [i, a] of read.numbers.entries())
    for (const b of read.numbers.slice(i + 1))
      if (overlaps(a.box, b.box))
        wrong.push(`${where}: ${a.text}'s chip touches ${b.text}'s`);
  return wrong;
}

const boxGap = (a: Box, b: Box) =>
  Math.hypot(
    Math.max(0, a.left - b.right, b.left - a.right),
    Math.max(0, a.top - b.bottom, b.top - a.bottom),
  );

// ---------------------------------------------------------------------------------------------

test("D1 one tick per step, from 1024 (checks 1 and 5): on the live fixture (9 moments), the open fixture and the live run with 5 and with 12 moments (10 kept), WebGL refused, at 1440 x 900, 1366 x 625 and 1024 x 768, the shown drawing's [data-mark]s number the answer's moments (at most 10), each at /crew's slot (x within 1 px of tip − (10 + 5k)·f, its top on the pencil plank's lower edge, hanging 4 units, inside the plank's ends), --muted in both schemes and ΔE 10 or more from --accent, and aft of the copper dot; in Full at rest with the replay done on the live fixture at the same windows, data-marks is the moments, a polled answer with 12 draws the ten (1 frame) and one with none takes them (1 frame), and the ten slots' pixels (where the two differ) are graphite, never copper, none past the copper dot's forward rim or within 4 px of its centre (a pixel's centre 3 px, for antialiasing), none within 1 px of the pencil number's painted chip (its span's box, lifted clear of the ten: decisions 10 and 11), under another number's chip, the pen's words or their leader; the pencil number keeps its box from 10 moments to none and from live to open, 4 px or more off the live leader's ink and off every other number's chip where Gc moved either (against their places once the run rests), and no two numbers' chips touch (decision 13; check 4 in Full); at most 8 draws a frame and 0 frames in the 2 s after rest", async ({
  page,
  browser,
  crew,
}) => {
  test.setTimeout(300_000);
  const sites = [
    await siteOn(crew, "home-live"),
    await siteOn(crew, "home-open"),
    await siteOn(crew, "tally-5"),
    await siteOn(crew, "tally-12"),
  ];
  expect(
    [sites[0]?.ticks, sites[2]?.ticks, sites[3]?.ticks],
    "the oracle's ticks on the live, 5- and 12-moment sites",
  ).toEqual([LIVE_MOMENTS.length, 5, TICK.max]);

  // The 2D, WebGL refused.
  for (const site of sites) {
    for (const scheme of site.where.includes("home-live")
      ? SCHEMES
      : (["light"] as const)) {
      await page.emulateMedia({ colorScheme: scheme });
      const [w0, h0] = WIDE[0] ?? [1440, 900];
      await open2d(page, site.base, w0, h0);
      const muted = await tokenRgba(page, "--muted");
      const accent = (await tokenRgba(page, "--accent")) ?? [0, 0, 0];
      for (const [width, height] of WIDE) {
        await resize(page, width, height);
        const where = `${site.where} at ${at(width, height)}, ${scheme}, WebGL refused`;
        const read = await readDetail(page);
        const dot = await dotRead(page);
        expect
          .soft(
            { seat: read.pencil[0]?.id, ticks: read.marks.length },
            `the pencil seat and the shown [data-mark]s in the shown svg, ${where}`,
          )
          .toEqual({ seat: site.seat, ticks: site.ticks });
        expect
          .soft(tickPlaces(read, site.seat), `ticks off their slots, ${where}`)
          .toEqual([]);
        expect
          .soft(
            read.marks.map(
              (m) =>
                `${same(m.stroke, muted)} ${m.stroke ? deltaE(m.stroke, accent) >= COPPER : false}`,
            ),
            `each tick --muted ${JSON.stringify(muted)} and ΔE ${COPPER} or more from --accent, ${where}: ${JSON.stringify(read.marks.map((m) => m.strokeRaw))}`,
          )
          .toEqual(read.marks.map(() => "true true"));
        if (dot)
          expect
            .soft(
              read.marks
                .filter((m) => !(m.box.right < dot.cx))
                .map((m) => m.cx.toFixed(1)),
              `ticks not aft of the copper dot's centre ${dot.cx.toFixed(1)}, ${where}`,
            )
            .toEqual([]);
      }
    }
  }
  await page.emulateMedia({ colorScheme: "light" });

  // Full, on the live fixture.
  const live = sites[0];
  if (!live) return;
  for (const [width, height] of WIDE) {
    const where = `${live.where} at ${at(width, height)} in Full`;
    const read = await readFull(
      browser,
      live.base,
      width,
      height,
      live.sprint,
      true,
    );
    note(
      test.info(),
      "D1 Full",
      `${where}: ${read.ticks.length} px for the ten slots in ${columnRuns(read.ticks)} column runs, x ${Math.min(...read.ticks.map((p) => p.x)).toFixed(1)} to ${Math.max(...read.ticks.map((p) => p.x)).toFixed(1)}; dot ${read.dot ? `${read.dot.x.toFixed(1)}, ${read.dot.y.toFixed(1)}` : "none"}; the pencil's chip ${JSON.stringify(read.chips.ten)}; mean ΔE to --muted ${read.toMuted.toFixed(1)}, to --accent ${read.toAccent.toFixed(1)}`,
    );
    expect
      .soft(
        {
          served: read.served,
          ten: read.ten,
          none: read.none,
          open: read.opened,
        },
        `data-marks at rest with the replay done, then requests, frames and data-marks for polled answers with 12 moments, none, and open with 12, ${where}`,
      )
      .toEqual({
        served: String(live.ticks),
        ten: { asks: 1, frames: 1, marks: String(TICK.max) },
        none: { asks: 1, frames: 1, marks: "0" },
        open: { asks: 1, frames: expect.any(Number), marks: String(TICK.max) },
      });
    expect
      .soft(
        { copper: read.copper, graphite: read.toMuted < read.toAccent },
        `the ten ticks' pixels: none copper, and nearer --muted than --accent, ${where}`,
      )
      .toEqual({ copper: 0, graphite: true });
    expect
      .soft(fullClear(read, where), `check 4 in Full, ${where}`)
      .toEqual([]);
    expect.soft(read.still, `frames in the 2 s after rest, ${where}`).toBe(0);
    expect
      .soft(read.draws, `the most draws in a frame, ${where}`)
      .toBeLessThanOrEqual(8);
    expect.soft(read.errors, `console errors, ${where}`).toEqual([]);
  }
});

test("D2 none anywhere else (check 2): no shown [data-mark] on / in resting (the resting fixture) or down (the default server) at 1440 x 900, on the live fixture at 390 x 664 and 768 x 1024 (where the same page shows the ticks at 1440 x 900), WebGL refused, nor on /read on the live fixture at 1440 x 900 and 390 x 844; in Full at rest with the replay done, [data-model]'s data-marks is 0 in resting and down at 1440 x 900 and on the live fixture at 390 x 664 and 768 x 1024", async ({
  page,
  browser,
  crew,
}) => {
  test.setTimeout(240_000);
  const live = await siteOn(crew, "home-live");
  const resting = await siteOn(crew, "home-resting");
  const down = { base: "", where: "the default server (down)" };
  for (const site of [resting, down]) {
    await open2d(page, site.base, 1440, 900);
    expect
      .soft(
        await shownTicks(page),
        `shown [data-mark]s on / on ${site.where} at 1440 x 900`,
      )
      .toBe(0);
  }
  await open2d(page, live.base, 1440, 900);
  expect
    .soft(
      await shownTicks(page),
      `shown [data-mark]s on ${live.where} at 1440 x 900 (the control: the page has ticks)`,
    )
    .toBe(live.ticks);
  for (const [width, height] of NARROW) {
    await resize(page, width, height);
    expect
      .soft(
        await shownTicks(page),
        `shown [data-mark]s on ${live.where} at ${at(width, height)}`,
      )
      .toBe(0);
  }
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ] as const) {
    await open2d(page, live.base, width, height, "/read");
    expect
      .soft(
        await shownTicks(page),
        `shown [data-mark]s on /read on ${live.where} at ${at(width, height)}`,
      )
      .toBe(0);
  }

  const fulls: [string, string, number, number][] = [
    [resting.base, resting.where, 1440, 900],
    [down.base, down.where, 1440, 900],
    ...NARROW.map(
      ([w, h]) =>
        [live.base, live.where, w, h] as [string, string, number, number],
    ),
  ];
  for (const [base, where, width, height] of fulls) {
    const run = await openModel(browser, { width, height });
    try {
      await run.goto(`${base}/`);
      await restPlayed(run, REST).catch(() => undefined);
      expect
        .soft(
          { state: await run.state(), marks: await marksHook(run.page) },
          `[data-model] at rest and its data-marks in Full on ${where} at ${at(width, height)}`,
        )
        .toEqual({
          state: expect.stringMatching(/^(settled|still)$/),
          marks: "0",
        });
      expect
        .soft(
          run.errors,
          `console errors in Full on ${where} at ${at(width, height)}`,
        )
        .toEqual([]);
    } finally {
      await run.close();
    }
  }
});

test("D3 while you look (check 3): in Full at 1440 x 900 and 1024 x 768 on the live fixture (9 ticks) on Playwright's clock, each answer within one 30 s poll: 5 moments draws 5 (1 frame), a sixth draws 6 (1 frame) whose new canvas pixels are the next slot's (where the ninefold tally's slots 5 to 8 stood, its most forward part) and the earlier five unmoved, the 2D's five [data-mark]s keeping their boxes; 12 moments draws 10 (1 frame), one more newer draws nothing (0 frames, 10); resting takes every tick away (data-marks 0, 1 frame); CLS stays 0 and no box above the band or contact link moves", async ({
  browser,
  crew,
}) => {
  test.setTimeout(240_000);
  const live = await siteOn(crew, "home-live");
  for (const [width, height] of [WIDE[0], WIDE[2]] as [number, number][]) {
    const where = `${live.where} at ${at(width, height)} in Full`;
    const pen = await openFull(browser, live.base, width, height);
    try {
      const { page: full } = pen;
      const clip = await bandClip(full);
      const still = await stillRead(full);
      const nine = await canvasShot(full, clip);
      const slots2d = () =>
        full.evaluate(() =>
          [...document.querySelectorAll(".plan-wide svg [data-mark]")].map(
            (el) => {
              const b = (el as SVGGraphicsElement).getBBox();
              return [b.x, b.y, b.width, b.height]
                .map((v) => v.toFixed(2))
                .join(" ");
            },
          ),
        );
      const steps: {
        what: string;
        asks: number;
        frames: number;
        marks: string | null;
      }[] = [];
      const step = async (what: string, reply: Reply) =>
        steps.push({ what, ...(await pollTo(pen, reply)) });
      await step("5 moments", liveWith(momentsOf(5)));
      const five = await canvasShot(full, clip);
      const fiveSlots = await slots2d();
      const sixth = moment(10, "A sixth moment.");
      await step("a sixth", liveWith(momentsOf(5, [sixth])));
      const six = await canvasShot(full, clip);
      const sixSlots = await slots2d();
      const after = await stillRead(full);
      await step("12 moments", liveWith(TWELVE));
      await step(
        "one more, past ten",
        liveWith([moment(55, "One more, past ten."), ...TWELVE]),
      );
      await step("resting", { json: told(feedOf("resting")) });
      expect
        .soft(
          steps,
          `requests, frames drawn and data-marks after each answer, ${where}`,
        )
        .toEqual([
          { what: "5 moments", asks: 1, frames: 1, marks: "5" },
          { what: "a sixth", asks: 1, frames: 1, marks: "6" },
          { what: "12 moments", asks: 1, frames: 1, marks: String(TICK.max) },
          {
            what: "one more, past ten",
            asks: 1,
            frames: 0,
            marks: String(TICK.max),
          },
          { what: "resting", asks: 1, frames: 1, marks: "0" },
        ]);
      // Slots 5 to 8: what 9 ticks drew and 5 don't; the sixth tick's pixels: what 6 draw and 5 don't.
      const back = changed(nine, five);
      const added = changed(five, six);
      const keyOf = (p: Pt) => `${p.x},${p.y}`;
      const backAt = new Set(back.map(keyOf));
      const inSlots = added.filter((p) => backAt.has(keyOf(p))).length;
      note(
        test.info(),
        "D3 sixth",
        `${where}: slots 5 to 8 ${back.length} px, x ${mean(back.map((p) => p.x)).toFixed(1)} on average; the sixth ${added.length} px, ${inSlots} of them among slots 5 to 8's, x ${mean(added.map((p) => p.x)).toFixed(1)} on average`,
      );
      expect
        .soft(added.length, `canvas pixels the sixth tick changed, ${where}`)
        .toBeGreaterThan(0);
      expect
        .soft(
          {
            inSlots: inSlots / Math.max(1, added.length) >= 0.9,
            forward: mean(added.map((p) => p.x)) > mean(back.map((p) => p.x)),
          },
          `the sixth tick's pixels: 90% or more where slots 5 to 8 stood, and forward of their middle (slot 5, the next), ${where}`,
        )
        .toEqual({ inSlots: true, forward: true });
      expect
        .soft(
          {
            five: fiveSlots.length,
            six: sixSlots.length,
            kept: fiveSlots.every((s) => sixSlots.includes(s)),
          },
          `the 2D's [data-mark]s after 5 and 6 moments, the five kept, ${where}`,
        )
        .toEqual({ five: 5, six: 6, kept: true });
      const moved = Object.keys(still.boxes).filter(
        (k) =>
          JSON.stringify(still.boxes[k]?.map((v) => Math.round(v * 2) / 2)) !==
          JSON.stringify(after.boxes[k]?.map((v) => Math.round(v * 2) / 2)),
      );
      expect
        .soft(
          { cls: after.cls, moved },
          `CLS and the boxes above the band that moved by the sixth, ${where}`,
        )
        .toEqual({ cls: 0, moved: [] });
      expect.soft(pen.run.errors, `console errors, ${where}`).toEqual([]);
    } finally {
      await pen.close();
    }
  }
});

// --- Check 4: every seat --------------------------------------------------------------------

const liveRoles = (
  feedOf("live").current as {
    roles: { role: string; state: string; line: string | null }[];
  }
).roles;
/**
 * A seat's answer: L2's (the live run pencilled on the seat, the lead's line making the label's line
 * 1 a cap long, the wide cap on ORDER's even seats and the narrow one on its odd seats: the widest
 * words at each window) with twelve moments, so the whole tally of 10 hangs on the seat.
 */
const seatAnswer = (seat: string): Partial<Answer> => ({
  fixture: "live",
  patch: {
    current: {
      sprint: SEATED[seat],
      moments: TWELVE,
      roles: liveRoles.map((r, i) =>
        i === 0 && r.role === "lead"
          ? {
              ...r,
              line: lineAtCap(
                "Atlas",
                ORDER.indexOf(seat) % 2 === 0 ? CAP_WIDE : CAP_NARROW,
              ),
            }
          : r,
      ),
    },
  },
});

/** One seat's reads at the three windows, WebGL refused: what meets what, and the nearest gaps. */
async function seatClear(browser: Browser, base: string, seat: string) {
  const context = await browser.newContext({
    timezoneId: "America/Los_Angeles",
  });
  await context.addInitScript(installRgba);
  await context.addInitScript(refuseWebGl);
  const page = await context.newPage();
  const wrong: string[] = [];
  const gaps: string[] = [];
  try {
    const [w0, h0] = WIDE[0] ?? [1440, 900];
    await open2d(page, base, w0, h0);
    const ink = (await resolveColors(page))["--foreground"]?.rgba ?? [
      0, 0, 0, 1,
    ];
    const n = String(SEATED[seat] ?? "");
    for (const [width, height] of WIDE) {
      await resize(page, width, height);
      const where = `seat ${seat} (sprint ${n}) at ${at(width, height)}`;
      const read = await readDetail(page);
      const dot = await dotRead(page);
      const chip = await chipOf(page, n);
      const chips = await numberChips(page);
      const label = (await penRead(page)).box;
      const leader = ((await leaderInk(page, ink))?.points ?? []).filter(
        (p) => p.cover >= 0.5,
      );
      // Decision 10: / draws the tally only where the seat's f is 0.5 or more (5.0's is 0.34).
      const want = seatGeometry(seat).f >= MIN_F ? TICK.max : 0;
      if (read.marks.length !== want)
        wrong.push(
          `${where}: ${read.marks.length} ticks shown, not ${want} (f ${seatGeometry(seat).f.toFixed(2)}: the tally from f ${MIN_F})`,
        );
      if (!dot || !chip || !label)
        wrong.push(
          `${where}: no ${[!dot && "dot", !chip && "chip", !label && "label"].filter(Boolean).join(", ")} read`,
        );
      const ticks = read.marks.map((m) => m.box);
      for (const [k, b] of [...ticks]
        .sort((a, c) => c.right - a.right)
        .entries()) {
        if (dot && boxToPoint(b, dot.cx, dot.cy) < DOT_CLEAR)
          wrong.push(
            `${where}: slot ${k} ${boxToPoint(b, dot.cx, dot.cy).toFixed(1)} px from the dot's centre`,
          );
        for (const other of chips)
          if (overlaps(b, other.box, 0.5))
            wrong.push(`${where}: slot ${k} under ${other.text}'s chip`);
        if (label && overlaps(b, label, 0.5))
          wrong.push(`${where}: slot ${k} under the pen's words`);
        const under = leader.filter((p) => inBox(p, b)).length;
        if (under > 0)
          wrong.push(`${where}: slot ${k} under ${under} px of the leader`);
      }
      // Decision 13: no two numbers' chips touch (a neighbour led out included).
      for (const [i, a] of chips.entries())
        for (const c of chips.slice(i + 1))
          if (overlaps(a.box, c.box))
            wrong.push(`${where}: ${a.text}'s chip touches ${c.text}'s`);
      const nearest = (d: (b: Box) => number) =>
        ticks.length ? Math.min(...ticks.map(d)).toFixed(1) : "-";
      gaps.push(
        `${where}: dot ${dot ? nearest((b) => boxToPoint(b, dot.cx, dot.cy)) : "-"}, chip ${chip ? nearest((b) => boxGap(b, chip)) : "-"}, words ${label ? nearest((b) => boxGap(b, label)) : "-"}`,
      );
    }
  } finally {
    await context.close();
  }
  return { wrong, gaps };
}

test(`D4 nothing collides (check 4): at every one of the 22 pencil seats (L2's sweep: the live run on the seat, the label at its cap) with 12 moments, WebGL refused, at 1440 x 900, 1366 x 625 and 1024 x 768, the shown drawing carries the whole tally of 10 where the seat's f is ${MIN_F} or more and none where it is less (decision 10: 5.0, whose data-marks is 0 in Full too), and no tick's stroke box comes within ${DOT_CLEAR} px of the copper dot's centre or meets any shown number's painted chip (its span's box, Atlas's ruling; the pencil's and its neighbours', decision 10), the pen's words or their leader's ink, and no two numbers' chips touch (decision 13); in Full at 1440 x 900 at ${FULL_SEATS.join(" and ")} D1's check 4 in Full holds (3.0's is D1's)`, async ({
  browser,
  crew,
}) => {
  test.setTimeout(600_000);
  const wrong: string[] = [];
  const gaps: string[] = [];
  const fulls: string[] = [];
  const queue = [...ORDER];
  const worker = async () => {
    for (let seat = queue.shift(); seat !== undefined; seat = queue.shift()) {
      const name = `tally-seat-${seat.replace(".", "-")}`;
      const site = await crew.site(name, seatAnswer(seat), true);
      try {
        const home = await untilHome(site.baseURL, "live", STATE_WAIT);
        if (home.seen !== "live") {
          wrong.push(
            `seat ${seat}: / shows ${home.seen}, not live, within ${STATE_WAIT} ms`,
          );
          continue;
        }
        const read = await seatClear(browser, site.baseURL, seat);
        wrong.push(...read.wrong);
        gaps.push(...read.gaps);
        const n = SEATED[seat] ?? Number.NaN;
        if (FULL_SEATS.includes(seat)) {
          const where = `seat ${seat} (sprint ${n}) at 1440 x 900 in Full`;
          const full = await readFull(browser, site.baseURL, 1440, 900, n);
          if (full.ten.marks !== String(TICK.max))
            wrong.push(
              `${where}: data-marks ${full.ten.marks} with 12 moments, not ${TICK.max}`,
            );
          wrong.push(...fullClear(full, where));
          fulls.push(
            `${where}: the pencil's chip ${JSON.stringify(full.chips.ten)}, the nearest other number's ${full.chips.ten ? Math.min(...full.numbers.map((o) => boxGap(full.chips.ten as Box, o.box))).toFixed(1) : "-"} px off`,
          );
        }
        if (seat === NO_TALLY) {
          const run = await openModel(browser, { width: 1440, height: 900 });
          try {
            await run.goto(`${site.baseURL}/`);
            await restPlayed(run, REST).catch(() => undefined);
            const marks = await marksHook(run.page);
            if (marks !== "0")
              wrong.push(
                `seat ${seat} at 1440 x 900 in Full: data-marks ${marks}, not 0 (f ${seatGeometry(seat).f.toFixed(2)})`,
              );
          } finally {
            await run.close();
          }
        }
      } finally {
        await site.stop();
      }
    }
  };
  await Promise.all(Array.from({ length: POOL }, worker));
  note(test.info(), "D4 nearest", gaps.sort().join("; "));
  note(test.info(), "D4 Full", fulls.sort().join("; "));
  expect
    .soft(gaps.length, "windows read (22 seats at 3 windows)")
    .toBe(ORDER.length * WIDE.length);
  expect(
    wrong.sort(),
    "ticks meeting the dot, a number's chip, the words or the leader, a tally where f says none, by seat and window",
  ).toEqual([]);
});
