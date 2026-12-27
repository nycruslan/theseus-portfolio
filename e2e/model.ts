import type { Page, TestInfo } from "@playwright/test";
import { LENGTH } from "../lib/half-model";
import { type Layout, NARROW, WIDE } from "../lib/hull-layouts";
import { coverage, decodePng, encodePng, type Image } from "./pixels";
import type { ModelRun } from "./webgl";

// What the B3 checks share beyond the harness (.crew/sprint/25/contract.md, B3.1 to B3.9): the
// loft's constants as decision 7 states them, the selectors the contract names, and the
// screenshots with the rest of the page hidden that S4 and S5 measure on. Sprint 26
// (.crew/sprint/26/contract.md) runs the model at every width, on the drawing the page shows:
// `.plan-wide` from 768 px, `.plan-narrow` below it, each with its own cap and growth.

/** The loft's duration (notes-iris.md 1; decision 7 keeps it). */
export const DURATION = 2400;
/**
 * The phone's settled turn, in degrees (spike S5's pose; notes-iris.md, 2), and how far a pose read
 * back from a frame may sit from it: Iris's tolerance for B3.2.
 */
// Sprint 126 (Lb2): Pixel's settled pose for the phone's crop, yaw -32 (-36 until then), Iris's
// direction.md 3 ("Pixel's 3D read (yaw -32)").
export const POSE_NARROW = { yaw: -32, pitch: 16 };
export const POSE_TOLERANCE = 2;
/** Below this width the page shows `.plan-narrow`, from it `.plan-wide` (48rem). */
const BREAK = 768;
/** The drawing shown at a viewport width, and its layout in lib/hull-layouts.ts. */
export const drawingAt = (width: number) =>
  width < BREAK ? ".plan-narrow" : ".plan-wide";
export const layoutOf = (drawing: string): Layout =>
  drawing === ".plan-narrow" ? NARROW : WIDE;
/** The pixel-ratio cap at a width (sprint 26, "Quality"): 1.5 below 768 px, 2 from it. */
export const capAt = (width: number, dpr: number) =>
  Math.min(dpr, width < BREAK ? 1.5 : 2);
/** The most triangles a frame may submit at a width, line quads included: the level's budget. */
export const TRIANGLES_AT = (width: number) =>
  width < BREAK ? 12_000 : 30_000;
/** One frame at 60 fps, the clock's animation-frame step. */
export const FRAME = 1000 / 60;
const EASE_K = 7;
const EASE_IN = 0.05;

/** The eased progress, word for word from decision 7 (notes-iris.md 2). */
export function ease(u: number) {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  const t = Math.min(1, u / EASE_IN);
  return ((1 - 2 ** (-EASE_K * u)) / (1 - 2 ** -EASE_K)) * t * t * (3 - 2 * t);
}

export const MODEL = "[data-model]";
export const CANVAS = "[data-model] canvas";
export const TITLE = "main > header";
export const REVISIONS = 'section[aria-labelledby="revisions"]';
export const BAR = "header:has(nav)";
/** Every state with the canvas showing. */
export const SHOWN = ["landed", "lofting", "settled", "still"];
/** States at rest. */
export const REST = ["settled", "still"];
/** The first wait for the model: the chunk downloads and compiles on SwiftShader. */
export const FIRST = 45_000;

/**
 * data-moment's values before the replay on / has ended (.crew/sprint/107/contract.md, Fb): since
 * Fb the replay plays on the settled hull, up to 3.2 s after data-state turns settled, so on / in
 * Full a check that means "at rest" waits past these as well (Atlas's call, sprint 107).
 */
const UNPLAYED = ["waiting", "playing"];
/**
 * How much of Playwright's clock the replay gets after data-state turns settled, in steps of
 * REPLAY_STEP: 4 s, past Fb's 3.2 s (playing within 200 ms of settled, G2, and done by its last
 * ink, at most 900 + 300 + 1600 ms in lib/model/moment.ts). Clock time, not wall time: each clock
 * frame costs a SwiftShader draw, so a wall-clock limit failed B3.7 on slower runners while the
 * replay played its length on the clock (.crew/sprint/125/).
 */
const REPLAY_STEP = 500;
const REPLAY_STEPS = 8;

const momentNow = (page: Page) =>
  page.evaluate(
    (model) =>
      document.querySelector(model)?.getAttribute("data-moment") ?? null,
    MODEL,
  );

