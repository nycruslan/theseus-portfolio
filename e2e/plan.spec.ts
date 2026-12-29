import { existsSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import {
  type Browser,
  expect,
  type Page,
  type TestInfo,
  test,
} from "@playwright/test";
import { BUTTS } from "../lib/half-model";
import { awayFromSeams, LIGHT_WINDOWS } from "./card-light";
import {
  composite,
  contrast,
  horizontalOverflow,
  installRgba,
  measureLcp,
  type Rgb,
  SCHEMES,
  watchLayoutShift,
} from "./helpers";
import { FIRST, note, REST, restPlayed } from "./model";
import { playedThisVisit } from "./moment";
import { decodePng } from "./pixels";
import { ARRIVAL, beatsDone, PLAN, readPlan } from "./plan";
import { ORIGINAL, PLANK_IDS, REPLACED, SEATED } from "./retros";
import {
  KEEL_LETTERS,
  KEY_HEAD,
  letteringRead,
  RULE_ONE,
  shipKeyRead,
  shipOf,
} from "./ship";
import { bandForm } from "./title";
import {
  DARK,
  DARK_WASHES,
  gateOf,
  homeWashes,
  lightWashes,
  measurePlanks,
  near,
  oklabL,
  type PlankMap,
  plankMap,
  planksRead,
  swatchesRead,
  tokenColors,
  WASHES,
  type Wash,
  washTokens,
} from "./wash";
import { openModel, refuseWebGl } from "./webgl";

// Sprint 22, B1: the lines plan, the drawing at the top of the sheet (.crew/sprint/22/contract.md).
// Sprint 23 adds B2.5, the same drawing at the foot of /read (.crew/sprint/23/contract.md).
// B1.4, B1.8 and B1.9, one test per number, and hero.spec.ts's C6 and C9 rewritten onto the drawing
// as the contract's disposition table says (C4 is folded into B1.8 and C5 into B1.9, with their
// assertions). Hook: one `[data-plan]`, aria-hidden, holding inline SVG and the planks as
// `[data-plank="k.j"]`, a seated one with `data-sprint`. Its lettering may be SVG text or HTML over
// the SVG: the text rules hold for both.

const AXE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];
/**
 * Sprint 101 (Ea, .crew/sprint/100/first-contract.md, E4): the half-breadth plan and the "Profile"
 * and "Half-breadth plan" captions leave /, and the band is the profile alone at every width
 * (.crew/sprint/100/plan.md, "The band, at every width"), so the body plan and its caption leave
 * 768 to 1023 too (from 1024 they left in sprint 88, for the key plan): the sheet's drawing
 * captions no view. /read keeps its own drawing (B2.5) and its captions (READ_KEEPS).
 */
const GONE_FROM_HOME = ["Profile", "Half-breadth plan", "Body plan"];
const READ_KEEPS = ["Profile", "Half-breadth plan"];
/** /'s HTML on main's build (dd70259, the default server), raw bytes: E4 wanted 20,000 fewer. */
const MAIN_HOME_BYTES = 268_099;
/**
 * Sprint 133 (Vb, Atlas's decision 9) re-records E4's raw ceiling: the keel's timber and rule 1 in
 * three forms bring the default server's / to 249,925 B raw on dc615b3 (Forge's slimmed timber, two
 * `<use>` strokes under a mask; Probe's read, 29 Dec), over the old 248,099 (20,000 under main's
 * 268,099). E4 guarded sprint 100's wake removal, which its other clauses still pin (no data-wake,
 * no 19°28′, lib/wake.ts gone); E23's gzip holds the HTML's growth budget (+652 of Vb's +1,000). The
 * ceiling is Vb's measure and 256 B.
 */
const HOME_CEILING = 249_925 + 256;
/** E4's windows on /. */
const E4_WINDOWS = [
  [1440, 900],
  [1366, 625],
  [1024, 768],
  [768, 1024],
  [390, 664],
  [320, 568],
] as const;
/** The key plan stands in the drawing's band by design; its links aren't the drawing's (C9). */
const KEY_PLAN = "[data-key-plan]";
const SIZES = [
  [390, 844],
  [1024, 768],
  [1440, 900],
] as const;

type Rgba = number[] | null;

test.beforeEach(async ({ context }) => {
  await context.addInitScript(installRgba);
});

async function open(page: Page, width: number, height = 900, url = "/") {
  await page.setViewportSize({ width, height });
  const response = await page.goto(url);
  expect(response?.status(), `status of ${url}`).toBe(200);
  await page.evaluate(() => document.fonts.ready);
}

const wait = (page: Page, ms: number) =>
  page.evaluate((delay) => new Promise((done) => setTimeout(done, delay)), ms);

async function tokens(page: Page) {
  return page.evaluate(() => {
    const rgba = (
      window as Window & { __rgba?: (c: string) => number[] | null }
    ).__rgba;
    const probe = document.createElement("div");
    document.body.append(probe);
    const read = (name: string) => {
      probe.style.color = `var(${name})`;
      return rgba ? rgba(getComputedStyle(probe).color) : null;
    };
    const out = {
      foreground: read("--foreground"),
      muted: read("--muted"),
      background: read("--background"),
    };
    probe.remove();
    return out;
  });
}

const same = (a: Rgba, b: Rgba) =>
  Boolean(
    a &&
      b &&
      a.every((v, i) => Math.abs(v - (b[i] ?? -9)) <= (i < 3 ? 1 : 0.02)),
  );
const rgbOf = (c: Rgba): Rgb => [c?.[0] ?? 0, c?.[1] ?? 0, c?.[2] ?? 0];
const over = (c: Rgba, ground: Rgb): Rgb =>
  composite([c?.[0] ?? 0, c?.[1] ?? 0, c?.[2] ?? 0, c?.[3] ?? 1], ground);

/**
 * E4's reads of the shown drawing on /: [data-wake]s, "19°28′" in the text, the shown lettering
 * that isn't a plank number (captions and figures), and every shown path whose ink lies further
 * below the hull than its base line (10 of the hull's 118 units, and its stations' 4, so 20 units
 * allowed), in the svg's own units: the half-breadth plan lies far below.
 */
function simplified(page: Page) {
  return page.evaluate(() => {
    const shown = (el: Element) => el.getClientRects().length > 0;
    const view = [
      ...document.querySelectorAll("main > [data-plan] .plan-view"),
    ].find(shown);
    const svg = view?.querySelector(
      "svg:not(.plan-pen)",
    ) as SVGSVGElement | null;
    const clip = svg?.querySelector(
      "clipPath path",
    ) as SVGGeometryElement | null;
    const hull = clip?.getBBox();
    const ctm = svg?.getScreenCTM();
    const band = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    // The floor in screen px; only ink the band shows counts, and a vertical run (a station's line
    // or a leader) isn't the half-breadth plan, whose waterlines, deck and outline run along it. Nor
    // is the phone's inclined leader from a dot to its number under the figures (Iris's ruling,
    // .crew/sprint/101/decisions.md, 14): a leader whose seat has a circle.ln-dot.
    const dotted = new Set(
      [...(svg?.querySelectorAll("circle.ln-dot[data-dot]") ?? [])].map(
        (c) => c.getAttribute("data-dot") ?? "",
      ),
    );
    const floor =
      hull && ctm
        ? new DOMPoint(
            0,
            hull.y + hull.height * (1 + 20 / 118),
          ).matrixTransform(ctm).y
        : Number.NaN;
    const below: string[] = [];
    if (hull && ctm && band && svg)
      for (const p of svg.querySelectorAll("path")) {
        if (p.closest("clipPath, pattern, defs") || !shown(p)) continue;
        if (
          p.matches("path.ln-leader[data-lead]") &&
          dotted.has(p.getAttribute("data-lead") ?? "")
        )
          continue;
        for (const part of (p.getAttribute("d") ?? "")
          .split(/(?=M)/)
          .filter((d) => d.trim() !== "")) {
          const tmp = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "path",
          );
          tmp.setAttribute("d", part);
          svg.append(tmp);
          const length = tmp.getTotalLength();
          const pts: { x: number; y: number }[] = [];
          for (let t = 0; t <= length; t += Math.max(length / 200, 0.5)) {
            const q = tmp.getPointAtLength(t).matrixTransform(ctm);
            pts.push({ x: q.x, y: q.y });
          }
          tmp.remove();
          const xs = pts.map((q) => q.x);
          const vertical = Math.max(...xs) - Math.min(...xs) <= 1;
          const low = pts.filter(
            (q) =>
              q.y > floor + 0.5 &&
              q.y <= band.bottom &&
              q.x >= band.left &&
              q.x <= band.right,
          );
          if (!vertical && low.length > 0)
            below.push(
              `${p.getAttribute("class") ?? "path"} at (${low[0]?.x.toFixed(1)}, ${low[0]?.y.toFixed(1)}), floor ${floor.toFixed(1)}`,
            );
        }
      }
    const spans = [...(view?.querySelectorAll(":scope > span") ?? [])]
      .filter(shown)
      .map((s) => (s.textContent ?? "").trim());
    return {
      wake: document.querySelectorAll("[data-wake]").length,
      arm: (document.body.textContent ?? "").includes("19°28′"),
      hull: Boolean(hull),
      below,
      words: spans.filter((t) => !/^\d+$/.test(t) && t !== "DWL"),
      figures: spans.filter((t) => /^(\d|10|DWL)$/.test(t)),
    };
  });
}

