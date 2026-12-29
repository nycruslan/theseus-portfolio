import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, type Page } from "@playwright/test";
import {
  type Answer,
  type Crew,
  crewOf,
  STATE_WAIT,
  crewTest as test,
  untilHome,
} from "./crew-feed";
import { inkNear } from "./face";
import { HEIGHTS } from "./first-screen";
import { REST, restPlayed } from "./model";
import { HULL_3D, numbersRead } from "./pen";
import { decodePng } from "./pixels";
import { MERGED } from "./retros";
import { recordsWithMerged } from "./ship";
import { formAt, TITLE, TITLE_ROWS } from "./title";
import { openModel } from "./webgl";
import { at } from "./window";

// Sprint 132, Va: the title's fit (.crew/sprint/132/contract.md, VA7, VA9 and VA10, written before
// the build). Decision 4's thin margins in CI (a miss reverts the sprint), nothing else moving, and
// gap 5's rider at the split form. The title's words and size are e2e/title.spec.ts's.
//
// The fullest title and face: N = 888 (the widest digits), the longest goal on record, three at
// work and the widest clock, at rest (records with 888's retro, the feed resting) and live (the
// feed drawing 888).

test.describe.configure({ mode: "default" });
test.skip(
  Boolean(process.env.PLAYWRIGHT_BASE_URL),
  "PLAYWRIGHT_BASE_URL is set: these checks need this checkout's build, served without a feed (the down state) and from copies pointed at the fixture server",
);

const CLEAR = 4;
const WIDE_N = 888;
const LONGEST_GOAL =
  [...MERGED].map((r) => r.goal).sort((a, b) => b.length - a.length)[0] ?? "";

const FULLEST: Record<
  "rest" | "live",
  { name: string; answer: Partial<Answer>; records?: () => { dir: string } }
> = {
  rest: {
    name: "title-fit-rest",
    answer: { fixture: "resting" },
    records: () => recordsWithMerged(WIDE_N, { goal: LONGEST_GOAL }),
  },
  live: {
    name: "title-fit-live",
    answer: {
      fixture: "live",
      patch: {
        current: {
          sprint: WIDE_N,
          pr: null,
          goal: LONGEST_GOAL,
          now: "Atlas is briefing the crew.",
          roles: [
            { role: "lead", state: "working", line: "Briefing the crew" },
            { role: "engineer", state: "working", line: "Building the title" },
            {
              role: "qa-engineer",
              state: "working",
              line: "Writing the checks",
            },
          ],
        },
      },
    },
  },
};

/** The split and column form rows, by the contract's table. */
const SPLIT_ROWS = TITLE_ROWS.filter(([w, h]) => formAt(w, h) === "split");
const COLUMN_ROWS = TITLE_ROWS.filter(([w, h]) => formAt(w, h) === "column");
const DESK_ROWS = TITLE_ROWS.filter(([w]) => w >= 1024);

/** A fullest site, reached once per worker. */
function fullest(crew: Crew, state: "rest" | "live") {
  return crew.once(`title-fit ${state}`, async () => {
    const { name, answer, records } = FULLEST[state];
    const site = await crew.site(name, answer, true, records?.().dir);
    const want = state === "rest" ? "resting" : "live";
    const home = await untilHome(site.baseURL, want, STATE_WAIT);
    return {
      base: site.baseURL,
      want,
      seen: home.seen,
      where: `the ${name} site`,
    };
  });
}

test.beforeAll(async () => {
  const crew = await crewOf();
  for (const state of ["rest", "live"] as const) void fullest(crew, state);
});

async function siteOf(crew: Crew, state: "rest" | "live") {
  const site = await fullest(crew, state);
  expect(site.seen, `the state / shows on ${site.where}`).toBe(site.want);
  return site;
}

/** Waits two frames, so a resize's layout is the one read. */
const settled = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      ),
  );

/**
 * Sets the face's clock to the widest HH:MM in its own font (sprint 119's lesson): each digit's
 * advance measured, the widest allowed in each place.
 */
