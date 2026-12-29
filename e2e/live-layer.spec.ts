import { gzipSync } from "node:zlib";
import AxeBuilder from "@axe-core/playwright";
import { type Browser, expect, type Page } from "@playwright/test";
import { profile } from "../content/profile";
import { caseStudies } from "../content/work";
import { expected, textContrast } from "./crew";
import {
  type Answer,
  type Crew,
  crewOf,
  homeStateOf,
  STATE_WAIT,
  crewTest as test,
  untilHome,
  untilState,
} from "./crew-feed";
import { seatGeometry } from "./crew-hull";
import {
  countLine,
  FOOT_RECORD,
  firstScreen,
  footRecord,
  insideViewport,
  leadParts,
  textSizes,
} from "./first-screen";
import {
  horizontalOverflow,
  installRgba,
  resolveColors,
  SCHEMES,
  textStyles,
} from "./helpers";
import {
  copperOnHome,
  DRAWING_NOW,
  hooks,
  type Layer,
  LED_OUT_2D,
  layerFor,
  pencilPaint,
  pencilSeat,
  planksByView,
  REVISIONS,
  ROWS_SHOWN,
  revisionBlock,
  sameColor,
  TIP_TRIANGLES,
} from "./live-layer";
import {
  type Box,
  DURATION,
  drawingAt,
  FIRST,
  modelCoverage,
  note,
  pause,
  REST,
  runTo,
  SHOWN,
  TRIANGLES_AT,
  untilRestPlayed,
} from "./model";
import { noteHref, placementAt } from "./notes";
import { deltaE, type Image } from "./pixels";
import { beatsDone, PLAN, readPlan } from "./plan";
import { MERGED } from "./retros";
import { type ModelRun, openModel, refuseWebGl } from "./webgl";

// Sprint 34, B4b (.crew/sprint/34/contract.md, B4.15 to B4.24; the plan's B4.2): the live layer
// on `/`, from the feed `/crew` reads, written before the build. On B4a's harness
// (e2e/crew-feed.ts): each check starts a `next start` of its own on the checkout's build with
// CREW_FEED_URL pointed at the fixture server, reads `/crew` until it shows the fixture's state,
// then `/` until it shows the contract's hooks for it (live `tr[data-pencil][data-live]`, open
// `tr[data-pencil]`, resting `p[data-rest]`, down none of them, after first showing live), within
// STATE_WAIT. No check asserts on a first response. The server runs at UTC+14 and the browser in
// Los Angeles. The suite's webServer has no feed URL: `down`, today's sheet, the reference.
//
// The oracle is e2e/live-layer.ts. Iris's calls (.crew/sprint/34/notes-iris.md): no row trade, so
// five rows in every state; the rest line is `/crew`'s resting status line, the revision block's
// first line before the table. The 2D reads open `/` with WebGL refused (sprint 25's lesson: the
// model's data-state restyles the drawing from 1024 px); B4.21 and B4.23 open it with the model.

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

const AXE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

/** The fixtures as the contract names them: the live and open fixtures' n is 31, in the retros. */
const LIVE: Partial<Answer> = { fixture: "live" };
const OPEN: Partial<Answer> = { fixture: "open" };
const RESTING: Partial<Answer> = { fixture: "resting" };
const LIVE_999: Partial<Answer> = {
  fixture: "live",
  patch: { current: { sprint: 999 } },
};
/**
 * The open fixture gone quiet, its goal three spaces: B4.32 (.crew/sprint/35/contract.md, Lens's
 * #87 rider) folds the blank goal into B4.16's quiet site, whose pencil row the oracle reads with
 * the goal as null, "In progress".
 */
const QUIET: Partial<Answer> = {
  fixture: "open",
  patch: {
    current: {
      goal: "   ",
      health: {
        state: "quiet",
        label: "Quiet",
        line: "Nothing new for 12 min.",
        quote: false,
      },
    },
  },
};
/** Kept for the worker: the sites most checks read. */
const KEPT: Record<string, Partial<Answer>> = {
  "home-live": LIVE,
  "home-open": OPEN,
  "home-resting": RESTING,
};

/** The legend's added items' words (Iris's call 3.6). */
const LEGEND_WORDS = { pencil: "In progress", copper: "Drawing now" };

type Shown = { base: string; layer: Layer; where: string; name: string };

/** The suite's webServer: no feed URL, so down. */
const DEFAULT: Shown = {
  base: "",
  layer: layerFor(null, null),
  where: "the default server",
  name: "default",
};

/** The rest line's variants, each with the line the contract words for it. */
const REST_VARIANTS: [string, Partial<Answer>, string][] = [
  [
    "home-resting",
    RESTING,
    "Crew resting. Sprint 29 merged 24 Oct, 02:47 UTC.",
  ],
  [
    "home-rest-nomerge",
    { fixture: "resting", patch: { last: { mergedAt: null } } },
    "Crew resting. Sprint 29 merged.",
  ],
  [
    "home-rest-nosprint",
    { fixture: "resting", patch: { last: { sprint: null } } },
    "Crew resting.",
  ],
  [
    "home-rest-999",
    { fixture: "resting", patch: { last: { sprint: 999 } } },
    "Crew resting. Sprint 999 merged 24 Oct, 02:47 UTC.",
  ],
];

/** B4.20's down variants: each shows live on `/` first, then switches. B4.17 reuses the stale one. */
const STALE = ["home-down-stale", { ageMs: 11 * 60_000 }, LIVE] as const;
const DOWNS = [
  ["home-down-503", { status: 503 }, { ...LIVE, ageMs: 9 * 60_000 + 50_000 }],
  STALE,
  ["home-down-nosprint", { patch: { current: { sprint: null } } }, LIVE],
] as const;

type Reached = {
  base: string;
  layer: Layer;
  crew: { seen: string; ms: number };
  home: { seen: string; ms: number };
};

/**
 * The scenario behind homeOn, once per worker: a site of its own on channel `name`, read until
 * `/crew` shows the oracle's state and then `/` shows the layer's. It asserts nothing.
 */
function reach(
  crew: Crew,
  name: string,
  answer: Partial<Answer> = KEPT[name] ?? {},
): Promise<Reached> {
  return crew.once(`reach ${name}`, async () => {
    const site = await crew.site(name, answer, true);
    const body = crew.feed.body(name);
    const layer = layerFor(body, crew.feed.origin);
    const crewShown = await untilState(
      site.baseURL,
      expected(body, crew.feed.origin).state,
      STATE_WAIT,
    );
    const home = await untilHome(site.baseURL, layer.home, STATE_WAIT);
    return { base: site.baseURL, layer, crew: crewShown, home };
  });
}

/**
 * A site of its own on channel `name`, read until `/crew` shows the oracle's state and then `/`
 * shows the layer's: the polling rule, read on `/` itself.
 */
async function homeOn(
  crew: Crew,
  name: string,
  answer: Partial<Answer> = KEPT[name] ?? {},
): Promise<Shown> {
  const {
    base,
    layer,
    crew: crewShown,
    home,
  } = await reach(crew, name, answer);
  test.info().annotations.push({
    type: "state-wait",
    description: `${name}: /crew ${crewShown.seen} after ${crewShown.ms} ms, then / ${home.seen} after ${home.ms} ms`,
  });
  expect(
    home.seen,
    `the state / shows on the ${name} site within ${STATE_WAIT} ms of /crew's ${crewShown.seen} (the last seen, from tr[data-pencil], data-live and p[data-rest])`,
  ).toBe(layer.home);
  return { base, layer, where: `the ${name} site`, name };
}

/** The scenario behind downFrom: live on `/` first, then the switch, then down, once per worker. */
function downScenario(
  crew: Crew,
  name: string,
  answer: Partial<Answer>,
  first: Partial<Answer> = LIVE,
) {
  return crew.once(`down ${name}`, async () => {
    const live = await reach(crew, name, first);
    if (live.home.seen !== live.layer.home) return { live, down: null };
    crew.feed.set(name, answer);
    return { live, down: await untilHome(live.base, "down", STATE_WAIT) };
  });
}

/**
 * A down variant: its site shows live on `/` first (from `first`), then the channel switches to
 * `answer` and `/` is read until it shows none of the layer's hooks.
 */
async function downFrom(
  crew: Crew,
  name: string,
  answer: Partial<Answer>,
  first: Partial<Answer> = LIVE,
): Promise<Shown> {
  const shown = await homeOn(crew, name, first);
  const { down } = await downScenario(crew, name, answer, first);
  test.info().annotations.push({
    type: "state-wait",
    description: `${name}: / ${down?.seen ?? "no switch"} ${down?.ms ?? "-"} ms after the switch`,
  });
  expect(
    down?.seen,
    `the state / shows within ${STATE_WAIT} ms of the switch on ${name} (the last seen)`,
  ).toBe("down");
  return { ...shown, layer: layerFor(null, null) };
}

// Every site's wait starts here, together, so the worker waits out the regenerations once: the
// fixtures' first states, the variants' and the down switches overlap. Each check then awaits its
// own scenario and asserts on what it saw.
// The worker's crew from crewOf(): a beforeAll takes no test-scoped fixture (crew-feed.ts).
test.beforeAll(async () => {
  const crew = await crewOf();
  for (const name of Object.keys(KEPT)) void reach(crew, name);
  void reach(crew, "home-999", LIVE_999);
  void reach(crew, "home-quiet", QUIET);
  for (const [name, answer] of REST_VARIANTS) void reach(crew, name, answer);
  for (const [name, answer, first] of DOWNS)
    void downScenario(crew, name, answer, first);
});

async function openHome(page: Page, shown: Shown, width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  const response = await page.goto(`${shown.base}/`);
  expect(response?.status(), `status of / on ${shown.where}`).toBe(200);
  await page.evaluate(() => document.fonts.ready);
  // Since Fc (sprint 108) the refused page plays the week's replay in CSS in the drawing, which the
  // suite's refusal fast-forwards: every read here is of the settled drawing, and "nothing
  // animates" (B4.24) means nothing but the beats, which are M1's (e2e/plan.ts beatsDone).
  await beatsDone(page);
}

/** Waits out clock animations and two frames. */
async function settled(page: Page) {
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .filter((a) => a.timeline === document.timeline)
        // Ending the loft cancels the wake's inking (Uc, .crew/sprint/94/), and a cancelled
        // animation's finished rejects: it has stopped, so it counts as done; any other error doesn't.
        .map((a) =>
          a.finished.catch((error: unknown) => {
            if (!(error instanceof DOMException && error.name === "AbortError"))
              throw error;
          }),
        ),
    );
    for (let frame = 0; frame < 2; frame++)
      await new Promise((done) => requestAnimationFrame(done));
  });
}

/** Each plank's numbers in the shown drawing: on it, or led to it (B1.4's reading). */
async function numbersByPlank(page: Page) {
  const plan = await readPlan(page);
  const numbers: Record<string, string[]> = {};
  for (const plank of plan?.planks ?? []) numbers[plank.id] = [];
  for (const t of plan?.texts ?? []) {
    if (!/^\d+$/.test(t.text)) continue;
    for (const id of new Set([...(t.on ? [t.on] : []), ...t.led]))
      numbers[id]?.push(t.text);
  }
  for (const id of Object.keys(numbers)) numbers[id]?.sort();
  return numbers;
}

