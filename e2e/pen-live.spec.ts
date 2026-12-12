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
import { resolveColors } from "./helpers";
import { note, pause } from "./model";
import {
  bandRead,
  HULL_3D,
  hullInk,
  leaderInk,
  leaderShape,
  line2,
  numbersRead,
  PEN,
  type Pen,
  penFor,
  penRead,
} from "./pen";
import {
  type CrewRead,
  crewRead,
  labelHooks,
  liveMarks,
  openPen,
  PEN_AS,
  type PenLive,
  type PenOptions,
  type Reply,
  type Still,
  servedAsOf,
  stillRead,
} from "./pen-live";
import { refuseWebGl } from "./webgl";
import { at } from "./window";

// Sprint 112, Gb: live while you look (.crew/sprint/112/contract.md, checks 1 to 5, written before
// the build, with Atlas's amendments in decisions.md 6 and 7). A visitor reading / while the crew
// works sees the pen's words (Ga's label from 1024 and the crew line below it) change in place
// about every 30 s, and / go back to today's resting words when the run ends.
//
// The oracle is Ga's, e2e/pen.ts (penFor: the contract's rule in this suite's own lines over a feed
// answer), so the words a swap must show come from the rule, never from the page. The harness is
// e2e/pen-live.ts: B3's harness in Full with WebGL, Playwright's clock paused at rest and stepped a
// 30 s tick at a time, `/api/crew` answered by `page.route` from the feed fixtures (crew-live's
// toAnswer of feedOf), each request stamped with the page's clock.
//
// The hooks are Ga's ([data-pen] and its data-pen state, [data-pen-leader], p[data-crew-line] with
// data-at-work and its aria-hidden dot) and one Gb adds, named by Atlas (decisions.md 6):
// `data-pen-as` on [data-pen], the served answer's asOf in epoch seconds. A polled answer carries
// no asOf (B4.25), so its clock is the browser's on arrival: line 2 after a swap reads the page's
// clock at the answer, HH:MM UTC, as the page stamps its own clock when it calls fetch
// (e2e/pen-live.ts).
//
// The served render is the feed harness's (e2e/crew-feed.ts): B4's kept `home-live` and
// `home-resting` sites, and the suite's own server, which is down.

test.describe.configure({ mode: "default" });
test.skip(
  Boolean(process.env.PLAYWRIGHT_BASE_URL),
  "PLAYWRIGHT_BASE_URL is set: these checks need this checkout's build, served without a feed (the down state) and from copies pointed at the fixture server",
);

const TICK = 30_000;
/** Ten fake minutes of ticks. */
const TEN_MINUTES = 20;
const STALE_MS = 10 * 60_000;
/** From this width the label shows; below it the crew line names who is at work. */
const LABEL_FROM = 1024;
/** Boxes that must not move, to this, px. */
const STILL = 0.5;
/** The pencil row's goal link, which a swap must not take focus from. */
const GOAL = "tr[data-pencil] .rev-goal";
/** Clear of the hull and the plank numbers, as L2 reads it. */
const CLEAR = 4;
/** The leader starts on the rider's dot, the pencil's number's centre, to this, px. */
const RIDER = 1;
/** The frames run to let the rider set the number where the 3D dot is: 100 ms, six frames. */
const RIDER_FRAMES = 100;
/** Ga's slide: whole steps of 12 px, up to 160 px (L2's STEP and MAX_SLIDE). */
const SLIDE_STEP = 12;
const MAX_SLIDE = 160;
/** Ga's foot: from the elbow toward the words, px. */
const FOOT = 8;

// The answers the route gives, each a feed answer the oracle reads (FIXTURE_STUDIO's origin):
// - A, the live fixture as the home-live site serves it: Atlas first at work, three names.
// - B, another agent and another line on the same run: now names Iris, who is at work with Atlas.
// - OPEN, the same run waiting on the owner (health's line; the crew line keeps today's words).
// - RESTING and DOWN, the run over and the feed down: today's words.
const A = () => feedOf("live");
const B = () =>
  feedOf("live", {
    current: {
      now: "Iris is cropping the 1440 frame for the canvas.",
      roles: [
        { role: "lead", state: "working", line: "Briefing Probe on the poll" },
        { role: "engineer", state: "done", line: "Built the label" },
        {
          role: "design-director",
          state: "working",
          line: "Crop the 1440 frame for the canvas",
        },
      ],
    },
  });
const OPEN = () =>
  feedOf("live", {
    current: {
      live: false,
      now: null,
      health: {
        state: "waiting",
        label: "Waiting on the owner",
        line: "The pull request waits for the owner.",
        quote: false,
      },
    },
  });
const RESTING = () => feedOf("resting");
/**
 * The run in progress as production's is during a sprint: unmerged (999, another repository's PR),
 * so its pencil is on the next seat, where the 3D dot rides off the 2D's at 1440 and the rider's
 * offset shows (decisions.md 11, Iris's read: the open leader slanting from x 720 to 710).
 */
const NEXT = { sprint: 999 };
const LIVE_NEXT = () => feedOf("live", { current: NEXT });
const OPEN_NEXT = () =>
  feedOf("live", {
    current: {
      ...NEXT,
      live: false,
      now: null,
      health: {
        state: "waiting",
        label: "Waiting on the owner",
        line: "The pull request waits for the owner.",
        quote: false,
      },
    },
  });
