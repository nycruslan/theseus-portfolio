import { expect, type Page } from "@playwright/test";
import {
  type Answer,
  STATE_WAIT,
  crewTest as test,
  untilHome,
} from "./crew-feed";
import { type Ink, inkNear, paintedInk } from "./face";
import { HEIGHTS } from "./first-screen";
import { installRgba } from "./helpers";
import {
  note,
  outlineCoverage,
  profile,
  REST,
  restPlayed,
  whole,
} from "./model";
import { FLAGSHIP_ALONE, placementAt } from "./notes";
import { HULL_2D, numbersRead } from "./pen";
import { decodePng } from "./pixels";
import { MERGED } from "./retros";
import { boxesAbove, NEXT_SPRINT, recordsWithMerged } from "./ship";
import { FITS } from "./trials-fits";
import { type ModelOptions, type ModelRun, openModel } from "./webgl";
import { at, shownOn } from "./window";

// Sprint 124, La ("Room"; .crew/sprint/124/contract.md, checks 1 to 7): from 768 the whole ship is
// drawn about twice as large under the same title block. The band takes one of three forms from
// 1024 by its own aspect, the closed face drops its strake, the 2D sheet loses its station figures
// and DWL label, the newest plank says when it was laid, and /trials says fit 1 now opens at every
// height from 1280. The milestone's checks are FS ("Full size", .crew/sprint/124/mutant.md): FS1
// to FS7 here, one a contract check, FS1 in two tests. Kept clauses the contract changes are
// rewritten where they live, each with its reason (.crew/sprint/124/contract.md, "Reds from the
// contract mutant").

test.describe.configure({ mode: "default" });

/** Ha's clearance, px: the words' ink from the hull's and the numbers' (lines-clear's CLEAR). */
const CLEAR = 4;

// --- Iris's painted-area metric ----------------------------------------------------------------

/**
 * The contract's floors (check 1), px²: 2x production's painted box on 20 and 21 Dec (838 x 211 at
 * 1440 x 900, 624 x 159 at 1366 x 625, 546 x 131 at 1024 x 768) and 1.5x at 768 x 1024 (589 x 138).
 */
const FLOORS: Readonly<Record<string, number>> = {
  "1440 x 900": 353_636,
  "1366 x 625": 198_432,
  "1024 x 768": 143_052,
  "768 x 1024": 121_923,
};

/**
 * Main's painted area at the three windows the canvas didn't draw, read by this file's own metric on
 * the sprint's base (59c2513, main's product with sprint 123's records; the default build, Full at
 * rest, 21 Dec), where check 1 wants 1.3x. The contract asks for main read "in the same run"; CI
 * builds one checkout, so main's figure is pinned here with its commit, and production's painted
 * box at 1440 x 900 read in the same pass (838 x 211, the contract's) vouches for the method.
 */
const MAIN_AREA: Readonly<Record<string, number>> = {
  "1280 x 800": 129_960,
  "1440 x 790": 171_990,
  "1536 x 730": 185_814,
};

/** How many times main's area check 1 wants at MAIN_AREA's windows. */
const OVER_MAIN = 1.3;

/** `[data-plan]`'s box. */
function bandBox(page: Page) {
  return page.evaluate(() => {
    const r = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    return r
      ? {
          left: r.left,
          top: r.top,
          right: r.right,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
        }
      : null;
  });
}

/**
 * The 2D drawing's hull as painted, the lofted model's source: `.plan-wide .ln-outline` alone,
 * filled (model.ts outlineCoverage), the span of the columns it covers at all, in px over the band:
 * the canvas's ink is read to its last dark pixel, so the 2D is read to its last antialiased one.
 */
async function sheetLength(page: Page) {
  const band = await bandBox(page);
  if (!band) return 0;
  const clip = whole({
    x: band.left,
    y: band.top,
    width: band.width,
    height: band.height,
  });
  const { image } = await outlineCoverage(page, clip);
  let [x0, x1] = [Number.POSITIVE_INFINITY, -1];
  for (let y = 0; y < image.height; y++)
    for (let x = 0; x < image.width; x++)
      if ((image.data[(y * image.width + x) * 4 + 3] ?? 0) > 0) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
      }
  return x1 < 0 ? 0 : (x1 - x0 + 1) * (clip.width / image.width);
}

/** `/` in Full at rest (the loft and the week's replay over), on a first visit. */
async function fullAtRest(
  browser: Parameters<typeof openModel>[0],
  width: number,
  height: number,
  base = "",
  options: ModelOptions = {},
) {
  const run = await openModel(browser, { width, height, ...options });
  await run.goto(`${base}/`);
  await restPlayed(run, REST);
  return run;
}

/** The ink's box against the band's and the window's: what lies outside, or touches an edge. */
function containment(
  ink: Ink,
  band: NonNullable<Awaited<ReturnType<typeof bandBox>>>,
  width: number,
  height: number,
) {
  const [x, y, w, h] = ink.box;
  const out: string[] = [];
  // Inclusive pixel edges: the ink's last column is x + w - 1, the band's last whole column is
  // ceil(right) - 1. "Wholly inside" is a pixel of air between them: ink on the band's own edge
  // row or column is a hull the band cut.
  if (x <= Math.floor(band.left))
    out.push(`left ${x} at or past the band's ${band.left}`);
  if (y <= Math.floor(band.top))
    out.push(`top ${y} at or past the band's ${band.top}`);
  if (x + w >= Math.ceil(band.right))
    out.push(`right ${x + w} at or past the band's ${band.right}`);
  if (y + h >= Math.ceil(band.bottom))
    out.push(`bottom ${y + h} at or past the band's ${band.bottom}`);
  if (x <= 0 || y <= 0 || x + w >= width || y + h >= height)
    out.push(`touches the window's edge (${width} x ${height})`);
  return out;
}

test(`FS1 the ship is bigger (check 1): on the default server in Full at rest, the hull's painted area by Iris's metric (the canvas's ink darker than luminance 110 and 30 levels or more from the frame without the canvas, a shown strake's box left out; its bounding box's area) is at least ${Object.entries(
  FLOORS,
)
  .map(([w, f]) => `${f.toLocaleString("en-US")} px² at ${w}`)
  .join(
    ", ",
  )} (2x production's, 1.5x at 768 x 1024), and ${OVER_MAIN}x main's at ${Object.keys(
  MAIN_AREA,
).join(
  ", ",
)} (main read on 59c2513 by the same metric); at each, the ink lies wholly inside [data-plan] and the window, and the settled model is no longer than the 2D drawing it lofted from (its painted length within 1 px of the sheet's .ln-outline as painted, or shorter)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(600_000);
  const windows = [...Object.keys(FLOORS), ...Object.keys(MAIN_AREA)].map(
    (w) => w.split(" x ").map(Number) as [number, number],
  );
  const lines: string[] = [];
  for (const [width, height] of windows) {
    const where = at(width, height);
    const run = await fullAtRest(browser, width, height);
    try {
      const ink = await paintedInk(run.page);
      const band = await bandBox(run.page);
      const sheet = await sheetLength(run.page);
      const floor =
        FLOORS[where] ?? (MAIN_AREA[where] ?? Number.NaN) * OVER_MAIN;
      lines.push(
        `${where}: ${ink.box[2]} x ${ink.box[3]} = ${ink.area} (floor ${Math.ceil(floor)}), the sheet's hull ${sheet.toFixed(1)} px long`,
      );
      expect
        .soft(
          ink.area,
          `the painted area at ${where}, ${ink.box[2]} x ${ink.box[3]}`,
        )
        .toBeGreaterThanOrEqual(floor);
      expect.soft(band, `[data-plan] at ${where}`).not.toBeNull();
      if (band)
        expect
          .soft(
            containment(ink, band, width, height),
            `the painted hull ${JSON.stringify(ink.box)} wholly inside [data-plan] ${JSON.stringify(band)} and the window at ${where}`,
          )
          .toEqual([]);
      expect
        .soft(
          ink.box[2],
          `the settled model's painted length against the 2D's (${sheet.toFixed(1)} px) at ${where}`,
        )
        .toBeLessThanOrEqual(sheet + 1);
      expect.soft(run.errors, `page errors at ${where}`).toEqual([]);
    } finally {
      await run.close();
    }
  }
  note(testInfo, "FS1 painted", lines.join("; "));
});