/** `/` with scripts off: `main`'s outerHTML and the layer's hooks, as the HTML has them. */
async function withoutScripts(browser: Browser, shown: Shown) {
  const context = await browser.newContext({
    baseURL: test.info().project.use.baseURL,
    javaScriptEnabled: false,
  });
  const page = await context.newPage();
  const response = await page.goto(`${shown.base}/`);
  const read = await page.evaluate(() => ({
    main: document.querySelector("main")?.outerHTML ?? "",
    hooks: Object.fromEntries(
      [
        "tr[data-pencil]",
        "tr[data-live]",
        "path[data-plank][data-pencil]",
        "path[data-plank][data-live]",
        "[data-tip]",
        "[data-drawing]",
        "p[data-rest]",
        "[data-key]",
        // Ga's label and its leader (.crew/sprint/111/contract.md, check 1: B4.23's list gains it),
        // gone since Ha, whose face takes their place (.crew/sprint/118/contract.md, check 2).
        "[data-pen]",
        "[data-pen-leader]",
        '[data-plank-face="live"]',
        '[data-plank-face="rest"]',
        "p[data-plank-strip]",
      ].map((s) => [s, document.querySelectorAll(s).length]),
    ),
  }));
  await context.close();
  return { status: response?.status(), ...read };
}

/** The hooks of withoutScripts' list that the default server's / has too: one each, since Ha. */
const ON_DOWN = ['[data-plank-face="rest"]', "p[data-plank-strip]"];

const accentOf = async (page: Page) =>
  (await resolveColors(page))["--accent"]?.rgba ?? [];

// ---------------------------------------------------------------------------------------------

test("B4b harness: homeStateOf reads tr[data-pencil][data-live] as live, tr[data-pencil] as open, p[data-rest] as resting and none as down; a site of its own on the live fixture answers / with 200, and its state is read (the readout)", async ({
  crew,
}) => {
  test.setTimeout(120_000);
  const row = (attributes: string) =>
    `<table><tbody><tr${attributes}><th scope="row">31</th></tr><tr><th scope="row">33</th></tr></tbody></table>`;
  const cases: [string, string][] = [
    [row(' data-pencil="" data-live=""'), "live"],
    [row(" data-live data-pencil"), "live"],
    [row(' data-pencil=""'), "open"],
    [`${row("")}<p class="x" data-rest="">Crew resting.</p>`, "resting"],
    [row(""), "down"],
    // Hooks on other elements aren't the row's or the line's.
    [
      '<path data-plank="3.0" data-pencil="" data-live=""></path><div data-rest=""></div>',
      "down",
    ],
    [row(' data-pencilled=""'), "down"],
  ];
  for (const [html, state] of cases) {
    expect.soft(homeStateOf(html), html).toBe(state);
  }
  // The oracle's seats against the contract's worked numbers: 31 is in the retros, on 3.0.
  expect.soft(pencilSeat(31), "31's seat").toBe("3.0");
  test.info().annotations.push({
    type: "readout",
    description: `the oracle: k = ${MERGED.length}, 31 on ${pencilSeat(31)}, 999 on ${pencilSeat(999)} (the contract, at k = 32: 3.0 and 4.0)`,
  });

  const site = await crew.site("home-harness", LIVE);
  const crewShown = await untilState(site.baseURL, "live", STATE_WAIT);
  expect(crewShown.seen, "/crew on the live site").toBe("live");
  const home = await untilHome(site.baseURL, "(read once)", 0);
  test.info().annotations.push({
    type: "readout",
    description: `/ on a site of its own pointed at the live fixture reads "${home.seen}" (down until B4b is built)`,
  });
  expect(["live", "open", "resting", "down"], "what / answers").toContain(
    home.seen,
  );
});

test("B4.15 the pencil plank: on the live fixture (31), with sprint 999 and on the open fixture, each drawing has one path[data-plank][data-pencil] on the oracle's seat with data-sprint n, data-live in live only, one [data-tip] in its svg in live only; the wide drawing's number on it is n; every other plank as on the default server; a --muted dashed edge and a hatch in both schemes, the dash in forced colours; [data-plan] within 32,768 B", async ({
  page,
  crew,
}) => {
  test.setTimeout(240_000);
  await openHome(page, DEFAULT);
  const reference = await planksByView(page);
  const referenceNumbers = await numbersByPlank(page);
  const classOf = new Map(
    reference.flatMap(({ view, planks }) =>
      planks.map((p) => [`${view} ${p.id}`, p.className] as const),
    ),
  );
  for (const shown of [
    await homeOn(crew, "home-live"),
    await homeOn(crew, "home-999", LIVE_999),
    await homeOn(crew, "home-open"),
  ]) {
    const { layer, where } = shown;
    const live = layer.home === "live";
    expect(layer.seat, `the oracle's seat on ${where}`).not.toBeNull();
    await openHome(page, shown);
    const views = await planksByView(page);
    expect
      .soft(
        views.map((v) => v.view).sort(),
        `the drawings in [data-plan] on ${where}`,
      )
      .toEqual(["plan-narrow", "plan-wide"]);
    for (const { view, planks, tips } of views) {
      const at = `${view} on ${where}`;
      expect
        .soft(
          planks.filter((p) => p.pencil).map((p) => `${p.id} ${p.sprint}`),
          `planks with data-pencil (seat and data-sprint) in ${at}`,
        )
        .toEqual([`${layer.seat} ${layer.n}`]);
      expect
        .soft(
          planks.filter((p) => p.live).map((p) => p.id),
          `planks with data-live in ${at}`,
        )
        .toEqual(live ? [layer.seat] : []);
      expect
        .soft(
          tips.map((t) => t.inSvg),
          `[data-tip]s in ${at} (each in the svg)`,
        )
        .toEqual(live ? [true] : []);
      expect
        .soft(
          Object.fromEntries(planks.map((p) => [p.id, p.sprint])),
          `each plank's data-sprint in ${at}`,
        )
        .toEqual(layer.seats);
      expect
        .soft(
          planks
            .filter((p) => p.id !== layer.seat)
            .filter((p) => p.className !== classOf.get(`${view} ${p.id}`))
            .map((p) => `${p.id}: ${p.className}`),
          `planks other than the pencil one whose class differs from the default server's, ${at}`,
        )
        .toEqual([]);
    }
    const numbers = await numbersByPlank(page);
    expect
      .soft(
        numbers[layer.seat ?? ""],
        `the wide drawing's numbers on or led to the pencil plank ${layer.seat}, ${where}`,
      )
      .toEqual([String(layer.n)]);
    // Where n stands: on its plank, or, on a seat every drawing leads out (5.0), off the hull at
    // its leader's end, the leader running into the plank (.crew/sprint/41/).
    const ledOut = LED_OUT_2D.includes(layer.seat ?? "");
    expect
      .soft(
        // The plank's face (since Ha, .crew/sprint/118/) letters n in the band's sky inside the
        // drawing; this reads the hull's own number for the plank, so the face's is set apart.
        ((await readPlan(page))?.texts ?? [])
          .filter((t) => t.text === String(layer.n) && !t.face)
          .map((t) => ({ on: t.on, led: t.led })),
        `the wide drawing's ${layer.n} ${ledOut ? `led out to ${layer.seat}` : `on ${layer.seat}`}, ${where}`,
      )
      .toEqual([
        ledOut ? { on: null, led: [layer.seat] } : { on: layer.seat, led: [] },
      ]);
    expect
      .soft(
        Object.fromEntries(
          Object.entries(numbers).filter(([id]) => id !== layer.seat),
        ),
        `every other plank's numbers in the wide drawing against the default server's, ${where}`,
      )
      .toEqual(
        Object.fromEntries(
          Object.entries(referenceNumbers).filter(([id]) => id !== layer.seat),
        ),
      );
    const bytes = await page.evaluate(
      (selector) =>
        new TextEncoder().encode(
          document.querySelector(selector)?.outerHTML ?? "",
        ).length,
      PLAN,
    );
    expect
      .soft(bytes, `${PLAN} outerHTML in bytes on ${where}`)
      .toBeLessThanOrEqual(32_768);

    // The look, on the shown drawing at 1440 (wide) and 390 (narrow), both schemes.
    for (const scheme of SCHEMES) {
      await page.emulateMedia({ colorScheme: scheme });
      for (const width of [1440, 390]) {
        await openHome(page, shown, width, width === 390 ? 844 : 900);
        const paint = await pencilPaint(page, layer.n ?? 0);
        const at = `${where} at ${width}, ${scheme}`;
        expect(paint.planks.length, `shown pencil planks, ${at}`).toBe(1);
        for (const p of paint.planks) {
          expect
            .soft(
              sameColor(p.stroke, paint.muted),
              `the pencil plank's stroke ${JSON.stringify(p.stroke)} is --muted ${JSON.stringify(paint.muted)}, ${at}`,
            )
            .toBe(true);
          expect
            .soft(p.dash, `the pencil plank's stroke-dasharray, ${at}`)
            .not.toMatch(/^(none|0(px)?)$/);
          expect
            .soft(p.strokeWidth, `the pencil plank's stroke width, ${at}`)
            .toBeGreaterThan(0);
          expect
            .soft(
              p.fill,
              `the pencil plank's fill is a hatch (a pattern), not a flat colour, ${at}`,
            )
            .toMatch(/^url\(/);
        }
        if (width >= 768) {
          expect
            .soft(
              paint.numbers.map(
                (number) =>
                  sameColor(number.color, paint.muted) &&
                  (sameColor(number.background, paint.ground) ||
                    // Led out, n stands on the film itself, where no hatch is drawn.
                    (ledOut &&
                      number.background === null &&
                      number.onFilm &&
                      sameColor(number.ground, paint.ground))),
              ),
              ledOut
                ? `the wide drawing's ${layer.n}, led out: --muted on a --background chip, or on the film (no plank under it, its ground --background), ${at}: ${JSON.stringify(paint.numbers)}`
                : `the wide drawing's ${layer.n}: --muted on a --background chip, ${at}: ${JSON.stringify(paint.numbers)}`,
            )
            .toEqual([true]);
        }
      }
    }
    await page.emulateMedia({ colorScheme: "light", forcedColors: "active" });
    await openHome(page, shown);
    const forced = await pencilPaint(page, layer.n ?? 0);
    expect
      .soft(
        forced.planks.map((p) => p.dash),
        `the pencil plank's dash in forced colours, ${where}`,
      )
      .toEqual([expect.not.stringMatching(/^(none|0(px)?)$/)]);
    await page.emulateMedia({ forcedColors: "none" });
  }
});

test("B4.16 the pencil row: on the live and open fixtures at 1440 and 390 the first row is tr[data-pencil] with Rev n, one link to /crew in Description holding the goal whole, the oracle's signatures, then the four newest retros without n; one line from 1024, folded with labels at 390; the link lands on /crew; drawing now whole, uncut and within the viewport's width in live only; Waiting for owner in open, — when quiet; none of the feed's other words on / (since sprint 111 a role line only in the agent's line on /: Ga's label, [data-pen], until sprint 118, and since Ha the plank face's [data-face-line], whose words the live strip may also say to a screen reader since decision 13)", async ({
  page,
  crew,
}) => {
  test.setTimeout(240_000);
  const live = await homeOn(crew, "home-live");
  const open = await homeOn(crew, "home-open");
  for (const shown of [live, open, await homeOn(crew, "home-quiet", QUIET)]) {
    const { layer, where } = shown;
    const isLive = layer.home === "live";
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
    ] as const) {
      await openHome(page, shown, width, height);
      const at = `${where} at ${width}`;
      const block = await revisionBlock(page);
      expect
        .soft(
          block.rows.map((r) => r.cells),
          `the revision rows, ${at}`,
        )
        .toEqual(layer.rows);
      expect.soft(block.rows.length, `rows, ${at}`).toBe(ROWS_SHOWN);
      expect
        .soft(
          block.rows.map((r) => [r.pencil, r.live]),
          `data-pencil and data-live on each row, ${at}`,
        )
        .toEqual(block.rows.map((_, i) => [i === 0, i === 0 && isLive]));
      const first = block.rows[0];
      expect
        .soft(first?.rowHeader, `the pencil row's th[scope=row], ${at}`)
        .toBe(true);
      expect
        .soft(first?.labels, `the pencil row's labelled cells, ${at}`)
        .toEqual([
          { label: "Drawn", translate: "no" },
          { label: "Checked", translate: "no" },
          { label: "Tested", translate: "no" },
          { label: "Approved", translate: null },
        ]);
      expect
        .soft(
          first?.links.map((l) => [l.href, l.text, l.inDescription]),
          `the pencil row's links, ${at}`,
        )
        .toEqual([["/crew", layer.pencilRow?.link, true]]);
      expect
        .soft(first?.links[0]?.height ?? 0, `the /crew link's height, ${at}`)
        .toBeGreaterThanOrEqual(24);
      if (isLive) {
        const d = first?.drawing;
        expect.soft(d?.text, `[data-drawing]'s text, ${at}`).toBe(DRAWING_NOW);
        expect
          .soft(
            d?.inDescription,
            `[data-drawing] in the Description cell, ${at}`,
          )
          .toBe(true);
        expect.soft(d?.clipped ?? null, `[data-drawing] cut, ${at}`).toBeNull();
        await page
          .locator("tr[data-pencil] [data-drawing]")
          .first()
          .evaluate((el) => el.scrollIntoView({ block: "center" }));
        const box = await page
          .locator("tr[data-pencil] [data-drawing]")
          .first()
          .evaluate((el) => {
            const r = el.getBoundingClientRect();
            return {
              left: r.left,
              top: r.top,
              right: r.right,
              bottom: r.bottom,
              vw: document.documentElement.clientWidth,
              vh: innerHeight,
            };
          })
          .catch(() => null);
        expect
          .soft(
            box !== null &&
              box.left >= -0.5 &&
              box.right <= box.vw + 0.5 &&
              box.right - box.left > 0,
            `"drawing now" within the viewport's width, ${at}: ${JSON.stringify(box)}`,
          )
          .toBe(true);
      } else {
        expect.soft(first?.drawing ?? null, `[data-drawing], ${at}`).toBeNull();
      }
      const lines = await page.evaluate((selector) => {
        const cell = document.querySelector(
          `${selector} tbody tr[data-pencil] > :nth-child(2)`,
        );
        if (!cell) return null;
        const range = document.createRange();
        range.selectNodeContents(cell);
        const s = getComputedStyle(cell);
        return {
          lines: new Set(
            [...range.getClientRects()]
              .filter((r) => r.width > 0)
              .map((r) => Math.round(r.top)),
          ).size,
          cut: cell.scrollWidth > cell.clientWidth + 1,
          ellipsis: s.textOverflow === "ellipsis" && s.overflowX !== "visible",
          labels: [
            ...document.querySelectorAll(
              `${selector} tbody tr[data-pencil] td[data-label]`,
            ),
          ].map((td) => {
            const before = getComputedStyle(td, "::before");
            return (
              td.getClientRects().length > 0 &&
              !["none", "normal"].includes(before.content) &&
              before.display !== "none" &&
              before.visibility !== "hidden"
            );
          }),
        };
      }, REVISIONS);
      if (width >= 1024) {
        expect
          .soft(lines?.lines, `the pencil row's Description lines, ${at}`)
          .toBe(1);
        expect
          .soft(
            Boolean(lines?.cut && !lines.ellipsis),
            `the pencil row's Description cut without an ellipsis, ${at}`,
          )
          .toBe(false);
      } else {
        expect
          .soft(lines?.labels, `the pencil row's folded labels shown, ${at}`)
          .toEqual([true, true, true, true]);
      }
    }
  }

  // The link lands on /crew.
  await openHome(page, live);
  await page.locator("tr[data-pencil] a[href='/crew']").first().click();
  await page.waitForURL(/\/crew$/);
  await expect(page.locator("h1")).toHaveText("Crew");

  // On the live site's /, none of the feed's now line, role lines, health line or moments. Since
  // sprint 111 (Ga, .crew/sprint/110/decisions.md 3) the working agent's own line is lettered on /:
  // in Ga's label, [data-pen], until sprint 118, and since Ha in the plank's face, [data-face-line]
  // in each form (.crew/sprint/118/interface.md, word rule 4; S2 in e2e/home-plank.spec.ts says
  // which). A role line may appear there and nowhere else, and none of the other words even there.
  // Since decision 13 (round 7, Lens on a558633) the live strip says the face's words to a screen
  // reader, the agent's line among them: it may carry [data-face-line]'s own words, and no other
  // role line and none of the other words.
  const body = crew.feed.body("home-live");
  const current = body.current as Record<string, unknown>;
  const lines = (current.roles as Record<string, unknown>[])
    .map((r) => r.line)
    .filter((w): w is string => typeof w === "string" && w !== "");
  const others = [
    current.now,
    (current.health as Record<string, unknown>).line,
    ...(current.moments as Record<string, unknown>[]).map((m) => m.text),
  ].filter((w): w is string => typeof w === "string" && w !== "");
  await openHome(page, live);
  const read = await page.evaluate(() => {
    const lines = [
      ...document.querySelectorAll<HTMLElement>("[data-face-line]"),
    ];
    // Each form's line, shown or not: the words the face holds for the agent.
    const inPen = lines.map((el) => el.textContent ?? "").join("\n");
    const strips = [
      ...document.querySelectorAll<HTMLElement>('p[data-plank-strip="live"]'),
    ];
    const inStrip = strips.map((el) => el.textContent ?? "").join("\n");
    const hidden = [...lines, ...strips];
    const was = hidden.map((el) => el.style.display);
    for (const el of hidden) el.style.display = "none";
    const outside = document.body.innerText;
    hidden.forEach((el, i) => {
      el.style.display = was[i] ?? "";
    });
    return { inPen, inStrip, outside };
  });
  expect
    .soft(
      [...lines, ...others].filter((w) => read.outside.includes(w)),
      "the feed's now line, role lines, health line and moments on / of the live site, outside the face's [data-face-line]",
    )
    .toEqual([]);
  expect
    .soft(
      others.filter((w) => read.inPen.includes(w)),
      "the feed's now line, health line and moments in the face's [data-face-line] on the live site",
    )
    .toEqual([]);
  expect
    .soft(
      [
        ...lines.filter(
          (w) => read.inStrip.includes(w) && !read.inPen.includes(w),
        ),
        ...others.filter((w) => read.inStrip.includes(w)),
      ],
      "role lines the face's [data-face-line] doesn't hold, and the feed's now line, health line and moments, in the live strip on the live site",
    )
    .toEqual([]);
});

