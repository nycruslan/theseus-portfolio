import AxeBuilder from "@axe-core/playwright";
import { type Browser, expect, type Page, test } from "@playwright/test";
import { COMPANY, caseStudies } from "../content/work";
import { SCHEMES, watchLayoutShift } from "./helpers";
import { decodePng } from "./pixels";
import { contextOf, setDefaultFont } from "./reader-font";

// Sprint 87, Ga: each of Ruslan's five systems drawn as a plate (.crew/sprint/87/contract.md, G1 to
// G7; G8 is Iris's review). Written before the build, so every read finds the plates by the
// contract's hooks and asserts they exist first: main has no plate, so each G is red there for
// that. The contract allows two tests, so each test holds several Gs as soft checks, every one
// named by its G. The oracle is content/work.ts, read as the pages read it, and the contract's
// dimensions table below, which changes only with that table.

const STUDIES = caseStudies;
const SYSTEM = 'section[aria-labelledby="system"]';
const CASES = 'section[aria-labelledby="case-studies"]';
const PLATE = "figure[data-plate]";
const WORK = STUDIES.map((study) => `/work/${study.slug}`);
/** Sprint 88's key plan (.crew/sprint/88/contract.md), whose text G5's font read takes in (G14). */
const KEY_PLAN = "[data-key-plan]";
const KEY_PLAN_FONT_WINDOWS = ["320 x 568", "1440 x 900"];
/** A plate's drawn svgs: those with a shape outside <defs>, so a defs-only svg (a hatch pattern) isn't read as a line. */
const DRAWN =
  "svg:has(:is(line, path, rect, circle, ellipse, polyline, polygon, use):not(defs *))";

/** The contract's dimensions table: each metric's `data-to`, in content order. */
const DIMENSIONS: Record<string, string[]> = {
  "multi-agent-platform": ["detail", "stages:B-D"],
  "hybrid-rag": ["stages:B-C", "stages:B-C"],
  "mcp-servers": ["detail"],
  "ai-gateway": ["stages:A-A", "stages:B-C"],
  "document-ai": ["stages:B-D", "stages:B-D"],
};

/** What a plate may say: the study's words the residue rule removes before looking for a digit. */
function factsOf(study: (typeof STUDIES)[number]) {
  return {
    slug: study.slug,
    title: study.title,
    flow: study.flow,
    metrics: study.metrics,
    to: DIMENSIONS[study.slug] ?? [],
    owned: [
      ...study.flow.flat(),
      ...study.metrics.flatMap((m) => [m.value, m.label]),
      study.title,
      ...study.sections.flatMap((s) => (s.points ?? []).map((p) => p.lead)),
      ...study.stack,
      COMPANY,
    ],
  };
}
type Facts = ReturnType<typeof factsOf>;

type PlateRead = {
  /** Plates in the scope: the system section on /work/<slug>, the study's row on /. */
  plates: number;
  /** In `section#system` on /work, after the row's `.entry-desc` on /. */
  placed: boolean;
  captions: number;
  flows: number;
  stages: string[][];
  dims: { count: number; inFlow: boolean; text: string; to: string | null }[];
  strayDims: string[];
  extents: { index: string; svg: boolean; hidden: boolean }[];
  residue: string;
  hiddenWords: string[];
  exposedGraphics: string[];
  interactive: string[];
  bytes: number;
};

/**
 * G1's read of one study's plate, with scripts on or off (page.evaluate only). `row` reads the
 * study's Case studies row on /, else the system section on /work/<slug>.
 */
