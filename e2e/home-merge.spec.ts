import { type Browser, expect, type Page } from "@playwright/test";
import {
  type Answer,
  type Crew,
  crewOf,
  STATE_WAIT,
  crewTest as test,
  untilHome,
} from "./crew-feed";
import { FIXTURE_STUDIO, feedOf, toAnswer } from "./crew-live";
import { canvasOnly, pressMode } from "./crew-model";
import { titleText } from "./face";
import { LED_OUT_2D, pencilSeat } from "./live-layer";
import { type Box, note, pause, REST, restPlayed, whole } from "./model";
import { playedThisVisit } from "./moment";
import {
  openPen,
  type PenLive,
  type PenOptions,
  type Reply,
  type Still,
  servedAsOf,
  stillRead,
} from "./pen-live";
import { decodePng, type Image } from "./pixels";
import { MERGED, ORDER } from "./retros";
import {
  mergedInNewestWeek,
  mergedTemplate,
  mondayOf,
  recordsWithMerged,
  recordsWithUndated,
} from "./ship";
import { titleMarkup } from "./title";
import { openModel } from "./webgl";
import { at } from "./window";

// Sprint 114, Gd: a merge while you look (.crew/sprint/114/contract.md, checks 1 to 5, written
// before the build). A visitor on / from 1024 when the crew's run merges sees the pencil plank ink
// into its seat and the record say one more, without a reload, and what they see then is what the
// deploy that follows serves, so a reload after it changes nothing they were told.
//
// The oracle is that next deploy, never hand-written words: a site of the default server reading
// the checkout's records plus sprint N's retro (e2e/ship.ts recordsWithMerged: a copy of the newest
// retro merged on the checks alone, with no merge.json, as a deploy reads before the next sprint's
// pull request brings it), its feed resting with last.sprint N and the merge's time. N is 999, Gb's
// pen-live-next site (the live fixture drawing 999, a sprint on no record, so its pencil takes the
// next seat). The merge's time is in the newest dated merge's week (mergedInNewestWeek), so the key's
// newest row takes it; a merge in the next week stays pencil until the reload (Pixel's rule, accepted
// by Atlas: a named exception, read in I3).
//
// The harness is Gb's (e2e/pen-live.ts): B3's in Full, the clock paused at rest and stepped to each
// poll, /api/crew answered by page.route. Both tabs open as a visitor's does once Fb's replay has
// played (`played`), so both rest unmarked and the canvases compare pixel for pixel (two oracle
// loads: 0 px apart at 1440). Check 5's chunk is B4.23's per-sprint pin (live-layer.spec.ts) and
// G7's (ship-moment.spec.ts); B2.10, E23 and B4.20 hold in their own specs as written.
//
// The checks fold into four tests so the suite's count stays a multiple of 4: I1 is check 1 with
// check 5's draws and frames, I2 check 2, I3 check 3 and I4 check 4. I1, I2 and I4 read one shared
// scenario (`inked`): per window, the oracle's visit and the live page's.

test.describe.configure({ mode: "default" });
test.skip(
  Boolean(process.env.PLAYWRIGHT_BASE_URL),
  "PLAYWRIGHT_BASE_URL is set: these checks need this checkout's build, served from copies pointed at the fixture server",
);
test.use({ timezoneId: "America/Los_Angeles" });

/** The pinned windows from 1024 (check 1). */
const WIDE: readonly [number, number][] = [
  [1440, 900],
  [1366, 625],
  [1024, 768],
];
/** The sprint the pencil draws: on no record, so it takes the next seat (Gb's NEXT). */
const N = 999;
/**
 * Sprint 129 (decision 11): where N's pencil number is led out (LED_OUT_2D, 5.0's stern wedge), the
 * server letters the pencil below the hull and the merged plank in its middle, which the chunk
 * can't letter, so a merge there stays pencil until the deploy. I1, I2 and I4 read the ink at full
 * strength on a seat that inks live: where the records put N's pencil on a led-out seat (129's own
 * retro put it on 5.0), undated retros on record before N walk it on (e2e/ship.ts
 * recordsWithUndated). I1 reads the exception on its own site, the pencil walked onto 5.0.
 */
const undatedBefore = (count: number) =>
  Array.from({ length: count }, (_, k) => N - count + k);
/** Undated retros before N so its pencil inks live: none, or one where the next seat is led out. */
const INK_SHIFT = undatedBefore(LED_OUT_2D.includes(pencilSeat(N)) ? 1 : 0);
/** Undated retros before N so its pencil sits on the first led-out seat. */
const LED_OUT_SHIFT = undatedBefore(
  [...Array(ORDER.length).keys()].find(
    (k) => ORDER[(MERGED.length + k) % ORDER.length] === LED_OUT_2D[0],
  ) ?? 0,
);
/** When it merges: an hour after the newest dated merge, in its week. */
const MERGED_AT = mergedInNewestWeek();
/** The sprint on record before it: the feed's last while 999 is drawn, and "another sprint". */
const NEWEST = MERGED.at(-1)?.sprint ?? 0;
/** A canvas or drawing pixel differs past this, any channel (B3.7's and B4.21's 8 levels). */
const LEVELS = 8;
/**
 * Pixels of the canvas that may differ from the next deploy's after the ink, for antialiasing a
 * build may draw differently at a seam: two loads of the oracle differ by 0, the pencil by 5,308
 * at 1440 on 9487d3a, the copper dot alone by about 50.
 */
const CANVAS_SLACK = 16;
/** The ink's frames are stepped in this, and it has settled after QUIET of clock with no frame. */
const STEP = 100;
const QUIET = 500;
/** The longest the ink may take to settle, clock ms, after the answer lands. */
const SETTLE_BY = 8000;
/** Boxes that must not move, px (Gb's). */
const STILL = 0.5;
/** Ten fake minutes of ticks. */
const TEN_MINUTES = 20;
const TICK = 30_000;

// --- The answers -----------------------------------------------------------------------------