test("B4.17 copper only while live: on the live, open and resting fixtures and after a switch to down, in both schemes, at rest, hovering each link and focusing each stop, --accent paints only [data-drawing] and its dot, a [data-tip], the copper swatch, the key's pencil row ([data-ship-key] [data-pencil], since sprint 101) or Drawing now on the plank's face ([data-face-copper], since sprint 118), and only in live; in live the shown drawing's tip, drawing now and the swatch are copper, and drawing now meets 4.5:1", async ({
  browser,
  crew,
}) => {
  test.setTimeout(300_000);
  const sites = [
    await homeOn(crew, "home-live"),
    await homeOn(crew, "home-open"),
    await homeOn(crew, "home-resting"),
    await downFrom(crew, ...STALE),
  ];
  // Each site on a page of its own, side by side: the pages share nothing but the browser.
  await Promise.all(
    sites.map(async (shown) => {
      const context = await browser.newContext({
        baseURL: test.info().project.use.baseURL,
        timezoneId: "America/Los_Angeles",
      });
      await context.addInitScript(installRgba);
      await context.addInitScript(refuseWebGl);
      const page = await context.newPage();
      for (const scheme of SCHEMES) {
        await page.emulateMedia({ colorScheme: scheme });
        await copperPass(page, shown, scheme);
      }
      await context.close();
    }),
  );
});