const widestClock = (page: Page) =>
  page.evaluate(() => {
    const signed = [...document.querySelectorAll("main [data-face-signed]")];
    for (const el of signed) {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? "";
        if (!/\d\d:\d\d/.test(text)) continue;
        const parent = node.parentElement ?? el;
        const ctx = document.createElement("canvas").getContext("2d");
        if (!ctx) continue;
        ctx.font = getComputedStyle(parent).font;
        const w = (d: string) => ctx.measureText(d).width;
        const best = (digits: string) =>
          [...digits].sort((a, b) => w(b) - w(a))[0] ?? "0";
        const h1 = best("012");
        const h2 = best(h1 === "2" ? "0123" : "0123456789");
        const clock = `${h1}${h2}:${best("012345")}${best("0123456789")}`;
        node.textContent = text.replace(/\d\d:\d\d/, clock);
      }
    }
  });

/**
 * VA7 (a)'s read: the band's foot, and the column's line boxes (the caption's lines, the key's rows
 * and the face's lines where they stand in the column), each an element's box, and any two that
 * overlap. Asserts nothing.
 */
const columnRead = (page: Page) =>
  page.evaluate(() => {
    const plan = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    const key = document.querySelector("main [data-ship-key]");
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.getBoundingClientRect().height > 1 &&
      el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const keyLeft = key
      ? key.getBoundingClientRect().left
      : Number.POSITIVE_INFINITY;
    const lines = [
      ...(key?.querySelectorAll(".band-caption > p, li") ?? []),
      ...document.querySelectorAll(
        "main > [data-plan] [data-plank-face] .face-words > *",
      ),
    ]
      .filter(shown)
      // Each element's line fragments (an inline caption sentence runs on beside the one before
      // it), so two boxes overlap only where their lines do.
      .flatMap((el) =>
        [...el.getClientRects()]
          .filter((r) => r.width > 0.5 && r.height > 0.5)
          .map((r) => ({
            el,
            what: `${el.tagName.toLowerCase()} "${(el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 24)}"`,
            left: r.left,
            top: r.top,
            right: r.right,
            bottom: r.bottom,
          })),
      )
      .filter((r) => r.right > keyLeft - 4);
    const overlaps: string[] = [];
    for (let i = 0; i < lines.length; i++)
      for (let j = i + 1; j < lines.length; j++) {
        const a = lines[i];
        const b = lines[j];
        if (
          !a ||
          !b ||
          a.el === b.el ||
          a.el.contains(b.el) ||
          b.el.contains(a.el)
        )
          continue;
        if (
          Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 &&
          Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5
        )
          overlaps.push(`${a.what} and ${b.what}`);
      }
    return {
      foot: plan ? plan.bottom : null,
      last: lines.length ? Math.max(...lines.map((l) => l.bottom)) : null,
      count: lines.length,
      overlaps: [...new Set(overlaps)],
    };
  });

/** The title's ink (each character's box) and N's box, and whether any lies outside [data-plan]. */
const titleInk = (page: Page) =>
  page.evaluate((selector) => {
    const el = document.querySelector(selector);
    const plan = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    if (!el || el.getClientRects().length === 0)
      return { rects: [], outside: -1 };
    const rects: {
      left: number;
      top: number;
      right: number;
      bottom: number;
    }[] = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode())
      for (let i = 0; i < (node.textContent ?? "").length; i++) {
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        for (const r of range.getClientRects())
          if (r.width > 0 && (node.textContent ?? "")[i]?.trim())
            rects.push({
              left: r.left,
              top: r.top,
              right: r.right,
              bottom: r.bottom,
            });
      }
    const n = el.querySelector("[data-title-n]")?.getBoundingClientRect();
    if (n)
      rects.push({
        left: n.left,
        top: n.top,
        right: n.right,
        bottom: n.bottom,
      });
    const outside = plan
      ? rects.filter(
          (r) =>
            r.left < plan.left ||
            r.right > plan.right ||
            r.top < plan.top ||
            r.bottom > plan.bottom,
        ).length
      : -1;
    return { rects, outside };
  }, TITLE);

/** Plank numbers' glyphs (their chips) within CLEAR of any rect, with the gap. */
async function numbersNear(
  page: Page,
  rects: { left: number; top: number; right: number; bottom: number }[],
) {
  return (await numbersRead(page))
    .map((n) => ({
      text: n.text,
      gap: Math.min(
        ...rects.map((r) =>
          Math.hypot(
            Math.max(0, r.left - n.right, n.left - r.right),
            Math.max(0, r.top - n.bottom, n.top - r.bottom),
          ),
        ),
      ),
    }))
    .filter((n) => n.gap < CLEAR)
    .map((n) => `${n.text} ${n.gap.toFixed(1)} px`);
}

