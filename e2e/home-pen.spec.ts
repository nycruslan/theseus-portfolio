import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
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
  composite,
  contrast,
  horizontalOverflow,
  installRgba,
  type Rgb,
  resolveColors,
  SCHEMES,
  watchLayoutShift,
} from "./helpers";
import { FIRST, note, pause, restPlayed } from "./model";
import {
  bandRead,
  CAP_NARROW,
  CAP_WIDE,
  CREW_CAP,
  copperBeyond,
  dotRead,
  HULL_2D,
  HULL_3D,
  hullInk,
  labelInk,
  leaderInk,
  leaderShape,
  line2,
  lineAtCap,
  linesRead,
  numbersRead,
  PEN,
  type Pen,
  type PenRead,
  penFor,
  penRead,
  WIDE_FROM,
} from "./pen";
import { decodePng, deltaE } from "./pixels";
import { beatsDone } from "./plan";
import { ORDER, SEATED } from "./retros";
import { CREW_LINE, crewLineRead } from "./ship";
import { type ModelRun, openModel, refuseWebGl } from "./webgl";
import { at } from "./window";

// Sprint 111, Ga: the pen's words (.crew/sprint/111/contract.md, checks 1 to 5, written before the
// build). A visitor who lands on / while the crew is at work reads who is working and what they're
// doing: from 1024 two lines lettered in the band's clear strip, led out in ink from the copper
// tip; below 1024 the crew line names who is at work. Server HTML, 0 B of script; at rest and with
// the feed down, / is today's.
//
// The oracle is e2e/pen.ts, the contract's rule in this suite's own lines over the answer the
// fixture server sends; it imports nothing from the page. The hooks are Ga's brief's: the label is
// `[data-pen]`, its leader `[data-pen-leader]`, an svg in the page's layer; the crew line is kept's
// `p[data-crew-line]`. Every read is on the feed's harness (e2e/crew-feed.ts): a `next start` of the
// checkout's build per answer, read until / shows the state; the suite's webServer is the down
// state. The 2D reads refuse WebGL (the drawing the 3D lands on; the label is the page's, never the
// canvas's).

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

const FIXTURE_DIR = join(process.cwd(), "e2e", "fixtures", "crew");
const fixtureRun = (name: string) =>
  (
    JSON.parse(readFileSync(join(FIXTURE_DIR, `${name}.json`), "utf8")) as {
      current: {
        roles: { role: string; state: string; line: string | null }[];
      };
    }
  ).current;

/** How old the production-shaped answer is when served: line 2 tells the answer's clock, not now. */
const PRODUCTION_AGE = 5 * 60_000;

/**
 * The answers the words are read on, each a site of its own (the kept fixtures' names are the
 * other specs', so a worker that ran them serves them at once):
 * - live: `now` names nobody, so the first at work (Atlas, "Briefing Probe"); three names, 51.
 * - open: health's line, graphite leader; the crew line keeps today's words.
 * - pen-production: production's shape, `now` naming Quill at work, her 25-character line in the
 *   role form (the first at work, Atlas, has the 46-character one, so naming is read, not order);
 *   four at work, "Atlas and 3 others"; answered 5 minutes old, so line 2 tells the answer's clock.
 * - pen-fallback: `now` naming Iris, whose 101-character line is past the cap, so the names form;
 *   two at work.
 * - pen-one: `now` naming Lens, who isn't at work, so the first at work, Iris, who has no line: the
 *   names form with one name.
 * - pen-mid: `now` naming Atlas, whose line makes a 53-character role form: past the cap from 1024
 *   to 1365 (the names form there), within it from 1366 (Atlas's amendment: two caps by width).
 * - pen-idle: live with no role at work: today's words everywhere.
 */
const ANSWERS: Record<string, Partial<Answer>> = {
  "home-live": { fixture: "live" },
  "home-open": { fixture: "open" },
  "home-resting": { fixture: "resting" },
  "pen-production": { fixture: "production", ageMs: PRODUCTION_AGE },
  "pen-fallback": {
    fixture: "production",
    patch: {
      current: {
        now: "Iris is cropping the 1440 frame. One other is at work too.",
        roles: [
          { role: "lead", state: "working", line: "List non-log sitemap URLs" },
          ...fixtureRun("production").roles.filter(
            (r) =>
              r.role !== "lead" &&
              r.role !== "product-owner" &&
              r.role !== "qa-engineer",
          ),
        ],
      },
    },
  },
  "pen-one": {
    fixture: "production",
    patch: {
      current: {
        now: "Lens is reading the diff.",
        roles: [
          { role: "lead", state: "done", line: "Briefed the crew" },
          { role: "code-reviewer", state: "waiting", line: "Reads the diff" },
          { role: "design-director", state: "working", line: null },
        ],
      },
    },
  },
  "pen-mid": {
    fixture: "production",
    ageMs: PRODUCTION_AGE,
    patch: {
      current: {
        now: "Atlas is reading the contract. Three others are at work too.",
      },
    },
  },
  "pen-idle": {
    fixture: "production",
    patch: {
      current: {
        now: "Waiting on the owner.",
        roles: fixtureRun("production").roles.map((r) =>
          r.state === "working" ? { ...r, state: "waiting" } : r,
        ),
      },
    },
  },
};

type Shown = {
  base: string;
  where: string;
  /** The oracle at 1440 (the wide cap); `penAt` gives it at any width. */
  pen: Pen;
  penAt: (width: number) => Pen;
  ageMs: number;
};

/** The suite's webServer: no feed URL, so down. */
const DOWN: Shown = {
  base: "",
  where: "the default server (down)",
  pen: penFor(null, null),
  penAt: () => penFor(null, null),
  ageMs: 0,
};

/** A site of its own on channel `name`, read until / shows the oracle's state; asserts nothing. */
function reach(crew: Crew, name: string, answer: Partial<Answer>) {
  return crew.once(`pen ${name}`, async () => {
    const site = await crew.site(name, answer, true);
    const body = crew.feed.body(name);
    const origin = crew.feed.origin;
    const pen = penFor(body, origin);
    const home = await untilHome(site.baseURL, pen.home, STATE_WAIT);
    return {
      base: site.baseURL,
      pen,
      penAt: (width: number) => penFor(body, origin, width),
      home,
    };
  });
}

/** The site for `name`, asserted to show its state on /. */
async function shownOn(crew: Crew, name: string): Promise<Shown> {
  const answer = ANSWERS[name] ?? {};
  const reached = await reach(crew, name, answer);
  note(
    test.info(),
    "state-wait",
    `${name}: / ${reached.home.seen} after ${reached.home.ms} ms`,
  );
  expect(
    reached.home.seen,
    `the state / shows on the ${name} site within ${STATE_WAIT} ms`,
  ).toBe(reached.pen.home);
  return {
    base: reached.base,
    where: `the ${name} site`,
    pen: reached.pen,
    penAt: reached.penAt,
    ageMs: answer.ageMs ?? 0,
  };
}

test.beforeAll(async () => {
  const crew = await crewOf();
  for (const [name, answer] of Object.entries(ANSWERS))
    void reach(crew, name, answer);
});

/**
 * Asks for / once and waits, so the read after it is a render of the last half-minute (the page
 * regenerates behind the request that finds it stale), and line 2's clock can be read in a window.
 */
async function fresh(base: string) {
  if (base === "") return;
  await fetch(`${base}/`).catch(() => undefined);
  await pause(2000);
}

async function openHome(
  page: Page,
  shown: Shown,
  width: number,
  height: number,
) {
  await page.setViewportSize({ width, height });
  const response = await page.goto(`${shown.base}/`);
  expect(response?.status(), `status of / on ${shown.where}`).toBe(200);
  await page.evaluate(() => document.fonts.ready);
  await beatsDone(page);
}

/** Line 2 is the oracle's for a clock this answer could have carried when / was rendered. */
function line2Holds(
  text: string | undefined,
  sprint: number,
  ageMs: number,
  readAt: number,
) {
  for (
    let t = readAt - ageMs - 120_000;
    t <= readAt - ageMs + 30_000;
    t += 30_000
  )
    if (text === line2(sprint, t)) return true;
  return false;
}

const lineTexts = (read: PenRead) => read.lines.map((l) => l.text);