const routed = (feed: unknown): Reply => ({
  json: toAnswer(feed, FIXTURE_STUDIO),
});
const DOWN: Reply = { json: { version: 1, state: "down", run: null } };
const FAILING: Reply = { status: 500 };

/** The words the oracle says / shows for `feed` at `width`. */
const penOf = (feed: unknown, width: number) =>
  penFor(feed, FIXTURE_STUDIO, width);

type Site = { base: string; where: string; penAt: (width: number) => Pen };

const SITES: Record<string, Partial<Answer>> = {
  "home-live": { fixture: "live" },
  "home-resting": { fixture: "resting" },
  "pen-live-next": { fixture: "live", patch: { current: NEXT } },
  // Live with nobody at work: every role the live fixture has working, waiting.
  "pen-live-idle": {
    fixture: "live",
    patch: {
      current: {
        roles: [
          { role: "lead", state: "waiting", line: "Briefing Probe" },
          { role: "engineer", state: "done", line: "Built the label" },
          { role: "qa-engineer", state: "waiting", line: "Writes the checks" },
        ],
      },
    },
  },
};

function reach(crew: Crew, name: string) {
  return crew.once(`pen-live ${name}`, async () => {
    const site = await crew.site(name, SITES[name], true);
    const body = crew.feed.body(name);
    const origin = crew.feed.origin;
    const home = await untilHome(
      site.baseURL,
      penFor(body, origin).home,
      STATE_WAIT,
    );
    return { base: site.baseURL, body, origin, home };
  });
}

/** B4's kept site `name`, asserted to show its state on /. */
async function siteOn(crew: Crew, name: string): Promise<Site> {
  const reached = await reach(crew, name);
  const want = penFor(reached.body, reached.origin).home;
  expect(
    reached.home.seen,
    `the state / shows on the ${name} site within ${STATE_WAIT} ms`,
  ).toBe(want);
  return {
    base: reached.base,
    where: `the ${name} site`,
    penAt: (width) => penFor(reached.body, reached.origin, width),
  };
}

test.beforeAll(async () => {
  const crew = await crewOf();
  for (const name of Object.keys(SITES)) void reach(crew, name);
});

/** The served render's asOf on the page (PEN_AS), ms, or null. */
const domAsOf = (page: Page) =>
  page.evaluate((hook) => {
    const as = document.querySelector("[data-pen]")?.getAttribute(hook);
    return as ? Number(as) * 1000 : null;
  }, PEN_AS);

/**
 * Opens / on `base` in Full at `size` with the clock at the served render's asOf plus `age` (now
 * plus `age` where the render carries no PEN_AS: the head before Gb), noting which.
 */
async function openAged(
  browser: Browser,
  base: string,
  age: number,
  options: Omit<PenOptions, "start" | "first"> & { first?: Reply },
) {
  const served = base === "" ? null : await servedAsOf(base);
  const start = (served ?? Date.now()) + age;
  note(
    test.info(),
    "clock",
    `${base || "the default server"}: served ${PEN_AS} ${served === null ? "absent" : new Date(served).toISOString()}, the page's clock from ${new Date(start).toISOString()}`,
  );
  return openPen(browser, `${base}/`, {
    wait: "rest",
    first: routed(A()),
    ...options,
    start,
  });
}

/**
 * The words / shows against the oracle's `pen` at `width`: from 1024 the label's two laid-out lines
 * (line 2 at the answer's clock `t`, or unread where `t` is null: the served render's), its
 * data-pen state and the name at 600, or no label; at every width the crew line's words and
 * data-at-work, and below 1024 its dot shown only while live.
 */
async function wordsTrue(
  page: Page,
  pen: Pen,
  t: number | null,
  where: string,
  width: number,
) {
  const read = await penRead(page);
  const hooks = await labelHooks(page);
  const crew = await crewRead(page);
  if (width >= LABEL_FROM) {
    if (pen.label === null)
      expect
        .soft(read.count, `${PEN} ${where}: today's words, no label`)
        .toBe(0);
    else {
      expect.soft(read.count, `one ${PEN} ${where}`).toBe(1);
      expect.soft(hooks.state, `${PEN}'s data-pen ${where}`).toBe(pen.home);
      const lines = read.lines.map((l) => l.text);
      expect
        .soft(lines[0], `line 1 ${where} (the oracle's)`)
        .toBe(pen.label.line1);
      if (t !== null)
        expect
          .soft(
            lines[1],
            `line 2 ${where}, at the answer's clock ${Number.isFinite(t) ? new Date(t).toISOString() : "(no answer)"}`,
          )
          .toBe(
            Number.isFinite(t)
              ? line2(pen.label.sprint, t)
              : "(no answer to date it)",
          );
      expect
        .soft(
          lines.length,
          `${PEN}'s laid-out lines ${where}: ${JSON.stringify(lines)}`,
        )
        .toBe(2);
      const { name } = pen.label;
      if (name !== null)
        expect
          .soft(
            (read.lines[0]?.chars ?? [])
              .slice(0, name.length)
              .map((c) => c.weight >= 600),
            `"${name}" at 600 ${where}`,
          )
          .toEqual([...name].map(() => true));
    }
  }
  expect.soft(crew?.text, `the crew line's words ${where}`).toBe(pen.crew);
  expect
    .soft(crew?.atWork, `the crew line's data-at-work ${where}`)
    .toBe(pen.dot);
  if (width < LABEL_FROM)
    expect
      .soft(crew?.dotShown, `the crew line's dot shown ${where}`)
      .toBe(pen.dot);
}