test("FS1 whole at every pinned window from 768 (check 1): on the default server in Full at rest, at every HEIGHTS row 768 px wide or more, the hull's painted ink (Iris's metric) lies wholly inside [data-plan] and the window, a pixel of air from each edge, and the settled model is no longer than the 2D drawing it lofted from (to 1 px)", async ({
  browser,
}, testInfo) => {
  test.setTimeout(900_000);
  const rows = HEIGHTS.filter(
    ([w, h]) => w >= 768 && !(at(w, h) in FLOORS) && !(at(w, h) in MAIN_AREA),
  );
  const lines: string[] = [];
  for (const [width, height] of rows) {
    const where = at(width, height);
    const run = await fullAtRest(browser, width, height);
    try {
      const ink = await paintedInk(run.page);
      const band = await bandBox(run.page);
      const sheet = await sheetLength(run.page);
      lines.push(
        `${where}: ${JSON.stringify(ink.box)}, sheet ${sheet.toFixed(1)}`,
      );
      expect.soft(ink.pixels, `painted ink at ${where}`).toBeGreaterThan(0);
      if (band)
        expect
          .soft(
            containment(ink, band, width, height),
            `the painted hull ${JSON.stringify(ink.box)} wholly inside [data-plan] ${JSON.stringify(band)} and the window at ${where}`,
          )
          .toEqual([]);
      expect
        .soft(
          ink.box[2],
          `the settled model's painted length against the 2D's (${sheet.toFixed(1)} px) at ${where}`,
        )
        .toBeLessThanOrEqual(sheet + 1);
    } finally {
      await run.close();
    }
  }
  note(testInfo, "FS1 whole", lines.join("; "));
});

// --- Check 2: the title block and the contact links ----------------------------------------------

/** Every box above the band (E5's, ship.ts) plus the bar, the key plan and the motion control. */
function aboveBand(page: Page) {
  return Promise.all([
    boxesAbove(page),
    page.evaluate(() => {
      const quad = (el: Element | null) => {
        if (!el || el.getClientRects().length === 0) return null;
        const r = el.getBoundingClientRect();
        return [r.left, r.top, r.width, r.height].map(
          (v) => Math.round(v * 1000) / 1000,
        );
      };
      const motion = [...document.querySelectorAll("[data-motion]")].find(
        (m) => m.getClientRects().length > 0,
      );
      return {
        bar: quad(document.querySelector("body > header, header:has(nav)")),
        keyPlan: quad(document.querySelector("main > [data-key-plan]")),
        motion: quad(motion ?? null),
      };
    }),
  ]).then(([a, b]) => ({ ...a, ...b }));
}

/** The contact links' foot, the window's height less it, and the facts from 1024. */
function firstWindow(page: Page) {
  return page.evaluate(() => {
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const inside = (el: Element) => {
      const r = el.getBoundingClientRect();
      return (
        r.top >= 0 &&
        r.left >= 0 &&
        r.bottom <= innerHeight &&
        r.right <= innerWidth
      );
    };
    const header = document.querySelector("main > header");
    const contact = [
      ...document.querySelectorAll("main .title-contact a"),
    ].filter(shown);
    const notes = [
      ...document.querySelectorAll('main a[href$="#decisions"]'),
    ].filter(shown);
    const systems = [
      ...document.querySelectorAll(
        "main > [data-key-plan] li[data-system] > a",
      ),
    ].filter(shown);
    const facts = [
      ["the name", header?.querySelector("h1")],
      ["the role", header?.querySelector(".title-role")],
      ["the bio", header?.querySelector(".title-lead")],
    ] as const;
    return {
      foot: Math.max(...contact.map((a) => a.getBoundingClientRect().bottom)),
      contact: contact.length,
      contactOut: contact
        .filter((a) => !inside(a))
        .map((a) => a.textContent ?? ""),
      factsOut: facts
        .filter(([, el]) => !el || !shown(el) || !inside(el))
        .map(([w]) => w),
      notes: notes.length,
      notesOut: notes.filter((a) => !inside(a)).map((a) => a.textContent ?? ""),
      systems: systems.length,
      systemsOut: systems
        .filter((a) => !inside(a))
        .map((a) => a.textContent ?? ""),
    };
  });
}

test("FS2 the title block and the contact links don't move (check 2): with WebGL refused on the default server, every box above the band at 1440 x 900 (the bar, h1, role, lead, each shown note, each key-plan row, the key plan and the motion control) equals the same page's at 1440 x 899, the compact form production shows there, to 0.5 px, and [data-plan] is 1408 x 439 at x 16, y 387 (1 px); from 1024, at every HEIGHTS row, the name, role and bio, the notes Ja places there (five; the flagship's alone at 1180 x 740, none at 1024 x 640) and the key plan's five links where it stands (the particulars stand in its place from 1024 to 1279 under 720 tall) lie wholly in the first window, as every contact link does; the contact links' slack under them is recorded at 1440 x 900, 1366 x 625, 1024 x 768 and 768 x 1024 (31.8, 26.9, 17 and 589.7 px on main). The other rows' sky, band and foot are W11's (HEIGHTS), and the contact links at all 25 rows B1.1's", async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  const read = async (width: number, height: number) => {
    const run = await openModel(browser, { width, height, refuse: true });
    try {
      await run.goto("/");
      return {
        boxes: await aboveBand(run.page),
        first: await firstWindow(run.page),
      };
    } finally {
      await run.close();
    }
  };
  const compact = await read(1440, 899);
  const now = await read(1440, 900);
  const moved = Object.entries(now.boxes)
    .filter(([name]) => name !== "plan")
    .flatMap(([name, quad]) => {
      const was = (compact.boxes as Record<string, unknown>)[name] as
        | number[]
        | null
        | undefined;
      const q = quad as number[] | null;
      if (!q || !was)
        return q === was
          ? []
          : [
              `${name}: ${JSON.stringify(q)}, at 1440 x 899 ${JSON.stringify(was)}`,
            ];
      return q.some((v, i) => Math.abs(v - (was[i] ?? Number.NaN)) > 0.5)
        ? [
            `${name}: ${JSON.stringify(q)}, at 1440 x 899 ${JSON.stringify(was)}`,
          ]
        : [];
    });
  const missing = Object.keys(compact.boxes).filter((k) => !(k in now.boxes));
  expect
    .soft(
      [...moved, ...missing.map((k) => `${k} shown at 1440 x 899 only`)],
      "boxes above the band at 1440 x 900 against 1440 x 899",
    )
    .toEqual([]);
  const plan = (now.boxes as Record<string, number[] | null>).plan;
  expect.soft(plan, "[data-plan] at 1440 x 900").not.toBeNull();
  if (plan) {
    const [x = Number.NaN, y = Number.NaN, w = Number.NaN, h = Number.NaN] =
      plan;
    expect
      .soft(
        [
          Math.abs(x - 16),
          Math.abs(y - 387),
          Math.abs(w - 1408),
          Math.abs(h - 439),
        ].every((d) => d <= 1),
        `[data-plan] at 1440 x 900 is ${JSON.stringify(plan)}, wanted 1408 x 439 at 16, 387 (1 px)`,
      )
      .toBe(true);
  }
  const slack: string[] = [];
  const recorded = [
    [1440, 900],
    [1366, 625],
    [1024, 768],
    [768, 1024],
  ];
  for (const [width, height] of HEIGHTS) {
    if (width < 768) continue;
    const first =
      width === 1440 && height === 900
        ? now.first
        : (await read(width, height)).first;
    const where = at(width, height);
    expect
      .soft(first.contact, `contact links shown at ${where}`)
      .toBeGreaterThan(0);
    expect
      .soft(first.contactOut, `contact links outside the window at ${where}`)
      .toEqual([]);
    if (width >= 1024) {
      expect
        .soft(
          first.factsOut,
          `the name, role and bio outside the window at ${where}`,
        )
        .toEqual([]);
      // Ja's placements (e2e/notes.ts): none at 1024 x 640, the flagship's alone at 1180 x 740,
      // all five elsewhere; the particulars stand in the key plan's place from 1024 to 1279 under
      // 720 tall (e2e/window.ts, BLOCK).
      const notesWanted =
        placementAt(width, height) === "none"
          ? 0
          : FLAGSHIP_ALONE.some(([w, h]) => w === width && h === height)
            ? 1
            : 5;
      expect
        .soft(first.notes, `the notes Ja places shown at ${where}`)
        .toBe(notesWanted);
      expect
        .soft(first.notesOut, `notes outside the window at ${where}`)
        .toEqual([]);
      expect
        .soft(first.systems, `the key plan's links shown at ${where}`)
        .toBe(5);
      // From 1024 to 1279 under 720 tall the particulars stand in the corner and the key plan
      // follows the sheet, below the first window (e2e/window.ts, BLOCK), as on main.
      if (width >= 1280 || height >= 720)
        expect
          .soft(
            first.systemsOut,
            `key plan links outside the window at ${where}`,
          )
          .toEqual([]);
    }
    if (recorded.some(([w, h]) => w === width && h === height))
      slack.push(
        `${where}: links' foot ${first.foot.toFixed(1)}, slack ${(height - first.foot).toFixed(1)} px`,
      );
  }
  note(testInfo, "FS2 slack", slack.join("; "));
});