/** E8's checks, each on a fresh context. */
async function readers(browser: Browser) {
  const ship = shipOf();
  const seats = Object.fromEntries(ship.lettered) as Record<string, number>;
  // Sprint 132 (Va): the caption's words by the band's form, as the page shows it (VA8).
  const words = async (page: Page) => {
    const [title, body] = ship.captionAt(await bandForm(page));
    return { title, body, head: KEY_HEAD, keel: RULE_ONE };
  };
  // axe, strict, light and dark.
  for (const scheme of SCHEMES)
    for (const [width, height] of [
      [1440, 900],
      [1366, 625],
      [390, 664],
      [320, 568],
    ] as const) {
      const context = await browser.newContext({
        viewport: { width, height },
        colorScheme: scheme,
      });
      try {
        const page = await context.newPage();
        await page.goto("/");
        await page.evaluate(() => document.fonts.ready);
        const { violations } = await new AxeBuilder({ page })
          .withTags(AXE_TAGS)
          .analyze();
        expect
          .soft(
            violations.map((v) => `${v.id}: ${v.nodes.length}`),
            `axe on / at ${width} x ${height}, ${scheme}`,
          )
          .toEqual([]);
        if (width === 320)
          expect
            .soft(
              await horizontalOverflow(page),
              `sideways scroll at 320 x 568, ${scheme}`,
            )
            .toBe(0);
      } finally {
        await context.close();
      }
    }

  // Eb's plank maps (E11), one per window: the geometry is the same in both schemes.
  const maps = new Map<string, PlankMap | null>();
  for (const [width, height] of WASH_WINDOWS)
    maps.set(`${width} x ${height}`, await plankMap(browser, width, height));

  // The numbers, and the keel's words (Atlas's decision 6: 3.02 at 1024 under the canvas's
  // shadow), over the canvas in Full, from pixels. Eb (E13's Full half): the numbers stand on
  // every wash the hull holds; at 1440 x 900 E11's gate, E14's face in dark and E12's swatches in
  // Full read on the same view.
  for (const scheme of SCHEMES)
    for (const [width, height] of [
      [1440, 900],
      [1024, 768],
    ] as const) {
      const run = await openModel(browser, { width, height, scheme });
      try {
        // The settled hull after a played replay, as at the phone below (Atlas's call): these are
        // claims about colours, which the marked still's rim doesn't change.
        await run.context.addInitScript(playedThisVisit);
        await run.context.addInitScript(installRgba);
        await run.goto();
        await restPlayed(run, REST, FIRST);
        const numbers = await letteringRead(run.page, seats);
        const inks = await run.page.evaluate(() => {
          const rgba = (
            window as Window & { __rgba?: (c: string) => number[] | null }
          ).__rgba;
          return [
            ...document.querySelectorAll(
              "main > [data-plan] .plan-view > span",
            ),
          ]
            .filter((s) => s.getClientRects().length > 0)
            .map((s) => {
              const cs = getComputedStyle(s);
              return {
                text: (s.textContent ?? "").trim(),
                color: rgba?.(cs.color) ?? null,
                chip: rgba?.(cs.backgroundColor) ?? null,
              };
            });
        });
        // Sprint 133 (Vb): "Keel: his rules" left /; rule 1's words, the shown [data-keel-words]
        // (.crew/sprint/133/contract.md, VB4), are read in its place, on the same pixels.
        const { keel, keelInk } = await run.page.evaluate((letters) => {
          const rgba = (
            window as Window & { __rgba?: (c: string) => number[] | null }
          ).__rgba;
          const el = [...document.querySelectorAll(letters)].find(
            (e) => e.getClientRects().length > 0,
          );
          const r = el?.getBoundingClientRect();
          return {
            keel: r
              ? {
                  box: {
                    left: r.left,
                    top: r.top,
                    right: r.right,
                    bottom: r.bottom,
                  },
                }
              : null,
            keelInk: el ? (rgba?.(getComputedStyle(el).color) ?? null) : null,
          };
        }, KEEL_LETTERS);
        const swatches = await swatchesRead(run.page);
        const hooks = new Map(
          (await planksRead(run.page))
            .filter((p) => p.shown)
            .map((p) => [p.seat, p.wash]),
        );
        const hide = await run.page.addStyleTag({
          content:
            "main > [data-plan] .plan-view > span, [data-ship-key], [data-keel-words] { visibility: hidden !important; }",
        });
        const shot = decodePng(await run.page.screenshot());
        await hide.evaluate((el) => (el as Element).remove());
        const where = `in Full at rest at ${width} x ${height}, ${scheme}`;
        expect
          .soft(
            [
              ...new Set(
                numbers.numbers.map((n) => hooks.get(n.seat ?? "") ?? "none"),
              ),
            ].sort(),
            `E13: the washes (data-wash) of the planks the numbers stand on ${where}, against the hull's by the merge records`,
          )
          .toEqual(
            [
              ...new Set(
                Object.values(homeWashes()).flatMap((w) =>
                  w === null ? [] : [String(w)],
                ),
              ),
            ].sort(),
          );
        const map = maps.get(`${width} x ${height}`);
        if (map !== undefined) {
          const gate = washGate(shot, map, scheme, where);
          // E12 in Full: each swatch the planks' rendered colour at rest, within 0.03 in L of its
          // wash's measured swatch.
          const off = swatches.rows.flat().flatMap((s) => {
            if (s.none) return [];
            const measured = gate?.washes.find(
              (w) => String(w.wash) === s.wash,
            );
            const L = s.background ? oklabL(s.background) : Number.NaN;
            return measured && Math.abs(L - measured.swatch) <= 0.03
              ? []
              : [
                  `wash ${s.wash}: ${s.backgroundRaw} (L ${L.toFixed(3)}) against ${measured ? measured.swatch.toFixed(3) : "no measured swatch"}`,
                ];
          });
          expect
            .soft(
              swatches.rows.flat().filter((s) => !s.none).length,
              `E12: the key's wash swatches ${where}`,
            )
            .toBeGreaterThan(0);
          expect
            .soft(
              off,
              `E12: key swatches more than 0.03 in L off their wash's measured swatch ${where}`,
            )
            .toEqual([]);
        }
        const low: string[] = [];
        for (const n of numbers.numbers) {
          const ink = inks.find((i) => i.text === n.text);
          const ground: Rgb =
            ink?.chip && (ink.chip[3] ?? 0) > 0.99
              ? rgbOf(ink.chip)
              : medianRgb(shot, n.box);
          const ratio = contrast(over(ink?.color ?? null, ground), ground);
          if (!(ratio >= 4.5))
            low.push(
              `${n.text}: ${ratio.toFixed(2)} on ${ground.map(Math.round).join(",")}`,
            );
        }
        if (keel && keelInk) {
          const ground = medianRgb(shot, keel.box);
          const ratio = contrast(over(keelInk, ground), ground);
          if (!(ratio >= 4.5))
            low.push(
              `rule 1's words: ${ratio.toFixed(2)} on ${ground.map(Math.round).join(",")}`,
            );
        } else low.push("rule 1's words ([data-keel-words]) not found");
        expect
          .soft(numbers.numbers.length, `numbers shown in Full, ${scheme}`)
          .toBeGreaterThan(0);
        expect
          .soft(
            low,
            `numbers and the keel under 4.5:1 in Full at ${width} x ${height}, ${scheme}`,
          )
          .toEqual([]);
      } finally {
        await run.close();
      }
    }

  // E11 and E14 at the phone's window, where the key isn't shown.
  for (const [width, height] of WASH_WINDOWS.filter(([w]) => w < 1024))
    for (const scheme of SCHEMES) {
      const run = await openModel(browser, { width, height, scheme });
      try {
        // The gate is a claim about the washes' colours, which the marked still's rim doesn't
        // change, so it reads the settled hull after a played replay (Atlas's call, sprint 107):
        // in real time on SwiftShader the replay gives up and marks, and at 390 the rim takes the
        // thin planks' inset. The marked still's legibility is G6's and Iris's read.
        await run.context.addInitScript(playedThisVisit);
        await run.goto();
        await restPlayed(run, REST, FIRST);
        washGate(
          await bareShot(run.page),
          maps.get(`${width} x ${height}`) ?? null,
          scheme,
          `in Full at rest at ${width} x ${height}, ${scheme}`,
        );
      } finally {
        await run.close();
      }
    }

  // Forced colours: the numbers and the key draw as CanvasText.
  {
    const run = await openModel(browser, {
      width: 1440,
      height: 900,
      refuse: true,
      forcedColors: "active",
    });
    try {
      await run.goto();
      const read = await run.page.evaluate(
        (sprints) => {
          const probe = document.createElement("span");
          probe.style.color = "CanvasText";
          document.body.append(probe);
          const canvasText = getComputedStyle(probe).color;
          probe.remove();
          const shown = (el: Element) => el.getClientRects().length > 0;
          const texts = (root: Element | null) =>
            root
              ? [root, ...root.querySelectorAll("*")]
                  .filter((el) =>
                    [...el.childNodes].some(
                      (c) =>
                        c.nodeType === Node.TEXT_NODE &&
                        (c.textContent ?? "").trim() !== "",
                    ),
                  )
                  .filter(shown)
              : [];
          const key = document.querySelector("[data-ship-key]");
          const numbers = [
            ...document.querySelectorAll(
              "main > [data-plan] .plan-view > span",
            ),
          ]
            .filter(shown)
            .filter((s) => sprints.includes((s.textContent ?? "").trim()));
          const off = [...texts(key), ...numbers]
            .filter((el) => getComputedStyle(el).color !== canvasText)
            .map(
              (el) =>
                `"${(el.textContent ?? "").trim().slice(0, 30)}": ${getComputedStyle(el).color}`,
            );
          return {
            canvasText,
            key: texts(key).length,
            numbers: numbers.length,
            off,
          };
        },
        [...ship.lettered.values()].map(String),
      );
      expect
        .soft(read.key, "[data-ship-key]'s shown text in forced colours")
        .toBeGreaterThan(0);
      expect
        .soft(read.numbers, "plank numbers shown in forced colours")
        .toBe(22);
      expect
        .soft(read.off, `numbers and key not CanvasText (${read.canvasText})`)
        .toEqual([]);
    } finally {
      await run.close();
    }
  }

  // Off, no WebGL, scripts off, print and reduced motion: the lettered 2D, the caption and the key.
  for (const [how, options, print] of [
    ["Off stored", { stored: "off" }, false],
    ["WebGL refused", { refuse: true }, false],
    ["scripts off", { noScript: true }, false],
    ["print", { refuse: true }, true],
    ["reduced motion", { reducedMotion: "reduce" }, false],
  ] as const) {
    const run = await openModel(browser, {
      width: 1440,
      height: 900,
      ...options,
    });
    try {
      await run.goto();
      if (print) await run.page.emulateMedia({ media: "print" });
      // Since Fc (sprint 108) WebGL refused and scripts off play the week's replay in CSS, each laid
      // seat's number hidden until its plank inks: the lettering read is the settled one after it.
      if (how === "WebGL refused" || how === "scripts off")
        await beatsDone(run.page);
      if (how === "reduced motion")
        await run.waitFor(REST, FIRST).catch(() => undefined);
      const where = `at 1440 x 900, ${how}`;
      const numbers = await letteringRead(run.page, seats);
      const key = await shipKeyRead(run.page, await words(run.page));
      expect
        .soft(numbers.numbers.length, `plank numbers shown ${where}`)
        .toBe(22);
      expect.soft(key.title?.shown, `the caption shown ${where}`).toBe(true);
      expect
        .soft(
          key.rows.filter((r) => r.shown).length,
          `the key's rows shown ${where}`,
        )
        .toBe(ship.rows.length);
    } finally {
      await run.close();
    }
  }
}

