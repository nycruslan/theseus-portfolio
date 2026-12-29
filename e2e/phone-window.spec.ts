import { gzipSync } from "node:zlib";
import { type Browser, expect, type Page } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LinesPlan } from "../components/lines-plan";
import { profile } from "../content/profile";
import { PENCIL } from "../lib/hull-layouts";
import type { Pencil } from "../lib/live-layer";
import {
  type Answer,
  type Crew,
  crewOf,
  STATE_WAIT,
  crewTest as test,
  untilHome,
} from "./crew-feed";
import { STRIP, stripRead } from "./face";
import {
  type Box,
  firstScreen,
  HEIGHTS,
  insideViewport,
  PINNED,
  textSizes,
} from "./first-screen";
import {
  installRgba,
  MODES,
  MOTION,
  motionReady,
  SCHEMES,
  watchLayoutShift,
} from "./helpers";
import { type Layer, layerFor, pencilSeat } from "./live-layer";
import {
  drawingAt,
  FIRST,
  modelCoverage,
  note,
  pause,
  REST,
  restPlayed,
  SHOWN,
  whole,
} from "./model";
import { type Replay as OracleReplay, replayOf } from "./moment";
import {
  frameOf,
  layBand,
  NEWEST_SEAT,
  scrollBandTo,
  seatDrawings,
} from "./phone-frame";
import { decodePng, deltaE, type Image, pixel } from "./pixels";
import { beatsDone, PLAN } from "./plan";
import { cellsOf, MERGED, ORDER } from "./retros";
import {
  addedMarkup,
  CAPTION_FROM,
  CAPTION_TITLE,
  CREW_LINE,
  CREW_LINE_WORDS,
  crewLineRead,
  EVERY_NUMBER_FROM,
  KEY_HEAD,
  keelWordsRead,
  keyFoot,
  letteringBreaks,
  letteringRead,
  RULE_ONE,
  SHIP_KEY,
  seatsOf,
  shipKeyRead,
  shipOf,
} from "./ship";
import { bandForm } from "./title";
import { homeWashes, washesOf, washMarkup } from "./wash";
import { openModel, refuseWebGl } from "./webgl";
import {
  at,
  FIXTURES,
  type FixtureName,
  KEY_PLAN,
  LETTERING,
  reachHome,
  registration,
} from "./window";

// Sprint 44, Wb: the sheet fits a phone window (.crew/sprint/44/contract.md, W8 to W12), written
// before the build. `/`'s first window on a phone with the toolbars showing holds the name, the
// role, the bio's lead, the contact links and (at the first four windows) the particulars, 8 px
// clear of the fold; the narrow drawing stays whole and no shorter than Iris's floor; the motion
// control keeps its group, targets and Tab order wherever it sits; nothing shifts; and on Full the
// 3D number label leaves the copper dot's centre showing where P13's 2D chip does. Each check reads
// the contract's hooks wherever Iris places them: the first screen through B1.1's reads
// (e2e/first-screen.ts), the feed states through B4.22's harness (e2e/crew-feed.ts, the kept sites
// live-layer.spec.ts names), the model through B3.1's measure (e2e/model.ts), CLS through B1.8's
// read (e2e/helpers.ts). The 2D reads refuse WebGL; W9's Full pass and W12 run the model.

/** The contract's windows that hold the facts and the particulars (item 2), word for word. */
const PARTICULARS_HELD = [
  [390, 664],
  [393, 659],
  [412, 780],
  [430, 746],
] as const;
/** The windows that hold the facts; the particulars may follow below the fold. */
const FACTS_HELD = [
  [375, 548],
  [360, 560],
] as const;
/**
 * The contract's "unchanged where kept checks pin them" windows below 768. W8 asserts 390 x 844
 * (it holds items 1 to 3 on main, and a phone window must keep doing so). 320 x 568 was reported
 * only, the crew's gap (Atlas's ruling, sprint 44), until sprint 92 (Ua, .crew/sprint/91/
 * first-contract.md, U3): the name, role, lead and links come before the strip, so it is asserted,
 * with Email, LinkedIn and GitHub on one row.
 */
const UNCHANGED = [
  [390, 844],
  [320, 568],
] as const;
const REPORTED_ONLY = new Set<string>();

/** W9's one window where the strip is read scrolled into view (sprint 92, U3). */
const STRIP_SCROLLED = "320 x 568";
/** U3's window where the three contact links share one row. */
const ONE_ROW = "320 x 568";
/** Every window below 768 the contract names, for W9 and W10. */
const PHONES = [...PARTICULARS_HELD, ...FACTS_HELD, ...UNCHANGED] as const;

/** The contract's margin above the fold, in CSS px ("The margin is 8 px above the fold"). */
const FOLD_MARGIN = 8;

/**
 * Iris's floor for the narrow drawing's height, in CSS px, measured on the shown drawing
 * (`.plan-narrow`): 224 x 149.3, 0.574 of its 390 size (.crew/sprint/44/placement.md,
 * `--narrow-floor`). `[data-plan]`'s own height is reported beside it.
 */
const NARROW_FLOOR_PX = 149;

/**
 * Where the shown motion slot sits below 768 px, in document order: after `after`, before `before`
 * (B3.16's place clause). Sprint 93 (Ub, U14; ruling-iris.md 2.2): `<Foot>` moves in the DOM from
 * between [data-model] and the title block to between the title block and the particulars, so Tab
 * matches the eye, and is drawn where it was; sprint 92's W10 exception (.crew/sprint/92/
 * decisions.md 1.6) closes.
 */
const CONTROL_PLACE = {
  after: "main > header",
  before: "main > dl[data-particulars]",
  words: "in main between the title block and the particulars",
} as const;

const NAMED = ':is(fieldset, [role="group"])[aria-label="Motion"]';

/** `/` from `base` at a size, with the web fonts in. */
async function openHome(page: Page, width: number, height: number, base = "") {
  await page.setViewportSize({ width, height });
  const response = await page.goto(`${base}/`);
  expect(
    response?.status(),
    `status of ${base || "the default server"}/ at ${at(width, height)}`,
  ).toBe(200);
  await page.evaluate(() => document.fonts.ready);
}

/** Wholly inside the viewport, its bottom `margin` px above the fold (B1.1's 0.5 px rounding). */
const aboveFold = (
  b: Box | null,
  viewport: { width: number; height: number },
  margin: number,
) =>
  b !== null &&
  b.left >= -0.5 &&
  b.top >= -0.5 &&
  b.right <= viewport.width + 0.5 &&
  b.bottom <= viewport.height - margin + 0.5;

/**
 * Items 1 to 3 against the viewport less the margin; item 2 only where `particulars` is set. Sprint
 * 88 (Gb, .crew/sprint/88/contract.md, G11): item 2 became the key plan's Leads row and its first
 * system row, with that row's title and both callouts, where the dl stood whole. Sprint 96 (Ja,
 * .crew/sprint/96/decisions.md): his notes ([data-notes], above the contact links) hold that place
 * on phones, and the first system row is read for the record alone.
 */
async function phoneWindow(page: Page, particulars: boolean) {
  const found = await firstScreen(page);
  const rows = await page.evaluate((block) => {
    const edges = (el: Element | null | undefined) => {
      if (!el || el.getClientRects().length === 0) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    };
    const plan = document.querySelector(block);
    const first = plan?.querySelector("li[data-system]");
    const callouts = [...(first?.querySelectorAll("[data-callout]") ?? [])];
    // Sprint 96 (Ja, .crew/sprint/96/decisions.md, Probe's bare run): his notes stand above the
    // contact links and take item 2's place in the first window (Iris's trade, "the one system that
    // was in view goes"); the key plan's rows follow the strip, still read for the record below.
    const notes = document.querySelector("main > header [data-notes]");
    return [
      { what: "his notes (main > header [data-notes])", box: edges(notes) },
      { what: `${block}'s first li[data-system]`, box: edges(first) },
      ...(callouts.length === 2
        ? []
        : [{ what: `its two callouts (${callouts.length} found)`, box: null }]),
    ];
  }, KEY_PLAN);
  const items = [
    ...found.items,
    ...(particulars ? rows.filter((_, i) => i !== 1) : []),
  ];
  const dl = rows[1]?.box ?? null;
  const sizes = await textSizes(page);
  return {
    outside: items
      .filter(({ box: b }) => !aboveFold(b, found.viewport, FOLD_MARGIN))
      .map(({ what, box: b }) => `${what}: ${JSON.stringify(b)}`),
    lowest: Math.max(...found.items.map(({ box: b }) => b?.bottom ?? Infinity)),
    dlBottom: dl?.bottom ?? Number.NaN,
    h1: sizes.h1,
    larger: sizes.others.filter(({ size }) => size >= sizes.h1),
  };
}

// ---------------------------------------------------------------------------------------------
// W8 and W12 read the feed's fixtures: one worker, in order, as the feed specs run (STATE.md).

/** This spec's key for the fixtures' first reads (e2e/window.ts, reachHome). */
const SPEC = "phone-window";

/** A fixture's site, asserted to show its state on `/`. */
async function shownOn(crew: Crew, fixture: FixtureName) {
  const reached = await reachHome(crew, fixture, SPEC);
  test.info().annotations.push({
    type: "state-wait",
    description: `${fixture}: /crew ${reached.crewShown.seen} after ${reached.crewShown.ms} ms, then / ${reached.home.seen} after ${reached.home.ms} ms`,
  });
  expect(
    reached.home.seen,
    `the state / shows on the home-${fixture} site within ${STATE_WAIT} ms`,
  ).toBe(reached.want);
  return {
    base: reached.base,
    body: reached.body,
    where: `the ${fixture} fixture`,
  };
}

/** P13's read at the page's shown drawing: the copper dot's centre and radius, and the chip's box. */
function dotAndChip(page: Page) {
  return page.evaluate(() => {
    const shown = (el: Element) => el.getClientRects().length > 0;
    const dot = [
      ...document.querySelectorAll("[data-plan] [data-tip] path"),
    ].find((p): p is SVGPathElement => {
      if (!(p instanceof SVGPathElement) || !shown(p)) return false;
      const b = p.getBBox();
      return b.width === 0 && b.height === 0;
    });
    const chip = [
      ...document.querySelectorAll("[data-plan] .plan-pencil"),
    ].find(shown);
    if (!dot || !chip) return null;
    const b = dot.getBBox();
    const c = new DOMPoint(b.x, b.y).matrixTransform(
      dot.getScreenCTM() ?? undefined,
    );
    const r = Number.parseFloat(getComputedStyle(dot).strokeWidth) / 2;
    const k = chip.getBoundingClientRect();
    return {
      x: c.x,
      y: c.y,
      r,
      number: (chip.textContent ?? "").trim(),
      meets:
        c.x - r < k.right &&
        k.left < c.x + r &&
        c.y - r < k.bottom &&
        k.top < c.y + r,
    };
  });
}

type State = { base: string; where: string };

const W8 =
  "W8 the phone window holds the facts (U3, the contact links in every pinned first window): at 390 x 664, 393 x 659, 412 x 780, 430 x 746, 375 x 548, 360 x 560, 390 x 844 and 320 x 568, light and dark, on the default server and the live, open and resting fixtures, WebGL refused, the h1, the headline, the bio's lead and the three contact links are wholly inside the viewport less 8 px, his notes ([data-notes], since sprint 96 where the key plan's Leads row and first system row stood) too at the first four and 390 x 844, at 320 x 568 Email, LinkedIn and GitHub on one row, and the h1 is the largest text; on the default server the three contact links wholly inside the viewport at every pinned window from 1920 x 1080 to 320 x 568";

/** W8's read on each of `states`, at every phone window, light and dark. */
async function w8(page: Page, states: State[]) {
  await page.context().addInitScript(refuseWebGl);
  const windows = [
    ...PARTICULARS_HELD.map((w) => ({ w, particulars: true })),
    ...FACTS_HELD.map((w) => ({ w, particulars: false })),
    // G11: 390 x 844 held the particulars too, so it holds the key plan's first rows.
    ...UNCHANGED.map((w) => ({
      w,
      particulars: at(w[0], w[1]) === "390 x 844",
    })),
  ];
  const lowest = new Map<string, { items: number; dl: number }>();
  for (const { base, where: site } of states) {
    for (const scheme of SCHEMES) {
      await page.emulateMedia({ colorScheme: scheme });
      for (const {
        w: [width, height],
        particulars,
      } of windows) {
        await openHome(page, width, height, base);
        const k = at(width, height);
        const where = `on ${site} at ${k}, ${scheme}`;
        const found = await phoneWindow(page, particulars);
        const seen = lowest.get(k) ?? { items: 0, dl: 0 };
        lowest.set(k, {
          items: Math.max(seen.items, found.lowest),
          dl: Math.max(seen.dl, found.dlBottom),
        });
        if (REPORTED_ONLY.has(k)) continue;
        if (k === ONE_ROW) {
          const tops = await contactTops(page);
          expect
            .soft(
              tops.length === 3 && Math.max(...tops) - Math.min(...tops) <= 0.5,
              `Email, LinkedIn and GitHub on one row ${where}: tops ${JSON.stringify(tops)}`,
            )
            .toBe(true);
        }
        expect
          .soft(
            found.outside,
            `items not wholly inside the first window less ${FOLD_MARGIN} px ${where}`,
          )
          .toEqual([]);
        expect(found.h1, `the h1's font size ${where}`).toBeGreaterThan(0);
        expect
          .soft(
            found.larger,
            `text as large as the h1 (${found.h1} px) ${where}`,
          )
          .toEqual([]);
      }
    }
  }
  note(
    test.info(),
    "lowest",
    [...lowest]
      .map(
        ([k, v]) =>
          `${k}${REPORTED_ONLY.has(k) ? " (reported)" : ""}: item 1 ${v.items.toFixed(1)}, first system row ${v.dl.toFixed(1)}`,
      )
      .join("; "),
  );
}

// The default server's pass runs wherever the suite does, a deployment under PLAYWRIGHT_BASE_URL
// included; only the fixtures' pass needs this checkout's build (.crew/sprint/45/contract.md, W15).
test(`${W8} (the default server's pass)`, async ({ page }) => {
  test.setTimeout(180_000);
  await w8(page, [{ base: "", where: "the default server" }]);
  // U3: every pinned window, B1.1's rule (wholly inside, to half a pixel). w8 refused WebGL.
  const outside: string[] = [];
  for (const [width, height] of PINNED) {
    await openHome(page, width, height);
    const found = await firstScreen(page);
    for (const { what, box: b } of found.items)
      if (
        what.startsWith("the title block's link") &&
        !insideViewport(b, found.viewport)
      )
        outside.push(`${at(width, height)}, ${what}: ${JSON.stringify(b)}`);
  }
  expect
    .soft(
      outside,
      "contact links not wholly inside the first window at the pinned windows",
    )
    .toEqual([]);
});

/** The tops of the title block's three contact links (profile.links), as B1.1 finds them. */
function contactTops(page: Page) {
  return page.evaluate(
    (hrefs) =>
      hrefs.flatMap((href) => {
        const a = document
          .querySelector("main > header")
          ?.querySelector(`a[href="${href}"]`);
        return a && a.getClientRects().length > 0
          ? [a.getBoundingClientRect().top]
          : [];
      }),
    profile.links.map((link) => link.href),
  );
}