/** L1's assertions on the label from 1024. */
async function labelTrue(
  page: Page,
  shown: Shown,
  where: string,
  readAt: number,
  width = 1440,
) {
  const read = await penRead(page);
  const { label } = shown.penAt(width);
  if (label === null) {
    expect
      .soft(read.count, `${PEN} on / ${where}: today's words, no label`)
      .toBe(0);
    return read;
  }
  expect.soft(read.count, `one ${PEN} ${where}`).toBe(1);
  expect.soft(read.shown, `${PEN} shown ${where}`).toBe(true);
  const [first, second] = read.lines;
  expect
    .soft(
      lineTexts(read).length,
      `${PEN}'s laid-out lines ${where}: ${JSON.stringify(lineTexts(read))}`,
    )
    .toBe(2);
  expect.soft(first?.text, `line 1 ${where}`).toBe(label.line1);
  expect
    .soft(
      line2Holds(second?.text, label.sprint, shown.ageMs, readAt),
      `line 2 ${where} reads "${second?.text}", the oracle's "${line2(label.sprint, readAt - shown.ageMs)}" at the answer's clock (HH:MM UTC within 2 minutes)`,
    )
    .toBe(true);
  expect
    .soft(read.focusable, `links, buttons and Tab stops in ${PEN} ${where}`)
    .toBe(0);
  const tokens = await resolveColors(page);
  const ink = tokens["--foreground"]?.computed;
  const muted = tokens["--muted"]?.computed;
  if (first) {
    const nameChars = label.name?.length ?? 0;
    const heavy = first.chars.slice(0, nameChars);
    const rest = first.chars.slice(nameChars).filter((c) => c.ch.trim() !== "");
    if (label.name !== null)
      expect
        .soft(
          heavy.map((c) => c.weight),
          `"${label.name}" at weight 600 ${where}`,
        )
        .toEqual(heavy.map(() => 600));
    expect
      .soft(
        rest
          .filter((c) => c.weight >= 600)
          .map((c) => c.ch)
          .join(""),
        `line 1's words after the name at the text weight ${where}`,
      )
      .toBe(
        label.name === null
          ? rest
              .filter((c) => c.weight >= 600)
              .map((c) => c.ch)
              .join("")
          : "",
      );
    expect
      .soft(
        [...new Set(first.chars.map((c) => c.color))],
        `line 1 in ink (--foreground ${ink}) ${where}`,
      )
      .toEqual([ink]);
  }
  if (second)
    expect
      .soft(
        [...new Set(second.chars.map((c) => c.color))],
        `line 2 in graphite (--muted ${muted}) ${where}`,
      )
      .toEqual([muted]);
  return read;
}

// ---------------------------------------------------------------------------------------------

test("L1 the words, at 1440 x 900 (the wide cap) and 1280 x 800 (the narrow cap): on the live, open, resting and down states and the production-shaped live fixture (its now naming an agent at work, role lines of 25, 46, 75 and 101 characters: the role form, a 53-character role form inside the wide cap and past the narrow one, its fallback past both caps, one name with no line, and no one at work), [data-pen]'s two laid-out lines from 1024 equal the oracle's (line 1 the agent's name and colon at 600 and its line in ink, or At work now: and the names form, or health's line in open; line 2 His AI crew, sprint n · HH:MM UTC in graphite at the answer's clock), with no link or Tab stop and in the accessibility tree once as text; below 1024 the label is not shown and p[data-crew-line] reads His AI crew is at work now: and the names form while live with someone at work and today's words otherwise; the label is absent in resting, down and live with no one at work; and with scripts off every read is the same", async ({
  page,
  browser,
  crew,
}) => {
  test.setTimeout(600_000);
  const states: Shown[] = [DOWN];
  for (const name of Object.keys(ANSWERS))
    states.push(await shownOn(crew, name));
  for (const shown of states) {
    const { pen } = shown;
    note(
      test.info(),
      "oracle",
      `${shown.where}: ${pen.home}; label ${pen.label ? `"${pen.label.line1}" / sprint ${pen.label.sprint}` : "none"}; crew line "${pen.crew}"`,
    );
    await fresh(shown.base);
    const readAt = Date.now();
    await openHome(page, shown, 1440, 900);
    const read = await labelTrue(
      page,
      shown,
      `at 1440 x 900 on ${shown.where}`,
      readAt,
    );
    if (pen.label) {
      const tree = await page.locator("main").ariaSnapshot();
      const times = (s: string) => tree.split(s).length - 1;
      expect
        .soft(
          times(pen.label.line1),
          `line 1 in main's accessibility tree at 1440 on ${shown.where}`,
        )
        .toBe(1);
      expect
        .soft(
          tree
            .split("\n")
            .filter(
              (l) =>
                l.includes(pen.label?.line1 ?? "") &&
                /\b(link|button)\b/.test(l),
            ),
          `line 1 as a link or button in the tree on ${shown.where}`,
        )
        .toEqual([]);
      const second = read.lines[1]?.text ?? "";
      expect
        .soft(
          times(second),
          `line 2 in main's accessibility tree at 1440 on ${shown.where}`,
        )
        .toBe(1);
      // The leader: 1 px ink from the copper tip in live, graphite from the pencil's number in open.
      const tokens = await resolveColors(page);
      const stroke = pen.label.from === "tip" ? "--foreground" : "--muted";
      const colour = tokens[stroke];
      const ink = await leaderInk(page, colour?.rgba ?? [0, 0, 0, 1]);
      expect
        .soft(
          ink?.colours,
          `[data-pen-leader] painted in ${stroke} at 1440 on ${shown.where}`,
        )
        .toEqual([colour?.computed]);
      const first = read.lines[0];
      const shape =
        ink && first
          ? leaderShape(
              ink,
              (first.top + first.bottom) / 2,
              await numbersRead(page),
            )
          : null;
      expect
        .soft(
          shape !== null && Math.abs(shape.width - 1) <= 0.35,
          `[data-pen-leader] 1 px wide (its foot's coverage summed down a column: ${shape?.width.toFixed(2)}) at 1440 on ${shown.where}`,
        )
        .toBe(true);
      if (pen.label.from === "number") {
        const from = (await numbersRead(page)).find(
          (n) => n.text === String(pen.label?.sprint),
        );
        const gap =
          from && shape
            ? Math.hypot(
                Math.max(
                  0,
                  from.left - shape.start.x,
                  shape.start.x - from.right,
                ),
                Math.max(
                  0,
                  from.top - shape.start.y,
                  shape.start.y - from.bottom,
                ),
              )
            : Number.NaN;
        expect
          .soft(
            gap,
            `the open leader starts at the pencil's number ${pen.label.sprint} (${JSON.stringify(from)}; its lowest pixel ${JSON.stringify(shape?.start)}) at 1440 on ${shown.where}`,
          )
          .toBeLessThanOrEqual(6);
      }
    }
    // From 1024 to 1365 the narrow cap: a 52- to 72-character role form reads as the names form,
    // the other form in the HTML but not shown, so line 1 is in the tree once.
    await openHome(page, shown, 1280, 800);
    const narrow = await labelTrue(
      page,
      shown,
      `at 1280 x 800 on ${shown.where}`,
      Date.now(),
      1280,
    );
    const narrowLine = shown.penAt(1280).label?.line1;
    if (narrowLine) {
      const tree = await page.locator("main").ariaSnapshot();
      expect
        .soft(
          tree.split(narrowLine).length - 1,
          `line 1 in main's accessibility tree at 1280 x 800 on ${shown.where}`,
        )
        .toBe(1);
      const wide = pen.label?.line1;
      if (wide && wide !== narrowLine)
        expect
          .soft(
            tree.includes(wide),
            `the wide cap's line 1 in the tree at 1280 x 800 on ${shown.where}`,
          )
          .toBe(false);
    }
    note(
      test.info(),
      "narrow",
      `${shown.where} at 1280: ${JSON.stringify(narrow.lines.map((l) => l.text))}`,
    );
    for (const [width, height] of [
      [1023, 768],
      [390, 664],
    ] as const) {
      await openHome(page, shown, width, height);
      const where = `at ${at(width, height)} on ${shown.where}`;
      const below = await penRead(page);
      expect.soft(below.shown, `${PEN} shown below 1024 ${where}`).toBe(false);
      const line = await crewLineRead(page, "main > header");
      expect.soft(line.shown, `${CREW_LINE} shown ${where}`).toBe(true);
      expect.soft(line.text, `${CREW_LINE}'s words ${where}`).toBe(pen.crew);
    }

    // Scripts off: the server's HTML says the same.
    const context = await browser.newContext({
      baseURL: test.info().project.use.baseURL,
      javaScriptEnabled: false,
      timezoneId: "America/Los_Angeles",
    });
    const off = await context.newPage();
    try {
      await off.setViewportSize({ width: 1440, height: 900 });
      await off.goto(`${shown.base}/`);
      const offAt = Date.now();
      const offRead = await penRead(off);
      // Line 2's clock is the render's, which may be a newer one than the scripts-on read's.
      expect
        .soft(
          lineTexts(offRead)[0] ?? null,
          `${PEN}'s line 1 with scripts off at 1440 on ${shown.where}`,
        )
        .toBe(pen.label ? (lineTexts(read)[0] ?? "") : null);
      if (pen.label)
        expect
          .soft(
            lineTexts(offRead).length === 2 &&
              line2Holds(
                lineTexts(offRead)[1],
                pen.label.sprint,
                shown.ageMs,
                offAt,
              ),
            `${PEN}'s line 2 with scripts off at 1440 on ${shown.where}: ${JSON.stringify(lineTexts(offRead))}`,
          )
          .toBe(true);
      await off.setViewportSize({ width: 390, height: 664 });
      const offLine = await crewLineRead(off, "main > header");
      expect
        .soft(
          offLine.text,
          `${CREW_LINE}'s words with scripts off at 390 x 664 on ${shown.where}`,
        )
        .toBe(pen.crew);
    } finally {
      await context.close();
    }
  }
});

// ---------------------------------------------------------------------------------------------
// L2: the fit, at every pencil seat. The pencil walks the hull a seat a merge (ORDER[i mod 22]), so
// a site per seat pencils the live fixture's run on that seat: its sprint is the newest merged
// sprint the seat holds (its retro's seat never moves), and the lead's line makes line 1 exactly
// a cap's length, the longest line the rule lets through at a width (seatAnswer).