/**
 * At rest, in real time: `[data-model]`'s data-state is one of `wanted` and its data-moment is
 * neither waiting nor playing (absent reads as at rest: the Log, /crew, Off). Returns the state.
 */
export async function restPlayed(
  run: ModelRun,
  wanted: string[] = REST,
  timeout = FIRST,
) {
  const end = Date.now() + timeout;
  const state = await run.waitFor(wanted, timeout);
  for (;;) {
    const moment = await momentNow(run.page);
    // Since sprint 129 (Ld) a load that arrives settled fades the canvas in over 240 ms of real
    // time: at rest means that fade has run out too (a played tab read the canvas at opacity 0 the
    // moment data-state turned settled, 4 of 4 on 064be9a). Nothing reads its frames here.
    if (moment === null || !UNPLAYED.includes(moment)) {
      await arrived(run.page);
      return state;
    }
    if (Date.now() > end)
      throw new Error(
        `[data-model] reached ${state} but its replay never ended in ${timeout} ms: data-moment is ${moment}`,
      );
    await new Promise((done) => setTimeout(done, 50));
  }
}

/**
 * At rest, on Playwright's clock: the clock run to two frames before the loft's duration after the
 * landed frame (one runFor fires every frame without a composite between, where a tick per real-time
 * read costs SwiftShader's readback each: 48 ticks of 50 ms passed B4.21's 90 s on a loaded run),
 * then `run.until(wanted, step, timeout)`, then the clock moved REPLAY_STEP ms at a time, at most
 * REPLAY_STEPS times, until data-moment is neither waiting nor playing. Returns the state. The
 * replay's wall-clock bound is the test's own timeout.
 */
export async function untilRestPlayed(
  run: ModelRun,
  wanted: string[] = REST,
  step = 16,
  timeout = 60_000,
) {
  const end = Date.now() + timeout;
  const landed = (await run.states()).find((s) => s.state === "landed")?.t;
  if (landed !== undefined) await runTo(run, landed + DURATION - 2 * 16);
  const state = await run.until(wanted, step, Math.max(1, end - Date.now()));
  for (let stepped = 0; ; stepped++) {
    const moment = await momentNow(run.page);
    if (moment === null || !UNPLAYED.includes(moment)) {
      // The arrival's fade runs in real time, off the clock (restPlayed's note).
      await arrived(run.page);
      return state;
    }
    if (stepped >= REPLAY_STEPS)
      throw new Error(
        `[data-model] reached ${state} on the clock but its replay never ended in ${REPLAY_STEPS * REPLAY_STEP} ms of the clock: data-moment is ${moment}`,
      );
    await run.step(REPLAY_STEP);
  }
}

export type Box = { x: number; y: number; width: number; height: number };

/** An element's box in CSS px, from the viewport's top left (the checks shoot at scroll 0). */
export function box(page: Page, selector: string) {
  return page.evaluate((css) => {
    const el = document.querySelector(css);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, width: r.width, height: r.height };
  }, selector);
}

/** A box grown outward to whole CSS px, so two shots of it line up pixel for pixel. */
export function whole({ x, y, width, height }: Box): Box {
  const [left, top] = [Math.floor(x), Math.floor(y)];
  return {
    x: left,
    y: top,
    width: Math.ceil(x + width) - left,
    height: Math.ceil(y + height) - top,
  };
}

/**
 * A screenshot of `clip` with the whole page hidden but `keep` and what's inside it, every
 * background transparent: its alpha is `keep`'s coverage (S4's method). `extra` is more CSS for
 * the shot. The style goes again after it, so the page is as it was.
 */
async function solo(
  page: Page,
  keep: string,
  clip: Box,
  extra = "",
): Promise<Image> {
  const handle = await page.addStyleTag({
    content: `html, body, body * { visibility: hidden !important; background: transparent !important; box-shadow: none !important; text-shadow: none !important; }
${keep}, ${keep} * { visibility: visible !important; }
${extra}`,
  });
  const png = await page.screenshot({ clip, omitBackground: true });
  await handle.evaluate((style) => (style as Element).remove());
  return decodePng(png);
}

/** The model's coverage: the canvas alone. */
export function modelCoverage(page: Page, clip: Box) {
  return solo(page, CANVAS, clip).then((image) => ({
    image,
    alpha: coverage(image),
  }));
}

/**
 * The drawing's silhouette as the model's must lie on it: `.ln-outline` alone, filled, so the
 * hull's closed outline and its stroke cover what the model's card and outline cover.
 */