test.describe("on the feed's fixtures", () => {
  test.describe.configure({ mode: "default" });
  test.skip(
    Boolean(process.env.PLAYWRIGHT_BASE_URL),
    "PLAYWRIGHT_BASE_URL is set: the live, open and resting states need this checkout's build served from copies pointed at the fixture server (B4.22's harness)",
  );
  // The three sites start together, once per worker.
  test.beforeAll(async () => {
    const crew = await crewOf();
    for (const fixture of FIXTURES) void reachHome(crew, fixture, SPEC);
  });

  test(`${W8} (the fixtures' pass)`, async ({ page, crew }) => {
    test.setTimeout(300_000);
    const states: State[] = [];
    for (const fixture of FIXTURES) states.push(await shownOn(crew, fixture));
    await w8(page, states);
  });

  test("W12 the 3D label leaves the copper dot showing: on the live fixture, at 1024 and every width below it where P13's read finds the chip meeting the dot (960 must be one; 1024 until sprint 92's strip), on Full at rest, the centre of the copper dot the canvas draws, and each point within its radius less 1.5 px in the label's box, paints as it does with the lettering hidden, which shows the dot (P13's 16-level tolerance)", async ({
    browser,
    page,
    crew,
  }) => {
    test.setTimeout(300_000);
    const live = await shownOn(crew, "live");
    const n =
      (live.body.current as { sprint?: number } | undefined)?.sprint ??
      Number.NaN;
    const seat = pencilSeat(n);
    note(test.info(), "seat", `sprint ${n} in pencil on seat ${seat}`);

    // P13's 2D read, WebGL refused: the widths where the chip meets the dot.
    await page.context().addInitScript(refuseWebGl);
    const met: number[] = [];
    for (const width of [1024, 960, 900, 800, 768]) {
      await openHome(page, width, 900, live.base);
      const read = await dotAndChip(page);
      const where = `at ${width} x 900, WebGL refused`;
      expect.soft(read, `the copper dot and the chip ${where}`).not.toBeNull();
      // Sprint 92 (Ua, .crew/sprint/92/decisions.md): on the strip the chip misses the dot at 1024 by
      // about half a pixel, so the seat the check needs is read at 960, where they meet.
      if (width === 960)
        expect
          .soft(
            read?.meets,
            `the chip meets the dot ${where}: the seat the check needs`,
          )
          .toBe(true);
      if (read?.meets) met.push(width);
    }
    note(test.info(), "met", `the 2D chip meets the dot at ${met.join(", ")}`);

    const rows: string[] = [];
    for (const width of met) {
      const where = `at ${width} x 900 on Full at rest, sprint ${n} in pencil on ${seat}`;
      const run = await openModel(browser, { width, height: 900 });
      try {
        await run.context.addInitScript(installRgba);
        await run.goto(`${live.base}/`);
        await run.waitFor([...REST], FIRST);
        await pause(300);
        const tokens = await run.page.evaluate(() => {
          const rgba = (
            window as Window & { __rgba?: (c: string) => number[] | null }
          ).__rgba;
          const probe = document.createElement("div");
          document.body.append(probe);
          const token = (name: string) => {
            probe.style.color = `var(${name})`;
            return rgba?.(getComputedStyle(probe).color) ?? null;
          };
          const out = {
            film: token("--background"),
            accent: token("--accent"),
          };
          probe.remove();
          // Where the 3D label paints: the span, translated over the canvas, its film chip included.
          const label = document
            .querySelector("[data-plan] .plan-wide > .plan-pencil")
            ?.getBoundingClientRect();
          return {
            ...out,
            label: label
              ? {
                  left: label.left,
                  top: label.top,
                  right: label.right,
                  bottom: label.bottom,
                }
              : null,
          };
        });
        // The canvas alone over the viewport: the copper dot the 3D draws, and its centre.
        const model = await modelCoverage(run.page, {
          x: 0,
          y: 0,
          width,
          height: 900,
        });
        const dot = copperDot(
          model.image,
          tokens.accent ?? [],
          tokens.film ?? [],
        );
        expect(
          dot.centre,
          `the copper dot in the canvas ${where}`,
        ).not.toBeNull();
        if (!dot.centre) continue;
        const [cx, cy] = dot.centre;
        const points = dotPoints(cx, cy, tokens.label);
        const clip = {
          x: Math.floor(cx) - 8,
          y: Math.floor(cy) - 8,
          width: 17,
          height: 17,
        };
        const shot = decodePng(await run.page.screenshot({ clip }));
        await run.page.addStyleTag({
          content: `${LETTERING} { visibility: hidden !important; }`,
        });
        const bareShot = decodePng(await run.page.screenshot({ clip }));
        const rgbAt = (image: Image, [x, y]: [number, number]) =>
          pixel(image, Math.floor(x) - clip.x, Math.floor(y) - clip.y).slice(
            0,
            3,
          );
        const differ = points.filter((p) => {
          const [a, b] = [rgbAt(shot, p), rgbAt(bareShot, p)];
          return a.some((v, i) => Math.abs(v - (b[i] ?? 0)) > 16);
        });
        const centreBare = rgbAt(bareShot, [cx, cy]);
        const k = tokens.label;
        const meets =
          k !== null &&
          cx - DOT_R < k.right &&
          k.left < cx + DOT_R &&
          cy - DOT_R < k.bottom &&
          k.top < cy + DOT_R;
        rows.push(
          `${width}: dot centre (${cx.toFixed(1)}, ${cy.toFixed(1)}) from ${dot.columns} columns; label ${k ? [k.left, k.top, k.right, k.bottom].map((v) => v.toFixed(1)).join(", ") : "none"}${meets ? " (meets the dot)" : ""}; ${differ.length} of ${points.length} points differ, centre ${JSON.stringify(rgbAt(shot, [cx, cy]))}, bare ${JSON.stringify(centreBare)}`,
        );
        // The control: with the lettering hidden the dot's centre shows copper, so a miss below is
        // the label.
        expect(
          deltaE(centreBare, tokens.accent ?? []),
          `the control: the dot's centre paints copper (${JSON.stringify(centreBare)} against ${JSON.stringify(tokens.accent)}) with the lettering hidden ${where}`,
        ).toBeLessThan(10);
        expect
          .soft(
            differ.map(
              ([x, y]) =>
                `(${(x - cx).toFixed(0)}, ${(y - cy).toFixed(0)}) ${JSON.stringify(rgbAt(shot, [x, y]))} against ${JSON.stringify(rgbAt(bareShot, [x, y]))}`,
            ),
            `points of the copper dot (its centre and ${points.length - 1} within ${DOT_R - 1.5} px in the label's box) that paint otherwise than with the lettering hidden, ${where}`,
          )
          .toEqual([]);
        expect.soft(run.errors, `console errors ${where}`).toEqual([]);
      } finally {
        await run.close();
      }
    }
    note(test.info(), "W12", rows.join("; ") || "no width read");
  });
});

/** The copper dot's radius in CSS px: PENCIL.tip.dot across at every width (lib/hull-layouts.ts). */
const DOT_R = PENCIL.tip.dot / 2;

/**
 * The copper dot in a canvas-only image at DPR 1, composited over the film: its columns whose
 * copper stands at least 5 px tall (the copper run along the seam is 2 to 3 px tall and would pull
 * a centroid sternward; the dot is 8), the centre the middle of their x extent and of their
 * copper's y extent (Pixel's read, sprint 44).
 */
function copperDot(image: Image, accent: number[], ground: number[]) {
  const columns = new Map<number, number[]>();
  for (let y = 0; y < image.height; y++)
    for (let x = 0; x < image.width; x++) {
      const p = pixel(image, x, y);
      const a = (p[3] ?? 0) / 255;
      if (a < 0.02) continue;
      const rgb = [0, 1, 2].map(
        (c) => (p[c] ?? 0) * a + (ground[c] ?? 0) * (1 - a),
      );
      if (deltaE(rgb, accent) >= 10) continue;
      const ys = columns.get(x) ?? [];
      ys.push(y);
      columns.set(x, ys);
    }
  const tall = [...columns].filter(([, ys]) => ys.length >= 5);
  if (tall.length === 0) return { columns: 0, centre: null };
  const xs = tall.map(([x]) => x);
  const ys = tall.flatMap(([, list]) => list);
  const centre: [number, number] = [
    (Math.min(...xs) + Math.max(...xs) + 1) / 2,
    (Math.min(...ys) + Math.max(...ys) + 1) / 2,
  ];
  return { columns: tall.length, centre };
}

/**
 * P13's points: the dot's centre, and each whole-px point within its radius less 1.5 px (off its
 * antialiased edge) that lies in the label's box.
 */
function dotPoints(
  cx: number,
  cy: number,
  label: Box | null,
): [number, number][] {
  const out: [number, number][] = [[cx, cy]];
  if (!label) return out;
  const inner = DOT_R - 1.5;
  for (let dx = -Math.floor(inner); dx <= inner; dx++)
    for (let dy = -Math.floor(inner); dy <= inner; dy++) {
      if ((dx === 0 && dy === 0) || dx * dx + dy * dy > inner * inner) continue;
      const [x, y] = [cx + dx, cy + dy];
      if (
        x >= label.left &&
        x <= label.right &&
        y >= label.top &&
        y <= label.bottom
      )
        out.push([x, y]);
    }
  return out;
}

// ---------------------------------------------------------------------------------------------

/**
 * W9's reads: the narrow drawing's planks and lettering against its box, the viewport and clips.
 * Since sprint 126 (Lb2, .crew/sprint/126/contract.md, "Kept checks this moves") the band crops the
 * 1.5x hull by design: the lettering and the frame's seat (`seat`) are held whole as every plank
 * was, every other plank may be cut by [data-plan]'s own clip and nothing else, and `whole` lists the
 * planks wholly inside [data-plan] and the viewport, clipped by nothing, for the two ends' read.
 * Since sprint 132 a plank is read as painted: its box cut by its hull clip-path's box (`painted`).
 */