function readPlate(page: Page, facts: Facts, row: boolean): Promise<PlateRead> {
  return page.evaluate(
    ({ facts, row, SYSTEM, CASES, PLATE }) => {
      const squash = (s: string) => s.replace(/\s+/g, " ").trim();
      const elementOf = (n: Node) =>
        n instanceof Element ? n : n.parentElement;
      const hidden = (n: Node) =>
        Boolean(elementOf(n)?.closest('[aria-hidden="true"]'));
      const shown = (n: Node) =>
        elementOf(n)?.checkVisibility({ visibilityProperty: true }) ?? false;
      const textNodes = (root: Element) => {
        const out: Text[] = [];
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if ((n.textContent ?? "").trim()) out.push(n as Text);
        }
        return out;
      };
      const exposed = (root: Element) =>
        squash(
          textNodes(root)
            .filter((n) => !hidden(n) && shown(n))
            .map((n) => n.textContent ?? "")
            .join(" "),
        );
      let scope: Element | null = null;
      let after: Element | null = null;
      if (row) {
        const rows = [...document.querySelectorAll(`${CASES} li`)].filter(
          (li) =>
            !li.closest("figure") &&
            squash(li.querySelector("h3")?.textContent ?? "") === facts.title,
        );
        scope = rows[0] ?? null;
        after = scope?.querySelector(".entry-desc") ?? null;
      } else {
        scope = document.querySelector(SYSTEM);
      }
      const plates = [...(scope?.querySelectorAll(PLATE) ?? [])];
      const plate = plates[0] ?? null;
      const placed = Boolean(
        plate &&
          (row
            ? after &&
              after.compareDocumentPosition(plate) &
                Node.DOCUMENT_POSITION_FOLLOWING
            : plate.closest(SYSTEM)),
      );
      const flow = plate?.querySelector("ol.flow") ?? null;
      const stages = [...(flow?.querySelectorAll("li.flow-stage") ?? [])].map(
        (li) => [...li.querySelectorAll(".flow-part")].map((p) => exposed(p)),
      );
      const dims = facts.metrics.map((_, i) => {
        const found = [
          ...(plate?.querySelectorAll(`[data-dimension="${i}"]`) ?? []),
        ];
        const el = found[0];
        return {
          count: found.length,
          inFlow: Boolean(el?.closest("ol.flow")),
          text: el ? exposed(el) : "",
          to: el?.getAttribute("data-to") ?? null,
        };
      });
      const strayDims = [...(plate?.querySelectorAll("[data-dimension]") ?? [])]
        .map((el) => el.getAttribute("data-dimension") ?? "")
        .filter((i) => !(Number(i) in facts.metrics) || !/^\d+$/.test(i));
      const extents = [...(plate?.querySelectorAll("[data-extent]") ?? [])].map(
        (el) => ({
          index: el.getAttribute("data-extent") ?? "",
          svg: el instanceof SVGElement,
          hidden: hidden(el),
        }),
      );
      // Longest first, so a part inside a longer phrase can't leave the phrase's tail behind.
      let residue = plate ? exposed(plate) : "";
      for (const words of [...facts.owned].sort((a, b) => b.length - a.length))
        residue = residue.split(words).join(" ");
      return {
        plates: plates.length,
        placed,
        captions: plate?.querySelectorAll("figcaption").length ?? 0,
        flows: plate?.querySelectorAll("ol.flow").length ?? 0,
        stages,
        dims,
        strayDims,
        extents,
        residue: squash(residue),
        hiddenWords: plate
          ? textNodes(plate)
              .filter((n) => hidden(n))
              .map((n) => squash(n.textContent ?? ""))
          : [],
        exposedGraphics: [...(plate?.querySelectorAll("svg, img") ?? [])]
          .filter((el) => !hidden(el))
          .map((el) => el.tagName.toLowerCase()),
        interactive: [
          ...(plate?.querySelectorAll(
            "a, button, input, select, textarea, summary, [tabindex], [contenteditable]",
          ) ?? []),
        ].map((el) => el.tagName.toLowerCase()),
        bytes: plate ? new TextEncoder().encode(plate.outerHTML).length : 0,
      };
    },
    { facts, row, SYSTEM, CASES, PLATE },
  );
}

/** G1's rules over one read, as soft checks named for where the plate was read. */
function expectRules(read: PlateRead, facts: Facts, where: string) {
  expect.soft(read.plates, `${where}: one ${PLATE}`).toBe(1);
  if (read.plates === 0) return;
  expect
    .soft(read.placed, `${where}: the plate where the contract puts it`)
    .toBe(true);
  expect.soft(read.captions, `${where}: one figcaption`).toBe(1);
  expect.soft(read.flows, `${where}: one ol.flow in the plate`).toBe(1);
  expect
    .soft(read.stages, `${where}: every part in its stage, in order, verbatim`)
    .toEqual(facts.flow);
  facts.metrics.forEach((metric, i) => {
    const dim = read.dims[i];
    expect.soft(dim?.count, `${where}: one [data-dimension="${i}"]`).toBe(1);
    expect
      .soft(dim?.inFlow, `${where}: dimension ${i} outside ol.flow`)
      .toBe(false);
    expect
      .soft(
        dim?.text.includes(metric.value),
        `${where}: dimension ${i} says "${metric.value}" (${dim?.text})`,
      )
      .toBe(true);
    expect
      .soft(
        dim?.text.includes(metric.label),
        `${where}: dimension ${i} says "${metric.label}" (${dim?.text})`,
      )
      .toBe(true);
    expect
      .soft(dim?.to, `${where}: dimension ${i}'s data-to, the table's`)
      .toBe(facts.to[i]);
  });
  expect
    .soft(read.strayDims, `${where}: no dimension that isn't a metric`)
    .toEqual([]);
  const drawn = facts.to
    .map((to, i) => (to.startsWith("stages:") ? String(i) : null))
    .filter((i) => i !== null);
  expect
    .soft(
      read.extents.map((e) => e.index).sort(),
      `${where}: one [data-extent] per stages figure`,
    )
    .toEqual(drawn.sort());
  for (const extent of read.extents)
    expect
      .soft(
        extent.svg && extent.hidden,
        `${where}: [data-extent="${extent.index}"] is an aria-hidden SVG element`,
      )
      .toBe(true);
  expect
    .soft(
      read.residue,
      `${where}: the exposed text left without the study's words has no digit`,
    )
    .not.toMatch(/\d/);
  expect
    .soft(read.hiddenWords, `${where}: words inside [aria-hidden]`)
    .toEqual([]);
  expect.soft(read.exposedGraphics, `${where}: svg or img exposed`).toEqual([]);
  expect
    .soft(
      read.interactive,
      `${where}: links, buttons or [tabindex] in the plate`,
    )
    .toEqual([]);
}

type Rect = { left: number; top: number; right: number; bottom: number };
type Geometry = {
  plates: number;
  axis: "x" | "y" | null;
  stages: Rect[];
  flow: Rect | null;
  detail: Rect | null;
  dims: {
    text: Rect | null;
    extent: Rect | null;
    inDetail: boolean;
  }[];
};