// --- Check 3: the band's three forms -------------------------------------------------------------

type Form = "wide" | "column" | "split" | "";

/** The contract's table ("The band at each pinned window from 768"): [width, height, form]. */
const FORMS: readonly (readonly [number, number, Form])[] = [
  [1920, 1080, "wide"],
  [1920, 950, "split"],
  [1536, 730, "column"],
  [1536, 715, "column"],
  [1512, 865, "split"],
  [1470, 840, "split"],
  [1440, 900, "wide"],
  [1440, 790, "split"],
  [1440, 700, "column"],
  [1366, 625, "column"],
  [1366, 595, "column"],
  [1280, 800, "wide"],
  [1280, 720, "split"],
  [1280, 680, "column"],
  [1180, 740, "split"],
  [1024, 768, "split"],
  [1024, 640, "split"],
  [792, 575, ""],
  [768, 1024, ""],
];

/** The contract's rule: r = width / height of [data-plan]'s box. */
const formOf = (r: number): Form =>
  r < 17 / 5 ? "wide" : r >= 23 / 5 ? "column" : "split";

/** The form as the page reads it, on the strip's drawing and on every child carrying it. */
function formRead(page: Page) {
  return page.evaluate(() => {
    const plan = document.querySelector("main > [data-plan]");
    const r = plan?.getBoundingClientRect();
    const read = (el: Element | null | undefined) =>
      el ? getComputedStyle(el).getPropertyValue("--band-form").trim() : null;
    const children = [
      ...(plan?.children ?? []),
      ...(document.querySelector("main [data-ship-key]")?.children ?? []),
    ].map(
      (el) =>
        `${el.tagName.toLowerCase()}.${el.className}`.slice(0, 40) +
        `=${read(el)}`,
    );
    return {
      r: r && r.height > 0 ? r.width / r.height : Number.NaN,
      box: r ? [r.width, r.height].map((v) => Math.round(v * 10) / 10) : null,
      form: read(document.querySelector("main [data-plan] > .plan-wide")),
      children,
    };
  });
}

test(`FS3 the band has three forms from 1024 (check 3): with WebGL refused, at each window of the contract's table, --band-form on main [data-plan] > .plan-wide is the table's (${FORMS.map(
  ([w, h, f]) => `${f || "unset"} at ${w} x ${h}`,
).join(
  ", ",
)}) and the rule's from [data-plan]'s own box (wide when r = width / height < 17/5, column when r >= 23/5, split between), and every child of [data-plan] and [data-ship-key] carries the same value (unset below 1024)`, async ({
  browser,
}, testInfo) => {
  const run = await openModel(browser, {
    width: 1440,
    height: 900,
    refuse: true,
  });
  const lines: string[] = [];
  try {
    await run.goto("/");
    for (const [width, height, want] of FORMS) {
      const where = at(width, height);
      await run.page.setViewportSize({ width, height });
      await run.page.evaluate(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(done)),
          ),
      );
      const read = await formRead(run.page);
      lines.push(
        `${where}: ${JSON.stringify(read.box)} r ${read.r.toFixed(2)} ${read.form || "unset"}`,
      );
      expect
        .soft(read.form, `--band-form at ${where} (r ${read.r.toFixed(3)})`)
        .toBe(want);
      if (width >= 1024)
        expect
          .soft(
            read.form,
            `--band-form against the rule at ${where} (r ${read.r.toFixed(3)})`,
          )
          .toBe(formOf(read.r));
      expect
        .soft(
          read.children.filter((c) => !c.endsWith(`=${want}`)),
          `children of [data-plan] and [data-ship-key] not carrying ${want || "an unset form"} at ${where}`,
        )
        .toEqual([]);
    }
  } finally {
    await run.close();
  }
  note(testInfo, "FS3 forms", lines.join("; "));
});

/** The band's words as groups of laid-out boxes: each text's line rects, the week key's rows whole. */
function wordsRead(page: Page) {
  return page.evaluate(() => {
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const rectsOf = (el: Element | null | undefined) => {
      if (!el || !shown(el)) return [];
      const out: {
        left: number;
        top: number;
        right: number;
        bottom: number;
      }[] = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (!node.textContent?.trim() || !parent || !shown(parent)) continue;
        range.selectNodeContents(node);
        for (const r of range.getClientRects())
          if (r.width > 0)
            out.push({
              left: r.left,
              top: r.top,
              right: r.right,
              bottom: r.bottom,
            });
      }
      return out;
    };
    const key = document.querySelector("main [data-ship-key]");
    const face = document.querySelector(
      "main > [data-plan] > [data-plank-face]",
    );
    const form = face
      ? [...face.querySelectorAll("[data-face-form]")].find(shown)
      : undefined;
    const weeks = [...(key?.querySelectorAll(".band-weeks > li") ?? [])].filter(
      shown,
    );
    const groups = {
      caption: [
        ...rectsOf(key?.querySelector(".band-title")),
        ...rectsOf(key?.querySelector(".band-title + p")),
      ],
      key: [
        ...rectsOf(key?.querySelector(".band-head")),
        ...weeks.map((li) => {
          const r = li.getBoundingClientRect();
          return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
        }),
      ],
      face: rectsOf(form),
    };
    // Sprint 133 (Vb): rule 1's words lie in the band in the wide form alone (VB4), where "Keel:
    // his rules" stood in every form; in the column and split forms they are the foot's first line,
    // outside [data-plan], and VB4 and VB5 hold them there.
    const wide = document.querySelector("main > [data-plan] > .plan-wide");
    if (
      wide &&
      getComputedStyle(wide).getPropertyValue("--band-form").trim() === "wide"
    )
      Object.assign(groups, {
        keel: rectsOf(
          document.querySelector(
            'main [data-keel-words][data-keel-form="wide"]',
          ),
        ),
      });
    // The caption, the week key and the keel's words are the ship's key's, outside the drawing; the
    // face lies inside [data-plan], aria-hidden as on main since Ha (sprint 118), its words the
    // revision block's and the strip's, so it is held to being there, not to the tree.
    const hidden = [
      ["the caption", key?.querySelector(".band-caption")],
      ["the week key", key?.querySelector(".band-weeks")],
      [
        "the keel's words",
        [...document.querySelectorAll("main [data-keel-words]")].find(shown),
      ],
    ]
      .filter(
        ([, el]) => !el || (el as Element).closest('[aria-hidden="true"]'),
      )
      .map(([w]) => w as string);
    const order = [
      key?.querySelector(".band-title"),
      key?.querySelector(".band-head"),
      document.querySelector("main [data-keel-words]"),
      face,
    ].map((el) => el ?? null);
    const before = (a: Element | null, b: Element | null) =>
      Boolean(
        a &&
          b &&
          a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
    const plan = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    return {
      groups,
      ariaHidden: hidden,
      inOrder: before(order[0] ?? null, order[1] ?? null),
      plan: plan
        ? {
            left: plan.left,
            top: plan.top,
            right: plan.right,
            bottom: plan.bottom,
          }
        : null,
      w: innerWidth,
      h: innerHeight,
    };
  });
}

type Rect = { left: number; top: number; right: number; bottom: number };
const gap = (a: Rect, b: Rect) =>
  Math.hypot(
    Math.max(0, a.left - b.right, b.left - a.right),
    Math.max(0, a.top - b.bottom, b.top - a.bottom),
  );

/**
 * Between two groups of words, px between their text's range rects: a range rect stands about 2 px
 * over Sofia Sans' ink and 1 px under it (memory, sprint 111's L2 reads), so 1 px between the rects
 * of two stacked lines is Ha's 4 px of ink, and side by side the side bearings add their own.
 */
const WORDS_CLEAR = 1;