const told = (feed: unknown): Reply => ({
  json: toAnswer(feed, FIXTURE_STUDIO),
});
/** The run drawing 999, as pen-live-next serves it; `moments` [] takes the ticks away. */
const LIVE = (moments?: unknown[]) =>
  told(
    feedOf("live", {
      current: moments === undefined ? { sprint: N } : { sprint: N, moments },
    }),
  );
const OPEN = told(
  feedOf("live", {
    current: {
      sprint: N,
      live: false,
      now: null,
      health: {
        state: "waiting",
        label: "Waiting on the owner",
        line: "The pull request waits for the owner.",
        quote: false,
      },
    },
  }),
);
/** The run at rest, last naming `sprint`, merged at `mergedAt`. */
const RESTING = (sprint: number, mergedAt: string) =>
  told(feedOf("resting", { last: { sprint, mergedAt } }));
/**
 * The run as it closes, told the same way its record is written (fix round 1: the revision block's
 * row for N comes from N's retro, so the run and the record must agree): the live run's goal, and
 * done the roles the record's template signs with (its agents, Lens where it has Lens runs, and the
 * lead). The record for N takes the same goal (`recordsWithMerged(N, { goal })`).
 */
const TEMPLATE = mergedTemplate();
const GOAL = (feedOf("live").current as { goal: string }).goal;
const CLOSED = {
  sprint: N,
  mergedAt: MERGED_AT,
  goal: GOAL,
  roles: [
    ...new Set([
      "lead",
      ...(Array.isArray(TEMPLATE.agents) ? TEMPLATE.agents : []).flatMap(
        (a: { role?: unknown }) => (typeof a.role === "string" ? [a.role] : []),
      ),
      ...((TEMPLATE.lens as { runs?: number } | undefined)?.runs
        ? ["code-reviewer"]
        : []),
    ]),
  ].map((role) => ({ role, state: "done", line: null })),
};
const MERGE = told(feedOf("resting", { last: CLOSED }));
/** 999 merged in the UTC week after the newest dated merge's: Tuesday noon. */
const NEXT_WEEK = new Date(
  mondayOf(Date.parse(MERGED_AT)) + 7 * 86_400_000 + 1.5 * 86_400_000,
).toISOString();
/**
 * Atlas's ruling in fix round 1 (.crew/sprint/114/decisions.md 17, Pixel's, "Atlas's fallback"): the
 * deploy's row for N carries its retro's goal and signatures, which no answer tells, so after the
 * ink the revision block has no row for N until the reload, a named exception. False reads N's row
 * as the deploy's merged row, in its place.
 */
const N_ROW_ON_RELOAD = true;
const DOWN: Reply = { json: { version: 1, state: "down", run: null } };
const FAILING: Reply = { status: 500 };

// --- The sites -------------------------------------------------------------------------------

const SITES: Record<string, Partial<Answer>> = {
  // Gb's kept site: the live fixture drawing 999 (on a seat that inks live since sprint 129).
  "pen-live-next": { fixture: "live", patch: { current: { sprint: N } } },
  // Decision 11's exception: the live fixture drawing 999 on a led-out seat.
  "pen-live-led-out": { fixture: "live", patch: { current: { sprint: N } } },
  "home-resting": { fixture: "resting" },
};

type Site = { base: string; where: string };

function reach(crew: Crew, name: string) {
  return crew.once(`merge ${name}`, async () => {
    const records =
      name === "merge-next"
        ? recordsWithMerged(N, { goal: GOAL }, INK_SHIFT).dir
        : name === "pen-live-next" && INK_SHIFT.length
          ? recordsWithUndated(INK_SHIFT).dir
          : name === "pen-live-led-out" && LED_OUT_SHIFT.length
            ? recordsWithUndated(LED_OUT_SHIFT).dir
            : undefined;
    const answer: Partial<Answer> =
      name === "merge-next"
        ? {
            fixture: "resting",
            patch: { last: CLOSED },
          }
        : (SITES[name] ?? {});
    const site = await crew.site(name, answer, true, records);
    const want = answer.fixture === "resting" ? "resting" : "live";
    const home = await untilHome(site.baseURL, want, STATE_WAIT);
    return { base: site.baseURL, want, home };
  });
}

async function siteOn(crew: Crew, name: string): Promise<Site> {
  const { base, want, home } = await reach(crew, name);
  expect(
    home.seen,
    `the state / shows on the ${name} site within ${STATE_WAIT} ms`,
  ).toBe(want);
  return {
    base,
    where:
      name === "merge-next"
        ? `the next deploy's site (records with ${N}, resting on it)`
        : `the ${name} site`,
  };
}

// --- The reads -------------------------------------------------------------------------------

/** The band's box in the viewport, whole px, cut at the window's foot. */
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

/** Where two images differ past LEVELS: how many pixels, their box; -1 when the sizes differ. */
function differ(a: Image, b: Image, inside?: Box) {
  if (a.width !== b.width || a.height !== b.height)
    return {
      n: -1,
      box: `sizes ${a.width} x ${a.height} and ${b.width} x ${b.height}`,
    };
  let n = 0;
  let box = [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, -1, -1];
  const [x0, y0, x1, y1] = inside
    ? [inside.x, inside.y, inside.x + inside.width, inside.y + inside.height]
    : [0, 0, a.width, a.height];
  for (let y = Math.max(0, y0); y < Math.min(a.height, y1); y++)
    for (let x = Math.max(0, x0); x < Math.min(a.width, x1); x++) {
      const i = (y * a.width + x) * 4;
      if (
        [0, 1, 2, 3].some(
          (c) => Math.abs((a.data[i + c] ?? 0) - (b.data[i + c] ?? 0)) > LEVELS,
        )
      ) {
        n++;
        box = [
          Math.min(box[0] ?? 0, x),
          Math.min(box[1] ?? 0, y),
          Math.max(box[2] ?? 0, x),
          Math.max(box[3] ?? 0, y),
        ];
      }
    }
  return {
    n,
    box: n > 0 ? `x ${box[0]} to ${box[2]}, y ${box[1]} to ${box[3]}` : "",
  };
}