/** The newest request's clock: the answer the page shows. */
const lastAsked = (live: PenLive) => live.asked.at(-1)?.t ?? Number.NaN;

/** Steps the clock with the route answering `reply`; the requests it drew. */
async function swapTo(live: PenLive, reply: Reply) {
  live.answer(reply);
  return live.tick(TICK);
}

/** The pencil's number, which the leader is drawn from (its ::after): its box's centre, as shown. */
function pencilNumber(page: Page) {
  return page.evaluate(() => {
    const el = [...document.querySelectorAll("[data-pen-leader]")].find(
      (e) => e.getClientRects().length > 0,
    );
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return {
      text: (el.textContent ?? "").trim(),
      centre: (r.left + r.right) / 2,
    };
  });
}

/**
 * The leader's rows' ink centres (cover 0.5 or more), painted in `token`, as L2's Full read takes
 * them, its shape, and the pencil's number it is drawn from.
 */
async function leaderRows(live: PenLive, token: "--foreground" | "--muted") {
  const ink = await leaderInk(
    live.page,
    (await resolveColors(live.page))[token]?.rgba ?? [0, 0, 0, 1],
  );
  const first = (await penRead(live.page)).lines[0];
  const shape =
    ink && first
      ? leaderShape(
          ink,
          (first.top + first.bottom) / 2,
          await numbersRead(live.page),
        )
      : null;
  const xs = (shape?.rows ?? []).filter((r) => r.cover >= 0.5).map((r) => r.x);
  const number = await pencilNumber(live.page);
  return {
    xs,
    shape,
    number,
    span: xs.length ? Math.max(...xs) - Math.min(...xs) : Number.NaN,
    said: `${ink ? `${ink.points.length} px, colours ${ink.colours.join(" ")}` : "no leader painted"}; rows ${xs.length} from ${Math.min(...xs).toFixed(1)} to ${Math.max(...xs).toFixed(1)}, start ${shape?.start.x.toFixed(1)} at ${shape?.start.y.toFixed(1)}, elbow ${shape?.elbow.toFixed(1)}`,
  };
}

/**
 * V1's reads after a swap to open from 1024, taken as the swap leaves the page, the clock unmoved
 * (a tick would run the rider's frame, which the still model never draws on its own; decisions.md
 * 11): no live marks left; the leader shown in --muted; and, where `upright` (the served live
 * leader stood upright, unslid), the graphite leader upright within 1 px as Ga's rule reads it.
 */
async function openTrue(
  live: PenLive,
  where: string,
  width: number,
  shapeRead = width === 1440,
) {
  const rows = await leaderRows(live, "--muted");
  const { shape, number } = rows;
  note(
    test.info(),
    "V1 open leader",
    `${where}: ${rows.said}; the pencil's number "${number?.text}" centred at ${number?.centre.toFixed(2)}`,
  );
  if (shapeRead) {
    // The rider's dot: where the model's rider sets the pencil's number on its next frame. The bug
    // this guards is the swap not writing it, so the number and its leader stand off the 3D dot
    // until a frame the still model never draws (56355fe: start and number both at 711, the rider's
    // dot elsewhere). So the start is read with the clock still, then a few frames are run and the
    // number read again.
    await live.page.clock.runFor(RIDER_FRAMES);
    await pause(100);
    const ridden = await pencilNumber(live.page);
    note(
      test.info(),
      "V1 open rider",
      `${where}: the number centred at ${number?.centre.toFixed(2)} as the swap left it, ${ridden?.centre.toFixed(2)} after ${RIDER_FRAMES} ms of frames`,
    );
    expect
      .soft(
        shape && ridden ? Math.abs(shape.start.x - ridden.centre) : Number.NaN,
        `the graphite leader's start, as the swap left it, within ${RIDER} px of the rider's dot (the pencil's number's centre after ${RIDER_FRAMES} ms of frames) ${where}: start ${shape?.start.x.toFixed(2)}, the rider's dot ${ridden?.centre.toFixed(2)}`,
      )
      .toBeLessThanOrEqual(RIDER);
    // Ga's foot: from the elbow FOOT px toward the words, ending at the label's near side. The bug
    // shows here: on 56355fe the number kept the live tip's --pen-dot and --pen-at, and the foot ran
    // from the elbow (722.9) back to 715, away from the label at 732.9; on 9b3ca2d it ends at 731.0.
    const label = (await penRead(live.page)).box;
    const toward =
      label && shape
        ? label.left >= shape.elbow - 1
          ? { side: label.left, sign: 1 }
          : label.right <= shape.elbow + 1
            ? { side: label.right, sign: -1 }
            : null
        : null;
    expect
      .soft(
        Boolean(
          shape &&
            toward &&
            Math.abs(shape.run - FOOT) <= 1.5 &&
            Math.sign(shape.end - shape.elbow) === toward.sign &&
            Math.abs(toward.side - shape.end) <= CLEAR,
        ),
        `the graphite leader's foot ${FOOT} px from its elbow toward the words, ending within ${CLEAR} px of the label's near side, ${where}, the clock unmoved since the swap: elbow ${shape?.elbow.toFixed(1)}, end ${shape?.end.toFixed(1)}, run ${shape?.run.toFixed(1)}, the label ${label?.left.toFixed(1)} to ${label?.right.toFixed(1)}`,
      )
      .toBe(true);
    // Then Ga's leader rule (decisions.md 13): upright, or its elbow slid in whole 12 px steps up
    // to 160 px, every other plank number's glyphs 4 px or more off its ink (L2's read).
    const slide = shape ? shape.elbow - shape.start.x : Number.NaN;
    const steps = Math.round(slide / SLIDE_STEP);
    const upright = rows.span <= 1;
    const slid =
      steps !== 0 &&
      Math.abs(slide - steps * SLIDE_STEP) <= 1 &&
      Math.abs(slide) <= MAX_SLIDE + 1;
    const near = (shape?.gaps ?? []).filter(
      (g) => g.text !== number?.text && g.gap < CLEAR,
    );
    expect
      .soft(
        upright || (slid && near.length === 0),
        `the graphite leader upright within 1 px, or slid by whole ${SLIDE_STEP} px steps up to ${MAX_SLIDE} px clear of every other number by ${CLEAR} px, ${where}, the clock unmoved since the swap (${rows.said}; slide ${slide.toFixed(1)}; numbers nearer than ${CLEAR} px: ${JSON.stringify(near)})`,
      )
      .toBe(true);
  }
  expect
    .soft(
      await liveMarks(live.page),
      `[data-drawing] and the key's li[data-pencil] ${where} (copper means live only)`,
    )
    .toEqual({ drawing: 0, keyPencil: 0 });
  const muted = (await resolveColors(live.page))["--muted"]?.computed;
  const hooks = await labelHooks(live.page);
  expect
    .soft(hooks.leaders, `shown [data-pen-leader]s ${where}`)
    .toBeGreaterThan(0);
  expect
    .soft(hooks.colours, `the leader's paint ${where} (--muted)`)
    .toEqual([muted]);
}