function drawingReads(page: Page, shown: string, seat: string) {
  return page.evaluate(
    ({ plan, lettering, shown, seat }) => {
      const visible = (el: Element) => {
        const r = el.getBoundingClientRect();
        return el.getClientRects().length > 0 && (r.width > 0 || r.height > 0);
      };
      const edgesOf = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      };
      type E = ReturnType<typeof edgesOf>;
      // A plank as painted: its box cut by the box of the hull's clip-path on it or an ancestor
      // (Forge's read on 87ba1b4, sprint 132: plank 0.0's rectangle, "M20 30H104.2V54H20Z", runs
      // 1.7 px above the band's top at 390 x 844, but the hull's clip, plan-narrow-hull on its g,
      // paints it from 434.1, 15 px under it; every top-row plank's rectangle does, and W9 met it
      // once the newest seat was 0.0). The clip's shapes are read in the referencing element's user
      // space (clipPathUnits userSpaceOnUse) and taken to the window by its screen matrix.
      const painted = (el: Element): E => {
        const e = edgesOf(el);
        for (let a: Element | null = el; a && a !== host; a = a.parentElement) {
          const ref =
            a.getAttribute("clip-path") ?? getComputedStyle(a).clipPath;
          const id = /url\(\s*["']?#([^)"']+)/.exec(ref ?? "")?.[1];
          const clip = id ? document.getElementById(id) : null;
          if (!clip || !(a instanceof SVGGraphicsElement)) continue;
          const m = a.getScreenCTM();
          if (!m) continue;
          const xs: number[] = [];
          const ys: number[] = [];
          for (const c of clip.children) {
            if (!(c instanceof SVGGraphicsElement)) continue;
            const b = c.getBBox();
            for (const [x, y] of [
              [b.x, b.y],
              [b.x + b.width, b.y],
              [b.x, b.y + b.height],
              [b.x + b.width, b.y + b.height],
            ] as const) {
              const q = new DOMPoint(x, y).matrixTransform(m);
              xs.push(q.x);
              ys.push(q.y);
            }
          }
          if (xs.length === 0) continue;
          e.left = Math.max(e.left, Math.min(...xs));
          e.top = Math.max(e.top, Math.min(...ys));
          e.right = Math.min(e.right, Math.max(...xs));
          e.bottom = Math.min(e.bottom, Math.max(...ys));
        }
        return e;
      };
      const inside = (a: E, b: E) =>
        a.left >= b.left - 0.5 &&
        a.top >= b.top - 0.5 &&
        a.right <= b.right + 0.5 &&
        a.bottom <= b.bottom + 0.5;
      const host = document.querySelector(plan);
      const drawing = document.querySelector(shown);
      if (!host || !drawing) return null;
      const hostBox = edgesOf(host);
      const view = {
        left: 0,
        top: 0,
        right: document.documentElement.clientWidth,
        bottom: innerHeight,
      };
      const planks = [...host.querySelectorAll("[data-plank]")].filter(visible);
      const texts = [...document.querySelectorAll(lettering)].filter(visible);
      const name = (el: Element) =>
        el.hasAttribute("data-plank")
          ? `plank ${el.getAttribute("data-plank")}`
          : `lettering "${(el.textContent ?? "").trim()}"`;
      const cut: string[] = [];
      const whole: string[] = [];
      for (const el of [...planks, ...texts]) {
        const e = el.hasAttribute("data-plank") ? painted(el) : edgesOf(el);
        // Held whole: the lettering and the frame's seat. Any other plank the band may crop.
        const held =
          !el.hasAttribute("data-plank") ||
          el.getAttribute("data-plank") === seat;
        const reasons: string[] = [];
        if (!inside(e, hostBox))
          reasons.push(`${name(el)} outside [data-plan]`);
        if (!inside(e, view)) reasons.push(`${name(el)} outside the viewport`);
        // Anything that clips (overflow other than visible) between it and the body holds it whole;
        // only [data-plan]'s own clip may cut a plank the frame doesn't keep.
        for (
          let a = el.parentElement;
          a && a !== document.body;
          a = a.parentElement
        ) {
          const s = getComputedStyle(a);
          if (s.overflowX === "visible" && s.overflowY === "visible") continue;
          if (inside(e, edgesOf(a))) continue;
          const why = `${name(el)} clipped by <${a.tagName.toLowerCase()}> (overflow ${s.overflowX} ${s.overflowY})`;
          if (held || a !== host) cut.push(why);
          else reasons.push(why);
        }
        if (held) cut.push(...reasons);
        // Whole at this end: sideways inside [data-plan] and the window, as the crop is sideways (a
        // deck plank's unclipped box runs above the sheer, which the hull's clip-path cuts, as before).
        if (
          el.hasAttribute("data-plank") &&
          e.left >= Math.max(hostBox.left, view.left) - 0.5 &&
          e.right <= Math.min(hostBox.right, view.right) + 0.5
        )
          whole.push(el.getAttribute("data-plank") ?? "");
      }
      const d = drawing.getBoundingClientRect();
      return {
        planks: planks.length,
        texts: texts.length,
        cut,
        whole,
        seats: planks.map((el) => el.getAttribute("data-plank") ?? ""),
        height: d.height,
        hostHeight: hostBox.bottom - hostBox.top,
      };
    },
    { plan: PLAN, lettering: LETTERING, shown, seat },
  );
}

test("W9 the narrow drawing is whole: at every window below 768 the contract names, WebGL refused, every shown lettering span and the frame's seat's plank (the newest record's) lie inside [data-plan]'s box and the viewport (at 320 x 568 with the strip scrolled into view, since sprint 92), clipped by no overflow, every other shown [data-plan] [data-plank] is cut by [data-plan]'s own clip and nothing else, and with the band scrolled to each end in turn every plank is wholly inside at one of them (since sprint 126, Lb2: the crop cuts planks by design, so \"whole\" moves from the frame to the hull's two ends), and the shown drawing is at least Iris's floor tall (reported per window); on Full at 390 x 664, DPR 1 and 3, frame 1 registers on .plan-narrow within B3.1's bounds (1.5 CSS px at DPR 1, 1.0 with the canvas at its 1.5 cap). E2, it says what it is (Ea, .crew/sprint/100/first-contract.md): at 1440 x 900, 1366 x 625 and 1024 x 768 one [data-ship-key], outside [data-plan], wholly in the first window, its column at x 41 (since sprint 124, La, in the wide band form, and on the week key's column in the column and split forms, the keel's words under the keel in each until Vb), reading The Theseus is this site. (13 px, 600, ink), then His AI crew rebuilds it a plank a sprint, each numbered for its sprint. Since <date> it has replaced <count> of the <total>. (13 px, --muted; since Fa, sprint 106, the dated sentence by the oracle's rule, where until then it read Each plank is numbered for its sprint; of N laid, the newest K are aboard.), and, since Vb (sprint 133), rule 1's words ([data-keel-words], 16 px, plain text, no link) where Keel: his rules (13 px, 600) stood before; at every pinned window below 1024, no p[data-crew-line] on / since Ha (sprint 118) but one p[data-plank-strip] in its place in main > header after [data-notes] (S5 reads its words and sizes), 6 px under the band's box (0.5 px) at every width below 1024 (below 768 since Fa, sprint 106, where the ship stands between them; from 768 since Hb2, sprint 120, until then 6 px under the shown notes), wholly in the first window, and [data-ship-key] not on the strip (the strip carries no caption); from 1024 the plank's strip hidden; on /read one p[data-crew-line], reading Rebuilt in public by his AI crew, a plank a sprint., after its [data-notes], with scripts on and off and in print; and /crew's td.crew-line keeps main's padding, size, line height and colour at 1440 x 900 and 390 x 844 (Atlas's decision 6: the class clash)", async ({
  page,
  browser,
}) => {
  test.setTimeout(240_000);
  await page.context().addInitScript(refuseWebGl);
  const heights: string[] = [];
  for (const [width, height] of PHONES) {
    await openHome(page, width, height);
    const where = `at ${at(width, height)}, WebGL refused`;
    const shown = drawingAt(width);
    // Sprint 92 (Ua, U3; .crew/sprint/92/decisions.md): at 320 x 568 the strip follows the contact
    // links, which take the first window, and can't also fit above the fold without breaking this
    // floor or W10's clearance; so there, and only there, "inside the viewport" is read with the
    // strip scrolled into view. "Inside [data-plan]'s box" and every other window hold unedited.
    if (at(width, height) === STRIP_SCROLLED)
      await page.evaluate((plan) => {
        document.querySelector(plan)?.scrollIntoView({ block: "end" });
      }, PLAN);
    // Sprint 126: the frame's seat is the newest record's on the default server (feed down).
    const read = await drawingReads(page, shown, NEWEST_SEAT);
    expect(read, `[data-plan] and ${shown} ${where}`).not.toBeNull();
    if (!read) continue;
    // Sprint 126: "whole" moves from the frame to the hull's two ends. With the band scrolled to
    // each end in turn, every plank lies wholly inside [data-plan] and the viewport at one of them.
    const ends = new Set<string>();
    for (const side of ["left", "right"] as const) {
      await scrollBandTo(page, side);
      await pause(100);
      for (const seat of (await drawingReads(page, shown, NEWEST_SEAT))
        ?.whole ?? [])
        ends.add(seat);
    }
    await scrollBandTo(page, 0);
    expect
      .soft(
        read.seats.filter((seat) => !ends.has(seat)),
        `planks wholly inside at neither end of the band ${where}`,
      )
      .toEqual([]);
    // Without planks or lettering on the page, "inside" is true of anything.
    expect.soft(read.planks, `shown planks ${where}`).toBeGreaterThan(0);
    expect.soft(read.texts, `shown ${LETTERING} ${where}`).toBeGreaterThan(0);
    expect
      .soft(read.cut, `the drawing's parts cut or outside ${where}`)
      .toEqual([]);
    expect
      .soft(
        read.height,
        `${shown}'s height (px) ${where}, Iris's floor ${NARROW_FLOOR_PX}`,
      )
      .toBeGreaterThanOrEqual(NARROW_FLOOR_PX);
    heights.push(
      `${at(width, height)}: ${shown} ${read.height.toFixed(1)} (${PLAN} ${read.hostHeight.toFixed(1)})`,
    );
  }
  note(test.info(), "drawing height", heights.join("; "));

  // E2: the caption from 1024, the crew line below it, and /read's line.
  await saysWhatItIs(page, browser);

  for (const dpr of [1, 3]) {
    const where = `390 x 664 at DPR ${dpr}`;
    // Below 768 the canvas is capped at 1.5 (B3.1), so DPR 3 draws as B3.1's DPR 2 at 390 did.
    const bound = dpr === 1 ? 1.5 : 1.0;
    const run = await openModel(browser, {
      width: 390,
      height: 664,
      dpr,
      clock: true,
    });
    try {
      await run.goto();
      const state = await run.until(SHOWN, 4, FIRST);
      expect(state, `[data-model] held at landed on the clock, ${where}`).toBe(
        "landed",
      );
      const r = await registration(run.page, 390, dpr);
      expect(r, `the shown drawing and its profile, ${where}`).not.toBeNull();
      if (r) {
        note(
          test.info(),
          "registration",
          `${where} on ${drawingAt(390)} ${JSON.stringify(r.clip)}: Hausdorff ${r.max.toFixed(2)} CSS px (p99 ${r.p99.toFixed(2)}), bound ${bound}. SwiftShader.`,
        );
        expect
          .soft(r.a, `the drawing's silhouette edge, ${where}`)
          .toBeGreaterThan(0);
        expect
          .soft(r.b, `the model's silhouette edge, ${where}`)
          .toBeGreaterThan(0);
        expect
          .soft(r.max, `frame 1 on .ln-outline (Hausdorff, CSS px), ${where}`)
          .toBeLessThanOrEqual(bound);
      }
      expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
    } finally {
      await run.close();
    }
  }
});

/**
 * /crew's td.crew-line on main (dd70259, the default server): padding, font size, line height and
 * colour, as computed, by width.
 */
const CREW_TABLE_LINE: Record<number, string> = {
  1440: "11px 0px / 16.9997px / 22.9496px / rgb(17, 28, 34)",
  390: "11px 0px / 16.0001px / 21.6001px / rgb(17, 28, 34)",
};

/** E2's windows from 1024, where the caption shows. */
const CAPTION_WINDOWS = [
  [1440, 900],
  [1366, 625],
  [1024, 768],
] as const;

/** E2 on /: the caption and, since Vb, rule 1's words from 1024, the crew line at every pinned window; then /read's line. */
async function saysWhatItIs(page: Page, browser: Browser) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const ship = shipOf();
  for (const [width, height] of CAPTION_WINDOWS) {
    const where = `at ${at(width, height)}, WebGL refused`;
    await openHome(page, width, height);
    // Sprint 132 (Va): the caption's words by the band's form, as shown (VA8).
    const form = await bandForm(page);
    const [title, body] = ship.captionAt(form);
    const key = await shipKeyRead(page, {
      title,
      body,
      head: KEY_HEAD,
      keel: RULE_ONE,
    });
    expect.soft(key.count, `${SHIP_KEY} elements ${where}`).toBe(1);
    expect.soft(key.inPlan, `${SHIP_KEY} inside ${PLAN} ${where}`).toBe(false);
    expect.soft(key.shown, `${SHIP_KEY} shown ${where}`).toBe(true);
    expect
      .soft(
        key.box !== null &&
          key.box.top >= 0 &&
          key.box.left >= 0 &&
          key.box.bottom <= height &&
          key.box.right <= width,
        `${SHIP_KEY} wholly in the first window ${where}: ${JSON.stringify(key.box)}`,
      )
      .toBe(true);
    // [data-ship-key] is laid on the band (inset 0), so its box can't overflow; its rows can (Lens's
    // third review): the last week row ends above the band's foot.
    const foot = await keyFoot(page);
    expect
      .soft(
        foot.week !== null &&
          foot.band !== null &&
          foot.week <= foot.band + 0.5,
        `the key's last week row ends above the band's foot ${where}: ${JSON.stringify(foot)}`,
      )
      .toBe(true);
    const parts = { title: key.title, body: key.body };
    for (const [name, part] of Object.entries(parts)) {
      expect.soft(part, `the caption's ${name} ${where}`).not.toBeNull();
      if (!part) continue;
      expect.soft(part.fontSize, `the ${name}'s size ${where}`).toBe(13);
      expect.soft(part.shown, `the ${name} shown ${where}`).toBe(true);
    }
    // Sprint 124 (La, .crew/sprint/124/contract.md, settlement 4): the same words and sizes, each
    // part placed by its band form (check 3, FS3 in e2e/full-size.spec.ts). The caption's title
    // and sentence start on one column: the text edge, x 41, in the wide form, as before; the week
    // key's column (its head's left) in the column and split forms. "Keel: his rules" hangs under
    // the keel's lowest point in every form (Iris's direction.md, "The keel's words"), never in the
    // caption's column, so its place is FS3's (inside the band, clear of the hull and the numbers).
    const placed = await page.evaluate(() => {
      const wide = document.querySelector("main [data-plan] > .plan-wide");
      const range = document.createRange();
      const head = document.querySelector("main [data-ship-key] .band-head");
      if (head) range.selectNodeContents(head);
      const rects = head ? [...range.getClientRects()] : [];
      return {
        form: wide
          ? getComputedStyle(wide).getPropertyValue("--band-form").trim()
          : "",
        head: rects.length ? Math.min(...rects.map((r) => r.left)) : Number.NaN,
      };
    });
    const column = placed.form === "wide" ? 41 : placed.head;
    const left = Math.min(
      ...[key.title, key.body].flatMap((part) => (part ? [part.box.left] : [])),
    );
    expect
      .soft(
        Math.abs(left - column),
        `the caption's column at x ${column.toFixed(1)} (${placed.form}: ${placed.form === "wide" ? "the text edge" : "the week key's column"}) ${where}: ${left}`,
      )
      .toBeLessThanOrEqual(1);
    expect.soft(key.title?.fontWeight, `the title's weight ${where}`).toBe(600);
    expect
      .soft(key.title?.color, `the title in ink ${where}`)
      .toBe(key.tokens.ink);
    // Sprint 132 (Va): the body's muted words are the wide form's clause; in the column and split
    // forms the body is the since sentence alone, in ink (F5 reads its colour), so this reads the
    // paragraph's own colour, which the clause takes.
    expect
      .soft(key.bodyParagraph?.color, `the body in --muted ${where} (${form})`)
      .toBe(key.tokens.muted);
    expect
      .soft(key.order.bodyAfterTitle, `the body after the title ${where}`)
      .toBe(true);
    // Sprint 133 (Vb, .crew/sprint/133/contract.md VB4): "Keel: his rules" (13 px, 600) left /;
    // from 1024 rule 1's words say what the keel is, 16 px in its wide and foot forms, plain text.
    const rule = (await keelWordsRead(page)).words.find((w) => w.shown);
    expect.soft(rule?.text, `rule 1's words shown ${where}`).toBe(RULE_ONE);
    expect.soft(rule?.size, `rule 1's size ${where}`).toBe(16);
    expect.soft(rule?.link, `rule 1's words in a link ${where}`).toBe(false);
  }

  // Since Ha (sprint 118, .crew/sprint/118/interface.md) / has no crew line: below 1024 the plank's
  // strip, p[data-plank-strip], stands in its place, and S5 (home-plank.spec.ts) reads its words,
  // sizes and lines. This keeps E2's place for it: after the notes, 6 px under the band's box below
  // 768 and under the notes from 768, wholly in the first window, the ship key off the strip; from
  // 1024 hidden. /read keeps its crew line, read below.
  const lines: string[] = [];
  for (const [width, height] of PINNED) {
    const where = `at ${at(width, height)}, WebGL refused`;
    await openHome(page, width, height);
    const line = await stripRead(page);
    const notesBottom = await page.evaluate(() => {
      const notes = [
        ...document.querySelectorAll("main > header [data-notes]"),
      ].find((el) => el.getClientRects().length > 0);
      return notes ? notes.getBoundingClientRect().bottom : null;
    });
    lines.push(
      `${at(width, height)}: ${line.shown ? `${line.box?.top.toFixed(1)} to ${line.box?.bottom.toFixed(1)}, notes ${notesBottom?.toFixed(1) ?? "none"}` : "hidden"}`,
    );
    expect.soft(line.crewLine, `${CREW_LINE} elements on / ${where}`).toBe(0);
    expect.soft(line.count, `${STRIP} elements on / ${where}`).toBe(1);
    expect
      .soft(line.place?.inHeader, `${STRIP} in main > header ${where}`)
      .toBe(true);
    if (width >= CAPTION_FROM) {
      expect.soft(line.shown, `${STRIP} hidden ${where}`).toBe(false);
      continue;
    }
    const strip = await shipKeyRead(page, {
      title: CAPTION_TITLE,
      body: "",
      head: "",
      keel: "",
    });
    const onStrip =
      strip.shown &&
      strip.box !== null &&
      strip.plan !== null &&
      strip.box.left < strip.plan.right &&
      strip.box.right > strip.plan.left &&
      strip.box.top < strip.plan.bottom &&
      strip.box.bottom > strip.plan.top;
    expect
      .soft(
        onStrip,
        `${SHIP_KEY} on the strip below 1024 (the strip carries no caption) ${where}: ${JSON.stringify(strip.box)}`,
      )
      .toBe(false);
    expect.soft(line.shown, `${STRIP} shown ${where}`).toBe(true);
    expect
      .soft(line.place?.after, `${STRIP} after [data-notes] ${where}`)
      .toBe(true);
    // Sprint 106 (Fa, Iris's call 1): below 768 the ship stands between the notes and the crew
    // line's place, so there the strip stands under the band's box. Sprint 120 (Hb2, Iris's
    // direction 2 and the contract's rule 3): from 768 to 1023 too, so the band's box at every
    // width below 1024 (until then the strip stood 6 px under the shown notes there, as the line had).
    const band = await page.evaluate(
      () =>
        document.querySelector("main > [data-plan]")?.getBoundingClientRect()
          .bottom ?? null,
    );
    expect
      .soft(
        band !== null &&
          line.box !== null &&
          Math.abs(line.box.top - band - 6) <= 0.5,
        `${STRIP} 6 px under the band's box ${where} (top ${line.box?.top}, band's foot ${band}; notes' foot ${notesBottom})`,
      )
      .toBe(true);
    // Sprint 120 (Hb2, Z2; Iris's direction B): under the band at 792 x 575 (and 800 x 600) the
    // strip ends past the first window's foot by design, so there it is read in the page's width
    // only; Z2 (X4) holds it in the first window at every other window from 768 to 1023.
    const below = width === 792 && height === 575;
    expect
      .soft(
        line.box !== null &&
          line.box.top >= 0 &&
          (below || line.box.bottom <= height) &&
          line.box.right <= width,
        `${STRIP} wholly in the first window${below ? "'s width (under the band, past its foot, by Iris's direction B)" : ""} ${where}: ${JSON.stringify(line.box)}`,
      )
      .toBe(true);
  }
  note(test.info(), "the strip", lines.join("; "));

  // /crew's td.crew-line keeps main's style: Ea's first crew line took its class and leaked into it.
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/crew");
    const cells = await page.evaluate(() =>
      [...document.querySelectorAll("td.crew-line")].map((el) => {
        const cs = getComputedStyle(el);
        return [cs.padding, cs.fontSize, cs.lineHeight, cs.color].join(" / ");
      }),
    );
    const was = CREW_TABLE_LINE[width];
    expect
      .soft(cells.length, `/crew's td.crew-line cells at ${at(width, height)}`)
      .toBeGreaterThan(0);
    expect
      .soft(
        cells.filter((c) => c !== was),
        `/crew's td.crew-line unlike main's (${was}) at ${at(width, height)}`,
      )
      .toEqual([]);
  }

  // /read: the same line after its notes, with scripts on and off, and in print.
  for (const scripts of [true, false]) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      javaScriptEnabled: scripts,
    });
    const reader = await context.newPage();
    try {
      await reader.goto("/read");
      for (const media of ["screen", "print"] as const) {
        await reader.emulateMedia({ media });
        const where = `on /read at 390 x 844, scripts ${scripts ? "on" : "off"}, ${media}`;
        const line = await crewLineRead(reader, "main header");
        expect
          .soft(line.inScope, `${CREW_LINE} in /read's header ${where}`)
          .toBe(1);
        expect
          .soft(line.text, `${CREW_LINE}'s words ${where}`)
          .toBe(CREW_LINE_WORDS);
        expect.soft(line.shown, `${CREW_LINE} shown ${where}`).toBe(true);
        expect
          .soft(line.afterNotes, `${CREW_LINE} after [data-notes] ${where}`)
          .toBe(true);
      }
    } finally {
      await context.close();
    }
  }
}

// ---------------------------------------------------------------------------------------------