/** The median colour of an image's pixels in a box (CSS px at DPR 1). */
function medianRgb(
  image: { width: number; height: number; data: Uint8Array },
  b: { left: number; top: number; right: number; bottom: number },
): Rgb {
  const channels: number[][] = [[], [], []];
  for (
    let y = Math.max(0, Math.floor(b.top));
    y < Math.min(image.height, Math.ceil(b.bottom));
    y++
  )
    for (
      let x = Math.max(0, Math.floor(b.left));
      x < Math.min(image.width, Math.ceil(b.right));
      x++
    ) {
      const k = (y * image.width + x) * 4;
      for (let c = 0; c < 3; c++) channels[c]?.push(image.data[k + c] ?? 0);
    }
  return channels.map((list) => {
    const sorted = [...list].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)] ?? 0;
  }) as Rgb;
}

// ---------------------------------------------------------------------------------------------

test("B1.4 the lines plan: one inert drawing in the HTML (but for Ec's press links, tabindex -1, which a plank's centre may hit and no count of focusables takes, sprint 103), 22 planks seated by the retros, uncropped (from 768 since sprint 126, Lb2, where the phone's band crops by design), legible lettering and an HTML legend keying Seated by a sprint, and Original only while an original plank is drawn. E4, the wake leaves and the drawing simplifies (Ea, .crew/sprint/100/first-contract.md): on / at 1440 x 900, 1366 x 625, 1024 x 768, 768 x 1024, 390 x 664 and 320 x 568, WebGL refused, no [data-wake] and 19°28′ in no text; the shown drawing draws nothing of the half-breadth plan (no ink further below the hull than its base line), no Profile or Half-breadth plan caption and no minor station figure, and letters no station figure below 768 (since sprint 126, Lb2: from Fa, sprint 106, it lettered 0, 5 and 10 there; from 768 DWL and the stations' figures left the band in sprint 124, La, FS4's); /'s HTML has no data-wake and is at most Vb's raw size and 256 B on the default server (since sprint 133, decision 9: until then at least 20,000 B smaller raw than main's); /read's drawing keeps its Profile and Half-breadth plan; lib/wake.ts and components/wake.tsx are gone. E10, every plank carries its week (Eb, .crew/sprint/102/contract.md): at 1440 x 900 in Off, with WebGL refused and in print (E15's print half), light and dark, every seated plank carries its wash and its computed fill is its wash's colour by the merge records (light and print: --card, --card-old, then --card-old with 18 % and 36 % --foreground mixed in linear light; dark: the gate's four values, decision 4, each older darker, or the dark --card alone had the gate ruled dark out); E13's Off half: the numbers read on their planks' fills above stand on planks of every wash the hull holds", async ({
  browser,
  request,
}) => {
  test.setTimeout(180_000);
  // Sprint 25: the drawing is read on the Off path, with WebGL refused. From the model's first
  // lofting frame the drawing goes hollow (notes-iris.md call 5: no fills, numbers or leaders), so
  // with the model loading these reads race its idle import at 1024 px and up. Below 1024 the model
  // never mounts, so the two paths are one page there. The model's own lettering rule is B3's.
  const context = await browser.newContext();
  await context.addInitScript(installRgba);
  await context.addInitScript(refuseWebGl);
  const page = await context.newPage();
  const html = await (await request.get("/")).text();
  const at = html.search(/data-plan(?:=|[\s>])/);
  expect(at, "[data-plan] is in the HTML response of /").toBeGreaterThan(-1);
  expect
    .soft(html.slice(at), "inline SVG after [data-plan] in the HTML")
    .toMatch(/<svg[\s>]/);
  expect.soft(html.slice(at), "planks in the HTML").toContain('data-plank="');

  const expectedIds = [...PLANK_IDS].sort();
  for (const width of [320, 390, 768, 1024, 1440]) {
    await open(page, width);
    // Since Fc (sprint 108) the refused page plays the week's replay in CSS, hiding each laid
    // seat's number until its plank inks: the drawing read here is the one after it (beatsDone).
    await beatsDone(page);
    const where = `${width} px`;
    const plan = await readPlan(page);
    expect(plan, `${PLAN} at ${where}`).not.toBeNull();
    if (!plan) continue;
    expect.soft(plan.count, `${PLAN} elements at ${where}`).toBe(1);
    expect.soft(plan.ariaHidden, `aria-hidden at ${where}`).toBe("true");
    expect
      .soft(plan.svgs, `rendered svg in the drawing at ${where}`)
      .toBeGreaterThan(0);
    expect
      .soft(plan.focusable, `focusable elements in the drawing at ${where}`)
      .toBe(0);
    expect
      .soft(plan.planks.map((p) => p.id).sort(), `rendered planks at ${where}`)
      .toEqual(expectedIds);
    for (const [k, butts] of BUTTS.entries()) {
      expect
        .soft(
          plan.planks.filter((p) => p.id.startsWith(`${k}.`)).length,
          `planks on lift ${k} at ${where}`,
        )
        .toBe(butts.length + 1);
    }
    expect
      .soft(
        Object.fromEntries(
          plan.planks.map((p) => [
            p.id,
            p.sprint === null ? undefined : Number(p.sprint),
          ]),
        ),
        `each plank's data-sprint at ${where}`,
      )
      .toEqual(SEATED);

    // Sprint 126 (Lb2, .crew/sprint/126/contract.md, "Kept checks this moves"): below 768 the band
    // crops the 1.5x hull by design, the end kept by the record, so "uncropped" retires at 320 and
    // 390; W9 holds every plank wholly inside at one of the band's two ends, and the frame's seat
    // and the lettering whole. At 1440 it holds as written.
    if ([1440].includes(width)) {
      const cropped = plan.planks.filter(
        (p) =>
          p.box.left < -0.5 ||
          p.box.right > plan.cw + 0.5 ||
          !p.svg ||
          p.box.left < p.svg.left - 0.5 ||
          p.box.right > p.svg.right + 0.5 ||
          p.box.top < p.svg.top - 0.5 ||
          p.box.bottom > p.svg.bottom + 0.5,
      );
      expect
        .soft(
          cropped.map((p) => p.id),
          `planks cropped at ${where}`,
        )
        .toEqual([]);
    }

    // Nothing in the drawing is hit at any plank's centre, but Ec's press (sprint 103): a merged
    // plank inside its link to /log/<its number>, tabindex -1, in the aria-hidden drawing.
    const hit = await page.evaluate((selector) => {
      const plan = document.querySelector(selector);
      const press = (el: Element) => {
        const a = el.closest("a");
        const n = a?.getAttribute("href")?.match(/^(?:#|\/log\/)(\d+)$/)?.[1];
        return Boolean(
          a &&
            n &&
            a.matches('a[tabindex="-1"]') &&
            a.closest('[aria-hidden="true"]') &&
            (el === a || el.parentElement === a) &&
            a.querySelector(`path[data-plank][data-sprint="${n}"]`),
        );
      };
      return [...(plan?.querySelectorAll("[data-plank]") ?? [])]
        .filter((p) => p.getClientRects().length > 0)
        .flatMap((p) => {
          p.scrollIntoView({ block: "center" });
          const r = p.getBoundingClientRect();
          const el = document.elementFromPoint(
            r.left + r.width / 2,
            r.top + r.height / 2,
          );
          return el && plan?.contains(el) && !press(el)
            ? [p.getAttribute("data-plank")]
            : [];
        });
    }, PLAN);
    expect.soft(hit, `planks hit by elementFromPoint at ${where}`).toEqual([]);

    // Lettering: ink or graphite, at least 11 px as rendered.
    const ink = await tokens(page);
    expect
      .soft(
        plan.texts
          .filter(
            (t) => !same(t.color, ink.foreground) && !same(t.color, ink.muted),
          )
          .map((t) => `"${t.text}": ${JSON.stringify(t.color)}`),
        `lettering not in --foreground or --muted at ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        plan.texts
          .filter((t) => t.size < 11 - 0.01)
          .map((t) => `"${t.text}": ${t.size.toFixed(2)} px`),
        `lettering under 11 px at ${where}`,
      )
      .toEqual([]);

    if (width >= 768) {
      const words = plan.texts.map((t) => t.text);
      expect
        .soft(
          words.filter((w) => GONE_FROM_HOME.includes(w)),
          `the views' captions shown at ${where} (none on / since sprint 101)`,
        )
        .toEqual([]);
      const unnumbered = plan.planks
        .filter((p) => p.sprint !== null)
        .filter(
          (p) =>
            !plan.texts.some(
              (t) =>
                t.text === p.sprint && (t.on === p.id || t.led.includes(p.id)),
            ),
        )
        .map((p) => `${p.id} (sprint ${p.sprint})`);
      expect
        .soft(
          unnumbered,
          `seated planks without their number on them, or led to them, at ${where}`,
        )
        .toEqual([]);
    }
  }

  // A plank's number against its plank's fill, in both schemes.
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, 1440);
    await beatsDone(page);
    const plan = await readPlan(page);
    const ink = await tokens(page);
    const ground = rgbOf(ink.background);
    const numbers = (plan?.texts ?? []).filter(
      (t) => t.on !== null && /^\d+$/.test(t.text),
    );
    expect(numbers.length, `plank numbers at 1440 (${scheme})`).toBeGreaterThan(
      0,
    );
    // E13's Off half: the numbers read here stand on every wash the hull holds (the planks'
    // data-wash), so the floor below is read on each wash.
    {
      const hooks = new Map(
        (await planksRead(page))
          .filter((p) => p.shown)
          .map((p) => [p.seat, p.wash]),
      );
      const want = homeWashes();
      expect
        .soft(
          [
            ...new Set(numbers.map((n) => hooks.get(n.on ?? "") ?? "none")),
          ].sort(),
          `E13: the washes (data-wash) of the planks the numbers stand on at 1440 (${scheme}), against the hull's by the merge records`,
        )
        .toEqual(
          [
            ...new Set(
              Object.values(want).flatMap((w) =>
                w === null ? [] : [String(w)],
              ),
            ),
          ].sort(),
        );
    }
    for (const number of numbers) {
      const plank = plan?.planks.find((p) => p.id === number.on);
      const fill = plank?.fill ?? null;
      expect
        .soft(
          fill,
          `plank ${number.on}'s fill resolves (${plank?.fillValue}, ${scheme})`,
        )
        .not.toBeNull();
      if (!fill) continue;
      // A number on a chip of its own (Ha's boxed number, sprint 118) is read on its chip.
      const under = number.chip
        ? over(number.chip, over(fill, ground))
        : over(fill, ground);
      const text = number.color
        ? [
            number.color[0] ?? 0,
            number.color[1] ?? 0,
            number.color[2] ?? 0,
            (number.color[3] ?? 1) * number.opacity,
          ]
        : null;
      expect
        .soft(
          text ? contrast(over(text, under), under) : 0,
          `number ${number.text} on plank ${number.on} (${scheme})`,
        )
        .toBeGreaterThanOrEqual(4.5);
    }
  }
  await page.emulateMedia({ colorScheme: "light" });

  // The legend and the count line are HTML text.
  await open(page, 1440);
  const words = await page.evaluate((line) => {
    const squashed = (el: Element | null) =>
      (el?.textContent ?? "").replace(/\s+/g, " ").trim();
    const outside = [...document.querySelectorAll("body *")].filter(
      (el) =>
        !el.closest("svg") &&
        !["MAIN", "BODY"].includes(el.tagName) &&
        el.getClientRects().length > 0,
    );
    // Sprint 60 (H11): the legend by intent, the list whose item reads "Seated by a sprint";
    // "Original" is keyed only while an original plank is drawn, so it no longer finds it.
    const legend = outside.find(
      (el) =>
        el.tagName === "UL" &&
        [...el.querySelectorAll(":scope > li")].some(
          (li) => squashed(li) === "Seated by a sprint",
        ),
    );
    const count = outside.filter((el) => squashed(el).includes(line)).at(-1);
    return {
      legend: legend ? squashed(legend) : null,
      items: [...(legend?.querySelectorAll(":scope > li") ?? [])].map((li) =>
        squashed(li),
      ),
      count: count !== undefined,
    };
  }, `${PLANK_IDS.length} planks: ${REPLACED} replaced, ${ORIGINAL} original`);
  expect(
    words.legend,
    "an HTML legend keying Seated by a sprint",
  ).not.toBeNull();
  expect
    .soft(
      words.items,
      `the legend's items, Original only while the count line reads more than 0 original (${ORIGINAL})`,
    )
    .toEqual(
      ORIGINAL > 0
        ? ["Seated by a sprint", "Original"]
        : ["Seated by a sprint"],
    );
  expect
    .soft(words.legend ?? "", "the legend names no state B1 doesn't have")
    .not.toMatch(/pencil|copper|live|drawing now|in progress|running/i);
  expect
    .soft(
      words.count,
      `the HTML line "${PLANK_IDS.length} planks: ${REPLACED} replaced, ${ORIGINAL} original"`,
    )
    .toBe(true);
  await context.close();
  // E10 (and E15's print half): each seated plank's fill is its wash's colour.
  await washFills(browser);
  // E4: the wake leaves /, and the drawing simplifies.
  {
    const context = await browser.newContext();
    try {
      await context.addInitScript(refuseWebGl);
      const page = await context.newPage();
      for (const [width, height] of E4_WINDOWS) {
        const where = `on / at ${width} x ${height}, WebGL refused`;
        await open(page, width, height);
        await beatsDone(page);
        const read = await simplified(page);
        note(test.info(), "E4", `${where}: ${JSON.stringify(read)}`);
        expect.soft(read.wake, `[data-wake] elements ${where}`).toBe(0);
        expect
          .soft(read.arm, `"19°28′" in the page's text ${where}`)
          .toBe(false);
        expect.soft(read.hull, `the shown drawing's hull ${where}`).toBe(true);
        expect
          .soft(
            read.below,
            `ink further below the hull than its base line ${where}`,
          )
          .toEqual([]);
        expect
          .soft(
            read.words.filter((w) => GONE_FROM_HOME.includes(w)),
            `the captions that left / ${where}`,
          )
          .toEqual([]);
        expect
          .soft(
            read.figures.filter((f) => !["0", "5", "10", "DWL"].includes(f)),
            `figures other than DWL and stations 0, 5 and 10 ${where}`,
          )
          .toEqual([]);
        // Sprint 106 (Fa): below 768 the strip's DWL label is hidden, so the band's full-bleed hull
        // keeps station 10 at the width less 28 (.crew/sprint/106/contract.md, "The geometry").
        // Sprint 124 (La, .crew/sprint/124/contract.md, check 4 and "Retired with a reason"): from 768
        // the station figures and the DWL label leave the band for the hull's room, as every frame of
        // the canvas shows, so the clause lettering them there retires; FS4 holds that none shows.
        // Sprint 126 (Lb2, the contract's "Kept checks this moves"; Iris's direction.md 3): below 768
        // the stations' figures leave the band too, the 1.5x hull's height paid for by their row, so
        // the clause lettering 0, 5 and 10 there retires, and none shows.
        if (width < 768)
          expect
            .soft(
              [...new Set(read.figures)].sort(),
              `station figures below 768 (none since sprint 126) ${where}`,
            )
            .toEqual([]);
      }
    } finally {
      await context.close();
    }
    const home = await request.get("/");
    const html = await home.text();
    note(
      test.info(),
      "E4 bytes",
      `/ ${html.length} B raw, main's ${MAIN_HOME_BYTES}`,
    );
    expect
      .soft(html.includes("data-wake"), "data-wake in /'s HTML")
      .toBe(false);
    expect
      .soft(
        Buffer.byteLength(html),
        `/'s HTML in raw bytes, at most ${HOME_CEILING} (Vb's 249,925 and 256; 20,000 under main's ${MAIN_HOME_BYTES} until sprint 133)`,
      )
      .toBeLessThanOrEqual(HOME_CEILING);
    const read = await (await request.get("/read")).text();
    const drawing = read.slice(read.indexOf("data-plan"));
    for (const caption of READ_KEEPS)
      expect
        .soft(
          drawing.includes(`>${caption}</span>`),
          `/read's drawing keeps "${caption}"`,
        )
        .toBe(true);
    for (const file of ["lib/wake.ts", "components/wake.tsx"])
      expect
        .soft(existsSync(join(process.cwd(), file)), `${file} exists`)
        .toBe(false);
  }
});