/**
 * The model's hull ink within CLEAR px of `rects`, by the contract's own definition of the hull's
 * ink (check 1, Iris's metric): pixels darker than luminance 110 and 30 levels or more off the same
 * frame shot without the canvas. The canvas also paints the hull's soft shadow on the film, lighter
 * than that, where the keel's words and the week key stand on their film by design (Iris's
 * direction.md); S4's any-pixel read (face.ts inkNear) would count it as hull.
 */
async function hullNear(page: Page, rects: readonly Rect[]) {
  if (rects.length === 0) return { pixels: -1, first: null };
  const vw = page.viewportSize() ?? { width: 0, height: 0 };
  const x0 = Math.max(
    0,
    Math.floor(Math.min(...rects.map((r) => r.left)) - CLEAR),
  );
  const y0 = Math.max(
    0,
    Math.floor(Math.min(...rects.map((r) => r.top)) - CLEAR),
  );
  const x1 = Math.min(
    vw.width,
    Math.ceil(Math.max(...rects.map((r) => r.right)) + CLEAR),
  );
  const y1 = Math.min(
    vw.height,
    Math.ceil(Math.max(...rects.map((r) => r.bottom)) + CLEAR),
  );
  if (x1 <= x0 || y1 <= y0) return { pixels: -1, first: null };
  const clip = { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
  const a = decodePng(await page.screenshot({ clip }));
  const hide = await page.addStyleTag({
    content: "[data-model] canvas { visibility: hidden !important; }",
  });
  const b = decodePng(await page.screenshot({ clip }));
  await hide.evaluate((node) => (node as Element).remove());
  const [sx, sy] = [clip.width / a.width, clip.height / a.height];
  let pixels = 0;
  let first: [number, number] | null = null;
  for (let y = 0; y < a.height; y++)
    for (let x = 0; x < a.width; x++) {
      const i = (y * a.width + x) * 4;
      const [r, g, bl] = [
        a.data[i] ?? 0,
        a.data[i + 1] ?? 0,
        a.data[i + 2] ?? 0,
      ];
      const d = Math.max(
        Math.abs(r - (b.data[i] ?? 0)),
        Math.abs(g - (b.data[i + 1] ?? 0)),
        Math.abs(bl - (b.data[i + 2] ?? 0)),
      );
      if (0.2126 * r + 0.7152 * g + 0.0722 * bl >= 110 || d < 30) continue;
      const [px, py] = [x0 + (x + 0.5) * sx, y0 + (y + 0.5) * sy];
      if (
        !rects.some(
          (q) => gap(q, { left: px, top: py, right: px, bottom: py }) < CLEAR,
        )
      )
        continue;
      pixels++;
      first ??= [px, py];
    }
  return { pixels, first };
}

/** The ship's key's groups as painted, for the glyph read below; the face is S4's, by its rects. */
const PAINTED: Readonly<Record<string, string>> = {
  caption:
    "main [data-ship-key] .band-title, main [data-ship-key] .band-title + p",
  key: "main [data-ship-key] .band-head, main [data-ship-key] .band-weeks",
  keel: 'main [data-keel-words][data-keel-form="wide"]',
};

/**
 * A group's ink as painted, each covered pixel a 1 px box: the group alone shot over nothing (S4's
 * method, model.ts solo), within its rects' union. Ha's 4 px is from the glyphs' ink, and a text's
 * range rect stands about 2 px over it (memory, sprint 111), which on the keel's words, hung 6 px
 * under the keel (Iris's direction.md), is the whole difference. The face keeps its rects (S4's).
 */
async function glyphsOf(page: Page, name: string, rects: readonly Rect[]) {
  const keep = PAINTED[name];
  if (!keep || rects.length === 0) return rects;
  const vw = page.viewportSize() ?? { width: 0, height: 0 };
  const x0 = Math.max(0, Math.floor(Math.min(...rects.map((r) => r.left)) - 2));
  const y0 = Math.max(0, Math.floor(Math.min(...rects.map((r) => r.top)) - 2));
  const x1 = Math.min(
    vw.width,
    Math.ceil(Math.max(...rects.map((r) => r.right)) + 2),
  );
  const y1 = Math.min(
    vw.height,
    Math.ceil(Math.max(...rects.map((r) => r.bottom)) + 2),
  );
  if (x1 <= x0 || y1 <= y0) return rects;
  const clip = { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
  const style = await page.addStyleTag({
    content: `html, body, body * { visibility: hidden !important; background: transparent !important; box-shadow: none !important; }
${keep
  .split(",")
  .map((s) => `${s}, ${s} *`)
  .join(", ")} { visibility: visible !important; }`,
  });
  const shot = decodePng(await page.screenshot({ clip, omitBackground: true }));
  await style.evaluate((node) => (node as Element).remove());
  const [sx, sy] = [clip.width / shot.width, clip.height / shot.height];
  const out: Rect[] = [];
  for (let y = 0; y < shot.height; y++)
    for (let x = 0; x < shot.width; x++)
      if ((shot.data[(y * shot.width + x) * 4 + 3] ?? 0) > 127)
        out.push({
          left: x0 + x * sx,
          top: y0 + y * sy,
          right: x0 + (x + 1) * sx,
          bottom: y0 + (y + 1) * sy,
        });
  return out.length > 0 ? out : rects;
}

/** What breaks check 3's placement at one load: words outside, near the hull, the numbers, each other. */
async function wordsBreak(page: Page, full: boolean) {
  const read = await wordsRead(page);
  const out: string[] = [
    ...read.ariaHidden.map((w) => `${w} is aria-hidden or gone`),
  ];
  if (!read.inOrder)
    out.push(
      "the caption's title doesn't come before the week key's head in the DOM",
    );
  const plan = read.plan;
  const numbers = await numbersRead(page);
  const entries = Object.entries(read.groups);
  for (const [name, rects] of entries) {
    if (rects.length === 0) {
      out.push(`${name}: nothing shown`);
      continue;
    }
    for (const r of rects) {
      if (
        !plan ||
        r.left < plan.left - 0.5 ||
        r.top < plan.top - 0.5 ||
        r.right > plan.right + 0.5 ||
        r.bottom > plan.bottom + 0.5
      )
        out.push(
          `${name}: a box ${[r.left, r.top, r.right, r.bottom].map((v) => v.toFixed(1)).join(",")} outside [data-plan]`,
        );
      if (r.left < 0 || r.top < 0 || r.right > read.w || r.bottom > read.h)
        out.push(`${name}: a box outside the window`);
    }
    for (const n of numbers) {
      const g = Math.min(...rects.map((r) => gap(r, n)));
      if (g < CLEAR)
        out.push(`${name}: ${g.toFixed(1)} px from number ${n.text}'s glyphs`);
    }
    for (const [other, theirs] of entries) {
      if (other <= name || theirs.length === 0) continue;
      const g = Math.min(...rects.flatMap((a) => theirs.map((b) => gap(a, b))));
      if (g < WORDS_CLEAR) out.push(`${name} ${g.toFixed(1)} px from ${other}`);
    }
    const near = full
      ? await hullNear(page, await glyphsOf(page, name, rects))
      : await inkNear(page, rects, CLEAR, HULL_2D);
    if (near.pixels > 0)
      out.push(
        `${name}: ${near.pixels} hull px within ${CLEAR} px, first at ${near.first?.map((v) => v.toFixed(1)).join(", ")}`,
      );
  }
  return out;
}

/** The pinned windows whose band takes the column form (the contract's table). */
const COLUMN_AT = FORMS.filter(([, , form]) => form === "column").map(
  ([w, h]) => [w, h] as const,
);

/** Iris's caption guards (sprint 124, fix round): the second line's clearance from the band's rule. */
const RULE_CLEAR = 10;
/**
 * The caption's painted foot over the face's painted top (Iris's read of the head, by Atlas): on the
 * glyphs, since the face's box carries its top padding (a box gap of 4.3 to 8 px is 15 to 22 px of
 * ink); Iris's 8 px aim for the column's other gaps waits for Lb's re-laid column.
 */
const FACE_CLEAR = 12;

/**
 * Sets the caption's since sentence to its widest form: the widest "d Mon" of the year and the
 * widest count ("N of the 22" for N under 22, or "all 22"), each measured in the sentence's own font.
 * Returns the sentence as set, or null where the page has no since sentence.
 */
function widestSince(page: Page) {
  return page.evaluate(() => {
    const since = document.querySelector("main [data-ship-key] .band-since");
    const parts = [
      ...(since?.querySelectorAll(":scope > .whitespace-nowrap") ?? []),
    ];
    const [date, count] = parts;
    if (!since || !date || !count) return null;
    const canvas = document.createElement("canvas").getContext("2d");
    if (!canvas) return null;
    canvas.font = getComputedStyle(date).font;
    const widest = (texts: string[]) =>
      texts.reduce((a, b) =>
        canvas.measureText(b).width > canvas.measureText(a).width ? b : a,
      );
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const total = Number(since.getAttribute("data-total") ?? "22");
    const day = widest(
      months.flatMap((m) =>
        Array.from({ length: 31 }, (_, i) => `${i + 1} ${m}`),
      ),
    );
    const n = widest([
      `all ${total}`,
      ...Array.from(
        { length: total - 1 },
        (_, i) => `${i + 1} of the ${total}`,
      ),
    ]);
    date.textContent = day;
    // The count's text follows its swatch, which stays.
    const text = [...count.childNodes].find(
      (node) => node.nodeType === Node.TEXT_NODE,
    );
    if (text) text.textContent = n;
    return (since.textContent ?? "").replace(/\s+/g, " ").trim();
  });
}

/**
 * The caption's sentence paragraph's lines, its painted glyphs' right end on its last line, the
 * caption's painted foot, the shown face form's painted top and the band's right rule, in page px:
 * each part shot alone over nothing, its own hidden children left hidden, so the reads are of ink,
 * not boxes.
 */
async function captionRead(page: Page) {
  const boxes = await page.evaluate(() => {
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const key = document.querySelector("main [data-ship-key]");
    const sentence = key?.querySelector(".band-title + p");
    const range = document.createRange();
    if (sentence) range.selectNodeContents(sentence);
    const rects = sentence
      ? [...range.getClientRects()].filter((r) => r.width > 0)
      : [];
    const tops = [...new Set(rects.map((r) => Math.round(r.top)))].sort(
      (a, b) => a - b,
    );
    const last = tops.at(-1) ?? Number.NaN;
    const lastLine = rects.filter((r) => Math.round(r.top) === last);
    const face = document.querySelector(
      "main > [data-plan] > [data-plank-face]",
    );
    const form = face
      ? [...face.querySelectorAll("[data-face-form]")].find(shown)
      : undefined;
    const plan = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    return {
      lines: tops.length,
      lastLine: lastLine.length
        ? {
            top: Math.min(...lastLine.map((r) => r.top)),
            bottom: Math.max(...lastLine.map((r) => r.bottom)),
          }
        : null,
      form: form?.getAttribute("data-face-form") ?? null,
      plan: plan
        ? {
            left: plan.left,
            top: plan.top,
            right: plan.right,
            bottom: plan.bottom,
          }
        : null,
    };
  });
  const plan = boxes.plan;
  if (!plan)
    return {
      ...boxes,
      right: Number.NaN,
      foot: Number.NaN,
      faceTop: Number.NaN,
    };
  const clip = whole({
    x: plan.left,
    y: plan.top,
    width: plan.right - plan.left,
    height: plan.bottom - plan.top,
  });
  const ink = async (keep: string) => {
    const style = await page.addStyleTag({
      // Everything else hidden, the part itself shown, and its own children left to their own
      // rules: a part hidden inside it (the closed face's strake, the swatch) stays hidden.
      content: `html, body, body *:not(${keep}):not(${keep} *) { visibility: hidden !important; }
html, body, body * { background: transparent !important; box-shadow: none !important; }
${keep} { visibility: visible !important; }
main [data-ship-key] .since-swatch { visibility: hidden !important; }`,
    });
    const shot = decodePng(
      await page.screenshot({ clip, omitBackground: true }),
    );
    await style.evaluate((node) => (node as Element).remove());
    return shot;
  };
  const caption = await ink(
    "main [data-ship-key] .band-caption > p:not(.band-head)",
  );
  const faceForm = boxes.form
    ? await ink(
        `main > [data-plan] > [data-plank-face] [data-face-form="${boxes.form}"]`,
      )
    : null;
  const [sx, sy] = [clip.width / caption.width, clip.height / caption.height];
  let [right, foot, faceTop] = [
    Number.NEGATIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    Number.POSITIVE_INFINITY,
  ];
  const line = boxes.lastLine;
  for (let y = 0; y < caption.height; y++)
    for (let x = 0; x < caption.width; x++) {
      if ((caption.data[(y * caption.width + x) * 4 + 3] ?? 0) <= 127) continue;
      const [px, py] = [clip.x + (x + 1) * sx, clip.y + (y + 1) * sy];
      foot = Math.max(foot, py);
      if (line && py > line.top && py - sy < line.bottom)
        right = Math.max(right, px);
    }
  if (faceForm)
    for (
      let y = 0;
      y < faceForm.height && faceTop === Number.POSITIVE_INFINITY;
      y++
    )
      for (let x = 0; x < faceForm.width; x++)
        if ((faceForm.data[(y * faceForm.width + x) * 4 + 3] ?? 0) > 127) {
          faceTop = clip.y + y * sy;
          break;
        }
  return { ...boxes, right, foot, faceTop };
}

test(`FS3 the caption in the column form (check 3, Iris's guards): at every pinned window the band takes the column form (${COLUMN_AT.map(([w, h]) => at(w, h)).join(", ")}), with WebGL refused (the flat face) and settled in Calm (the full face), as served and with the since sentence set to its widest form (the widest date of the year and the widest count, measured in its own font), the caption's sentence keeps one line (since Va, sprint 132: two until its first sentence left), its last line's painted glyphs end ${RULE_CLEAR} px or more clear of the band's right ink rule, and the caption's painted foot stands ${FACE_CLEAR} px or more over the face's painted top (Iris's read, on the glyphs, the face's box carrying its top padding)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(600_000);
  const lines: string[] = [];
  for (const mode of ["off", "calm"] as const)
    for (const [width, height] of COLUMN_AT) {
      const run = await openModel(browser, {
        width,
        height,
        ...(mode === "off" ? { refuse: true } : { stored: "calm" }),
      });
      try {
        await run.goto("/");
        if (mode === "calm") await restPlayed(run, REST);
        for (const widest of [false, true]) {
          const sentence = widest ? await widestSince(run.page) : "as served";
          if (widest)
            await run.page.evaluate(
              () =>
                new Promise((done) =>
                  requestAnimationFrame(() => requestAnimationFrame(done)),
                ),
            );
          const where = `${at(width, height)}, ${mode}, the since sentence ${widest ? `at its widest ("${sentence}")` : "as served"}`;
          const read = await captionRead(run.page);
          const rule = (read.plan?.right ?? Number.NaN) - 1;
          lines.push(
            `${where}: ${read.lines} lines, second line's ink ends ${(rule - read.right).toFixed(1)} px from the rule, caption's foot ${(read.faceTop - read.foot).toFixed(1)} px over the ${read.form} face`,
          );
          // Sprint 132 (Va): the caption's first sentence leaves (VA8), so in the column form its
          // sentence is "The Theseus is this site." and the since sentence on one line, at its
          // widest too (read on 153c70c: 1 line, 11 px or more from the rule). Two until then.
          expect
            .soft(read.lines, `the caption's sentence's lines at ${where}`)
            .toBe(1);
          expect
            .soft(
              rule - read.right,
              `px from the second line's painted end (${read.right.toFixed(1)}) to the band's right rule (${rule.toFixed(1)}) at ${where}`,
            )
            .toBeGreaterThanOrEqual(RULE_CLEAR);
          expect
            .soft(
              read.faceTop - read.foot,
              `px from the caption's painted foot (${read.foot.toFixed(1)}) to the ${read.form} face's painted top (${read.faceTop.toFixed(1)}) at ${where}`,
            )
            .toBeGreaterThanOrEqual(FACE_CLEAR);
        }
      } finally {
        await run.close();
      }
    }
  note(testInfo, "FS3 caption", lines.join("; "));
});

/** The forms' windows check 3's words are read at: each form at the two windows Iris read it. */
const WORDS_AT: readonly (readonly [number, number])[] = [
  [1440, 900],
  [1280, 800],
  [1366, 625],
  [1536, 730],
  [1024, 768],
  [1440, 790],
];

test.describe("on the feed's live fixture", () => {
  test.skip(
    Boolean(process.env.PLAYWRIGHT_BASE_URL),
    "PLAYWRIGHT_BASE_URL is set: the live fixture needs this checkout's build served from a copy pointed at the fixture server",
  );

  test(`FS3 the band's words in each form (check 3): at ${WORDS_AT.map(
    ([w, h]) => at(w, h),
  ).join(
    ", ",
  )} (two windows a form), on the default server in Off (WebGL refused, light and dark) and settled in Calm (the model at rest), and on the live fixture (the pencil's face) in Off and Calm, the caption (title and sentence), the week key (head and rows), "Keel: his rules" and the newest face's shown form each lie wholly inside [data-plan] and the window, ${CLEAR} px or more from the hull's painted pixels (the 2D's planks, sheer and leaders in Off, the canvas's ink in Calm by Iris's metric, its soft shadow aside) and from every plank number's painted glyphs, and ${WORDS_CLEAR} px or more apart by their text's range rects (Ha's 4 px of ink); the caption, week key and keel's words are in no aria-hidden subtree (the face stays in the drawing's, as on main since Ha), and the caption still comes before the week key in the DOM. Their words, sizes and colours are E2's and S1's, the face across every seat and the widest clock S4's`, async ({
    browser,
    crew,
  }) => {
    test.setTimeout(900_000);
    const live = await shownOn(crew, "live", "full-size");
    const states = [{ base: "", where: "the default server" }, live];
    for (const { base, where: state } of states)
      for (const mode of ["off", "calm"] as const)
        for (const scheme of mode === "off" && base === ""
          ? (["light", "dark"] as const)
          : (["light"] as const)) {
          const run: ModelRun = await openModel(browser, {
            width: 1440,
            height: 900,
            scheme,
            ...(mode === "off" ? { refuse: true } : { stored: "calm" }),
          });
          try {
            await run.context.addInitScript(installRgba);
            for (const [width, height] of WORDS_AT) {
              const where = `${at(width, height)}, ${mode}, ${scheme}, ${state}`;
              await run.page.setViewportSize({ width, height });
              await run.goto(`${base}/`);
              if (mode === "calm") await restPlayed(run, REST);
              expect
                .soft(
                  await wordsBreak(run.page, mode === "calm"),
                  `the band's words ${where}`,
                )
                .toEqual([]);
            }
          } finally {
            await run.close();
          }
        }
  });

  test(`FS6 the newest plank says when it was laid (check 6): on a site whose records hold sprint ${NEXT_SPRINT} merged with no merge.json, while the feed rests on it (last.sprint ${NEXT_SPRINT}, last.mergedAt at 21 Dec, 09:07 UTC), its face's [data-face-merged] ends " · Laid 21 Dec, 09:07 UTC" (in .face-laid) at 1440 x 900 and 1366 x 625 (and at 1024 x 768 until Vb, where since sprint 133 the split face shows how it merged and no "· Laid …") and the strip's second line ", 21 Dec" (in .face-g) at 768 x 1024; while the feed's last names another sprint it says nothing about when (no .face-laid, no placeholder, the strip's line ending at how it merged); and on the default server the newest plank's own merge.json dates it, as before`, async ({
    browser,
    crew,
  }) => {
    test.setTimeout(400_000);
    const at0907 = "2026-12-21T09:07:00Z";
    const records = recordsWithMerged(NEXT_SPRINT).dir;
    const told = async (name: string, last: Record<string, unknown>) => {
      const answer: Partial<Answer> = { fixture: "resting", patch: { last } };
      const site = await crew.site(name, answer, true, records);
      await untilHome(site.baseURL, "resting", STATE_WAIT);
      return site.baseURL;
    };
    const named = await told("fs6-named", {
      sprint: NEXT_SPRINT,
      mergedAt: at0907,
    });
    const other = await told("fs6-other", {
      sprint: NEXT_SPRINT - 1,
      mergedAt: at0907,
    });
    const newest = MERGED.at(-1);
    const own = newest?.merge?.mergedAt ?? null;
    const words = (iso: string) => {
      const d = new Date(iso);
      const mon = d.toLocaleString("en-GB", {
        month: "short",
        timeZone: "UTC",
      });
      const hhmm = d.toISOString().slice(11, 16);
      return {
        laid: ` · Laid ${d.getUTCDate()} ${mon}, ${hhmm} UTC`,
        day: `, ${d.getUTCDate()} ${mon}`,
      };
    };
    const cases = [
      {
        base: named,
        n: NEXT_SPRINT,
        want: words(at0907),
        where: `the site told ${NEXT_SPRINT} merged at 09:07`,
      },
      {
        base: other,
        n: NEXT_SPRINT,
        want: null,
        where: `the site whose feed names ${NEXT_SPRINT - 1}`,
      },
      {
        base: "",
        n: newest?.sprint,
        want: own ? words(own) : null,
        where: "the default server",
      },
    ];
    for (const { base, n, want, where } of cases) {
      for (const [width, height] of [
        [1440, 900],
        [1366, 625],
        [1024, 768],
        [768, 1024],
      ] as const) {
        const run = await openModel(browser, { width, height, refuse: true });
        try {
          await run.goto(`${base}/`);
          const read = await run.page.evaluate(() => {
            const face = document.querySelector(
              "main > [data-plan] > [data-plank-face]",
            );
            // The face's shown form's merged line: its two forms switch by visibility, so the hidden
            // one is laid out too and has client rects (Forge's read of CI on 80640f7).
            const merged = [
              ...(face?.querySelectorAll("[data-face-merged]") ?? []),
            ].find(
              (el) =>
                el.getClientRects().length > 0 &&
                el.checkVisibility({
                  visibilityProperty: true,
                  opacityProperty: true,
                }),
            );
            const forms = [
              ...(face?.querySelectorAll("[data-face-form]") ?? []),
            ].map(
              (f) =>
                `${f.getAttribute("data-face-form")}: ${f.checkVisibility({ visibilityProperty: true, opacityProperty: true }) ? "shown" : "hidden"}, ${f.querySelector("[data-face-merged]")?.textContent ?? "no merged line"}`,
            );
            const strip = document.querySelector(
              'main [data-plank-strip="rest"]',
            );
            const lines = [
              ...(strip?.querySelectorAll("[data-strip-line]") ?? []),
            ];
            const second = lines[1];
            const laidEl = merged?.querySelector(".face-laid");
            return {
              n: face?.getAttribute("data-plank-n") ?? null,
              forms,
              merged: merged?.textContent ?? null,
              mergedShown: merged ? (merged as HTMLElement).innerText : null,
              laidShown: Boolean(
                laidEl &&
                  laidEl.getClientRects().length > 0 &&
                  laidEl.checkVisibility({
                    visibilityProperty: true,
                    opacityProperty: true,
                  }),
              ),
              laid: merged?.querySelector(".face-laid")?.textContent ?? null,
              strip: second?.textContent ?? null,
              stripDay: second?.querySelector(".face-g")?.textContent ?? null,
              stripShown: Boolean(strip && strip.getClientRects().length > 0),
            };
          });
          const w = `${where}, ${at(width, height)}`;
          note(test.info(), "FS6 forms", `${w}: ${read.forms.join("; ")}`);
          if (width === 1024) {
            // Sprint 133 (Vb, Atlas's decision 7): the split form keeps how the plank merged and
            // drops "· Laid …", the foot giving its first line to rule 1 (.crew/sprint/133/retired.md).
            expect.soft(read.n, `the face's plank on ${w}`).toBe(String(n));
            expect
              .soft(read.laidShown, `.face-laid shown on ${w} (split)`)
              .toBe(false);
            expect
              .soft(
                (read.mergedShown ?? "").replace(/\s+/g, " ").trim(),
                `the merged line shown on ${w} (split)`,
              )
              .toMatch(/^Merged on (the checks alone|his own call)/);
          } else if (width >= 1024) {
            expect.soft(read.n, `the face's plank on ${w}`).toBe(String(n));
            expect
              .soft(read.laid, `.face-laid on ${w}`)
              .toBe(want ? want.laid : null);
            expect
              .soft(read.merged ?? "", `the merged line on ${w}`)
              .toMatch(
                want
                  ? new RegExp(
                      `${want.laid.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
                    )
                  : /^Merged on [^·]*(?: · signed by his AI crew)?$/,
              );
          } else {
            expect.soft(read.stripShown, `the strip shown on ${w}`).toBe(true);
            expect
              .soft(read.stripDay, `the strip's day on ${w}`)
              .toBe(want ? want.day : null);
            expect
              .soft(read.strip ?? "", `the strip's second line on ${w}`)
              .toMatch(want ? new RegExp(`${want.day}$`) : /alone$|own call$/);
          }
        } finally {
          await run.close();
        }
      }
    }
  });
});

