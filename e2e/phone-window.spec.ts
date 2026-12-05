import { gzipSync } from "node:zlib";
import { expect, type Page } from "@playwright/test";
import { profile } from "../content/profile";
import { PENCIL } from "../lib/hull-layouts";
import {
  type Answer,
  type Crew,
  crewOf,
  STATE_WAIT,
  crewTest as test,
  untilHome,
} from "./crew-feed";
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
import { pencilSeat } from "./live-layer";
import {
  drawingAt,
  FIRST,
  modelCoverage,
  note,
  pause,
  REST,
  SHOWN,
  whole,
} from "./model";
import { decodePng, deltaE, type Image, pixel } from "./pixels";
import { PLAN } from "./plan";
import { MERGED, REPO } from "./retros";
import {
  boxGap,
  CREST_PITCH,
  crestRead,
  firstTime,
  type Last,
  mondayOf,
  mondaysIn,
  newestTime,
  PHONE_FLOOR,
  PITCH,
  parseTime,
  pitchBreaks,
  pointGap,
  recordsWithout,
  retrosWithout,
  type Stroke,
  strokeCentre,
  strokesOf,
  WAKE,
  WAKE_BYTES,
  WAKE_GZIP,
  WIDE_WINDOWS,
  wakeGeometry,
  wakeHooks,
} from "./wake";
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
/**
 * U13 with Atlas's amendment E (.crew/sprint/93/oracle.md): the phone wake draws only where
 * 360 <= W < 768, H < calc(220px + 29rem) and W >= calc(140px + 13.69rem), at the default 16 px
 * rem. So at 390 x 664 (the stop rule's window, which must draw), 393 x 659, 375 x 548 and 360 x
 * 560, and nothing at 320 x 568, 390 x 844, 412 x 780 or 430 x 746.
 */
const phoneWakeAt = (w: number, h: number) =>
  w >= 360 && w < 768 && h < 220 + 29 * 16 && w >= 140 + 13.69 * 16;
/**
 * U13: the phone's one caption, by its lines. Since Jb (K4, .crew/sprint/97/contract.md, call 3) it
 * names whose merges the wake draws, in Atlas's words: the contract's ran into the strip's drawing
 * at 360 x 560 (Forge's measure), so the first line is short.
 */
const PHONE_CAPTION = ["His AI crew:", "a stroke a merge."];

/**
 * U13's reads of the strip and its row: the shown narrow drawing's right edge (its planks' and
 * lettering's boxes), its stations' top (the construction lines' box), the controls row's bottom
 * and its shown targets' boxes, Read as page's text box and the Profile caption's, when shown.
 */
function stripRead(page: Page) {
  return page.evaluate(() => {
    const shown = (el: Element) => el.getClientRects().length > 0;
    const rect = (r: DOMRect) => ({
      left: r.left,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
    });
    const view = [
      ...document.querySelectorAll("main > [data-plan] .plan-view"),
    ].find(shown);
    const parts = [
      ...(view?.querySelectorAll("[data-plank]") ?? []),
      ...(view?.querySelectorAll(":scope > span") ?? []),
    ].filter(shown);
    const row = document.querySelector("main > .foot");
    const read = row?.querySelector('a[href="/read"]');
    const text = (el: Element | null | undefined) => {
      if (!el) return null;
      const range = document.createRange();
      range.selectNodeContents(el);
      return rect(range.getBoundingClientRect());
    };
    const profile = [...(view?.querySelectorAll(":scope > span") ?? [])].find(
      (s) => shown(s) && (s.textContent ?? "").trim() === "Profile",
    );
    return {
      cw: document.documentElement.clientWidth,
      right: Math.max(...parts.map((p) => p.getBoundingClientRect().right)),
      stations:
        view?.querySelector(".ln-construction")?.getBoundingClientRect().top ??
        Number.NaN,
      row: row?.getBoundingClientRect().bottom ?? Number.NaN,
      controls: [...(row?.querySelectorAll("a, button") ?? [])]
        .filter(shown)
        .map((el) => rect(el.getBoundingClientRect())),
      read: text(read),
      profile: text(profile),
    };
  });
}

/**
 * K4's clearance read: the shown phone caption's first line (its text ranges on the top line) and
 * its right edge, against the left edge of the shown narrow drawing's painted parts: its planks,
 * lettering and every svg shape in it (fill geometry, so a 1 px stroke's half is the slack).
 */