/**
 * E10's fills (Eb, .crew/sprint/102/contract.md): at 1440 x 900 in Off (stored), with WebGL refused
 * and in print, light and dark, every shown seated plank carries the oracle's data-wash and fills
 * with its wash's colour: in light and in print (paper takes the light tokens) Iris's call 4 from
 * the page's own --card, --card-old and --foreground; in dark the --wash-n tokens, each older wash
 * darker than the one before (or the dark --card alone if the gate ruled dark out: e2e/wash.ts's
 * DARK).
 */
async function washFills(browser: Browser) {
  const want = homeWashes();
  for (const scheme of SCHEMES)
    for (const how of ["Off stored", "WebGL refused", "print"] as const) {
      const run = await openModel(browser, {
        width: 1440,
        height: 900,
        scheme,
        ...(how === "Off stored" ? { stored: "off" } : { refuse: true }),
      });
      try {
        if (how === "print") await run.page.emulateMedia({ media: "print" });
        await run.goto();
        // Since Fc (sprint 108) the refused page's beats set each laid plank's fill as they play:
        // the fill read is the settled one after them (beatsDone).
        if (how === "WebGL refused") await beatsDone(run.page);
        const where = `at 1440 x 900, ${how}, ${scheme}`;
        const tokens = await tokenColors(run.page, [
          "--card",
          "--card-old",
          "--foreground",
        ]);
        const washes = await washTokens(run.page);
        const [card, cardOld, ink] = [
          tokens["--card"] ?? null,
          tokens["--card-old"] ?? null,
          tokens["--foreground"] ?? null,
        ];
        const light =
          card && cardOld && ink ? lightWashes(card, cardOld, ink) : null;
        const paper = scheme === "light" || how === "print";
        const colour = (wash: Wash) =>
          paper
            ? (light?.[wash] ?? null)
            : DARK === "one fill"
              ? card
              : DARK_WASHES[wash];
        const planks = (await planksRead(run.page)).filter(
          (p) => p.shown && want[p.seat] !== undefined,
        );
        expect
          .soft(
            planks.filter((p) => want[p.seat] !== null).length,
            `shown seated planks ${where}`,
          )
          .toBe(Object.values(want).filter((w) => w !== null).length);
        const wrong = planks.flatMap((p) => {
          const wash = want[p.seat] ?? null;
          if (wash === null) return [];
          const fill = colour(wash);
          return p.wash === String(wash) && near(p.fill, fill)
            ? []
            : [
                `${p.seat}: data-wash ${p.wash}, fill ${p.fillRaw}; wants ${wash}, ${fill ? `rgb(${fill.join(", ")})` : "unresolved"}`,
              ];
        });
        expect
          .soft(wrong, `E10: planks off their wash's hook or colour ${where}`)
          .toEqual([]);
        if (!paper && DARK === "washed") {
          const Ls = WASHES.map((w) => {
            const c = washes[w];
            return c ? oklabL(c) : Number.NaN;
          });
          expect
            .soft(
              Ls.every((L, i) => i === 0 || L < (Ls[i - 1] ?? Number.NaN)),
              `E10: the dark washes 0 to 3 each darker than the one before (OKLab L ${Ls.map((L) => L.toFixed(3)).join(", ")}) ${where}`,
            )
            .toBe(true);
        }
      } finally {
        await run.close();
      }
    }
}

