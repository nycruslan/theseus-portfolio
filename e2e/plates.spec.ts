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
// Sprint 92 (Ua): the foot's record prints the count and the newest revision's goal, so each of its
// lines is set to one word first too, for the same reason as the table's cells.
const BELOW_THE_BLOCK: Record<string, readonly string[]> = {
  "390 x 844": ["revisions", "work", "case studies h2's words"],
};
// Ua's boxes, read by this G4 ("G4 boxes") on forge/92 at 0b414b6 and again, the same, at 27a4401
// (Forge's final), at the same 0.5 px and shared Δ (.crew/sprint/91/first-contract.md, G13).
const STILL: Record<string, Record<string, number[]>> = {
  "1440 x 900": {
    h1: [41, 98, 614.02, 128.8],
    revisions: [16, 900, 1408, 320.34],
    work: [16, 1260.34, 1408, 1144.34],
    "case studies h2's words": [40, 2422.69, 271, 87],
    "header link Case studies": [919, 841.86, 92, 26.34],
    "header link Ask AI": [1033, 841.86, 46, 26.34],
    "header link Live Studio": [1101, 841.86, 79, 26.34],
    "header link Email": [1202, 841.86, 39, 26.34],
    "header link LinkedIn": [1263, 841.86, 60, 26.34],
    "header link GitHub": [1345, 841.86, 54, 26.34],
  },
  "390 x 844": {
    h1: [16, 64, 358, 54],
    revisions: [0, 1049.08, 390, 581.86],
    work: [0, 1630.94, 390, 1500.27],
    "case studies h2's words": [16, 3144.2, 201, 63],
    // Sprint 96 (Ja): the notes stand above the contact links on a phone, so the links are re-read
    // by this G4 on forge/96 at 0d7c4e1; main's top was 267.25. Sprint 101 (Ea, E5): the crew line
    // above them moves them 24 px, its 18 px line and 6 px gap, from 416.25 (the contract's foot,
    // 484 at 390 x 844). Sprint 106 (Fa): the ship and its two-line caption stand above them, so
    // they are re-read on forge/106 at d8a32b0 (K7's read, the same top), from 440.25. Sprint 118
    // (Ha): the plank's strip stands in the crew line's place, 9 px taller, the plan's priced move
    // (Atlas's ruling 5), so they are re-read by this G4 on the sprint head 644e230, from 596.94.
    "header link Case studies": [16, 605.94, 84, 44],
    "header link Ask AI": [118, 605.94, 39, 44],
    "header link Live Studio": [0, 0, 0, 0],
    "header link Email": [175, 605.94, 36, 44],
    "header link LinkedIn": [229, 605.94, 54, 44],
    "header link GitHub": [301, 605.94, 47, 44],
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
    for (const line of document.querySelector("[data-foot-record]")?.children ??
      [])
      line.textContent = "x";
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
    // Sprint 96 (Ja): the title block's own links; its notes are J's (e2e/home-notes.spec.ts).
    // Sprint 120 (Hb2): the phone's door, a link to a plank's number, is Z1's (laid-open.spec.ts).
    for (const link of document.querySelectorAll(
      "main > header a:not([data-note])",
    ))
      if (!/^#\d+$/.test(link.getAttribute("href") ?? ""))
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

// Sprint 89, Gc: the plate opens (.crew/sprint/89/contract.md, G17 to G21; G22 is in
// particulars.spec.ts's P5, G23 is Iris's read). A key plan title is a plain link, so the move is a
// document navigation, read on the page it lands on: an init script records that document's
// `pagereveal`, whether it carries a view transition, whether anything skipped it (its
// skipTransition hooked, its ready rejected), the move's length from its animations' own timing,
// and what the first frame shows. Written before the build: main has no transition and no name, so
// G17 is red there, and G18 to G21 hold there as the guards they are.

const KEY_ROW = `${KEY_PLAN} li[data-system]`;
/** G21: the move's longest animation, delay included, in ms. */
const MOVE_MS = 600;
/** G21: inline script a case study may add over main, which reads 0 B beyond the 404's. */
const CASE_INLINE_OVER_404 = 600;
/** G18: what /work may name besides the plate, by selector: what Pixel lists in
 * .crew/sprint/89/decisions.md (nothing yet). The root's own "root" is the browser's default.
 * Sprint 98 (Jc): the lead a note on / lands on carries the note's name at rest, from 1122 px wide
 * and 48rem tall (Pixel's markup); J10 in home-notes.spec.ts holds that it alone, of the leads, does.
 * Its reason, which fades in under it at the move's end (Iris's frames review), is named there too. */
const WORK_ALSO_NAMED: readonly string[] = [
  "li.point > strong[data-noted]",
  "li.point > [data-noted] + .entry-text",
];

type Reveal = {
  url: string;
  transition: boolean;
  skipped: boolean;
  ready: string;
  end: number | null;
  frame: { moving: number; active: boolean | null; h1: boolean } | null;
  /** The move's pseudo-elements once it is ready, "::view-transition-group(<name>)" and the rest. */
  groups: string[];
};

/** The init script: each document's `pagereveal`, as G17 and G19 read it. */
function recordReveal() {
  const win = window as Window & { __reveal?: Reveal[] };
  win.__reveal = [];
  const moving = () =>
    document
      .getAnimations()
      .filter((a) =>
        ((a.effect as KeyframeEffect | null)?.pseudoElement ?? "").startsWith(
          "::view-transition",
        ),
      );
  addEventListener("pagereveal", (event) => {
    const vt =
      (event as Event & { viewTransition?: ViewTransition | null })
        .viewTransition ?? null;
    const read: Reveal = {
      url: location.pathname,
      transition: Boolean(vt),
      skipped: false,
      ready: vt ? "pending" : "none",
      end: null,
      frame: null,
      groups: [],
    };
    win.__reveal?.push(read);
    requestAnimationFrame(() => {
      const h1 = document.querySelector("h1");
      const doc = document as Document & { activeViewTransition?: unknown };
      read.frame = {
        moving: moving().length,
        active:
          "activeViewTransition" in doc
            ? Boolean(doc.activeViewTransition)
            : null,
        h1: Boolean(
          h1?.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          }),
        ),
      };
    });
    if (!vt) return;
    // The page's own listeners run after this one, so a skip they make is seen here.
    const skip = vt.skipTransition.bind(vt);
    vt.skipTransition = () => {
      read.skipped = true;
      return skip();
    };
    vt.ready.then(
      () => {
        read.ready = "resolved";
        read.groups = [
          ...new Set(
            moving().map(
              (a) => (a.effect as KeyframeEffect | null)?.pseudoElement ?? "",
            ),
          ),
        ];
        const ends = moving().map((a) =>
          Number(a.effect?.getComputedTiming().endTime),
        );
        read.end = ends.length ? Math.max(...ends) : 0;
      },
      (error: Error) => {
        read.ready = `rejected (${error.name})`;
      },
    );
  });
}

/** The last `pagereveal` this document recorded, once its ready and first frame are known. */
async function revealed(page: Page): Promise<Reveal | null> {
  const known = () => {
    const last = (window as Window & { __reveal?: Reveal[] }).__reveal?.at(-1);
    return Boolean(last?.frame && last.ready !== "pending");
  };
  await page.waitForFunction(known, null, { timeout: 5000 }).catch(() => null);
  return page.evaluate(
    () => (window as Window & { __reveal?: Reveal[] }).__reveal?.at(-1) ?? null,
  );
}

/** Until no view transition animates (or 3 s), so a read or a Back doesn't land mid-move. */
const still = (page: Page) =>
  page
    .waitForFunction(
      () =>
        !document
          .getAnimations()
          .some((a) =>
            (
              (a.effect as KeyframeEffect | null)?.pseudoElement ?? ""
            ).startsWith("::view-transition"),
          ),
      null,
      { timeout: 3000 },
    )
    .catch(() => null);

/**
 * Every element's computed `view-transition-name` other than none (the root's default "root"
 * left out), with the key plan row it sits in, whether it is the sheet's plate (the figure, inside
 * it, or around it short of the h1) and whether WORK_ALSO_NAMED lists it; and each key plan row's
 * silhouette's own name.
 */
function readNames(page: Page) {
  return page.evaluate(
    ({ PLATE, KEY_ROW, also }) => {
      const h1 = document.querySelector("h1");
      const plate = document.querySelector(`main ${PLATE}[data-plate="sheet"]`);
      const named: {
        name: string;
        at: string;
        system: string | null;
        plate: boolean;
        listed: boolean;
      }[] = [];
      for (const el of document.querySelectorAll("*")) {
        const name = getComputedStyle(el).viewTransitionName;
        if (!name || name === "none") continue;
        if (el === document.documentElement && name === "root") continue;
        named.push({
          name,
          at: `<${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""} class="${el.getAttribute("class") ?? ""}">`,
          system: el.closest(KEY_ROW)?.getAttribute("data-system") ?? null,
          plate: Boolean(
            plate &&
              (el === plate ||
                plate.contains(el) ||
                (el.contains(plate) && !(h1 && el.contains(h1)))),
          ),
          listed: also.some((selector) => el.matches(selector)),
        });
      }
      const rows: Record<string, string> = {};
      for (const row of document.querySelectorAll(KEY_ROW)) {
        const svg = row.querySelector(":scope > svg");
        rows[row.getAttribute("data-system") ?? ""] = svg
          ? getComputedStyle(svg).viewTransitionName
          : "(no svg)";
      }
      return { named, rows };
    },
    { PLATE, KEY_ROW, also: [...WORK_ALSO_NAMED] },
  );
}

/** The names two or more elements share, `auto` and `match-element` being unique by definition. */
const shared = (named: { name: string; at: string }[]) => {
  const by = new Map<string, string[]>();
  for (const n of named)
    if (!/^(auto|match-element)$/.test(n.name))
      by.set(n.name, [...(by.get(n.name) ?? []), n.at]);
  return [...by]
    .filter(([, at]) => at.length > 1)
    .map(([n, at]) => `${n}: ${at.join(", ")}`);
};

/** Press a key plan title on / and wait for its case study; whether it landed there. */
async function press(page: Page, slug: string) {
  await page
    .locator(`${KEY_ROW}[data-system="${slug}"] > a`)
    .click({ timeout: 10_000 })
    .catch(() => null);
  return page
    .waitForURL(`**/work/${slug}`, { timeout: 15_000, waitUntil: "load" })
    .then(
      () => true,
      () => false,
    );
}

/** G20: the pressed title on the / that Back returned to, read before focus can scroll it. */
function titleBack(page: Page, slug: string) {
  return page.evaluate(
    ({ KEY_ROW, slug }) => {
      const a = document.querySelector<HTMLElement>(
        `${KEY_ROW}[data-system="${slug}"] > a`,
      );
      if (!a) return null;
      const r = a.getBoundingClientRect();
      const hit = document.elementFromPoint(
        (r.left + r.right) / 2,
        (r.top + r.bottom) / 2,
      );
      a.focus({ preventScroll: true });
      return {
        inView:
          r.width > 0 &&
          r.top >= 0 &&
          r.left >= 0 &&
          r.bottom <= innerHeight &&
          r.right <= innerWidth,
        rect: [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v)),
        scrollY,
        hit: hit
          ? `<${hit.tagName.toLowerCase()} class="${hit.getAttribute("class") ?? ""}">`
          : null,
        uncovered: Boolean(hit && a.contains(hit)),
        focused: document.activeElement === a,
      };
    },
    { KEY_ROW, slug },
  );
}