/** G2's read: the stages', extents', dimensions' and detail's boxes on /work/<slug>. */
function readGeometry(page: Page, metrics: number): Promise<Geometry> {
  return page.evaluate(
    ({ metrics, SYSTEM, PLATE }) => {
      const rect = (r: DOMRect | null | undefined) =>
        r
          ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
          : null;
      const plates = document.querySelectorAll(`${SYSTEM} ${PLATE}`);
      const plate = plates[0];
      const flow = plate?.querySelector("ol.flow");
      const stages = [...(flow?.querySelectorAll("li.flow-stage") ?? [])].map(
        (li) =>
          rect(li.getBoundingClientRect()) as NonNullable<
            ReturnType<typeof rect>
          >,
      );
      const first = stages[0];
      const last = stages.at(-1);
      const axis =
        first && last && stages.length > 1
          ? Math.abs(last.left + last.right - first.left - first.right) >
            Math.abs(last.top + last.bottom - first.top - first.bottom)
            ? "x"
            : "y"
          : null;
      const detail = plate?.querySelector("[data-detail]");
      // A dimension's text box: the union of its text's line boxes, hidden text left out.
      const textBox = (el: Element) => {
        const range = document.createRange();
        const boxes: DOMRect[] = [];
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (!(n.textContent ?? "").trim()) continue;
          if (n.parentElement?.closest('[aria-hidden="true"]')) continue;
          range.selectNodeContents(n);
          boxes.push(...[...range.getClientRects()].filter((r) => r.width > 0));
        }
        if (boxes.length === 0) return null;
        return {
          left: Math.min(...boxes.map((b) => b.left)),
          top: Math.min(...boxes.map((b) => b.top)),
          right: Math.max(...boxes.map((b) => b.right)),
          bottom: Math.max(...boxes.map((b) => b.bottom)),
        };
      };
      const dims = Array.from({ length: metrics }, (_, i) => {
        const el = plate?.querySelector(`[data-dimension="${i}"]`);
        return {
          text: el ? textBox(el) : null,
          extent: rect(
            plate
              ?.querySelector(`[data-extent="${i}"]`)
              ?.getBoundingClientRect(),
          ),
          inDetail: Boolean(detail && el && detail.contains(el)),
        };
      });
      return {
        plates: plates.length,
        axis,
        stages,
        flow: rect(flow?.getBoundingClientRect()),
        detail: rect(detail?.getBoundingClientRect()),
        dims,
      } as Geometry;
    },
    { metrics, SYSTEM, PLATE },
  );
}

const gap = (a: Rect, b: Rect) =>
  Math.hypot(
    Math.max(0, a.left - b.right, b.left - a.right),
    Math.max(0, a.top - b.bottom, b.top - a.bottom),
  );
const overlaps = (a: Rect, b: Rect, by = 0) =>
  Math.min(a.right, b.right) - Math.max(a.left, b.left) > by &&
  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > by;
const letter = (s: string) => s.charCodeAt(0) - "A".charCodeAt(0);

/** G2's rules at one window. */
function expectSpans(g: Geometry, study: Facts, where: string) {
  expect.soft(g.plates, `${where}: one plate`).toBe(1);
  if (g.plates === 0) return;
  study.to.forEach((to, i) => {
    const dim = g.dims[i];
    const extents = /^stages:([A-Z])-([A-Z])$/.exec(to);
    if (extents) {
      const [x, y] = [letter(extents[1] ?? ""), letter(extents[2] ?? "")];
      const from = g.stages[x];
      const until = g.stages[y];
      const extent = dim?.extent;
      expect
        .soft(extent, `${where}: [data-extent="${i}"] is drawn`)
        .toBeTruthy();
      if (!extent || !from || !until || !g.axis) return;
      const [start, end] =
        g.axis === "x" ? [from.left, until.right] : [from.top, until.bottom];
      const [runs, ends] =
        g.axis === "x"
          ? [extent.left, extent.right]
          : [extent.top, extent.bottom];
      expect
        .soft(
          Math.abs(runs - start),
          `${where}: extent ${i} starts within 16 px of stage ${extents[1]}'s start (${runs.toFixed(1)} vs ${start.toFixed(1)}, along ${g.axis})`,
        )
        .toBeLessThanOrEqual(16);
      expect
        .soft(
          Math.abs(ends - end),
          `${where}: extent ${i} ends within 16 px of stage ${extents[2]}'s end (${ends.toFixed(1)} vs ${end.toFixed(1)}, along ${g.axis})`,
        )
        .toBeLessThanOrEqual(16);
      expect.soft(dim?.text, `${where}: dimension ${i}'s text`).toBeTruthy();
      if (dim?.text)
        expect
          .soft(
            gap(dim.text, extent),
            `${where}: dimension ${i}'s text within 32 px of its extent`,
          )
          .toBeLessThanOrEqual(32);
    } else {
      expect
        .soft(dim?.inDetail, `${where}: dimension ${i} inside [data-detail]`)
        .toBe(true);
      if (g.detail && g.flow)
        expect
          .soft(
            overlaps(g.detail, g.flow),
            `${where}: [data-detail] clear of ol.flow`,
          )
          .toBe(false);
    }
  });
}