/** E11's windows: Iris's two, where the gate is measured. */
const WASH_WINDOWS = [
  [1440, 900],
  [390, 664],
] as const;

/**
 * E11 and E14 on one view at rest (a viewport shot with the lettering and the key hidden): the
 * gate's three over the shown planks the map finds (light, and dark unless the gate ruled it out),
 * and in dark the newest week's planks' median relative luminance at least 0.15. Returns the gate,
 * for E12's swatches.
 */
function washGate(
  shot: { width: number; height: number; data: Uint8Array },
  map: PlankMap | null,
  scheme: "light" | "dark",
  where: string,
) {
  const want = homeWashes();
  const washed = Object.values(want).filter((w) => w !== null).length;
  expect
    .soft(
      map,
      `the plank map ${where} (each seated plank's data-wash read as its albedo)`,
    )
    .not.toBeNull();
  if (!map) return null;
  // Since Lc (sprint 128, .crew/sprint/128/direction.md read 7): the top seams of lifts 1 to 6 are
  // lit and shaded, so the medians come from pixels deeper than lap + shade + 1 px under a plank's
  // top seam and 2 px from its other edges, the window's widths (the larger lap of the two
  // schemes); the gate's thresholds are unchanged.
  const light = LIGHT_WINDOWS.find((w) => w.width === shot.width);
  const keep = light
    ? awayFromSeams(
        map,
        PLANK_IDS,
        Math.max(light.lap.light, light.lap.dark),
        light.shade,
      )
    : undefined;
  expect
    .soft(light, `E11: the seam light's widths at ${shot.width} px`)
    .toBeDefined();
  const measured = measurePlanks(map, shot, keep);
  const gate = gateOf(measured, want);
  note(
    test.info(),
    "E11 gate",
    `${where}: ${gate.washes.map((w) => `wash ${w.wash}: ${w.planks} planks, swatch L ${w.swatch.toFixed(3)}, spread ${w.spread.toFixed(3)}, gap ${w.gap.toFixed(3)}, luminance ${w.Y.toFixed(3)}`).join("; ")}; skipped ${gate.skipped.join(", ") || "none"}; the map's rest ${map.states.join(", ")}`,
  );
  expect
    .soft(
      measured.length,
      `E11: planks the 1 px inset map measures ${where}, of ${washed} (skipped: ${gate.skipped.join(", ")})`,
    )
    .toBeGreaterThanOrEqual(Math.ceil((washed * 2) / 3));
  if (scheme === "light" || DARK === "washed") {
    expect
      .soft(
        gate.washes
          .filter((w) => !(w.spread < w.gap))
          .map(
            (w) =>
              `wash ${w.wash}: spread ${w.spread.toFixed(3)}, gap ${w.gap.toFixed(3)}`,
          ),
        `E11: washes whose spread isn't under the gap to the next wash's swatch ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        gate.off,
        `E11: planks more than 0.03 in L off their wash's swatch ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        gate.newestLightest,
        `E11: the newest wash's swatch the lightest ${where}`,
      )
      .toBe(true);
  }
  if (scheme === "dark") {
    const newest = gate.washes.find((w) => w.wash === 0);
    expect
      .soft(
        newest?.Y ?? 0,
        `E14: the newest week's planks' median relative luminance ${where}`,
      )
      .toBeGreaterThanOrEqual(0.15);
  }
  return gate;
}

/** A view shot at rest with the drawing's lettering and the key hidden: the planks' own pixels. */
async function bareShot(page: Page) {
  const hide = await page.addStyleTag({
    content:
      "main > [data-plan] .plan-view > span, [data-ship-key] { visibility: hidden !important; }",
  });
  const shot = decodePng(await page.screenshot());
  await hide.evaluate((el) => (el as Element).remove());
  return shot;
}

/** What the page shows, read in one go (it works with scripts off: page.evaluate only). */
function sheet(page: Page) {
  return page.evaluate((selector) => {
    const squashed = (el: Element | null) =>
      (el?.textContent ?? "").replace(/\s+/g, " ").trim();
    const plan = document.querySelector(selector);
    const r = plan?.getBoundingClientRect();
    return {
      title: squashed(document.querySelector("main > header")),
      rows: [
        ...document.querySelectorAll(
          'section[aria-labelledby="revisions"] tbody tr',
        ),
      ].map((tr) => squashed(tr)),
      planks: [...(plan?.querySelectorAll("[data-plank]") ?? [])]
        .filter((p) => p.getClientRects().length > 0)
        .map(
          (p) =>
            `${p.getAttribute("data-plank")}:${p.getAttribute("data-sprint")}`,
        ),
      facts: [
        "work",
        "case-studies",
        "projects",
        "stack",
        "education",
        "contact",
      ].map((id) =>
        squashed(document.querySelector(`section[aria-labelledby="${id}"]`)),
      ),
      rect: r ? [r.left, r.top + scrollY, r.width, r.height] : null,
    };
  }, PLAN);
}

async function withoutScripts(browser: Browser, width: number) {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width, height: 900 },
  });
  const bare = await context.newPage();
  await bare.goto("/");
  // Fonts load without scripts too; wait for them from the test, as an awaited promise can't run here.
  for (
    let i = 0;
    i < 50 && (await bare.evaluate(() => document.fonts.status)) !== "loaded";
    i++
  ) {
    await new Promise((done) => setTimeout(done, 100));
  }
  const seen = await sheet(bare);
  await context.close();
  return seen;
}