const FIT_WINDOWS = [
  [1440, 900],
  [1366, 625],
  [1024, 768],
] as const;
/** The contract's clearances, px. */
const CLEAR = 4;
/** The leader: from 3 px above the dot's top, its elbow slid in 12 px steps up to 160, then 8 px. */
const LEAD_GAP = 3;
const STEP = 12;
const MAX_SLIDE = 160;
const FOOT = 8;
/** Past this from the band's middle toward the bow, the words run aft, right-aligned. */
const FLIP = 80;
/**
 * The leader and the plank numbers, number by number (Atlas's rulings through 9ccbaf7, where the
 * server picks a slide per band of scales, so a seat's slide and chips differ by window): every
 * other number's glyphs CLEAR px off the leader's ink, or, where no slide clears it, the leader
 * crossing its chip through the chip's top and bottom, ink above and below, 3 px or more inside
 * its sides, and CHIP px off its glyphs. Which numbers are crossed is read from the paint at each
 * window, never from a table: a leader that clears is held to CLEAR, never read as a crossing.
 */
/**
 * Open's named exception: at 6.1 the leader from the pencil's number passes another 0.3 px off at
 * slide -120 with no crossing (Forge's measure). L2 sweeps live; these open seats are read for
 * Iris's frames, their gaps logged, the label's fit asserted.
 */
const OPEN_SEATS: readonly string[] = ["6.1"];
/**
 * Named exceptions to the leader's CLEAR px off its own label, by seat, window and mode (Atlas's
 * ruling on 3972d5d): at 4.1 at 1024 x 768 in Off every slide that clears plank 3.2's number runs
 * into the words, and -48 nicks 3.2's chip, so the leader passes 3.6 px from line 2's "UTC": held
 * to 3.5 px there.
 */
const LABEL_NEAR: Readonly<Record<string, number>> = {
  "4.1 at 1024 x 768 in Off": 3.5,
};
/**
 * The drawing's own tip (PENCIL.tip), drawn before Ga and untouched by it, comes within 2 px of its
 * own number at these seat and window: a follow-up Atlas lists, reported here and not failed.
 */
const DOT_BEFORE_GA: readonly string[] = [
  "6.0 at 1440 x 900",
  "3.0 at 1366 x 625",
  "3.0 at 1024 x 768",
];
/**
 * A crossed number's glyphs keep CHIP px off the leader's ink (and the copper dot off its own),
 * read to CHIP less CHIP_READ: the glyphs' box is whole-pixel, from the painted digits, so a
 * true 2 px gap can read a fraction under (105 at 4.0, 1366, read just under 2 on 9ccbaf7;
 * Atlas's ruling).
 */
const CHIP = 2;
const CHIP_READ = 0.25;
/** Iris's frames (PEN_CROPS): seats sliding this far or more, at these widths. */
const CROP_SLIDE = 60;
const CROP_WIDTHS: readonly number[] = [1440, 1024];
/**
 * A slid leader's start on the canvas's dot, px (Atlas's rulings on 7ff9aa8 and a49613e): the
 * chunk draws the start on the dot's unrounded x, and this read takes the two lowest rows' ink
 * centre, which sits off the drawn start by about the slope: RIDE up to RIDE_STEEP_FROM degrees
 * from vertical, RIDE_STEEP past it (2.2 at 1024 in Full slides +144, about 51 degrees, and reads
 * 1.9 px with the start drawn on the dot).
 */
const RIDE = 1.5;
const RIDE_STEEP = 2;
const RIDE_STEEP_FROM = 45;
/**
 * Named exceptions in Full, by seat and window, Atlas's ruling on a49613e: at 4.0 at 1024 x 768
 * the 3D sets 105 4 px above the copper dot's top, so no leader can show ink under its chip; the
 * build sets 105 on a film chip and the leader resumes past it. There 105's glyphs keep CHIP px off
 * the leader's ink and 105 stands on an opaque chip of the ground's colour, in place of the chip
 * rule. Moving the 3D's numbers is Pixel's follow-up.
 *
 * Retired in sprint 113 (.crew/sprint/113/decisions.md 21): Gc's give-way leads 105 out at 4.0, so
 * the leader stands upright and 105 no longer sits over the dot; the map stays for a later ruling.
 */
const FULL_CHIPPED: Readonly<Record<string, string>> = {};
/** The label's lines: 13 px type on 15 px lines (Atlas's placement A). */
const PITCH = 15;
/** Leader and label geometry read to this, px. */
const SLACK = 1.5;
/** Sites per seat started at once. */
const POOL = 3;

const liveRoles = fixtureRun("live").roles;
/**
 * A seat's answer: the live fixture's run pencilled on the seat, the lead's line making line 1
 * exactly a cap long, the wide cap on ORDER's even seats and the narrow one on its odd seats, so
 * 11 seats read the longest role form at 1366 and 1440 (and the names form at 1024) and 11 the
 * longest at 1024 (and the same line at the wider windows).
 */