/** B4.17 on one site in one scheme: at rest, each link hovered and each stop focused. */
async function copperPass(page: Page, shown: Shown, scheme: string) {
  const isLive = shown.layer.home === "live";
  const at = `${shown.where}, ${scheme}`;
  await openHome(page, shown);
  const accent = await accentOf(page);
  expect(accent.length, "--accent resolves").toBe(4);
  await page.mouse.move(0, 0);
  await settled(page);
  const atRest = await copperOnHome(page, accent);
  const wrong: string[] = [];
  const note_ = (state: string, hits: typeof atRest) => {
    for (const h of hits)
      if (h.zone !== "layer" || !isLive)
        wrong.push(`${state}: ${h.where} ${h.property}`);
  };
  note_("at rest", atRest);
  if (isLive) {
    const shownTip = await page.evaluate(() =>
      [...document.querySelectorAll("[data-plan] [data-tip]")].some(
        (t) => t.getClientRects().length > 0,
      ),
    );
    expect.soft(shownTip, `a shown [data-tip], ${at}`).toBe(true);
    const parts = new Set<string | null>(atRest.map((h) => h.part));
    expect
      .soft(
        ["tip", "drawing", "swatch"].filter((part) => !parts.has(part)),
        `layer parts not painted copper at rest, ${at}`,
      )
      .toEqual([]);
    expect
      .soft(
        atRest.some(
          (h) =>
            h.part === "drawing" &&
            h.property === "color" &&
            h.text.includes(DRAWING_NOW),
        ),
        `"drawing now"'s text in copper, ${at}`,
      )
      .toBe(true);
    const ratios = (await textContrast(page)).filter((t) =>
      t.text.includes(DRAWING_NOW),
    );
    expect
      .soft(ratios.length, `"drawing now" read for contrast, ${at}`)
      .toBeGreaterThan(0);
    expect
      .soft(
        ratios
          .filter((t) => t.ratio < 4.5 - 0.005)
          .map((t) => `${t.text}: ${t.ratio.toFixed(2)}`),
        `"drawing now" under 4.5:1, ${at}`,
      )
      .toEqual([]);
  }
  const count = await page.locator("a[href]").count();
  for (let i = 0; i < count; i++) {
    const link = page.locator("a[href]").nth(i);
    const href = (await link.getAttribute("href")) ?? "";
    // Off's press links (sprint 103, Ec: tabindex -1 in the aria-hidden drawing, to /log/<n>) take
    // no pointer while the model has a state, so a hover on one waits out the test; the plank under
    // a pointer is E22's (e2e/ship-moment.spec.ts, .crew/sprint/103/decisions.md).
    const press = await link.evaluate(
      (a) =>
        a.matches('a[tabindex="-1"]') &&
        a.closest('[aria-hidden="true"]') !== null &&
        /^(?:#|\/log\/)\d+$/.test(a.getAttribute("href") ?? ""),
    );
    if (href === "#main" || press || !(await link.isVisible())) continue;
    // A link that takes no pointer can't be hovered, and Playwright's hover waits out the test for
    // it: from 1024 during a run, the desk door over the pencil's number (sprint 125's live door,
    // .crew/sprint/125/direction.md 4). The pointer at its middle meets what lies under it, which is
    // read instead.
    const inert = await link.evaluate(
      (a) => getComputedStyle(a).pointerEvents === "none",
    );
    if (inert) {
      await link.scrollIntoViewIfNeeded();
      const box = await link.boundingBox();
      if (!box) continue;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await settled(page);
      note_(
        `the pointer over ${href} (it takes none)`,
        await copperOnHome(page, accent),
      );
      continue;
    }
    await link.hover();
    await settled(page);
    note_(`hovering ${href}`, await copperOnHome(page, accent));
  }
  await page.mouse.move(0, 0);
  await openHome(page, shown);
  const stops = await page.locator("a[href], button").count();
  for (let press = 0; press < stops + 1; press++) {
    await page.keyboard.press("Tab");
    await settled(page);
    const focused = await page.evaluate(
      () =>
        document.activeElement?.getAttribute("href") ??
        document.activeElement?.tagName ??
        "",
    );
    if (!focused || focused === "BODY") break;
    note_(`focused ${focused}`, await copperOnHome(page, accent));
  }
  expect
    .soft(
      [...new Set(wrong)],
      isLive
        ? `copper outside [data-drawing], its dot, [data-tip] and the copper swatch, ${at}`
        : `anything copper on /, ${at}`,
    )
    .toEqual([]);
}

test("B4.18 the rest line: on the resting fixture p[data-rest], the revision block's first element after the heading and caption and before the table, with no link or copper, reads the oracle's line with the merge's UTC day and time; with mergedAt null it drops the time, with last.sprint null it reads Crew resting., with 999 the same pattern; no pencil, tip or drawing now; the drawing, rows and legend as on the default server", async ({
  page,
  crew,
}) => {
  test.setTimeout(240_000);
  await openHome(page, DEFAULT);
  const referenceBlock = await revisionBlock(page);
  const referencePlanks = await planksByView(page);
  // The oracle's lines, as the contract words them; a variant's site lasts until the next starts,
  // so each is read before the next.
  for (const [name, answer, line] of REST_VARIANTS) {
    const shown = await homeOn(crew, name, answer);
    expect
      .soft(shown.layer.rest, `the oracle's rest line on ${name}`)
      .toBe(line);
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
    ] as const) {
      await openHome(page, shown, width, height);
      const at = `${shown.where} at ${width}`;
      const block = await revisionBlock(page);
      expect
        .soft(
          block.rest.map((r) => [
            r.tag,
            r.text,
            r.inBlock,
            r.afterCaption,
            r.beforeTable,
            r.links,
          ]),
          `[data-rest] on ${at}: tag, text, in the block, right after the heading and caption, before the table, links in it`,
        )
        .toEqual([["p", shown.layer.rest, true, true, true, 0]]);
      const accent = await accentOf(page);
      expect
        .soft(
          (await copperOnHome(page, accent)).map(
            (h) => `${h.where} ${h.property}`,
          ),
          `anything copper on / (the rest line included) on ${at}`,
        )
        .toEqual([]);
      const found = await hooks(page);
      expect
        .soft(
          [
            found["data-pencil"],
            found["data-live"],
            found["data-tip"],
            found["data-drawing"],
            found["data-key"],
          ],
          `data-pencil, data-live, data-tip, data-drawing and data-key on ${at}`,
        )
        .toEqual([0, 0, 0, 0, 0]);
      expect
        .soft(
          block.rows.map((r) => r.cells),
          `the rows on ${at}`,
        )
        .toEqual(referenceBlock.rows.map((r) => r.cells));
      expect
        .soft(block.legend, `the legend on ${at}`)
        .toEqual(referenceBlock.legend);
    }
    expect
      .soft(await planksByView(page), `the drawings on ${shown.where}`)
      .toEqual(referencePlanks);
  }
});

test("B4.19 the legend follows the drawing: live adds the pencil and copper items after Seated (Original keyed only where an original plank is drawn, none on /), open the pencil item only, resting and down the one item as on the default server; the pencil swatch hatched with a dashed edge, the copper swatch painting --accent; their words In progress and Drawing now", async ({
  page,
  crew,
}) => {
  test.setTimeout(180_000);
  await openHome(page, DEFAULT);
  const reference = (await revisionBlock(page)).legend;
  expect(
    reference.map((item) => item.key),
    "the default server's legend: one item without data-key, Seated by a sprint (sprint 60, H11)",
  ).toEqual([null]);
  for (const shown of [
    await homeOn(crew, "home-live"),
    await homeOn(crew, "home-open"),
    await homeOn(crew, "home-resting"),
  ]) {
    for (const scheme of SCHEMES) {
      await page.emulateMedia({ colorScheme: scheme });
      await openHome(page, shown);
      const at = `${shown.where}, ${scheme}`;
      const accent = await accentOf(page);
      const legend = (await revisionBlock(page)).legend;
      expect
        .soft(
          legend.map((item) => item.key),
          `the legend's items on ${at}`,
        )
        .toEqual([null, ...shown.layer.keys]);
      if (scheme === "light")
        expect.soft(legend.slice(0, 1), `Seated on ${at}`).toEqual(reference);
      const pencil = legend.find((item) => item.key === "pencil");
      if (shown.layer.keys.includes("pencil")) {
        expect
          .soft(
            pencil?.swatch?.image ?? "none",
            `the pencil swatch's hatch on ${at}`,
          )
          .not.toBe("none");
        expect
          .soft(pencil?.swatch?.border, `the pencil swatch's edge on ${at}`)
          .toBe("dashed");
      }
      if (shown.layer.keys.includes("copper")) {
        const swatch = (await copperOnHome(page, accent)).filter(
          (h) => h.part === "swatch",
        );
        expect
          .soft(
            swatch.length,
            `paints in --accent inside the copper item's swatch on ${at}`,
          )
          .toBeGreaterThan(0);
      }
      expect
        .soft(
          legend.slice(1).map((item) => item.text),
          `the added items' words on ${at}`,
        )
        .toEqual(
          shown.layer.keys.map(
            (key) => LEGEND_WORDS[key as keyof typeof LEGEND_WORDS],
          ),
        );
    }
  }
});

test("B4.20 down is today's sheet: after showing live, switched to 503 from an answer 9 min 50 s old, on its own site to an asOf 11 minutes old, and on the live fixture with sprint null: no hook of the layer, nothing copper, and main's outerHTML with scripts off equal to the default server's /", async ({
  page,
  browser,
  crew,
}) => {
  test.setTimeout(300_000);
  const reference = await withoutScripts(browser, DEFAULT);
  expect(reference.status, "status of / on the default server").toBe(200);
  for (const [name, answer, first] of DOWNS) {
    const shown = await downFrom(crew, name, answer, first);
    const off = await withoutScripts(browser, shown);
    expect.soft(off.status, `status of / on ${name}`).toBe(200);
    expect
      .soft(
        // The layer's hooks are none; the newest plank's face at rest and its phone strip are the
        // default server's own since Ha (.crew/sprint/118/contract.md, check 1: down shows the
        // rest face, taking nothing from the feed), one each, as main's outerHTML below holds.
        Object.entries(off.hooks).every(
          ([hook, n]) => n === (ON_DOWN.includes(hook) ? 1 : 0),
        ),
        `the layer's hooks in / on ${name}, none but the rest face and the strip: ${JSON.stringify(off.hooks)}`,
      )
      .toBe(true);
    expect
      .soft(
        off.main === reference.main,
        `main's outerHTML on ${name} equals the default server's (${off.main.length} and ${reference.main.length} characters${firstDifference(off.main, reference.main)})`,
      )
      .toBe(true);
    await openHome(page, shown);
    const accent = await accentOf(page);
    expect
      .soft(
        (await copperOnHome(page, accent)).map(
          (h) => `${h.where} ${h.property}`,
        ),
        `anything copper on / on ${name}`,
      )
      .toEqual([]);
  }
});

/** Where two strings first differ, for a failure's message. */
function firstDifference(a: string, b: string) {
  if (a === b) return "";
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return `; first difference at ${i}: "${a.slice(Math.max(0, i - 40), i + 60)}" against "${b.slice(Math.max(0, i - 40), i + 60)}"`;
}

// ---------------------------------------------------------------------------------------------
// B4.21: the hull, on the B3 harness.

/**
 * CSS px from the pencil plank's painted fill the canvas may differ in: the contract's band, at
 * least 5 px (amendment 1: the tip's 8 px dot sits past the seam by design).
 */
const BAND = 5;
/** Gc's tally shows from this width, on seats whose f is at least TALLY_MIN_F (decision 10). */
const TALLY_FROM = 1024;
const TALLY_MIN_F = 0.5;
/** The most Gc lifts the pencil number in Full, px: 13 at 1024, 11 at 1366 and 1440 at 3.0. */
const LIFT = 13;
/** At rest the pencil seat is a sliver (Iris: about 80 x 8 px at 1440): one plank's share at most. */
const REST_SHARE = 0.05;
/** A channel difference that counts as a differing pixel (B3.7's 8 levels). */
const LEVELS = 8;

/**
 * The pencil plank's painted fill in the shown drawing, as a mask over `clip` (CSS px), tested
 * only inside the plank's box grown by 12 px.
 */
function plankMask(page: Page, drawing: string, seat: string, clip: Box) {
  return page.evaluate(
    ({ drawing, seat, clip }) => {
      const svg = document.querySelector<SVGSVGElement>(`${drawing} svg`);
      const plank = svg?.querySelector<SVGPathElement>(
        `path[data-plank="${seat}"]`,
      );
      const hull = svg?.querySelector<SVGPathElement>("clipPath path");
      const m = svg?.getScreenCTM();
      const mask = new Array<number>(clip.width * clip.height).fill(0);
      if (!svg || !plank || !hull || !m) return mask;
      const inverse = m.inverse();
      const r = plank.getBoundingClientRect();
      const x0 = Math.max(0, Math.floor(r.left - clip.x - 12));
      const x1 = Math.min(clip.width, Math.ceil(r.right - clip.x + 12));
      const y0 = Math.max(0, Math.floor(r.top - clip.y - 12));
      const y1 = Math.min(clip.height, Math.ceil(r.bottom - clip.y + 12));
      for (let y = y0; y < y1; y++)
        for (let x = x0; x < x1; x++) {
          const p = new DOMPoint(
            clip.x + x + 0.5,
            clip.y + y + 0.5,
          ).matrixTransform(inverse);
          if (plank.isPointInFill(p) && hull.isPointInFill(p))
            mask[y * clip.width + x] = 1;
        }
      return mask;
    },
    { drawing, seat, clip },
  );
}

/** The mask grown by `r` px (a square neighbourhood). */
function grown(mask: number[], width: number, height: number, r: number) {
  const out = new Uint8Array(width * height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (!mask[y * width + x]) continue;
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -r; dx <= r; dx++) {
          const [u, v] = [x + dx, y + dy];
          if (u >= 0 && v >= 0 && u < width && v < height)
            out[v * width + u] = 1;
        }
    }
  return out;
}

const differs = (a: Image, b: Image, i: number) =>
  [0, 1, 2, 3].some(
    (c) =>
      Math.abs((a.data[i * 4 + c] ?? 0) - (b.data[i * 4 + c] ?? 0)) > LEVELS,
  );

/** Canvas pixels within ΔE 10 of `accent` over `ground` (B3.7's test), by index. */
function copperAt(image: Image, accent: number[], ground: number[]) {
  const at: number[] = [];
  for (let i = 0; i < image.width * image.height; i++) {
    const a = (image.data[i * 4 + 3] ?? 0) / 255;
    if (a < 0.02) continue;
    const rgb = [0, 1, 2].map(
      (c) => (image.data[i * 4 + c] ?? 0) * a + (ground[c] ?? 0) * (1 - a),
    );
    if (deltaE(rgb, accent) < 10) at.push(i);
  }
  return at;
}