test("W10 the control: on / at every window below 768 the contract names (WebGL refused), one [data-motion] slot shown, placed as Iris places it (in main between the title block and the particulars, since sprint 93), holding one group named Motion with Full, Calm and Off in order, each a 44 px target wholly inside the viewport where it sits; the hidden slot's buttons take no focus; the drawing's ink stays 4 px clear of the three buttons' boxes and 2 px clear of Read as page's visible ink, and no interactive element in [data-plan] meets a foot target's box. U14, Tab matches the eye below 768 (WebGL allowed, so Full and Calm are enabled): at 390 x 664 and 320 x 568 Tab from the first contact link goes the contact links, Read as page, Full, Calm, Off, the key plan's links, then the Log link; at 768 x 1024, 1024 x 768 and 1440 x 900 the contact links, the key plan's links, then the Log link (since sprint 120, the strip's door between the contact links and the key plan's at 768 x 1024). E1, every plank a sprint in the 2D (Ea, .crew/sprint/100/first-contract.md): on the default server and the live, open and resting fixtures and sprint 999, WebGL refused, every shown drawing seats 22 path[data-plank]s with data-sprint the oracle's seatPlanks (the pencil on its seat), and from 768 (1440 x 900) letters every one of them with its number once, nothing else lettered as a number; below 768 (390 x 664) it letters only the newest merged plank and the pencil (Atlas's call, .crew/sprint/101/decisions.md, 2), the newest quiet where it shares the pencil's pocket (sprint 126, direction.md 3); in live the pencil keeps its number and a shown [data-tip]; Iris's lettering rule on the default server at 1440 x 900, 1366 x 625, 1024 x 768, 390 x 664 and 320 x 568: each number 13 px on the phone's drawing and 16 px from 768 (sprint 125, check 1), inside its plank where its digits' box fits with 3 px of air, otherwise led out on a leader to its plank, below the hull where the plank meets the underside and else left of its stern end, no number meeting another or a station figure, and no leader crossing the hull outside its own plank", async ({
  page,
  browser,
  crew,
}) => {
  test.setTimeout(420_000);
  // E1's sites start first, together, so their waits overlap the phone reads.
  const sites = process.env.PLAYWRIGHT_BASE_URL ? null : shipSites(crew);
  await page.context().addInitScript(refuseWebGl);
  for (const [width, height] of PHONES) {
    const where = `at ${at(width, height)}`;
    await openHome(page, width, height);
    await page
      .waitForFunction(
        (slot) =>
          [...document.querySelectorAll(slot)].some(
            (el) =>
              el.getClientRects().length > 0 &&
              el.querySelectorAll("button").length === 3,
          ),
        MOTION,
        { timeout: 5000 },
      )
      .catch(() => undefined);
    const placed = await page.evaluate(
      ({ slot, group, place }) => {
        const slots = [...document.querySelectorAll(slot)];
        const shown = slots.filter((el) => el.getClientRects().length > 0);
        const el = shown[0];
        const follows = (
          a: Element | null | undefined,
          b: Element | null | undefined,
        ) =>
          Boolean(
            a &&
              b &&
              a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING,
          );
        const focusable = slots
          .filter((s) => s !== el)
          .flatMap((s) => [...s.querySelectorAll("button")])
          .filter((b) => {
            b.focus();
            const took = document.activeElement === b;
            b.blur();
            return took;
          })
          .map((b) => (b.textContent ?? "").trim());
        // Where it sits: brought into view as a visitor scrolls to it, then read.
        el?.querySelector(group)?.scrollIntoView({ block: "nearest" });
        const cw = document.documentElement.clientWidth;
        const ch = innerHeight;
        return {
          slots: slots.length,
          shown: shown.length,
          after: follows(document.querySelector(place.after), el),
          before: follows(el, document.querySelector(place.before)),
          groups: el?.querySelectorAll(group).length ?? 0,
          focusable,
          targets: [...(el?.querySelectorAll(`${group} button`) ?? [])].map(
            (b) => {
              const r = b.getBoundingClientRect();
              return {
                text: (b.textContent ?? "").trim(),
                width: +r.width.toFixed(2),
                height: +r.height.toFixed(2),
                inside:
                  r.left >= -0.5 &&
                  r.top >= -0.5 &&
                  r.right <= cw + 0.5 &&
                  r.bottom <= ch + 0.5,
                top: +(r.top + scrollY).toFixed(1),
              };
            },
          ),
        };
      },
      { slot: MOTION, group: NAMED, place: CONTROL_PLACE },
    );
    expect
      .soft(
        [placed.slots, placed.shown],
        `[data-motion] slots in the page and shown ${where}`,
      )
      .toEqual([2, 1]);
    expect
      .soft(
        { after: placed.after, before: placed.before },
        `the shown slot ${CONTROL_PLACE.words} ${where}`,
      )
      .toEqual({ after: true, before: true });
    expect
      .soft(placed.groups, `named groups in the shown slot ${where}`)
      .toBe(1);
    await expect
      .soft(
        page.getByRole("group", { name: "Motion", exact: true }),
        `a group named Motion ${where}`,
      )
      .toHaveCount(1);
    expect
      .soft(
        placed.targets.map((t) => t.text),
        `the group's buttons, in order ${where}`,
      )
      .toEqual([...MODES]);
    expect
      .soft(
        placed.targets
          .filter((t) => t.width < 44 - 0.05 || t.height < 44 - 0.05)
          .map((t) => `${t.text} ${t.width} x ${t.height}`),
        `motion buttons smaller than 44 x 44 px ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        placed.targets.filter((t) => !t.inside).map((t) => t.text),
        `motion buttons not wholly inside the viewport where they sit ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        placed.focusable,
        `buttons in the hidden slot that take focus ${where}`,
      )
      .toEqual([]);
    const row = await rowClear(page);
    expect
      .soft(row.targets, `the foot row's shown targets ${where}`)
      .toBeGreaterThan(0);
    expect
      .soft(
        row.inked,
        `the drawing's ink within ${BUTTON_CLEAR} px of a button's box or ${INK_CLEAR} px of a link's visible ink in the foot row ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        row.meets,
        `interactive elements in [data-plan] (${row.interactive}) whose boxes meet a foot target's ${where}`,
      )
      .toEqual([]);
    note(
      test.info(),
      "control",
      `${where}: buttons' page top ${placed.targets.map((t) => t.top).join(", ")}`,
    );
  }

  // U14: Tab matches the eye below 768; nothing changes from 768. With WebGL allowed: refused,
  // Full and Calm are disabled and only Off is a stop (components/model.tsx; Forge, sprint 93).
  const tabs = await browser.newContext();
  const walker = await tabs.newPage();
  for (const [width, height] of TAB_WINDOWS) {
    const where = `at ${at(width, height)}, WebGL allowed`;
    await openHome(walker, width, height);
    await motionReady(walker);
    const walk = await tabWalk(walker);
    expect
      .soft(
        walk.seen,
        `Tab from the first contact link to the Log link ${where}`,
      )
      .toEqual([
        ...walk.contact,
        ...(width < 768 ? ["Read as page", ...MODES] : []),
        // Sprint 120 (Hb2, rule 4): from 768 to 1023 the strip's door, after the contact links and
        // before the key plan's, its href read below.
        ...(width >= 768 && width < 1024 ? [expect.any(String)] : []),
        ...walk.block,
        // Sprint 119 (Hb1, X5; decisions.md 4): from 1024 the door to the shown plank's face, its
        // words Forge's, its href read below.
        ...(width >= 1024 ? [expect.any(String)] : []),
        "All in the Log",
      ]);
    if (width >= 1024)
      expect
        .soft(walk.hrefs.at(-2), `the door before the Log link ${where}`)
        .toMatch(/^#\d+$/);
    if (width >= 768 && width < 1024)
      expect
        .soft(
          walk.hrefs[walk.contact.length],
          `the door after the contact links ${where}`,
        )
        .toMatch(/^#\d+$/);
  }
  await tabs.close();

  // E1: every plank a sprint, in every state (the 2D).
  const states: ShipState[] = [
    {
      base: "",
      where: "the default server (down)",
      layer: layerFor(null, null),
      live: false,
    },
  ];
  if (sites) {
    for (const reached of await Promise.all(sites)) {
      test.info().annotations.push({
        type: "ship-site",
        description: `${reached.where}: / ${reached.seen} after ${reached.ms} ms`,
      });
      expect
        .soft(reached.seen, `${reached.where} shows its state on /`)
        .toBe(reached.want);
      states.push(reached);
    }
  } else {
    note(
      test.info(),
      "E1",
      "PLAYWRIGHT_BASE_URL is set: the fixture states need this checkout's build (B4.22's harness); the default server's pass ran",
    );
  }
  for (const state of states) await everyPlank(page, state);
  // Iris's lettering rule, on the default server at the canvas's windows.
  const seats = seatNumbers(layerFor(null, null));
  for (const [width, height] of LETTERING_WINDOWS) {
    await openHome(page, width, height);
    await beatsDone(page);
    const read = await letteringRead(page, seats);
    note(
      test.info(),
      "E1 lettering",
      `${at(width, height)} ${read.view}: ${read.numbers
        .map(
          (n) =>
            `${n.text}@${n.seat} ${n.fits ? "in" : n.below ? "below" : n.astern ? "astern" : "out"}${n.leader ? "+leader" : ""}`,
        )
        .join(", ")}`,
    );
    expect
      .soft(read.numbers.length, `plank numbers shown at ${at(width, height)}`)
      .toBeGreaterThan(0);
    // Sprint 126 (Lb2): below 768 Iris's phone rule (direction.md 3, phonePlace) replaces the
    // lettering rule the wide drawing keeps: no tier, a pocket or the plank, so letteringBreaks'
    // "on its plank with 3 px of air, else led out below or astern" is read from 768 only.
    expect
      .soft(
        width < 768 ? [] : letteringBreaks(read),
        `Iris's lettering rule at ${at(width, height)}, WebGL refused`,
      )
      .toEqual([]);
    // Below 768 the newest's place by Iris's phone rule (the phone's place test reads every seat as
    // the newest).
    if (width < 768) {
      const newest = MERGED.at(-1);
      const seat = ORDER[(MERGED.length - 1) % ORDER.length] ?? "";
      expect
        .soft(
          (await phonePlace(page, seat, newest?.sprint ?? Number.NaN)).broken,
          `the newest's place on the phone at ${at(width, height)}, WebGL refused`,
        )
        .toEqual([]);
    }
  }
});

/**
 * The phone's place, Iris's ruling on Lens's review (sprint 101, .crew/sprint/101/decisions.md):
 * with each of the 22 seats in turn as the newest merged plank, at 390 x 664 and 320 x 568, in Off
 * and in Full at rest. The records are those that stood when that seat took the newest plank (the
 * last 22 merges, each the newest of the records up to it), drawn by the sheet's own LinesPlan and
 * laid into `/`'s [data-plan] on a page loaded in Off; Full is pressed after, so the chunk lofts
 * that drawing. The guard: today's records draw exactly what `/` serves.
 */
test("E1 the phone's place, every seat as the newest: at 390 x 664 and 320 x 568, in Off and in Full at rest, with each of the 22 seats as the newest merged plank (its band laid with its data-frame), the band as tall for every seat, and by Iris's phone rule (since sprint 126, Lb2, .crew/sprint/126/direction.md 3, read as properties by Atlas's call; until then the tier's: one box top for every seat, a vertical leader or one at 45 to 75 degrees): the number shown once, inside [data-plan]'s box, with no tier (plan-end), station figure or maker's mark, meeting no other number; 0.0, 1.0, 2.0, 3.0, 4.0, 5.0, 5.1, 6.0 and 6.1 led out to a pocket, the box 4 px off the outline and the band's foot, on one straight leader from a dot on its own plank's face 4 px from its butts, at most 80 px steep or 100 px flat (within 15 degrees of horizontal, then 6 px over the band's foot along its run), crossing the outline at 15 degrees or more (6.1 at 11), within 3 px of it for 6 px at most outside that crossing, and 2 px off every butt and other number; every other seat on its plank, its centre on its face or within 2 px and its top and bottom edges 2 px inside the outline, with no leader; in Full the chunk's leaders and dots against the painted hull (the box's centre and edges on it for an on-plank seat; a pocket's box 4 px clear of it, the dot on it, the same caps); and live, with the next sprint in pencil on the next seat, the pencil keeps the rule, and the newest keeps it too unless it gives way (hidden) to the pencil", async ({
  browser,
}) => {
  test.setTimeout(600_000);
  expect(
    MERGED.length,
    "merged records, for every seat as the newest",
  ).toBeGreaterThanOrEqual(ORDER.length);
  const last = MERGED.length - 1;
  const drawings = Array.from({ length: ORDER.length }, (_, j) => {
    const i = last - ORDER.length + 1 + j;
    const seats = seatsOf(MERGED.slice(0, i + 1));
    const newest = ORDER[i % ORDER.length] ?? "";
    const sprint = MERGED[i]?.sprint ?? Number.NaN;
    // Live, the next sprint in pencil on the next seat (Lens's nit on the third review): the pair
    // must leave the phone with no stern-end number either.
    const pencil: Pencil = {
      sprint: sprint + 1,
      seat: ORDER[(i + 1) % ORDER.length] ?? "",
      live: true,
      goal: null,
      drawn: "",
      checked: "",
      tested: "",
      approved: "",
    };
    // Since Eb (sprint 102) the sheet's planks carry their washes, by the records that stood then
    // (e2e/wash.ts's washesOf): passed as LinesPlan's `washes`, so today's records draw what `/`
    // serves. A variable, not a literal, so the prop type-checks before and after it lands.
    const washes = washesOf(MERGED.slice(0, i + 1));
    // Since Fc (sprint 108) / draws the planks laid since the base in a group of their own, with
    // their beats' hooks, from the sheet's replay (components/sheet.tsx passes shipKey's): passed
    // here as the oracle has it (e2e/moment.ts's replayOf; "original" is the prop's null), so
    // today's records still draw what / serves. Live, the pencil's seat never replays.
    const asProp = (r: OracleReplay | null) =>
      r && {
        into: r.in,
        out: r.out.map((o) => (o === "original" ? null : o)),
      };
    const records = MERGED.slice(0, i + 1);
    // Since Lb (sprint 125) / passes the makers' marks: each merged sprint with a Drawn list to
    // that list joined by ", " (components/sheet.tsx marksOf), here from the record (e2e/retros.ts),
    // so today's records still draw what / serves. In `props`, not a literal, so it type-checks
    // before and after the prop lands.
    const marks: ReadonlyMap<number, string> = new Map(
      records.flatMap((r) =>
        r.drawn.length > 0 ? [[r.sprint, r.drawn.join(", ")] as const] : [],
      ),
    );
    const props = {
      seats,
      newest,
      washes,
      marks,
      replay: asProp(replayOf(records)),
    };
    // Since Ha (sprint 118) / letters its newest plank's face inside [data-plan] and boxes that
    // plank's hull number (.crew/sprint/118/interface.md): passed as LinesPlan's `face`, its words
    // from the record by the oracle's cells (e2e/retros.ts), so today's records still draw what /
    // serves. The face shows from 1024, so the phone's reads below don't see it.
    const record = MERGED[i];
    const cells = record ? cellsOf(record) : null;
    const face = record &&
      cells && {
        state: "rest" as const,
        n: record.sprint,
        seat: newest,
        goal: record.goal,
        cells: [
          ["Drawn", cells.drawn],
          ["Checked", cells.checked],
          ["Tested", cells.tested],
        ] as const,
        merged: `Merged on ${record.ownersCall ? "his own call" : "the checks alone"}`,
        laid: record.merge ? new Date(record.merge.mergedAt) : null,
      };
    return {
      newest,
      seats: Object.fromEntries(seats),
      sprint,
      pencil,
      html: renderToStaticMarkup(createElement(LinesPlan, { ...props, face })),
      live: renderToStaticMarkup(
        createElement(LinesPlan, {
          ...props,
          pencil,
          replay: asProp(
            replayOf(records, null, { sprint: pencil.sprint, live: true }),
          ),
        }),
      ),
    };
  });
  for (const [width, height] of [
    [390, 664],
    [320, 568],
  ] as const) {
    const reads: Record<"Off" | "Full", Map<string, PhonePlace>> = {
      Off: new Map(),
      Full: new Map(),
    };
    const broken: string[] = [];
    for (const drawing of drawings) {
      const run = await openModel(browser, { width, height, stored: "off" });
      try {
        await run.goto();
        await run.page.evaluate(() => document.fonts.ready);
        // The guard reads the served drawing, before anything is laid over it.
        // Since sprint 126 the band frames by [data-plan]'s data-frame, so the whole element is
        // laid (phone-frame.ts layBand), its frame with it.
        const same = await layBand(run.page, drawing.html);
        await layBand(run.page, drawing.live);
        const live = `${drawing.newest} newest (${drawing.sprint}) with ${drawing.pencil.sprint} in pencil on ${drawing.pencil.seat}, Off at ${at(width, height)}`;
        // Live: the newest keeps its place unless it gives way to the pencil (its digits within 8 px
        // of the pencil's, or one pocket for both: direction.md 3), and the pencil keeps its rule.
        const yielded = await gaveWay(run.page, drawing.sprint);
        if (!yielded)
          for (const b of (
            await phonePlace(
              run.page,
              drawing.newest,
              drawing.sprint,
              false,
              frameOf(drawing.newest) === frameOf(drawing.pencil.seat),
            )
          ).broken)
            broken.push(`${live}: ${b}`);
        for (const b of (
          await phonePlace(run.page, drawing.pencil.seat, drawing.pencil.sprint)
        ).broken)
          broken.push(`${live}, the pencil: ${b}`);
        await layBand(run.page, drawing.html);
        if (drawing.sprint === MERGED[last]?.sprint)
          expect
            .soft(
              same,
              `today's records draw what / serves at ${at(width, height)}`,
            )
            .toBe(true);
        reads.Off.set(
          drawing.newest,
          await phonePlace(run.page, drawing.newest, drawing.sprint),
        );
        await run.page
          .getByRole("button", { name: "Full", exact: true })
          .click();
        // At rest after the replay (sprint 107): mid-replay the new planks' numbers wait for ink.
        const state = await restPlayed(run, [...REST], FIRST);
        // The band wholly in the window, so the canvas's coverage covers it.
        const origin = await run.page.evaluate(() => {
          const r = document
            .querySelector("main > [data-plan]")
            ?.getBoundingClientRect();
          if (r) scrollBy(0, Math.max(0, r.bottom + 2 - innerHeight));
          return scrollY;
        });
        await pause(300);
        const full = await phonePlace(
          run.page,
          drawing.newest,
          drawing.sprint,
          true,
        );
        const model = await modelCoverage(run.page, {
          x: 0,
          y: 0,
          width,
          height,
        });
        reads.Full.set(drawing.newest, {
          ...full,
          broken: [
            ...full.broken,
            ...fullBreaks(full, model.alpha, model.image.width, origin),
            ...(REST.includes(state)
              ? []
              : [`Full never came to rest (${state})`]),
          ],
        });
      } finally {
        await run.close();
      }
    }
    for (const mode of ["Off", "Full"] as const) {
      const where = `${mode} at ${at(width, height)}`;
      // Sprint 126 (Lb2): the tier's one height (every number's box top at seat 4.0's) retires with
      // the tier; the band's height still holds for every seat.
      const anchor = reads[mode].get("4.0");
      for (const [seat, read] of reads[mode]) {
        const who = `${seat} newest (${read.sprint}), ${where}`;
        for (const b of read.broken) broken.push(`${who}: ${b}`);
        if (!anchor) continue;
        if (!(Math.abs(read.band - anchor.band) <= 0.01))
          broken.push(
            `${who}: the band ${read.band.toFixed(2)} tall, seat 4.0's ${anchor.band.toFixed(2)}`,
          );
      }
      note(
        test.info(),
        "phone place",
        `${where}: ${[...reads[mode].values()].map((r) => `${r.seat} ${r.leader}`).join(", ")}`,
      );
    }
    expect
      .soft(broken, `every seat as the newest at ${at(width, height)}`)
      .toEqual([]);
  }
});

/** WCAG's contrast of two "rgb(r, g, b)" colours. */
function contrastOf(a: string, b: string) {
  const lum = (c: string) => {
    const [r = 0, g = 0, bl = 0] = (c.match(/[\d.]+/g) ?? []).map(Number);
    const lin = (v: number) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(bl);
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return ((x ?? 0) + 0.05) / ((y ?? 0) + 0.05);
}

/**
 * Each shown phone number's ink and the fill it stands on, as computed: its own background where it
 * has one (a chip, filled to its outline since sprint 126), else the film's (main's).
 */
function numberInks(page: Page) {
  return page.evaluate(() =>
    [
      ...document.querySelectorAll(
        "main > [data-plan] .plan-narrow > span.plan-plank",
      ),
    ]
      .filter(
        (s) =>
          s.getClientRects().length > 0 &&
          s.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          }),
      )
      .map((s) => {
        const cs = getComputedStyle(s);
        const own = cs.backgroundColor;
        const clear = /rgba\(.*,\s*0\)$/.test(own) || own === "transparent";
        return {
          text: (s.textContent ?? "").trim(),
          pocket: s.classList.contains("plan-dot"),
          ink: cs.color,
          fill: clear
            ? getComputedStyle(document.querySelector("main") ?? document.body)
                .backgroundColor
            : own,
        };
      }),
  );
}

/** The contrast floor for a number's digits against its own fill (WCAG 1.4.3, normal text). */
const NUMBER_CONTRAST = 4.5;

test(`E1 in dark, the phone's numbers read (Iris's review of a444a89, Forge's 041d2a9): at 390 x 664 and 320 x 568 in the dark scheme, in Off with WebGL refused and scripts off with each of the 22 seats as the newest at rest and live (E1's fixtures, the band laid with its frame), and in Full at rest on the default server, every shown phone number's ink against the fill it stands on (its chip's, filled with its plank's wash, or the film's for a pocket's) is at least ${NUMBER_CONTRAST}:1`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(420_000);
  const drawings = seatDrawings();
  const broken: string[] = [];
  const lines: string[] = [];
  for (const [width, height] of [
    [390, 664],
    [320, 568],
  ] as const) {
    for (const path of ["refused", "scripts off"] as const) {
      const run = await openModel(browser, {
        width,
        height,
        scheme: "dark",
        ...(path === "refused" ? { refuse: true } : { noScript: true }),
      });
      try {
        await run.goto();
        for (const d of drawings)
          for (const [html, what] of [
            [d.html, `${d.newest} newest (${d.sprint})`],
            [
              d.live,
              `${d.newest} newest with ${d.pencil.sprint} in pencil on ${d.pencil.seat}`,
            ],
          ] as const) {
            await layBand(run.page, html);
            for (const n of await numberInks(run.page)) {
              const c = contrastOf(n.ink, n.fill);
              if (c < NUMBER_CONTRAST)
                broken.push(
                  `${what}, ${path} at ${at(width, height)}: ${n.text}${n.pocket ? " (pocket)" : ""} ${n.ink} on ${n.fill}, ${c.toFixed(2)}:1`,
                );
            }
          }
      } finally {
        await run.close();
      }
    }
    const full = await openModel(browser, { width, height, scheme: "dark" });
    try {
      await full.goto();
      await restPlayed(full, [...REST], FIRST);
      for (const n of await numberInks(full.page)) {
        const c = contrastOf(n.ink, n.fill);
        lines.push(`Full at ${at(width, height)}: ${n.text} ${c.toFixed(2)}:1`);
        if (c < NUMBER_CONTRAST)
          broken.push(
            `Full at rest at ${at(width, height)}: ${n.text} ${n.ink} on ${n.fill}, ${c.toFixed(2)}:1`,
          );
      }
    } finally {
      await full.close();
    }
  }
  note(testInfo, "E1 dark", lines.join("; "));
  expect
    .soft(broken, "phone numbers under 4.5:1 on their own fill in dark")
    .toEqual([]);
});