/**
 * Hull ink the title's box covers: the title's box grown CLEAR px shot with the title hidden, then
 * shown; a pixel off the ground in the first (the hull, a number) that is the ground in the second,
 * outside the title's glyphs and N's frame, is ink its backdrop erased. Asserts nothing.
 */
async function erasedUnder(
  page: Page,
  rects: readonly {
    left: number;
    top: number;
    right: number;
    bottom: number;
  }[],
) {
  const area = await page.evaluate(
    ({ selector, clear }) => {
      const el = document.querySelector(selector);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const probe = document.createElement("div");
      probe.style.backgroundColor = "var(--background)";
      document.body.append(probe);
      const ground = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return {
        x: Math.max(0, Math.floor(r.left - clear)),
        y: Math.max(0, Math.floor(r.top - clear)),
        right: Math.min(innerWidth, Math.ceil(r.right + clear)),
        bottom: Math.min(innerHeight, Math.ceil(r.bottom + clear)),
        ground: (ground.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number),
      };
    },
    { selector: TITLE, clear: CLEAR },
  );
  if (!area || area.right <= area.x || area.bottom <= area.y)
    return { pixels: -1, first: null };
  const clip = {
    x: area.x,
    y: area.y,
    width: area.right - area.x,
    height: area.bottom - area.y,
  };
  const hide = await page.addStyleTag({
    content: `${TITLE} { visibility: hidden !important; transition: none !important; }`,
  });
  const hidden = decodePng(await page.screenshot({ clip }));
  await hide.evaluate((node) => (node as Element).remove());
  const shown = decodePng(await page.screenshot({ clip }));
  const sx = clip.width / hidden.width;
  const sy = clip.height / hidden.height;
  const off = (data: Uint8Array, i: number, by: number) =>
    [0, 1, 2].some(
      (c) => Math.abs((data[i + c] ?? 0) - (area.ground[c] ?? 0)) > by,
    );
  let pixels = 0;
  let first: [number, number] | null = null;
  for (let y = 0; y < hidden.height; y++)
    for (let x = 0; x < hidden.width; x++) {
      const px = clip.x + (x + 0.5) * sx;
      const py = clip.y + (y + 0.5) * sy;
      if (
        rects.some(
          (r) =>
            px >= r.left - 1 &&
            px <= r.right + 1 &&
            py >= r.top - 1 &&
            py <= r.bottom + 1,
        )
      )
        continue;
      const i = (y * hidden.width + x) * 4;
      if (off(hidden.data, i, 24) && !off(shown.data, i, 6)) {
        pixels++;
        first ??= [Math.round(px), Math.round(py)];
      }
    }
  return { pixels, first };
}