/** The shown wide drawing's plank 999 sits on, and its box in `clip`'s pixels grown by 6 px. */
const plankOf = (page: Page, clip: Box) =>
  page.evaluate(
    ({ n, clip }) => {
      const path = [
        ...document.querySelectorAll(
          "main > [data-plan] .plan-view path[data-plank]",
        ),
      ].find(
        (p) =>
          p.getClientRects().length > 0 && p.getAttribute("data-sprint") === n,
      );
      const r = path?.getBoundingClientRect();
      return {
        seat: path?.getAttribute("data-plank") ?? null,
        pencil: path?.hasAttribute("data-pencil") ?? null,
        box: r
          ? {
              x: Math.floor(r.left - clip.x - 6),
              y: Math.floor(r.top - clip.y - 6),
              width: Math.ceil(r.width + 12),
              height: Math.ceil(r.height + 12),
            }
          : null,
      };
    },
    { n: String(N), clip },
  );

/**
 * A shot of `clip` with only `show` painted (and its descendants and pseudo-elements), over nothing:
 * the drawing's svgs, or 999's shown number (marked by the read first).
 */
async function alone(page: Page, clip: Box, what: "drawing" | "number") {
  const marked = await page.evaluate((n) => {
    for (const el of document.querySelectorAll("[data-probe-alone]"))
      el.removeAttribute("data-probe-alone");
    const spans = [
      ...document.querySelectorAll(
        "main > [data-plan] .plan-view > span.plan-plank",
      ),
    ].filter(
      (el) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({
          opacityProperty: true,
          visibilityProperty: true,
        }) &&
        (el.textContent ?? "").trim() === n,
    );
    for (const el of spans) el.setAttribute("data-probe-alone", "");
    return spans.length;
  }, String(N));
  const show =
    what === "drawing"
      ? "main > [data-plan] .plan-view svg, main > [data-plan] .plan-view svg *"
      : "[data-probe-alone], [data-probe-alone] *";
  const handle = await page.addStyleTag({
    content: `html, body { background: transparent !important; }
html, body, body * { visibility: hidden !important; }
${show} { visibility: visible !important; }`,
  });
  const { image } = await canvasOnlyShot(page, clip);
  await handle.evaluate((style) => (style as Element).remove());
  return { image, numbers: marked };
}

/** A plain shot of `clip` over nothing (the page's own styles as they stand). */
async function canvasOnlyShot(page: Page, clip: Box) {
  return {
    image: decodePng(await page.screenshot({ clip, omitBackground: true })),
  };
}

/** The record's words: the foot's count and state lines and the key's rows, as text. */
const recordRead = (page: Page) =>
  page.evaluate(() => {
    const text = (el: Element | null | undefined) =>
      el ? (el.textContent ?? "").replace(/\s+/g, " ").trim() : null;
    const lead = document.querySelector("[data-foot-lead]");
    return {
      count: text(document.querySelector("[data-foot-count]")),
      lead: text(lead),
      leadDrawing: lead?.querySelectorAll("[data-drawing]").length ?? 0,
      rows: [...document.querySelectorAll("[data-ship-key] li[data-week]")].map(
        (li) => text(li) ?? "",
      ),
      pencilRows: document.querySelectorAll("[data-ship-key] li[data-pencil]")
        .length,
      // The key's first-visit sentence, Fa's "Since 30 Nov it has replaced 21 of the 22." (Atlas,
      // .crew/sprint/114/decisions.md 8); the returning visitor's [data-seen] is a named exception.
      since: [
        ...document.querySelectorAll("[data-ship-key] [data-since][data-base]"),
      ].map((el) => text(el) ?? ""),
      revisions: (() => {
        // The revision block (Lens, fix round 1: .crew/sprint/114/decisions.md 17): its "All M
        // revisions in the Log" link, its pencil rows, its legend's items and its rows' cells, each
        // cell without "drawing now", which [data-drawing] says on its own.
        const block = document.querySelector(
          'section[aria-labelledby="revisions"]',
        );
        const rows = [...(block?.querySelectorAll("table tbody tr") ?? [])];
        return {
          all: [...(block?.querySelectorAll("a") ?? [])]
            .map((a) => text(a) ?? "")
            .filter((t) => /^All \d+ revisions\b/.test(t)),
          pencilRows: block?.querySelectorAll("tr[data-pencil]").length ?? 0,
          keys: [...(block?.querySelectorAll("li[data-key]") ?? [])].map(
            (li) => li.getAttribute("data-key") ?? "",
          ),
          rows: rows.map((tr) =>
            [...tr.querySelectorAll(":scope > th, :scope > td")].map((c) => {
              const copy = c.cloneNode(true) as Element;
              for (const d of copy.querySelectorAll("[data-drawing]"))
                d.remove();
              return text(copy) ?? "";
            }),
          ),
        };
      })(),
    };
  });
type RecordRead = Awaited<ReturnType<typeof recordRead>>;

/** "M sprints merged …: G on the checks alone, O on his own call." as numbers. */
const countsOf = (count: string | null) => {
  const m =
    /^(\d+) sprints merged .*?: (\d+) on the checks alone, (\d+) on/.exec(
      count ?? "",
    );
  return m ? m.slice(1, 4).map(Number) : null;
};

/** The page's frames so far (B3's recorder). */
const framesOf = async (live: PenLive) => (await live.run.frames()).length;

/**
 * Steps the clock STEP at a time after an answer has landed until QUIET passes with no frame
 * (at most SETTLE_BY): the clock it took, the frames drawn and the most draws in one.
 */
async function settle(live: PenLive, from: number) {
  let quietFor = 0;
  let ran = 0;
  let seen = await framesOf(live);
  while (quietFor < QUIET && ran < SETTLE_BY) {
    await live.page.clock.runFor(STEP);
    await pause(40);
    ran += STEP;
    const now = await framesOf(live);
    quietFor = now === seen ? quietFor + STEP : 0;
    seen = now;
  }
  const frames = (await live.run.frames()).slice(from);
  return {
    ms: ran - quietFor,
    settled: quietFor >= QUIET,
    frames: frames.length,
    draws: Math.max(0, ...frames.map((f) => f.draws)),
  };
}