const seatAnswer = (seat: string): Partial<Answer> => ({
  fixture: "live",
  patch: {
    current: {
      sprint: SEATED[seat],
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

const QUARTERS = [
  ORDER.slice(0, 6),
  ORDER.slice(6, 12),
  ORDER.slice(12, 17),
  ORDER.slice(17),
];

/** Each seat's site, POOL at a time; each read and stopped before the next starts. */
async function eachSeat(
  crew: Crew,
  seats: readonly string[],
  read: (seat: string, shown: Shown) => Promise<void>,
  open?: (seat: string) => Promise<void>,
) {
  const queue = [...seats];
  const worker = async () => {
    for (let seat = queue.shift(); seat !== undefined; seat = queue.shift()) {
      const name = `pen-seat-${seat.replace(".", "-")}`;
      const answer = seatAnswer(seat);
      const site = await crew.site(name, answer, true);
      try {
        const body = crew.feed.body(name);
        const origin = crew.feed.origin;
        const pen = penFor(body, origin);
        const home = await untilHome(site.baseURL, pen.home, STATE_WAIT);
        expect
          .soft(
            home.seen,
            `the state / shows on the ${name} site within ${STATE_WAIT} ms`,
          )
          .toBe("live");
        await read(seat, {
          base: site.baseURL,
          where: `seat ${seat} (sprint ${SEATED[seat]})`,
          pen,
          penAt: (width: number) => penFor(body, origin, width),
          ageMs: 0,
        });
      } finally {
        await site.stop();
      }
      if (OPEN_SEATS.includes(seat) && open) await open(seat);
    }
  };
  await Promise.all(Array.from({ length: POOL }, worker));
}

/** L2's reads of the label in the band at one window, in Off (WebGL refused) or Full at rest. */
async function labelFits(page: Page, where: string, want: string) {
  const label = await penRead(page);
  const band = await bandRead(page, CLEAR);
  expect.soft(label.count, `one ${PEN} ${where}`).toBe(1);
  expect.soft(band.labelRects, `${PEN} one box ${where}`).toBe(1);
  expect
    .soft(
      label.lines[0]?.text,
      `line 1 (${want.length} characters) on one line ${where}`,
    )
    .toBe(want);
  expect.soft(label.lines.length, `${PEN}'s laid-out lines ${where}`).toBe(2);
  const [one, two] = label.lines;
  if (one && two)
    expect
      .soft(
        Math.abs(two.top - one.top - PITCH),
        `${PEN}'s lines ${PITCH} px apart ${where} (${(two.top - one.top).toFixed(2)})`,
      )
      .toBeLessThanOrEqual(0.5);
  expect
    .soft(band.clipped, `${PEN} clipped by an ancestor ${where}`)
    .toEqual([]);
  const { box } = label;
  const { plan } = band;
  expect
    .soft(
      box !== null && plan !== null && Math.abs(box.top - plan.top) <= SLACK,
      `${PEN}'s top on the band's rule ${where}: ${box?.top.toFixed(2)} against [data-plan]'s ${plan?.top.toFixed(2)}`,
    )
    .toBe(true);
  expect
    .soft(
      box !== null &&
        plan !== null &&
        box.left >= plan.left - 0.5 &&
        box.top >= plan.top - 0.5 &&
        box.right <= plan.right + 0.5 &&
        box.bottom <= plan.bottom + 0.5,
      `${PEN} inside [data-plan] ${where}: ${JSON.stringify(box)} in ${JSON.stringify(plan)}`,
    )
    .toBe(true);
  expect
    .soft(
      band.numbersNear,
      `plank numbers within ${CLEAR} px of ${PEN} ${where}`,
    )
    .toEqual([]);
  expect
    .soft(band.letteringMet, `other band lettering ${PEN} meets ${where}`)
    .toEqual([]);
  return { label, band };
}

async function fitAt(
  browser: Browser,
  seat: string,
  shown: Shown,
  crossed: string[],
) {
  const lines: string[] = [];
  /** The windows whose Off read is framed for Iris, by width: the Off read's line. */
  const framed = new Map<string, string>();
  /** The elbow's slide in Off, by width: Full's leader stands vertical only where it is 0. */
  const slides = new Map<string, number>();
  const wantAt = (width: number) => shown.penAt(width).label?.line1 ?? "";
  const n = String(shown.pen.label?.sprint ?? "");
  // Off: the 2D drawing, the leader's whole shape against the copper dot it leads from.
  const context = await browser.newContext({
    timezoneId: "America/Los_Angeles",
  });
  await context.addInitScript(installRgba);
  await context.addInitScript(refuseWebGl);
  const page = await context.newPage();
  try {
    for (const [width, height] of FIT_WINDOWS) {
      const where = `at ${at(width, height)} in Off, ${shown.where}`;
      await openHome(page, shown, width, height);
      const { label, band } = await labelFits(page, where, wantAt(width));
      const hull = await hullInk(page, CLEAR, HULL_2D);
      expect
        .soft(
          hull.pixels,
          `pixels of the 2D hull or a number's leader within ${CLEAR} px of ${PEN} ${where} (first at ${JSON.stringify(hull.first)})`,
        )
        .toBe(0);
      const dot = await dotRead(page);
      const ink = await leaderInk(
        page,
        (await resolveColors(page))["--foreground"]?.rgba ?? [0, 0, 0, 1],
      );
      const first = label.lines[0];
      const shape =
        ink && first
          ? leaderShape(
              ink,
              (first.top + first.bottom) / 2,
              await numbersRead(page),
            )
          : null;
      expect.soft(dot !== null, `the copper dot drawn ${where}`).toBe(true);
      expect
        .soft(shape !== null, `[data-pen-leader] painted ${where}`)
        .toBe(true);
      if (!dot || !shape || !first) continue;
      const { start, elbow, end } = shape;
      const labelBound =
        LABEL_NEAR[`${seat} at ${at(width, height)} in Off`] ?? CLEAR;
      expect
        .soft(
          await onOwnLabel(page, shape, label, first, labelBound),
          `the leader's ink within ${labelBound} px of its own label's glyphs (its foot excepted) ${where}`,
        )
        .toEqual([]);
      // The lowest pixel's centre is half a pixel above the line's foot, 3 px above the dot's top,
      // read within the slope's bound as Full's ride is (Atlas's ruling on 9ccbaf7).
      const offDegrees =
        (Math.atan2(
          Math.abs(elbow - start.x),
          Math.max(1, start.y - (first.top + first.bottom) / 2),
        ) *
          180) /
        Math.PI;
      const offBound = offDegrees > RIDE_STEEP_FROM ? RIDE_STEEP : RIDE;
      expect
        .soft(
          Math.abs(start.x - dot.cx) <= offBound &&
            Math.abs(start.y + 0.5 - (dot.top - LEAD_GAP)) <= offBound,
          `the leader (${offDegrees.toFixed(0)} degrees from vertical) starts ${LEAD_GAP} px above the dot's top, within ${offBound} px, ${where}: its lowest pixel at ${start.x.toFixed(1)}, ${start.y.toFixed(1)}; the dot's centre ${dot.cx.toFixed(1)}, top ${dot.top.toFixed(1)}`,
        )
        .toBe(true);
      expect
        .soft(
          Math.abs(shape.run - FOOT) <= 2,
          `the leader's foot runs ${FOOT} px at line 1's middle ${where}: ${shape.run.toFixed(1)} px`,
        )
        .toBe(true);
      const slide = elbow - start.x;
      const steps = Math.round(Math.abs(slide) / STEP);
      expect
        .soft(
          Math.abs(Math.abs(slide) - steps * STEP) <= SLACK + 0.5 &&
            Math.abs(slide) <= MAX_SLIDE + SLACK,
          `the elbow slid ${slide.toFixed(1)} px, in ${STEP} px steps up to ${MAX_SLIDE}, ${where}`,
        )
        .toBe(true);
      // Number by number: cleared by CLEAR px, or crossed by the chip rule; the pencil's own
      // number never touched.
      expect
        .soft(
          uncleared(shape, n, CLEAR),
          `plank numbers the leader neither clears by ${CLEAR} px nor crosses by the chip rule ${where}`,
        )
        .toEqual([]);
      expect
        .soft(
          Math.min(
            ...shape.gaps.filter((g) => g.text === n).map((g) => g.gap),
            Number.POSITIVE_INFINITY,
          ),
          `the leader's ink off the pencil's own number ${n}'s glyphs ${where}`,
        )
        .toBeGreaterThan(0);
      const chipsCrossed = crossedChips(shape, n);
      if (chipsCrossed.length > 0)
        crossed.push(
          `${at(width, height)} seat ${seat} in Off: ${chipsCrossed.join("; ")}`,
        );
      // The copper dot keeps 2 px off its own number's glyphs (but where the tip drawn before Ga
      // does not: DOT_BEFORE_GA, reported).
      const own = (await numbersRead(page)).find((x) => x.text === n);
      const dotGap = own
        ? Math.hypot(
            Math.max(0, own.left - dot.cx, dot.cx - own.right),
            Math.max(0, own.top - dot.cy, dot.cy - own.bottom),
          ) - dot.r
        : Number.POSITIVE_INFINITY;
      if (DOT_BEFORE_GA.includes(`${seat} at ${at(width, height)}`))
        note(
          test.info(),
          "dot before Ga",
          `seat ${seat} ${where}: the tip ${dotGap.toFixed(1)} px off ${n}'s glyphs (PENCIL.tip, a follow-up)`,
        );
      else
        expect
          .soft(
            dotGap,
            `the copper dot off its own number ${n}'s glyphs ${where}`,
          )
          .toBeGreaterThanOrEqual(CHIP - CHIP_READ);
      expect
        .soft(
          shape.points.filter(
            (p) => Math.hypot(p.x - dot.cx, p.y - dot.cy) < dot.r,
          ).length,
          `leader pixels on the copper dot ${where}`,
        )
        .toBe(0);
      const box = label.box;
      expect
        .soft(
          box !== null &&
            box.left < dot.cx + dot.r &&
            box.right > dot.cx - dot.r &&
            box.top < dot.cy + dot.r &&
            box.bottom > dot.cy - dot.r,
          `${PEN} over the copper dot ${where}`,
        )
        .toBe(false);
      // The words' side: the label's middle against the elbow (the foot points there too, read above).
      const right = box ? (box.left + box.right) / 2 > elbow : end > elbow;
      const fromMiddle = dot.cx - (band.middle ?? 0);
      const toBow = fromMiddle > FLIP;
      // The turn (Atlas's amendment after fix round 2): where no slide clears with the words on
      // the window's own side, the page turns them to the elbow's other side, and says so for the
      // strip's band of scales as --pen-o1..3 (1 where turned). The band is read from the wide
      // drawing's own scale, px a unit: under 0.85, to 1.1, from 1.1.
      const turn = await page.evaluate((selector) => {
        const svg = [
          ...document.querySelectorAll("main > [data-plan] .plan-wide svg"),
        ].find((e) => e.getClientRects().length > 0) as
          | SVGSVGElement
          | undefined;
        const m = svg?.getScreenCTM();
        const scale = m ? Math.hypot(m.a, m.b) : Number.NaN;
        const band = scale < 0.85 ? 1 : scale < 1.1 ? 2 : 3;
        const el = document.querySelector(selector);
        const value = el
          ? getComputedStyle(el).getPropertyValue(`--pen-o${band}`).trim()
          : "";
        return { scale, band, turned: Number.parseFloat(value) === 1 };
      }, "[data-pen-leader]");
      const wantRight = turn.turned ? toBow : !toBow;
      expect
        .soft(
          right,
          `the words run ${wantRight ? "toward the bow" : "aft"}${turn.turned ? ", turned by the page for its band" : ""} ${where}: the dot ${fromMiddle.toFixed(1)} px from the band's middle (scale ${turn.scale.toFixed(3)}, band ${turn.band}${turn.turned ? ", --pen-o turned" : ""})`,
        )
        .toBe(wantRight);
      if (box)
        expect
          .soft(
            right
              ? box.left >= end - 2 * SLACK
              : Math.abs(box.right - end) <= 2 * SLACK + 2,
            `${PEN} ${right ? "after the leader's foot" : "right-aligned at the leader's foot"} ${where}: ${JSON.stringify(box)}, foot at ${end.toFixed(1)}`,
          )
          .toBe(true);
      const line = `${at(width, height)} seat ${seat}: label ${box?.left.toFixed(0)}..${box?.right.toFixed(0)} at ${box?.top.toFixed(0)}, slide ${slide.toFixed(0)}, ${right ? "bow-ward" : "aft"}, nearest number ${Math.min(...shape.gaps.map((g) => g.gap)).toFixed(1)} px`;
      // The server's slides per band of scales, beside the painted one (for the log, not the oracle).
      const served = await page.evaluate(() => {
        const el = document.querySelector("[data-pen-leader]");
        if (!el) return "no leader";
        const s = getComputedStyle(el);
        return ["--pen-s1", "--pen-s2", "--pen-s3"]
          .map((v) => `${v} ${s.getPropertyValue(v).trim() || "unset"}`)
          .join(", ");
      });
      lines.push(`${line} (${served})`);
      slides.set(`${width}`, slide);
      // Iris's frames: every seat whose elbow slides 60 px or more, or whose leader crosses a chip.
      if (Math.abs(slide) >= CROP_SLIDE || crossedChips(shape, n).length > 0) {
        const crossings = shape.crossings
          .map(
            (c) =>
              `${c.text} above ${c.above?.toFixed(1) ?? "none"}, below ${c.below?.toFixed(1) ?? "none"}`,
          )
          .join("; ");
        framed.set(
          `${width}`,
          `${line}${crossings ? `; crossings ${crossings}` : ""}`,
        );
        await cropBand(
          page,
          seat,
          width,
          height,
          "off",
          framed.get(`${width}`) ?? "",
        );
      }
    }
  } finally {
    await context.close();
  }
  // Full at rest: the 3D hull the canvas paints, and the numbers riding it (read where the 3D sets
  // them, their boxes with the chunk's transform), clear of the label and the leader.
  for (const [width, height] of FIT_WINDOWS) {
    const where = `at ${at(width, height)} in Full, ${shown.where}`;
    const run = await openModel(browser, { width, height });
    try {
      await run.goto(`${shown.base}/`);
      await chosen(run);
      const { label } = await labelFits(run.page, where, wantAt(width));
      const hull = await hullInk(run.page, CLEAR, HULL_3D);
      expect
        .soft(
          hull.pixels,
          `pixels the canvas paints within ${CLEAR} px of ${PEN} ${where} (first at ${JSON.stringify(hull.first)})`,
        )
        .toBe(0);
      // Over the settled 3D the chunk moves the words with its dot: unslid, the leader stands
      // vertical within 1 px; slid, its start rides the 3D's copper dot within RIDE px (Atlas's
      // ruling: a slid leader's angle is the drafted elbow).
      const ink = await leaderInk(
        run.page,
        (await resolveColors(run.page))["--foreground"]?.rgba ?? [0, 0, 0, 1],
      );
      const first = label.lines[0];
      const mid = first ? (first.top + first.bottom) / 2 : Number.NaN;
      const shape =
        ink && first
          ? leaderShape(ink, mid, await numbersRead(run.page))
          : null;
      expect
        .soft(shape !== null, `[data-pen-leader] painted ${where}`)
        .toBe(true);
      if (shape && first)
        expect
          .soft(
            await onOwnLabel(run.page, shape, label, first),
            `the leader's ink within ${CLEAR} px of its own label's glyphs (its foot excepted) ${where}`,
          )
          .toEqual([]);
      // Full's own slide, the chunk's: read from the leader as painted (its elbow from its start),
      // with the chunk's --pen-slide3 beside it in the log.
      const slid = shape ? shape.elbow - shape.start.x : undefined;
      note(
        test.info(),
        "full slide",
        `seat ${seat} ${where}: painted ${slid?.toFixed(1) ?? "none"} px, --pen-slide3 ${await run.page.evaluate(
          (s) =>
            document.querySelector(s)
              ? getComputedStyle(document.querySelector(s) as Element)
                  .getPropertyValue("--pen-slide3")
                  .trim() || "unset"
              : "no leader",
          "[data-pen-leader]",
        )}, Off's ${slides.get(`${width}`)?.toFixed(1) ?? "none"}`,
      );
      if (shape && slid !== undefined && Math.abs(slid) < STEP / 2) {
        const xs = shape.rows.filter((r) => r.cover >= 0.5).map((r) => r.x);
        expect
          .soft(
            xs.length ? Math.max(...xs) - Math.min(...xs) : Number.NaN,
            `the unslid leader vertical within 1 px ${where} (its rows' ink centres from ${Math.min(...xs).toFixed(1)} to ${Math.max(...xs).toFixed(1)})`,
          )
          .toBeLessThanOrEqual(1);
        // The same read of the canvas's dot as the slid seats', for scale (reported).
        const dot = await canvasDot(run.page, shape.start.x);
        note(
          test.info(),
          "dot ride",
          `unslid seat ${seat} ${where}: the leader's lowest row at ${shape.start.x.toFixed(1)}, ${shape.start.y.toFixed(1)}; the canvas's dot ${JSON.stringify(dot)}`,
        );
      } else if (shape) {
        const dot = await canvasDot(run.page, shape.start.x);
        const degrees =
          (Math.atan2(
            Math.abs(shape.elbow - shape.start.x),
            Math.max(1, shape.start.y - mid),
          ) *
            180) /
          Math.PI;
        const ride = degrees > RIDE_STEEP_FROM ? RIDE_STEEP : RIDE;
        expect
          .soft(
            dot !== null &&
              Math.abs(shape.start.x - dot.cx) <= ride &&
              Math.abs(shape.start.y + 0.5 - (dot.top - LEAD_GAP)) <= ride,
            `the slid leader's start (${degrees.toFixed(0)} degrees from vertical) rides the 3D's copper dot within ${ride} px ${where}: its lowest row at ${shape.start.x.toFixed(1)}, ${shape.start.y.toFixed(1)}; the canvas's dot ${JSON.stringify(dot)}`,
          )
          .toBe(true);
      }
      // Over the settled 3D the chunk chooses the slide against the numbers the 3D sets (Atlas's
      // ruling after Iris's frames): every other number 4 px off the leader's ink, or (no slide
      // clearing it) crossed through its chip's top and bottom, 3 px inside its sides, ink on both
      // sides and 2 px off its glyphs. The pencil's own number untouched.
      const chipped = FULL_CHIPPED[`${seat} at ${at(width, height)}`];
      if (shape) {
        expect
          .soft(
            uncleared(shape, n, CLEAR).filter(
              (u) => !u.startsWith(`${chipped} `),
            ),
            `the 3D's plank numbers the leader neither clears nor crosses by the rule ${where}`,
          )
          .toEqual([]);
        if (chipped) {
          const gap = shape.gaps.find((g) => g.text === chipped)?.gap;
          expect
            .soft(
              gap,
              `the leader's ink off ${chipped}'s glyphs, set on the dot (FULL_CHIPPED) ${where}`,
            )
            .toBeGreaterThanOrEqual(CHIP - CHIP_READ);
          // Read in the page (openModel's context has no __rgba): the span's own fill or its
          // pseudo-elements', any of them opaque in the ground's colour.
          const chip = await run.page.evaluate((text) => {
            const canvas = document.createElement("canvas");
            canvas.width = 1;
            canvas.height = 1;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            const rgba = (c: string) => {
              if (!ctx || c === "transparent" || c === "rgba(0, 0, 0, 0)")
                return null;
              ctx.clearRect(0, 0, 1, 1);
              ctx.fillStyle = "#000";
              ctx.fillStyle = c;
              ctx.fillRect(0, 0, 1, 1);
              const [r = 0, g = 0, b = 0, a = 0] = ctx.getImageData(
                0,
                0,
                1,
                1,
              ).data;
              return [r, g, b, a / 255];
            };
            const view = [
              ...document.querySelectorAll("main > [data-plan] .plan-view"),
            ].find((v) => v.getClientRects().length > 0);
            const span = [
              ...(view?.querySelectorAll(":scope > span.plan-plank") ?? []),
            ].find((s) => (s.textContent ?? "").trim() === text);
            const probe = document.createElement("div");
            probe.style.backgroundColor = "var(--background)";
            document.body.append(probe);
            const ground = rgba(getComputedStyle(probe).backgroundColor);
            probe.remove();
            const fills = span
              ? ([null, "::before", "::after"] as const).map((p) =>
                  rgba(getComputedStyle(span, p).backgroundColor),
                )
              : [];
            return { found: Boolean(span), fills, ground };
          }, chipped);
          expect
            .soft(
              chip.ground !== null &&
                chip.fills.some(
                  (f) =>
                    f !== null &&
                    (f[3] ?? 0) >= 1 &&
                    f
                      .slice(0, 3)
                      .every(
                        (v, i) => Math.abs(v - (chip.ground?.[i] ?? -9)) <= 1,
                      ),
                ),
              `${chipped} on an opaque chip of the ground's colour ${where}: ${JSON.stringify(chip)}`,
            )
            .toBe(true);
        }
        expect
          .soft(
            Math.min(
              ...shape.gaps.filter((g) => g.text === n).map((g) => g.gap),
              Number.POSITIVE_INFINITY,
            ),
            `the leader's ink off the pencil's own number ${n}'s glyphs ${where}`,
          )
          .toBeGreaterThan(0);
        expect
          .soft(
            Math.abs(shape.elbow - shape.start.x),
            `the elbow's slide from the leader's start ${where}`,
          )
          .toBeLessThanOrEqual(MAX_SLIDE + SLACK);
      }
      const off = framed.get(`${width}`);
      if (off !== undefined)
        await cropBand(run.page, seat, width, height, "full", off);
    } finally {
      await run.close();
    }
  }
  return lines;
}

/**
 * The other numbers (not the pencil's own, `own`) a leader neither clears by `bound` px nor crosses
 * by the chip rule: through the chip's top and bottom, ink on both sides, 3 px or more inside its
 * sides, and its ink CHIP px off the glyphs. Each named with its gap and crossing.
 */
function uncleared(
  shape: NonNullable<ReturnType<typeof leaderShape>>,
  own: string,
  bound: number,
) {
  return shape.gaps
    .filter((g) => g.text !== own && g.gap < bound)
    .filter((g) => {
      const c = shape.crossings.find((x) => x.text === g.text);
      const crossed =
        c !== undefined &&
        c.above !== null &&
        c.below !== null &&
        c.above >= 3 &&
        c.below >= 3;
      return !(crossed && g.gap >= CHIP - CHIP_READ);
    })
    .map((g) => {
      const c = shape.crossings.find((x) => x.text === g.text);
      return `${g.text} ${g.gap.toFixed(1)} px${c ? `, above ${c.above?.toFixed(1) ?? "none"}, below ${c.below?.toFixed(1) ?? "none"} from its chip's sides` : ""}`;
    });
}

/**
 * Full at rest with its replay done (data-moment "done", or none where nothing replays): the chunk
 * chooses the leader's slide only then (Atlas, relaying Forge).
 */
async function chosen(run: ModelRun) {
  await restPlayed(run);
  const end = Date.now() + FIRST;
  for (;;) {
    const moment = await run.page.evaluate(
      () =>
        document.querySelector("[data-model]")?.getAttribute("data-moment") ??
        null,
    );
    if (moment === null || moment === "done") break;
    if (Date.now() > end) {
      expect
        .soft(moment, "[data-model]'s data-moment at rest in Full")
        .toBe("done");
      break;
    }
    await pause(100);
  }
  await run.page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      ),
  );
}

/**
 * The leader's ink within `bound` px of its own label's ink, both lines, as painted (Atlas's ruling
 * after Iris's frames: a leader ran through line 2's "UTC"), its foot excepted: the run at line 1's
 * middle from the elbow to the foot's end, which meets the words by design. Each named by the
 * character holding the nearest label ink, the leader's pixel and the gap, ink edge to ink edge.
 */
async function onOwnLabel(
  page: Page,
  shape: NonNullable<ReturnType<typeof leaderShape>>,
  label: PenRead,
  first: PenRead["lines"][number],
  bound = CLEAR,
) {
  const mid = (first.top + first.bottom) / 2;
  const [lo, hi] = [
    Math.min(shape.elbow, shape.end),
    Math.max(shape.elbow, shape.end),
  ];
  const foot = (p: { x: number; y: number }) =>
    // Two rows each side of the middle: a 1 px run on a half pixel paints two rows of ink.
    Math.abs(p.y - mid) <= 2.5 && p.x >= lo - 1 && p.x <= hi + 1;
  const ink = await labelInk(page);
  const out: string[] = [];
  for (const p of shape.points) {
    if (foot(p)) continue;
    let best: { x: number; y: number } | null = null;
    let gap = Number.POSITIVE_INFINITY;
    for (const l of ink) {
      const d = Math.hypot(p.x - l.x, p.y - l.y) - 1;
      if (d < gap) {
        gap = d;
        best = l;
      }
    }
    if (!best || gap >= bound) continue;
    const at = best;
    const c = label.lines
      .flatMap((line) => line.chars.map((ch) => ({ ...ch, line: line.text })))
      .find(
        (ch) =>
          at.x >= ch.left &&
          at.x <= ch.right &&
          at.y >= ch.top &&
          at.y <= ch.bottom,
      );
    out.push(
      `${c ? `"${c.ch}" of "${c.line.slice(0, 24)}"` : "the label"} ${gap.toFixed(1)} px from the leader at ${p.x.toFixed(1)}, ${p.y.toFixed(1)}`,
    );
  }
  return [...new Set(out)].slice(0, 8);
}

/**
 * The other numbers the leader passes within CLEAR px of, each with its crossing read (the chip's
 * sides from the ink over and under it): Iris's list of where the leader is broken.
 */
function crossedChips(
  shape: NonNullable<ReturnType<typeof leaderShape>>,
  own: string,
) {
  return shape.gaps
    .filter((g) => g.text !== own && g.gap < CLEAR)
    .map((g) => {
      const c = shape.crossings.find((x) => x.text === g.text);
      return `${g.text} ${g.gap.toFixed(1)} px off its glyphs, above ${c?.above?.toFixed(1) ?? "none"}, below ${c?.below?.toFixed(1) ?? "none"} from its chip's sides`;
    });
}

/**
 * The copper dot the canvas paints near `x`: copper pixels (within 12 ΔE of --accent) in the band
 * with only [data-model] shown, those within 6 px of `x`; its top the highest, its centre the mean
 * x of the top 3 rows. The tip's run lies along the plank at the dot's middle, so it moves neither.
 */
async function canvasDot(page: Page, x: number) {
  const accent = (await resolveColors(page))["--accent"]?.rgba ?? [];
  const plan = await page.evaluate(() => {
    const r = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    return r
      ? {
          x: Math.max(0, r.left),
          y: Math.max(0, r.top),
          width: Math.min(r.right, innerWidth) - Math.max(0, r.left),
          height: Math.min(r.bottom, innerHeight) - Math.max(0, r.top),
        }
      : null;
  });
  if (!plan || plan.width <= 0 || plan.height <= 0) return null;
  const style = await page.addStyleTag({
    content: `body * { visibility: hidden !important; } ${HULL_3D} { visibility: visible !important; }`,
  });
  const shot = decodePng(await page.screenshot({ clip: plan }));
  await style.evaluate((node) => (node as Element).remove());
  const pts: { x: number; y: number }[] = [];
  for (let py = 0; py < shot.height; py++)
    for (let px = 0; px < shot.width; px++) {
      const i = (py * shot.width + px) * 4;
      const cx = plan.x + (px + 0.5) * (plan.width / shot.width);
      if (Math.abs(cx - x) > 6) continue;
      if (
        deltaE(
          [shot.data[i] ?? 0, shot.data[i + 1] ?? 0, shot.data[i + 2] ?? 0],
          accent,
        ) <= COPPER_DE
      )
        pts.push({
          x: cx,
          y: plan.y + (py + 0.5) * (plan.height / shot.height),
        });
    }
  if (pts.length === 0) return null;
  const top = Math.min(...pts.map((p) => p.y));
  const crown = pts.filter((p) => p.y < top + 3);
  return {
    cx: crown.reduce((s, p) => s + p.x, 0) / crown.length,
    top: top - 0.5,
  };
}

/**
 * An open seat's frames (OPEN_SEATS): the open fixture's run pencilled on the seat, at 1440 x 900
 * and 1024 x 768, in Off and Full; the label's fit asserted, the leader's nearest number logged.
 */
async function openFrames(browser: Browser, crew: Crew, seat: string) {
  const name = `pen-open-${seat.replace(".", "-")}`;
  const site = await crew.site(
    name,
    // No pull request: the open fixture's #78 is sprint 31 on the record, which would keep 31.
    {
      fixture: "open",
      patch: { current: { sprint: SEATED[seat], pr: null } },
    },
    true,
  );
  const lines: string[] = [];
  try {
    const body = crew.feed.body(name);
    const origin = crew.feed.origin;
    const home = await untilHome(site.baseURL, "open", STATE_WAIT);
    expect
      .soft(home.seen, `the state / shows on the ${name} site`)
      .toBe("open");
    const n = String(SEATED[seat] ?? "");
    for (const [width, height] of FIT_WINDOWS) {
      if (!CROP_WIDTHS.includes(width)) continue;
      const want = penFor(body, origin, width).label?.line1 ?? "";
      for (const mode of ["off", "full"] as const) {
        const where = `at ${at(width, height)} in ${mode === "off" ? "Off" : "Full"}, open seat ${seat} (sprint ${n})`;
        const run = await openModel(browser, {
          width,
          height,
          refuse: mode === "off",
        });
        try {
          await run.goto(`${site.baseURL}/`);
          if (mode === "full") await chosen(run);
          const { label } = await labelFits(run.page, where, want);
          const ink = await leaderInk(
            run.page,
            (await resolveColors(run.page))["--muted"]?.rgba ?? [0, 0, 0, 1],
          );
          const first = label.lines[0];
          const shape =
            ink && first
              ? leaderShape(
                  ink,
                  (first.top + first.bottom) / 2,
                  await numbersRead(run.page),
                )
              : null;
          if (shape && first)
            expect
              .soft(
                await onOwnLabel(run.page, shape, label, first),
                `the leader's ink within ${CLEAR} px of its own label's glyphs (its foot excepted) ${where}`,
              )
              .toEqual([]);
          const near = (shape?.gaps ?? [])
            .filter((g) => g.text !== n)
            .sort((a, b) => a.gap - b.gap)[0];
          if (shape)
            expect
              .soft(
                Math.abs(shape.elbow - shape.start.x),
                `the elbow's slide from the leader's start ${where}`,
              )
              .toBeLessThanOrEqual(MAX_SLIDE + SLACK);
          const line = `${where}: slide ${shape ? (shape.elbow - shape.start.x).toFixed(0) : "none"}, nearest number ${near ? `${near.text} ${near.gap.toFixed(1)} px` : "none"}${shape?.crossings.length ? `; crossings ${shape.crossings.map((c) => `${c.text} above ${c.above?.toFixed(1) ?? "none"}, below ${c.below?.toFixed(1) ?? "none"}`).join("; ")}` : ""}`;
          lines.push(line);
          await cropBand(run.page, `${seat}-open`, width, height, mode, line);
        } finally {
          await run.close();
        }
      }
    }
  } finally {
    await site.stop();
  }
  return lines;
}

/**
 * Saves the band at this window to PEN_CROPS (a folder outside the repository, when set), with a
 * line for it in the folder's list.txt: Iris's frames of the seats she reads before the merge.
 */
async function cropBand(
  page: Page,
  seat: string,
  width: number,
  height: number,
  mode: "off" | "full",
  line: string,
) {
  const dir = process.env.PEN_CROPS;
  if (!dir || !CROP_WIDTHS.includes(width)) return;
  const plan = await page.evaluate(() => {
    const r = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    return r
      ? {
          x: r.left,
          y: Math.max(0, r.top),
          width: r.width,
          height: Math.min(r.bottom, innerHeight) - Math.max(0, r.top),
        }
      : null;
  });
  if (!plan || plan.height <= 0) return;
  mkdirSync(dir, { recursive: true });
  const file = `seat-${seat}-${width}x${height}-${mode}.png`;
  await page.screenshot({ path: join(dir, file), clip: plan });
  appendFileSync(join(dir, "list.txt"), `${file}: ${line}\n`);
}

for (const [i, seats] of QUARTERS.entries()) {
  test(`L2 the fit, seats ${seats.join(", ")} (${i + 1} of 4): at 1440 x 900, 1366 x 625 and 1024 x 768, live, in Off (WebGL refused) and in Full at rest, with the pencil on each seat and the lead's role form at a cap (${CAP_WIDE} characters on ORDER's even seats, ${CAP_NARROW} on its odd ones; the oracle's line 1 at each width, the wide cap from ${WIDE_FROM}), [data-pen] is one box inside [data-plan], its top on the band's rule, its lines ${PITCH} px apart, line 1 on one line and clipped by nothing, clear of the hull's painted pixels (the 2D's in Off, the canvas's in Full), every plank number and, in Off, every number's leader by ${CLEAR} px, and meeting no other band lettering; in Off its leader, as painted, starts ${LEAD_GAP} px above the copper dot's top, runs to an elbow at line 1's middle slid in ${STEP} px steps up to ${MAX_SLIDE} px, then ${FOOT} px toward the words, its ink ${CLEAR} px off every other plank number's glyphs and touching the pencil's own nowhere, or, number by number where no slide clears it, ${CHIP} px with the leader crossing its chip through the chip's top and bottom, ink above and below, 3 px or more inside its sides (each crossing read from the paint and reported); the copper dot ${CHIP} px off its own number's glyphs; covering no part of the dot, its ink ${CLEAR} px off its own label's glyphs but for the foot (Off and Full, and on the open frames); in Full at rest with the replay done, where Full's own slide is 0, the leader stands vertical within 1 px, and slid, its start rides the canvas's copper dot within ${RIDE} px (${RIDE_STEEP} px past ${RIDE_STEEP_FROM} degrees) (and the 3D's numbers, as the model sets them, cleared by ${CLEAR} px or crossed by the chip rule, the pencil's own untouched, the slide at most ${MAX_SLIDE} px from the start); the tip's own pre-Ga nearness at 6.0 and 3.0 reported (Atlas's named exception; 4.0's 105 at 1024 retired in sprint 113, Gc's give-way leading it out), and open 6.1's frames read for Iris, its slide at most ${MAX_SLIDE} px from the leader's start; the words run toward the bow, or aft and right-aligned once the dot is more than ${FLIP} px past the band's middle toward the bow, or the other way where the page turns them for its band (--pen-o1..3, where no slide clears on the window's own side); 4.1 at 1024 in Off held to 3.5 px off its label`, async ({
    browser,
    crew,
  }) => {
    test.setTimeout(600_000);
    const lines: string[] = [];
    const crossed: string[] = [];
    await eachSeat(
      crew,
      seats,
      async (seat, shown) => {
        lines.push(...(await fitAt(browser, seat, shown, crossed)));
      },
      async (seat) => {
        lines.push(...(await openFrames(browser, crew, seat)));
      },
    );
    note(test.info(), "fit", lines.sort().join("; "));
    // For Iris: the broken seats' crossings, each one's distance from its chip's sides.
    note(
      test.info(),
      "crossings",
      crossed.sort().join("; ") || "no broken seat here",
    );
  });
}

// ---------------------------------------------------------------------------------------------

/** L3's windows: every pinned window the contract names. */
const FIRST_WINDOWS = [
  [1440, 900],
  [1366, 625],
  [1024, 768],
  [792, 575],
  [768, 1024],
  [390, 664],
  [375, 548],
  [360, 560],
  [390, 844],
  [320, 568],
] as const;

type Boxes = Record<string, [number, number, number, number] | null>;

/** The contact links and every shown box above the band, by name, and CLS after load plus 2 s. */
async function firstWindow(
  browser: Browser,
  shown: Shown,
  width: number,
  height: number,
) {
  const context = await browser.newContext({
    timezoneId: "America/Los_Angeles",
  });
  await context.addInitScript(installRgba);
  await context.addInitScript(refuseWebGl);
  const page = await context.newPage();
  try {
    await watchLayoutShift(page);
    await openHome(page, shown, width, height);
    await pause(2000);
    return await page.evaluate(() => {
      const quad = (el: Element) => {
        const r = el.getBoundingClientRect();
        return [r.left, r.top, r.width, r.height].map(
          (v) => Math.round(v * 10) / 10,
        ) as [number, number, number, number];
      };
      const shownEl = (el: Element) => el.getClientRects().length > 0;
      const links: Boxes = {};
      for (const a of document.querySelectorAll(
        "main > header .title-contact a",
      ))
        links[a.getAttribute("href") ?? ""] = shownEl(a) ? quad(a) : null;
      const plan = document.querySelector("main > [data-plan]");
      const bandTop = plan?.getBoundingClientRect().top ?? 0;
      const above: Boxes = {};
      const named = [
        ["h1", "main > header h1"],
        ["role", "main > header .title-role"],
        ["lead", "main > header .title-lead"],
        ["notes", "main > header [data-notes]"],
        ["key plan", "main > [data-key-plan]"],
        ["bar", "body > header"],
        ["motion", "main [data-motion]"],
      ] as const;
      for (const [name, selector] of named)
        for (const [i, el] of [
          ...document.querySelectorAll(selector),
        ].entries())
          if (shownEl(el) && el.getBoundingClientRect().bottom <= bandTop + 0.5)
            above[`${name} ${i}`] = quad(el);
      above.plan = plan ? quad(plan) : null;
      return {
        links,
        above,
        cls: (window as Window & { __cls?: number }).__cls ?? -1,
      };
    });
  } finally {
    await context.close();
  }
}

test("L3 the links and the first window: at 1440 x 900, 1366 x 625, 1024 x 768, 792 x 575, 768 x 1024, 390 x 664, 375 x 548, 360 x 560, 390 x 844 and 320 x 568, WebGL refused, on the live, open and production-shaped live fixtures, every contact link in main > header's contact row has the box it has on the down server, every shown box above [data-plan] (the h1, role, lead, notes, key plan, bar and motion control) and [data-plan]'s own are the down server's, to 0.5 px, and CLS over load plus 2 s is 0; and in Full on the live fixture at 1440 x 900 and 1024 x 768, CLS from load to rest plus 1 s is 0", async ({
  browser,
  crew,
}) => {
  test.setTimeout(600_000);
  const states = [
    await shownOn(crew, "home-live"),
    await shownOn(crew, "home-open"),
    await shownOn(crew, "pen-production"),
  ];
  const moved = (a: Boxes, b: Boxes) =>
    [...new Set([...Object.keys(a), ...Object.keys(b)])]
      .filter((k) => {
        const [p, q] = [a[k], b[k]];
        if (!p || !q) return p !== q;
        return p.some((v, i) => Math.abs(v - (q[i] ?? Number.NaN)) > 0.5);
      })
      .map(
        (k) => `${k}: ${JSON.stringify(a[k])} against ${JSON.stringify(b[k])}`,
      );
  for (const [width, height] of FIRST_WINDOWS) {
    const base = await firstWindow(browser, DOWN, width, height);
    expect
      .soft(base.cls, `CLS on ${DOWN.where} at ${at(width, height)}`)
      .toBe(0);
    for (const shown of states) {
      const where = `at ${at(width, height)} on ${shown.where}`;
      const read = await firstWindow(browser, shown, width, height);
      expect
        .soft(
          moved(read.links, base.links),
          `contact links moved from the down server's ${where}`,
        )
        .toEqual([]);
      expect
        .soft(
          moved(read.above, base.above),
          `boxes above the band moved from the down server's ${where}`,
        )
        .toEqual([]);
      expect.soft(read.cls, `CLS over load plus 2 s ${where}`).toBe(0);
    }
  }
  // In Full the chunk moves the words with its dot by transform: no shift from load to rest.
  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
  ] as const) {
    const live = states[0];
    if (!live) continue;
    const run = await openModel(browser, { width, height });
    try {
      await watchLayoutShift(run.page);
      await run.goto(`${live.base}/`);
      await restPlayed(run);
      await pause(1000);
      const cls = await run.page.evaluate(
        () => (window as Window & { __cls?: number }).__cls ?? -1,
      );
      expect
        .soft(
          cls,
          `CLS from load to rest plus 1 s in Full at ${at(width, height)} on ${live.where}`,
        )
        .toBe(0);
    } finally {
      await run.close();
    }
  }
});