function captionClear(page: Page) {
  return page.evaluate(() => {
    const shown = (el: Element) => el.getClientRects().length > 0;
    const caption = [
      ...document.querySelectorAll(".wake-phone [data-wake-caption]"),
    ].find(shown);
    const words: { top: number; right: number; text: string }[] = [];
    if (caption) {
      const walker = document.createTreeWalker(caption, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? "";
        for (const m of text.matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(node, m.index ?? 0);
          range.setEnd(node, (m.index ?? 0) + m[0].length);
          const r = range.getBoundingClientRect();
          if (r.width > 0)
            words.push({ top: r.top, right: r.right, text: m[0] });
        }
      }
    }
    const top = Math.min(...words.map((w) => w.top));
    const first = words.filter((w) => Math.abs(w.top - top) < 4);
    const view = [
      ...document.querySelectorAll("main > [data-plan] .plan-view"),
    ].find(shown);
    const parts = [
      ...(view?.querySelectorAll(
        "[data-plank], :scope > span, path, line, polyline, polygon, rect, circle",
      ) ?? []),
    ]
      .filter(shown)
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 || r.height > 0);
    return {
      line: first.map((w) => w.text).join(" "),
      lineRight: Math.max(...first.map((w) => w.right)),
      drawingLeft: Math.min(...parts.map((r) => r.left)),
    };
  });
}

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

/** W9's reads: the narrow drawing's planks and lettering against its box, the viewport and clips. */
function drawingReads(page: Page, shown: string) {
  return page.evaluate(
    ({ plan, lettering, shown }) => {
      const visible = (el: Element) => {
        const r = el.getBoundingClientRect();
        return el.getClientRects().length > 0 && (r.width > 0 || r.height > 0);
      };
      const edgesOf = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      };
      type E = ReturnType<typeof edgesOf>;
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
      for (const el of [...planks, ...texts]) {
        const e = edgesOf(el);
        if (!inside(e, hostBox)) cut.push(`${name(el)} outside [data-plan]`);
        if (!inside(e, view)) cut.push(`${name(el)} outside the viewport`);
        // Anything that clips (overflow other than visible) between it and the body holds it whole.
        for (
          let a = el.parentElement;
          a && a !== document.body;
          a = a.parentElement
        ) {
          const s = getComputedStyle(a);
          if (s.overflowX === "visible" && s.overflowY === "visible") continue;
          if (!inside(e, edgesOf(a)))
            cut.push(
              `${name(el)} clipped by <${a.tagName.toLowerCase()}> (overflow ${s.overflowX} ${s.overflowY})`,
            );
        }
      }
      const d = drawing.getBoundingClientRect();
      return {
        planks: planks.length,
        texts: texts.length,
        cut,
        height: d.height,
        hostHeight: hostBox.bottom - hostBox.top,
      };
    },
    { plan: PLAN, lettering: LETTERING, shown },
  );
}