// ---------------------------------------------------------------------------------------------

test("V1 the swap: on the live site in Full at 1440 x 900, served A (the live fixture) with /api/crew answering B (another agent at work, another line), within one 30 s tick [data-pen]'s line 1 and line 2 equal the oracle's words for B, line 2 at the answer's clock (the page's clock when it asked, HH:MM UTC); then answered open, open's words with data-pen open and the leader graphite (--muted), at 1440, as the swap leaves it (the clock stopped at the request), starting within 1 px of the rider's dot (the pencil's number's centre once the rider has run), its foot 8 px from the elbow toward the words and ending within 4 px of the label, and upright within 1 px or slid by whole 12 px steps up to 160 px clear of every other number by 4 px (decisions.md 13), on the live fixture's seat and on the next seat, a run in progress's, where the 3D dot rides off the 2D's, and no [data-drawing] or [data-ship-key] li[data-pencil] left (decisions.md 11); at 390 x 664 the crew line's names change to B's with its copper dot, and open gives today's words without it", async ({
  browser,
  crew,
}) => {
  test.setTimeout(300_000);
  const live = await siteOn(crew, "home-live");
  for (const [width, height] of [
    [1440, 900],
    [390, 664],
  ] as const) {
    const where = `at ${at(width, height)} in Full on ${live.where}`;
    const page = await openAged(browser, live.base, TICK, { width, height });
    try {
      await wordsTrue(
        page.page,
        live.penAt(width),
        null,
        `served, ${where}`,
        width,
      );
      const served = await liveMarks(page.page);
      if (width >= LABEL_FROM)
        expect
          .soft(
            served.drawing > 0 && served.keyPencil > 0,
            `the live marks on the served live render ${where} (so leaving live has them to remove): ${JSON.stringify(served)}`,
          )
          .toBe(true);
      const b = B();
      const asked = await swapTo(page, routed(b));
      expect.soft(asked, `requests in the first 30 s tick ${where}`).toBe(1);
      await wordsTrue(
        page.page,
        penOf(b, width),
        lastAsked(page),
        `after B ${where}`,
        width,
      );
      const open = OPEN();
      expect(penOf(open, width).home, "OPEN reads open by Ga's rule").toBe(
        "open",
      );
      // Stopped at the request, so nothing runs a frame after the swap lands.
      page.answer(routed(open));
      await page.tickToAsk();
      await wordsTrue(
        page.page,
        penOf(open, width),
        lastAsked(page),
        `after open ${where}`,
        width,
      );
      if (width >= LABEL_FROM)
        await openTrue(page, `after open ${where}`, width);
      expect.soft(page.run.errors, `console errors ${where}`).toEqual([]);
    } finally {
      await page.close();
    }
  }
  // The open swap on the seat a run in progress takes (decisions.md 11): from the next-seat site served
  // live, where Full's leader stands upright over the settled 3D, answered open with the clock
  // stopped at the request.
  {
    const prod = await siteOn(crew, "pen-live-next");
    const where = `at 1440 x 900 in Full on ${prod.where}`;
    const page = await openAged(browser, prod.base, TICK, {
      width: 1440,
      height: 900,
      first: routed(LIVE_NEXT()),
    });
    try {
      const served = await leaderRows(page, "--foreground");
      note(test.info(), "V1 served leader", `${where}: ${served.said}`);
      const open = OPEN_NEXT();
      expect(penOf(open, 1440).home, "OPEN_NEXT reads open by Ga's rule").toBe(
        "open",
      );
      page.answer(routed(open));
      await page.tickToAsk();
      await wordsTrue(
        page.page,
        penOf(open, 1440),
        lastAsked(page),
        `after open ${where}`,
        1440,
      );
      await openTrue(page, `after open ${where}`, 1440);
    } finally {
      await page.close();
    }
  }
});