type HullRead = {
  first: Image;
  rest: Image;
  draws: number;
  triangles: number;
  firstTriangles: number;
  frames: number;
  atRest: number;
  /** The wide drawing's pencil number at rest, its box's centre in CSS px, when shown. */
  chip: { x: number; y: number } | null;
  errors: string[];
};

/**
 * One clocked visit: frame 1 (landed on the drawing), then the settled frame, then the same tab
 * reloaded to rest and 2 s more. Since Fb the replay plays on the settled hull for 2.8 s, and on
 * SwiftShader each of its frames costs about 200 ms at 1440 (5 to 7 s real per 500 ms of clock
 * here, over 90 s on CI's runners): so the images and the chip are read on the settled frame, before
 * the replay draws (where they were read before Fb), and the 2 s of stillness on the reload, which
 * opens at rest with no loft and no replay (the loft played this visit) (sprint 107, probe.md).
 */
/**
 * Sprint 126 (Lb2; CI's red on 6c9ba24, fix round 2): below 768 the band frames the seat the sheet
 * frames, so a site pencilling 3.0 (the stern) and the default server whose newest is on the bow's
 * end show the whole hull slid by the band's range. Both are read at one pan, the band's stern end
 * (the layer's and the drawing's children untranslated), so a pixel compares the same hull point;
 * the frame itself is PF2's.
 */
const AT_STERN =
  "main > [data-model] > *, main > [data-plan] > .plan-narrow > * { translate: none !important; }";

function atStern(css: string) {
  const add = () => {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
  };
  if (innerWidth >= 768) return;
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", add, { once: true });
  else add();
}

async function readHull(
  browser: Browser,
  base: string,
  size: { width: number; height: number },
  clip: Box,
): Promise<HullRead> {
  const run: ModelRun = await openModel(browser, { ...size, clock: true });
  await run.context.addInitScript(atStern, AT_STERN);
  await run.goto(`${base}/`);
  expect(
    await run.until(SHOWN, 4, FIRST),
    `frame 1 is landed on ${base || "the default server"}`,
  ).toBe("landed");
  const first = (await modelCoverage(run.page, clip)).image;
  const landed = (await run.states()).find((s) => s.state === "landed")?.t ?? 0;
  await runTo(run, landed + DURATION - 32);
  expect(
    await run.until(["settled"], 16, 90_000),
    `settled on the clock on ${base || "the default server"}`,
  ).toBe("settled");
  const rest = (await modelCoverage(run.page, clip)).image;
  const chip = await run.page.evaluate(() => {
    const el = [...document.querySelectorAll(".plan-wide .plan-pencil")].find(
      (n) =>
        n.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
    );
    const r = el?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
  });
  const frames = await run.frames();
  await run.page.reload();
  await run.page.evaluate(() => document.fonts.ready);
  await untilRestPlayed(run, REST, 16, 90_000);
  await run.step(4 * 16);
  await pause(300);
  const before = (await run.frames()).length;
  await run.step(2000);
  await pause(300);
  const after = (await run.frames()).length;
  await run.close();
  return {
    first,
    rest,
    draws: Math.max(...frames.map((f) => f.draws)),
    triangles: Math.max(...frames.map((f) => f.triangles)),
    firstTriangles: frames[0]?.triangles ?? -1,
    frames: frames.length,
    atRest: after - before,
    chip,
    errors: run.errors,
  };
}