// ---------------------------------------------------------------------------------------------

/** L4's windows below 1024: the phone the contract names first, then where the line lives. */
const PHONE_WINDOWS = [
  [320, 568],
  [390, 664],
  [768, 1024],
  [1023, 768],
] as const;

/** Copper pixels in the crew line's box, against --accent within this ΔE. */
const COPPER_DE = 12;

test(`L4 the phone line: below 1024 (320 x 568, 390 x 664, 768 x 1024 and 1023 x 768), WebGL refused, on the live fixtures with someone at work p[data-crew-line] is one line of at most ${CREW_CAP} characters, its words the oracle's; its copper dot shows (copper pixels in its box, and --accent painted only inside it beyond B4.17's parts) only while live, never on the open, resting, idle or down states; and neither the crew line nor the label covers any part of the drawing's copper dot (W12's)`, async ({
  page,
  crew,
}) => {
  test.setTimeout(600_000);
  const states: Shown[] = [DOWN];
  for (const name of Object.keys(ANSWERS))
    states.push(await shownOn(crew, name));
  for (const shown of states) {
    for (const [width, height] of PHONE_WINDOWS) {
      const where = `at ${at(width, height)} on ${shown.where}`;
      await openHome(page, shown, width, height);
      const line = await crewLineRead(page, "main > header");
      expect
        .soft(line.text, `${CREW_LINE}'s words ${where}`)
        .toBe(shown.pen.crew);
      const laid = await linesRead(page, `main > header ${CREW_LINE}`);
      expect
        .soft(
          laid.lines.map((l) => l.text),
          `${CREW_LINE}'s laid-out lines ${where}`,
        )
        .toEqual([shown.pen.crew]);
      expect
        .soft(line.text.length, `${CREW_LINE}'s characters ${where}`)
        .toBeLessThanOrEqual(CREW_CAP);
      const accent = (await resolveColors(page))["--accent"]?.rgba ?? [];
      // The dot may hang outside the line's box (in the margin): read the line's and its parts'.
      const reach = await page.evaluate((selector) => {
        const el = document.querySelector(`main > header ${selector}`);
        if (!el || el.getClientRects().length === 0) return null;
        const boxes = [el, ...el.querySelectorAll("*")]
          .filter((e) => e.getClientRects().length > 0)
          .map((e) => e.getBoundingClientRect());
        return {
          left: Math.min(...boxes.map((b) => b.left)),
          top: Math.min(...boxes.map((b) => b.top)),
          right: Math.max(...boxes.map((b) => b.right)),
          bottom: Math.max(...boxes.map((b) => b.bottom)),
        };
      }, CREW_LINE);
      const copper = reach ? await copperPixels(page, reach, accent) : 0;
      if (shown.pen.dot)
        expect
          .soft(copper, `copper pixels of the dot in ${CREW_LINE} ${where}`)
          .toBeGreaterThan(8);
      else
        expect.soft(copper, `copper pixels in ${CREW_LINE} ${where}`).toBe(0);
      expect
        .soft(
          await copperBeyond(page, accent, CREW_LINE),
          `--accent painted beyond B4.17's parts and ${CREW_LINE} ${where}`,
        )
        .toEqual([]);
      const cover = await page.evaluate(
        ({ selector, pen }) => {
          const tip = [...document.querySelectorAll("[data-tip]")].find(
            (el) => el.getClientRects().length > 0,
          );
          if (!tip) return { tip: false, over: [] as string[] };
          const t = tip.getBoundingClientRect();
          const over: string[] = [];
          for (const [what, el] of [
            [
              "the crew line",
              document.querySelector(`main > header ${selector}`),
            ],
            ["the label", document.querySelector(pen)],
          ] as const) {
            if (!el || el.getClientRects().length === 0) continue;
            const b = el.getBoundingClientRect();
            if (
              b.left < t.right &&
              b.right > t.left &&
              b.top < t.bottom &&
              b.bottom > t.top
            )
              over.push(
                `${what} ${JSON.stringify([b.left, b.top, b.right, b.bottom])} over the tip ${JSON.stringify([t.left, t.top, t.right, t.bottom])}`,
              );
          }
          return { tip: true, over };
        },
        { selector: CREW_LINE, pen: PEN },
      );
      expect.soft(cover.over, `words over the copper dot ${where}`).toEqual([]);
    }
  }
});