test(`VA7 decision 4's thin margins (a miss reverts the sprint): (a) at every split-form row (${SPLIT_ROWS.map(([w, h]) => at(w, h)).join(", ")}) with WebGL refused, at rest and live, N = ${WIDE_N}, the longest goal on record and the widest clock, the column's last line box (the caption, the face's words and the key's rows) ends 1 px or more above the band's foot, and no two of its boxes overlap; at the column-form rows it ends 6 px or more above; (b) at every row from 1024, settled in Full (WebGL on) and in Calm, at rest and live, the title's glyphs and N's frame are ${CLEAR} px or more from the hull's painted ink (the canvas, S4's inkNear) and from every plank number's glyphs, every glyph lies inside [data-plan], and the title's box covers no hull ink (the band shot with the title hidden, then shown: no pixel of hull ink outside its glyphs and N's frame turns to the ground)`, async ({
  browser,
  crew,
}) => {
  test.setTimeout(1_200_000);
  for (const state of ["rest", "live"] as const) {
    const site = await siteOf(crew, state);
    // (a)
    const run = await openModel(browser, {
      width: 1440,
      height: 900,
      refuse: true,
    });
    try {
      await run.goto(`${site.base}/`);
      for (const [rows, room] of [
        [SPLIT_ROWS, 1],
        [COLUMN_ROWS, 6],
      ] as const)
        for (const [width, height] of rows) {
          const where = `at ${at(width, height)} with WebGL refused on ${site.where}`;
          await run.page.setViewportSize({ width, height });
          await settled(run.page);
          await widestClock(run.page);
          await settled(run.page);
          const read = await columnRead(run.page);
          expect
            .soft(read.count, `the column's line boxes ${where}`)
            .toBeGreaterThan(0);
          expect
            .soft(
              read.foot !== null && read.last !== null
                ? read.foot - read.last
                : null,
              `room under the column's last line box ${where} (${read.last} against the band's foot ${read.foot})`,
            )
            .toBeGreaterThanOrEqual(room);
          expect
            .soft(read.overlaps, `the column's boxes that overlap ${where}`)
            .toEqual([]);
        }
    } finally {
      await run.close();
    }
    // (b), in settled Full (WebGL on) and Calm (Iris's read, relayed by Atlas).
    for (const [width, height] of DESK_ROWS)
      for (const mode of ["full", "calm"] as const) {
        const where = `at ${at(width, height)} settled in ${mode === "full" ? "Full" : "Calm"} on ${site.where}`;
        const run = await openModel(
          browser,
          mode === "full"
            ? { width, height }
            : { width, height, stored: "calm" },
        );
        try {
          await run.goto(`${site.base}/`);
          await restPlayed(run, REST);
          const ink = await titleInk(run.page);
          expect
            .soft(ink.rects.length, `the title's ink ${where}`)
            .toBeGreaterThan(0);
          expect
            .soft(
              ink.outside,
              `the title's glyphs outside [data-plan] ${where}`,
            )
            .toBe(0);
          const hull = await inkNear(run.page, ink.rects, CLEAR, HULL_3D);
          expect
            .soft(
              hull.pixels,
              `the hull's painted pixels (the canvas) within ${CLEAR} px of the title's glyphs and N's frame ${where}${hull.first ? `, first at ${hull.first.map((v) => v.toFixed(1)).join(", ")}` : ""}`,
            )
            .toBe(0);
          expect
            .soft(
              await numbersNear(run.page, ink.rects),
              `plank numbers within ${CLEAR} px of the title ${where}`,
            )
            .toEqual([]);
          const erased = await erasedUnder(run.page, ink.rects);
          expect
            .soft(
              erased.pixels,
              `hull ink the title's box covers (shot with the title hidden, then shown, outside its glyphs and N's frame) ${where}${erased.first ? `, first at ${erased.first.join(", ")}` : ""}`,
            )
            .toBe(0);
        } finally {
          await run.close();
        }
      }
  }
});

// --- VA9 ------------------------------------------------------------------------------------

/** Today's boxes (e2e/fixtures/title-boxes.json): recorded on e02fe96, the default server (down). */
type Pins = {
  commit: string;
  rows: Record<
    string,
    {
      band: number;
      above: Record<string, number[]>;
      links: Record<string, number>;
    }
  >;
};
const PINS_FILE = join(process.cwd(), "e2e", "fixtures", "title-boxes.json");
function pins(): Pins | null {
  try {
    return JSON.parse(readFileSync(PINS_FILE, "utf8")) as Pins;
  } catch {
    return null;
  }
}

/**
 * Every shown box above the band (its bottom at or above [data-plan]'s top), the title's and the
 * drawing's own left out, each keyed by its tag, hooks and text (the title's words taken out of an
 * ancestor's) with its place among equal keys, rounded to 0.1 px; and each contact link's foot.
 */