// --- Check 4: without the 3D ----------------------------------------------------------------------

test("FS4 without the 3D the sheet is the same ship (check 4): at 1440 x 900, 1366 x 625, 1024 x 768 and 768 x 1024, with WebGL refused, with scripts off and in forced colours (WebGL refused), the 2D drawing's hull (.plan-wide's closed outline with its stroke) lies wholly inside [data-plan] and the window; every plank number shown is 16 px (13 px until sprint 125, whose check 1 sets it) and keeps Iris's lettering rule (ship.ts letteringBreaks: on its plank with its air, or led out clear of the rule, no two meeting); no .plan-figure in .plan-wide shows (the station figures and the DWL label leave the band from 768); and the grid (the base, waterline and construction lines) still shows. Full's frame 1 on it is B3.1's, its clock B3.2's, its stillness B3.16's", async ({
  browser,
}, testInfo) => {
  test.setTimeout(400_000);
  const { letteringRead, letteringBreaks, seatsOf } = await import("./ship");
  const seats = Object.fromEntries(seatsOf(MERGED)) as Record<string, number>;
  const lines: string[] = [];
  for (const how of [
    "WebGL refused",
    "scripts off",
    "forced colours",
  ] as const) {
    for (const [width, height] of [
      [1440, 900],
      [1366, 625],
      [1024, 768],
      [768, 1024],
    ] as const) {
      const where = `${at(width, height)}, ${how}`;
      const run = await openModel(browser, {
        width,
        height,
        ...(how === "scripts off" ? { noScript: true } : { refuse: true }),
        ...(how === "forced colours"
          ? { forcedColors: "active" as const }
          : {}),
      });
      try {
        await run.goto("/");
        const read = await run.page.evaluate(() => {
          const shown = (el: Element) =>
            el.getClientRects().length > 0 &&
            el.checkVisibility({
              visibilityProperty: true,
              opacityProperty: true,
            });
          const wide = document.querySelector(
            "main > [data-plan] > .plan-wide",
          );
          const plan = document
            .querySelector("main > [data-plan]")
            ?.getBoundingClientRect();
          return {
            figures: [...(wide?.querySelectorAll(".plan-figure") ?? [])]
              .filter(shown)
              .map((f) => (f.textContent ?? "").trim()),
            grid: [".ln-base", ".ln-waterline", ".ln-construction"].map(
              (c) =>
                [...(wide?.querySelectorAll(c) ?? [])].filter(shown).length,
            ),
            plan: plan
              ? {
                  left: plan.left,
                  top: plan.top,
                  right: plan.right,
                  bottom: plan.bottom,
                }
              : null,
          };
        });
        const band = read.plan;
        // The hull's closed outline from the drawing's own geometry (model.ts profile: the planks'
        // clip path through the svg's CTM), grown 1 px for its stroke: a style tag hangs with
        // scripts off (memory), so no shot here.
        const shape = await profile(run.page);
        const hull: [number, number, number, number] | null = shape
          ? [
              shape.hull.x - 1,
              shape.hull.y - 1,
              shape.hull.x + shape.hull.width + 1,
              shape.hull.y + shape.hull.height + 1,
            ]
          : null;
        lines.push(
          `${where}: hull ${JSON.stringify(hull)} in ${JSON.stringify(band)}`,
        );
        expect.soft(hull, `the 2D hull painted ${where}`).not.toBeNull();
        if (hull && band)
          expect
            .soft(
              hull[0] > band.left &&
                hull[1] > band.top &&
                hull[2] < band.right &&
                hull[3] < band.bottom &&
                hull[0] > 0 &&
                hull[2] < width &&
                hull[3] < height,
              `the 2D hull ${JSON.stringify(hull)} wholly inside [data-plan] ${JSON.stringify(band)} and the window ${where}`,
            )
            .toBe(true);
        expect
          .soft(read.figures, `station figures or the DWL label shown ${where}`)
          .toEqual([]);
        expect
          .soft(
            read.grid.every((n) => n > 0),
            `the grid's base, waterline and construction lines shown ${where}: ${read.grid.join(", ")}`,
          )
          .toBe(true);
        const lettering = await letteringRead(run.page, seats);
        expect
          .soft(
            lettering.numbers.filter((n) => n.seat).length,
            `plank numbers read ${where}`,
          )
          .toBeGreaterThan(0);
        expect
          .soft(letteringBreaks(lettering), `the lettering rule ${where}`)
          .toEqual([]);
      } finally {
        await run.close();
      }
    }
  }
  note(testInfo, "FS4 hull", lines.join("; "));
});