/** Waits for every document-timeline animation to end (Off's 2D beats), finishing what remains. */
async function beatsOver(page: Page) {
  await pause(1500);
  await page.evaluate(() => {
    for (const a of document.getAnimations())
      if (a.timeline === document.timeline)
        try {
          a.finish();
        } catch {
          // An endless one has no end to finish at.
        }
  });
  await pause(200);
}

/** Presses Off on a page on the paused clock, and lets the drawing settle. */
async function toOff(live: PenLive) {
  await pressMode(live.page, "Off");
  await live.page.clock.runFor(1000);
  await beatsOver(live.page);
}

// --- The oracle: the next deploy --------------------------------------------------------------

type Oracle = {
  clip: Box;
  canvas: Image;
  numberFull: Image;
  drawing: Image;
  numberOff: Image;
  plank: Awaited<ReturnType<typeof plankOf>>;
  record: RecordRead;
  state: string | null;
  errors: string[];
  /** Sprint 132 (VA2): the title's markup as the next deploy serves it, at rest. */
  title: string | null;
};

/** The next deploy's / in Full at rest (a played tab), then in Off: what I1 to I4 compare to. */
function oracleAt(crew: Crew, width: number, height: number) {
  return crew.once(`merge oracle ${width}`, async (): Promise<Oracle> => {
    const site = await siteOn(crew, "merge-next");
    const run = await openModel(test_browser(), { width, height });
    try {
      await run.context.addInitScript(playedThisVisit);
      await run.goto(`${site.base}/`);
      const state = await restPlayed(run, REST).catch(() => null);
      await pause(500);
      const clip = await bandClip(run.page);
      const canvas = (await canvasOnly(run.page, clip)).image;
      const numberFull = (await alone(run.page, clip, "number")).image;
      const record = await recordRead(run.page);
      const title = await titleMarkup(run.page);
      await pressMode(run.page, "Off");
      await beatsOver(run.page);
      const drawing = (await alone(run.page, clip, "drawing")).image;
      const numberOff = (await alone(run.page, clip, "number")).image;
      const plank = await plankOf(run.page, clip);
      return {
        clip,
        canvas,
        numberFull,
        drawing,
        numberOff,
        plank,
        record,
        state,
        errors: [...run.errors],
        title,
      };
    } finally {
      await run.close();
    }
  });
}

/** The worker's browser, set by each test before it reads a scenario (once runs in the worker). */
let browserNow: Browser | null = null;
const test_browser = () => {
  if (!browserNow) throw new Error("no browser set for the scenario");
  return browserNow;
};

// --- The live page, merging ------------------------------------------------------------------

/** Opens / on `base` in Full on Gb's clock, a played tab, at rest, the served answer just past. */
async function openLive(
  base: string,
  width: number,
  height: number,
  options: Partial<PenOptions> = {},
) {
  const served = await servedAsOf(base);
  return openPen(test_browser(), `${base}/`, {
    width,
    height,
    // Just after the served answer, so no request goes at load: the first is the test's tick.
    start: (served ?? Date.now()) + 1000,
    first: LIVE(),
    wait: "rest",
    played: true,
    ...options,
  });
}

type Inked = {
  where: string;
  clip: Box;
  served: { record: RecordRead; canvasToOracle: ReturnType<typeof differ> };
  asks: number;
  ink: Awaited<ReturnType<typeof settle>>;
  after2s: number;
  canvas: ReturnType<typeof differ>;
  numberFull: ReturnType<typeof differ> & { numbers: number };
  record: RecordRead;
  still: { before: Still; after: Still };
  /** 1440 only: ten fake minutes and a hidden-then-shown tab after the ink. */
  later: {
    asks: number;
    frames: number;
    canvas: ReturnType<typeof differ>;
    shownAsks: number;
  } | null;
  off: {
    plank: Awaited<ReturnType<typeof plankOf>>;
    drawing: ReturnType<typeof differ>;
    number: ReturnType<typeof differ> & { numbers: number };
  };
  /** 1440 only: Full pressed again after Off, at rest. */
  again: { state: string | null; canvas: ReturnType<typeof differ> } | null;
  errors: string[];
  /** Sprint 132 (VA2): the title's markup once the ink has settled. */
  title: string | null;
};