/**
 * G24: a case study's head and plate as they land (Iris's change 1 in .crew/sprint/89/review-iris.md):
 * the lead's and the figures' boxes, the back link's width and its words', and the middle of each
 * of the plate's stages, where the elevation's path runs, in the window.
 */
function readHead(page: Page) {
  return page.evaluate((PLATE) => {
    const lead = document.querySelector("article > .doc-head > .doc-lead");
    const results = document.querySelector(
      "article > .doc-head > .doc-results",
    );
    const back = document.querySelector("article > .doc-head > .doc-back");
    if (!lead || !results || !back) return null;
    const words = document.createRange();
    words.selectNodeContents(back);
    const box = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    };
    return {
      lead: box(lead),
      results: box(results),
      back: {
        box: back.getBoundingClientRect().width,
        words: words.getBoundingClientRect().width,
      },
      stages: [
        ...document.querySelectorAll(
          `main ${PLATE}[data-plate="sheet"] .plate-elev ol.flow > li`,
        ),
      ].map((li) => {
        const r = li.getBoundingClientRect();
        return Math.round((r.top + r.bottom) / 2);
      }),
      scrollY,
    };
  }, PLATE);
}

/**
 * G21: the bytes of a page's executable inline scripts, Next's flight data apart, and of those the
 * view transition guard's (script#transition-guard, fix round 2: on every page but /, the 404 too).
 */