test("W9 the narrow drawing is whole: at every window below 768 the contract names, WebGL refused, every shown [data-plan] [data-plank] and lettering span lies inside [data-plan]'s box and the viewport (at 320 x 568 with the strip scrolled into view, since sprint 92), clipped by no overflow, and the shown drawing is at least Iris's floor tall (reported per window); on Full at 390 x 664, DPR 1 and 3, frame 1 registers on .plan-narrow within B3.1's bounds (1.5 CSS px at DPR 1, 1.0 with the canvas at its 1.5 cap). U13, the wake's phone version: it draws only where 360 <= W < 768, H < 220 px + 29rem and W >= 140 px + 13.69rem (Atlas's amendment E), so at 390 x 664, 393 x 659, 375 x 548 and 360 x 560 and not at 320 x 568, 390 x 844, 412 x 780 or 430 x 746 (no shown [data-wake-r] or wake lettering there); where it draws, the shown drawing is the 96 floor with no dates or counts, one caption reading His AI crew: / a stroke a merge. in two lines, its first line ending before the strip's drawing (K4, since sprint 97), 4 px clear of every mark and of the controls row's targets, strokes 2 px apart and from each crest, crests 16 px apart, the strip's right edge on the 16 px text edge (2 px in at most), its stations 6 px (± 1) under the controls row, and no Profile caption", async ({
  page,
  browser,
}) => {
  test.setTimeout(240_000);
  await page.context().addInitScript(refuseWebGl);
  const heights: string[] = [];
  const wakes: string[] = [];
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
    const read = await drawingReads(page, shown);
    expect(read, `[data-plan] and ${shown} ${where}`).not.toBeNull();
    if (!read) continue;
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

    // U13: the phone version, read at scroll 0 (or with the strip in view at 320 x 568).
    const k = at(width, height);
    const g = await wakeGeometry(page);
    const strip = await stripRead(page);
    const drawn = g.drawing !== null;
    wakes.push(`${k}: ${drawn ? `[data-wake-r="${g.drawing?.r}"]` : "none"}`);
    const draws = phoneWakeAt(width, height);
    expect.soft(drawn, `a shown [data-wake-r] ${where}`).toBe(draws);
    if (!draws)
      expect
        .soft(
          g.letters.map((l) => l.text),
          `the wake's shown lettering ${where}`,
        )
        .toEqual([]);
    if (!drawn || !g.apex) continue;
    const apex = g.apex;
    expect
      .soft(g.drawing?.r, `the shown drawing's floor ${where}`)
      .toBe(String(PHONE_FLOOR));
    expect
      .soft(
        g.letters.flatMap((l) => l.lines),
        `the wake's lettering ${where}: the one caption, in two lines`,
      )
      .toEqual(PHONE_CAPTION);
    // K4's clearance (Atlas, sprint 97): the contract's words ran 18 px into the strip's drawing at
    // 360 x 560, so the caption's first line must end before the drawing's leftmost painted part.
    const clear = await captionClear(page);
    expect
      .soft(
        clear.lineRight < clear.drawingLeft,
        `the caption's first line ("${clear.line}", right ${clear.lineRight.toFixed(1)}) ends before the strip's drawing (left ${clear.drawingLeft.toFixed(1)}) ${where}`,
      )
      .toBe(true);
    const points = g.marks.flatMap((m) => m.points);
    expect
      .soft(points.length, `the wake's mark points ${where}`)
      .toBeGreaterThan(0);
    expect
      .soft(
        g.letters.flatMap((l) => {
          const mark = Math.min(...points.map((p) => pointGap(p, l.box)));
          const control = Math.min(
            ...strip.controls.map((c) => boxGap(c, l.box)),
          );
          return mark < 4 || control < 4
            ? [
                `"${l.text}": ${mark.toFixed(1)} px from a mark, ${control.toFixed(1)} from a control`,
              ]
            : [];
        }),
        `the caption within 4 px of a mark or the controls ${where}`,
      )
      .toEqual([]);
    const strokes = g.marks
      .filter((m) => m.kind === "stroke")
      .map((m) => strokeCentre(apex, m).r)
      .sort((a, b) => a - b);
    const crests = g.marks
      .filter((m) => m.kind === "crest")
      .map((m) => crestRead(apex, m).r)
      .sort((a, b) => a - b);
    expect
      .soft(
        pitchBreaks(strokes, crests, PITCH.phone, CREST_PITCH.phone),
        `the phone's pitch (${PITCH.phone} px between strokes and from crests, ${CREST_PITCH.phone} between crests) ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        strip.right - (strip.cw - 16),
        `the strip's right edge (${strip.right.toFixed(1)}) on the text edge (${strip.cw - 16}) ${where}`,
      )
      .toBeGreaterThanOrEqual(-2);
    expect
      .soft(
        strip.right - (strip.cw - 16),
        `the strip's right edge (${strip.right.toFixed(1)}) on the text edge (${strip.cw - 16}) ${where}`,
      )
      .toBeLessThanOrEqual(0.5);
    expect
      .soft(
        Math.abs(strip.stations - strip.row - 6),
        `the stations' top (${strip.stations.toFixed(1)}) 6 px under the controls row (${strip.row.toFixed(1)}) ${where}`,
      )
      .toBeLessThanOrEqual(1);
    // Amendment E: where the wake draws, the Profile caption goes.
    expect
      .soft(
        strip.profile,
        `the Profile caption shown where the wake draws ${where}`,
      )
      .toBeNull();
  }
  note(test.info(), "drawing height", heights.join("; "));
  note(test.info(), "wake", wakes.join("; "));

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

// ---------------------------------------------------------------------------------------------

test("W10 the control: on / at every window below 768 the contract names (WebGL refused), one [data-motion] slot shown, placed as Iris places it (in main between the title block and the particulars, since sprint 93), holding one group named Motion with Full, Calm and Off in order, each a 44 px target wholly inside the viewport where it sits; the hidden slot's buttons take no focus; the drawing's ink stays 4 px clear of the three buttons' boxes and 2 px clear of Read as page's visible ink, and no interactive element in [data-plan] meets a foot target's box. U14, Tab matches the eye below 768 (WebGL allowed, so Full and Calm are enabled): at 390 x 664 and 320 x 568 Tab from the first contact link goes the contact links, Read as page, Full, Calm, Off, the key plan's links, then the Log link; at 768 x 1024, 1024 x 768 and 1440 x 900 the contact links, the key plan's links, then the Log link. U9, the wake drawn true: on the default server (down), the live, open and resting fixtures, sprint 999 and the fill's three sites, one [data-wake], aria-hidden, no figure, outside [data-plan], after .foot and before the revisions, [data-model] still after [data-plan]; data-from the first merge, data-to the stern by the data rules; in every [data-wake-r] the strokes drawn plus data-earlier equal the Log's count and the foot's N, the drawn strokes are the newest on record, each data-at its record's (a fixture's last never moves one), the fill's last.mergedAt where a record is missing and last names it, data-untimed otherwise, the crests every Monday from the oldest drawn to the stern's with data-merged its week's records; at every pinned window from 1024 the shown drawing's strokes keep merge order and sit inside their week's crests", async ({
  page,
  browser,
  crew,
}) => {
  test.setTimeout(420_000);
  // U9's sites start first, together, so their waits overlap the phone reads.
  const sites = process.env.PLAYWRIGHT_BASE_URL ? null : wakeSites(crew);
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
        ...walk.block,
        "All in the Log",
      ]);
  }
  await tabs.close();

  // U9: the wake drawn true, in every state.
  const states: WakeState[] = [
    {
      base: "",
      where: "the default server (down)",
      strokes: strokesOf(),
      told: false,
    },
  ];
  if (sites) {
    for (const reached of await Promise.all(sites)) {
      test.info().annotations.push({
        type: "wake-site",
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
      "U9",
      "PLAYWRIGHT_BASE_URL is set: the fixture and fill states need this checkout's build (B4.22's harness); the default server's pass ran",
    );
  }
  for (const state of states) await wakeTrue(page, state);
});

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
  const seen = [(await read()).name];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    const now = await read();
    seen.push(now.name);
    if (now.log) break;
  }
  return { ...lists, seen };
}