/** The live page at a window: the pencil, the merge's answer, the ink, then Off. Asserts nothing. */
function inkedAt(crew: Crew, width: number, height: number) {
  return crew.once(`merge inked ${width}`, async (): Promise<Inked> => {
    const oracle = await oracleAt(crew, width, height);
    const site = await siteOn(crew, "pen-live-next");
    const live = await openLive(site.base, width, height);
    try {
      const { page } = live;
      const clip = await bandClip(page);
      const servedCanvas = (await canvasOnly(page, clip)).image;
      const servedRecord = await recordRead(page);
      const before = await stillRead(page);
      live.answer(MERGE);
      const from = await framesOf(live);
      const asks = await live.tickToAsk();
      const ink = await settle(live, from);
      const rested = await framesOf(live);
      await page.clock.runFor(2000);
      await pause(300);
      const after2s = (await framesOf(live)) - rested;
      const canvasNow = (await canvasOnly(page, clip)).image;
      const number = await alone(page, clip, "number");
      const record = await recordRead(page);
      const title = await titleMarkup(page);
      const after = await stillRead(page);
      let later: Inked["later"] = null;
      if (width === WIDE[0]?.[0]) {
        const f = await framesOf(live);
        const quietAsks = await live.quiet(TEN_MINUTES);
        const frames = (await framesOf(live)) - f;
        const canvasLater = (await canvasOnly(page, clip)).image;
        await live.visibility("hidden");
        await page.clock.runFor(TICK * 2);
        await live.visibility("visible");
        const shownAsks = await live.settle(2000);
        later = {
          asks: quietAsks,
          frames,
          canvas: differ(canvasLater, canvasNow),
          shownAsks,
        };
      }
      await toOff(live);
      const plank = await plankOf(page, clip);
      const drawing = (await alone(page, clip, "drawing")).image;
      const numberOff = await alone(page, clip, "number");
      const region = plank.box ?? oracle.plank.box ?? undefined;
      let again: Inked["again"] = null;
      if (width === WIDE[0]?.[0]) {
        await pressMode(page, "Full");
        const state = await live.run.until(REST, 50, 60_000).catch(() => null);
        await page.clock.runFor(4000);
        await pause(300);
        again = {
          state,
          canvas: differ((await canvasOnly(page, clip)).image, oracle.canvas),
        };
      }
      return {
        where: `${site.where} at ${at(width, height)}`,
        clip,
        served: {
          record: servedRecord,
          canvasToOracle: differ(servedCanvas, oracle.canvas),
        },
        asks,
        ink,
        after2s,
        canvas: differ(canvasNow, oracle.canvas),
        numberFull: {
          ...differ(number.image, oracle.numberFull),
          numbers: number.numbers,
        },
        record,
        still: { before, after },
        later,
        off: {
          plank,
          drawing: differ(drawing, oracle.drawing, region),
          number: {
            ...differ(numberOff.image, oracle.numberOff),
            numbers: numberOff.numbers,
          },
        },
        again,
        errors: [...live.run.errors],
        title,
      };
    } finally {
      await live.close();
    }
  });
}

/** 999's shown number's lettering form: the class list of its visible span in the wide drawing. */
const numberForm = (page: Page) =>
  page.evaluate(
    (n) =>
      [
        ...document.querySelectorAll(
          "main > [data-plan] .plan-view > span.plan-plank",
        ),
      ]
        .find(
          (el) =>
            el.getClientRects().length > 0 &&
            (el.textContent ?? "").trim() === n,
        )
        ?.getAttribute("class") ?? null,
    String(N),
  );

/**
 * Decision 11's exception at 1440 x 900: the live fixture drawing 999 with its pencil on a led-out
 * seat, the merge's answer, the clock run past the ink's limit: the plank, its number's form and
 * the canvas before and after. Asserts nothing.
 */
function ledOutAt(crew: Crew) {
  return crew.once("merge led out", async () => {
    const [width, height] = WIDE[0] ?? [1440, 900];
    const site = await siteOn(crew, "pen-live-led-out");
    const live = await openLive(site.base, width, height);
    try {
      const { page } = live;
      const clip = await bandClip(page);
      const before = {
        plank: await plankOf(page, clip),
        form: await numberForm(page),
        canvas: (await canvasOnly(page, clip)).image,
      };
      live.answer(MERGE);
      const from = await framesOf(live);
      const asks = await live.tickToAsk();
      await page.clock.runFor(SETTLE_BY);
      await pause(300);
      const after = {
        plank: await plankOf(page, clip),
        form: await numberForm(page),
        canvas: (await canvasOnly(page, clip)).image,
      };
      return {
        where: `${site.where} at ${at(width, height)}`,
        asks,
        frames: (await framesOf(live)) - from,
        before: { plank: before.plank, form: before.form },
        after: { plank: after.plank, form: after.form },
        canvas: differ(after.canvas, before.canvas),
        errors: [...live.run.errors],
      };
    } finally {
      await live.close();
    }
  });
}

/** Every window's oracle and live page, one after another (SwiftShader shares the machine). */
function inked(crew: Crew) {
  return crew.once("merge inked", async () => {
    const out: { oracle: Oracle; live: Inked }[] = [];
    for (const [width, height] of WIDE)
      out.push({
        oracle: await oracleAt(crew, width, height),
        live: await inkedAt(crew, width, height),
      });
    return out;
  });
}

test.beforeAll(async () => {
  const crew = await crewOf();
  for (const name of ["merge-next", ...Object.keys(SITES)])
    void reach(crew, name);
});
test.beforeEach(({ browser }) => {
  browserNow = browser;
});

// ---------------------------------------------------------------------------------------------