async function inlineBytes(browser: Browser, url: string) {
  const { context, page } = await contextOf(browser, {
    width: 1440,
    height: 900,
  });
  const status = (await page.goto(url))?.status();
  const bytes = await page.evaluate(() => {
    const sum = (scripts: Element[]) =>
      scripts.reduce(
        (n, s) => n + new TextEncoder().encode(s.textContent ?? "").length,
        0,
      );
    const inline = [...document.querySelectorAll("script:not([src])")].filter(
      (s) =>
        /^(|text\/javascript|application\/javascript|module)$/i.test(
          (s.getAttribute("type") ?? "").trim(),
        ),
    );
    const flight = inline.filter((s) =>
      /^\s*\(?self\.__next_f\b/.test(s.textContent ?? ""),
    );
    return {
      code: sum(inline.filter((s) => !flight.includes(s))),
      flight: sum(flight),
      guard: sum(inline.filter((s) => s.id === "transition-guard")),
      guards: inline.filter((s) => s.id === "transition-guard").length,
    };
  });
  await context.close();
  return { status, ...bytes };
}

test("G1, G2, G3 and G5 the plates: every case study drawn by the rules with scripts off, each figure spanning what it measures at 1440 and 390, / 's Case studies rows carrying them after the blurb within 4,096 B and the height budget, and every plate whole at 16, 24 and 28 px default fonts (G14: the key plan's text too at 320 x 568 and 1440 x 900, 16 and 24 px); G15: no row's .when repeats its plate's figures. G17 to G20, the plate opens: on Full at 1440 x 900 each key plan title's press lands on its case study in a view transition of at most 600 ms (G21), its silhouette and the sheet's plate sharing a name no other element has, nothing else named on /work and no name shared on /; under reduced motion, Calm and Off the same press makes no move; Back returns to / with the title in view, uncovered and focusable at 1440 x 900 and 1024 x 768. G24: each case study as the press lands it has its figures right of its summary and a back link no wider than its words at 1024 x 768 and 1440 x 900, and every stage's middle above the fold at 1440 x 900; G25: at 1440 x 700 nothing on the plate is named", async ({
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

  // G17, G18, G20 and G21's length: on Full (WebGL allowed, since a refused probe means Off), each
  // title pressed on / and Back to it, at 1440 x 900 and, for G20, at 1024 x 768.
  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
  ] as const) {
    const at = `${width} x ${height}`;
    const full = width === 1440;
    const context = await browser.newContext({
      baseURL: testInfo.project.use.baseURL,
      viewport: { width, height },
      reducedMotion: "no-preference",
    });
    await context.addInitScript(recordReveal);
    const page = await context.newPage();
    await page.goto("/");
    const home = await readNames(page);
    if (full) {
      testInfo.annotations.push({
        type: "G17 names on /",
        description: JSON.stringify(home.rows),
      });
      const names = STUDIES.map((s) => home.rows[s.slug] ?? "(no row)");
      expect
        .soft(
          names.filter((n) => /^(none|auto|match-element|\(no)/.test(n)),
          `G17 / at ${at}: silhouettes with no name of their own (${names.join(", ")})`,
        )
        .toEqual([]);
      expect
        .soft(new Set(names).size, `G17 / at ${at}: a name per system`)
        .toBe(STUDIES.length);
      expect
        .soft(shared(home.named), `G18 / at ${at}: names two elements share`)
        .toEqual([]);
    }
    for (const study of STUDIES) {
      const where = `${study.slug} at ${at}`;
      const landed = await press(page, study.slug);
      expect
        .soft(landed, `G17 ${where}: the press lands on /work/${study.slug}`)
        .toBe(true);
      if (!landed) {
        await page.goto("/");
        continue;
      }
      // G24: the head as the press lands it, from 64rem: the figures right of the summary, the back
      // link as wide as its words, and at 1440 x 900 the elevation's path in the first screen.
      const head = await readHead(page);
      testInfo.annotations.push({
        type: "G24 head",
        description: `${where} ${JSON.stringify(head)}`,
      });
      expect
        .soft(
          (head?.results.left ?? Number.NaN) - (head?.lead.right ?? Number.NaN),
          `G24 ${where}: the figures' left edge right of the summary's right edge, in px`,
        )
        .toBeGreaterThanOrEqual(0);
      expect
        .soft(
          (head?.back.box ?? Number.NaN) - (head?.back.words ?? Number.NaN),
          `G24 ${where}: the back link wider than its words, in px`,
        )
        .toBeLessThanOrEqual(1);
      if (full) {
        expect
          .soft(head?.stages.length, `G24 ${where}: the plate's stages read`)
          .toBe(study.flow.length);
        expect
          .soft(
            head?.stages.filter((y) => !(y <= height)) ?? [null],
            `G24 ${where}: stages whose middle, where the path runs, is under the ${height} px fold at scroll ${head?.scrollY}`,
          )
          .toEqual([]);
      }
      if (full) {
        const reveal = await revealed(page);
        testInfo.annotations.push({
          type: "G17 reveal",
          description: `${where} ${JSON.stringify(reveal)}`,
        });
        expect
          .soft(
            reveal?.transition,
            `G17 ${where}: pagereveal carries a view transition`,
          )
          .toBe(true);
        expect
          .soft(reveal?.ready, `G17 ${where}: the move runs, unskipped`)
          .toBe("resolved");
        expect
          .soft(reveal?.end ?? Number.NaN, `G21 ${where}: the move's ms`)
          .toBeLessThanOrEqual(MOVE_MS);
        const name = home.rows[study.slug] ?? "(no row)";
        expect
          .soft(
            home.named.filter((n) => n.name === name).map((n) => n.system),
            `G17 ${where}: on /, only its key plan row carries ${name}`,
          )
          .toEqual([study.slug]);
        const work = await readNames(page);
        testInfo.annotations.push({
          type: "G18 names on /work",
          description: `${where} ${JSON.stringify(work.named)}`,
        });
        expect
          .soft(
            work.named.filter((n) => n.name === name).map((n) => n.plate),
            `G17 ${where}: on /work, one element carries ${name}, the plate`,
          )
          .toEqual([true]);
        expect
          .soft(
            work.named
              .filter((n) => !n.plate && !n.listed)
              .map((n) => `${n.name} on ${n.at}`),
            `G18 ${where}: named on /work besides the plate`,
          )
          .toEqual([]);
        expect
          .soft(shared(work.named), `G18 ${where}: names shared on /work`)
          .toEqual([]);
      }
      await still(page);
      await page
        .goBack({ waitUntil: "load", timeout: 30_000 })
        .catch(() => null);
      expect
        .soft(new URL(page.url()).pathname, `G20 ${where}: Back lands on /`)
        .toBe("/");
      await still(page);
      await settle(page, 300);
      const back = await titleBack(page, study.slug);
      testInfo.annotations.push({
        type: "G20 back",
        description: `${where} ${JSON.stringify(back)}`,
      });
      expect
        .soft(back?.inView, `G20 ${where}: the title in the viewport on Back`)
        .toBe(true);
      expect
        .soft(
          back?.uncovered,
          `G20 ${where}: nothing over it (hit ${back?.hit})`,
        )
        .toBe(true);
      expect
        .soft(back?.focused, `G20 ${where}: the title takes focus`)
        .toBe(true);
    }
    await context.close();
  }

  // G25: under 768 px tall the press is a plain cut (Iris's change 2 in .crew/sprint/89/review-iris.md):
  // at 1440 x 700 nothing on the sheet's plate carries a name.
  {
    const context = await browser.newContext({
      baseURL: testInfo.project.use.baseURL,
      viewport: { width: 1440, height: 700 },
      reducedMotion: "no-preference",
    });
    const page = await context.newPage();
    for (const study of STUDIES) {
      const where = `G25 /work/${study.slug} at 1440 x 700`;
      expect
        .soft((await page.goto(`/work/${study.slug}`))?.status(), where)
        .toBe(200);
      const { named } = await readNames(page);
      expect
        .soft(
          named.filter((n) => n.plate).map((n) => `${n.name} on ${n.at}`),
          `${where}: names on the plate`,
        )
        .toEqual([]);
    }
    await context.close();
  }

  // G19: the same press under reduced motion, and with Calm and Off kept on the device, lands with
  // no move: no transition, or one skipped before its first frame, and the text shown in that frame.
  const [first] = STUDIES;
  for (const mode of [
    { label: "reduced motion", reduce: true, stored: null },
    { label: "Calm", reduce: false, stored: "calm" },
    { label: "Off", reduce: false, stored: "off" },
  ] as const) {
    if (!first) break;
    const where = `G19 ${mode.label}, ${first.slug} at 1440 x 900`;
    const context = await browser.newContext({
      baseURL: testInfo.project.use.baseURL,
      viewport: { width: 1440, height: 900 },
      reducedMotion: mode.reduce ? "reduce" : "no-preference",
    });
    if (mode.stored)
      await context.addInitScript((stored) => {
        try {
          localStorage.setItem("theseus:motion", stored);
        } catch {
          // Storage refused: the read below says so.
        }
      }, mode.stored);
    await context.addInitScript(recordReveal);
    const page = await context.newPage();
    await page.goto("/");
    expect
      .soft(
        await page.evaluate(() => ({
          reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
          stored: localStorage.getItem("theseus:motion"),
        })),
        `${where}: the mode set`,
      )
      .toEqual({ reduce: mode.reduce, stored: mode.stored });
    const landed = await press(page, first.slug);
    expect
      .soft(landed, `${where}: the press lands on /work/${first.slug}`)
      .toBe(true);
    const reveal = landed ? await revealed(page) : null;
    testInfo.annotations.push({
      type: "G19 reveal",
      description: `${where} ${JSON.stringify(reveal)}`,
    });
    expect.soft(reveal, `${where}: its pagereveal recorded`).not.toBeNull();
    expect
      .soft(
        !reveal?.transition || /^rejected/.test(reveal.ready),
        `${where}: no transition, or one skipped before its first frame (${JSON.stringify(reveal)})`,
      )
      .toBe(true);
    expect
      .soft(reveal?.frame?.moving, `${where}: a move in the first frame`)
      .toBe(0);
    expect
      .soft(reveal?.frame?.h1, `${where}: the h1 shown in the first frame`)
      .toBe(true);
    await context.close();
  }
});

// Sprint 96 (Ja, Lens's fix round 2 on #176): a note links to its study's #decisions, far below the
// plate, so its press must not carry the plate's move, which would fly the silhouette to a plate
// the landing scrolls past. The note's press is read as G17 reads a title's: the landing's
// `pagereveal`, and the groups its move animates once ready. No transition passes, and so does one
// whose groups name no system's plate; the title's press keeps its plate group.

/** A shown note's press, under the lead or in the rows: true once /work/<slug> has loaded. */
async function pressNote(page: Page, slug: string) {
  await page
    .locator(`main a[data-note="${slug}"]:visible`)
    .click({ timeout: 10_000 })
    .catch(() => null);
  return page
    .waitForURL((url) => url.pathname === `/work/${slug}`, {
      timeout: 15_000,
      waitUntil: "load",
    })
    .then(
      () => true,
      () => false,
    );
}

test("G17b a note's press makes no plate move: on Full at 1440 x 900 (the notes under the lead) and 1920 x 1080 (in the key plan's rows) each shown note's press lands on /work/<slug> with no view transition, or one that animates no system's plate group, while the flagship title's press there keeps its plate's move", async ({
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
  ] as const) {
    const at = `${width} x ${height}`;
    const context = await browser.newContext({
      baseURL: testInfo.project.use.baseURL,
      viewport: { width, height },
      reducedMotion: "no-preference",
    });
    await context.addInitScript(recordReveal);
    const page = await context.newPage();
    await page.goto("/");
    const home = await readNames(page);
    const plates = STUDIES.map((s) => home.rows[s.slug] ?? "(no row)");
    const plateGroup = (groups: string[]) =>
      groups.filter((g) =>
        plates.some((name) => g === `::view-transition-group(${name})`),
      );
    // The title's press keeps its move (G17's), here in either placement.
    const flagship = STUDIES[0]?.slug ?? "";
    const landed = await press(page, flagship);
    expect
      .soft(landed, `G17b ${at}: ${flagship}'s title lands on its study`)
      .toBe(true);
    const title = landed ? await revealed(page) : null;
    testInfo.annotations.push({
      type: "G17b title",
      description: `${at} ${JSON.stringify(title)}`,
    });
    expect
      .soft(
        [title?.transition, title?.ready],
        `G17b ${at}: ${flagship}'s title press moves, unskipped`,
      )
      .toEqual([true, "resolved"]);
    expect
      .soft(
        plateGroup(title?.groups ?? []),
        `G17b ${at}: ${flagship}'s title press animates its plate`,
      )
      .toEqual([`::view-transition-group(${home.rows[flagship]})`]);
    await still(page);
    await page.goto("/");
    const shown = await page.evaluate(() =>
      [...document.querySelectorAll("main a[data-note]")]
        .filter((a) => a.getClientRects().length > 0)
        .map((a) => a.getAttribute("data-note") ?? ""),
    );
    expect
      .soft(shown.length, `G17b ${at}: the notes shown`)
      .toBe(STUDIES.length);
    for (const slug of shown) {
      const where = `${slug}'s note at ${at}`;
      const arrived = await pressNote(page, slug);
      expect
        .soft(arrived, `G17b ${where}: the press lands on /work/${slug}`)
        .toBe(true);
      const reveal = arrived ? await revealed(page) : null;
      testInfo.annotations.push({
        type: "G17b note",
        description: `${where} ${JSON.stringify(reveal)}`,
      });
      expect
        .soft(
          reveal?.transition ? plateGroup(reveal.groups) : [],
          `G17b ${where}: the plate groups its move animates`,
        )
        .toEqual([]);
      await still(page);
      await page.goto("/");
    }
    await context.close();
  }
});