const aboveRead = (page: Page) =>
  page.evaluate((selector) => {
    const plan = document.querySelector("main > [data-plan]");
    const model = document.querySelector("main > [data-model]");
    const title = document.querySelector(selector);
    const band = plan?.getBoundingClientRect().top ?? 0;
    const said = (title?.textContent ?? "").replace(/\s+/g, " ").trim();
    const r1 = (v: number) => Math.round(v * 10) / 10;
    const above: Record<string, number[]> = {};
    const seen = new Map<string, number>();
    for (const el of document.body.querySelectorAll("*")) {
      if (plan?.contains(el) || model?.contains(el) || title?.contains(el))
        continue;
      if (
        ["SCRIPT", "STYLE", "TEMPLATE", "LINK", "META", "NOSCRIPT"].includes(
          el.tagName,
        )
      )
        continue;
      if (el.getClientRects().length === 0) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 1 || r.height <= 1 || r.bottom > band + 0.5) continue;
      if (
        !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })
      )
        continue;
      let text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
      if (said && title && el.contains(title))
        text = text.replace(said, "").replace(/\s+/g, " ").trim();
      const hooks = [...el.attributes]
        .map((a) => a.name)
        .filter((n) => n.startsWith("data-") || n === "id" || n === "class")
        .map((n) =>
          n === "class"
            ? `.${(el.getAttribute("class") ?? "").trim().split(/\s+/).join(".")}`
            : n === "id"
              ? `#${el.id}`
              : `[${n}]`,
        )
        .join("");
      const base = `${el.tagName.toLowerCase()}${hooks} "${text.slice(0, 40)}"`;
      const k = seen.get(base) ?? 0;
      seen.set(base, k + 1);
      above[`${base} ${k}`] = [
        r1(r.left),
        r1(r.top),
        r1(r.right),
        r1(r.bottom),
      ];
    }
    const links: Record<string, number> = {};
    for (const a of document.querySelectorAll("main > header .title-contact a"))
      if (a.getClientRects().length > 0)
        links[(a.textContent ?? "").trim()] = r1(
          a.getBoundingClientRect().bottom,
        );
    return { band: r1(band), above, links };
  }, TITLE);

test(`VA9 nothing else moves: at every HEIGHTS row (${HEIGHTS.length}) with WebGL refused, on the default server (down) and on the feed's resting, live and open sites, every shown box above the band (the bar, the title block, the key plan or particulars beside it; the title's and the drawing's own left out) and every contact link's foot equals today's default server's (e2e/fixtures/title-boxes.json, recorded on e02fe96) to 0.5 px, and the band's top with it; below 768 the strip, the door and the links are today's (VA9's phone clause, in the same read)`, async ({
  browser,
  crew,
}) => {
  test.setTimeout(900_000);
  const pinned = pins();
  const record: Record<string, unknown> = {};
  const sites: { name: string; base: string; where: string }[] = [
    { name: "default", base: "", where: "the default server (down)" },
  ];
  for (const fixture of ["resting", "live", "open"] as const) {
    const site = await crew.site(`home-${fixture}`, { fixture }, true);
    const want = fixture;
    const home = await untilHome(site.baseURL, want, STATE_WAIT);
    expect
      .soft(home.seen, `the state / shows on the home-${fixture} site`)
      .toBe(want);
    sites.push({
      name: fixture,
      base: site.baseURL,
      where: `the home-${fixture} site`,
    });
  }
  for (const site of sites) {
    const run = await openModel(browser, {
      width: 1440,
      height: 900,
      refuse: true,
    });
    try {
      await run.goto(`${site.base}/`);
      const rows: Record<string, unknown> = {};
      for (const [width, height] of HEIGHTS) {
        const key = at(width, height);
        await run.page.setViewportSize({ width, height });
        await settled(run.page);
        const read = await aboveRead(run.page);
        rows[key] = read;
        const pin = pinned?.rows[key];
        if (!pin) continue;
        const where = `at ${key} with WebGL refused on ${site.where}`;
        expect
          .soft(
            Math.abs(read.band - pin.band),
            `the band's top ${read.band} against ${pin.band} ${where}`,
          )
          .toBeLessThanOrEqual(0.5);
        const moved: string[] = [];
        for (const [what, box] of Object.entries(pin.above)) {
          const now = read.above[what];
          if (!now) moved.push(`${what}: gone`);
          else if (
            now.some((v, i) => Math.abs(v - (box[i] ?? Number.NaN)) > 0.5)
          )
            moved.push(`${what}: ${box.join(",")} to ${now.join(",")}`);
        }
        for (const what of Object.keys(read.above))
          if (!pin.above[what]) moved.push(`${what}: new`);
        expect
          .soft(moved, `boxes above the band against today's ${where}`)
          .toEqual([]);
        expect
          .soft(read.links, `the contact links' feet ${where}`)
          .toEqual(pin.links);
      }
      record[site.name] = rows;
    } finally {
      await run.close();
    }
  }
  test.info().annotations.push({
    type: "VA9 record",
    description: JSON.stringify(record),
  });
  expect(pinned, `today's boxes in ${PINS_FILE}`).not.toBeNull();
});

// --- VA10 -----------------------------------------------------------------------------------

/**
 * The band's top rule as painted at the window: across [data-plan]'s width, the columns where no
 * pixel within 1.5 px of its top is ink (within 80 levels of --foreground, any channel).
 */