test(`I1 it inks in its seat (checks 1 and 5): on the live site drawing ${N} (its pencil on the next seat, walked one on by an undated retro where that seat is led out, decision 11) in Full on Playwright's clock, a played tab at rest, at 1440 x 900, 1366 x 625 and 1024 x 768, one poll answered resting with run.sprint ${N} merged in the newest row's week inks the plank: within ${SETTLE_BY} ms of the answer the drawing settles (${QUIET} ms with no frame), drawing at most 8 draws a frame, then 0 frames in 2 s; the canvas then equals the next deploy's (the default server on the records with ${N} merged, resting on it, at rest in a played tab) to ${LEVELS} levels but for at most ${CANVAS_SLACK} px, where the pencil differed from it; ${N}'s shown number paints as the deploy's does; pressed Off, the 2D's svgs within ${N}'s plank (grown 6 px), seated, not pencil, and its number alone paint as the deploy's in Off; the title (VA2, sprint 132) takes the rest form with the inked ${N}, the markup the next deploy serves; and (decision 11) at 1440 x 900 on a site whose records put ${N}'s pencil on a led-out seat (${LED_OUT_2D.join(", ")}), the merge's answer leaves it pencil until the deploy: the same seat, the pencil hook, its number's lettering as served and the canvas unchanged`, async ({
  crew,
}) => {
  test.setTimeout(900_000);
  for (const { oracle, live } of await inked(crew)) {
    const where = live.where;
    note(
      test.info(),
      "I1",
      `${where}: the served pencil ${live.served.canvasToOracle.n} px off the deploy's canvas (${live.served.canvasToOracle.box}); after the answer ${live.asks} request(s), the ink ${live.ink.frames} frames over ${live.ink.ms} ms (settled ${live.ink.settled}), ${live.ink.draws} draws at most; then ${live.canvas.n} px off (${live.canvas.box}); the number in Full ${live.numberFull.n} px off, in Off ${live.off.number.n}; the 2D's plank ${live.off.drawing.n} px off; seat ${live.off.plank.seat} (the deploy's ${oracle.plank.seat}), data-pencil ${live.off.plank.pencil}`,
    );
    expect
      .soft(
        {
          oracle: oracle.state,
          seat: oracle.plank.seat,
          inked: oracle.plank.pencil,
          differs: live.served.canvasToOracle.n > CANVAS_SLACK,
        },
        `the oracle at rest with ${N} seated, and the served pencil apart from it (the control), ${where}`,
      )
      .toEqual({
        oracle: expect.stringMatching(/^(settled|still)$/),
        seat: expect.any(String),
        inked: false,
        differs: true,
      });
    expect
      .soft(
        {
          asks: live.asks,
          settled: live.ink.settled,
          fewDraws: live.ink.draws <= 8,
          after2s: live.after2s,
        },
        `one request, the ink settled within ${SETTLE_BY} ms at most 8 draws a frame (${live.ink.draws}), and 0 frames in the 2 s after, ${where}`,
      )
      .toEqual({ asks: 1, settled: true, fewDraws: true, after2s: 0 });
    expect
      .soft(
        live.canvas.n >= 0 && live.canvas.n <= CANVAS_SLACK,
        `the canvas after the ink against the next deploy's: ${live.canvas.n} px past ${LEVELS} levels (${live.canvas.box}), at most ${CANVAS_SLACK}, ${where}`,
      )
      .toBe(true);
    expect
      .soft(
        { numbers: live.numberFull.numbers, off: live.numberFull.n },
        `${N}'s shown number in Full against the deploy's, painted alone (px off), ${where}`,
      )
      .toEqual({ numbers: 1, off: 0 });
    expect
      .soft(
        {
          seat: live.off.plank.seat,
          pencil: live.off.plank.pencil,
          plank: live.off.drawing.n,
          numbers: live.off.number.numbers,
          number: live.off.number.n,
        },
        `in Off after the ink: ${N}'s plank's seat and pencil hook, the 2D's svgs within it (px off the deploy's: ${live.off.drawing.box}) and its number alone (px off: ${live.off.number.box}), ${where}`,
      )
      .toEqual({
        seat: oracle.plank.seat,
        pencil: false,
        plank: 0,
        numbers: 1,
        number: 0,
      });
    // Sprint 132 (VA2, .crew/sprint/132/contract.md): on Gd's ink the title takes the rest form with
    // the inked N, the markup the next deploy serves.
    expect
      .soft(
        oracle.title?.replace(/<[^>]+>/g, "") ?? null,
        `the next deploy's title's words, ${where} (VA2)`,
      )
      .toBe(titleText("rest", N));
    expect
      .soft(
        live.title,
        `the title after the ink against the next deploy's, ${where} (VA2)`,
      )
      .toBe(oracle.title);
    expect
      .soft([...oracle.errors, ...live.errors], `console errors, ${where}`)
      .toEqual([]);
  }
  // Decision 11 (sprint 129): on a led-out pencil seat the merge stays pencil until the deploy,
  // which letters the merged plank in its middle where the live page can't; the reload then reads
  // the deploy's lettering. Read at 1440 x 900 on its own site, 999's pencil walked onto the seat.
  const led = await ledOutAt(crew);
  note(
    test.info(),
    "I1 led out",
    `${led.where}: before ${JSON.stringify(led.before)}; after the merge's answer (${led.asks} request(s), ${led.frames} frames, the clock run ${SETTLE_BY} ms) ${JSON.stringify(led.after)}; the canvas ${led.canvas.n} px off the served pencil (${led.canvas.box})`,
  );
  expect(
    LED_OUT_2D.includes(led.before.plank.seat ?? ""),
    `999's pencil sits on a led-out seat (${LED_OUT_2D.join(", ")}) on its site: ${led.before.plank.seat}, ${led.where}`,
  ).toBe(true);
  expect
    .soft(
      {
        seat: led.after.plank.seat,
        pencil: led.after.plank.pencil,
        form: led.after.form,
        canvas: led.canvas.n,
      },
      `after the merge's answer on a led-out pencil seat: 999's plank, its pencil hook, its number's lettering and the canvas's px off the served pencil, ${led.where}`,
    )
    .toEqual({
      seat: led.before.plank.seat,
      pencil: true,
      form: led.before.form,
      canvas: 0,
    });
  expect.soft(led.errors, `console errors, ${led.where}`).toEqual([]);
});