export function outlineCoverage(page: Page, clip: Box, drawing = ".plan-wide") {
  return solo(
    page,
    `${drawing} .ln-outline`,
    clip,
    `${drawing} .ln-outline { fill: #000 !important; stroke: #000 !important; opacity: 1 !important; }`,
  ).then((image) => ({ image, alpha: coverage(image) }));
}

/** The whole viewport as a visitor sees it. */
export async function view(page: Page) {
  return decodePng(await page.screenshot());
}

/**
 * The profile's columns in a drawing (the wide one unless named), in CSS px from the viewport's
 * left: up to the bow plus S4's 40-unit margin, so the body plan's midship section, also in the
 * wide drawing's `.ln-outline`, is left out. And the hull's box, the closed outline's.
 */
export function profile(page: Page, drawing = ".plan-wide") {
  const layout = layoutOf(drawing);
  return page.evaluate(
    ({ right, drawing }) => {
      const svg = document.querySelector<SVGSVGElement>(`${drawing} svg`);
      const hull = document.querySelector<SVGPathElement>(
        `${drawing} clipPath path`,
      );
      const m = svg?.getScreenCTM();
      if (!svg || !hull || !m) return null;
      const b = hull.getBBox();
      return {
        limit: m.a * right + m.e,
        ctm: { a: m.a, d: m.d, e: m.e, f: m.f },
        hull: {
          x: m.a * b.x + m.e,
          y: m.d * b.y + m.f,
          width: m.a * b.width,
          height: m.d * b.height,
        },
      };
    },
    { right: layout.ox + LENGTH * layout.s + 40, drawing },
  );
}

/**
 * The drawing as a visitor sees it (B3.5, B3.14, B3.15): each shown plank's fill and alpha, the shown plank numbers and
 * the shown leaders. The hollow rule (notes-iris.md call 5) makes the fills transparent and hides
 * the numbers and leaders, so a leak of it shows in all three.
 */
export function drawing(page: Page) {
  return page.evaluate(() => {
    const seen = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const plan = document.querySelector("[data-plan]");
    const geometry = (el: Element) =>
      el instanceof SVGGeometryElement
        ? el
        : el.querySelector("path, polygon, rect, polyline, ellipse, circle");
    // A fill paints nothing when it is none, or its colour or opacities make it transparent.
    const alpha = (s: CSSStyleDeclaration) => {
      if (s.fill === "none" || s.fill === "transparent") return 0;
      const parts = s.fill.match(/^rgba?\((.*)\)$/)?.[1]?.split(/[\s,/]+/);
      const a = parts?.length === 4 ? Number(parts[3]) : 1;
      return a * Number(s.fillOpacity) * Number(s.opacity);
    };
    const planks = [...(plan?.querySelectorAll("[data-plank]") ?? [])]
      .filter(seen)
      .map((p) => {
        const g = geometry(p);
        const s = g ? getComputedStyle(g) : null;
        return {
          id: p.getAttribute("data-plank") ?? "",
          fill: s?.fill ?? "",
          alpha: s ? alpha(s) : 0,
        };
      });
    return {
      planks,
      numbers: [...(plan?.querySelectorAll(".plan-plank") ?? [])]
        .filter(seen)
        .map((n) => (n.textContent ?? "").trim())
        .sort(),
      leaders: [...(plan?.querySelectorAll(".ln-leader") ?? [])].filter(seen)
        .length,
    };
  });
}

export type Drawing = Awaited<ReturnType<typeof drawing>>;

/** Every text node's boxes in the document, as strings rounded to 0.01 px. */
export function textBoxes(page: Page) {
  return page.evaluate(() => {
    const out: string[] = [];
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent?.trim()) continue;
      if (node.parentElement?.closest("script, style, noscript, template"))
        continue;
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) {
        out.push(
          `"${node.textContent.trim().slice(0, 16)}" ${[r.left, r.top, r.width, r.height].map((v) => v.toFixed(2)).join(" ")}`,
        );
      }
    }
    return out;
  });
}

/**
 * The canvas's buffer, CSS size and DPR, and the shown drawing's box (`.plan-wide` from 768 px,
 * `.plan-narrow` below; `drawing` names it): the whole-pixel rule's inputs.
 */