test("V2 the ends: on the live site in Full at 1440 x 900, answered resting, then down, then (a third visit) failing with 500 until the served answer is 10 minutes older than the page's clock, / takes today's resting words and markup (no [data-pen]; p[data-crew-line]'s words, hooks and children as the resting site serves them, its dot gone; no [data-drawing] or [data-ship-key] li[data-pencil], as the resting site, decisions.md 11), keeps A's words through every failed tick before the stale rule, and asks /api/crew no more in the 10 fake minutes after", async ({
  browser,
  page: plain,
  crew,
}) => {
  test.setTimeout(420_000);
  const live = await siteOn(crew, "home-live");
  const resting = await siteOn(crew, "home-resting");
  const width = 1440;
  const height = 900;
  await plain.setViewportSize({ width, height });
  await plain.context().addInitScript(refuseWebGl);
  await plain.goto(`${resting.base}/`);
  const reference = await crewRead(plain);
  expect(reference, `p[data-crew-line] on ${resting.where}`).not.toBeNull();
  expect
    .soft(await plain.locator(PEN).count(), `${PEN} on ${resting.where}`)
    .toBe(0);
  const restingMarks = await liveMarks(plain);
  expect
    .soft(restingMarks, `the live marks on ${resting.where}`)
    .toEqual({ drawing: 0, keyPencil: 0 });
  const restingRead = async (page: Page, where: string) => {
    expect.soft(await page.locator(PEN).count(), `${PEN} ${where}`).toBe(0);
    expect
      .soft(
        await liveMarks(page),
        `[data-drawing] and the key's li[data-pencil] ${where}, against ${resting.where}'s (decisions.md 11)`,
      )
      .toEqual(restingMarks);
    expect
      .soft(
        await crewRead(page),
        `p[data-crew-line] ${where}, against ${resting.where}'s`,
      )
      .toEqual(reference as CrewRead);
  };

  for (const [name, reply, feed] of [
    ["resting", routed(RESTING()), RESTING()],
    ["down", DOWN, null],
  ] as const) {
    const where = `answered ${name}, at ${at(width, height)} in Full on ${live.where}`;
    const page = await openAged(browser, live.base, TICK, { width, height });
    try {
      const served = await liveMarks(page.page);
      expect
        .soft(
          served.drawing > 0 && served.keyPencil > 0,
          `the live marks on the served live render ${where}: ${JSON.stringify(served)}`,
        )
        .toBe(true);
      await swapTo(page, reply);
      expect
        .soft(page.asked.length, `requests by the first tick ${where}`)
        .toBe(1);
      await wordsTrue(page.page, penOf(feed, width), null, where, width);
      await restingRead(page.page, where);
      page.mark();
      const after = await page.quiet(TEN_MINUTES);
      expect
        .soft(after, `requests in the 10 fake minutes after it ${where}`)
        .toBe(0);
    } finally {
      await page.close();
    }
  }

  // Stale: no told answer after the served one, every poll failing.
  const where = `failing, at ${at(width, height)} in Full on ${live.where}`;
  const page = await openAged(browser, live.base, TICK, {
    width,
    height,
    first: FAILING,
  });
  try {
    const served = await domAsOf(page.page);
    expect
      .soft(served, `${PEN}'s ${PEN_AS} on the served live render ${where}`)
      .not.toBeNull();
    const asOf = served ?? (await page.now()) - TICK;
    const steps: { t: number; label: number; asked: number }[] = [];
    let endedAt: number | null = null;
    for (let i = 0; i < TEN_MINUTES + 4 && endedAt === null; i++) {
      const asked = await page.tick(TICK);
      const t = await page.now();
      const label = await page.page.locator(PEN).count();
      steps.push({ t: t - asOf, label, asked });
      if (label === 0) endedAt = t;
    }
    note(
      test.info(),
      "V2 stale",
      steps
        .map((s) => `${s.t / 1000}s: ${s.label} label, ${s.asked} asked`)
        .join("; "),
    );
    expect
      .soft(
        steps.filter((s) => s.t <= STALE_MS - 1000 && s.label !== 1),
        `ticks before the served answer is 10 minutes old without A's label ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        steps.filter((s) => s.t <= STALE_MS - 1000 && s.asked < 1),
        `ticks before the stale rule that asked nothing ${where} (a failed request counts as no change: the next tick asks)`,
      )
      .toEqual([]);
    expect
      .soft(
        endedAt !== null && endedAt - asOf <= STALE_MS + TICK + 1000,
        `today's words by one tick past 10 minutes after the served asOf ${where} (ended ${endedAt === null ? "never" : `${(endedAt - asOf) / 1000} s`} after it)`,
      )
      .toBe(true);
    await restingRead(page.page, where);
    page.mark();
    expect
      .soft(
        await page.quiet(TEN_MINUTES),
        `requests in the 10 fake minutes after the stale rule ${where}`,
      )
      .toBe(0);
  } finally {
    await page.close();
  }
});