// G4's pins: main's boxes at commit 3445739 (page coordinates, the Revisions table's text set to
// one word and its digits to 0 first, so a merge that rewraps a goal or counts one more revision
// doesn't move them; owner copy that rewraps does, a re-record said in the PR). Sprint 88 (Gb,
// .crew/sprint/88/contract.md, G13): the particulars' entries went with the dl's place. At 390 x 844
// the key plan stands after the contact links, so the boxes below it (BELOW_THE_BLOCK) move down by
// one shared Δ, read off the first of them, and keep their left, width and height; the rest hold.
const BELOW_THE_BLOCK: Record<string, readonly string[]> = {
  "390 x 844": ["revisions", "work", "case studies h2's words"],
};
const STILL: Record<string, Record<string, number[]>> = {
  "1440 x 900": {
    h1: [848.56, 567.31, 546.44, 89.44],
    revisions: [16, 547.31, 804.56, 336],
    work: [16, 923.31, 1408, 1144.34],
    "case studies h2's words": [40, 2085.66, 271, 87],
    "header link Case studies": [848.56, 839.97, 92, 26.34],
    "header link Ask AI": [962.56, 839.97, 46, 26.34],
    "header link Live Studio": [1030.56, 839.97, 79, 26.34],
    "header link Email": [1198, 839.97, 39, 26.34],
    "header link LinkedIn": [1259, 839.97, 60, 26.34],
    "header link GitHub": [1341, 839.97, 54, 26.34],
  },
  "390 x 844": {
    h1: [16, 317, 358, 54],
    revisions: [0, 759.08, 390, 581.86],
    work: [0, 1340.94, 390, 1500.27],
    "case studies h2's words": [16, 2854.2, 201, 63],
    "header link Case studies": [16, 520.25, 84, 44],
    "header link Ask AI": [118, 520.25, 39, 44],
    "header link Live Studio": [0, 0, 0, 0],
    "header link Email": [175, 520.25, 36, 44],
    "header link LinkedIn": [229, 520.25, 54, 44],
    "header link GitHub": [301, 520.25, 47, 44],
  },
};

/** G4's boxes on /: [left, top, width, height] in page coordinates. */
function readStill(page: Page) {
  return page.evaluate(() => {
    const revisions = document.querySelector(
      'section[aria-labelledby="revisions"]',
    );
    for (const cell of revisions?.querySelectorAll("tbody th, tbody td") ?? [])
      cell.textContent = "x";
    const walker = revisions
      ? document.createTreeWalker(revisions, NodeFilter.SHOW_TEXT)
      : null;
    for (let n = walker?.nextNode(); n; n = walker?.nextNode())
      if (/\d/.test(n.textContent ?? ""))
        n.textContent = (n.textContent ?? "").replace(/\d/g, "0");
    const round = (r: DOMRect) =>
      [r.left, r.top + scrollY, r.width, r.height].map(
        (v) => Math.round(v * 100) / 100,
      );
    const box = (el: Element | null) =>
      el ? round(el.getBoundingClientRect()) : [];
    // The h2 stretches down its column from 1024 px, so its box would grow with the rows: read
    // the heading's words instead.
    const words = (el: Element | null) => {
      if (!el) return [];
      const range = document.createRange();
      range.selectNodeContents(el);
      return round(range.getBoundingClientRect());
    };
    const out: Record<string, number[]> = {
      h1: box(document.querySelector("h1")),
      revisions: box(revisions),
      work: box(document.querySelector('section[aria-labelledby="work"]')),
      "case studies h2's words": words(document.querySelector("#case-studies")),
    };
    for (const link of document.querySelectorAll("main > header a"))
      out[`header link ${link.textContent?.trim()}`] = box(link);
    return out;
  });
}

/** The script bytes a fresh visit fetches (B2.10's method), with WebGL refused. */
async function scriptBytes(browser: Browser, url: string) {
  const { context, page } = await contextOf(browser, {
    width: 1440,
    height: 900,
  });
  const bodies: Promise<number>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() !== "script") return;
    bodies.push(
      response
        .body()
        .then((body) => body.length)
        .catch(() => Number.NaN),
    );
  });
  const status = (await page.goto(url))?.status();
  await page.evaluate(() => new Promise((done) => setTimeout(done, 1500)));
  const bytes = (await Promise.all(bodies)).reduce((sum, b) => sum + b, 0);
  await context.close();
  return { status, bytes };
}

/** Main's /work/hybrid-rag script bytes beyond the 404's, at commit 3445739. */
const WORK_SCRIPT_OVER_404 = 0;

const settle = (page: Page, ms: number) =>
  page.evaluate((ms) => new Promise((done) => setTimeout(done, ms)), ms);