type WakeState = {
  base: string;
  where: string;
  /** The oracle's strokes for this state's records and feed. */
  strokes: Stroke[];
  /** The feed tells a state (pencil or resting): the stern is its asOf or later. */
  told: boolean;
};

/** B4.15's sprint 999 site, the same name and answer as crew-hull.spec.ts's, so a worker reuses it. */
const LIVE_999: Partial<Answer> = {
  fixture: "live",
  patch: { current: { sprint: 999 } },
};

type Reached = WakeState & { want: string; seen: string; ms: number };

/**
 * U9's sites, started together: the three fixtures' (W8's), sprint 999, and the fill's three on a
 * scratch copy of the records with the newest two merge.json left out (oracle.md, reading 8): live
 * and resting with `last` naming the newest at an hour before its record, and down. Each resolves
 * once / shows its state; the fill's down site once / shows an untimed stroke, since the build's
 * own page is down too.
 */
function wakeSites(crew: Crew): Promise<Reached>[] {
  const dated = MERGED.filter((retro) => retro.merge);
  const [newest, second] = [...dated].reverse();
  const dropped = [newest?.sprint ?? -1, second?.sprint ?? -1];
  const at = new Date(
    Date.parse(newest?.merge?.mergedAt ?? "") - 3_600_000,
  ).toISOString();
  const last = {
    sprint: newest?.sprint,
    pr: { number: newest?.pr, url: `${REPO}/pull/${newest?.pr}` },
    mergedAt: at,
  };
  const filledRetros = retrosWithout(dropped);
  const fill: Last = { sprint: newest?.sprint ?? -1, mergedAt: at };
  const lastOf = (name: string): Last => {
    const l = crew.feed.body(name).last as Record<string, unknown> | null;
    return l && typeof l.sprint === "number" && typeof l.mergedAt === "string"
      ? { sprint: l.sprint, mergedAt: l.mergedAt }
      : null;
  };
  const fixture = (name: FixtureName) =>
    crew.once(`${SPEC} wake ${name}`, async (): Promise<Reached> => {
      const reached = await reachHome(crew, name, SPEC);
      return {
        base: reached.base,
        where: `the ${name} fixture`,
        strokes: strokesOf(MERGED, lastOf(`home-${name}`)),
        told: true,
        want: reached.want,
        seen: reached.home.seen,
        ms: reached.home.ms,
      };
    });
  const records = crew.once(`${SPEC} wake records`, async () =>
    recordsWithout(dropped),
  );
  const variant = (
    name: string,
    answer: Partial<Answer>,
    want: string,
    filled: boolean,
  ) =>
    crew.once(`${SPEC} wake ${name}`, async (): Promise<Reached> => {
      const dir = filled ? (await records).dir : undefined;
      const site = await crew.site(name, answer, true, dir);
      const down = want === "down";
      const strokes = filled
        ? strokesOf(filledRetros, down ? null : fill)
        : strokesOf(MERGED, lastOf(name));
      const where = filled
        ? `the fill's ${want} site (${dropped.join(" and ")} without merge.json${down ? "" : `, last naming ${fill?.sprint} at ${at}`})`
        : `the ${name} site`;
      if (!down) {
        const home = await untilHome(site.baseURL, want, STATE_WAIT);
        return {
          base: site.baseURL,
          where,
          strokes,
          told: true,
          want,
          seen: home.seen,
          ms: home.ms,
        };
      }
      const started = Date.now();
      let seen = "no [data-untimed] on /";
      while (Date.now() - started < STATE_WAIT) {
        const html = await fetch(`${site.baseURL}/`)
          .then((r) => r.text())
          .catch(() => "");
        if (/\sdata-untimed[=\s>]/.test(html)) {
          seen = "down";
          break;
        }
        await pause(1000);
      }
      return {
        base: site.baseURL,
        where,
        strokes,
        told: false,
        want,
        seen,
        ms: Date.now() - started,
      };
    });
  return [
    ...FIXTURES.map(fixture),
    variant("home-999", LIVE_999, "live", false),
    variant(
      "wake-fill-live",
      { fixture: "live", patch: { last } },
      "live",
      true,
    ),
    variant(
      "wake-fill-resting",
      { fixture: "resting", patch: { last } },
      "resting",
      true,
    ),
    variant("wake-fill-down", { status: 500 }, "down", true),
  ];
}