// --- Check 5: the faces still work ----------------------------------------------------------------

/** Where the open face's note stands, by form (Iris's direction.md, its second-look amendment). */
function noteRead(page: Page, n: number) {
  return page.evaluate((n) => {
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const box = (el: Element | null | undefined) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    };
    const face = document.querySelector(`[data-open-face="${n}"]`);
    const noteEl = face?.querySelector(":scope > div:last-child");
    const plan = document.querySelector("main > [data-plan]");
    const caption = document.querySelector(
      "main [data-ship-key] .band-caption",
    );
    const head = document.querySelector("main [data-ship-key] .band-head");
    const closed = document.querySelector(
      "main > [data-plan] > [data-plank-face]",
    );
    const strake = closed?.querySelector("[data-face-strake]");
    const links = [...(noteEl?.querySelectorAll("a") ?? [])]
      .filter(shown)
      .map((a) => ({
        text: (a.textContent ?? "").trim(),
        box: box(a),
      }));
    return {
      target: location.hash,
      open: Boolean(face && shown(face) && face.matches(":target")),
      form: plan
        ? getComputedStyle(plan.querySelector(".plan-wide") ?? plan)
            .getPropertyValue("--band-form")
            .trim()
        : "",
      face: box(face),
      number: box(face?.querySelector(":scope > span")),
      note: box(noteEl),
      plan: box(plan),
      head: box(head),
      captionHidden: caption
        ? getComputedStyle(caption).visibility === "hidden"
        : null,
      closed: box(closed),
      strakeShown: strake
        ? strake.checkVisibility({ visibilityProperty: true })
        : null,
      links,
      w: innerWidth,
      h: innerHeight,
    };
  }, n);
}