async function ruleGaps(page: Page) {
  const area = await page.evaluate(() => {
    const plan = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    const probe = document.createElement("span");
    probe.style.color = "var(--foreground)";
    document.body.append(probe);
    const ink = getComputedStyle(probe).color;
    probe.remove();
    return plan
      ? {
          x: Math.ceil(plan.left) + 1,
          y: Math.floor(plan.top - 1.5),
          width: Math.floor(plan.width) - 2,
          height: 4,
          ink,
        }
      : null;
  });
  if (!area) return { columns: -1, of: 0 };
  const ink = (area.ink.match(/\d+/g) ?? []).slice(0, 3).map(Number);
  const shot = decodePng(
    await page.screenshot({
      clip: { x: area.x, y: area.y, width: area.width, height: area.height },
    }),
  );
  let missing = 0;
  for (let x = 0; x < shot.width; x++) {
    let hit = false;
    for (let y = 0; y < shot.height && !hit; y++) {
      const i = (y * shot.width + x) * 4;
      hit = [0, 1, 2].every(
        (c) => Math.abs((shot.data[i + c] ?? 0) - (ink[c] ?? 0)) <= 80,
      );
    }
    if (!hit) missing++;
  }
  return { columns: missing, of: shot.width };
}

/**
 * Every shown text line in the band and its column whose own overflow clips: one past its box must
 * end in an ellipsis; one that fits must paint no ink its own clip cuts (its box grown 3 px, shot as
 * served and with its overflow visible, the pixels outside its box compared). Asserts nothing.
 */
async function cutLines(page: Page) {
  const lines = await page.evaluate(() => {
    const found: {
      k: number;
      what: string;
      truncated: boolean;
      ellipsis: boolean;
      box: { x: number; y: number; width: number; height: number };
    }[] = [];
    let k = 0;
    for (const el of document.querySelectorAll(
      "main > [data-plan] *, main [data-ship-key] *, main [data-title]",
    )) {
      const s = getComputedStyle(el);
      if (s.overflowX === "visible" || !(el.textContent ?? "").trim()) continue;
      if (
        el.getClientRects().length === 0 ||
        !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })
      )
        continue;
      if (
        [...el.children].some((c) => getComputedStyle(c).display !== "inline")
      )
        continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 1 || r.height <= 1) continue;
      el.setAttribute("data-va10", String(k));
      found.push({
        k,
        what: `${el.tagName.toLowerCase()}.${el.className} "${(el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 30)}"`,
        truncated: el.scrollWidth > el.clientWidth + 0.5,
        ellipsis: s.textOverflow === "ellipsis",
        box: { x: r.left, y: r.top, width: r.width, height: r.height },
      });
      k++;
    }
    return found;
  });
  const cut: string[] = [];
  for (const line of lines) {
    if (line.truncated) {
      if (!line.ellipsis)
        cut.push(`${line.what}: past its box with no ellipsis`);
      continue;
    }
    const pad = 3;
    const clip = {
      x: Math.max(0, Math.floor(line.box.x) - pad),
      y: Math.max(0, Math.floor(line.box.y)),
      width: Math.ceil(line.box.width) + 2 * pad,
      height: Math.ceil(line.box.height),
    };
    const served = decodePng(await page.screenshot({ clip }));
    const style = await page.addStyleTag({
      content: `[data-va10="${line.k}"] { overflow: visible !important; text-overflow: clip !important; }`,
    });
    const open = decodePng(await page.screenshot({ clip }));
    await style.evaluate((node) => (node as Element).remove());
    let px = 0;
    const inside = (x: number) =>
      clip.x + x >= line.box.x && clip.x + x < line.box.x + line.box.width;
    for (let y = 0; y < served.height; y++)
      for (let x = 0; x < served.width; x++) {
        if (inside(x)) continue;
        const i = (y * served.width + x) * 4;
        if (
          [0, 1, 2].some(
            (c) =>
              Math.abs((served.data[i + c] ?? 0) - (open.data[i + c] ?? 0)) >
              24,
          )
        )
          px++;
      }
    if (px > 0) cut.push(`${line.what}: ${px} px of ink its clip cuts`);
  }
  return { lines: lines.length, cut };
}