test("B1.8 it needs no script and nothing moves: the same sheet without scripts, no animation or layout shift (since sprint 129 a load that arrives settled runs the settled frame's arrival fade alone, decision 13), print and forced colors keep the drawing (hero C4). E8, for every reader (Ea, .crew/sprint/100/first-contract.md): axe with the strict tags clean on / at 1440 x 900, 1366 x 625, 390 x 664 and 320 x 568, light and dark; in Full at rest at 1440 x 900 and 1024 x 768 every shown plank number and rule 1's words ([data-keel-words], since Vb; Keel: his rules before) reach 4.5:1 on the pixels under them (the canvas, with the lettering hidden) or a number's own chip, light and dark; in forced colours the numbers and every part of [data-ship-key] draw as CanvasText; Off, WebGL refused, scripts off and print each show the 22 lettered planks, the caption and the key's rows at 1440 x 900; reduced motion shows them too, and nothing scrolls sideways at 320 x 568. Eb (.crew/sprint/102/contract.md): E11, the wash reads from the picture: in Full at rest at 1440 x 900 and 390 x 664, light (and dark unless the gate ruled it out), each plank's OKLab L the median of its own pixels 1 px in from its seams, and since Lc (sprint 128) deeper than lap + shade + 1 px under its top seam and 2 px from its other edges (a plank map from three loads with each plank's data-wash painted as its code), each wash's swatch the median of its planks: each wash's spread under the gap to its neighbour's swatch, every plank within 0.03 of its swatch, the newest the lightest; E12 in Full at 1440 x 900: each key swatch within 0.03 in L of its wash's measured swatch; E13's Full half: the numbers above stand on every wash; E14: in dark the newest week's planks' median relative luminance at least 0.15; E15: in forced colours every seated plank, carrying its data-wash, takes one system fill", async ({
  page,
  browser,
}) => {
  test.setTimeout(540_000);
  // Layout shift is 0 over load plus 2 s, web fonts included.
  for (const [width, height] of SIZES) {
    const fresh = await page.context().newPage();
    await fresh.setViewportSize({ width, height });
    await watchLayoutShift(fresh);
    await fresh.goto("/");
    await expect(fresh.locator(PLAN), `the drawing at ${width}`).toHaveCount(1);
    await fresh.evaluate(() => document.fonts.ready);
    await wait(fresh, 2000);
    const cls = await fresh.evaluate(
      () => (window as Window & { __cls?: number }).__cls,
    );
    expect.soft(cls, `layout shift over load plus 2 s at ${width}`).toBe(0);
    await fresh.close();
  }

  // With scripts off: the same title block, rows, planks, facts and drawing rect.
  for (const width of [390, 1440]) {
    await open(page, width);
    const on = await sheet(page);
    const off = await withoutScripts(browser, width);
    expect(on.planks, `planks with scripts at ${width}`).toHaveLength(
      PLANK_IDS.length,
    );
    expect(on.rows, `revision rows with scripts at ${width}`).toHaveLength(5);
    for (const key of ["title", "rows", "planks", "facts"] as const) {
      expect
        .soft(off[key], `${key} without scripts at ${width}`)
        .toEqual(on[key]);
    }
    expect(off.rect, `the drawing without scripts at ${width}`).not.toBeNull();
    for (const [i, edge] of ["left", "top", "width", "height"].entries()) {
      expect
        .soft(
          Math.abs((on.rect?.[i] ?? 0) - (off.rect?.[i] ?? -99)),
          `drawing ${edge} with vs without scripts at ${width}`,
        )
        .toBeLessThanOrEqual(0.5);
    }
  }

  // With motion allowed nothing animates: at load, 2 s later, and after a scroll to the bottom and
  // back. The events catch an animation or transition too short to be running when the test looks.
  // This tab has loaded / before, so its model opens settled (Uc, .crew/sprint/94/).
  // Since sprint 129 (Ld, call 2; decision 13) a load that arrives settled fades the settled frame
  // in from the 2D: 51 transitions on the canvas and the 2D's planks, outline and leaders, 20 to 41
  // ms after the first data-state on 804f15c. Each event is kept with whether it is that arrival
  // (e2e/plan.ts ARRIVAL) and when it ran against the first data-state; only the arrival is
  // admitted, and only inside its window.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript((arrival) => {
    type Motion = { what: string; arrival: boolean; t: number };
    const win = window as Window & { __motion?: Motion[]; __stateAt?: number };
    win.__motion = [];
    new MutationObserver(() => {
      if (
        win.__stateAt === undefined &&
        document.querySelector("[data-model]")?.hasAttribute("data-state")
      )
        win.__stateAt = performance.now();
    }).observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-state"],
    });
    for (const type of ["animationstart", "transitionrun"]) {
      window.addEventListener(
        type,
        (event) => {
          const target = event.target as Element | null;
          const property = (event as TransitionEvent).propertyName ?? "";
          win.__motion?.push({
            what: `${type} ${property} on <${target?.tagName?.toLowerCase()}${target?.getAttribute("class") ? ` class="${target.getAttribute("class")}"` : ""}>`,
            arrival:
              type === "transitionrun" &&
              arrival.properties.includes(property) &&
              Boolean(target?.matches(arrival.targets)),
            t: performance.now(),
          });
        },
        true,
      );
    }
  }, ARRIVAL);
  await open(page, 1440);
  // Sprint 25 (.crew/sprint/25/contract.md, the check disposition): the drawing's pixels are
  // compared on the Off path, with WebGL refused, since the model's canvas overlays the drawing's
  // box and a scroll ends its loft; the model's own stillness is B3.6. Everything else here runs
  // with the model loading.
  const offContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "no-preference",
  });
  await offContext.addInitScript(refuseWebGl);
  const offPage = await offContext.newPage();
  await open(offPage, 1440);
  // Since Fc (sprint 108) the drawing plays the week's replay in CSS once WebGL is refused: the
  // still drawing this compares across scrolls is the one after it (e2e/plan.ts beatsDone).
  await beatsDone(offPage);
  const animations = () => page.evaluate(() => document.getAnimations().length);
  // At load (decision 13): none but the arrival's transitions, each 240 ms, linear and undelayed.
  const notArrival = await page.evaluate(
    (arrival) =>
      document
        .getAnimations()
        .filter((a) => {
          const target = (a.effect as KeyframeEffect | null)?.target;
          const timing = a.effect?.getComputedTiming();
          return !(
            a instanceof CSSTransition &&
            arrival.properties.includes(a.transitionProperty) &&
            target?.matches(arrival.targets) &&
            timing?.duration === arrival.ms &&
            // Chromium reports a transition's timing function in its computed timing (an `ease`
            // one reads "ease" here, its keyframes "linear"); the keyframes are read as well, in
            // case an engine carries it there instead (sprint 129, Lens's nit).
            timing.easing === "linear" &&
            (a.effect as KeyframeEffect)
              .getKeyframes()
              .every((k) => k.easing === "linear") &&
            !timing.delay
          );
        })
        .map(
          (a) =>
            `${(a as CSSTransition).transitionProperty ?? (a as CSSAnimation).animationName} on <${(a.effect as KeyframeEffect | null)?.target?.tagName.toLowerCase()}>`,
        ),
    ARRIVAL,
  );
  expect
    .soft(
      notArrival,
      "animations at load other than the settled frame's arrival (240 ms, linear, on its targets)",
    )
    .toEqual([]);
  await wait(page, 2000);
  expect.soft(await animations(), "animations 2 s after load").toBe(0);
  const box = page.locator(PLAN);
  const offBox = offPage.locator(PLAN);
  const scrollBoth = async (to: "top" | "bottom" | number) => {
    for (const p of [page, offPage]) {
      await p.evaluate(
        (y) =>
          scrollTo(
            0,
            y === "top"
              ? 0
              : y === "bottom"
                ? document.documentElement.scrollHeight
                : y,
          ),
        to,
      );
      await p.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => r(null))),
      );
    }
  };
  const snapshot = async () => ({
    html: await box.evaluate((el) => el.outerHTML),
    rect: await box.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return [r.left, r.top + scrollY, r.width, r.height];
    }),
    pixels: (await offBox.screenshot()).toString("base64"),
  });
  await scrollBoth("top");
  const before = await snapshot();
  for (const y of [120, 400]) {
    await scrollBoth(y);
    expect.soft(await animations(), `animations at scroll ${y}`).toBe(0);
    const during = await snapshot();
    expect
      .soft(during.html, `the drawing's markup at scroll ${y}`)
      .toBe(before.html);
    expect
      .soft(during.rect, `the drawing's rect at scroll ${y}`)
      .toEqual(before.rect);
    expect
      .soft(
        during.pixels === before.pixels,
        `the drawing's pixels at scroll ${y}, WebGL refused`,
      )
      .toBe(true);
  }
  await scrollBoth("bottom");
  expect.soft(await animations(), "animations at the bottom").toBe(0);
  await scrollBoth("top");
  expect.soft(await animations(), "animations after scrolling back").toBe(0);
  const after = await snapshot();
  await offContext.close();
  expect
    .soft(after.html, "the drawing's markup after a full scroll and back")
    .toBe(before.html);
  expect
    .soft(
      after.pixels === before.pixels,
      "the drawing's pixels after a full scroll and back, WebGL refused",
    )
    .toBe(true);
  const motion = await page.evaluate(() => {
    const win = window as Window & {
      __motion?: { what: string; arrival: boolean; t: number }[];
      __stateAt?: number;
    };
    return { events: win.__motion ?? [], stateAt: win.__stateAt ?? null };
  });
  expect
    .soft(
      motion.events
        .filter(
          (e) =>
            !e.arrival ||
            motion.stateAt === null ||
            e.t < motion.stateAt ||
            e.t > motion.stateAt + ARRIVAL.startMs,
        )
        .map(
          (e) =>
            `${e.what} at ${motion.stateAt === null ? "no state" : `${Math.round(e.t - motion.stateAt)} ms from the first data-state`}`,
        ),
      `animation or transition events other than the settled frame's arrival within ${ARRIVAL.startMs} ms of the first data-state (decision 13; ${motion.events.length} events, ${motion.events.filter((e) => e.arrival).length} the arrival's)`,
    )
    .toEqual([]);

  // Print: the drawing and every fact are visible.
  await page.emulateMedia({ media: "print" });
  await open(page, 1440);
  const printed = await page.evaluate((selector) => {
    const seen = (el: Element | null) =>
      Boolean(
        el?.checkVisibility({
          opacityProperty: true,
          visibilityProperty: true,
        }) && el.getClientRects().length > 0,
      );
    const plan = document.querySelector(selector);
    const facts = [
      "revisions",
      "work",
      "projects",
      "stack",
      "education",
      "contact",
    ].map((id) => document.querySelector(`section[aria-labelledby="${id}"]`));
    return {
      plan: seen(plan),
      planks: [...(plan?.querySelectorAll("[data-plank]") ?? [])].filter(seen)
        .length,
      header: seen(document.querySelector("main > header")),
      hidden: [
        ...facts.flatMap((s, i) => (seen(s) ? [] : [`section ${i}`])),
        ...facts.flatMap((s) =>
          [...(s?.querySelectorAll("li, tr, p, h3") ?? [])]
            .filter((el) => !seen(el))
            .map(
              (el) =>
                `<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 24)}"`,
            ),
        ),
      ],
    };
  }, PLAN);
  expect.soft(printed.plan, "the drawing in print").toBe(true);
  expect.soft(printed.planks, "planks in print").toBe(PLANK_IDS.length);
  expect.soft(printed.header, "the title block in print").toBe(true);
  expect.soft(printed.hidden, "facts hidden in print").toEqual([]);
  await page.emulateMedia({ media: "screen" });

  // Forced colors: the drawing still shows, its strokes unlike the page's background.
  await page.emulateMedia({ forcedColors: "active" });
  for (const width of [390, 1440]) {
    await open(page, width);
    const forced = await page.evaluate((selector) => {
      const plan = document.querySelector(selector);
      const strokes = [
        ...(plan?.querySelectorAll(
          "path, line, polyline, polygon, rect, circle, ellipse",
        ) ?? []),
      ]
        .filter((el) => el.getClientRects().length > 0)
        .map((el) => getComputedStyle(el))
        .filter(
          (s) => s.stroke !== "none" && Number.parseFloat(s.strokeWidth) > 0,
        )
        .map((s) => s.stroke);
      return {
        active: matchMedia("(forced-colors: active)").matches,
        shown: Boolean(
          plan?.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          }),
        ),
        page: getComputedStyle(document.body).backgroundColor,
        strokes,
        // E15: the seated planks' hooks and fills in forced colours.
        seated: [
          ...(plan?.querySelectorAll("path[data-plank].plank-seated") ?? []),
        ]
          .filter((el) => el.getClientRects().length > 0)
          .map((el) => ({
            wash: el.getAttribute("data-wash"),
            fill: getComputedStyle(el).fill,
          })),
      };
    }, PLAN);
    const where = `forced colors at ${width}`;
    expect(forced.active, "forced colors are on").toBe(true);
    expect.soft(forced.shown, `the drawing shows, ${where}`).toBe(true);
    expect
      .soft(forced.strokes.length, `stroked lines in the drawing, ${where}`)
      .toBeGreaterThan(0);
    expect
      .soft(
        [
          ...new Set(
            forced.strokes.filter(
              (s) =>
                s === forced.page ||
                s === "transparent" ||
                s === "rgba(0, 0, 0, 0)",
            ),
          ),
        ],
        `strokes that vanish into the page (${forced.page}), ${where}`,
      )
      .toEqual([]);
    // E15 (Eb): the wash drops, every seated plank (each carrying its data-wash) one system fill.
    expect
      .soft(
        forced.seated.filter((p) => p.wash === null).length,
        `E15: seated planks with no data-wash, ${where}`,
      )
      .toBe(0);
    expect
      .soft(
        [...new Set(forced.seated.map((p) => p.fill))],
        `E15: the seated planks' fills, one system colour, ${where}`,
      )
      .toHaveLength(1);
  }

  // E8: for every reader.
  await readers(browser);
});