/**
 * FS5's place for an opened face from 1024: the closed face's top-left on e02fe96, Va's base (the
 * default server, WebGL refused), which the opened face keeps since Va moved the closed face under
 * the title (153c70c opens it there to 0.2 px).
 */
const CLOSED_BEFORE_VA: Readonly<
  Record<string, { left: number; top: number }>
> = {
  "1440 x 900": { left: 41, top: 419.2 },
  "1366 x 625": { left: 928, top: 363.3 },
  "1024 x 768": { left: 41, top: 458.2 },
};

test("FS5 the faces still work, in their form's place (check 5): at 1440 x 900 (wide), 1366 x 625 (column), 1024 x 768 (split) and 768 x 1024, with WebGL refused on the default server: the closed face's strake is hidden at rest; the newest's face opened by /#N lies wholly in the window, where the closed face stood (1 px, from 1024; since Va, sprint 132, where it stood before the title moved it, and the title hidden while it is open), the caption and week key hidden where they stand (from 1024); its note stands on its form's foot (wide: from the week key's head (2 px) to the band's content edge, its foot on the band's foot less 14 px; column: its foot 9 px over the band's foot; split: 62 px over it, 1 px each); and a step to the face before it (‹ N−1) lands the steps' links where they were (1 px) with that face open and whole. Opening by a press and the door, putting back and moving nothing are X1 to X7's, the unloft's landing the Q-series'", async ({
  browser,
}, testInfo) => {
  test.setTimeout(400_000);
  const newest = MERGED.at(-1)?.sprint ?? Number.NaN;
  const lines: string[] = [];
  const FOOT: Readonly<Record<string, number>> = {
    wide: 14,
    column: 9,
    split: 62,
  };
  for (const [width, height] of [
    [1440, 900],
    [1366, 625],
    [1024, 768],
    [768, 1024],
  ] as const) {
    const where = at(width, height);
    const run = await openModel(browser, { width, height, refuse: true });
    try {
      await run.goto("/");
      const rest = await noteRead(run.page, newest);
      if (width >= 1024)
        expect
          .soft(
            rest.strakeShown,
            `the closed face's strake shown at rest at ${where}`,
          )
          .toBe(false);
      await run.page.goto("about:blank");
      await run.goto(`/#${newest}`);
      const open = await noteRead(run.page, newest);
      lines.push(
        `${where} ${open.form || "below 1024"}: note ${JSON.stringify(open.note)}, band ${JSON.stringify(open.plan)}`,
      );
      expect
        .soft(open.open, `face ${newest} open by /#${newest} at ${where}`)
        .toBe(true);
      const f = open.face;
      expect
        .soft(
          Boolean(
            f &&
              f.top >= 0 &&
              f.left >= 0 &&
              f.bottom <= open.h &&
              f.right <= open.w,
          ),
          `face ${newest} ${JSON.stringify(f)} wholly in the window at ${where}`,
        )
        .toBe(true);
      if (width >= 1024) {
        // Sprint 132 (Va; Atlas's ruling, Forge's call with Iris's OK, "the open face keeps
        // today's place"): the closed face moved under the title, so the opened face holds the
        // place the closed face held before Va (e02fe96), and the title hides while it is open.
        const c = CLOSED_BEFORE_VA[where];
        expect
          .soft(
            Boolean(
              c &&
                f &&
                Math.abs(c.left - f.left) <= 1 &&
                Math.abs(c.top - f.top) <= 1,
            ),
            `face ${newest} ${JSON.stringify(f)} opens where the closed face stood before Va ${JSON.stringify(c)} at ${where} (closed now ${JSON.stringify(rest.closed)})`,
          )
          .toBe(true);
        expect
          .soft(
            await run.page.evaluate(() => {
              const t = document.querySelector("main [data-title]");
              return Boolean(
                t &&
                  t.getClientRects().length > 0 &&
                  t.checkVisibility({
                    visibilityProperty: true,
                    opacityProperty: true,
                  }),
              );
            }),
            `the title shown while face ${newest} is open at ${where}`,
          )
          .toBe(false);
        expect
          .soft(
            open.captionHidden,
            `the caption and week key hidden at ${where}`,
          )
          .toBe(true);
        const foot = FOOT[open.form];
        expect.soft(foot, `a form at ${where}`).toBeDefined();
        if (foot !== undefined && open.note && open.plan)
          expect
            .soft(
              Math.abs(open.plan.bottom - foot - open.note.bottom),
              `the note's foot ${open.note.bottom.toFixed(1)} at the band's foot ${open.plan.bottom.toFixed(1)} less ${foot} at ${where} (${open.form})`,
            )
            .toBeLessThanOrEqual(1);
        if (open.form === "wide" && open.note && open.plan && open.head) {
          expect
            .soft(
              Math.abs(open.note.left - open.head.left),
              `the wide note's left on the week key's head's at ${where}`,
            )
            .toBeLessThanOrEqual(2);
          expect
            .soft(
              open.note.right <= open.plan.right - 24 + 1 &&
                open.note.right >= open.plan.right - 26 - 1,
              `the wide note's right edge ${open.note.right.toFixed(1)} on the band's content edge (${open.plan.right.toFixed(1)} less 25) at ${where}`,
            )
            .toBe(true);
        }
      }
      // A step back: the steps' links hold their boxes, and the face before it opens whole.
      const step = open.links.find((l) => l.text.startsWith("‹"));
      expect
        .soft(step, `a step to the face before ${newest} at ${where}`)
        .toBeDefined();
      if (step) {
        const href = await run.page.evaluate((n) => {
          const face = document.querySelector(`[data-open-face="${n}"]`);
          return (
            [...(face?.querySelectorAll(":scope > div:last-child a") ?? [])]
              .find((a) => (a.textContent ?? "").trim().startsWith("‹"))
              ?.getAttribute("href") ?? null
          );
        }, newest);
        const before = Number(href?.replace("#", ""));
        await run.page.evaluate((h) => {
          location.hash = h ?? "";
        }, href);
        await run.page.waitForFunction(
          (n) =>
            document
              .querySelector(`[data-open-face="${n}"]`)
              ?.matches(":target"),
          before,
          { timeout: 5000 },
        );
        const walked = await noteRead(run.page, before);
        const g = walked.face;
        expect
          .soft(
            Boolean(
              walked.open &&
                g &&
                g.top >= 0 &&
                g.left >= 0 &&
                g.bottom <= walked.h &&
                g.right <= walked.w,
            ),
            `face ${before} open and whole after the step at ${where}`,
          )
          .toBe(true);
        for (const l of open.links.filter((x) => /^[‹]|[›]$/.test(x.text))) {
          const same = walked.links.find(
            (x) =>
              x.text.slice(0, 1) === l.text.slice(0, 1) ||
              x.text.slice(-1) === l.text.slice(-1),
          );
          if (!same?.box || !l.box) continue;
          expect
            .soft(
              Math.max(
                Math.abs(same.box.left - l.box.left),
                Math.abs(same.box.top - l.box.top),
              ),
              `the step "${l.text}" against "${same.text}" across the walk at ${where}`,
            )
            .toBeLessThanOrEqual(1);
        }
      }
    } finally {
      await run.close();
    }
  }
  note(testInfo, "FS5 notes", lines.join("; "));
});