/**
 * The shown face's words by clause (Iris's rule, relayed by Atlas): each of [data-face-signed]'s
 * and [data-face-merged]'s clauses (split at " · ") with how many of its characters lie wholly
 * inside every clipping box from the line up to [data-plan], of how many it has; and the goal's
 * painted characters, whether its next unpainted one starts a word, and its text-overflow. A
 * character under an ellipsis lays out past its clip, so it reads unpainted. Asserts nothing.
 */
const clauseRead = (page: Page) =>
  page.evaluate(() => {
    const face = document.querySelector("main > [data-plan] [data-plank-face]");
    const plan = document.querySelector("main > [data-plan]");
    const form = [...(face?.querySelectorAll("[data-face-form]") ?? [])].find(
      (f) =>
        f.getClientRects().length > 0 &&
        f.checkVisibility({ visibilityProperty: true, opacityProperty: true }),
    );
    if (!form || !plan) return { form: null, clauses: [], goal: null };
    const clipsOf = (el: Element) => {
      const boxes: DOMRect[] = [];
      for (let a: Element | null = el; a; a = a.parentElement) {
        if (getComputedStyle(a).overflowX !== "visible")
          boxes.push(a.getBoundingClientRect());
        if (a === plan) break;
      }
      return boxes;
    };
    const chars = (el: Element) => {
      const out: { ch: string; painted: boolean; laid: boolean }[] = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        const clips = parent ? clipsOf(parent) : [];
        const text = node.textContent ?? "";
        for (let i = 0; i < text.length; i++) {
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const r = [...range.getClientRects()].find((c) => c.width > 0);
          out.push({
            ch: text[i] ?? "",
            laid: r !== undefined,
            painted:
              r !== undefined &&
              clips.every(
                (c) =>
                  r.left >= c.left - 0.5 &&
                  r.right <= c.right + 0.5 &&
                  r.top >= c.top - 0.5 &&
                  r.bottom <= c.bottom + 0.5,
              ),
          });
        }
      }
      return out;
    };
    const clauses: {
      hook: string;
      text: string;
      painted: number;
      of: number;
    }[] = [];
    for (const hook of ["data-face-signed", "data-face-merged"]) {
      const el = form.querySelector(`[${hook}]`);
      if (!el || el.getClientRects().length === 0) continue;
      let clause = { hook, text: "", painted: 0, of: 0 };
      const all = chars(el).filter((c) => c.laid);
      for (let i = 0; i < all.length; i++) {
        const c = all[i];
        if (!c) continue;
        const sep =
          c.ch === "·" &&
          all[i - 1]?.ch.trim() === "" &&
          all[i + 1]?.ch.trim() === "";
        if (sep) {
          clauses.push(clause);
          clause = { hook, text: "", painted: 0, of: 0 };
          continue;
        }
        if (c.ch.trim() === "") continue;
        clause.text += c.ch;
        clause.of++;
        if (c.painted) clause.painted++;
      }
      clauses.push(clause);
    }
    // The goal under its own ellipsis: Chromium paints the characters that end, with the ellipsis
    // after them, inside the clip, so those are the painted ones.
    const goalEl = form.querySelector("[data-face-goal]");
    let goal: {
      painted: number;
      of: number;
      wordEnd: boolean;
      ellipsis: boolean;
      text: string;
    } | null = null;
    if (goalEl && goalEl.getClientRects().length > 0) {
      const style = getComputedStyle(goalEl);
      const ellipsis = style.textOverflow === "ellipsis";
      const truncated = goalEl.scrollWidth > goalEl.clientWidth + 0.5;
      const ctx = document.createElement("canvas").getContext("2d");
      if (ctx) ctx.font = style.font;
      const dots =
        ctx && ellipsis && truncated ? ctx.measureText("…").width : 0;
      const edge = Math.min(...clipsOf(goalEl).map((c) => c.right)) - dots;
      const all: { ch: string; painted: boolean }[] = [];
      const walker = document.createTreeWalker(goalEl, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? "";
        for (let i = 0; i < text.length; i++) {
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const r = [...range.getClientRects()].find((c) => c.width > 0);
          all.push({
            ch: text[i] ?? "",
            painted: r !== undefined && r.right <= edge + 0.5,
          });
        }
      }
      const cut = all.findIndex((c) => !c.painted);
      const n = cut < 0 ? all.length : cut;
      goal = {
        text: all.map((c) => c.ch).join(""),
        painted: n,
        of: all.length,
        // A whole word: the first character cut starts a word or is a space, and nothing after it paints.
        wordEnd:
          (n === 0 ||
            all[n]?.ch.trim() === "" ||
            all[n - 1]?.ch.trim() === "") &&
          all.slice(n).every((c) => !c.painted),
        ellipsis,
      };
    }
    return { form: form.getAttribute("data-face-form"), clauses, goal };
  });