test("V3 the old render: in Full at 1440 x 900, on the suite's own server (down) with /api/crew answering live, the first request goes at load and the live words show within 2 s of the chunk's mount (by the page's clock), [data-pen] one box on the band's rule inside [data-plan] with no leader shown; on the live site with the served asOf 5 minutes before the page's clock, a request at load; 30 s before it, none until the first 30 s tick, then one; live with nobody at work (no label, the live marks drawn), a failed load ask keeps the marks and the next tick asks again", async ({
  browser,
  crew,
}) => {
  test.setTimeout(300_000);
  const live = await siteOn(crew, "home-live");
  const width = 1440;
  const height = 900;

  // Down: the prerender after a quiet spell.
  {
    const where = `on the default server (down), answered live, at ${at(width, height)} in Full`;
    const a = A();
    const page = await openAged(browser, "", 0, { width, height });
    try {
      const seen = await page.seen();
      const first = page.asked[0]?.t ?? null;
      note(
        test.info(),
        "V3 down",
        `mount ${seen.mount}, first request ${first}, label ${seen.label} (page clock, ms)`,
      );
      expect(seen.mount, `the chunk's mount ${where}`).not.toBeNull();
      expect
        .soft(
          first !== null && first - (seen.mount ?? 0) <= 2000,
          `a request at load ${where}: ${first === null ? "none" : `${first - (seen.mount ?? 0)} ms after the mount`}`,
        )
        .toBe(true);
      expect
        .soft(
          seen.label !== null && seen.label - (seen.mount ?? 0) <= 2000,
          `the label within 2 s of the mount ${where}: ${seen.label === null ? "never" : `${seen.label - (seen.mount ?? 0)} ms`}`,
        )
        .toBe(true);
      await wordsTrue(page.page, penOf(a, width), first, where, width);
      const band = await bandRead(page.page, CLEAR);
      const label = await penRead(page.page);
      expect.soft(band.labelRects, `${PEN} one box ${where}`).toBe(1);
      expect
        .soft(
          label.box !== null &&
            band.plan !== null &&
            Math.abs(label.box.top - band.plan.top) <= 1.5 &&
            label.box.left >= band.plan.left - 0.5 &&
            label.box.right <= band.plan.right + 0.5 &&
            label.box.bottom <= band.plan.bottom + 0.5,
          `${PEN} on the band's rule inside [data-plan] ${where}: ${JSON.stringify(label.box)} in ${JSON.stringify(band.plan)}`,
        )
        .toBe(true);
      expect
        .soft(
          (await labelHooks(page.page)).leaders,
          `shown [data-pen-leader]s ${where} (the swap changes no drawing)`,
        )
        .toBe(0);
    } finally {
      await page.close();
    }
  }

  // Live, 5 minutes old: asks at load. 30 s old: waits for the tick.
  for (const age of [5 * 60_000, TICK]) {
    const where = `on ${live.where}, the served asOf ${age / 1000} s before the page's clock, at ${at(width, height)} in Full`;
    const page = await openAged(browser, live.base, age, { width, height });
    try {
      expect
        .soft(
          await domAsOf(page.page),
          `${PEN}'s ${PEN_AS} on the served live render ${where}`,
        )
        .not.toBeNull();
      const seen = await page.seen();
      const now = await page.now();
      expect(seen.mount, `the chunk's mount ${where}`).not.toBeNull();
      const atLoad = page.asked.filter(
        (r) => r.t - (seen.mount ?? 0) <= 2000,
      ).length;
      if (age > 60_000) {
        expect.soft(atLoad, `requests at load ${where}`).toBe(1);
      } else {
        expect(
          now - (seen.mount ?? now),
          `the page's clock since the mount at rest ${where} (under the 30 s tick, so the read holds)`,
        ).toBeLessThan(TICK);
        expect.soft(page.asked.length, `requests at load ${where}`).toBe(0);
        expect
          .soft(
            await page.tick(TICK),
            `requests in the first 30 s tick ${where}`,
          )
          .toBe(1);
      }
    } finally {
      await page.close();
    }
  }

  // Live with nobody at work: no label (Ga's today's words) but the live marks drawn. Its load ask
  // failing is no change (Lens on e85e347): the marks stay and the next tick asks again.
  {
    const idle = await siteOn(crew, "pen-live-idle");
    const where = `on ${idle.where} (live, nobody at work), its load ask failing, at ${at(width, height)} in Full`;
    const page = await openAged(browser, idle.base, 0, {
      width,
      height,
      first: FAILING,
    });
    try {
      expect
        .soft(await page.page.locator(PEN).count(), `${PEN} ${where}`)
        .toBe(0);
      const marks = await liveMarks(page.page);
      expect
        .soft(
          marks.drawing > 0 && marks.keyPencil > 0,
          `the live marks after the failed load ask ${where}: ${JSON.stringify(marks)}`,
        )
        .toBe(true);
      expect.soft(page.asked.length, `requests at load ${where}`).toBe(1);
      expect
        .soft(await page.tick(TICK), `requests at the next 30 s tick ${where}`)
        .toBe(1);
      expect
        .soft(
          await liveMarks(page.page),
          `the live marks after the tick's failed ask too ${where}`,
        )
        .toEqual(marks);
    } finally {
      await page.close();
    }
  }
});