test("G1, G2, G3 and G5 the plates: every case study drawn by the rules with scripts off, each figure spanning what it measures at 1440 and 390, / 's Case studies rows carrying them after the blurb within 4,096 B and the height budget, and every plate whole at 16, 24 and 28 px default fonts (G14: the key plan's text too at 320 x 568 and 1440 x 900, 16 and 24 px); G15: no row's .when repeats its plate's figures", async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  const all = STUDIES.map(factsOf);
  expect(
    all.filter((s) => s.to.length !== s.metrics.length).map((s) => s.slug),
    "the contract's dimensions table covers every metric in content/work.ts",
  ).toEqual([]);

  // G1: each /work/<slug>, scripts off.
  {
    const { context, page } = await contextOf(browser, {
      width: 1440,
      height: 900,
      scripts: false,
    });
    for (const facts of all) {
      const response = await page.goto(`/work/${facts.slug}`);
      expect
        .soft(response?.status(), `G1 /work/${facts.slug}'s status`)
        .toBe(200);
      expect
        .soft(
          (await response?.text())?.includes("data-plate"),
          `G1 /work/${facts.slug}: the plate in the HTML response`,
        )
        .toBe(true);
      expect
        .soft(
          await page.locator(`main ${PLATE}`).count(),
          `G1 /work/${facts.slug}: plates in main`,
        )
        .toBe(1);
      expectRules(
        await readPlate(page, facts, false),
        facts,
        `G1 /work/${facts.slug}`,
      );
    }
    // G3: / 's rows, scripts off.
    expect.soft((await page.goto("/"))?.status(), "G3 /'s status").toBe(200);
    expect
      .soft(
        await page.locator(`${CASES} ${PLATE}`).count(),
        "G3 plates in Case studies",
      )
      .toBe(all.length);
    // G15 (sprint 88, .crew/sprint/88/contract.md): the rows stop repeating the plate. Each row's
    // `.when` holds none of its study's metric values and names the company.
    const whens = await page.evaluate((CASES) => {
      const squash = (s: string) => s.replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll(`${CASES} li.entry`)].map((row) => ({
        href: row.querySelector("h3 a")?.getAttribute("href") ?? "",
        when: [...row.querySelectorAll(".when")].map((p) =>
          squash(p.textContent ?? ""),
        ),
      }));
    }, CASES);
    expect.soft(whens.length, "G15 Case studies rows on /").toBe(all.length);
    for (const facts of all) {
      const row = whens.find((w) => w.href === `/work/${facts.slug}`);
      const where = `G15 / 's ${facts.slug} row`;
      expect.soft(row?.when, `${where}: its .when, one line`).toHaveLength(1);
      expect
        .soft(
          facts.metrics
            .map((m) => m.value)
            .filter((value) => row?.when.some((w) => w.includes(value))),
          `${where}: metric values in its .when ${JSON.stringify(row?.when)}`,
        )
        .toEqual([]);
      expect
        .soft(row?.when[0], `${where}: its .when names the company`)
        .toBe(COMPANY);
    }
    for (const facts of all) {
      const read = await readPlate(page, facts, true);
      expectRules(read, facts, `G3 / 's ${facts.slug} row`);
      expect
        .soft(read.bytes, `G3 / 's ${facts.slug} plate's outerHTML in bytes`)
        .toBeLessThanOrEqual(4096);
      testInfo.annotations.push({
        type: "G3 bytes",
        description: `${facts.slug} ${read.bytes}`,
      });
    }
    await context.close();
  }

  // G2: each /work/<slug> at 1440 × 900 (across) and 390 × 844 (down).
  for (const [width, height, axis] of [
    [1440, 900, "x"],
    [390, 844, "y"],
  ] as const) {
    const { context, page } = await contextOf(browser, { width, height });
    for (const facts of all) {
      await page.goto(`/work/${facts.slug}`);
      await page.evaluate(() => document.fonts.ready);
      const g = await readGeometry(page, facts.metrics.length);
      const where = `G2 /work/${facts.slug} at ${width} x ${height}`;
      if (g.plates)
        expect
          .soft(g.axis, `${where}: the stages advance along ${axis}`)
          .toBe(axis);
      expectSpans(g, facts, where);
    }
    // G3: the section's height against the measured stand-in's.
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const tall = await page.evaluate(
      (CASES) =>
        document.querySelector(CASES)?.getBoundingClientRect().height ?? 0,
      CASES,
    );
    // Main's heights in the suite's browser: 1032.1 and 1254.3 px at 3445739 (the contract read
    // 1279 at 390 in agent-browser's Chromium; deltas are against main). The growth budgets are
    // the contract's, as Iris moved them before the build (calls-iris.md, call 2).
    const [today, grows] = width === 1440 ? [1032.1, 1150] : [1254.3, 1750];
    testInfo.annotations.push({
      type: "G3 height",
      description: `${width} x ${height}: ${tall.toFixed(1)} px, ${(tall - today).toFixed(1)} against ${today}`,
    });
    expect
      .soft(
        tall,
        `G3 Case studies' height at ${width} x ${height}, at most ${today} + ${grows}`,
      )
      .toBeLessThanOrEqual(today + grows);
    await context.close();
  }

  // G5: every window and font, the five /work pages and / 's Case studies.
  const windows = [
    [320, 568, 16],
    [320, 568, 24],
    [320, 568, 28],
    [390, 664, 16],
    [390, 664, 24],
    [1024, 768, 16],
    [1024, 768, 24],
    [1440, 900, 16],
    [1440, 900, 24],
  ] as const;
  for (const [width, height, font] of windows) {
    const { context, page } = await contextOf(browser, { width, height });
    await setDefaultFont(context, page, font);
    for (const path of [...WORK, "/"]) {
      const where = `G5 ${path} at ${width} x ${height}, ${font} px`;
      expect
        .soft((await page.goto(path))?.status(), `${where}: status`)
        .toBe(200);
      await page.evaluate(() => document.fonts.ready);
      // G14 (sprint 88): at 320 x 568 and 1440 x 900, with 16 and 24 px default fonts, the key
      // plan's text is read with the plates' on /: no sideways scroll, and no box on another.
      const keyPlan =
        path === "/" &&
        font !== 28 &&
        KEY_PLAN_FONT_WINDOWS.includes(`${width} x ${height}`)
          ? KEY_PLAN
          : null;
      const read = await page.evaluate(
        ({ PLATE, keyPlan }) => {
          const plates = [...document.querySelectorAll(`main ${PLATE}`)];
          const keyPlans = keyPlan
            ? [...document.querySelectorAll(keyPlan)]
            : [];
          const range = document.createRange();
          const outside: string[] = [];
          const cut: string[] = [];
          const overlapping: string[] = [];
          const width = document.documentElement.clientWidth;
          for (const plate of [...plates, ...keyPlans]) {
            // Each shown text node's line boxes, cut to its em box: line-height 1 sets lines em to
            // em, so the content area's overhang isn't read as words on words.
            const texts: { words: string; boxes: DOMRect[] }[] = [];
            const walker = document.createTreeWalker(
              plate,
              NodeFilter.SHOW_TEXT,
            );
            for (let n = walker.nextNode(); n; n = walker.nextNode()) {
              const words = (n.textContent ?? "").trim();
              const el = n.parentElement;
              if (!words || !el?.checkVisibility({ visibilityProperty: true }))
                continue;
              const own = el.getBoundingClientRect();
              if (own.width <= 1 && own.height <= 1) continue; // sr-only
              range.selectNodeContents(n);
              const rects = [...range.getClientRects()].filter(
                (r) => r.width > 0,
              );
              const em = Number.parseFloat(getComputedStyle(el).fontSize);
              texts.push({
                words,
                boxes: rects.map((r) => {
                  const mid = (r.top + r.bottom) / 2;
                  return new DOMRect(r.left, mid - em / 2, r.width, em);
                }),
              });
              for (const r of rects) {
                if (r.left < -0.5 || r.right > width + 0.5)
                  outside.push(
                    `"${words}" ${r.left.toFixed(1)} to ${r.right.toFixed(1)}`,
                  );
                for (
                  let a: HTMLElement | null = el;
                  a && a !== document.documentElement;
                  a = a.parentElement
                ) {
                  const s = getComputedStyle(a);
                  const box = a.getBoundingClientRect();
                  const x =
                    s.overflowX !== "visible" &&
                    (r.left < box.left - 1 || r.right > box.right + 1);
                  const y =
                    s.overflowY !== "visible" &&
                    (r.top < box.top - 1 || r.bottom > box.bottom + 1);
                  if (x || y)
                    cut.push(
                      `"${words}" by <${a.tagName.toLowerCase()} class="${a.getAttribute("class") ?? ""}"> (overflow ${s.overflowX} ${s.overflowY})`,
                    );
                }
              }
            }
            for (let i = 0; i < texts.length; i++)
              for (let j = i + 1; j < texts.length; j++)
                for (const a of texts[i]?.boxes ?? [])
                  for (const b of texts[j]?.boxes ?? [])
                    if (
                      Math.min(a.right, b.right) - Math.max(a.left, b.left) >
                        1 &&
                      Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
                    )
                      overlapping.push(
                        `"${texts[i]?.words}" on "${texts[j]?.words}"`,
                      );
          }
          return {
            root: getComputedStyle(document.documentElement).fontSize,
            plates: plates.length,
            keyPlans: keyPlans.length,
            sideways: document.documentElement.scrollWidth - width,
            outside,
            cut: [...new Set(cut)],
            overlapping: [...new Set(overlapping)],
          };
        },
        { PLATE, keyPlan },
      );
      if (keyPlan)
        expect
          .soft(read.keyPlans, `${where}: ${keyPlan} read too (G14)`)
          .toBe(1);
      expect
        .soft(read.root, `${where}: the default font took`)
        .toBe(`${font}px`);
      expect
        .soft(read.plates, `${where}: plates on the page`)
        .toBe(path === "/" ? STUDIES.length : 1);
      expect
        .soft(read.sideways, `${where}: sideways scroll in px`)
        .toBeLessThanOrEqual(0);
      expect
        .soft(read.outside, `${where}: plate text outside the window`)
        .toEqual([]);
      expect
        .soft(
          read.cut,
          `${where}: plate text cut by an ancestor that hides overflow`,
        )
        .toEqual([]);
      expect
        .soft(read.overlapping, `${where}: plate text on plate text`)
        .toEqual([]);
    }
    await context.close();
  }
});