/** Iris's clause rule against a clause read: each clause whole or not at all; the goal cut only after a whole word, with its ellipsis. */
function clausesHold(
  read: Awaited<ReturnType<typeof clauseRead>>,
  where: string,
) {
  expect.soft(read.form, `the shown face form ${where}`).not.toBeNull();
  for (const c of read.clauses)
    expect
      .soft(
        c.painted === 0 || c.painted === c.of,
        `the clause "${c.text}" (${c.hook}) shows whole or not at all ${where}: ${c.painted} of ${c.of} characters painted`,
      )
      .toBe(true);
  const g = read.goal;
  if (g && g.painted < g.of)
    expect
      .soft(
        { ellipsis: g.ellipsis, wordEnd: g.wordEnd },
        `the goal cut after ${g.painted} of ${g.of} characters ("${g.text}") ${where}: its ellipsis, after a whole word`,
      )
      .toEqual({ ellipsis: true, wordEnd: true });
}

test(`VA10 gap 5's rider: at every split-form row (${SPLIT_ROWS.map(([w, h]) => at(w, h)).join(", ")}) with WebGL refused, on the default server (down) and on the fullest sites (N = ${WIDE_N}, the longest goal on record), at rest and live, the band's top rule paints whole (no column of [data-plan]'s width without its ink, where at 1024 x 768 the face's backdrop erased about 685 px), and no shown text in the band or its column is cut: a line past its box ends in an ellipsis, and a line that fits paints no ink its own clip cuts; and (Iris's rule for the face's words) at every row from 1024 in the flat form, and settled in Calm at 1440 x 900, 1366 x 625 and 1024 x 768 in the full form on the fullest sites, each clause of the face's signature and how it merged (split at its dots: Merged on the checks alone, Laid …, signed by his AI crew) shows whole or not at all, and only the goal may be cut, by its ellipsis after a whole word`, async ({
  browser,
  crew,
}) => {
  test.setTimeout(900_000);
  const sites = [{ base: "", where: "the default server (down)" }];
  for (const state of ["rest", "live"] as const) {
    const site = await siteOf(crew, state);
    sites.push({ base: site.base, where: site.where });
  }
  for (const site of sites) {
    const run = await openModel(browser, {
      width: 1440,
      height: 900,
      refuse: true,
    });
    try {
      await run.goto(`${site.base}/`);
      for (const [width, height] of SPLIT_ROWS) {
        const where = `at ${at(width, height)} with WebGL refused on ${site.where}`;
        await run.page.setViewportSize({ width, height });
        await settled(run.page);
        const rule = await ruleGaps(run.page);
        expect
          .soft(rule.of, `the rule's width read ${where}`)
          .toBeGreaterThan(0);
        expect
          .soft(
            rule.columns,
            `columns of the band's top rule without its ink ${where} (of ${rule.of})`,
          )
          .toBe(0);
        const lines = await cutLines(run.page);
        expect.soft(lines.cut, `text cut ${where}`).toEqual([]);
      }
      // (c) Iris's clause rule, at every row from 1024 in the flat form.
      for (const [width, height] of DESK_ROWS) {
        const where = `at ${at(width, height)} with WebGL refused (the flat form) on ${site.where}`;
        await run.page.setViewportSize({ width, height });
        await settled(run.page);
        clausesHold(await clauseRead(run.page), where);
      }
    } finally {
      await run.close();
    }
    // (c) in the full form, settled in Calm, at the canvas's desk windows.
    if (site.base === "") continue;
    for (const [width, height] of [
      [1440, 900],
      [1366, 625],
      [1024, 768],
    ] as const) {
      const calm = await openModel(browser, { width, height, stored: "calm" });
      try {
        await calm.goto(`${site.base}/`);
        await restPlayed(calm, REST);
        clausesHold(
          await clauseRead(calm.page),
          `at ${at(width, height)} settled in Calm on ${site.where}`,
        );
      } finally {
        await calm.close();
      }
    }
  }
});