test("B1.9 LCP is text: in the title block, not in the drawing, no url, within 2,500 ms at 4x CPU (hero C5)", async ({
  page,
}, testInfo: TestInfo) => {
  test.setTimeout(120_000);
  for (const [width, height] of SIZES) {
    const fresh = await page.context().newPage();
    await fresh.setViewportSize({ width, height });
    const lcp = await measureLcp(fresh, "/");
    const where = `at ${width} x ${height}`;
    // Without the drawing, "LCP is not in it" would be true of any page.
    await expect(
      fresh.locator(PLAN),
      `the drawing is on the page ${where}`,
    ).toHaveCount(1);
    expect(lcp, `an LCP candidate ${where}`).not.toBeNull();
    if (lcp) {
      expect
        .soft(
          lcp.inHeader,
          `LCP <${lcp.tag}> "${lcp.text}" is in main > header ${where}`,
        )
        .toBe(true);
      expect.soft(lcp.inPlan, `LCP is in the drawing ${where}`).toBe(false);
      expect.soft(lcp.url, `LCP has a url ${where}`).toBe("");
      expect.soft(lcp.time, `LCP time (ms) ${where}`).toBeLessThanOrEqual(2500);
      // Reported, not gated: the 1.5 s target, and which text wins (the name or the bio).
      testInfo.annotations.push({
        type: "lcp",
        description: `${where}: <${lcp.tag}> "${lcp.text}" (${lcp.size} px²) at ${lcp.time.toFixed(0)} ms, target 1500 ms ${lcp.time <= 1500 ? "met" : "missed"}`,
      });
    }
    // Report-only: against a build of origin/main under the same throttle.
    const baseline = process.env.PLAYWRIGHT_BASELINE_URL;
    if (lcp && baseline) {
      const other = await page.context().newPage();
      await other.setViewportSize({ width, height });
      const base = await measureLcp(other, baseline);
      await other.close();
      testInfo.annotations.push({
        type: "lcp-vs-origin-main",
        description: `${where}: ${lcp.time.toFixed(0)} ms vs ${base?.time.toFixed(0)} ms (<${lcp.tag}> vs <${base?.tag}>)`,
      });
    }
    await fresh.close();
  }
});

test("C6. Weight: the drawing is at most 32,768 bytes, and it is in the HTML response", async ({
  page,
  request,
}) => {
  await open(page, 1440);
  const bytes = await page.evaluate(
    (selector) =>
      new TextEncoder().encode(
        document.querySelector(selector)?.outerHTML ?? "",
      ).length,
    PLAN,
  );
  expect(bytes, `${PLAN} outerHTML in bytes`).toBeGreaterThan(0);
  expect(bytes, `${PLAN} outerHTML in bytes`).toBeLessThanOrEqual(32_768);
  const response = await request.get("/");
  expect(response.ok()).toBe(true);
  expect(await response.text(), "the HTML response holds the planks").toContain(
    "data-plank=",
  );
});

test("C9. Hard gates: axe is clean, nothing in the drawing is hit or focused, no console error; since sprint 103 (Ec) the drawing's only hittable things are its press links, each an a[href=/log/n] with tabindex -1 inside the aria-hidden drawing wrapping the plank n seats, and their planks, and it holds no other link", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`console: ${message.text()}`);
  });
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await open(page, 1440);
    await wait(page, 300);
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  expect(problems, "errors on load").toEqual([]);

  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const width of [390, 1440]) {
      await open(page, width);
      await expect(
        page.locator(PLAN),
        "the drawing is on the page",
      ).toHaveCount(1);
      const results = await new AxeBuilder({ page })
        .withTags(AXE_TAGS)
        .analyze();
      const found = results.violations.map((v) => ({
        rule: v.id,
        impact: v.impact,
        targets: v.nodes.map((node) => node.target.join(" ")),
      }));
      expect.soft(found, `axe violations (${scheme}, ${width} px)`).toEqual([]);
    }
  }
  await page.emulateMedia({ colorScheme: "light" });

  // A 3 x 3 grid inside the drawing: nothing of it, nothing interactive.
  for (const width of [390, 1440]) {
    await open(page, width);
    await page
      .locator(PLAN)
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    const hits = await page.evaluate(
      ({ plan, interactive, keyPlan }) => {
        const box = document.querySelector(plan);
        if (!box) return null;
        // Ec's press in Off (sprint 103, Atlas's amendment, .crew/sprint/103/decisions.md): an SVG
        // link to /log/<n>, out of the Tab order, inside the aria-hidden drawing, wrapping the
        // plank its number seats; it and its plank are the drawing's only things a pointer may hit.
        const press = (el: Element | null) => {
          const n = el
            ?.getAttribute("href")
            ?.match(/^(?:#|\/log\/)(\d+)$/)?.[1];
          return Boolean(
            el &&
              n &&
              el.matches('a[tabindex="-1"]') &&
              el.closest('[aria-hidden="true"]') &&
              el.querySelector(`path[data-plank][data-sprint="${n}"]`),
          );
        };
        // Since Hb2 (sprint 120, rule 3) the phone's door lies over the ship below 768: a link to a
        // plank's number outside the drawing, every face and aria-hidden. It is the press there.
        const door = (el: Element) =>
          /^#\d+$/.test(el.getAttribute("href") ?? "") &&
          !el.closest(
            '[data-plan], [data-model], [data-open-face], [aria-hidden="true"]',
          );
        const allowed = (el: Element) =>
          press(el) ||
          door(el) ||
          (el.matches("path[data-plank]") && press(el.parentElement));
        const links = [...box.querySelectorAll("a")]
          .filter((a) => !press(a))
          .map((a) => a.outerHTML.slice(0, 120));
        const r = box.getBoundingClientRect();
        const out: {
          point: string;
          inPlan: string[];
          interactive: string[];
        }[] = [];
        for (const fy of [1 / 6, 1 / 2, 5 / 6]) {
          for (const fx of [1 / 6, 1 / 2, 5 / 6]) {
            const x = r.left + r.width * fx;
            const y = r.top + r.height * fy;
            const stack = document
              .elementsFromPoint(x, y)
              .filter(
                (el) =>
                  el !== document.documentElement &&
                  el !== document.body &&
                  el.tagName !== "MAIN",
              );
            out.push({
              point: `${Math.round(x)},${Math.round(y)}`,
              inPlan: stack
                .filter(
                  (el) => (box === el || box.contains(el)) && !allowed(el),
                )
                .map((el) => el.tagName.toLowerCase()),
              interactive: stack
                .filter(
                  (el) =>
                    el.matches(interactive) &&
                    !el.closest(keyPlan) &&
                    !allowed(el),
                )
                .map((el) => el.tagName.toLowerCase()),
            });
          }
        }
        return {
          onScreen: r.top >= 0 && r.bottom <= innerHeight,
          points: out,
          links,
        };
      },
      {
        plan: PLAN,
        interactive:
          'a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])',
        keyPlan: KEY_PLAN,
      },
    );
    expect(hits, `the drawing is there at ${width}`).not.toBeNull();
    expect(
      hits?.onScreen,
      `the drawing is on screen to be hit-tested at ${width}`,
    ).toBe(true);
    expect
      .soft(
        hits?.links,
        `links in the drawing other than Ec's press links (tabindex -1, aria-hidden, each wrapping its number's plank), ${width} px`,
      )
      .toEqual([]);
    for (const point of hits?.points ?? []) {
      expect
        .soft(
          point.inPlan,
          `drawing elements hit at ${point.point}, ${width} px`,
        )
        .toEqual([]);
      expect
        .soft(
          point.interactive,
          `interactive elements at ${point.point}, ${width} px`,
        )
        .toEqual([]);
    }
  }

  // No Tab stop lands in the drawing: walk every stop on the page.
  await open(page, 1440);
  const stops = (await page.locator("a[href], button").count()) + 1;
  const inside: string[] = [];
  for (let i = 0; i < stops; i++) {
    await page.keyboard.press("Tab");
    const where = await page.evaluate((plan) => {
      const el = document.activeElement;
      return el?.closest(plan) ? el.tagName.toLowerCase() : null;
    }, PLAN);
    if (where) inside.push(where);
  }
  expect(inside, "Tab stops inside the drawing").toEqual([]);
});