/**
 * Iris's phone lettering rule (sprint 126, Lb2; .crew/sprint/126/direction.md 3, frozen by Atlas):
 * the seats led out to a pocket at every phone width and in both drawings; every other seat letters
 * on its plank. One list, so a place never turns on the window's width.
 */
const LED_OUT = new Set([
  "0.0",
  "1.0",
  "2.0",
  "3.0",
  "4.0",
  "5.0",
  "5.1",
  "6.0",
  "6.1",
]);
/**
 * Each led-out seat's pocket, as a share of the length (direction.md 3): under the counter at 0.12
 * for the aft seats, under the run at 0.20 for 5.1 and 6.0, under the forefoot at 0.95 for 6.1.
 */
const POCKET_SHARE = new Map<string, number>([
  ...["0.0", "1.0", "2.0", "3.0", "4.0", "5.0"].map(
    (seat): [string, number] => [seat, 0.12],
  ),
  ["5.1", 0.2],
  ["6.0", 0.2],
  ["6.1", 0.95],
]);
/** A crossing's least angle to the outline, degrees, and 6.1's one exception (direction.md 3). */
const CROSSING = 15;
const CROSSING_61 = 11;

type PhonePlace = {
  seat: string;
  sprint: number;
  /** The number's box top and the band's height, CSS px. */
  top: number;
  band: number;
  /** "on its plank", "led out" or what was found. */
  leader: string;
  broken: string[];
  /** In Full, page px: the number's box as [l, t, r, b], the chunk's leaders as [x1, y1, x2, y2], its dots as [x, y, r]; the band's foot. */
  full?: {
    box: number[];
    segments: number[][];
    dots: number[][];
    foot: number;
  };
  /** In Off, a led-out leader for capBreaks: its dot end, its box end, the band's foot and the box [l, t, r, b]. */
  cap?: number[];
};

/**
 * Iris's rule in Full against the canvas's coverage (`alpha`, page px from `origin`, `width` a
 * row), as properties (Atlas's call, sprint 126): on its plank, the box's centre on the painted
 * hull and its top and bottom edges 2 px inside it (1.5 px read, off the antialiased edge), no
 * leader reaching it; led out, the box clear of the painted hull by 4 px (3.5 read) and 4 px over
 * the band's foot, one leader from a dot on the painted hull to the box, at most 80 px steep or 100
 * px flat (within 15 degrees of horizontal), a flat one 6 px over the band's foot along its run.
 * The 3D's planks, butts and outline aren't in the page, so the dot's own plank and the crossing's
 * angle are read in the 2D (Off), where the drawings share the list.
 */
function fullBreaks(
  read: PhonePlace,
  alpha: Float32Array | number[],
  width: number,
  origin: number,
) {
  const f = read.full;
  if (!f) return [];
  const out: string[] = [];
  const cov = (x: number, y: number) =>
    alpha[Math.floor(y - origin) * width + Math.floor(x)] ?? 0;
  const [l = 0, t = 0, r = 0, b = 0] = f.box;
  const cx = (l + r) / 2;
  const cy = (t + b) / 2;
  const reaching = f.segments.filter(([x1 = 0, y1 = 0, x2 = 0, y2 = 0]) =>
    [
      [x1, y1],
      [x2, y2],
    ].some(
      ([x = 0, y = 0]) => x >= l - 2 && x <= r + 2 && y >= t - 2 && y <= b + 2,
    ),
  );
  if (!LED_OUT.has(read.seat)) {
    if (cov(cx, cy) < 0.5)
      out.push(`the number's centre isn't on the painted hull`);
    for (const x of [l + 1, cx, r - 1])
      for (const y of [t - 1.5, b + 1.5])
        if (cov(x, y) < 0.5)
          out.push(
            `the box's edge at (${x.toFixed(1)}, ${y.toFixed(1)}) is under 2 px inside the painted hull`,
          );
    if (reaching.length)
      out.push(`${reaching.length} leaders reach an on-plank number`);
    return out;
  }
  // The pocket is centred between the hull's underside and the band's foot, 4 px off each
  // (direction.md 3): the rows over the box, across its width, read as the 2D's read does.
  let onHull = 0;
  for (let x = l; x <= r; x += 1)
    for (let y = t - 3.5; y <= b; y += 1) if (cov(x, y) >= 0.5) onHull++;
  if (onHull)
    out.push(
      `the pocket's box under 4 px below the painted hull (${onHull} px)`,
    );
  if (b > f.foot - 4 + 0.5)
    out.push(
      `the pocket's box ${(f.foot - b).toFixed(1)} px over the band's foot`,
    );
  if (reaching.length !== 1) {
    out.push(`${reaching.length} leaders reach the pocket's box`);
    return out;
  }
  const [x1 = 0, y1 = 0, x2 = 0, y2 = 0] = reaching[0] ?? [];
  const atBox = (x: number, y: number) =>
    x >= l - 2 && x <= r + 2 && y >= t - 2 && y <= b + 2;
  const [dx, dy, bx, by] = atBox(x1, y1) ? [x2, y2, x1, y1] : [x1, y1, x2, y2];
  const dot = f.dots.find(
    ([x = 0, y = 0, rad = 0]) => Math.hypot(x - dx, y - dy) <= rad + 0.5,
  );
  if (!dot) out.push(`no dot at the leader's far end`);
  else {
    const [x = 0, y = 0, rad = 0] = dot;
    for (let a = 0; a < 360; a += 30) {
      const px = x + rad * Math.cos((a * Math.PI) / 180);
      const py = y + rad * Math.sin((a * Math.PI) / 180);
      if (cov(px, py) < 0.5) {
        out.push(
          `the dot at (${x.toFixed(1)}, ${y.toFixed(1)}) leaves the painted hull at ${a} degrees`,
        );
        break;
      }
    }
  }
  out.push(...capBreaks(dx, dy, bx, by, f.foot, [l, t, r, b]));
  return out;
}

/**
 * The leader's limits by kind (direction.md 3): steep at most 80 px, flat (within 15 degrees of
 * horizontal) at most 100 px and 6 px over the band's foot along its run, the box's own end aside.
 */
function capBreaks(
  dx: number,
  dy: number,
  bx: number,
  by: number,
  foot: number,
  box: number[],
) {
  const out: string[] = [];
  const length = Math.hypot(bx - dx, by - dy);
  const deg =
    (Math.atan2(Math.abs(by - dy), Math.abs(bx - dx)) * 180) / Math.PI;
  const flat = deg <= 15;
  if (length > (flat ? 100 : 80) + 0.5)
    out.push(
      `a ${flat ? "flat" : "steep"} leader ${length.toFixed(1)} px long at ${deg.toFixed(1)} degrees (cap ${flat ? 100 : 80})`,
    );
  if (flat) {
    const [l = 0, t = 0, r = 0, b = 0] = box;
    for (let i = 0; i <= 40; i++) {
      const x = dx + ((bx - dx) * i) / 40;
      const y = dy + ((by - dy) * i) / 40;
      if (x >= l - 6 && x <= r + 6 && y >= t - 6 && y <= b + 6) continue;
      if (y > foot - 6 + 0.5) {
        out.push(
          `the flat leader runs ${(foot - y).toFixed(1)} px over the band's foot at x ${x.toFixed(1)}`,
        );
        break;
      }
    }
  }
  return out;
}

/**
 * Iris's phone rule (direction.md 3), as properties, on the shown narrow drawing: the number shown
 * once, its box inside [data-plan]'s; no tier (plan-end), station figure or maker's mark; no two
 * numbers meeting. On its plank (not LED_OUT): its centre on its own plank's face or within 2 px,
 * its top and bottom edges 2 px inside the outline (1.5 px read), no leader or dot. Led out: one
 * straight path.ln-leader[data-lead] from one circle.ln-dot[data-dot] on its own plank's face, 4 px
 * from its butts, to the box; the box 4 px or more under the outline and over the band's foot; the
 * leader's caps by kind (capBreaks), its crossing of the outline at 15 degrees or more (6.1: 11),
 * within 3 px of the outline for at most 6 px outside that crossing, and 2 px off every butt and
 * every other number. In Full (`full`) the chunk draws the leaders and dots (`.model-leaders`: its
 * first path the leaders, its second the dots), so their geometry is returned for fullBreaks.
 */
async function phonePlace(
  page: Page,
  seat: string,
  sprint: number,
  full = false,
  /** False for a number the frame needn't keep: the newest's during a run framed at the pencil's other end. */
  framed = true,
) {
  const read = await placeIn(page, seat, sprint, full, framed);
  const [dx, dy, bx, by, foot, ...box] = read.cap ?? [];
  if (read.cap)
    read.broken.push(
      ...capBreaks(dx ?? 0, dy ?? 0, bx ?? 0, by ?? 0, foot ?? 0, box),
    );
  return read;
}