export function canvasFit(page: Page) {
  return page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>(
      "[data-model] canvas",
    );
    const shown = [".plan-wide", ".plan-narrow"].find(
      (s) => (document.querySelector(s)?.getClientRects().length ?? 0) > 0,
    );
    const plan = shown
      ? document.querySelector(shown)?.getBoundingClientRect()
      : undefined;
    const r = canvas?.getBoundingClientRect();
    return {
      dpr: devicePixelRatio,
      buffer: canvas ? [canvas.width, canvas.height] : null,
      css: r ? [r.width, r.height] : null,
      at: r ? [r.left, r.top] : null,
      drawing: shown ?? null,
      plan: plan ? [plan.width, plan.height] : null,
      planAt: plan ? [plan.left, plan.top] : null,
    };
  });
}

/** The canvas's, the wide drawing's and [data-plan]'s boxes, and the DPR: the band rule's inputs. */
export function bandedRead(page: Page) {
  return page.evaluate(() => {
    const quad = (el: Element | null | undefined) => {
      if (!el || el.getClientRects().length === 0) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    };
    return {
      dpr: devicePixelRatio,
      canvas: quad(document.querySelector("[data-model] canvas")),
      drawing: quad(document.querySelector("main [data-plan] > .plan-wide")),
      band: quad(document.querySelector("main > [data-plan]")),
    };
  });
}

/**
 * The band rule's inputs below 768 since sprint 126 (Lb2, .crew/sprint/126/contract.md, "Budgets":
 * the canvas at most the scroller's content width x the band's height at the 1.5 cap, never the
 * drawing's box): the canvas as laid, its painted box less the band's slide (the stylesheet
 * translates the layer's children with the scroller, `--pan-x`, by the offset from the left), the
 * narrow drawing's box, and "the band" as Pixel's reach (lib/model/mount.ts on pixel/126 b1f1eaa):
 * from [data-model]'s left and [data-plan]'s top, the scroller's content width (main > header
 * [data-pan]'s scrollWidth) by [data-plan]'s height. bandedBreaks reads it as it reads the wide one.
 */
export function phoneBandedRead(page: Page) {
  return page.evaluate(() => {
    const quad = (el: Element | null | undefined) => {
      if (!el || el.getClientRects().length === 0) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    };
    const pan = document.querySelector("main > header [data-pan]");
    const scrolls =
      pan !== null &&
      ["auto", "scroll"].includes(getComputedStyle(pan).overflowX) &&
      pan.scrollWidth > pan.clientWidth;
    const el = document.querySelector("[data-model] canvas");
    // The band's slide as the stylesheet applied it, read off the canvas's own translate: exact,
    // where scrollWidth and clientWidth round (a bow frame's 351.5 px at 767 read as 351 or 352).
    const slide = el
      ? Number.parseFloat(
          getComputedStyle(el).translate.split(" ")[0] ?? "0",
        ) || 0
      : 0;
    const canvas = quad(el);
    const layer = quad(document.querySelector("main > [data-model]"));
    const plan = quad(document.querySelector("main > [data-plan]"));
    return {
      dpr: devicePixelRatio,
      /** A tall phone's scroller; a short one keeps the uncropped drawing and has none (Forge, fix round 2). */
      scrolls,
      canvas: canvas && { ...canvas, left: canvas.left - slide },
      drawing: quad(document.querySelector("main [data-plan] > .plan-narrow")),
      band:
        layer && plan && pan && scrolls
          ? {
              left: layer.left,
              top: plan.top,
              width: pan.scrollWidth,
              height: plan.height,
            }
          : null,
    };
  });
}

/**
 * The phone canvas's rule below 768, what breaks it: with the band's scroller (the tall layout),
 * Pixel's reach by bandedBreaks at the 1.5 cap's slack and the buffer at most the reach at the cap
 * (the contract's "Budgets"); without one (a short phone window, which keeps the uncropped drawing,
 * Forge's fix round 2), the drawing's box, its size and corner within 1 / ratio, as before.
 */