/** The ship's count line, its legend's states and its Log link, as the route shows them. */
function shipWords(page: Page) {
  return page.evaluate(() => {
    const squashed = (el: Element | null) =>
      (el?.textContent ?? "").replace(/\s+/g, " ").trim();
    // On /read the ship is what follows h2#ship; on / it is the whole page.
    const h2 = document.getElementById("ship");
    const after = (el: Element) =>
      !h2 ||
      Boolean(
        h2.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
    const outside = [...document.querySelectorAll("main *")].filter(
      (el) => !el.closest("svg") && !el.closest("[data-plan]") && after(el),
    );
    const count = outside
      .filter((el) =>
        /\b\d+ planks: \d+ replaced, \d+ original\b/.test(squashed(el)),
      )
      .at(-1);
    // Sprint 60 (H11): the list whose item reads "Seated by a sprint", by intent.
    const legend = outside.find(
      (el) =>
        el.tagName === "UL" &&
        [...el.querySelectorAll(":scope > li")].some(
          (li) => squashed(li) === "Seated by a sprint",
        ),
    );
    return {
      count:
        squashed(count ?? null).match(
          /\d+ planks: \d+ replaced, \d+ original/,
        )?.[0] ?? null,
      legend: [...(legend?.querySelectorAll("li") ?? [])].map((li) =>
        squashed(li),
      ),
      log: outside
        .filter((el) => el.tagName === "A")
        .map((a) => a.getAttribute("href")),
      plan:
        document.querySelector("[data-plan]") !== null &&
        after(document.querySelector("[data-plan]") as Element),
    };
  });
}

test("B2.5 the ship on /read: one inert drawing from the same component, 22 planks seated as on /, inside the viewport, legible, at most 32,768 B, and /'s count line, legend and Log link", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(150_000);
  const response = await request.get("/read");
  expect(response.status(), "status of /read").toBe(200);
  const html = await response.text();
  const at = html.search(/data-plan(?:=|[\s>])/);
  expect(at, "[data-plan] is in the HTML response of /read").toBeGreaterThan(
    -1,
  );
  expect
    .soft(html.slice(at), "inline SVG after [data-plan] in the HTML")
    .toMatch(/<svg[\s>]/);
  expect.soft(html.slice(at), "planks in the HTML").toContain('data-plank="');

  // The same component as /: the same plank ids and the same plank -> sprint map.
  await open(page, 1440);
  const home = await readPlan(page);
  const homeWords = await shipWords(page);
  const map = (plan: Awaited<ReturnType<typeof readPlan>>) =>
    Object.fromEntries((plan?.planks ?? []).map((p) => [p.id, p.sprint]));
  expect(home, "the drawing on /").not.toBeNull();

  const expectedIds = [...PLANK_IDS].sort();
  for (const width of [320, 390, 1440]) {
    await open(page, width, 900, "/read");
    const where = `/read at ${width} px`;
    const plan = await readPlan(page);
    expect(plan, `${PLAN} on ${where}`).not.toBeNull();
    if (!plan) continue;
    expect.soft(plan.count, `${PLAN} elements on ${where}`).toBe(1);
    expect.soft(plan.ariaHidden, `aria-hidden on ${where}`).toBe("true");
    expect.soft(plan.svgs, `rendered svg on ${where}`).toBeGreaterThan(0);
    expect.soft(plan.focusable, `focusable elements on ${where}`).toBe(0);
    expect.soft(plan.press, `press links (/'s alone) on ${where}`).toBe(0);
    expect
      .soft(plan.planks.map((p) => p.id).sort(), `rendered planks on ${where}`)
      .toEqual(expectedIds);
    expect
      .soft(map(plan), `data-plank -> data-sprint on ${where}, vs /`)
      .toEqual(map(home));
    expect
      .soft(
        Object.fromEntries(
          plan.planks.map((p) => [
            p.id,
            p.sprint === null ? undefined : Number(p.sprint),
          ]),
        ),
        `each plank's data-sprint on ${where}, vs the retros`,
      )
      .toEqual(SEATED);
    const outside = plan.planks.filter(
      (p) =>
        p.box.left < -0.5 ||
        p.box.right > plan.cw + 0.5 ||
        !p.svg ||
        p.box.left < p.svg.left - 0.5 ||
        p.box.right > p.svg.right + 0.5 ||
        p.box.top < p.svg.top - 0.5 ||
        p.box.bottom > p.svg.bottom + 0.5,
    );
    expect
      .soft(
        outside.map((p) => p.id),
        `planks outside the viewport or cropped on ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        plan.texts
          .filter((t) => t.size < 11 - 0.01)
          .map((t) => `"${t.text}": ${t.size.toFixed(2)} px`),
        `lettering under 11 px on ${where}`,
      )
      .toEqual([]);
    // Nothing in the drawing is hit at any plank's centre.
    const hit = await page.evaluate((selector) => {
      const plan = document.querySelector(selector);
      return [...(plan?.querySelectorAll("[data-plank]") ?? [])]
        .filter((p) => p.getClientRects().length > 0)
        .flatMap((p) => {
          p.scrollIntoView({ block: "center" });
          const r = p.getBoundingClientRect();
          const el = document.elementFromPoint(
            r.left + r.width / 2,
            r.top + r.height / 2,
          );
          return el && plan?.contains(el) ? [p.getAttribute("data-plank")] : [];
        });
    }, PLAN);
    expect.soft(hit, `planks hit by elementFromPoint on ${where}`).toEqual([]);
  }

  // A number on a plank is at least 4.5:1 on its fill, in both schemes.
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, 1440, 900, "/read");
    const plan = await readPlan(page);
    const ground = rgbOf((await tokens(page)).background);
    for (const number of (plan?.texts ?? []).filter(
      (t) => t.on !== null && /^\d+$/.test(t.text),
    )) {
      const fill = plan?.planks.find((p) => p.id === number.on)?.fill ?? null;
      const under = over(fill, ground);
      const text = number.color
        ? [
            number.color[0] ?? 0,
            number.color[1] ?? 0,
            number.color[2] ?? 0,
            (number.color[3] ?? 1) * number.opacity,
          ]
        : null;
      expect
        .soft(
          fill && text ? contrast(over(text, under), under) : 0,
          `number ${number.text} on plank ${number.on} on /read (${scheme})`,
        )
        .toBeGreaterThanOrEqual(4.5);
    }
  }
  await page.emulateMedia({ colorScheme: "light" });

  // Its weight, and no Tab stop inside it.
  await open(page, 1440, 900, "/read");
  const bytes = await page.evaluate(
    (selector) =>
      new TextEncoder().encode(
        document.querySelector(selector)?.outerHTML ?? "",
      ).length,
    PLAN,
  );
  expect.soft(bytes, `${PLAN} outerHTML on /read, in bytes`).toBeGreaterThan(0);
  expect
    .soft(bytes, `${PLAN} outerHTML on /read, in bytes`)
    .toBeLessThanOrEqual(32_768);
  const stops = (await page.locator("a[href], button").count()) + 1;
  const inside: string[] = [];
  for (let i = 0; i < stops; i++) {
    await page.keyboard.press("Tab");
    const where = await page.evaluate((plan) => {
      const el = document.activeElement;
      return el?.closest(plan) ? el.tagName.toLowerCase() : null;
    }, PLAN);
    if (where) inside.push(where);
  }
  expect.soft(inside, "Tab stops inside the drawing on /read").toEqual([]);

  // The count line, the legend and the Log link: /'s words.
  const words = await shipWords(page);
  expect.soft(words.plan, "the drawing follows h2#ship").toBe(true);
  expect(homeWords.count, "the count line on /").not.toBeNull();
  expect
    .soft(words.count, "the count line on /read, as / shows it")
    .toBe(homeWords.count);
  // Sprint 60 (H11): Seated alone while no original plank is drawn (22 of 22 replaced).
  expect
    .soft(homeWords.legend, "the legend's states on /")
    .toHaveLength(ORIGINAL > 0 ? 2 : 1);
  expect
    .soft(words.legend, "the legend on /read, as / shows it")
    .toEqual(homeWords.legend);
  // Sprint 30 (B5a): the Log is /log.
  expect.soft(words.log, "links in the ship on /read").toContain("/log");

  // The same drawing with scripts off.
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 900 },
  });
  const bare = await context.newPage();
  await bare.goto("/read");
  const off = await bare.evaluate((selector) => {
    const plan = document.querySelector(selector);
    return {
      ariaHidden: plan?.getAttribute("aria-hidden") ?? null,
      planks: Object.fromEntries(
        [...(plan?.querySelectorAll("[data-plank]") ?? [])]
          .filter((p) => p.getClientRects().length > 0)
          .map((p) => [
            p.getAttribute("data-plank"),
            p.getAttribute("data-sprint"),
          ]),
      ),
    };
  }, PLAN);
  await context.close();
  expect.soft(off.ariaHidden, "aria-hidden without scripts").toBe("true");
  expect.soft(off.planks, "planks without scripts, vs /").toEqual(map(home));
});