test("V4 nobody else asks: on the live site with /api/crew answering live and the served answer 5 minutes old, no request to /api/crew in 10 fake minutes from / in Off, Calm, reduced motion (Calm), with WebGL refused, in forced colours, or in Full in a hidden tab, which asks once at once when shown; none from the chunk on /log in Full, and on /crew in Full the requests are /crew's own (one at load, then one a 30 s tick, never two within 29.5 s)", async ({
  browser,
  crew,
}) => {
  test.setTimeout(480_000);
  const live = await siteOn(crew, "home-live");
  const size = { width: 1440, height: 900 };
  const quiet: [string, Omit<PenOptions, "start" | "first">][] = [
    ["Off", { ...size, stored: "off", wait: "load" }],
    ["Calm", { ...size, stored: "calm", wait: "rest" }],
    ["reduced motion", { ...size, reducedMotion: "reduce", wait: "rest" }],
    ["WebGL refused", { ...size, refuse: true, wait: "load" }],
    ["forced colours", { ...size, forcedColors: "active", wait: "load" }],
  ];
  for (const [name, options] of quiet) {
    const where = `on / in ${name}, ${live.where}`;
    const page = await openAged(browser, live.base, 5 * 60_000, options);
    try {
      await page.quiet(TEN_MINUTES);
      expect
        .soft(
          page.asked.length,
          `requests to /api/crew in 10 fake minutes ${where}`,
        )
        .toBe(0);
    } finally {
      await page.close();
    }
  }

  {
    const where = `on / in Full in a hidden tab, ${live.where}`;
    const page = await openAged(browser, live.base, 5 * 60_000, {
      ...size,
      hidden: true,
      wait: "mount",
    });
    try {
      const mounted = (await page.seen()).mount;
      expect(mounted, `the chunk's mount ${where}`).not.toBeNull();
      await page.quiet(TEN_MINUTES);
      expect
        .soft(page.asked.length, `requests in 10 fake minutes hidden ${where}`)
        .toBe(0);
      await page.visibility("visible");
      const atOnce = await page.settle(1500);
      // "At once": with the clock paused, a request on a zero-delay timer is allowed 1 s of it.
      const total = atOnce + (atOnce === 0 ? await page.tick(1000) : 0);
      expect.soft(total, `requests at once when shown ${where}`).toBe(1);
    } finally {
      await page.close();
    }
  }

  for (const path of ["/log", "/crew"]) {
    const where = `on ${path} in Full, ${live.where}`;
    const page = await openPen(browser, `${live.base}${path}`, {
      ...size,
      start: Date.now(),
      first: routed(A()),
      wait: "rest",
    });
    try {
      // /crew's own poller asks each tick: step it as crew-live does. /log must stay silent.
      if (path === "/crew") await page.ticks(TEN_MINUTES);
      else await page.quiet(TEN_MINUTES);
      const times = page.asked.map((r) => r.t);
      note(
        test.info(),
        `V4 ${path}`,
        `${times.length} requests at ${times.map((t) => (t - (times[0] ?? 0)) / 1000).join(", ")} s`,
      );
      if (path === "/log")
        expect.soft(times.length, `requests to /api/crew ${where}`).toBe(0);
      else {
        expect
          .soft(times.length, `/crew's own requests ${where}`)
          .toBeGreaterThanOrEqual(TEN_MINUTES);
        expect
          .soft(
            times.slice(1).filter((t, i) => t - (times[i] ?? 0) < 29_500),
            `requests less than 29.5 s after the one before ${where} (a second asker)`,
          )
          .toEqual([]);
      }
    } finally {
      await page.close();
    }
  }
});

/** The ticks the 3D drew, `[data-model]`'s data-marks (Gc's hook; null before Gc). */
const ticksDrawn = (page: Page) =>
  page.evaluate(
    () =>
      document.querySelector("[data-model]")?.getAttribute("data-marks") ??
      null,
  );

/** What moved from `before` to `after`: each box off by more than STILL, by name. */
function moved(before: Still, after: Still) {
  const out: string[] = [];
  const names = new Set([
    ...Object.keys(before.boxes),
    ...Object.keys(after.boxes),
  ]);
  for (const name of names) {
    const a = before.boxes[name];
    const b = after.boxes[name];
    if (
      !a ||
      !b ||
      a.some((v, i) => Math.abs(v - (b[i] ?? Number.NaN)) > STILL)
    )
      out.push(`${name}: ${JSON.stringify(a)} to ${JSON.stringify(b)}`);
  }
  return out;
}

/**
 * One swap read for V5: the page at rest before it, then `swap()` (none: the swap was the load's);
 * CLS, the canvas's frames (a swap at a tick), every box above the band and every contact link
 * against `first` (the page as it loaded, or the down server's layout for the load's swap);
 * the words must be the oracle's (else nothing swapped and nothing was read); from 1024 with a
 * label, L2's band reads: one box, clipped by nothing, no plank number within 4 px, and no pixel the
 * canvas paints within 4 px.
 */