// --- Check 7: /trials ---------------------------------------------------------------------------

test("FS7 /trials tells the truth about the new layout (check 7): fit 1's query is screen and (width >= 80rem), opening exactly one rule in app/globals.css, where the old query opens none; /trials stamps fit 1 with its contract words (stamp, where and said) as sprint 43's, PR 102's, and the oracle's row 1 says the same; and a browser's window matches the query at 1440 x 900, 1280 x 1024 and 1920 x 1080, every height from 1280, and not at 1279 x 800 or in print", async ({
  page,
}) => {
  const { readFileSync } = await import("node:fs");
  const css = readFileSync("app/globals.css", "utf8").replace(/\s+/g, " ");
  const query = "screen and (width >= 80rem)";
  const opens = (q: string) => css.split(`@media ${q} {`).length - 1;
  expect.soft(opens(query), `@media ${query} in app/globals.css`).toBe(1);
  expect
    .soft(
      opens(
        "(width >= 80rem) and (height < 56.25rem), (width >= 80rem) and (aspect-ratio >= 13 / 8)",
      ),
      "fit 1's old query in app/globals.css",
    )
    .toBe(0);
  const words = {
    stamp:
      "His systems take two columns beside his name, so the drawing below takes the room.",
    where: "From 1280 px wide, at every height since sprint 124.",
    said: "Found a fit from sprint 43: his systems take two columns beside his name, so the drawing below takes the room.",
  };
  const row = FITS.find((f) => f.n === 1);
  expect
    .soft(
      row && {
        stamp: row.stamp,
        where: row.where,
        said: row.said,
        query: row.query,
        sprint: row.sprint,
        pr: row.pr,
      },
      "the oracle's row 1 (e2e/trials-fits.ts)",
    )
    .toEqual({ ...words, query, sprint: 43, pr: 102 });
  const response = await page.goto("/trials");
  expect.soft(response?.status(), "/trials's status").toBe(200);
  const stamp = await page.evaluate(() => {
    const el = document.querySelector('[data-fit="1"]');
    return el
      ? {
          query: el.getAttribute("data-query"),
          said: el.getAttribute("data-said"),
          stamp: (
            el.querySelector(".trials-stamp-words")?.textContent ?? ""
          ).trim(),
          where: (
            el.querySelector(".trials-stamp-where")?.textContent ?? ""
          ).trim(),
        }
      : null;
  });
  expect.soft(stamp, "fit 1's stamp on /trials").toEqual({ ...words, query });
  for (const [width, height, want] of [
    [1440, 900, true],
    [1280, 1024, true],
    [1920, 1080, true],
    [1279, 800, false],
  ] as const) {
    await page.setViewportSize({ width, height });
    expect
      .soft(
        await page.evaluate((q) => matchMedia(q).matches, query),
        `fit 1's query at ${at(width, height)}`,
      )
      .toBe(want);
  }
  await page.emulateMedia({ media: "print" });
  await page.setViewportSize({ width: 1440, height: 900 });
  expect
    .soft(
      await page.evaluate((q) => matchMedia(q).matches, query),
      "fit 1's query in print",
    )
    .toBe(false);
});