export async function phoneCanvasBreaks(page: Page) {
  const read = await phoneBandedRead(page);
  const fit = await canvasFit(page);
  const ratio = (fit.buffer?.[0] ?? 0) / (fit.css?.[0] || 1);
  const out: string[] = [];
  const [bw = 0, bh = 0] = fit.buffer ?? [];
  if (read.scrolls) {
    out.push(...bandedBreaks(read, 1 / 1.5));
    const cap = Math.min(read.dpr, 1.5);
    const budget =
      Math.ceil((read.band?.width ?? 0) * cap) *
      Math.ceil((read.band?.height ?? 0) * cap);
    if (bw * bh > budget)
      out.push(
        `the canvas's buffer ${bw} x ${bh} over the reach's ${read.band?.width} x ${read.band?.height} at ${cap}`,
      );
    return out;
  }
  const [cw = 0, ch = 0] = fit.css ?? [];
  const [pw = 0, ph = 0] = fit.plan ?? [];
  if (Math.max(Math.abs(cw - pw), Math.abs(ch - ph)) > 1 / ratio + 1e-3)
    out.push(`CSS ${cw} x ${ch} is off ${fit.drawing}'s ${pw} x ${ph}`);
  const corner = Math.max(
    Math.abs((fit.at?.[0] ?? 0) - (fit.planAt?.[0] ?? -99)),
    Math.abs((fit.at?.[1] ?? 0) - (fit.planAt?.[1] ?? -99)),
  );
  if (corner > 1 / ratio + 1e-3)
    out.push(
      `the canvas's corner is ${corner.toFixed(3)} px off ${fit.drawing}'s`,
    );
  return out;
}

/**
 * Where the canvas stands from 768 on `/` since sprint 124 (La, .crew/sprint/124/contract.md,
 * "Budgets": the canvas no larger than [data-plan]'s box, never the drawing's), by Pixel's rule on
 * pixel/124 (lib/model/mount.ts, banded): n is the least of 1 to 4 with n x DPR whole; the canvas's
 * corner is the first point at or inside the band's corner whose offset from the drawing's corner is
 * a whole multiple of n CSS px on each axis, and its far corner the last such point at or inside
 * the band's far corner, so it lies inside the band, its corner 0 to n px in from the band's and its
 * CSS size a whole multiple of n, 0 to 2n px under the band's (Atlas's restatement on 6dcc3d9). "The
 * band" is the part of it the drawing covers, the band itself at every pinned window (B3.8 on 558c121
 * resizes to bands taller than the drawing).
 * Lengths hold to layout's 1/64 px. What breaks it, in words.
 */
export function bandedBreaks(
  read: Awaited<ReturnType<typeof bandedRead>>,
  /**
   * Below 768 (sprint 126) the cap is 1.5 at any DPR, so the canvas's CSS size is its whole buffer
   * over 1.5 and lands within 1 / 1.5 px of the lattice, as B3.1 held the phone's canvas to its
   * drawing's box before: `slack` is that, and the size clauses take it in place of whole n.
   */
  slack = 0,
) {
  const { canvas: c, drawing: d, band, dpr } = read;
  if (!c || !d || !band) return ["no canvas, wide drawing or [data-plan]"];
  // The part of the drawing the band shows: the band itself wherever the drawing covers it (every
  // pinned window), and the drawing's own edge where a resized band is taller than it (B3.8's
  // 1440 to 1100), since the canvas is never the drawing's box past the band nor past the drawing.
  const left = Math.max(band.left, d.left);
  const top = Math.max(band.top, d.top);
  const b = {
    left,
    top,
    width: Math.min(band.left + band.width, d.left + d.width) - left,
    height: Math.min(band.top + band.height, d.top + d.height) - top,
  };
  const n =
    [1, 2, 3, 4].find((k) => Math.abs(k * dpr - Math.round(k * dpr)) < 1e-6) ??
    4;
  const eps = 1 / 64 + 1e-3;
  const size = eps + slack;
  const out: string[] = [];
  for (const [axis, off] of [
    ["left", c.left - d.left],
    ["top", c.top - d.top],
  ] as const) {
    const k = off / n;
    if (Math.abs(k - Math.round(k)) * n > eps)
      out.push(
        `the canvas's ${axis} is ${off.toFixed(3)} px from the drawing's, not a whole ${n}`,
      );
  }
  const inLeft = c.left - b.left;
  const inTop = c.top - b.top;
  const underW = b.left + b.width - (c.left + c.width);
  const underH = b.top + b.height - (c.top + c.height);
  if (inLeft < -eps || inTop < -eps || underW < -size || underH < -size)
    out.push(
      `the canvas ${JSON.stringify(c)} isn't inside [data-plan] ${JSON.stringify(b)}`,
    );
  if (inLeft > n + eps || inTop > n + eps)
    out.push(
      `the canvas's corner is ${inLeft.toFixed(3)}, ${inTop.toFixed(3)} px in from the band's, over ${n}`,
    );
  for (const [what, length, short] of [
    ["width", c.width, b.width - c.width],
    ["height", c.height, b.height - c.height],
  ] as const) {
    if (short < -size || short > 2 * n + size)
      out.push(
        `the canvas's ${what} is ${short.toFixed(3)} px under the band's, not 0 to ${2 * n}`,
      );
    if (slack === 0 && Math.abs(length / n - Math.round(length / n)) * n > eps)
      out.push(
        `the canvas's CSS ${what} ${length.toFixed(3)} isn't a whole ${n}`,
      );
  }
  return out;
}