function placeIn(
  page: Page,
  seat: string,
  sprint: number,
  full: boolean,
  framed: boolean,
) {
  return page.evaluate(
    ({ seat, sprint, full, led, crossing, framed }): PhonePlace => {
      const broken: string[] = [];
      const plan = document.querySelector("main > [data-plan]");
      const view = plan?.querySelector(".plan-narrow");
      const svg = view?.querySelector("svg");
      const m = svg?.getScreenCTM();
      const hull = svg?.querySelector<SVGGeometryElement>("clipPath path");
      const bandBox = plan?.getBoundingClientRect();
      const band = bandBox?.height ?? Number.NaN;
      const fail = (why: string): PhonePlace => ({
        seat,
        sprint,
        top: Number.NaN,
        band,
        leader: why,
        broken: [why],
      });
      if (!view || !svg || !m || !hull || !bandBox)
        return fail("no phone drawing");
      const inv = m.inverse();
      const user = (x: number, y: number) =>
        new DOMPoint(x, y).matrixTransform(inv);
      const screen = (x: number, y: number) =>
        new DOMPoint(x, y).matrixTransform(m);
      const inHull = (x: number, y: number) => hull.isPointInFill(user(x, y));
      const shown = (el: Element) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      const planks = [
        ...svg.querySelectorAll<SVGGraphicsElement>("path[data-plank]"),
      ].map((p) => {
        const b = p.getBBox();
        const a = screen(b.x, b.y);
        const z = screen(b.x + b.width, b.y + b.height);
        const id = p.getAttribute("data-plank") ?? "";
        return {
          id,
          lift: id.split(".")[0],
          path: p as unknown as SVGGeometryElement,
          left: a.x,
          top: a.y,
          right: z.x,
          bottom: z.y,
        };
      });
      const own = planks.find((p) => p.id === seat);
      if (!own) return fail(`no plank ${seat}`);
      const onOwn = (x: number, y: number) =>
        own.path.isPointInFill(user(x, y)) && inHull(x, y);
      const butts = planks
        .filter((a) =>
          planks.some(
            (b) => a.lift === b.lift && Math.abs(a.right - b.left) < 0.05,
          ),
        )
        .map((a) => ({ x: a.right, top: a.top, bottom: a.bottom }));
      const ownButts = [own.left, own.right].filter((x) =>
        planks.some(
          (p) =>
            p !== own &&
            p.lift === own.lift &&
            (Math.abs(p.right - x) < 0.05 || Math.abs(p.left - x) < 0.05),
        ),
      );
      const ends = [...view.querySelectorAll(":scope > span.plan-end")].map(
        (s) => (s.textContent ?? "").trim(),
      );
      if (ends.length)
        broken.push(`plan-end on the phone's ${ends.join(", ")}`);
      const figures = [
        ...view.querySelectorAll(":scope > span.plan-figure"),
      ].filter(shown);
      if (figures.length)
        broken.push(`${figures.length} station figures shown on the phone`);
      const numbers = [
        ...view.querySelectorAll(":scope > span.plan-plank"),
      ].filter(shown);
      const mine = numbers.filter(
        (s) => (s.textContent ?? "").trim() === String(sprint),
      );
      const span = mine[0];
      if (!span)
        return {
          ...fail(`${sprint} isn't shown`),
          broken: [...broken, `${sprint} isn't shown`],
        };
      if (mine.length !== 1)
        broken.push(`${sprint} shown ${mine.length} times`);
      const mark = getComputedStyle(span, "::after").content;
      if (/[A-Za-z]/.test(mark) && !/^(none|normal)$/.test(mark))
        broken.push(`a maker's mark on the phone (${mark})`);
      // The box as drawn: the span and its outline (the 34 x 19 box: a 1 px outline 2 px out from
      // the 28 x 13 chip, filled to it since sprint 126), where the leader meets it.
      const inner = span.getBoundingClientRect();
      const ocs = getComputedStyle(span);
      const ring =
        ocs.outlineStyle === "none"
          ? 0
          : Number.parseFloat(ocs.outlineOffset) +
            Number.parseFloat(ocs.outlineWidth);
      const r = new DOMRect(
        inner.left - ring,
        inner.top - ring,
        inner.width + 2 * ring,
        inner.height + 2 * ring,
      );
      if (
        framed &&
        (r.left < bandBox.left - 0.5 ||
          r.right > bandBox.right + 0.5 ||
          r.top < bandBox.top - 0.5 ||
          r.bottom > bandBox.bottom + 0.5)
      )
        broken.push(
          `the number's box ${[r.left, r.top, r.right, r.bottom].map((v) => v.toFixed(1))} outside [data-plan]'s`,
        );
      const gap = (
        a: DOMRect,
        b: { left: number; right: number; top: number; bottom: number },
      ) =>
        Math.hypot(
          Math.max(0, a.left - b.right, b.left - a.right),
          Math.max(0, a.top - b.bottom, b.top - a.bottom),
        );
      const others = numbers.filter(
        (s) => s !== span && gap(s.getBoundingClientRect(), r) <= 0,
      );
      if (others.length)
        broken.push(
          `the number meets ${others.map((s) => s.textContent).join(", ")}`,
        );
      const cx = (r.left + r.right) / 2;
      const cy = (r.top + r.bottom) / 2;
      if (full) {
        const layer = document.querySelector(".model-leaders");
        const [lp, dp] = [...(layer?.querySelectorAll("path") ?? [])];
        const lm = lp?.getScreenCTM() ?? undefined;
        const segments = [
          ...(lp
            ?.getAttribute("d")
            ?.matchAll(
              /M\s*(-?[\d.]+)[ ,](-?[\d.]+)\s*L\s*(-?[\d.]+)[ ,](-?[\d.]+)/g,
            ) ?? []),
        ].map((g) => {
          const a = new DOMPoint(Number(g[1]), Number(g[2])).matrixTransform(
            lm,
          );
          const b = new DOMPoint(Number(g[3]), Number(g[4])).matrixTransform(
            lm,
          );
          return [a.x, a.y + scrollY, b.x, b.y + scrollY];
        });
        const dm = dp?.getScreenCTM() ?? undefined;
        const host = dp?.ownerSVGElement;
        const dots = (dp?.getAttribute("d") ?? "")
          .split(/(?=M)/)
          .filter((part) => part.trim() !== "")
          .map((part) => {
            const tmp = document.createElementNS(
              "http://www.w3.org/2000/svg",
              "path",
            );
            tmp.setAttribute("d", part);
            host?.append(tmp);
            const b = tmp.getBBox();
            tmp.remove();
            const c = new DOMPoint(
              b.x + b.width / 2,
              b.y + b.height / 2,
            ).matrixTransform(dm);
            return [c.x, c.y + scrollY, (b.width / 2) * (dm?.a ?? 1)];
          });
        return {
          seat,
          sprint,
          top: r.top + scrollY,
          band,
          leader: led ? "led out" : "on its plank",
          broken,
          full: {
            box: [r.left, r.top + scrollY, r.right, r.bottom + scrollY],
            segments,
            dots,
            foot: bandBox.bottom + scrollY,
          },
        };
      }
      const leaders = [
        ...document.querySelectorAll(`path.ln-leader[data-lead="${seat}"]`),
      ].filter(shown) as SVGPathElement[];
      const dots = [
        ...document.querySelectorAll(`circle.ln-dot[data-dot="${seat}"]`),
      ].filter(shown) as SVGCircleElement[];
      const result = (kind: string): PhonePlace => ({
        seat,
        sprint,
        top: r.top + scrollY,
        band,
        leader: kind,
        broken,
      });
      if (!led) {
        // On its plank: its centre on its face or within 2 px; its edges 2 px inside the outline.
        let near = onOwn(cx, cy);
        for (let d = 0.5; !near && d <= 2; d += 0.5)
          for (let a = 0; !near && a < 360; a += 22.5)
            near = onOwn(
              cx + d * Math.cos((a * Math.PI) / 180),
              cy + d * Math.sin((a * Math.PI) / 180),
            );
        if (!near)
          broken.push(`the box's centre is over 2 px off ${seat}'s face`);
        for (const x of [r.left + 1, cx, r.right - 1])
          for (const y of [r.top - 1.5, r.bottom + 1.5])
            if (!inHull(x, y))
              broken.push(
                `the box's edge at (${x.toFixed(1)}, ${y.toFixed(1)}) is under 2 px inside the outline`,
              );
        if (leaders.length || dots.length)
          broken.push(
            `${leaders.length} leaders and ${dots.length} dots for an on-plank seat`,
          );
        return result("on its plank");
      }
      if (leaders.length !== 1 || dots.length !== 1) {
        broken.push(
          `${leaders.length} leaders and ${dots.length} dots shown for ${seat}`,
        );
        return result("led out");
      }
      const lead = leaders[0] as SVGPathElement;
      const d = (lead.getAttribute("d") ?? "").trim();
      if (!/^M[^LVHCQA]*[LVH][^LVHCQA]*$/i.test(d))
        broken.push(`the leader isn't one straight line: ${d}`);
      const lm = lead.getScreenCTM();
      const [p, q] = [0, lead.getTotalLength()].map((s) => {
        const pt = lead.getPointAtLength(s);
        return new DOMPoint(pt.x, pt.y).matrixTransform(lm ?? undefined);
      }) as [DOMPoint, DOMPoint];
      const dot = dots[0] as SVGCircleElement;
      const cm = dot.getScreenCTM();
      const c = new DOMPoint(
        dot.cx.baseVal.value,
        dot.cy.baseVal.value,
      ).matrixTransform(cm ?? undefined);
      const rad = dot.r.baseVal.value * (cm?.a ?? 1);
      const [from, to] =
        Math.hypot(p.x - c.x, p.y - c.y) <= Math.hypot(q.x - c.x, q.y - c.y)
          ? [p, q]
          : [q, p];
      if (Math.hypot(from.x - c.x, from.y - c.y) > rad + 0.5)
        broken.push("the leader doesn't start at its dot");
      if (
        !(
          to.x >= r.left - 2 &&
          to.x <= r.right + 2 &&
          to.y >= r.top - 2 &&
          to.y <= r.bottom + 2
        )
      )
        broken.push(
          `the leader ends at (${to.x.toFixed(1)}, ${to.y.toFixed(1)}), not at its box`,
        );
      for (let a = 0; a < 360; a += 30)
        if (
          !onOwn(
            c.x + rad * Math.cos((a * Math.PI) / 180),
            c.y + rad * Math.sin((a * Math.PI) / 180),
          )
        ) {
          broken.push(`the dot leaves ${seat}'s face`);
          break;
        }
      // The dot is a hull point 4 px from its plank's butts (direction.md 3), so its centre is read.
      for (const x of ownButts)
        if (Math.abs(c.x - x) < 4 - 0.05)
          broken.push(
            `the dot's centre ${Math.abs(c.x - x).toFixed(1)} px from a butt`,
          );
      // The box under the outline and over the band's foot, 4 px off each.
      let lowest = Number.NEGATIVE_INFINITY;
      for (let x = r.left; x <= r.right; x += 1)
        for (let y = bandBox.top; y <= r.top; y += 0.5)
          if (inHull(x, y)) lowest = Math.max(lowest, y);
      if (r.top - lowest < 4 - 0.5)
        broken.push(
          `the pocket's box ${(r.top - lowest).toFixed(1)} px under the outline`,
        );
      if (bandBox.bottom - r.bottom < 4 - 0.5)
        broken.push(
          `the pocket's box ${(bandBox.bottom - r.bottom).toFixed(1)} px over the band's foot`,
        );
      // The outline as points, for the crossing and the leader's distance from it.
      const total = hull.getTotalLength();
      const outline: DOMPoint[] = [];
      for (let s = 0; s <= total; s += 0.5) {
        const pt = hull.getPointAtLength(s);
        outline.push(screen(pt.x, pt.y));
      }
      const near = (x: number, y: number) => {
        let best = Number.POSITIVE_INFINITY;
        let at = 0;
        outline.forEach((o, i) => {
          const dd = Math.hypot(o.x - x, o.y - y);
          if (dd < best) [best, at] = [dd, i];
        });
        return { d: best, at };
      };
      // The leader as drawn runs on under its box to the anchor; what shows ends at the box's edge.
      const inBox = (x: number, y: number) =>
        x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      const drawn = Math.hypot(to.x - from.x, to.y - from.y);
      let seenTo = 1;
      for (let i = 0; i <= 400; i++) {
        const k = i / 400;
        if (inBox(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k)) {
          seenTo = k;
          break;
        }
      }
      to.x = from.x + (to.x - from.x) * seenTo;
      to.y = from.y + (to.y - from.y) * seenTo;
      const length = drawn * seenTo;
      const steps = Math.max(1, Math.ceil(length * 4));
      const samples = Array.from({ length: steps + 1 }, (_, i) => ({
        x: from.x + ((to.x - from.x) * i) / steps,
        y: from.y + ((to.y - from.y) * i) / steps,
        s: (length * i) / steps,
      }));
      const cross = samples.findIndex(
        (pt, i) =>
          i > 0 &&
          inHull(samples[i - 1]?.x ?? 0, samples[i - 1]?.y ?? 0) !==
            inHull(pt.x, pt.y),
      );
      let angle = Number.NaN;
      if (cross < 0) broken.push("the leader never crosses the outline");
      else {
        const k = near(samples[cross]?.x ?? 0, samples[cross]?.y ?? 0).at;
        const a = outline[Math.max(0, k - 6)];
        const b = outline[Math.min(outline.length - 1, k + 6)];
        if (a && b) {
          const tangent = Math.atan2(b.y - a.y, b.x - a.x);
          const along = Math.atan2(to.y - from.y, to.x - from.x);
          let between = Math.abs(((along - tangent) * 180) / Math.PI) % 180;
          if (between > 90) between = 180 - between;
          angle = between;
          const least = seat === "6.1" ? crossing[1] : crossing[0];
          if (between < (least ?? 15))
            broken.push(
              `the leader crosses the outline at ${between.toFixed(1)} degrees (at least ${least})`,
            );
        }
        // Outside the crossing (where a line at that angle is within 3 px of it), the leader keeps
        // 3 px off the outline but for runs of 6 px at most.
        const atCross = samples[cross]?.s ?? 0;
        const reach = 3 / Math.max(Math.sin((angle * Math.PI) / 180), 0.05) + 1;
        let run = 0;
        let longest = 0;
        for (const pt of samples) {
          if (Math.abs(pt.s - atCross) <= reach || near(pt.x, pt.y).d >= 3) {
            run = 0;
            continue;
          }
          run += length / steps;
          longest = Math.max(longest, run);
        }
        if (longest > 6)
          broken.push(
            `the leader runs ${longest.toFixed(1)} px within 3 px of the outline outside its crossing`,
          );
      }
      // 2 px off every butt (inside the hull, across at the same height, as Iris measures) and every
      // other number.
      let nearButt = Number.POSITIVE_INFINITY;
      let nearNumber = Number.POSITIVE_INFINITY;
      const rects = numbers
        .filter((s) => s !== span)
        .map((s) => s.getBoundingClientRect());
      for (const pt of samples) {
        if (inHull(pt.x, pt.y))
          for (const b of butts)
            if (pt.y >= b.top && pt.y <= b.bottom)
              nearButt = Math.min(nearButt, Math.abs(b.x - pt.x));
        for (const o of rects)
          nearNumber = Math.min(
            nearNumber,
            Math.hypot(
              Math.max(0, o.left - pt.x, pt.x - o.right),
              Math.max(0, o.top - pt.y, pt.y - o.bottom),
            ),
          );
      }
      if (nearButt < 2)
        broken.push(`the leader ${nearButt.toFixed(1)} px from a butt`);
      if (nearNumber < 2)
        broken.push(
          `the leader ${nearNumber.toFixed(1)} px from another number`,
        );
      const kind = `led out, ${length.toFixed(1)} px at ${((Math.atan2(Math.abs(to.y - from.y), Math.abs(to.x - from.x)) * 180) / Math.PI).toFixed(1)} degrees, crossing at ${angle.toFixed(1)}`;
      return {
        ...result(kind),
        cap: [
          from.x,
          from.y,
          to.x,
          to.y,
          bandBox.bottom,
          r.left,
          r.top,
          r.right,
          r.bottom,
        ],
      };
    },
    {
      seat,
      sprint,
      full,
      led: LED_OUT.has(seat),
      crossing: [CROSSING, CROSSING_61],
      framed,
    },
  );
}