test("B4.21 the hull agrees, and stays cheap and still: at 1440 x 900 and 390 x 844 on the live and open fixtures (below 768 every visit read at one pan, the band's stern end, since sprint 126's crop frames each site's own seat), at frame 1 on the drawing the canvas differs from the default server's only within 5 px of the pencil seat's plank and does differ there, copper only there in live and nowhere in open; settled it differs within one plank's share, copper shows in live only, and from 768 the pencil number's chip is centred in the differing box (from 1024 where Gc's tally shows, its x in the box and its centre at most its 13 px lift above it); at most 8 draws, triangles at most the default server's plus the tip's segments within the level, 0 frames in the 2 s after rest", async ({
  page,
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(600_000);
  const sites = [
    await homeOn(crew, "home-live"),
    await homeOn(crew, "home-open"),
  ];
  for (const size of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    const drawing = drawingAt(size.width);
    // The drawing's box and tokens, read on the refused page.
    await openHome(page, DEFAULT, size.width, size.height);
    // The whole first viewport: the settled hull may leave the drawing's box.
    const clip: Box = { x: 0, y: 0, width: size.width, height: size.height };
    const colors = await resolveColors(page);
    const accent = colors["--accent"]?.rgba ?? [];
    const ground = colors["--background"]?.rgba ?? [];
    // The default server's and the fixtures' visits run side by side: each is on Playwright's
    // clock in a context of its own, so its frames don't depend on the others.
    const [reference, ...reads] = await Promise.all([
      readHull(browser, "", size, clip),
      ...sites.map((shown) => readHull(browser, shown.base, size, clip)),
    ]);
    if (!reference) throw new Error("no reference visit");
    for (const [i, shown] of sites.entries()) {
      const at = `${shown.where} at ${size.width}`;
      const seat = shown.layer.seat ?? "";
      await openHome(page, shown, size.width, size.height);
      if (size.width < 768) await page.addStyleTag({ content: AT_STERN });
      const mask = await plankMask(page, drawing, seat, clip);
      const inside = mask.filter(Boolean).length;
      expect(
        inside,
        `pixels of ${seat}'s plank in ${drawing}, ${at}`,
      ).toBeGreaterThan(0);
      const band = grown(mask, clip.width, clip.height, BAND);
      const read = reads[i];
      if (!read) throw new Error(`no visit of ${shown.where}`);
      let outside = 0;
      let within = 0;
      for (let i = 0; i < clip.width * clip.height; i++) {
        if (!differs(read.first, reference.first, i)) continue;
        if (band[i]) within++;
        else outside++;
      }
      const copperFirst = copperAt(read.first, accent, ground);
      const copperRest = copperAt(read.rest, accent, ground);
      let restDiffer = 0;
      let covered = 0;
      const box = {
        left: Infinity,
        top: Infinity,
        right: -Infinity,
        bottom: -Infinity,
      };
      for (let i = 0; i < clip.width * clip.height; i++) {
        if ((reference.rest.data[i * 4 + 3] ?? 0) > 5) covered++;
        if (!differs(read.rest, reference.rest, i)) continue;
        restDiffer++;
        const [x, y] = [i % clip.width, Math.floor(i / clip.width)];
        box.left = Math.min(box.left, x);
        box.right = Math.max(box.right, x + 1);
        box.top = Math.min(box.top, y);
        box.bottom = Math.max(box.bottom, y + 1);
      }
      note(
        testInfo,
        "hull",
        `${at}: frame 1 differs from the default server's in ${within} px within ${BAND} px of ${seat}'s plank (${inside} px) and ${outside} px outside; copper ${copperFirst.length} px at frame 1 (${copperFirst.filter((i) => !band[i]).length} outside), ${copperRest.length} settled; settled differs in ${restDiffer} px of the hull's ${covered} (box ${JSON.stringify(box)}, the chip's centre ${JSON.stringify(read.chip)}); ${read.draws} draws, ${read.triangles} triangles (default ${reference.triangles}), ${read.frames} frames, ${read.atRest} in the 2 s after rest. SwiftShader.`,
      );
      expect
        .soft(
          outside,
          `frame-1 pixels differing from the default server's more than ${BAND} px from ${seat}'s plank, ${at}`,
        )
        .toBe(0);
      expect
        .soft(
          within / inside,
          `share of ${seat}'s plank differing at frame 1 (the hatch), ${at}`,
        )
        .toBeGreaterThan(0.05);
      expect
        .soft(
          restDiffer,
          `settled pixels differing from the default server's, ${at}`,
        )
        .toBeGreaterThan(0);
      expect
        .soft(
          restDiffer / Math.max(1, covered),
          `share of the settled hull differing from the default server's (one plank's at most), ${at}`,
        )
        .toBeLessThanOrEqual(REST_SHARE);
      if (size.width >= 768) {
        const c = read.chip;
        // Since Gc (.crew/sprint/113/decisions.md 10 and 19) the pencil number in Full lifts clear
        // of the tally from the first frame wherever one shows (live and open, from 1024, the
        // seat's f at least 0.5): its x stays inside the plank's box and its centre rises at most
        // the lift above it. Where no tally shows (768 to 1023) it is centred in the box as before.
        const lifted =
          size.width >= TALLY_FROM && seatGeometry(seat).f >= TALLY_MIN_F;
        expect
          .soft(
            Boolean(
              c &&
                c.x >= box.left &&
                c.x <= box.right &&
                c.y >= box.top - (lifted ? LIFT : 0) &&
                c.y <= box.bottom,
            ),
            `the pencil number's chip centre ${JSON.stringify(c)} inside the settled plank's box ${JSON.stringify(box)}${lifted ? `, or up to ${LIFT} px above it (Gc's lift)` : ""}, ${at}`,
          )
          .toBe(true);
      }
      if (shown.layer.home === "live") {
        expect
          .soft(copperFirst.length, `copper pixels at frame 1, ${at}`)
          .toBeGreaterThan(0);
        expect
          .soft(
            copperFirst.filter((i) => !band[i]).length,
            `copper pixels at frame 1 away from ${seat}'s plank, ${at}`,
          )
          .toBe(0);
        expect
          .soft(copperRest.length, `copper pixels settled, ${at}`)
          .toBeGreaterThan(0);
      } else {
        expect
          .soft(
            copperFirst.length + copperRest.length,
            `copper pixels at frame 1 and settled, ${at}`,
          )
          .toBe(0);
      }
      expect
        .soft(read.draws, `the most draws in a frame, ${at}`)
        .toBeLessThanOrEqual(8);
      const tip = shown.layer.home === "live" ? TIP_TRIANGLES : 0;
      expect
        .soft(
          read.triangles,
          `the most triangles in a frame, against the default server's ${reference.triangles} plus ${tip} for the tip, ${at}`,
        )
        .toBeLessThanOrEqual(reference.triangles + tip);
      expect
        .soft(
          read.firstTriangles,
          `frame 1's triangles, against the default server's ${reference.firstTriangles} plus ${tip} for the tip, ${at}`,
        )
        .toBeLessThanOrEqual(reference.firstTriangles + tip);
      expect
        .soft(read.triangles, `triangles within the level, ${at}`)
        .toBeLessThanOrEqual(TRIANGLES_AT(size.width));
      expect.soft(read.atRest, `frames in the 2 s after rest, ${at}`).toBe(0);
      expect.soft(read.errors, `console errors, ${at}`).toEqual([]);
    }
    expect
      .soft(
        reference.atRest,
        `frames in the 2 s after rest on the default server at ${size.width}`,
      )
      .toBe(0);
  }
});

/**
 * U4's lead revision line in a state, in plain words since Jb (.crew/sprint/97/contract.md, call 2):
 * the head, goal, names clause and approval words that e2e/first-screen.ts's leadWords builds from
 * the pencil row in live and open and the newest merged row when down, and the rest line while
 * resting.
 */
const leadPartsOf = (layer: Layer) =>
  leadParts(layer.home, layer.rows[0] ?? ["(no row)"], layer.rest ?? "");

/** Everything in the foot's record painted in `accent` (copperOnHome's properties), as text. */
function footCopper(page: Page, accent: number[], selector = FOOT_RECORD) {
  return page.evaluate(
    ({ selector, target }) => {
      const rgba = (
        window as Window & { __rgba?: (c: string) => number[] | null }
      ).__rgba;
      if (!rgba) return ["no __rgba"];
      const same = (value: string) =>
        Boolean(
          rgba(value)?.every(
            (v, i) => Math.abs(v - (target[i] ?? -9)) <= (i < 3 ? 1 : 0.02),
          ),
        );
      const record = document.querySelector(selector);
      const hits: string[] = [];
      for (const el of record
        ? [record, ...record.querySelectorAll("*")]
        : []) {
        if (el.getClientRects().length === 0) continue;
        // Since sprint 133 a hidden but laid-out element (the face's other form) paints nothing.
        if (
          !el.checkVisibility({
            visibilityProperty: true,
            opacityProperty: true,
          })
        )
          continue;
        for (const pseudo of [null, "::before", "::after"] as const) {
          const s = getComputedStyle(el, pseudo);
          if (pseudo && ["none", "normal"].includes(s.content)) continue;
          const painted: [string, string, boolean][] = [
            ["color", s.color, true],
            ["background-color", s.backgroundColor, true],
            ...(["Top", "Right", "Bottom", "Left"] as const).map(
              (side) =>
                [
                  `border-${side.toLowerCase()}-color`,
                  s[`border${side}Color`],
                  s[`border${side}Style`] !== "none" &&
                    Number.parseFloat(s[`border${side}Width`]) > 0,
                ] as [string, string, boolean],
            ),
            [
              "text-decoration-color",
              s.textDecorationColor,
              s.textDecorationLine !== "none",
            ],
            ["fill", s.fill, el instanceof SVGElement && s.fill !== "none"],
            [
              "stroke",
              s.stroke,
              el instanceof SVGElement && s.stroke !== "none",
            ],
          ];
          for (const [property, value, on] of painted)
            if (on && same(value))
              hits.push(
                `<${el.tagName.toLowerCase()}>${pseudo ?? ""} "${(el.textContent ?? "").trim().slice(0, 24)}" ${property}`,
              );
        }
      }
      return hits;
    },
    { selector, target: accent },
  );
}

/** The face on `/`, whose shown form carries live's copper in the column and split forms since Vb. */
const FACE = "main > [data-plan] [data-plank-face]";

/**
 * Sprint 133 (Vb, decision 5): in the band's column and split forms the foot's lead line leaves in
 * every state and rule 1 is the foot's first line. The form as the page computes it (FS3's
 * --band-form, 1280 x 680 being a column too); whether the lead line shows; and the foot's lines as
 * seen, each marked when it is rule 1's foot form.
 */
function footForm(page: Page) {
  return page.evaluate(() => {
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const wide = document.querySelector("main > [data-plan] > .plan-wide");
    const form = wide
      ? getComputedStyle(wide).getPropertyValue("--band-form").trim()
      : "";
    const record = document.querySelector("[data-foot-record]");
    const lines = [...(record?.querySelectorAll("p") ?? [])]
      .filter(shown)
      .map((p) => ({
        top: p.getBoundingClientRect().top,
        keel: p.matches('[data-keel-words][data-keel-form="foot"]'),
        count: p.matches("[data-foot-count]"),
      }))
      .sort((a, b) => a.top - b.top);
    return {
      form,
      leadShown: [...document.querySelectorAll("[data-foot-lead]")].some(shown),
      lines: lines.map((l) =>
        l.keel ? "rule 1" : l.count ? "count" : "other",
      ),
    };
  });
}

/** The foot's record's text with scripts off, from a fresh context at 1440 x 900. */
async function footWithoutScripts(browser: Browser, shown: Shown) {
  const context = await browser.newContext({
    baseURL: test.info().project.use.baseURL,
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  await page.goto(`${shown.base}/`);
  const read = await page.evaluate((selector) => {
    const found = document.querySelectorAll(selector);
    return {
      records: found.length,
      text: (found[0]?.textContent ?? "").replace(/\s+/g, " ").trim(),
    };
  }, FOOT_RECORD);
  await context.close();
  return read;
}

/** U4's windows, where the foot's record is wholly in the first window in every state. */
const FOOT_WINDOWS = [
  [1440, 900],
  [1366, 625],
  [1280, 680],
  [1024, 768],
] as const;

test("B4.22 the first screen in every state (U4, the crew's record one line at the foot): B1.1's assertions on the live, open and resting fixtures at 1440 x 900 (with the foot's record) and 390 x 844, both schemes; the resting fixture's contact links inside at 1024 x 768; at 1440 x 900 the foot's lead line in that state (the pencil row in live and open, the rest line in resting) wholly inside the viewport; on the default server and the three fixtures at 1440 x 900, 1366 x 625, 1280 x 680 and 1024 x 768, one [data-foot-record] wholly inside, holding N sprints merged by AI agents Ruslan directs: G on the checks alone, O on his own call. (N the Log's count, G and O its Gate and Owner), one link to /log and the lead revision line (the newest merged row when down) with its head, goal, names and how it merged in plain words, in order, copper in it only while live, and the same text with scripts off; since Vb (sprint 133, decision 5) in the band's column and split forms (--band-form: 1366 x 625, 1280 x 680 and 1024 x 768) the lead line shows nowhere, the foot's lines are rule 1 ([data-keel-words][data-keel-form=foot]) then the count, the foot has no copper, and live's copper is in the face's shown form", async ({
  page,
  crew,
  browser,
}) => {
  test.setTimeout(360_000);
  for (const shown of [
    await homeOn(crew, "home-live"),
    await homeOn(crew, "home-open"),
    await homeOn(crew, "home-resting"),
  ]) {
    for (const scheme of SCHEMES) {
      await page.emulateMedia({ colorScheme: scheme });
      if (shown.layer.home === "resting") {
        // Iris measured 9.9 px to spare at 1024 x 768 with the rest line.
        await openHome(page, shown, 1024, 768);
        const found = await firstScreen(page);
        expect
          .soft(
            found.items
              .filter((item) => item.what.startsWith("the title block's link"))
              .filter(({ box }) => !insideViewport(box, found.viewport))
              .map(({ what, box }) => `${what}: ${JSON.stringify(box)}`),
            `contact links not wholly inside the first viewport on ${shown.where} at 1024 x 768, ${scheme}`,
          )
          .toEqual([]);
      }
      for (const [width, height, withFoot] of [
        [1440, 900, true],
        [390, 844, false],
      ] as const) {
        await openHome(page, shown, width, height);
        const where = `${shown.where} at ${width} x ${height}, ${scheme}`;
        const found = await firstScreen(page);
        const foot = await footRecord(
          page,
          countLine(MERGED),
          leadPartsOf(shown.layer),
        );
        const checked = withFoot
          ? [...found.items, { what: FOOT_RECORD, box: foot.box }]
          : found.items;
        if (withFoot)
          expect.soft(foot.records, `${FOOT_RECORD}s on ${where}`).toBe(1);
        expect
          .soft(
            checked
              .filter(({ box }) => !insideViewport(box, found.viewport))
              .map(({ what, box }) => `${what}: ${JSON.stringify(box)}`),
            `not wholly inside the first viewport on ${where}`,
          )
          .toEqual([]);
        const sizes = await textSizes(page);
        expect(sizes.h1, `the h1's font size on ${where}`).toBeGreaterThan(0);
        expect
          .soft(
            sizes.others.filter(({ size }) => size >= sizes.h1),
            `text as large as the h1 (${sizes.h1} px) on ${where}`,
          )
          .toEqual([]);
        if (withFoot) {
          const layerBox = foot.lead?.box ?? null;
          expect
            .soft(
              insideViewport(layerBox, found.viewport),
              `the foot's lead line (${shown.layer.home === "resting" ? "the rest line" : "the pencil row"}) wholly inside the first viewport on ${where}: ${JSON.stringify(layerBox)}`,
            )
            .toBe(true);
        }
      }
    }
  }

  // U4 on the default server (down) and the three fixtures, light, at its four windows.
  await page.emulateMedia({ colorScheme: "light" });
  for (const shown of [
    DEFAULT,
    await homeOn(crew, "home-live"),
    await homeOn(crew, "home-open"),
    await homeOn(crew, "home-resting"),
  ]) {
    const parts = leadPartsOf(shown.layer);
    let on = "";
    for (const [width, height] of FOOT_WINDOWS) {
      await openHome(page, shown, width, height);
      const where = `${shown.where} at ${width} x ${height}`;
      const foot = await footRecord(page, countLine(MERGED), parts);
      // Sprint 133 (Vb, decision 5): in the column and split forms the lead line leaves the foot
      // in every state, rule 1 is its first line and the count its second, and the face carries
      // live's copper ("drawing now"'s place); the wide form's clauses are unchanged.
      const layout = await footForm(page);
      const narrow = layout.form === "column" || layout.form === "split";
      on = foot.text;
      expect.soft(foot.records, `${FOOT_RECORD}s on ${where}`).toBe(1);
      if (narrow) {
        expect
          .soft(
            layout.leadShown,
            `the lead line shown in the ${layout.form} form on ${where}`,
          )
          .toBe(false);
        expect
          .soft(
            layout.lines.slice(0, 2),
            `the foot's lines in the ${layout.form} form on ${where}`,
          )
          .toEqual(["rule 1", "count"]);
      }
      expect
        .soft(
          [
            { what: FOOT_RECORD, box: foot.box },
            {
              what: `its count line, "${countLine(MERGED)}"`,
              box: foot.count?.box ?? null,
            },
            ...(narrow
              ? []
              : [
                  {
                    what: `its lead line, ${JSON.stringify(parts)}`,
                    box: foot.lead?.box ?? null,
                  },
                ]),
          ]
            .filter(({ box }) => !insideViewport(box, foot.viewport))
            .map(({ what, box }) => `${what}: ${JSON.stringify(box)}`),
          `the foot's parts not wholly inside the first window on ${where} (its text: "${foot.text}")`,
        )
        .toEqual([]);
      expect
        .soft(
          foot.logLinks.length,
          `links to /log in ${FOOT_RECORD} on ${where}`,
        )
        .toBe(1);
      const accent = await accentOf(page);
      const copper = await footCopper(page, accent);
      if (narrow) {
        expect.soft(copper, `copper in ${FOOT_RECORD} on ${where}`).toEqual([]);
        const face = await footCopper(page, accent, FACE);
        if (shown.layer.home === "live")
          expect
            .soft(
              face.length,
              `copper in the face's shown form on ${where} (${layout.form})`,
            )
            .toBeGreaterThan(0);
        else
          expect
            .soft(face, `copper in the face on ${where} (${layout.form})`)
            .toEqual([]);
      } else if (shown.layer.home === "live")
        expect
          .soft(copper.length, `copper in the foot's lead line on ${where}`)
          .toBeGreaterThan(0);
      else
        expect.soft(copper, `copper in ${FOOT_RECORD} on ${where}`).toEqual([]);
    }
    const off = await footWithoutScripts(browser, shown);
    expect
      .soft(
        off,
        `${FOOT_RECORD} with scripts off on ${shown.where}, against on`,
      )
      .toEqual({ records: 1, text: on });
  }
});

/**
 * Every script `/` fetches (path and decoded bytes), with WebGL refused or on, and each body's gzip
 * -9 bytes by path (B4.23's chunk, B3.6's method).
 */
async function scriptsOf(browser: Browser, base: string, refuse: boolean) {
  const context = await browser.newContext({
    baseURL: test.info().project.use.baseURL,
  });
  if (refuse) await context.addInitScript(refuseWebGl);
  const page = await context.newPage();
  const bodies: Promise<[string, number]>[] = [];
  const gzip = new Map<string, number>();
  page.on("response", (response) => {
    if (response.request().resourceType() !== "script") return;
    bodies.push(
      response.body().then(
        (b) => {
          const path = new URL(response.url()).pathname;
          gzip.set(path, gzipSync(b, { level: 9 }).length);
          return [path, b.length] as [string, number];
        },
        () =>
          [new URL(response.url()).pathname, Number.NaN] as [string, number],
      ),
    );
  });
  const response = await page.goto(`${base}/`);
  await page.evaluate(() => new Promise((done) => setTimeout(done, 1500)));
  const list = (await Promise.all(bodies)).sort((a, b) =>
    a[0].localeCompare(b[0]),
  );
  await context.close();
  return { status: response?.status(), list, gzip };
}

/**
 * The milestone's chunk budget ("Drawing now", .crew/sprint/110/plan.md; .crew/sprint/112/contract.md,
 * "Budgets"): the 3D chunk at most 4 KB gzip -9 over its size before the milestone, 180,954 B (G7's
 * GA_BASE_CHUNK); since Gb carries the poll in the chunk by design, B4.23's "the same 3D chunk"
 * became this (sprint 112, for Lens). Gb's own share is 2,423 B of it (decisions.md 8, 11, 15
 * and 16: about 225 B of it are the ghost solver's fix for this sprint's seat, carried on Gb's
 * share), over main's chunk at Gb's base (33aa863), B4.23's own read. Since Gc (sprint 113) the
 * per-sprint pin is Gc's: at most 600 B (decision 18's ceiling; 500 until the seat-1.0 fix) over main's chunk at Gc's base (aef657b, Gb's 181,790 plus
 * its 2,423), the share Atlas set so Gd keeps the milestone's rest (.crew/sprint/113/decisions.md).
 * Since Gd (sprint 114) the per-sprint pin is Gd's: at most 239 B, the milestone's last (contract
 * check 5: 4,096 less the 3,857 spent), over main's chunk at Gd's base (f1a494c, Gc's 184,213 plus
 * its 598; Pixel's and B4.23's own read, 184,811 B).
 */
/**
 * Sprint 120 (Hb2, .crew/sprint/120/contract.md "Budgets"; decisions.md 4, as G7's): Hb2's 768 B
 * for the walk lives in the chunk by design, as Gc's and Gd's did, and Ha's and Hb1's growth had
 * left both clauses 7 B on dbd4715 (185,043 B: +4,089 over the milestone's base, +232 over Gd's).
 * So each takes Hb2's share; G7 holds Hb2's own +768 B over Hb1's 185,043.
 */
const HB2_SHARE = 768;
/**
 * Sprint 121 (Hc, .crew/sprint/121/contract.md "Budgets"; decision 10): the unloft lives in the chunk
 * by design, and on f971967 (185,722 B, G7's read in CI) both clauses had 96 B left. So each takes
 * Hc's share as built: G7's read of Pixel's final head, 189,584 B on 0687aa3, +3,862 (G7's
 * HC_CHUNK_SHARE; decision 10 lets Hc pass the plan's 2,334, decision 12 adds fix round 1's 96 B,
 * decision 13 fix round 2's 45 and decision 14's seatless open 35).
 */
const HC_SHARE = 189_584 - 185_722;
const MILESTONE_BASE_CHUNK = 180_954;
/**
 * Sprint 124 (La, .crew/sprint/124/contract.md "Budgets"): the loft's growth and the canvas clipped
 * to the band live in the chunk by design, and with Pixel's fixes the chunk reads 190,197 B on the
 * sprint head 6dcc3d9, +612 over main's 189,585 (G7's LA_CHUNK_SHARE, Atlas's pin), and after the fix
 * round 190,302 B on 558c121, +717 (G7's re-read there): both clauses below take La's share, as
 * each took Hc's.
 */
const LA_SHARE = 717;
/**
 * Sprint 125 (Lb's makers): G7's LB_CHUNK_SHARE, as built on c3455b4 (191,007 B over La's 190,302 B),
 * and after the fix round on 3beff6b (191,106 B, +804), re-read as La's was.
 */
const LB_SHARE = 804;
/**
 * Sprint 127 (Lb3, the walk on phones; .crew/sprint/127/contract.md "Budgets", at most +1,536 B gzip
 * over sprint 126's 190,781 B): the walk and the phone's fade live in the chunk by design
 * (lib/model/mount.ts). As built on the integrated head 6e490d1 this read is 191,258 B, +477, and
 * G7's LB3_CHUNK_SHARE agrees; both clauses below take it, as each took Lb's. Sprint 126 added none.
 */
const LB3_SHARE = 191_258 - 190_781;
/**
 * Sprint 128 (Lc, the card in light; .crew/sprint/128/contract.md "Budgets", decision 4): the seam
 * light and the film shadow's ends live in the chunk by design; both clauses take the contract's
 * +800 B (Pixel built +627 on bf1eb95), as each took Lb3's.
 */
const LC_SHARE = 800;
/**
 * Sprint 129 (Ld, the settled frame's arrival; .crew/sprint/129/contract.md "Budgets", decision 4,
 * "B4.23 and G7 take Ld's share"): the loft's first-frame clock and the fade from a frame in motion
 * live in the chunk by design; both clauses take the contract's +950 B, as each took Lc's.
 */
const LD_SHARE = 950;
/**
 * Sprint 132 (Va, the title; decision 17): the title's swap and Pixel's stern lead over the sheer
 * live in the chunk by design; both clauses take Va's share as built, G7's VA_CHUNK_SHARE (193,136 B
 * on 59589bc over Va's base's 192,661 B in CI), as each took Ld's.
 */
const VA_SHARE = 193_136 - 192_661;
/**
 * Sprint 133 (Vb, the keel; .crew/sprint/133/contract.md "Budgets"): the keel's mesh lives in the
 * chunk by design; both clauses take the contract's +1,200 B, as each took Va's (G7's VB_CHUNK_SHARE).
 */
const VB_SHARE = 1200;
const MILESTONE_BUDGET =
  4096 +
  HB2_SHARE +
  HC_SHARE +
  LA_SHARE +
  LB_SHARE +
  LB3_SHARE +
  LC_SHARE +
  LD_SHARE +
  VA_SHARE +
  VB_SHARE;
const GD_BASE_CHUNK = 184_811;
const GD_BUDGET =
  239 +
  HB2_SHARE +
  HC_SHARE +
  LA_SHARE +
  LB_SHARE +
  LB3_SHARE +
  LC_SHARE +
  LD_SHARE +
  VA_SHARE +
  VB_SHARE;

/** B4.23's chunk: the scripts `on` fetched beyond the paths fetched with WebGL refused, gzip -9. */
function chunkWithin(
  on: Awaited<ReturnType<typeof scriptsOf>>,
  refused: ReadonlySet<string>,
) {
  const chunk = on.list
    .map(([path]) => path)
    .filter((path) => !refused.has(path));
  const bytes = chunk.reduce(
    (n, path) => n + (on.gzip.get(path) ?? Number.NaN),
    0,
  );
  note(
    test.info(),
    "B4.23 chunk",
    `${chunk.map((path) => `${path} ${on.gzip.get(path)} B`).join("; ")}: ${bytes} B gzip -9, ${bytes - MILESTONE_BASE_CHUNK} B over the milestone's base, ${bytes - GD_BASE_CHUNK} B over Gd's base`,
  );
  expect
    .soft(chunk.length, "script files / fetches with WebGL on beyond refused")
    .toBeGreaterThan(0);
  expect
    .soft(
      chunk.filter((path) => !on.gzip.has(path)),
      "chunk files whose body was never read (no gzip size)",
    )
    .toEqual([]);
  expect
    .soft(
      bytes - MILESTONE_BASE_CHUNK,
      `the 3D chunk's growth over the milestone's base, ${MILESTONE_BASE_CHUNK} B, gzip -9 bytes (live site, WebGL on)`,
    )
    .toBeLessThanOrEqual(MILESTONE_BUDGET);
  expect
    .soft(
      bytes - GD_BASE_CHUNK,
      `the 3D chunk's growth over main's at Gd's base, ${GD_BASE_CHUNK} B, gzip -9 bytes (live site, WebGL on)`,
    )
    .toBeLessThanOrEqual(GD_BUDGET);
}

test(`B4.23 server-rendered, no new client code: on the live fixture with scripts off the HTML holds the pencil row, the pencil planks, the tips and the pencil plank's face ([data-plank-face=live], sprint 118, where Ga's label stood: no [data-pen] or [data-pen-leader]) and the phone strip as with them on, and the rest line, the newest plank's face at rest and the strip on the resting fixture; with WebGL refused and with it on / requests the default server's script files by path with the same bytes (no new client code in the live state), and with WebGL on the 3D chunk (the scripts fetched with WebGL on less those fetched with it refused, gzip -9) within the milestone's +${MILESTONE_BUDGET} B over ${MILESTONE_BASE_CHUNK} B, Gd's share at most +${GD_BUDGET} B over main's ${GD_BASE_CHUNK} B`, async ({
  page,
  browser,
  crew,
}) => {
  test.setTimeout(240_000);
  const live = await homeOn(crew, "home-live");
  const resting = await homeOn(crew, "home-resting");
  for (const shown of [live, resting]) {
    const off = await withoutScripts(browser, shown);
    await openHome(page, shown);
    const on = await page.evaluate(
      (selectors) =>
        Object.fromEntries(
          selectors.map((s) => [s, document.querySelectorAll(s).length]),
        ),
      Object.keys(off.hooks),
    );
    expect
      .soft(
        off.hooks,
        `the layer's hooks with scripts off against on, ${shown.where}`,
      )
      .toEqual(on);
    const want =
      shown.layer.home === "live"
        ? {
            "tr[data-pencil]": 1,
            "tr[data-live]": 1,
            "path[data-plank][data-pencil]": 2,
            "path[data-plank][data-live]": 2,
            "[data-tip]": 2,
            "[data-pen]": 0,
            "[data-pen-leader]": 0,
            '[data-plank-face="live"]': 1,
            "p[data-plank-strip]": 1,
          }
        : {
            "p[data-rest]": 1,
            "[data-pen]": 0,
            '[data-plank-face="rest"]': 1,
            "p[data-plank-strip]": 1,
          };
    expect
      .soft(off.hooks, `the layer in the HTML with scripts off, ${shown.where}`)
      .toEqual(expect.objectContaining(want));
  }
  let refusedPaths = new Set<string>();
  for (const refuse of [true, false]) {
    const reference = await scriptsOf(browser, "", refuse);
    const fixture = await scriptsOf(browser, live.base, refuse);
    expect(reference.status, "status of / on the default server").toBe(200);
    expect
      .soft(
        fixture.list,
        `script files and decoded bytes on / of the live site against the default server's, WebGL ${refuse ? "refused" : "on"}`,
      )
      .toEqual(reference.list);
    // With WebGL on, both servers carry the chunk and its poll; the milestone's budget holds it.
    if (refuse) refusedPaths = new Set(fixture.list.map(([path]) => path));
    else chunkWithin(fixture, refusedPaths);
  }
});

test("B4.24 the sweeps, on the layer: on the live and resting fixtures in both schemes, axe with the strict tags at 1440 and 390, every text in a token, text contrast, no overflow at 320 or 390, the /crew link at least 24 x 24 and reached by Tab right after the key plan's last link (after the title block's Contact links) and the foot's link to /log, and before the key's /crew#keel, then the Log link, with one 2 px ink ring 2 px out, and nothing animating at load, 2 s later or after a scroll to the bottom and back", async ({
  page,
  crew,
}) => {
  test.setTimeout(300_000);
  await openHome(page, DEFAULT);
  const animationsToday = await page.evaluate(
    () => document.getAnimations().length,
  );
  for (const shown of [
    await homeOn(crew, "home-live"),
    await homeOn(crew, "home-resting"),
  ]) {
    const isLive = shown.layer.home === "live";
    for (const scheme of SCHEMES) {
      await page.emulateMedia({ colorScheme: scheme });
      for (const width of [1440, 390]) {
        const at = `${shown.where} at ${width}, ${scheme}`;
        await openHome(page, shown, width);
        const results = await new AxeBuilder({ page })
          .withTags(AXE_TAGS)
          .analyze();
        expect
          .soft(
            results.violations.map((v) => ({
              rule: v.id,
              targets: v.nodes.map((n) => n.target.join(" ")),
            })),
            `axe on ${at}`,
          )
          .toEqual([]);
        const { tokenColors, tokenSizes, texts } = await textStyles(page);
        expect
          .soft(
            texts
              .filter(
                (t) =>
                  !tokenColors.includes(t.color) ||
                  !tokenSizes.includes(t.fontSize),
              )
              .map((t) => `${t.element}: ${t.color}, ${t.fontSize}`),
            `text not in a token on ${at}`,
          )
          .toEqual([]);
        expect
          .soft(
            (await textContrast(page))
              .filter((t) => t.ratio < t.floor - 0.005)
              .map(
                (t) => `${t.text}: ${t.ratio.toFixed(2)}:1 (floor ${t.floor})`,
              ),
            `text under its contrast floor on ${at}`,
          )
          .toEqual([]);
        if (isLive) {
          const target = await page.evaluate(() => {
            const a = document.querySelector("tr[data-pencil] a[href='/crew']");
            const r = a?.getBoundingClientRect();
            return r ? { width: r.width, height: r.height } : null;
          });
          expect
            .soft(
              Boolean(target && target.width >= 24 && target.height >= 24),
              `the /crew link's box ${JSON.stringify(target)} at least 24 x 24 on ${at}`,
            )
            .toBe(true);
        }
      }
      for (const width of [320, 390]) {
        await openHome(page, shown, width, 844);
        // The innermost elements past the viewport's right edge, for the failure's message.
        const past = await page.evaluate(() => {
          const cw = document.documentElement.clientWidth;
          return [...document.body.querySelectorAll("*")]
            .filter((el) => {
              const r = el.getBoundingClientRect();
              return (
                r.width > 0 &&
                r.right > cw + 0.5 &&
                ![...el.children].some(
                  (c) => c.getBoundingClientRect().right > cw + 0.5,
                )
              );
            })
            .slice(0, 6)
            .map(
              (el) =>
                `<${el.tagName.toLowerCase()} class="${el.getAttribute("class") ?? ""}"> "${(el.textContent ?? "").trim().slice(0, 30)}" to ${el.getBoundingClientRect().right.toFixed(1)}`,
            );
        });
        expect
          .soft(
            await horizontalOverflow(page),
            `overflow on ${shown.where} at ${width}, ${scheme}: ${past.join("; ")}`,
          )
          .toBe(0);
      }

      // Tab: the title block's Contact links, then the /crew link, then the Log link.
      await openHome(page, shown);
      const ink = await page.evaluate(() => {
        const probe = document.createElement("span");
        probe.style.color = "var(--foreground)";
        document.body.append(probe);
        const value = getComputedStyle(probe).color;
        probe.remove();
        return value;
      });
      const stops: { href: string; ring: string; rings: number }[] = [];
      const total = await page.locator("a[href], button").count();
      for (let i = 0; i < total + 1; i++) {
        await page.keyboard.press("Tab");
        await settled(page);
        const at = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return null;
          const s = getComputedStyle(el);
          return {
            href: el.getAttribute("href") ?? `<${el.tagName.toLowerCase()}>`,
            ring: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor} ${s.outlineOffset}`,
            rings: [el, ...el.querySelectorAll("*")].filter((c) => {
              const cs = getComputedStyle(c);
              return (
                cs.outlineStyle !== "none" &&
                Number.parseFloat(cs.outlineWidth) > 0
              );
            }).length,
          };
        });
        if (!at) break;
        stops.push(at);
      }
      const hrefs = stops.map((s) => s.href);
      const contact = profile.links.map((l) => l.href);
      const lastContact = Math.max(...contact.map((h) => hrefs.indexOf(h)));
      // Sprint 88 (Gb, .crew/sprint/88/contract.md, G12): the key plan's five system links follow
      // the Contact links, so the layer's stops come right after its last one.
      // Sprint 124 (La, .crew/sprint/124/contract.md, check 7): fit 1 opens to every height from
      // 1280, so at 1440 x 900 the notes stand in the key plan's rows (e2e/notes.ts placementAt),
      // each system's link followed by its note's, as production's 1440 x 899 has them.
      const size = page.viewportSize() ?? { width: 0, height: 0 };
      const inRows = placementAt(size.width, size.height) === "rows";
      const systems = caseStudies.flatMap((study) =>
        inRows
          ? [`/work/${study.slug}`, noteHref(study.slug)]
          : [`/work/${study.slug}`],
      );
      expect
        .soft(
          hrefs.slice(lastContact + 1, lastContact + 1 + systems.length),
          `the key plan's links right after the Contact links on ${shown.where}, ${scheme}`,
        )
        .toEqual(systems);
      const lastSystem = lastContact + systems.length;
      // Sprint 119 (Hb1, X5; decisions.md 4): from 1024 the door to the shown plank's face, a link
      // to #<n>, comes right after the systems and before the foot's link.
      expect
        .soft(
          hrefs[lastSystem + 1] ?? "",
          `the door (#<n>) right after the key plan's last link on ${shown.where}, ${scheme}: ${hrefs.join(" ")}`,
        )
        .toMatch(/^#\d+$/);
      // Sprint 92 (Ua, .crew/sprint/92/decisions.md): the foot's record's one link, to the Log, comes
      // right after the systems (since sprint 119, after the door), before the revision block.
      const footAt = lastSystem + 2;
      expect
        .soft(
          hrefs[footAt],
          `the foot's link to /log right after the door on ${shown.where}, ${scheme}: ${hrefs.join(" ")}`,
        )
        .toBe("/log");
      // The revision block's Log link: the first /log after the foot's (the bar has one too).
      const log = hrefs.indexOf("/log", footAt + 1);
      // Sprint 48 (K9): the key's "his rules", after the table and so after the pencil row's /crew
      // link, and right before the Log link; on / it is the one stop to /crew#keel.
      const keelAt = hrefs.indexOf("/crew#keel", lastSystem);
      expect
        .soft(
          hrefs.filter((h) => h === "/crew#keel").length,
          `Tab stops to /crew#keel on ${shown.where}, ${scheme}: ${hrefs.join(" ")}`,
        )
        .toBe(1);
      if (isLive) {
        const crewAt = hrefs.indexOf("/crew", lastSystem);
        expect
          .soft(
            [crewAt - lastSystem, keelAt - crewAt, log - keelAt],
            `the /crew link's place in the Tab order on ${shown.where}, ${scheme}: ${hrefs.join(" ")}`,
          )
          .toEqual([3, 1, 1]);
        const stop = stops[crewAt];
        expect
          .soft(
            stop ? [stop.rings, stop.ring] : null,
            `the /crew link's ring on ${shown.where}, ${scheme}`,
          )
          .toEqual([1, `solid 2px ${ink} 2px`]);
      } else {
        expect
          .soft(
            [keelAt - lastSystem, log - keelAt],
            `the key's link, then the Log link, right after the foot's link after the key plan's last link on ${shown.where}, ${scheme}: ${hrefs.join(" ")}`,
          )
          .toEqual([3, 1]);
      }

      // Nothing animates: at load, 2 s later, and after a scroll to the bottom and back.
      await openHome(page, shown);
      const running = () =>
        page.evaluate(() =>
          document
            .getAnimations()
            .filter((a) => a.playState === "running")
            .map((a) => {
              const target = (a.effect as KeyframeEffect | null)?.target;
              return `${a.constructor.name} on <${target?.tagName.toLowerCase() ?? "?"}${target?.getAttribute("class") ? ` class="${target.getAttribute("class")}"` : ""}>`;
            }),
        );
      const atLoad = await running();
      await page.evaluate(() => new Promise((done) => setTimeout(done, 2000)));
      const later = await running();
      await page.evaluate(() =>
        scrollTo(0, document.documentElement.scrollHeight),
      );
      await page.evaluate(() => new Promise((done) => setTimeout(done, 300)));
      await page.evaluate(() => scrollTo(0, 0));
      await page.evaluate(() => new Promise((done) => setTimeout(done, 300)));
      const scrolled = await running();
      expect
        .soft(
          { atLoad, later, scrolled },
          `running animations on ${shown.where}, ${scheme} (the default server has ${animationsToday} animations at load)`,
        )
        .toEqual({ atLoad: [], later: [], scrolled: [] });
    }
  }
});

test("B4.32 a blank goal is no goal: on B4.16's quiet site, its goal three spaces, /api/crew's run.goal is null, /crew's chip shows 31 and no .crew-goal, and /'s pencil row link reads In progress and is at least 24 px tall", async ({
  page,
  crew,
  request,
}) => {
  test.setTimeout(150_000);
  const quiet = await homeOn(crew, "home-quiet", QUIET);
  expect(
    (crew.feed.body("home-quiet").current as Record<string, unknown>).goal,
    "the quiet site's feed goal",
  ).toBe("   ");
  const answer = await request.get(`${quiet.base}/api/crew`);
  const body = (await answer.json().catch(() => null)) as {
    run?: { goal?: unknown } | null;
  } | null;
  expect
    .soft(
      [answer.status(), body?.run ? body.run.goal : "(no run)"],
      "/api/crew's status and run.goal on the quiet site",
    )
    .toEqual([200, null]);

  await page.setViewportSize({ width: 1440, height: 900 });
  const response = await page.goto(`${quiet.base}/crew`);
  expect(response?.status(), "status of /crew on the quiet site").toBe(200);
  const chip = await page.evaluate(() => ({
    text: (document.querySelector("[data-chip]")?.textContent ?? "")
      .replace(/\s+/g, " ")
      .trim(),
    goals: document.querySelectorAll("[data-chip] .crew-goal").length,
  }));
  expect
    .soft(chip, "/crew's chip on the quiet site: the number, no .crew-goal")
    .toEqual({ text: "31", goals: 0 });

  await openHome(page, quiet);
  const link = await page
    .locator("tr[data-pencil] a[href='/crew']")
    .first()
    .evaluate((a) => ({
      text: (a.textContent ?? "").replace(/\s+/g, " ").trim(),
      height: a.getBoundingClientRect().height,
    }))
    .catch(() => null);
  expect
    .soft(link?.text, "/'s pencil row link on the quiet site")
    .toBe("In progress");
  expect
    .soft(link?.height ?? 0, "/'s pencil row link's height on the quiet site")
    .toBeGreaterThanOrEqual(24);
});