/**
 * How far a ratio read as buffer / CSS may sit from the cap: the buffer is whole pixels and the CSS
 * size the buffer over the ratio, so the two agree to rounding.
 */
export const RATIO_EPSILON = 1e-3;

/** A frame's pixel ratio, its buffer's width over its CSS width. */
export const ratioOf = (frame: { buffer: number[]; css: number[] }) =>
  (frame.buffer[0] ?? 0) / (frame.css[0] || Number.NaN);

/** The page's clock time, performance.now(), which Playwright's clock drives. */
function now(page: Page) {
  return page.evaluate(() => performance.now());
}

/** With the clock: runs it to `t`, firing every timer and frame on the way. */
export async function runTo(run: ModelRun, t: number) {
  const at = await now(run.page);
  if (t > at) await run.step(Math.ceil(t - at));
}

/** Waits in real time, from the test: the page's own timers may be on the clock. */
export const pause = (ms: number) =>
  new Promise((done) => setTimeout(done, ms));

/**
 * Chromium's touch slop, CSS px: a drag scrolls only once the finger has moved this far, so a
 * drag of d px scrolls d less about 15 (measured: 150 px dragged, 135 scrolled).
 */
export const TOUCH_SLOP = 16;

/**
 * A finger dragged up the screen from (x, y) by `distance` CSS px in 10 moves a frame apart, then
 * held still before it lifts, so the page scrolls by the drag and doesn't fling on. Needs a
 * context with touch. Real input through the protocol: Playwright's touchscreen only taps.
 */
export async function touchDrag(
  page: Page,
  x: number,
  y: number,
  distance: number,
) {
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", at: number) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y: at }],
    });
  await touch("touchStart", y);
  for (let i = 1; i <= 10; i++) {
    await touch("touchMove", y - (distance * i) / 10);
    await pause(16);
  }
  for (let i = 0; i < 6; i++) {
    await pause(50);
    await touch("touchMove", y - distance);
  }
  await touch("touchEnd", y - distance);
  await cdp.detach();
}

/** Attaches an image to the test's report. */
export async function attach(testInfo: TestInfo, name: string, image: Image) {
  await testInfo.attach(name, {
    body: encodePng(image),
    contentType: "image/png",
  });
}

/** A number for the report, beside its floor note. */
export function note(testInfo: TestInfo, type: string, description: string) {
  testInfo.annotations.push({ type, description });
  console.log(`[${type}] ${description}`);
}

/** Median, p95 and max of a list. */
export function stats(values: number[]) {
  const v = [...values].sort((a, b) => a - b);
  const q = (p: number) =>
    v[Math.min(v.length - 1, Math.floor(p * v.length))] ?? Number.NaN;
  return {
    n: v.length,
    median: +q(0.5).toFixed(2),
    p95: +q(0.95).toFixed(2),
    max: +(v.at(-1) ?? Number.NaN).toFixed(2),
  };
}

/**
 * Waits out the settled frame's arrival: since sprint 129 (Ld, Iris's call 2) a settled open
 * without the loft (a reload in this visit, Calm) fades the canvas in over 240 ms of CSS, which
 * runs in real time, off Playwright's clock. Shot the moment `/` rests, the canvas was mid-fade
 * (opacity 0 at data-marked in Calm, 0.07 four clock frames after a reload's rest, on 422dedd), so
 * every animation on the canvas and its holders is awaited to its end first (G5, G6, B3.7). No
 * bound moves where it is used.
 */
export async function arrived(page: Page) {
  await page.evaluate(async () => {
    const canvas = document.querySelector("[data-model] canvas");
    if (!canvas) return;
    const fades: Promise<unknown>[] = [];
    for (let e: Element | null = canvas; e; e = e.parentElement) {
      // A style read first, so a transition the state just asked for exists to be awaited.
      getComputedStyle(e).opacity;
      for (const a of e.getAnimations())
        if (a.timeline === document.timeline)
          fades.push(
            a.finished.catch((error: unknown) => {
              // An arrival cut short (a press) cancels its fade: AbortError alone is expected.
              if (
                !(error instanceof DOMException && error.name === "AbortError")
              )
                throw error;
            }),
          );
    }
    await Promise.all(fades);
  });
}