/** Whether the newest's number gave way during a run (no shown phone number reads `sprint`). */
function gaveWay(page: Page, sprint: number) {
  return page.evaluate(
    (n) =>
      ![
        ...document.querySelectorAll(
          "main > [data-plan] .plan-narrow > span.plan-plank",
        ),
      ].some(
        (s) =>
          (s.textContent ?? "").trim() === String(n) &&
          s.getClientRects().length > 0 &&
          s.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          }),
      ),
    sprint,
  );
}

/** E1's lettering windows: the canvas's five. */
const LETTERING_WINDOWS = [
  [1440, 900],
  [1366, 625],
  [1024, 768],
  [390, 664],
  [320, 568],
] as const;

/** A layer's seats as numbers: seat to sprint, the original seats left out. */
const seatNumbers = (layer: Layer) =>
  Object.fromEntries(
    Object.entries(layer.seats).flatMap(([seat, n]) =>
      n === null ? [] : [[seat, Number(n)]],
    ),
  ) as Record<string, number>;

type ShipState = {
  base: string;
  where: string;
  /** B4.15's oracle for the state: every seat's data-sprint, the pencil's seat and number. */
  layer: Layer;
  live: boolean;
};

/**
 * E1's sites, started together: the three fixtures' (W8's) and sprint 999's (B4.15's, the pencil on
 * the next seat). Each resolves once / shows its state.
 */
function shipSites(
  crew: Crew,
): Promise<ShipState & { want: string; seen: string; ms: number }>[] {
  const fixture = (name: FixtureName) =>
    crew.once(`${SPEC} ship ${name}`, async () => {
      const reached = await reachHome(crew, name, SPEC);
      return {
        base: reached.base,
        where: `the ${name} fixture`,
        layer: layerFor(reached.body, crew.feed.origin),
        live: name === "live",
        want: reached.want,
        seen: reached.home.seen,
        ms: reached.home.ms,
      };
    });
  const nines = crew.once(`${SPEC} ship 999`, async () => {
    const site = await crew.site("home-999", LIVE_999, true);
    const body = crew.feed.body("home-999");
    const layer = layerFor(body, crew.feed.origin);
    const home = await untilHome(site.baseURL, layer.home, STATE_WAIT);
    return {
      base: site.baseURL,
      where: "the live fixture with sprint 999",
      layer,
      live: true,
      want: layer.home,
      seen: home.seen,
      ms: home.ms,
    };
  });
  return [...FIXTURES.map(fixture), nines];
}

/**
 * E1 on one state: the planks' hooks against the oracle, then the numbers shown at 1440 x 900
 * (every seat) and 390 x 664 (the newest merged plank and the pencil).
 */
async function everyPlank(page: Page, state: ShipState) {
  const { layer, where } = state;
  const seats = seatNumbers(layer);
  const newest = MERGED.at(-1)?.sprint;
  const newestSeat = MERGED.length
    ? (ORDER[(MERGED.length - 1) % ORDER.length] ?? "")
    : "";
  for (const [width, height] of [
    [1440, 900],
    [390, 664],
  ] as const) {
    const on = `on ${where} at ${at(width, height)}, WebGL refused`;
    await openHome(page, width, height, state.base);
    // Since Fc (sprint 108) the refused page plays the week's replay in CSS, each laid seat's number
    // hidden until its plank inks: the lettering read is the settled one after it (beatsDone).
    await beatsDone(page);
    const read = await letteringRead(page, seats);
    expect
      .soft(
        Object.fromEntries(read.planks.map((p) => [p.seat, p.sprint])),
        `the shown drawing's path[data-plank] data-sprint by seat ${on}`,
      )
      .toEqual(layer.seats);
    expect.soft(read.planks.length, `planks drawn ${on}`).toBe(22);
    // Below 768 the newest gives way (quiet) where it shares the pencil's pocket (sprint 126,
    // direction.md 3; interface.md, "The box"): 5.0 newest under the live fixture's 31 on 3.0, both
    // at 0.12, letters 31 alone (.crew/sprint/130/, fix round 1). The 8 px clause has no fixture.
    const sharesPocket =
      layer.seat !== null &&
      POCKET_SHARE.get(newestSeat) !== undefined &&
      POCKET_SHARE.get(newestSeat) === POCKET_SHARE.get(layer.seat ?? "");
    const want =
      width >= EVERY_NUMBER_FROM
        ? Object.values(seats)
        : [
            ...(layer.n !== null ? [layer.n] : []),
            ...(newest !== undefined &&
            newestSeat !== layer.seat &&
            !(layer.n !== null && sharesPocket)
              ? [newest]
              : []),
          ];
    expect
      .soft(
        read.numbers.map((n) => Number(n.text)).sort((a, b) => a - b),
        `the plank numbers lettered ${on}, one each`,
      )
      .toEqual([...want].sort((a, b) => a - b));
    expect
      .soft(
        read.numbers.filter((n) => n.seat === null).map((n) => n.text),
        `numbers lettered that no seat holds ${on}`,
      )
      .toEqual([]);
    if (layer.n !== null) {
      const pencil = await page.evaluate(
        ({ seat, plan }) => {
          const shown = (el: Element) => el.getClientRects().length > 0;
          const view = [
            ...document.querySelectorAll(`${plan} .plan-view`),
          ].find(shown);
          const tips = [...(view?.querySelectorAll("[data-tip]") ?? [])];
          return {
            plank:
              view
                ?.querySelector(`path[data-plank="${seat}"]`)
                ?.hasAttribute("data-pencil") ?? false,
            tip: tips.some(shown),
          };
        },
        { seat: layer.seat ?? "", plan: PLAN },
      );
      expect
        .soft(pencil.plank, `the pencil on its seat ${layer.seat} ${on}`)
        .toBe(true);
      expect
        .soft(pencil.tip, `a shown [data-tip], copper, ${on}`)
        .toBe(state.live);
    }
  }
}

/** U14's windows: two phones, then three from 768. */
const TAB_WINDOWS = [
  [390, 664],
  [320, 568],
  [768, 1024],
  [1024, 768],
  [1440, 900],
] as const;

/**
 * Tab from the first contact link until the record's Log link (or 40 presses), each stop named by
 * its aria-label or squashed text; with the shown contact links and the shown links of the block
 * between the title block and the record (the key plan, or the particulars where they stand).
 */
async function tabWalk(page: Page) {
  const read = () =>
    page.evaluate(() => {
      const el = document.activeElement;
      return {
        name: (el?.getAttribute("aria-label") ?? el?.textContent ?? "")
          .replace(/\s+/g, " ")
          .trim(),
        href: el?.getAttribute("href") ?? "",
        log: Boolean(el?.matches('main > [data-foot-record] a[href="/log"]')),
      };
    });
  const lists = await page.evaluate(() => {
    const shown = (el: Element) => el.getClientRects().length > 0;
    const name = (el: Element) =>
      (el.getAttribute("aria-label") ?? el.textContent ?? "")
        .replace(/\s+/g, " ")
        .trim();
    const contact = [
      ...document.querySelectorAll("main > header .title-contact a[href]"),
    ].filter(shown);
    (contact[0] as HTMLElement | undefined)?.focus();
    const block = [
      ...document.querySelectorAll(
        "main > :is([data-key-plan], dl[data-particulars]) :is(a[href], button)",
      ),
    ].filter(shown);
    return { contact: contact.map(name), block: block.map(name) };
  });
  const first = await read();
  const seen = [first.name];
  const hrefs = [first.href];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    const now = await read();
    seen.push(now.name);
    hrefs.push(now.href);
    if (now.log) break;
  }
  return { ...lists, seen, hrefs };
}

/** B4.15's sprint 999 site, the same name and answer as crew-hull.spec.ts's, so a worker reuses it. */
const LIVE_999: Partial<Answer> = {
  fixture: "live",
  patch: { current: { sprint: 999 } },
};

/**
 * How far the foot row keeps from the drawing's ink, in CSS px (W10's row clause). Iris's rule is
 * 4 px for both (.crew/sprint/44/placement.md): a button's frame shows, so its whole box; a link's
 * 44 px box is a hit area with no paint, so only its glyphs and underline. She measured the buttons
 * 6 px or more clear and Read as page's underline 4.4 px, so the link's read allows 2 px for a
 * pixel read's antialiased edges (16 levels) against her 4.4 geometric.
 */
const BUTTON_CLEAR = 4;
const INK_CLEAR = 2;

/** The pixels of two shots of one clip that differ by more than 16 in a channel. */
function changed(a: Image, b: Image) {
  const out: boolean[] = [];
  for (let k = 0; k < a.data.length; k += 4)
    out.push(
      [0, 1, 2].some(
        (j) => Math.abs((a.data[k + j] ?? 0) - (b.data[k + j] ?? 0)) > 16,
      ),
    );
  return out;
}

/**
 * The foot row against the drawing (Iris's sweep, .crew/sprint/44/placement.md; Atlas's ruling on
 * Forge's build). With the row in view (at scroll 0 until Fa, sprint 106, which sets it under the
 * contact links, below the fold on most phones), for each shown link and button in
 * `main > [data-foot]`, three shots
 * of its box grown by 5 px: the drawing alone, neither, and the target alone. The
 * drawing's ink is what the first changes from the second, the target's what the third does. A
 * button's frame shows, so its whole box, grown by BUTTON_CLEAR, must hold none of the drawing's
 * ink; a link's 44 px box is a hit area, not ink, so only its visible ink (text and underline),
 * grown by INK_CLEAR, must. And
 * no interactive element in `[data-plan]` has a box meeting a target's, so a tap is never in doubt.
 */
async function rowClear(page: Page) {
  // Shots can't see past the viewport, so the row is brought into it, the drawing above it with it
  // where the window holds both.
  await page.evaluate(() => {
    scrollTo({ top: 0, behavior: "instant" });
    const row = document.querySelector("main > [data-foot]");
    const r = row?.getBoundingClientRect();
    if (r && r.bottom > innerHeight)
      scrollTo({ top: r.bottom - innerHeight + 8, behavior: "instant" });
  });
  const read = await page.evaluate(() => {
    const shown = (el: Element) => el.getClientRects().length > 0;
    const targets = [
      ...document.querySelectorAll("main > [data-foot] :is(a, button)"),
    ].filter(shown);
    const edgesOf = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { x: r.left, y: r.top, width: r.width, height: r.height };
    };
    const name = (el: Element) =>
      `<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 20)}"`;
    const interactive = [
      ...document.querySelectorAll(
        '[data-plan] :is(a[href], button, input, select, textarea, [tabindex], [role="link"], [role="button"])',
      ),
    ].filter(shown);
    const meets: string[] = [];
    for (const el of interactive)
      for (const t of targets) {
        const [a, b] = [edgesOf(el), edgesOf(t)];
        if (
          a.x < b.x + b.width &&
          b.x < a.x + a.width &&
          a.y < b.y + b.height &&
          b.y < a.y + a.height
        )
          meets.push(`${name(el)} meets ${name(t)}`);
      }
    return {
      targets: targets.map((el, i) => {
        el.setAttribute("data-w10", String(i));
        return {
          i,
          what: name(el),
          link: el.tagName === "A",
          box: edgesOf(el),
        };
      }),
      interactive: interactive.length,
      meets,
    };
  });
  const shot = async (css: string, clip: Box4) => {
    const style = await page.addStyleTag({ content: css });
    const image = decodePng(await page.screenshot({ clip }));
    await style.evaluate((el) => (el as Element).remove());
    return image;
  };
  const hide = (what: string) => `${what} { visibility: hidden !important; }`;
  const inked: string[] = [];
  for (const t of read.targets) {
    const grow = Math.max(BUTTON_CLEAR, INK_CLEAR) + 1;
    const clip = whole({
      x: t.box.x - grow,
      y: t.box.y - grow,
      width: t.box.width + 2 * grow,
      height: t.box.height + 2 * grow,
    });
    const own = `main > [data-foot] [data-w10="${t.i}"]`;
    const drawing = await shot(hide("main > [data-foot]"), clip);
    const neither = await shot(hide("main > [data-foot], [data-plan]"), clip);
    const alone = await shot(
      `${hide("main > [data-foot], [data-plan]")} ${own}, ${own} * { visibility: visible !important; }`,
      clip,
    );
    const ink = changed(drawing, neither);
    const mine = changed(alone, neither);
    // The region the drawing must keep out of, in the clip's pixels.
    let region: { l: number; t: number; r: number; b: number } | null;
    if (t.link) {
      const at = mine.flatMap((on, k) =>
        on ? [[k % clip.width, Math.floor(k / clip.width)] as const] : [],
      );
      region = at.length
        ? {
            l: Math.min(...at.map(([x]) => x)) - INK_CLEAR,
            t: Math.min(...at.map(([, y]) => y)) - INK_CLEAR,
            r: Math.max(...at.map(([x]) => x)) + INK_CLEAR,
            b: Math.max(...at.map(([, y]) => y)) + INK_CLEAR,
          }
        : null;
    } else {
      region = {
        l: Math.floor(t.box.x) - clip.x - BUTTON_CLEAR,
        t: Math.floor(t.box.y) - clip.y - BUTTON_CLEAR,
        r: Math.ceil(t.box.x + t.box.width) - clip.x - 1 + BUTTON_CLEAR,
        b: Math.ceil(t.box.y + t.box.height) - clip.y - 1 + BUTTON_CLEAR,
      };
    }
    if (!region) {
      inked.push(`${t.what}: no visible ink to measure`);
      continue;
    }
    let n = 0;
    ink.forEach((on, k) => {
      const [x, y] = [k % clip.width, Math.floor(k / clip.width)];
      if (
        on &&
        x >= region.l &&
        x <= region.r &&
        y >= region.t &&
        y <= region.b
      )
        n++;
    });
    if (n > 0)
      inked.push(
        `${t.what}: ${n} px of the drawing's ink in its ${t.link ? `visible ink grown by ${INK_CLEAR} px` : `box grown by ${BUTTON_CLEAR} px`}`,
      );
  }
  return {
    targets: read.targets.length,
    inked,
    interactive: read.interactive,
    meets: read.meets,
  };
}

type Box4 = { x: number; y: number; width: number; height: number };

// ---------------------------------------------------------------------------------------------

/**
 * W11's source read, in the page at its window: every CSS rule that applies now (its @media and
 * @supports conditions match) to the bar or to main outside the facts below the sheet (the rules
 * that place the narrow sheet), with each custom property its declarations use, followed to its
 * definitions on those elements or their ancestors, and the elements' inline styles. Returns the
 * declarations that size from vh, dvh or lvh (or their block forms), and those from svh.
 */