/** Pixels within `COPPER_DE` of --accent in `box`, on a screenshot. */
async function copperPixels(
  page: Page,
  box: { left: number; top: number; right: number; bottom: number },
  accent: number[],
) {
  const clip = {
    x: Math.max(0, box.left - 1),
    y: Math.max(0, box.top - 1),
    width: box.right - box.left + 2,
    height: box.bottom - box.top + 2,
  };
  if (clip.width <= 0 || clip.height <= 0) return 0;
  const image = decodePng(await page.screenshot({ clip }));
  let n = 0;
  for (let i = 0; i < image.data.length; i += 4)
    if (
      deltaE(
        [image.data[i] ?? 0, image.data[i + 1] ?? 0, image.data[i + 2] ?? 0],
        accent,
      ) <= COPPER_DE
    )
      n++;
  return n;
}

// ---------------------------------------------------------------------------------------------

test("L5 the sweeps: at 1440 x 900 and 390 x 664, light and dark, WebGL refused, on the live, open and production-shaped live fixtures, axe with B4.24's strict tags is clean, nothing overflows sideways, every character of [data-pen] and p[data-crew-line] is 13 px or more, and each of the label's two lines and the crew line meets 4.5:1 against the ground it is set on", async ({
  page,
  crew,
}) => {
  test.setTimeout(600_000);
  const states = [
    await shownOn(crew, "home-live"),
    await shownOn(crew, "home-open"),
    await shownOn(crew, "pen-production"),
  ];
  for (const shown of states) {
    for (const scheme of SCHEMES) {
      await page.emulateMedia({ colorScheme: scheme });
      for (const [width, height] of [
        [1440, 900],
        [390, 664],
      ] as const) {
        const where = `at ${at(width, height)}, ${scheme}, on ${shown.where}`;
        await openHome(page, shown, width, height);
        const axe = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
        expect
          .soft(
            axe.violations.map(
              (v) =>
                `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
            ),
            `axe ${where}`,
          )
          .toEqual([]);
        expect
          .soft(await horizontalOverflow(page), `sideways overflow ${where}`)
          .toBeLessThanOrEqual(0);
        const reads = await page.evaluate(
          ({ pen, crewLine }) => {
            const rgba = (
              window as Window & { __rgba?: (c: string) => number[] | null }
            ).__rgba;
            const groundOf = (el: Element) => {
              // The first opaque background up the tree, layered over by every translucent one.
              const layers: number[][] = [];
              for (let e: Element | null = el; e; e = e.parentElement) {
                const c = rgba?.(getComputedStyle(e).backgroundColor);
                if (c && c[3] !== undefined && c[3] > 0) {
                  layers.push(c);
                  if (c[3] >= 1) break;
                }
              }
              const root = rgba?.(
                getComputedStyle(document.documentElement).backgroundColor,
              ) ?? [255, 255, 255, 1];
              return { layers, root };
            };
            const out: {
              what: string;
              size: number;
              color: number[] | null;
              ground: ReturnType<typeof groundOf>;
            }[] = [];
            for (const [what, selector] of [
              ["the label", pen],
              ["the crew line", `main > header ${crewLine}`],
            ] as const) {
              const root = document.querySelector(selector);
              if (!root || root.getClientRects().length === 0) continue;
              const walker = document.createTreeWalker(
                root,
                NodeFilter.SHOW_TEXT,
              );
              for (
                let node = walker.nextNode();
                node;
                node = walker.nextNode()
              ) {
                const parent = node.parentElement;
                if (!parent || !(node.textContent ?? "").trim()) continue;
                const style = getComputedStyle(parent);
                out.push({
                  what: `${what}: "${(node.textContent ?? "").trim().slice(0, 30)}"`,
                  size: Number.parseFloat(style.fontSize),
                  color: rgba?.(style.color) ?? null,
                  ground: groundOf(parent),
                });
              }
            }
            return out;
          },
          { pen: PEN, crewLine: CREW_LINE },
        );
        expect
          .soft(
            reads.length,
            `texts of the label (from 1024) and the crew line (below) ${where}`,
          )
          .toBeGreaterThan(0);
        for (const r of reads) {
          expect
            .soft(r.size, `${r.what}'s size ${where}`)
            .toBeGreaterThanOrEqual(13);
          let ground: Rgb = [
            r.ground.root[0] ?? 255,
            r.ground.root[1] ?? 255,
            r.ground.root[2] ?? 255,
          ];
          for (const layer of [...r.ground.layers].reverse())
            ground = composite(
              layer as [number, number, number, number],
              ground,
            );
          const color = r.color
            ? composite(r.color as [number, number, number, number], ground)
            : null;
          const ratio = color ? contrast(color, ground) : 0;
          expect
            .soft(
              ratio,
              `${r.what}'s contrast ${where} (${JSON.stringify(color?.map(Math.round))} on ${JSON.stringify(ground.map(Math.round))})`,
            )
            .toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  }
});