async function swapStill(
  live: PenLive,
  first: Still,
  pen: Pen,
  swap: (() => Promise<unknown>) | null,
  where: string,
  width: number,
  focused: string | null = null,
) {
  const before = await stillRead(live.page);
  const ticksBefore = await ticksDrawn(live.page);
  await swap?.();
  // Read first: the fit reads below hide the page (visibility), which would blur it themselves.
  if (focused)
    expect
      .soft(
        await live.page.evaluate(
          (goal) =>
            document.activeElement?.matches(goal) === true &&
            document.activeElement.isConnected,
          focused,
        ),
        `focus on ${focused} through the swap, ${where} (now ${await live.page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80) ?? "none")})`,
      )
      .toBe(true);
  const after = await stillRead(live.page);
  await wordsTrue(live.page, pen, null, `swapped, ${where}`, width);
  expect
    .soft(after.cls - first.cls, `layout shift through the swap ${where}`)
    .toBe(0);
  // Since Gc (sprint 113) a swap that changes the tally draws its one frame (open to resting takes
  // the ticks away, .crew/sprint/113/contract.md check 3); a swap of words alone still draws none.
  const ticksAfter = await ticksDrawn(live.page);
  if (swap)
    expect
      .soft(
        after.frames - before.frames,
        `WebGL frames the swap drew ${where} (data-marks ${ticksBefore} to ${ticksAfter}: one frame where the tally changed, none where only the words did)`,
      )
      .toBe(ticksBefore === ticksAfter ? 0 : 1);
  expect
    .soft(
      moved(first, after),
      `boxes above the band and contact links that moved ${where}`,
    )
    .toEqual([]);
  if (width >= LABEL_FROM && pen.label !== null) {
    const band = await bandRead(live.page, CLEAR);
    expect.soft(band.labelRects, `${PEN} one box ${where}`).toBe(1);
    expect
      .soft(band.clipped, `${PEN} clipped by an ancestor ${where}`)
      .toEqual([]);
    expect
      .soft(
        band.numbersNear,
        `plank numbers within ${CLEAR} px of ${PEN} ${where}`,
      )
      .toEqual([]);
    const hull = await hullInk(live.page, CLEAR, HULL_3D);
    expect
      .soft(
        hull.pixels,
        `pixels the canvas paints within ${CLEAR} px of ${PEN} ${where} (first at ${JSON.stringify(hull.first)})`,
      )
      .toBe(0);
  }
}

for (const [width, height] of [
  [1440, 900],
  [1366, 625],
  [1024, 768],
  [390, 664],
] as const) {
  test(`V5 nothing moves, at ${at(width, height)}: in Full through every swap of V1 to V3 (the live site's A to B, to open and to resting at the 30 s ticks; the default server's down render to live at its load request), CLS stays 0 (from load, for the load's swap), the canvas draws no frame for a tick's swap of words alone and one where the swap changes the tally's ticks (data-marks; Gc, sprint 113), every box above the band and every contact link stays where it loaded (0.5 px; for the load's swap, where the default server lays them out with no swap), and from 1024 the label is one box clear of the canvas's hull and every plank number by 4 px as L2 reads it, and focus on the pencil row's goal link stays on it through the swap to open`, async ({
    browser,
    page: plain,
    crew,
  }) => {
    test.setTimeout(300_000);
    const live = await siteOn(crew, "home-live");
    const where = (what: string) => `${what}, at ${at(width, height)} in Full`;
    // The down server's layout with no swap, WebGL refused: Full lays the sheet out as Off does
    // (W7). A correct build gives up a load request after 10 s, and on a down render that ends the
    // visit, so the load's swap is read as it lands, not held to rest.
    await plain.setViewportSize({ width, height });
    await plain.context().addInitScript(refuseWebGl);
    await plain.goto("/");
    await plain.evaluate(() => document.fonts.ready);
    const downLayout: Still = { ...(await stillRead(plain)), cls: 0 };
    {
      const page = await openAged(browser, live.base, TICK, { width, height });
      try {
        const first = await stillRead(page.page);
        for (const [name, feed] of [
          ["A to B", B()],
          ["live to open", OPEN()],
          ["open to resting", RESTING()],
        ] as const) {
          // From 1024 a visitor on the pencil row's goal link keeps it through the swap to open
          // (Lens on e85e347): focused without scrolling, so the boxes read where they loaded.
          const focusing = name === "live to open" && width >= LABEL_FROM;
          if (focusing)
            expect
              .soft(
                await page.page.evaluate((goal) => {
                  const a = document.querySelector<HTMLElement>(goal);
                  a?.focus({ preventScroll: true });
                  return document.activeElement === a && a !== null;
                }, GOAL),
                where(`${GOAL} focused before live to open`),
              )
              .toBe(true);
          await swapStill(
            page,
            first,
            penOf(feed, width),
            () => swapTo(page, routed(feed)),
            where(`${name} on ${live.where}`),
            width,
            focusing ? GOAL : null,
          );
        }
        expect.soft(page.run.errors, where("console errors")).toEqual([]);
      } finally {
        await page.close();
      }
    }
    {
      const a = A();
      const page = await openAged(browser, "", 0, {
        width,
        height,
        first: routed(a),
      });
      try {
        expect
          .soft(
            page.asked.length,
            where("requests at load on the default server"),
          )
          .toBe(1);
        await swapStill(
          page,
          downLayout,
          penOf(a, width),
          null,
          where("down to live at load on the default server"),
          width,
        );
      } finally {
        await page.close();
      }
    }
  });
}