function viewportUnits(page: Page) {
  return page.evaluate(() => {
    const BANNED = /(?:\d|\.)\s*(?:d|l)?v(?:h|b)\b/i;
    const SMALL = /(?:\d|\.)\s*sv(?:h|b)\b/i;
    const bar = document.querySelector("header:has(nav)");
    const main = document.querySelector("main");
    const scope = new Set<Element>(
      [bar, main, ...(main?.querySelectorAll("*") ?? [])].filter(
        (el): el is Element => Boolean(el && !el.closest(".facts")),
      ),
    );
    const ancestors = new Set<Element>();
    for (const el of scope)
      for (let a = el.parentElement; a; a = a.parentElement) ancestors.add(a);
    type Hit = { where: string; text: string };
    const rules: { selector: string; style: CSSStyleDeclaration }[] = [];
    const unreadable: string[] = [];
    const walk = (list: CSSRuleList) => {
      for (const rule of list) {
        if (rule instanceof CSSStyleRule) {
          rules.push({ selector: rule.selectorText, style: rule.style });
          if (rule.cssRules?.length) walk(rule.cssRules);
        } else if (rule instanceof CSSMediaRule) {
          if (matchMedia(rule.media.mediaText).matches) walk(rule.cssRules);
        } else if (rule instanceof CSSSupportsRule) {
          if (CSS.supports(rule.conditionText)) walk(rule.cssRules);
        } else if (rule instanceof CSSImportRule) {
          if (
            rule.styleSheet &&
            matchMedia(rule.media.mediaText || "all").matches
          )
            walk(rule.styleSheet.cssRules);
        } else if ("cssRules" in rule) {
          // @layer, @container and the like: read as applying, the cautious side.
          walk((rule as CSSGroupingRule).cssRules);
        }
      }
    };
    for (const sheet of document.styleSheets) {
      try {
        walk(sheet.cssRules);
      } catch {
        unreadable.push(sheet.href ?? "(inline sheet)");
      }
    }
    const matching = (selector: string, set: Set<Element>) => {
      // Pseudo-elements style their element's box; user-action states are read as on.
      const bare = selector
        .replace(
          /::?(?:before|after|marker|placeholder|selection|backdrop|first-line|first-letter|file-selector-button)\b/g,
          "",
        )
        .replace(/::[\w-]+(?:\([^)]*\))?/g, "");
      try {
        return [...document.querySelectorAll(bare || "*")].some((el) =>
          set.has(el),
        );
      } catch {
        return null;
      }
    };
    const banned: Hit[] = [];
    const small: Hit[] = [];
    const wanted = new Set<string>();
    const read = (where: string, prop: string, value: string) => {
      const text = `${prop}: ${value}`;
      if (BANNED.test(value)) banned.push({ where, text });
      if (SMALL.test(value)) small.push({ where, text });
      for (const m of value.matchAll(/var\(\s*(--[\w-]+)/g))
        if (m[1]) wanted.add(m[1]);
    };
    const applying = rules.filter(({ selector, style }) => {
      const hit = matching(selector, scope);
      if (hit === null) {
        // A selector the browser can't query: judged by its text, if it sizes from the viewport.
        if (BANNED.test(style.cssText))
          banned.push({
            where: `${selector} (unqueryable)`,
            text: style.cssText,
          });
        return false;
      }
      return hit;
    });
    for (const { selector, style } of applying)
      for (const prop of style)
        if (!prop.startsWith("--"))
          read(selector, prop, style.getPropertyValue(prop));
    for (const el of scope) {
      const inline = el.getAttribute("style");
      if (inline)
        read(`<${el.tagName.toLowerCase()}> style=""`, "style", inline);
    }
    // The custom properties those declarations use, followed where the scope inherits them from.
    const holders = new Set<Element>([...scope, ...ancestors]);
    const seen = new Set<string>();
    for (
      let round = 0;
      round < 6 && [...wanted].some((v) => !seen.has(v));
      round++
    ) {
      const now = [...wanted].filter((v) => !seen.has(v));
      for (const v of now) seen.add(v);
      for (const { selector, style } of rules) {
        if (!now.some((v) => style.getPropertyValue(v) !== "")) continue;
        if (!matching(selector, holders)) continue;
        for (const v of now) {
          const value = style.getPropertyValue(v);
          if (value !== "") read(selector, v, value);
        }
      }
      for (const el of holders)
        for (const v of now) {
          const value = (el as HTMLElement).style?.getPropertyValue(v) ?? "";
          if (value !== "")
            read(`<${el.tagName.toLowerCase()}> style=""`, v, value);
        }
    }
    return {
      rules: rules.length,
      applying: applying.length,
      scope: scope.size,
      banned: banned.map((h) => `${h.where} { ${h.text} }`),
      small: small.map((h) => `${h.where} { ${h.text} }`),
      unreadable,
    };
  });
}

/** Every layout shift without input, with its sources, from before the page's own scripts. */
function recordShifts() {
  const w = window as Window & { __shifts?: string[] };
  w.__shifts = [];
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const shift = entry as PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
        sources?: { node?: Node | null }[];
      };
      if (shift.hadRecentInput) continue;
      const nodes = (shift.sources ?? []).map((s) => {
        const el = s.node instanceof Element ? s.node : s.node?.parentElement;
        return el
          ? `<${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? `.${el.className.split(" ")[0]}` : ""}>`
          : "?";
      });
      w.__shifts?.push(
        `${shift.value.toFixed(4)} at ${shift.startTime.toFixed(0)} ms (${nodes.join(", ")})`,
      );
    }
  }).observe({ type: "layout-shift", buffered: true });
}

test("W11 still: by B1.8's read, CLS 0 over load plus 2 s at 390 x 664 and 375 x 548 with the model loading, and through a resize from 390 x 664 to 390 x 844 and back with no input (a read that can't see a shift flagged hadRecentInput, as Chromium flags a resize's); the rules that place the narrow sheet size from svh, never vh, dvh or lvh (a source read of the applying CSS at both windows). E7, still and light (Ea, .crew/sprint/100/first-contract.md): CLS 0 over load plus 2 s by B1.8's read on cold contexts at 1440 x 900, 1366 x 625, 390 x 664 and 320 x 568 with the model loading; [data-ship-key], both crew lines (/ and /read) the narrow drawing's plank numbers, and the drawings' own leaders and switching numbers' tier classes and offsets (Lens on sprint 101) come to at most 2,048 B in gzip at Node's default level as served, their RSC copies included, and at most 8,192 B raw; and at every pinned window the sky, band and foot keep the heights recorded on the sprint's base (the foot's lead line set to one word; below 1024 the sky and band Fa's, re-read on forge/106, sprint 106). E16, the wash costs nothing new (Eb, .crew/sprint/102/contract.md): the planks' data-wash in both drawings and the key's swatches, their RSC copies included, come to at most 512 B gzip on / as served (B3.6, B2.10, W2's E5 boxes and B1.8's CLS hold the rest unedited)", async ({
  browser,
}) => {
  test.setTimeout(420_000);
  for (const [width, height] of [
    [390, 664],
    [375, 548],
  ] as const) {
    const where = `at ${at(width, height)}`;
    const context = await browser.newContext({
      viewport: { width, height },
      reducedMotion: "no-preference",
    });
    try {
      const page = await context.newPage();
      await watchLayoutShift(page);
      await page.addInitScript(recordShifts);
      const response = await page.goto("/");
      expect(response?.status(), `status of / ${where}`).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      await pause(2000);
      const read = () =>
        page.evaluate(() => ({
          cls: (window as Window & { __cls?: number }).__cls,
          shifts: (window as Window & { __shifts?: string[] }).__shifts ?? [],
        }));
      const loaded = await read();
      expect
        .soft(
          loaded.cls,
          `layout shift over load plus 2 s ${where}: ${loaded.shifts.join("; ")}`,
        )
        .toBe(0);

      const units = await viewportUnits(page);
      note(
        test.info(),
        "source",
        `${where}: ${units.applying} of ${units.rules} rules apply to ${units.scope} elements; svh in ${units.small.join("; ") || "none"}; unreadable sheets ${units.unreadable.join(", ") || "none"}`,
      );
      expect.soft(units.applying, `rules read ${where}`).toBeGreaterThan(0);
      expect
        .soft(units.unreadable, `style sheets the read couldn't open ${where}`)
        .toEqual([]);
      expect
        .soft(
          units.banned,
          `declarations placing the narrow sheet from vh, dvh or lvh ${where}`,
        )
        .toEqual([]);

      if (height === 664) {
        // The toolbars going and coming back: the window grows to 844 and returns, no input. B1.8's
        // read, like recordShifts, skips every entry flagged hadRecentInput, and Chromium flags the
        // shifts a viewport resize causes (Iris measured 0.34 in raw entries here on sprint 44's
        // build, .crew/sprint/44/placement.md): this clause sees a shift from the page's own work
        // after the resize, a late script or image, not the relayout the resize itself makes.
        for (const h of [844, 664]) {
          await page.setViewportSize({ width, height: h });
          await pause(1000);
          if (h === 844) {
            const tall = await viewportUnits(page);
            expect
              .soft(
                tall.banned,
                `declarations placing the narrow sheet from vh, dvh or lvh at ${at(width, h)}`,
              )
              .toEqual([]);
          }
        }
        const resized = await read();
        expect
          .soft(
            resized.cls,
            `layout shift not flagged hadRecentInput through the resize to 390 x 844 and back: ${resized.shifts.join("; ")}`,
          )
          .toBe(0);
      }
    } finally {
      await context.close();
    }
  }

  // E7: still over load at the contract's windows (390 x 664 is read above), and light.
  for (const [width, height] of [
    [1440, 900],
    [1366, 625],
    [320, 568],
  ] as const) {
    const where = `at ${at(width, height)}, the model loading`;
    const context = await browser.newContext({
      viewport: { width, height },
      reducedMotion: "no-preference",
    });
    try {
      const page = await context.newPage();
      await watchLayoutShift(page);
      await page.addInitScript(recordShifts);
      const response = await page.goto("/");
      expect(response?.status(), `status of / ${where}`).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      await pause(2000);
      const loaded = await page.evaluate(() => ({
        cls: (window as Window & { __cls?: number }).__cls,
        shifts: (window as Window & { __shifts?: string[] }).__shifts ?? [],
      }));
      expect
        .soft(
          loaded.cls,
          `layout shift over load plus 2 s ${where}: ${loaded.shifts.join("; ")}`,
        )
        .toBe(0);
    } finally {
      await context.close();
    }
  }
  {
    const context = await browser.newContext();
    try {
      const page = await context.newPage();
      const html: string[] = [];
      const rsc: string[] = [];
      const counts: string[] = [];
      for (const path of ["/", "/read"]) {
        const response = await page.request.get(path);
        expect(response.status(), `status of ${path}`).toBe(200);
        const added = await addedMarkup(page, await response.text());
        html.push(...added.html);
        rsc.push(...added.rsc);
        counts.push(`${path}: ${JSON.stringify(added.counts)}`);
        if (path === "/") {
          expect.soft(added.counts.key, `${SHIP_KEY} in /'s HTML`).toBe(1);
          expect
            .soft(
              added.counts.numbers,
              "the narrow drawing's plank numbers in /'s HTML",
            )
            .toBeGreaterThan(0);
          expect
            .soft(added.counts.leads, "path[data-lead]s in /'s HTML")
            .toBeGreaterThan(0);
          expect
            .soft(
              added.counts.rscLeads,
              "path[data-lead]s in /'s RSC payload, against its HTML's",
            )
            .toBe(added.counts.leads);
        }
        // Since Ha (sprint 118) / has no crew line, the plank's strip in its place (S5); /read
        // keeps its one.
        expect
          .soft(added.counts.line, `${CREW_LINE} in ${path}'s HTML`)
          .toBe(path === "/" ? 0 : 1);
      }
      const served = [...html, ...rsc].join("");
      const raw = Buffer.byteLength(served);
      const gzip = gzipSync(served).length;
      note(
        test.info(),
        "E7 markup",
        `${counts.join("; ")}; HTML ${Buffer.byteLength(html.join(""))} B, RSC ${Buffer.byteLength(rsc.join(""))} B; ${raw} B raw, ${gzip} B gzip`,
      );
      expect
        .soft(
          gzip,
          "Ea's added markup as served, RSC copies included, gzip bytes",
        )
        .toBeLessThanOrEqual(ADDED_GZIP);
      expect
        .soft(
          raw,
          "Ea's added markup as served, RSC copies included, raw bytes",
        )
        .toBeLessThanOrEqual(ADDED_RAW);
      // E16 (Eb, .crew/sprint/102/contract.md): the wash's markup, the planks' data-wash and the
      // key's swatches with their RSC copies, adds at most 512 B gzip to /'s HTML as served.
      const home = await page.request.get("/");
      expect(home.status(), "status of /").toBe(200);
      const wash = await washMarkup(page, await home.text());
      const seated = Object.values(homeWashes()).filter((w) => w !== null);
      note(
        test.info(),
        "E16 markup",
        `${JSON.stringify(wash.counts)}; ${wash.raw} B raw, ${wash.gzip} B gzip`,
      );
      expect
        .soft(
          wash.counts.planks,
          "E16: path[data-plank]s carrying data-wash in /'s HTML, both drawings",
        )
        .toBe(seated.length * 2);
      expect
        .soft(
          wash.counts.rscProps + wash.counts.rscSwatches,
          "E16: the wash's copies in /'s RSC payload, against its HTML's",
        )
        .toBeGreaterThanOrEqual(
          wash.counts.planks + wash.counts.spans + wash.counts.swatches,
        );
      expect
        .soft(wash.counts.swatches, "E16: the key's swatches in /'s HTML")
        .toBeGreaterThan(0);
      expect
        .soft(
          wash.gzip,
          "E16: the wash's markup on / as served, RSC copies included, gzip bytes",
        )
        .toBeLessThanOrEqual(512);
    } finally {
      await context.close();
    }
  }

  // No sky, band or foot height changes at any pinned window.
  const context = await browser.newContext();
  try {
    await context.addInitScript(refuseWebGl);
    const page = await context.newPage();
    const moved: string[] = [];
    for (const [width, height, ...was] of HEIGHTS) {
      const [sky, band] = FA_HEIGHTS[at(width, height)] ?? was;
      const foot = was[2];
      await openHome(page, width, height);
      const read = await page.evaluate(() => {
        const lead = document.querySelector("main [data-foot-lead]");
        if (lead) lead.textContent = "x";
        const h = (s: string) =>
          document.querySelector(s)?.getBoundingClientRect().height ??
          Number.NaN;
        return [
          h("main > header"),
          h("main > [data-plan]"),
          h("main > [data-foot-record]"),
        ];
      });
      [sky, band, foot].forEach((want, i) => {
        const got = read[i] ?? Number.NaN;
        if (!(Math.abs(got - want) <= 0.5))
          moved.push(
            `${at(width, height)} ${["sky", "band", "foot"][i]}: ${got.toFixed(1)}, was ${want}`,
          );
      });
    }
    expect.soft(moved, "sky, band or foot heights changed").toEqual([]);
  } finally {
    await context.close();
  }
});

/**
 * Fa's sky and band heights below 1024 (sprint 106), read by W11's own read on forge/106 at d8a32b0
 * (the default server, WebGL refused, the foot's lead line one word), where e2e/first-screen.ts's
 * HEIGHTS, which the contract keeps unedited, holds main's. Below 768 the ship stands in the title
 * block's subgrid, so the sky (main > header's box) spans the band's row, and the band is the
 * full-bleed strip at (width - 48) x 1.25; from 768 to 1023 the crew line's second line adds 18 px.
 * The foot is HEIGHTS' everywhere.
 */
/*
 * Sprint 118 (Ha) re-records the skies, the plan's priced +16 px (.crew/sprint/116/plan.md, Ha;
 * Atlas's ruling 5 on bceb33b): the plank's strip (34 px) stands where the crew line (18 px) stood,
 * tightened to +9 px below 768 and +16 px from 768 to 1023. Read by this W11 on the sprint head
 * 644e230 (Fa's were 308.9, 437.3, 595.8, 590.0, 602.9, 601.9, 601.9, 471.4, 466.6 and 510.5); the
 * bands are unchanged.
 */
/*
 * Sprint 120 (Hb2, rule 3; Iris's direction B) re-records the two skies from 768 to 1023: the strip
 * and the since line stand under the band there, and the title block spans the band's rows as a
 * subgrid, as below 768, so the sky (main > header's box) runs from its top to the since line's
 * foot. Read by this W11 on forge/120 at 8189a4d (Ha's were 324.9 and 453.3); the bands are
 * unchanged. Re-read on the sprint's head before the merge.
 */
const FA_HEIGHTS: Record<string, readonly [number, number]> = {
  // Sprint 132 (Va): from 768 to 1023 the title's line joins main > header's rows, under the band
  // and over the strip (VA6's place), so the header grows 16.4 px there (read on 153c70c, the
  // build); the band and the foot hold, and below 768 the title is display: none.
  "792 x 575": [575.3, 229],
  "768 x 1024": [698.5, 223.8],
  "430 x 746": [604.8, 139.4],
  "412 x 780": [599.0, 133.7],
  "393 x 659": [611.9, 127.6],
  "390 x 844": [610.9, 126.7],
  "390 x 664": [610.9, 126.7],
  "375 x 548": [480.4, 121.9],
  "360 x 560": [475.6, 117.2],
  "320 x 568": [519.5, 104.4],
};

/** E7's budget for the markup Ea adds, as served with its RSC copies. */
const ADDED_GZIP = 2048;
const ADDED_RAW = 8192;