test(`I2 the record says one more (check 2): after the merge's answer at 1440 x 900, 1366 x 625 and 1024 x 768 the foot's count line ([data-foot-count]) and every key row (li[data-week]) read as the next deploy's, which says M + 1 merged with ${N} on the checks alone and its newest row A + 1 of M + 1, the other rows as served; no pencil row; the key's first-visit since-sentence ([data-since][data-base]) reads the deploy's (a returning visitor's [data-seen] is a named exception); the revision block's "All … revisions" link, legend items and rows other than ${N}'s read as the deploy's with no tr[data-pencil], and no row for ${N} until the reload (Atlas's named exception, a clause of its own); the foot's state line ([data-foot-lead]) reads the deploy's, with no live words ("In progress", "so far", [data-drawing]); and on the resting site, after a live answer, it no longer reads "Crew resting."`, async ({
  crew,
}) => {
  test.setTimeout(900_000);
  for (const { oracle, live } of await inked(crew)) {
    const where = live.where;
    const served = live.served.record;
    const [m, g, o] = countsOf(served.count) ?? [];
    expect
      .soft(
        {
          counts: countsOf(oracle.record.count),
          older: oracle.record.rows.slice(1),
          newestMoved: oracle.record.rows[0] !== served.rows[0],
          sinceSentences: oracle.record.since.length,
          allLinks: oracle.record.revisions.all.length,
          nRow: oracle.record.revisions.rows.some((r) => r[0] === String(N)),
        },
        `the oracle: one more merged on the checks alone, the newest row moved and the rest as served, one first-visit since-sentence in the key (${JSON.stringify(served.rows)} against ${JSON.stringify(oracle.record.rows)}), ${where}`,
      )
      .toEqual({
        counts: [(m ?? 0) + 1, (g ?? 0) + 1, o],
        older: served.rows.slice(1),
        newestMoved: true,
        sinceSentences: 1,
        allLinks: 1,
        nRow: true,
      });
    expect
      .soft(
        {
          count: live.record.count,
          rows: live.record.rows,
          pencilRows: live.record.pencilRows,
          since: live.record.since,
        },
        `the count line, the key's rows and its first-visit since-sentence after the merge's answer, ${where}`,
      )
      .toEqual({
        count: oracle.record.count,
        rows: oracle.record.rows,
        pencilRows: 0,
        since: oracle.record.since,
      });
    expect
      .soft(
        {
          lead: live.record.lead,
          live: /In progress|so far/.test(live.record.lead ?? ""),
          drawing: live.record.leadDrawing,
        },
        `the foot's state line after the merge's answer, ${where}`,
      )
      .toEqual({ lead: oracle.record.lead, live: false, drawing: 0 });
    // The revision block (Lens, fix round 1): the Log link's count, no pencil row, the legend's
    // items (no pencil or copper) and every row but N's as the deploy's.
    const rev = live.record.revisions;
    const deploy = oracle.record.revisions;
    const others = (rows: string[][]) => rows.filter((r) => r[0] !== String(N));
    expect
      .soft(
        {
          all: rev.all,
          pencilRows: rev.pencilRows,
          keys: rev.keys,
          others: others(rev.rows),
        },
        `the revision block after the merge's answer: its "All … revisions" link, pencil rows, legend items and the rows other than ${N}'s, against the deploy's (${JSON.stringify(deploy.all)}, ${JSON.stringify(deploy.keys)}), ${where}`,
      )
      .toEqual({
        all: deploy.all,
        pencilRows: 0,
        keys: deploy.keys,
        others: others(deploy.rows),
      });
    // N's merged row, a clause of its own, as Atlas's ruling has it (N_ROW_ON_RELOAD): until the
    // reload no row for N at all, never the pencil's or an in-progress one; without the ruling, the
    // deploy's merged row in its place.
    const deployRow = {
      row: deploy.rows.find((r) => r[0] === String(N)) ?? "(no row for it)",
      at: deploy.rows.findIndex((r) => r[0] === String(N)),
    };
    expect
      .soft(
        {
          row: rev.rows.find((r) => r[0] === String(N)) ?? null,
          at: rev.rows.findIndex((r) => r[0] === String(N)),
        },
        N_ROW_ON_RELOAD
          ? `${N}'s row in the revision block after the merge's answer: none until the reload (the named exception; the deploy's ${JSON.stringify(deployRow)}), ${where}`
          : `${N}'s row in the revision block after the merge's answer, as the deploy's merged row and in its place, ${where}`,
      )
      .toEqual(N_ROW_ON_RELOAD ? { row: null, at: -1 } : deployRow);
  }

  // Sprint 112's decision 12: "Crew resting." under a live label.
  const resting = await siteOn(crew, "home-resting");
  const page = await openLive(resting.base, 1440, 900, {
    first: told(feedOf("live")),
  });
  try {
    const after = await recordRead(page.page);
    expect
      .soft(
        {
          asked: page.asked.length,
          crewResting: (after.lead ?? "").startsWith("Crew resting."),
        },
        `the foot's state line on ${resting.where} at 1440 x 900 after the live answer at load (now "${after.lead}")`,
      )
      .toEqual({ asked: 1, crewResting: false });
  } finally {
    await page.close();
  }
});

/** One "stays pencil" case: what the 2D, the canvas and the record read after its answers. */
async function staysPencil(
  base: string,
  width: number,
  height: number,
  steps: (live: PenLive) => Promise<void>,
  options: Partial<PenOptions> = {},
) {
  const live = await openLive(base, width, height, options);
  try {
    const { page } = live;
    const full = options.wait !== "load";
    // From 1024 a live answer with no moments takes Gc's ticks away first, so the read after
    // holds the pencil alone; Off and Calm never ask, and below 1024 no tick shows.
    if (full && width >= 1024 && !options.stored) {
      live.answer(LIVE([]));
      await live.tickToAsk();
      await page.clock.runFor(300);
      await pause(300);
    }
    const clip = await bandClip(page);
    const canvas = full ? (await canvasOnly(page, clip)).image : null;
    const record = await recordRead(page);
    const asked = live.asked.length;
    await steps(live);
    await page.clock.runFor(SETTLE_BY);
    await pause(300);
    const after = await recordRead(page);
    const plank = await plankOf(page, clip);
    return {
      asks: live.asked.length - asked,
      plank: { seat: plank.seat, pencil: plank.pencil },
      canvas: canvas
        ? differ((await canvasOnly(page, clip)).image, canvas).n
        : 0,
      count: after.count === record.count,
      rows: JSON.stringify(after.rows) === JSON.stringify(record.rows),
      // A failing answer's 500 is the browser's own console line, the case's, not the page's.
      errors: live.run.errors.filter(
        (e) => !/Failed to load resource: .* status of 500/.test(e),
      ),
    };
  } finally {
    await live.close();
  }
}