test("G4, G6 and G7 around the plates: nothing above Case studies moves (G13: at 390 x 844 what follows the key plan moves down by one shared Δ), axe-clean in both schemes, parts and lines kept in forced colours, printed, still, LCP text outside the plate, no layout shift, and no script added to /work", async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  const pages = ["/", ...WORK];

  // G4: the boxes above Case studies, against main's.
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ] as const) {
    const { context, page } = await contextOf(browser, { width, height });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const boxes = await readStill(page);
    const key = `${width} x ${height}`;
    testInfo.annotations.push({
      type: "G4 boxes",
      description: `${key} ${JSON.stringify(boxes)}`,
    });
    const pinned = STILL[key] ?? {};
    expect
      .soft(Object.keys(boxes).sort(), `G4 ${key}: the boxes read`)
      .toEqual(Object.keys(pinned).sort());
    const below = BELOW_THE_BLOCK[key] ?? [];
    // G13's Δ: how far the first box below the block moved; 0 where nothing is below it.
    const [first] = below;
    const delta = first
      ? (boxes[first]?.[1] ?? Number.NaN) - (pinned[first]?.[1] ?? Number.NaN)
      : 0;
    testInfo.annotations.push({
      type: "G13 delta",
      description: `${key}: ${delta.toFixed(2)} px`,
    });
    for (const [name, box] of Object.entries(pinned)) {
      const now = boxes[name] ?? [];
      const shift = below.includes(name) ? delta : 0;
      const want = box.map((v, i) => (i === 1 ? v + shift : v));
      expect
        .soft(
          want.every((v, i) => Math.abs((now[i] ?? Number.NaN) - v) <= 0.5),
          `G4 ${key}: ${name} at [${now.join(", ")}], main's [${box.join(", ")}]${below.includes(name) ? ` moved down by the shared Δ ${delta.toFixed(2)}` : ""} within 0.5 px`,
        )
        .toBe(true);
    }
    await context.close();
  }

  // G6: axe, light and dark, every page with a plate.
  for (const scheme of SCHEMES) {
    const { context, page } = await contextOf(browser, {
      width: 1440,
      height: 900,
      scheme,
    });
    for (const path of pages) {
      expect
        .soft(
          (await page.goto(path))?.status(),
          `G6 ${path}, ${scheme}: status`,
        )
        .toBe(200);
      expect
        .soft(
          await page.locator(`main ${PLATE}`).count(),
          `G6 ${path}, ${scheme}: plates`,
        )
        .toBe(path === "/" ? STUDIES.length : 1);
      const { violations } = await new AxeBuilder({ page })
        .withTags([
          "wcag2a",
          "wcag2aa",
          "wcag21a",
          "wcag21aa",
          "wcag22aa",
          "best-practice",
        ])
        .analyze();
      expect
        .soft(
          violations.map(
            (v) =>
              `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
          ),
          `G6 axe on ${path}, ${scheme}`,
        )
        .toEqual([]);
    }
    await context.close();
  }

  // G6: forced colours. Each part's box shows ink on all four edges, and each drawn line (every
  // extent and every aria-hidden svg in a plate) shows ink, against the page's background, read
  // from the pixels: in forced colours Chromium can paint a stroke the page's Canvas.
  {
    const { context, page } = await contextOf(browser, {
      width: 1440,
      height: 900,
    });
    await page.emulateMedia({ forcedColors: "active" });
    for (const path of pages) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const read = await page.evaluate(
        ({ PLATE, DRAWN }) => {
          const box = (el: Element) => {
            const r = el.getBoundingClientRect();
            return {
              left: r.left + scrollX,
              top: r.top + scrollY,
              width: r.width,
              height: r.height,
            };
          };
          return {
            background: getComputedStyle(document.body).backgroundColor,
            plates: [...document.querySelectorAll(`main ${PLATE}`)].map(
              (plate) => ({
                box: box(plate),
                parts: [...plate.querySelectorAll(".flow-part")].map((p) => ({
                  name: (p.textContent ?? "").trim(),
                  box: box(p),
                })),
                lines: [...plate.querySelectorAll(`[data-extent], ${DRAWN}`)]
                  .filter((el) => el.closest('[aria-hidden="true"]'))
                  .map((el) => ({
                    name:
                      el.getAttribute("data-extent") !== null
                        ? `extent ${el.getAttribute("data-extent")}`
                        : "svg",
                    box: box(el),
                  })),
              }),
            ),
          };
        },
        { PLATE, DRAWN },
      );
      expect
        .soft(read.plates.length, `G6 forced colours on ${path}: plates`)
        .toBe(path === "/" ? STUDIES.length : 1);
      const bg = (read.background.match(/\d+(\.\d+)?/g) ?? []).map(Number);
      const shot = decodePng(await page.screenshot({ fullPage: true }));
      const ink = (x0: number, y0: number, x1: number, y1: number) => {
        for (
          let y = Math.max(0, Math.floor(y0));
          y <= Math.min(shot.height - 1, Math.ceil(y1));
          y++
        )
          for (
            let x = Math.max(0, Math.floor(x0));
            x <= Math.min(shot.width - 1, Math.ceil(x1));
            x++
          ) {
            const at = (y * shot.width + x) * 4;
            const d =
              Math.abs((shot.data[at] ?? 0) - (bg[0] ?? 0)) +
              Math.abs((shot.data[at + 1] ?? 0) - (bg[1] ?? 0)) +
              Math.abs((shot.data[at + 2] ?? 0) - (bg[2] ?? 0));
            if (d > 96) return true;
          }
        return false;
      };
      for (const plate of read.plates) {
        for (const { name, box: b } of plate.parts) {
          const [l, t, r, bt] = [
            b.left,
            b.top,
            b.left + b.width,
            b.top + b.height,
          ];
          const [qx, qy] = [b.width / 4, b.height / 4];
          const edges = {
            top: ink(l + qx, t - 3, r - qx, t + 3),
            right: ink(r - 3, t + qy, r + 3, bt - qy),
            bottom: ink(l + qx, bt - 3, r - qx, bt + 3),
            left: ink(l - 3, t + qy, l + 3, bt - qy),
          };
          expect
            .soft(
              Object.entries(edges)
                .filter(([, on]) => !on)
                .map(([side]) => side),
              `G6 forced colours on ${path}: "${name}" keeps its border, sides without ink`,
            )
            .toEqual([]);
        }
        for (const { name, box: b } of plate.lines)
          expect
            .soft(
              ink(
                b.left - 2,
                b.top - 2,
                b.left + b.width + 2,
                b.top + b.height + 2,
              ),
              `G6 forced colours on ${path}: ${name} differs from the page's background`,
            )
            .toBe(true);
      }
    }
    await context.close();
  }

  // G6: print, on / and /work/ai-gateway.
  {
    const { context, page } = await contextOf(browser, {
      width: 1440,
      height: 900,
    });
    await page.emulateMedia({ media: "print" });
    for (const path of ["/", "/work/ai-gateway"]) {
      await page.goto(path);
      const read = await page.evaluate(
        ({ PLATE, DRAWN }) => {
          const shows = (el: Element) => {
            const r = el.getBoundingClientRect();
            return (
              el.checkVisibility({
                opacityProperty: true,
                visibilityProperty: true,
              }) &&
              r.width > 0 &&
              r.height > 0
            );
          };
          return [...document.querySelectorAll(`main ${PLATE}`)].map((plate) =>
            [
              plate,
              ...plate.querySelectorAll(
                `.flow-part, [data-dimension], ${DRAWN}`,
              ),
            ]
              .filter((el) => !shows(el))
              .map(
                (el) =>
                  `<${el.tagName.toLowerCase()}> ${(el.textContent ?? "").trim().slice(0, 30)}`,
              ),
          );
        },
        { PLATE, DRAWN },
      );
      expect
        .soft(read.length, `G6 print on ${path}: plates`)
        .toBe(path === "/" ? STUDIES.length : 1);
      expect
        .soft(read.flat(), `G6 print on ${path}: plate parts that don't show`)
        .toEqual([]);
    }
    await context.close();
  }

  // G6 (still) and G7 (no layout shift): each page at 390 × 664 and 1440 × 900, at load and 2 s on.
  for (const [width, height] of [
    [390, 664],
    [1440, 900],
  ] as const) {
    const { context, page } = await contextOf(browser, { width, height });
    await watchLayoutShift(page);
    for (const path of pages) {
      const where = `${path} at ${width} x ${height}`;
      await page.goto(path, { waitUntil: "load" });
      const moving = () =>
        page.evaluate((PLATE) => {
          const inPlate = (el: Element | null | undefined) =>
            Boolean(el?.closest(PLATE));
          return {
            plates: document.querySelectorAll(`main ${PLATE}`).length,
            running: document
              .getAnimations()
              .filter(
                (a) =>
                  a.playState === "running" &&
                  inPlate((a.effect as KeyframeEffect | null)?.target),
              )
              .map(
                (a) => (a as CSSAnimation).animationName ?? a.constructor.name,
              ),
            smil: document.querySelectorAll(
              `${PLATE} animate, ${PLATE} animateTransform, ${PLATE} animateMotion, ${PLATE} set`,
            ).length,
          };
        }, PLATE);
      const atLoad = await moving();
      expect
        .soft(atLoad.plates, `G6 ${where}: plates`)
        .toBe(path === "/" ? STUDIES.length : 1);
      expect
        .soft(atLoad.running, `G6 ${where}: plate animations at load`)
        .toEqual([]);
      expect.soft(atLoad.smil, `G6 ${where}: SMIL in a plate`).toBe(0);
      await settle(page, 2000);
      expect
        .soft((await moving()).running, `G6 ${where}: plate animations 2 s on`)
        .toEqual([]);
      const cls = await page.evaluate(
        () => (window as Window & { __cls?: number }).__cls ?? Number.NaN,
      );
      expect.soft(cls, `G7 ${where}: CLS over load and 2 s`).toBe(0);
    }
    await context.close();
  }

  // G7: the LCP on /work/ai-gateway at 4x CPU is text outside the plate, within 2,500 ms.
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ] as const) {
    const { context, page } = await contextOf(browser, { width, height });
    await page.addInitScript((PLATE) => {
      const win = window as Window & {
        __lcp?: {
          time: number;
          url: string;
          tag: string;
          inPlate: boolean;
          text: string;
        }[];
      };
      win.__lcp = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const lcp = entry as PerformanceEntry & {
            element: Element | null;
            url: string;
          };
          win.__lcp?.push({
            time: lcp.startTime,
            url: lcp.url,
            tag: lcp.element?.tagName.toLowerCase() ?? "(removed)",
            inPlate: Boolean(lcp.element?.closest(PLATE)),
            text: (lcp.element?.textContent ?? "").trim().slice(0, 40),
          });
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
    }, PLATE);
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.goto("/work/ai-gateway");
    await settle(page, 1500);
    const read = await page.evaluate(
      (PLATE) => ({
        plates: document.querySelectorAll(`main ${PLATE}`).length,
        lcp:
          (
            window as Window & {
              __lcp?: {
                time: number;
                url: string;
                tag: string;
                inPlate: boolean;
                text: string;
              }[];
            }
          ).__lcp?.at(-1) ?? null,
      }),
      PLATE,
    );
    const where = `G7 /work/ai-gateway at ${width} x ${height}, 4x CPU`;
    testInfo.annotations.push({
      type: "G7 LCP",
      description: `${width} x ${height} ${JSON.stringify(read.lcp)}`,
    });
    expect.soft(read.plates, `${where}: the plate`).toBe(1);
    expect.soft(read.lcp, `${where}: an LCP`).not.toBeNull();
    expect.soft(read.lcp?.url, `${where}: LCP is text, not an image`).toBe("");
    expect
      .soft(read.lcp?.tag, `${where}: LCP is text, not a drawing`)
      .not.toMatch(/^(svg|img|image|video|canvas|\(removed\))$/);
    expect
      .soft(read.lcp?.inPlate, `${where}: LCP outside the plate`)
      .toBe(false);
    expect
      .soft(read.lcp?.time ?? Number.NaN, `${where}: LCP in ms`)
      .toBeLessThanOrEqual(2500);
    await context.close();
  }

  // G7: /work/hybrid-rag's script bytes are at most main's, read against the 404's in the same
  // build (main: the same files, so 0 B more), so a framework upgrade doesn't move the bar.
  const study = await scriptBytes(browser, "/work/hybrid-rag");
  const missing = await scriptBytes(browser, "/work/no-such-study");
  expect.soft(study.status, "G7 /work/hybrid-rag's status").toBe(200);
  expect.soft(missing.status, "G7 the 404's status").toBe(404);
  testInfo.annotations.push({
    type: "G7 script",
    description: `/work/hybrid-rag ${study.bytes} B, the 404 ${missing.bytes} B`,
  });
  expect
    .soft(
      study.bytes - missing.bytes,
      "G7 /work/hybrid-rag's script bytes beyond the 404's, at most main's",
    )
    .toBeLessThanOrEqual(WORK_SCRIPT_OVER_404);
});