/** The UTC day of an attribute's instant, or the attribute itself when it doesn't parse. */
const utcDay = (value: string | null) =>
  value !== null && !Number.isNaN(Date.parse(value))
    ? new Date(Date.parse(value)).toISOString().slice(0, 10)
    : String(value);

const DAY_MS = 86_400_000;

/** U9 on one state: the hooks against the records, then the shown drawing at every window. */
async function wakeTrue(page: Page, state: WakeState) {
  const { strokes, where } = state;
  await openHome(page, 1440, 900, state.base);
  const loaded = Date.now();
  const hooks = await wakeHooks(page);
  const on = `on ${where}`;
  expect.soft(hooks.count, `[data-wake] elements ${on}`).toBe(1);
  expect
    .soft(
      {
        ariaHidden: hooks.ariaHidden,
        figure: hooks.tag === "figure" || hooks.inFigure,
        inPlan: hooks.inPlan,
        inMain: hooks.inMain,
        afterFoot: hooks.afterFoot,
        beforeRevisions: hooks.beforeRevisions,
        modelAfterPlan: hooks.modelAfterPlan,
      },
      `${WAKE}'s place ${on}`,
    )
    .toEqual({
      ariaHidden: "true",
      figure: false,
      inPlan: false,
      inMain: true,
      afterFoot: true,
      beforeRevisions: true,
      modelAfterPlan: true,
    });
  expect
    .soft(
      parseTime(hooks.from),
      `data-from (${hooks.from}), the first merge, ${on}`,
    )
    .toBe(firstTime(strokes));
  const to = parseTime(hooks.to);
  const newest = newestTime(strokes);
  if (state.told) {
    expect
      .soft(
        to >= newest && to <= loaded + 60_000 && to >= loaded - 15 * 60_000,
        `data-to (${hooks.to}) the later of the feed's asOf and the newest stroke (${new Date(newest).toISOString()}), so within 15 minutes of the load, ${on}`,
      )
      .toBe(true);
  } else {
    expect
      .soft(to, `data-to (${hooks.to}), the newest time on record, ${on}`)
      .toBe(newest);
  }
  const footN = await page.evaluate(() =>
    Number(
      (
        document.querySelector("main [data-foot-count]")?.textContent ?? ""
      ).match(/\d+/)?.[0] ?? Number.NaN,
    ),
  );
  expect
    .soft(footN, `the foot's N, the Log's count (${MERGED.length}), ${on}`)
    .toBe(MERGED.length);
  expect
    .soft(
      hooks.drawings.map((d) => d.r),
      `the drawings' floors ${on}`,
    )
    .toEqual(expect.arrayContaining(["520", "360", "200", "96"]));
  const record = new Map(strokes.map((s) => [s.sprint, s]));
  const stern = Number.isNaN(to) ? newest : to;
  // Merge order, newest first: time (the untimed at the stern), then sprint number.
  const order = [...strokes]
    .sort((a, b) => {
      const [ta, tb] = [a.at ?? stern, b.at ?? stern];
      if (ta !== tb) return tb - ta;
      return b.sprint - a.sprint;
    })
    .map((s) => s.sprint);
  const mondays = mondaysIn(firstTime(strokes), stern).map((m) =>
    new Date(m).toISOString().slice(0, 10),
  );
  for (const drawing of hooks.drawings) {
    const tag = `[data-wake-r="${drawing.r}"] ${on}`;
    const earlier = drawing.earlier.length ? Number(drawing.earlier[0]) : 0;
    expect
      .soft(drawing.earlier.length, `[data-earlier] elements in ${tag}`)
      .toBeLessThanOrEqual(1);
    expect
      .soft(
        drawing.strokes.length + earlier,
        `strokes drawn (${drawing.strokes.length}) plus data-earlier (${earlier}) in ${tag}, the Log's count`,
      )
      .toBe(MERGED.length);
    expect
      .soft(
        drawing.strokes.map((s) => s.sprint).sort((a, b) => a - b),
        `the sprints drawn in ${tag}: the newest ${drawing.strokes.length} by merge order`,
      )
      .toEqual(order.slice(0, drawing.strokes.length).sort((a, b) => a - b));
    expect
      .soft(
        drawing.strokes.flatMap((s) => {
          const want = record.get(s.sprint);
          if (!want) return [`${s.sprint}: not on record`];
          if (want.at === null)
            return s.untimed && s.at === null
              ? []
              : [
                  `${s.sprint}: want data-untimed and no data-at, got data-at ${s.at}`,
                ];
          return !s.untimed && parseTime(s.at) === want.at
            ? []
            : [
                `${s.sprint}: want data-at ${new Date(want.at).toISOString()}, got ${s.at}${s.untimed ? " and data-untimed" : ""}`,
              ];
        }),
        `strokes whose data-at isn't their record's (or the fill's) in ${tag}`,
      )
      .toEqual([]);
    expect
      .soft(
        drawing.crests.flatMap((k) => {
          const day = utcDay(k.week);
          if (!mondays.includes(day))
            return [
              `data-week ${k.week}: not a Monday after the first merge up to the stern`,
            ];
          const start = Date.parse(`${day}T00:00:00Z`);
          const want = strokes.filter((s) => {
            const t = s.at ?? stern;
            return t >= start && t < start + 7 * DAY_MS;
          }).length;
          return Number(k.merged) === want
            ? []
            : [`${day}: data-merged ${k.merged}, its week's records ${want}`];
        }),
        `crests set by hand in ${tag}`,
      )
      .toEqual([]);
    const drawn = drawing.crests.map((k) => utcDay(k.week)).sort();
    expect
      .soft(
        drawn,
        `the crests in ${tag}: every Monday from its oldest to the stern's`,
      )
      .toEqual(mondays.filter((m) => m >= (drawn[0] ?? "9999")));
  }

  // At every pinned window from 1024: merge order along the arm, each stroke inside its week.
  for (const [width, height] of WIDE_WINDOWS) {
    await page.setViewportSize({ width, height });
    const g = await wakeGeometry(page);
    const atWindow = `${on} at ${at(width, height)}`;
    expect.soft(g.drawing, `a shown [data-wake-r] ${atWindow}`).not.toBeNull();
    const apex = g.apex;
    if (!apex || !g.drawing) continue;
    const radius = new Map(
      g.marks
        .filter((m) => m.kind === "stroke")
        .map((m) => [Number(m.key), strokeCentre(apex, m).r]),
    );
    const crests = new Map(
      g.marks
        .filter((m) => m.kind === "crest")
        .map((m) => [utcDay(m.key), crestRead(apex, m).r]),
    );
    const drawnOrder = order.filter((n) => radius.has(n));
    const outOfOrder: string[] = [];
    drawnOrder.forEach((n, i) => {
      const next = drawnOrder[i + 1];
      if (next === undefined) return;
      const [a, b] = [
        radius.get(n) ?? Number.NaN,
        radius.get(next) ?? Number.NaN,
      ];
      if (!(a < b))
        outOfOrder.push(
          `${n} at ${a.toFixed(1)} not nearer the apex than ${next} at ${b.toFixed(1)}`,
        );
    });
    expect
      .soft(outOfOrder, `strokes out of merge order ${atWindow}`)
      .toEqual([]);
    const day = (t: number) => new Date(t).toISOString().slice(0, 10);
    const outside: string[] = [];
    for (const n of drawnOrder) {
      const r = radius.get(n) ?? Number.NaN;
      const monday = mondayOf(record.get(n)?.at ?? stern);
      const near = crests.get(day(monday + 7 * DAY_MS)) ?? 0;
      const far = crests.get(day(monday)) ?? Number.POSITIVE_INFINITY;
      if (!(r > near && r < far))
        outside.push(
          `${n} at ${r.toFixed(1)}, its week ${day(monday)} between ${near.toFixed(1)} and ${far.toFixed(1)}`,
        );
    }
    expect
      .soft(outside, `strokes outside their week's crests ${atWindow}`)
      .toEqual([]);
  }
}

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
 * Forge's build). At scroll 0, for each shown link and button in `main > [data-foot]`, three shots
 * of its box grown by 5 px: the drawing alone, neither, and the target alone. The
 * drawing's ink is what the first changes from the second, the target's what the third does. A
 * button's frame shows, so its whole box, grown by BUTTON_CLEAR, must hold none of the drawing's
 * ink; a link's 44 px box is a hit area, not ink, so only its visible ink (text and underline),
 * grown by INK_CLEAR, must. And
 * no interactive element in `[data-plan]` has a box meeting a target's, so a tap is never in doubt.
 */