test(`I3 only a merge does it (check 3): on the live site drawing ${N}, the pencil stays pencil (the 2D's path[data-pencil] on ${N}, the canvas unchanged to ${LEVELS} levels after Gc's ticks are taken) and the count line and key rows stay as served, in Full at 1440 x 900 after resting on ${NEWEST} (another sprint), down, stale (answers failing past 10 minutes), open then resting on ${NEWEST} (closed with no merge), and ${N} merged in the next UTC week (Pixel's named exception: pencil until the reload); with the merge's answer routed, in Off and Calm (no request in 10 fake minutes), in Full at 390 x 664 (below 1024: today's); and /read asks nothing`, async ({
  crew,
}) => {
  test.setTimeout(900_000);
  const site = await siteOn(crew, "pen-live-next");
  const one = (reply: Reply) => async (live: PenLive) => {
    live.answer(reply);
    await live.tickToAsk();
  };
  const cases: [
    string,
    number,
    number,
    (l: PenLive) => Promise<void>,
    Partial<PenOptions>,
  ][] = [
    [`resting on ${NEWEST}`, 1440, 900, one(RESTING(NEWEST, MERGED_AT)), {}],
    ["down", 1440, 900, one(DOWN), {}],
    [
      "stale",
      1440,
      900,
      async (live) => {
        live.answer(FAILING);
        await live.ticks(TEN_MINUTES + 2, TICK);
      },
      {},
    ],
    [
      `open, then resting on ${NEWEST}`,
      1440,
      900,
      async (live) => {
        await one(OPEN)(live);
        await one(RESTING(NEWEST, MERGED_AT))(live);
      },
      {},
    ],
    [`${N} merged the next week`, 1440, 900, one(RESTING(N, NEXT_WEEK)), {}],
    [
      "Off",
      1440,
      900,
      async (live) => {
        live.answer(MERGE);
        await live.quiet(TEN_MINUTES);
      },
      { stored: "off", wait: "load" },
    ],
    [
      "Calm",
      1440,
      900,
      async (live) => {
        live.answer(MERGE);
        await live.quiet(TEN_MINUTES);
      },
      { stored: "calm" },
    ],
    ["the merge, below 1024", 390, 664, one(MERGE), {}],
  ];
  for (const [what, width, height, steps, options] of cases) {
    const where = `${what}, ${site.where} at ${at(width, height)}`;
    const read = await staysPencil(site.base, width, height, steps, options);
    const asks =
      options.stored !== undefined
        ? 0
        : what === "stale"
          ? expect.any(Number)
          : what.startsWith("open")
            ? 2
            : 1;
    expect
      .soft(
        read,
        `requests, ${N}'s plank, canvas px changed, and the count line and key rows as served: ${where}`,
      )
      .toEqual({
        asks,
        plank: { seat: expect.any(String), pencil: true },
        canvas: 0,
        count: true,
        rows: true,
        errors: [],
      });
  }

  const read = await openPen(test_browser(), `${site.base}/read`, {
    width: 390,
    height: 844,
    start: Date.now(),
    first: MERGE,
    wait: "load",
  });
  try {
    expect
      .soft(
        await read.quiet(TEN_MINUTES),
        `requests to /api/crew from /read on ${site.where} in 10 fake minutes, the merge's answer routed`,
      )
      .toBe(0);
  } finally {
    await read.close();
  }
});

test(`I4 no shift, once (check 4): through the ink at 1440 x 900, 1366 x 625 and 1024 x 768 CLS stays 0 (the shift from just before the merge's answer to after the ink settles), every box above the band (the title, its notes, the key plan's rows, the band) keeps its place to ${STILL} px, and every contact link keeps its box inside the window; at 1440 x 900 the poll stops at rest (no request and no frame in 10 fake minutes after the ink, the canvas unchanged, none when the tab is hidden and shown again), and Full pressed again after Off rests on the next deploy's canvas, never pencil again`, async ({
  crew,
}) => {
  test.setTimeout(900_000);
  for (const { live } of await inked(crew)) {
    const where = live.where;
    const { before, after } = live.still;
    const moved = Object.keys({ ...before.boxes, ...after.boxes }).filter(
      (k) => {
        const a = before.boxes[k];
        const b = after.boxes[k];
        return !(
          a &&
          b &&
          a.every((v, i) => Math.abs(v - (b[i] ?? Number.NaN)) <= STILL)
        );
      },
    );
    const [width, height] = WIDE.find(([w]) => where.includes(`${w} x`)) ?? [
      0, 0,
    ];
    const links = Object.entries(after.boxes).filter(([k]) =>
      k.startsWith("link "),
    );
    // Check 4's CLS is the shift through the ink: B3's recorder's sum from just before the merge's
    // answer is served to after the ink has settled and 2 s more (Atlas's ruling, fix round 2). What
    // the page shifted at load is Ga's leader at seat 6.0 (.crew/sprint/114/decisions.md 20).
    note(
      test.info(),
      "I4 CLS",
      `${where}: ${before.cls} at load before the answer, ${after.cls} after the ink`,
    );
    expect
      .soft(
        {
          cls: after.cls - before.cls,
          moved,
          links: links.length > 0,
          outside: links
            .filter(
              ([, b]) =>
                !b ||
                (b[0] ?? -1) < 0 ||
                (b[1] ?? -1) < 0 ||
                (b[0] ?? 0) + (b[2] ?? 0) > width ||
                (b[1] ?? 0) + (b[3] ?? 0) > height,
            )
            .map(([k]) => k),
        },
        `CLS through the ink, the boxes that moved through it, and contact links outside the window, ${where}`,
      )
      .toEqual({ cls: 0, moved: [], links: true, outside: [] });
    if (live.later)
      expect
        .soft(
          { ...live.later, canvas: live.later.canvas.n },
          `requests and frames in 10 fake minutes after the ink, canvas px changed, and requests when the tab is shown again, ${where}`,
        )
        .toEqual({ asks: 0, frames: 0, canvas: 0, shownAsks: 0 });
    if (live.again)
      expect
        .soft(
          {
            state: live.again.state,
            near:
              live.again.canvas.n >= 0 && live.again.canvas.n <= CANVAS_SLACK,
          },
          `Full pressed again after Off: at rest, the canvas ${live.again.canvas.n} px off the next deploy's (${live.again.canvas.box}), ${where}`,
        )
        .toEqual({
          state: expect.stringMatching(/^(settled|still)$/),
          near: true,
        });
  }
});