test("G4, G6 and G7 around the plates: nothing above Case studies moves (G13: at 390 x 844 what follows the key plan moves down by one shared Δ), axe-clean in both schemes, parts and lines kept in forced colours, printed, still, LCP text outside the plate, no layout shift, and no script added to /work; G21: no inline script added to /, at most 600 B to a case study", async ({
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

  // G21: inline script, read against the 404's in the same build as G7 reads fetched script, less
  // the guard the 404 carries since fix round 2: that is main's baseline (243 B of Turbopack's
  // bootstrap on every page, so 0 B beyond it on / and on every case study). / adds none and
  // carries no guard; a case study adds at most CASE_INLINE_OVER_404, its guard included. B2.10
  // holds /'s fetched script, unedited.
  const bare404 = await inlineBytes(browser, "/work/no-such-study");
  expect.soft(bare404.status, "G21 the 404's status").toBe(404);
  const baseline = bare404.code - bare404.guard;
  for (const path of ["/", ...WORK]) {
    const read = await inlineBytes(browser, path);
    testInfo.annotations.push({
      type: "G21 inline script",
      description: `${path} ${read.code} B, its guard ${read.guard} B (flight data ${read.flight} B); the 404 ${bare404.code} B, its guard ${bare404.guard} B`,
    });
    expect.soft(read.status, `G21 ${path}'s status`).toBe(200);
    if (path === "/")
      expect
        .soft(read.guards, "G21 /'s script#transition-guard elements")
        .toBe(0);
    expect
      .soft(
        read.code - baseline,
        `G21 ${path}'s inline script beyond the 404's without its guard, in bytes`,
      )
      .toBeLessThanOrEqual(path === "/" ? 0 : CASE_INLINE_OVER_404);
  }
});