async function rowClear(page: Page) {
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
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

test("W11 still: by B1.8's read, CLS 0 over load plus 2 s at 390 x 664 and 375 x 548 with the model loading, and through a resize from 390 x 664 to 390 x 844 and back with no input (a read that can't see a shift flagged hadRecentInput, as Chromium flags a resize's); the rules that place the narrow sheet size from svh, never vh, dvh or lvh (a source read of the applying CSS at both windows). U15, the wake inert, still and cheap: at 1440 x 900 and 390 x 664, in Full, Calm and Off, no element in [data-wake] takes focus or is a link, button or tabindex, none paints copper (light and dark), nothing in it animates, its outerHTML is at most 8,192 B in gzip at Node's default level and 49,152 B raw (K6, since sprint 97), and the model's canvas changes none of the wake's ink; in forced colours its ink marks paint CanvasText and its pencil marks GrayText with every dash kept; with scripts off its HTML and shown drawing are the scripts-on page's; and at every pinned window the sky, band and foot keep the heights recorded on the sprint's base (the foot's lead line set to one word)", async ({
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

  // U15: inert, still and cheap.
  const served = new Map<string, { html: string; shown: (string | null)[] }>();
  for (const [width, height] of WAKE_STILL) {
    const k = at(width, height);
    for (const scheme of SCHEMES) {
      const where = `at ${k}, ${scheme}`;
      const run = await openModel(browser, { width, height, scheme });
      try {
        await run.goto();
        await run.waitFor(REST, FIRST).catch(() => undefined);
        await motionReady(run.page);
        const page = run.page;
        const hooks = await wakeHooks(page);
        if (scheme === "light")
          served.set(k, { html: await wakeHtml(page), shown: hooks.shown });
        expect.soft(hooks.count, `[data-wake] elements ${where}`).toBe(1);
        // K6 (.crew/sprint/97/contract.md, call 4): weighed as it's served, gzip at Node's default
        // level, with the raw bytes a backstop on the DOM.
        expect
          .soft(hooks.bytes, `[data-wake]'s outerHTML in bytes ${where}`)
          .toBeLessThanOrEqual(WAKE_BYTES);
        expect
          .soft(
            gzipSync(await wakeHtml(page)).length,
            `[data-wake]'s outerHTML in gzip bytes ${where}`,
          )
          .toBeLessThanOrEqual(WAKE_GZIP);
        for (const mode of MODES) {
          const how = `${where}, ${mode}`;
          if (mode !== "Full") await pressMode(run, mode);
          const inert = await wakeInert(page);
          expect
            .soft(
              inert.focusable,
              `elements in [data-wake] that take focus ${how}`,
            )
            .toEqual([]);
          expect
            .soft(inert.copper, `copper painted in [data-wake] ${how}`)
            .toEqual([]);
          expect
            .soft(inert.animations, `animations in [data-wake] ${how}`)
            .toEqual([]);
          const cover = await canvasCover(page);
          if (cover) {
            expect
              .soft(cover.ink, `the wake's ink pixels ${how}`)
              .toBeGreaterThan(0);
            expect
              .soft(cover.covered, `wake ink the model's canvas changes ${how}`)
              .toBe(0);
          }
        }
        expect.soft(run.errors, `console errors ${where}`).toEqual([]);
      } finally {
        await run.close();
      }
    }

    // Forced colours: ink is CanvasText and pencil GrayText, the dashes kept.
    const marksIn = async (forcedColors: "active" | "none") => {
      const run = await openModel(browser, {
        width,
        height,
        refuse: true,
        forcedColors,
      });
      try {
        await run.goto();
        const g = await wakeGeometry(run.page);
        const tokens = await run.page.evaluate(() => {
          const probe = document.createElement("span");
          document.body.append(probe);
          const read = (value: string) => {
            probe.style.color = value;
            return getComputedStyle(probe).color;
          };
          const out = {
            ink: read("var(--foreground)"),
            pencil: read("var(--pencil)"),
            canvasText: read("CanvasText"),
            grayText: read("GrayText"),
          };
          probe.remove();
          return out;
        });
        return { marks: g.marks, tokens };
      } finally {
        await run.close();
      }
    };
    const plain = await marksIn("none");
    const forced = await marksIn("active");
    expect
      .soft(forced.marks.length, `the wake's marks in forced colours at ${k}`)
      .toBe(plain.marks.length);
    const wrong: string[] = [];
    plain.marks.forEach((mark, i) => {
      const f = forced.marks[i];
      const name = `${mark.kind} ${mark.key ?? i}`;
      if (!f) return;
      const want =
        mark.stroke === plain.tokens.ink
          ? forced.tokens.canvasText
          : mark.stroke === plain.tokens.pencil
            ? forced.tokens.grayText
            : null;
      if (want !== null && f.stroke !== want)
        wrong.push(`${name}: ${f.stroke}, want ${want}`);
      if (JSON.stringify(f.dash) !== JSON.stringify(mark.dash))
        wrong.push(
          `${name}: dashes ${f.dash.join(" ")}, were ${mark.dash.join(" ")}`,
        );
    });
    expect
      .soft(
        plain.marks.filter(
          (m) =>
            m.stroke === plain.tokens.ink || m.stroke === plain.tokens.pencil,
        ).length,
        `the wake's ink and pencil marks at ${k}`,
      )
      .toBeGreaterThan(plain.marks.length > 0 ? 0 : -1);
    expect.soft(wrong, `the wake in forced colours at ${k}`).toEqual([]);

    // Scripts off: the same HTML and the same drawing shown.
    const bare = await openModel(browser, { width, height, noScript: true });
    try {
      await bare.goto();
      const off = await wakeHooks(bare.page);
      const on = served.get(k);
      expect.soft(off.count, `[data-wake] with scripts off at ${k}`).toBe(1);
      expect
        .soft(off.shown, `the shown drawing with scripts off at ${k}`)
        .toEqual(on?.shown);
      expect
        .soft(
          (await wakeHtml(bare.page)) === on?.html,
          `[data-wake]'s HTML with scripts off is the scripts-on page's at ${k}`,
        )
        .toBe(true);
    } finally {
      await bare.close();
    }
  }

  // No sky, band or foot height changes at any pinned window.
  const context = await browser.newContext();
  try {
    await context.addInitScript(refuseWebGl);
    const page = await context.newPage();
    const moved: string[] = [];
    for (const [width, height, sky, band, foot] of HEIGHTS) {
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

/** U15's windows: the full version's and the phone's stop-rule window. */
const WAKE_STILL = [
  [1440, 900],
  [390, 664],
] as const;

/** [data-wake]'s outerHTML, or "" without one. */
const wakeHtml = (page: Page) =>
  page.evaluate(
    (selector) => document.querySelector(selector)?.outerHTML ?? "",
    WAKE,
  );

/** Presses a mode in the shown motion slot and waits for it to take: settled, or no canvas. */
async function pressMode(
  run: Awaited<ReturnType<typeof openModel>>,
  mode: string,
) {
  await run.page
    .locator(MOTION)
    .filter({ visible: true })
    .getByRole("button", { name: mode, exact: true })
    .click({ timeout: 5000 })
    .catch(() => undefined);
  if (mode === "Off") {
    await run.page
      .waitForFunction(
        () => !document.querySelector("[data-model] canvas"),
        null,
        {
          timeout: 5000,
        },
      )
      .catch(() => undefined);
  } else {
    await run.waitFor(REST, 10_000).catch(() => undefined);
  }
}

/**
 * U15's inert reads: every element in [data-wake] that takes focus or is a link, button or
 * tabindex, every colour it paints equal to copper (--accent), and its animations, subtree too.
 */
function wakeInert(page: Page) {
  return page.evaluate((selector) => {
    const wake = document.querySelector(selector);
    const probe = document.createElement("span");
    probe.style.color = "var(--accent)";
    document.body.append(probe);
    const copper = getComputedStyle(probe).color;
    probe.remove();
    const els = wake ? [wake, ...wake.querySelectorAll("*")] : [];
    const name = (el: Element) =>
      `<${el.tagName.toLowerCase()}${[...el.attributes]
        .filter((a) => a.name.startsWith("data-"))
        .map((a) => ` ${a.name}="${a.value}"`)
        .join("")}>`;
    const focusable = els
      .filter((el) => {
        if (
          el.matches(
            'a[href], area[href], button, input, select, textarea, iframe, summary, [tabindex], [contenteditable]:not([contenteditable="false"])',
          )
        )
          return true;
        const f = el as HTMLElement;
        f.focus?.();
        const took = document.activeElement === el;
        if (took) f.blur();
        return took;
      })
      .map(name);
    const copperOn = els.flatMap((el) => {
      const s = getComputedStyle(el);
      return (
        [
          "color",
          "fill",
          "stroke",
          "backgroundColor",
          "borderTopColor",
          "outlineColor",
          "textDecorationColor",
        ] as const
      )
        .filter((p) => s[p] === copper)
        .map((p) => `${name(el)} ${p}`);
    });
    return {
      focusable,
      copper: copperOn,
      animations: (wake?.getAnimations({ subtree: true }) ?? []).map(
        (a) =>
          `${a.constructor.name} ${(a as CSSAnimation).animationName ?? ""}`,
      ),
    };
  }, WAKE);
}

/**
 * Whether the model's canvas changes the wake's ink (U15): three shots of the shown drawing's box,
 * as served, with the canvas hidden, and with the canvas and the wake hidden. The wake's ink is
 * where the last two differ; the canvas covers it where the first two differ there too.
 */
async function canvasCover(page: Page) {
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  const box = await page.evaluate((selector) => {
    const drawing = [
      ...document.querySelectorAll(`${selector} [data-wake-r]`),
    ].find((el) => el.getClientRects().length > 0);
    if (!drawing) return null;
    const r = drawing.getBoundingClientRect();
    const left = Math.max(0, r.left);
    const top = Math.max(0, r.top);
    return {
      x: left,
      y: top,
      width: Math.min(innerWidth, r.right) - left,
      height: Math.min(innerHeight, r.bottom) - top,
    };
  }, WAKE);
  if (!box || box.width < 1 || box.height < 1) return null;
  const clip = whole(box);
  const shot = async (css: string) => {
    const style = css ? await page.addStyleTag({ content: css }) : null;
    const image = decodePng(await page.screenshot({ clip }));
    await style?.evaluate((el) => (el as Element).remove());
    return image;
  };
  const noCanvas = "[data-model] canvas { visibility: hidden !important; }";
  const all = await shot("");
  const without = await shot(noCanvas);
  const bare = await shot(
    `${noCanvas} ${WAKE}, ${WAKE} * { visibility: hidden !important; }`,
  );
  const ink = changed(without, bare);
  const moved = changed(all, without);
  return {
    ink: ink.filter(Boolean).length,
    covered: ink.filter((on, k) => on && moved[k]).length,
  };
}
