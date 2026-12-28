import { type Browser, expect, type Page } from "@playwright/test";
import { type Crew, crewTest as test, untilHome } from "./crew-feed";
import { MOTION } from "./helpers";
import {
  type Box,
  box,
  DURATION,
  FIRST,
  FRAME,
  note,
  pause,
  REST,
  restPlayed,
  runTo,
  whole,
} from "./model";
import { hoverPick, pickHolds } from "./open-face";
import { channelDelta, crop, decodePng, type Image } from "./pixels";
import { MERGED, SEATED } from "./retros";
import { recordsUpTo } from "./ship";
import { type ModelOptions, type ModelRun, openModel } from "./webgl";

// Sprint 129, Ld: the move in is cut under its own stop rule (decision 5), and the crew builds how
// the settled frame arrives instead (.crew/sprint/129/contract.md; Iris's direction.md, "What a
// visitor would notice, as checks", 1 to 11; the contract's 12). Here MI1, MI2, MI5 to MI10 and
// MI12, each named by its check's number. The rest are kept checks, read where they stand:
// - 3 (the clock: lofting on the frame after landed, settled at the duration, the replay playing on
//   the next frame and done at its schedule's end) is B3.2 (e2e/model-loft.spec.ts) and G2 and G4
//   (e2e/ship-moment.spec.ts, e2e/canvas-replay.spec.ts), unedited;
// - 4 (the name first, the LCP text) is B3.9 (e2e/model-cost.spec.ts) and S6
//   (e2e/home-plank.spec.ts), unedited;
// - 9 (reduced motion) is B3.4 and B3.21, unedited, and widened here as MI9: reduce's arrival
//   reads as Calm's (decision 7);
// - 11 (the budgets): the chunk's +950 B is G7's and B4.23's (Ld's share taken into every clause);
//   CLS 0 across every fade and at most 8 draws a frame through the mid-motion fade are read in MI6,
//   MI7 and MI8 themselves.
// Every 3D read here is SwiftShader's, headless Chromium's software WebGL.

const SWIFTSHADER =
  "SwiftShader, headless Chromium's software WebGL: a floor, not a GPU's number";

type Size = { width: number; height: number; dpr: number };
const DESK: Size = { width: 1440, height: 900, dpr: 1 };
const TABLET: Size = { width: 1024, height: 768, dpr: 1 };
const PHONE: Size = { width: 390, height: 664, dpr: 2 };
const SMALL: Size = { width: 320, height: 568, dpr: 2 };
const at = ({ width, height, dpr }: Size) =>
  `${width} x ${height} at DPR ${dpr}`;

/** The fade every settled arrival takes (Iris's call 2: reduced motion's call 8), ms. */
const FADE_MS = 240;
/**
 * How far a frame's read may sit off the fade's line: a frame and a half of the 240 ms (a frame
 * is 0.07 of it), so a fade that starts on the frame after the state, as reduce's does, holds.
 */
const FADE_SLACK = 0.1;
/**
 * The hull never empties (Iris's check 6 as amended in 48ee684, decision 7): the canvas's opacity
 * plus a 2D plank's fill alpha times its opacity is at least this at every frame read, and 1 at
 * both ends (ENDS for rounding). Pixel's 5b2da34 dips to 0.80 at 120 ms, which Iris can't see.
 */
const FLOOR = 0.75;
/**
 * How late after the first frame painted with data-state the fade may start, ms. A CSS transition
 * starts when the compositor has it ready: on Pixel's 422dedd it started 0 to 50 ms after that
 * frame (3 frames) under 4 workers, past the next frame read on 2 of 6 arrivals, which red-first's
 * "by the next frame read" failed on a correct build. The 2D stands whole meanwhile (the sum is 1).
 */
const START_MS = 100;
const ENDS = 0.02;

// ---------------------------------------------------------------------------------------------
// The in-page reads. Each is an init script, so self-contained: Playwright sends its source.

type FrameRead = {
  t: number;
  state: string | null;
  moment: string | null;
  /** The canvas's box, CSS px from the viewport. */
  canvas: [number, number, number, number];
  /** The canvas's own ink (alpha over 200) as CSS px from the viewport: x, y, width, height. */
  ink: [number, number, number, number] | null;
  /** The shown [data-boxed] number's box. */
  boxed: [number, number, number, number] | null;
  /** transform, translate, scale and rotate on [data-model], then on its canvas. */
  moves: string[];
  /** The band's --pan-x on [data-model] (the phone's pan; empty from 768). */
  pan: string;
};

/**
 * Every frame the model draws, read in the task that drew it (a microtask after its first draw
 * call, so before the browser presents it): its state, the canvas's box and own ink, the shown
 * boxed number and the CSS moves on the layer and its canvas. With Playwright's clock the frames
 * come one by one, so this is every 16 ms frame of the loft at no screenshot's cost.
 */
function readFrames() {
  const frames: FrameRead[] = [];
  (window as Window & { __mi?: FrameRead[] }).__mi = frames;
  const rect = (e: Element) => {
    const r = e.getBoundingClientRect();
    return [r.x, r.y, r.width, r.height] as [number, number, number, number];
  };
  const read = (canvas: HTMLCanvasElement) => {
    const host = canvas.closest("[data-model]");
    if (!host) return;
    const copy = document.createElement("canvas");
    [copy.width, copy.height] = [canvas.width, canvas.height];
    const g = copy.getContext("2d", { willReadFrequently: true });
    let ink: FrameRead["ink"] = null;
    const r = canvas.getBoundingClientRect();
    if (g && canvas.width && canvas.height) {
      g.drawImage(canvas, 0, 0);
      const d = g.getImageData(0, 0, copy.width, copy.height).data;
      let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
      for (let y = 0; y < copy.height; y++)
        for (let x = 0; x < copy.width; x++)
          if ((d[(y * copy.width + x) * 4 + 3] ?? 0) > 200) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
      const s = r.width / canvas.width;
      if (x1 >= x0)
        ink = [
          r.x + x0 * s,
          r.y + y0 * s,
          (x1 - x0 + 1) * s,
          (y1 - y0 + 1) * s,
        ];
    }
    const boxed = [...document.querySelectorAll("[data-boxed]")].find((e) =>
      e.checkVisibility(),
    );
    const moves = [host, canvas].flatMap((e) => {
      const cs = getComputedStyle(e);
      return [cs.transform, cs.translate, cs.scale, cs.rotate];
    });
    frames.push({
      t: performance.now(),
      state: host.getAttribute("data-state"),
      moment: host.getAttribute("data-moment"),
      canvas: rect(canvas),
      ink,
      boxed: boxed ? rect(boxed) : null,
      moves,
      pan: getComputedStyle(host).getPropertyValue("--pan-x").trim(),
    });
  };
  let open = false;
  for (const name of ["WebGLRenderingContext", "WebGL2RenderingContext"]) {
    const proto = (
      window as unknown as Record<
        string,
        { prototype: Record<string, unknown> } | undefined
      >
    )[name]?.prototype;
    if (!proto) continue;
    for (const method of Object.getOwnPropertyNames(proto)) {
      if (!/^(drawArrays|drawElements)/.test(method)) continue;
      const draw = proto[method];
      if (typeof draw !== "function") continue;
      proto[method] = function (
        this: WebGLRenderingContext,
        ...args: unknown[]
      ) {
        const canvas = this.canvas;
        if (
          !open &&
          canvas instanceof HTMLCanvasElement &&
          canvas.closest("[data-model]")
        ) {
          open = true;
          queueMicrotask(() => {
            open = false;
            read(canvas);
          });
        }
        return (draw as (...a: unknown[]) => unknown).apply(this, args);
      };
    }
  }
}

const framesRead = (page: Page) =>
  page.evaluate(
    () => (window as Window & { __mi?: FrameRead[] }).__mi?.slice() ?? [],
  );

type PanRead = {
  t: number;
  state: string | null;
  moment: string | null;
  scroll: number;
  /** --pan-x on [data-pan] and on [data-model], and the canvas's translate. */
  values: [string, string | null, string | null];
};

/**
 * From the document's first animation frame until the replay is done: each frame, the phone
 * band's scroll and pan as the page holds them (check 5). Its own loop, which draws nothing.
 */
function watchPan() {
  const reads: PanRead[] = [];
  (window as Window & { __pan?: PanRead[] }).__pan = reads;
  const until = performance.now() + 30_000;
  const loop = () => {
    const pan = document.querySelector("[data-pan]");
    const host = document.querySelector("[data-model]");
    const canvas = host?.querySelector("canvas");
    if (pan instanceof HTMLElement) {
      reads.push({
        t: performance.now(),
        state: host?.getAttribute("data-state") ?? null,
        moment: host?.getAttribute("data-moment") ?? null,
        scroll: pan.scrollLeft,
        values: [
          getComputedStyle(pan).getPropertyValue("--pan-x").trim(),
          host
            ? getComputedStyle(host).getPropertyValue("--pan-x").trim()
            : null,
          canvas ? getComputedStyle(canvas).translate : null,
        ],
      });
    }
    const done =
      host?.hasAttribute("data-state") &&
      host.getAttribute("data-moment") === "done";
    if (!done && performance.now() < until) requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

type ArrivalRead = {
  why: "state" | "frame";
  /** The document timeline's time: a CSS fade's own clock. */
  t: number;
  state: string | null;
  /** The canvas's opacity times every ancestor's. */
  canvas: number;
  /** A 2D plank's fill colour's alpha over its value before any state. */
  fill: number;
  /**
   * The same plank's paint: that alpha times its opacities up to main (`--hull-fade` among them),
   * over its value before any state: Iris's amended "fill alpha times its opacity" (48ee684).
   */
  painted: number;
  /**
   * The earliest start time of an opacity animation on the canvas or an ancestor (a CSS or WAAPI
   * fade's own start), or null: a fade the chunk writes frame by frame has none.
   */
  start: number | null;
};

/**
 * The settled frame's arrival (checks 6, 7 and 9). Each animation frame before any data-state,
 * every 2D plank's fill colour's alpha and its paint (that alpha times its opacities up to main) as
 * the base; at the first data-state, the plank with the largest paint; then from the state, each animation frame for 600 ms after the
 * first one, the canvas's opacity and that fill's share of its base, on the document timeline's
 * clock, which a CSS or WAAPI fade keeps, with the fade's own start where it has one (the frame
 * after the state comes late on SwiftShader, and a transition starts on a later frame still: under
 * reduce at 1440 x 900, 33 ms after the first frame read on one run, at it on another).
 */
function watchArrival() {
  const reads: ArrivalRead[] = [];
  const w = window as Window & { __arrival?: ArrivalRead[]; __base?: number };
  w.__arrival = reads;
  const opacity = (el: Element | null, stop: Element | null) => {
    let o = 1;
    for (let e = el; e && e !== stop; e = e.parentElement)
      o *= Number(getComputedStyle(e).opacity);
    return o;
  };
  const alpha = (color: string) => {
    const m = color.match(/rgba?\(([^)]+)\)/);
    if (!m) return 0;
    const parts = (m[1] ?? "").split(/[\s,/]+/).filter(Boolean);
    return parts.length > 3 ? Number(parts[3]) : 1;
  };
  const plank = () => {
    const host = document.querySelector("[data-model]");
    const plan = host?.previousElementSibling;
    const drawing = plan?.querySelector(
      matchMedia("(min-width: 48rem)").matches ? ".plan-wide" : ".plan-narrow",
    );
    const paths = [
      ...(drawing?.querySelectorAll(
        "path[data-plank][data-sprint]:not([data-pencil])",
      ) ?? []),
    ];
    return { host, plan, paths };
  };
  const fillOf = (path: Element) => alpha(getComputedStyle(path).fill);
  const paintOf = (path: Element, plan: Element | null | undefined) =>
    fillOf(path) * opacity(path, plan?.parentElement ?? null);
  const fadeStart = (canvas: Element) => {
    let start: number | null = null;
    for (let e: Element | null = canvas; e; e = e.parentElement)
      for (const a of e.getAnimations()) {
        const effect = a.effect as KeyframeEffect | null;
        const fades =
          (a as CSSTransition).transitionProperty === "opacity" ||
          (effect?.getKeyframes() ?? []).some((k) => "opacity" in k);
        const t = a.startTime === null ? null : Number(a.startTime);
        if (fades && a.timeline === document.timeline && t !== null)
          start = start === null ? t : Math.min(start, t);
      }
    return start;
  };
  type Base = { path: Element; base: number; paint: number };
  let bases: Base[] = [];
  let chosen: Base | null = null;
  const before = () => {
    const { host, plan, paths } = plank();
    if (host?.hasAttribute("data-state")) return;
    bases = paths.map((path) => ({
      path,
      base: fillOf(path),
      paint: paintOf(path, plan),
    }));
    requestAnimationFrame(before);
  };
  requestAnimationFrame(before);
  const read = (why: ArrivalRead["why"]) => {
    const { host, plan } = plank();
    const canvas = host?.querySelector("canvas");
    if (!host || !canvas || !chosen) return;
    reads.push({
      why,
      t: Number(document.timeline.currentTime ?? Number.NaN),
      state: host.getAttribute("data-state"),
      canvas: opacity(canvas, document.documentElement),
      fill: fillOf(chosen.path) / chosen.base,
      painted: paintOf(chosen.path, plan) / chosen.paint,
      start: fadeStart(canvas),
    });
  };
  let started = false;
  new MutationObserver(() => {
    if (
      started ||
      !document.querySelector("[data-model]")?.hasAttribute("data-state")
    )
      return;
    started = true;
    chosen = bases.reduce<Base | null>(
      (best, b) =>
        b.base > 0.05 && b.paint > (best?.paint ?? 0.05) ? b : best,
      null,
    );
    w.__base = chosen?.paint ?? Number.NaN;
    read("state");
    let first = Number.NaN;
    const loop = (now: number) => {
      read("frame");
      if (Number.isNaN(first)) first = now;
      if (now - first < 600) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }).observe(document, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["data-state"],
  });
}

/**
 * The real-time loft's frames (check 10): each animation-frame callback's timestamp and the
 * model's state before and after it, and the shown boxed number's middle on the frames that set
 * landed, the first lofting frame and rest. The rAF stamps are the loft's own clock.
 */
type Stamp = {
  now: number;
  before: string | null;
  after: string | null;
  at: [number, number] | null;
};
function stampFrames() {
  const log: Stamp[] = [];
  (window as Window & { __stamps?: Stamp[] }).__stamps = log;
  const raf = window.requestAnimationFrame.bind(window);
  const middle = (): [number, number] | null => {
    const b = [...document.querySelectorAll("[data-boxed]")].find((e) =>
      e.checkVisibility(),
    );
    const r = b?.getBoundingClientRect();
    return r ? [r.x + r.width / 2, r.y + r.height / 2] : null;
  };
  const stateNow = () =>
    document.querySelector("[data-model]")?.getAttribute("data-state") ?? null;
  window.requestAnimationFrame = (callback) =>
    raf((now) => {
      const before = stateNow();
      callback(now);
      const after = stateNow();
      if (before === after && after !== "lofting") return;
      const read =
        after === "landed" ||
        after === "settled" ||
        after === "still" ||
        (after === "lofting" && !log.some((s) => s.after === "lofting"));
      log.push({ now, before, after, at: read ? middle() : null });
    });
}

type HookLog = { t: number; name: string; value: string | null }[];

/** data-unloft, data-unloft-n and data-state on [data-model], with performance.now() (check 12). */
function logUnloft() {
  const log: HookLog = [];
  (window as Window & { __unloft?: HookLog }).__unloft = log;
  new MutationObserver((records) => {
    for (const r of records)
      if (
        r.type === "attributes" &&
        r.target instanceof Element &&
        r.target.matches("[data-model]") &&
        r.attributeName
      )
        log.push({
          t: performance.now(),
          name: r.attributeName,
          value: r.target.getAttribute(r.attributeName),
        });
  }).observe(document, {
    subtree: true,
    attributes: true,
    attributeFilter: ["data-unloft", "data-unloft-n", "data-state"],
  });
}

/** Every layout shift with its sources' nearest band hook, input or not (the fades' CLS). */
type Shift = { t: number; value: number; input: boolean; inBand: boolean };
function watchShifts() {
  const shifts: Shift[] = [];
  (window as Window & { __shifts?: Shift[] }).__shifts = shifts;
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      const s = e as PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
        sources?: { node?: Node | null }[];
      };
      shifts.push({
        t: s.startTime,
        value: s.value,
        input: s.hadRecentInput,
        inBand: (s.sources ?? []).some((src) => {
          const n = src.node;
          const el = n instanceof Element ? n : n?.parentElement;
          return Boolean(el?.closest("main > [data-plan], [data-model]"));
        }),
      });
    }
  }).observe({ type: "layout-shift", buffered: true });
}

const shiftsRead = (page: Page) =>
  page.evaluate(
    () => (window as Window & { __shifts?: Shift[] }).__shifts?.slice() ?? [],
  );

async function open(
  browser: Browser,
  size: Size,
  scripts: (() => void)[],
  options: ModelOptions = {},
): Promise<ModelRun> {
  const run = await openModel(browser, {
    width: size.width,
    height: size.height,
    dpr: size.dpr,
    ...options,
  });
  for (const script of scripts) await run.context.addInitScript(script);
  return run;
}

const round = (v: number, d = 1) => Number(v.toFixed(d));

// ---------------------------------------------------------------------------------------------
// MI1 and MI2: the loft's frames on Playwright's clock, read once per window and shared by both.

test.describe("the loft's frames on the clock", () => {
  // One worker runs both in order, so the second reads the first's frames (a cache per window).
  test.describe.configure({ mode: "default" });

  type Loft = { frames: FrameRead[]; band: Box; frame: string | null };
  const lofts = new Map<string, Promise<Loft>>();

  /** A fresh first visit at `size` on the clock, from mount to the settled frame's next. */
  const loftAt = (browser: Browser, size: Size) => {
    const key = at(size);
    let loft = lofts.get(key);
    if (!loft) {
      loft = (async () => {
        const run = await open(browser, size, [readFrames], { clock: true });
        try {
          await run.goto();
          await run.until(["landed"], 4, FIRST);
          const landed =
            (await run.states()).find((s) => s.state === "landed")?.t ??
            Number.NaN;
          await runTo(run, landed + DURATION + 2 * FRAME);
          await run.until([...REST], 4, 20_000);
          await run.step(Math.ceil(2 * FRAME));
          const band = (await box(run.page, "main > [data-plan]")) as Box;
          const frame = await run.page.evaluate(
            () =>
              document
                .querySelector("[data-frame]")
                ?.getAttribute("data-frame") ?? null,
          );
          return { frames: await framesRead(run.page), band, frame };
        } finally {
          await run.close();
        }
      })();
      lofts.set(key, loft);
    }
    return loft;
  };

  /** The frames from landed through the first settled one. */
  const moving = (frames: FrameRead[]) => {
    const from = frames.findIndex((f) => f.state === "landed");
    const to = frames.findIndex(
      (f, i) => i > from && (f.state === "settled" || f.state === "still"),
    );
    return from < 0 || to < 0 ? [] : frames.slice(from, to + 1);
  };

  test("MI1 no move past the loft (check 1, B3.2 widened): on Playwright's clock at 1440 x 900, 1024 x 768 and 390 x 664, every frame drawn from landed to settled is read in the task that drew it: the canvas's own ink (alpha over 200) holds frame 1's painted length within 2% (Iris's 1217, 758 and 514 px, held to 2 px today), the canvas's box never changes, and [data-model] and its canvas carry no transform, translate, scale or rotate but the phone band's own pan, the same on every frame; B3.2's 5 samples and its other clauses stay B3.2's", async ({
    browser,
  }, testInfo) => {
    test.setTimeout(240_000);
    for (const size of [DESK, TABLET, PHONE]) {
      const where = at(size);
      const loft = await loftAt(browser, size);
      const frames = moving(loft.frames);
      expect(
        frames.length,
        `frames drawn from landed to settled on the clock, ${where}`,
      ).toBeGreaterThan(100);
      const [one] = frames;
      if (!one?.ink) {
        expect(one?.ink, `frame 1's ink, ${where}`).not.toBeNull();
        continue;
      }
      const length = one.ink[2];
      const lengths = frames.map((f) => f.ink?.[2] ?? Number.NaN);
      const worst = Math.max(...lengths.map((l) => Math.abs(l / length - 1)));
      const px = Math.max(...lengths.map((l) => Math.abs(l - length)));
      note(
        testInfo,
        "MI1 length",
        `${where}: frame 1's painted length ${round(length, 2)} px, ${frames.length} frames to settled, lengths ${round(Math.min(...lengths), 2)} to ${round(Math.max(...lengths), 2)} px (${round(px, 2)} px, ${round(worst * 100, 2)}% at most off frame 1's); canvas box ${one.canvas.map((v) => round(v, 2)).join(", ")}; moves ${one.moves.join(" | ")}; pan ${one.pan || "(none)"}. ${SWIFTSHADER}.`,
      );
      expect
        .soft(
          lengths.filter((l) => !(Math.abs(l / length - 1) <= 0.02)).length,
          `frames whose painted length is more than 2% off frame 1's ${round(length, 2)} px (worst ${round(worst * 100, 2)}%), ${where}`,
        )
        .toBe(0);
      expect
        .soft(
          frames.filter((f) =>
            f.canvas.some((v, i) => Math.abs(v - (one.canvas[i] ?? 0)) > 0.01),
          ).length,
          `frames whose canvas box differs from frame 1's (${one.canvas.map((v) => round(v, 2)).join(", ")}), ${where}`,
        )
        .toBe(0);
      expect
        .soft(
          frames.filter((f) => f.moves.join("|") !== one.moves.join("|"))
            .length,
          `frames whose CSS moves on [data-model] or its canvas differ from frame 1's, ${where}`,
        )
        .toBe(0);
      // Frame 1's own moves: none, but the canvas's translate by the band's pan below 768.
      const [hostT, hostTr, hostS, hostR, cT, cTr, cS, cR] = one.moves;
      expect
        .soft(
          { hostT, hostTr, hostS, hostR, cT, cS, cR },
          `[data-model]'s transform, translate, scale and rotate and the canvas's transform, scale and rotate at frame 1, ${where}`,
        )
        .toEqual({
          hostT: "none",
          hostTr: "none",
          hostS: "none",
          hostR: "none",
          cT: "none",
          cS: "none",
          cR: "none",
        });
      expect
        .soft(
          cTr,
          `the canvas's translate at frame 1 is the band's own pan (--pan-x ${one.pan || "unset"}), ${where}`,
        )
        // Below 768 the canvas always takes `translate: var(--pan-x) 0`, which a stern frame
        // computes as "0px" (5.0 newest, .crew/sprint/130/, fix round 1); from 768 there is no
        // pan rule, and the registered --pan-x reads its initial "0px" with the translate "none".
        .toBe(size.width < 768 && one.pan ? one.pan : "none");
    }
  });

  test("MI2 the ends stay where frame 1 put them (check 2): on the same frames, from 768 (1440 x 900 and 1024 x 768) both painted ends of the canvas's ink stay inside the band ([data-plan]) and within 2 px of frame 1's (stern 40.2 and bow 1257.2 at 1440 today) on every frame; below 768 (390 x 664) the end [data-frame] names stays within 1 px of its frame-1 place on every frame (the bow tip at 370.5 today), and the newest's boxed number stays inside the window on every frame (x 114.9 to 82.9 today)", async ({
    browser,
  }, testInfo) => {
    test.setTimeout(240_000);
    for (const size of [DESK, TABLET, PHONE]) {
      const where = at(size);
      const loft = await loftAt(browser, size);
      const frames = moving(loft.frames);
      expect(
        frames.length,
        `frames drawn from landed to settled on the clock, ${where}`,
      ).toBeGreaterThan(100);
      const ends: [number, number][] = frames.map((f) =>
        f.ink ? [f.ink[0], f.ink[0] + f.ink[2]] : [Number.NaN, Number.NaN],
      );
      const [stern1, bow1] = ends[0] ?? [Number.NaN, Number.NaN];
      const drift = (k: 0 | 1) =>
        Math.max(
          ...ends.map((e) =>
            Number.isNaN(e[k])
              ? Infinity
              : Math.abs(e[k] - (k ? bow1 : stern1)),
          ),
        );
      if (size.width >= 768) {
        const { band } = loft;
        note(
          testInfo,
          "MI2 ends",
          `${where}: frame 1's ends ${round(stern1, 2)} and ${round(bow1, 2)} px, band ${round(band.x, 2)} to ${round(band.x + band.width, 2)}; the stern drifts ${round(drift(0), 2)} px and the bow ${round(drift(1), 2)} px over ${frames.length} frames. ${SWIFTSHADER}.`,
        );
        expect
          .soft(
            ends.filter(
              ([s, b]) =>
                !(s >= band.x - 0.5) || !(b <= band.x + band.width + 0.5),
            ).length,
            `frames with a painted end outside the band (${round(band.x, 2)} to ${round(band.x + band.width, 2)}), ${where}`,
          )
          .toBe(0);
        expect
          .soft(
            Math.max(drift(0), drift(1)),
            `px either painted end moves from frame 1's over the loft, ${where}`,
          )
          .toBeLessThanOrEqual(2);
      } else {
        expect(loft.frame, `the end [data-frame] names, ${where}`).toMatch(
          /^(bow|stern)$/,
        );
        const k = loft.frame === "bow" ? 1 : 0;
        const boxed = frames.map((f) => f.boxed);
        const xs = boxed.map((b) => (b ? round(b[0], 1) : Number.NaN));
        note(
          testInfo,
          "MI2 ends",
          `${where}: the ${loft.frame} frame's end at ${round(k ? bow1 : stern1, 2)} px at frame 1, drifting ${round(drift(k), 2)} px over ${frames.length} frames; the boxed number's left from ${xs[0]} to ${xs.at(-1)} (${Math.min(...xs)} to ${Math.max(...xs)}). ${SWIFTSHADER}.`,
        );
        expect
          .soft(
            drift(k),
            `px the ${loft.frame}'s painted end moves from frame 1's over the loft, ${where}`,
          )
          .toBeLessThanOrEqual(1);
        expect
          .soft(
            boxed.filter(
              (b) => !b || b[0] < -0.5 || b[0] + b[2] > size.width + 0.5,
            ).length,
            `frames whose boxed number is missing or outside the window (0 to ${size.width}), ${where}`,
          )
          .toBe(0);
      }
    }
  });
});

// ---------------------------------------------------------------------------------------------
// MI5

test("MI5 the band never moves by itself (check 5, call 4): at 390 x 664 and 320 x 568 (DPR 2) in Full on a first visit with no input, in real time from the document's first animation frame to the replay's done, [data-pan]'s scrollLeft, --pan-x on [data-pan] and [data-model] and the canvas's translate each hold their first value on every frame (0 of a 163 px range at 390 today)", async ({
  browser,
}, testInfo) => {
  test.setTimeout(180_000);
  for (const size of [PHONE, SMALL]) {
    const where = at(size);
    const run = await open(browser, size, [watchPan]);
    await run.goto();
    await restPlayed(run, [...REST], FIRST);
    const reads = await run.page.evaluate(
      () => (window as Window & { __pan?: PanRead[] }).__pan?.slice() ?? [],
    );
    const range = await run.page.evaluate(() => {
      const pan = document.querySelector("[data-pan]");
      return pan ? pan.scrollWidth - pan.clientWidth : Number.NaN;
    });
    const last = reads.at(-1);
    expect
      .soft(
        last?.moment,
        `the read runs to the replay's done (its last frame's data-moment), ${where}`,
      )
      .toBe("done");
    const firsts = [0, 1, 2].map(
      (i) => reads.find((r) => r.values[i] !== null)?.values[i] ?? null,
    );
    const moved = reads.filter(
      (r) =>
        r.scroll !== reads[0]?.scroll ||
        r.values.some((v, i) => v !== null && v !== firsts[i]),
    );
    note(
      testInfo,
      "MI5 band",
      `${where}: ${reads.length} frames read from ${round(reads[0]?.t ?? Number.NaN, 0)} to ${round(last?.t ?? Number.NaN, 0)} ms (states ${[...new Set(reads.map((r) => r.state))].join(", ")}); scrollLeft ${reads[0]?.scroll} of a ${range} px range, --pan-x ${firsts[0]} on [data-pan] and ${firsts[1]} on [data-model], the canvas's translate ${firsts[2]}; ${moved.length} frames moved${moved[0] ? `, the first at ${round(moved[0].t, 0)} ms: ${JSON.stringify(moved[0])}` : ""}`,
    );
    expect(reads.length, `frames read, ${where}`).toBeGreaterThan(20);
    expect
      .soft(
        moved.length,
        `frames whose band scroll or pan differs from its first value, with no input, ${where}`,
      )
      .toBe(0);
    expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
    await run.close();
  }
});

// ---------------------------------------------------------------------------------------------
// MI6 and MI7: the settled frame's arrival from the server's 2D.

/** What a settled arrival read shows against Iris's fade, as problems (none is a pass). */
function fadeProblems(reads: ArrivalRead[]) {
  const problems: string[] = [];
  const frames = reads.filter((r) => r.why === "frame");
  const [first, second] = frames;
  if (!first)
    return {
      problems: ["no frame was read after the state"],
      frames,
      t0: Number.NaN,
    };
  // The fade's line starts at its own start where it has one, else on the first frame read; it
  // must start within START_MS of that frame.
  const starts = frames.flatMap((r) => (r.start === null ? [] : [r.start]));
  const t0 = starts.length ? Math.min(...starts) : first.t;
  if (reads.some((r) => r.state !== "settled"))
    problems.push(
      `a state other than settled (${[...new Set(reads.map((r) => r.state))].join(", ")})`,
    );
  if (t0 - first.t > START_MS)
    problems.push(
      `the fade starts ${round(t0 - first.t)} ms after the first frame painted with data-state (the next frame read at ${round((second?.t ?? first.t) - first.t)} ms), past ${START_MS}`,
    );
  if (first.canvas > FADE_SLACK)
    problems.push(
      `the canvas's opacity on the first frame painted with data-state is ${round(first.canvas, 3)}, not 0`,
    );
  if (Math.abs(first.canvas + first.painted - 1) > ENDS)
    problems.push(
      `on that frame the canvas's ${round(first.canvas, 3)} plus the 2D plank's paint ${round(first.painted, 3)} is not 1`,
    );
  for (const r of frames) {
    const want = Math.min(1, Math.max(0, (r.t - t0) / FADE_MS));
    if (Math.abs(r.canvas - want) > FADE_SLACK)
      problems.push(
        `at ${round(r.t - t0)} ms into the fade the canvas's opacity is ${round(r.canvas, 3)}, against ${round(want, 3)} on a ${FADE_MS} ms linear fade`,
      );
    if (!(r.canvas + r.painted >= FLOOR))
      problems.push(
        `at ${round(r.t - t0)} ms into the fade the canvas's ${round(r.canvas, 3)} plus the 2D plank's paint ${round(r.painted, 3)} is under ${FLOOR}`,
      );
  }
  const end = frames.at(-1);
  if (!end || end.t - t0 < FADE_MS + 2 * FRAME)
    problems.push("the read ends before the fade's length");
  else if (end.canvas < 1 - ENDS || end.painted > ENDS)
    problems.push(
      `at ${round(end.t - t0)} ms the canvas is ${round(end.canvas, 3)} and the 2D plank's paint ${round(end.painted, 3)}, not 1 and 0`,
    );
  return { problems, frames, t0 };
}

/** The arrival's reads once the read is done (600 ms of frames after its first). */
async function arrivalOf(page: Page) {
  await page.waitForFunction(
    () => {
      const r = (window as Window & { __arrival?: ArrivalRead[] }).__arrival;
      const frames = r?.filter((x) => x.why === "frame") ?? [];
      return (
        frames.length > 1 &&
        (frames.at(-1)?.t ?? 0) - (frames[0]?.t ?? 0) >= 590
      );
    },
    null,
    { timeout: FIRST },
  );
  return page.evaluate(() => ({
    reads:
      (window as Window & { __arrival?: ArrivalRead[] }).__arrival?.slice() ??
      [],
    base: (window as Window & { __base?: number }).__base ?? Number.NaN,
    cls: (window as Window & { __cls?: number }).__cls ?? Number.NaN,
  }));
}

const summary = (frames: ArrivalRead[], t0: number) =>
  `the fade's start ${round(t0 - (frames[0]?.t ?? t0))} ms after the first frame read; ${frames
    .slice(0, 8)
    .map(
      (r) =>
        `${round(r.t - (frames[0]?.t ?? 0))} ms ${round(r.canvas, 3)} + ${round(r.painted, 3)} (fill ${round(r.fill, 3)})`,
    )
    .join("; ")}`;

/** The amended reading, for the titles (checks 6, 7 and 9). */
const READING = `from the first frame painted with its data-state the canvas's opacity (times its ancestors') runs from 0 to 1 over ${FADE_MS} ms, linear, within ${FADE_SLACK} at every frame read (the fade's own start, by the next frame read), while a 2D plank's fill alpha times its opacity (its share of the value before any state) goes from 1 to 0 on the same frames; the canvas's opacity plus that paint is at least ${FLOOR} at every frame read and 1 at both ends, so the hull never empties (Iris's check 6 as amended in 48ee684, decision 7); CLS 0 across the fade (check 11)`;

/** Opens settled arrivals at each window and scheme, and reads each against READING. */
async function arrivals(
  browser: Browser,
  check: string,
  cases: { size: Size; options: ModelOptions; schemes: ("light" | "dark")[] }[],
) {
  for (const { size, options, schemes } of cases) {
    const run = await open(browser, size, [watchArrival], options);
    for (const scheme of schemes) {
      const where = `${at(size)}, ${scheme}`;
      await run.page.emulateMedia({ colorScheme: scheme });
      if (scheme === schemes[0]) await run.goto();
      else {
        await run.page.reload();
        await run.page.evaluate(() => document.fonts.ready);
      }
      const read = await arrivalOf(run.page);
      const { problems, frames, t0 } = fadeProblems(read.reads);
      note(
        test.info(),
        `${check} arrival`,
        `${where}: the plank's paint before any state ${round(read.base, 3)}; ${frames.length} frames read; canvas + paint ${summary(frames, t0)}; CLS ${read.cls}; ${problems.length} problems. ${SWIFTSHADER}.`,
      );
      expect
        .soft(problems, `the settled frame's arrival, ${where}`)
        .toEqual([]);
      expect.soft(read.cls, `CLS across the fade, ${where}`).toBe(0);
    }
    expect.soft(run.errors, `console errors, ${at(size)}`).toEqual([]);
    await run.close();
  }
}

test(`MI6 Calm fades at open (check 6, call 2): with Calm stored and motion allowed, at 1440 x 900 and 390 x 664 in light and dark, the model opens settled (no landed or lofting state) and ${READING}`, async ({
  browser,
}) => {
  test.setTimeout(240_000);
  await arrivals(browser, "MI6", [
    { size: DESK, options: { stored: "calm" }, schemes: ["light", "dark"] },
    { size: PHONE, options: { stored: "calm" }, schemes: ["light", "dark"] },
  ]);
});

test(`MI9 reduced motion's arrival reads like Calm's (check 9 widened, decision 7): under prefers-reduced-motion with nothing stored, at 1440 x 900 and 390 x 664, the model opens settled and ${READING}; today its first frame reads 0.2 (the planks at --hull-fade's 0.2 opacity, the canvas at 0). B3.4 and B3.21 hold the rest of reduce, unedited`, async ({
  browser,
}) => {
  test.setTimeout(240_000);
  await arrivals(browser, "MI9", [
    { size: DESK, options: { reducedMotion: "reduce" }, schemes: ["light"] },
    { size: PHONE, options: { reducedMotion: "reduce" }, schemes: ["light"] },
  ]);
});

test(`MI7 the visit's later loads fade the same way (check 7, call 2): in Full at 1440 x 900 and 390 x 664, a first visit's tab once its loft has begun (frame 1 drawn), then a second goto of / in the same tab (B3.3's), which opens settled, and ${READING}`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  for (const size of [DESK, PHONE]) {
    const where = at(size);
    const run = await open(browser, size, [watchArrival]);
    await run.goto();
    await run.waitFor(["landed", "lofting", ...REST], FIRST);
    await run.goto("/");
    const read = await arrivalOf(run.page);
    const { problems, frames, t0 } = fadeProblems(read.reads);
    note(
      testInfo,
      "MI7 arrival",
      `${where}: the plank's paint before any state ${round(read.base, 3)}; ${frames.length} frames read; canvas + paint ${summary(frames, t0)}; CLS ${read.cls}; ${problems.length} problems. ${SWIFTSHADER}.`,
    );
    expect.soft(problems, `the second load's arrival, ${where}`).toEqual([]);
    expect.soft(read.cls, `CLS across the fade, ${where}`).toBe(0);
    expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
    await run.close();
  }
});

// ---------------------------------------------------------------------------------------------
// MI8: a settle from a frame in motion, on the clock, with the page's fades held to it.

/**
 * Holds every animation the press started (CSS or WAAPI, on the document's timeline) at `ms` into
 * itself, so a fade that runs in real time stands still on the clock's frame: each is paused and
 * set to the clock's time since the frame it was first seen on.
 */
function holdFades(page: Page, ms: number) {
  return page.evaluate((ms) => {
    const w = window as Window & {
      __pre?: Set<Animation>;
      __seen?: Map<Animation, number>;
    };
    if (!w.__seen) w.__seen = new Map();
    const seen = w.__seen;
    for (const a of document.getAnimations()) {
      if (w.__pre?.has(a) || a.timeline !== document.timeline) continue;
      if (!seen.has(a)) seen.set(a, ms);
      a.pause();
      a.currentTime = ms - (seen.get(a) ?? ms);
    }
    return seen.size;
  }, ms);
}

/** The band's box in the window, whole px (below 768 the band is full bleed). */
async function bandClip(page: Page, size: Size) {
  const b = (await box(page, "main > [data-plan]")) as Box;
  const top = Math.max(0, b.y);
  const bottom = Math.min(size.height, b.y + b.height);
  return whole({
    x: Math.max(0, b.x),
    y: top,
    width: Math.min(size.width, b.x + b.width) - Math.max(0, b.x),
    height: bottom - top,
  });
}

const shot = async (page: Page, clip: Box) =>
  decodePng(await page.screenshot({ clip }));

/** The whole channel difference between two shots of one clip: a cross-fade's is linear in it. */
const change = (a: Image, b: Image) =>
  channelDelta(a, b).reduce((n, v) => n + v, 0);

/**
 * Presses the shown motion slot's Calm: a mouse click at its centre where it lies in the window,
 * else (390 x 664, where main's slot sits below the fold) focus without a scroll and Enter, since a
 * scroll would itself end the loft. Clock-safe either way. False if there is no such button.
 */
async function pressCalm(page: Page) {
  const at = await page.evaluate((slot) => {
    const shown = [...document.querySelectorAll(slot)].find(
      (s) => s.getClientRects().length > 0,
    );
    const button = [...(shown?.querySelectorAll("button") ?? [])].find(
      (b) => (b.textContent ?? "").trim() === "Calm",
    );
    if (!button) return null;
    const r = button.getBoundingClientRect();
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
    if (x >= 0 && y >= 0 && x < innerWidth && y < innerHeight)
      return { x, y, how: "click" };
    button.focus({ preventScroll: true });
    return { x, y, how: "key" };
  }, MOTION);
  if (!at) return null;
  if (at.how === "click") await page.mouse.click(at.x, at.y);
  else await page.keyboard.press("Enter");
  return at.how;
}

/** The clock's frames after the press at which the band is shot. */
const SHOTS = [1, 2, 3, 4, 6, 8, 10, 12, 14, 15, 16, 17, 19, 22];

test(`MI8 a mid-motion settle fades (check 8, call 2's second half): on Playwright's clock at 1440 x 900 and 390 x 664, a press of Calm ${600} ms into the loft, a press of Calm 1200 ms into the replay, and a wheel (sideways, over the title block) ${600} ms into the loft; the page's own fades held to the clock's frames; the hull's pixels (each pixel's largest channel change, summed over the hull's box: the canvas's ink at the press and at rest together, in the window; Iris: the caption and the keel's words take their resting form at every settle) move from the frame before the press to the settled frame over ${FADE_MS} ms within a frame: the first frame after the press holds at most a fifth of the whole change, the change only grows (2% of it for rounding), is not whole by 200 ms and is whole (within 5%) by ${FADE_MS} ms and a frame; the 2D hull lines' --hull-fade on the shown drawing, read every clock frame, moves from its value at the press to its settled one the same way where it has a way to go (at most a fifth of its way in any one frame, never falling back, not whole by 200 ms, whole by ${FADE_MS} ms and a frame); and (Lens on 318b4d9) a wheel 600 ms into the loft on a first visit, the replay waiting, reads that fade alone, the hull's pixels left out since the replay moves them; and (Lens on 804f15c) at 1440 x 900 on a first visit, Calm's button held down 300 ms into the loft for two clock frames and let go: --hull-fade never falls back on any frame; CLS 0 in the band and at most 8 draws a frame across it (check 11). settled and done within 2 frames are B3.3's and B3.18's`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(600_000);
  type Act =
    | "Calm in the loft"
    | "Calm in the replay"
    | "a wheel in the loft"
    | "a wheel in the loft, the replay waiting"
    | "Calm held down in the loft, the replay waiting";
  const acts: Act[] = [
    "Calm in the loft",
    "Calm in the replay",
    "a wheel in the loft",
    "a wheel in the loft, the replay waiting",
    "Calm held down in the loft, the replay waiting",
  ];
  for (const size of [DESK, PHONE]) {
    for (const act of acts) {
      // Lens on 804f15c: Calm's button held down two frames, then let go. A pointer press is held
      // on the button itself, which below 768 sits under the fold at 390 x 664 (pressCalm's key):
      // read at 1440 x 900, where a visitor's mouse meets it.
      const holdDown = act === "Calm held down in the loft, the replay waiting";
      if (holdDown && size !== DESK) continue;
      const where = `${act}, ${at(size)}`;
      // A wheel ends the loft without Calm, so the week's replay would play on from the settled
      // frame and move the hull under the read: the wheel's visitor has seen the newest merge
      // (theseus:seen), so nothing replays and the settled frame stands.
      // Lens on 318b4d9: on a first visit the replay waits on the settled frame, and a wheel
      // settles the loft into it, so the replay plays over the fade. There the hull is moving and
      // only the 2D hull lines' fade is read, per clock frame.
      const waiting =
        act === "a wheel in the loft, the replay waiting" || holdDown;
      const run = await open(browser, size, [watchShifts, readFrames], {
        clock: true,
        ...(act === "a wheel in the loft"
          ? { visited: String(MERGED.at(-1)?.sprint) }
          : {}),
      });
      await run.goto();
      await run.until(["landed"], 4, FIRST);
      const landed =
        (await run.states()).find((s) => s.state === "landed")?.t ?? Number.NaN;
      if (act === "Calm in the replay") {
        await runTo(run, landed + DURATION - 2 * FRAME);
        await run.until(["settled"], 4, 20_000);
        const end = Date.now() + 20_000;
        while (
          (await run.page.evaluate(() =>
            document.querySelector("[data-model]")?.getAttribute("data-moment"),
          )) !== "playing" &&
          Date.now() < end
        )
          await run.step(4);
        const playing = await run.page.evaluate(() => performance.now());
        await runTo(run, playing + 1200);
      } else {
        await runTo(run, landed + (holdDown ? 300 : 600));
      }
      const held = {
        state: await run.state(),
        moment: await run.page.evaluate(
          () =>
            document
              .querySelector("[data-model]")
              ?.getAttribute("data-moment") ?? null,
        ),
      };
      expect(
        act === "Calm in the replay" ? held.moment : held.state,
        `the motion the press lands in, ${where}`,
      ).toBe(act === "Calm in the replay" ? "playing" : "lofting");
      const clip = await bandClip(run.page, size);
      const before = await shot(run.page, clip);
      const pressedAt = await run.page.evaluate(() => {
        (window as Window & { __pre?: Set<Animation> }).__pre = new Set(
          document.getAnimations(),
        );
        return performance.now();
      });
      const hullFade = () =>
        run.page.evaluate(() => {
          const drawing = document.querySelector(
            matchMedia("(min-width: 48rem)").matches
              ? "main > [data-plan] .plan-wide"
              : "main > [data-plan] .plan-narrow",
          );
          const v = (drawing as HTMLElement | null)?.style.getPropertyValue(
            "--hull-fade",
          );
          return v ? Number(v) : 0;
        });
      const fades = [await hullFade()];
      let k = 0;
      if (holdDown) {
        // mouse.down() on Calm (the loft ends on the pointerdown), two clock frames, mouse.up().
        const calm = await run.page.evaluate((slot) => {
          const shown = [...document.querySelectorAll(slot)].find(
            (e) => e.getClientRects().length > 0,
          );
          const b = [...(shown?.querySelectorAll("button") ?? [])]
            .find((e) => (e.textContent ?? "").trim() === "Calm")
            ?.getBoundingClientRect();
          return b
            ? { x: b.left + b.width / 2, y: b.top + b.height / 2 }
            : null;
        }, MOTION);
        expect(calm, `the shown Calm button, ${where}`).not.toBeNull();
        await run.page.mouse.move(calm?.x ?? 0, calm?.y ?? 0);
        await run.page.mouse.down();
        await pause(150);
        for (; k < 2; k++) {
          await run.step(Math.ceil(FRAME));
          await holdFades(run.page, (k + 1) * FRAME);
          fades.push(await hullFade());
        }
        await run.page.mouse.up();
      } else if (act !== "Calm in the loft" && act !== "Calm in the replay") {
        const title = (await box(run.page, "main > header h1")) as Box;
        await run.page.mouse.move(title.x + 8, title.y + title.height / 2);
        await run.page.mouse.wheel(120, 0);
      } else {
        const pressed = await pressCalm(run.page);
        expect(pressed, `the shown Calm button, ${where}`).not.toBeNull();
      }
      await pause(150);
      const frames: { k: number; image: Image }[] = [];
      for (const target of SHOTS) {
        while (k < target) {
          await run.step(Math.ceil(FRAME));
          k++;
          await holdFades(run.page, k * FRAME);
          fades.push(await hullFade());
        }
        if (!waiting) frames.push({ k, image: await shot(run.page, clip) });
      }
      // The 2D hull lines' fade (--hull-fade on the shown drawing, 0 to FADE_HULL's 0.8 as the loft
      // settles): from its value at the press to its settled one, over the same 240 ms, never all
      // at once on the frame after the settle (Lens on 318b4d9, mount.ts's replay redraws writing
      // the settled value over the cross-fade's). Read where it has a way to go.
      const fadeFrom = fades[0] ?? 0;
      const fadeTo = fades.at(-1) ?? 0;
      const fadeShares = fades
        .slice(1)
        .map((v) => (v - fadeFrom) / (fadeTo - fadeFrom));
      const fadeAt = (ms: number) =>
        fadeShares[Math.ceil(ms / FRAME) - 1] ?? Number.NaN;
      note(
        testInfo,
        "MI8 hull lines",
        `${where}: --hull-fade ${fades.map((v) => round(v, 3)).join(", ")} (the press, then each clock frame)`,
      );
      if (holdDown) {
        // Lens on 804f15c: the lines' fade never falls back, a frame at a time, from the press on.
        expect
          .soft(
            fades
              .map((v, i) => ({ i, v, was: fades[i - 1] ?? v }))
              .filter(({ v, was }) => v < was - 0.005)
              .map(
                ({ i, v, was }) =>
                  `frame ${i}: ${round(was, 3)} to ${round(v, 3)}`,
              ),
            `frames where the hull lines' --hull-fade falls back, Calm held down two frames, ${where}`,
          )
          .toEqual([]);
      } else if (fadeTo - fadeFrom > 0.05) {
        // No frame takes more than a fifth of the way: the first after the press (the settle can
        // land a frame later on the clock) nor any after it.
        const steps = fadeShares.map((v, i) => v - (fadeShares[i - 1] ?? 0));
        expect
          .soft(
            Math.max(...steps),
            `the 2D hull lines' fade's largest step in one frame, as a share of its way from ${round(fadeFrom, 3)} to ${round(fadeTo, 3)}, ${where}`,
          )
          .toBeLessThanOrEqual(0.2);
        expect
          .soft(
            fadeShares.filter(
              (v, i) => i > 0 && v < (fadeShares[i - 1] ?? 0) - 0.02,
            ).length,
            `frames where the hull lines' fade falls back, ${where}`,
          )
          .toBe(0);
        expect
          .soft(fadeAt(200), `the hull lines' fade's share by 200 ms, ${where}`)
          .toBeLessThanOrEqual(0.95);
        expect
          .soft(
            fadeAt(FADE_MS + FRAME),
            `the hull lines' fade's share by ${FADE_MS} ms and a frame, ${where}`,
          )
          .toBeGreaterThanOrEqual(0.95);
      } else
        expect(
          waiting,
          `the hull lines have a way to fade after a wheel with the replay waiting, ${where}`,
        ).toBe(false);
      if (waiting) {
        expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
        await run.close();
        continue;
      }
      // The settled frame: every fade the press started run out, and the clock a beat on.
      await run.page.evaluate(() => {
        const pre = (window as Window & { __pre?: Set<Animation> }).__pre;
        for (const a of document.getAnimations())
          if (!pre?.has(a) && a.timeline === document.timeline) a.finish();
      });
      await run.step(Math.ceil(4 * FRAME));
      const after = {
        state: await run.state(),
        moment: await run.page.evaluate(
          () =>
            document
              .querySelector("[data-model]")
              ?.getAttribute("data-moment") ?? null,
        ),
      };
      // The settle ended the motion (B3.3's and B3.18's own read is theirs): nothing moves on after
      // it, so the last shot is the settled frame.
      expect(after, `the model at rest after the press, ${where}`).toEqual({
        state: "settled",
        moment: "done",
      });
      const settledShot = await shot(run.page, clip);
      // The hull's box (Iris, on check 8): the canvas's ink on the frame on screen at the press and
      // on the settled frame, together, inside the band's shot. The face's caption and the keel's
      // words take their resting form at every settle, loft or not, so they stay out of the read.
      const inks = await framesRead(run.page);
      const atPress = inks.filter((f) => f.t <= pressedAt).at(-1)?.ink;
      const atRest = inks.at(-1)?.ink;
      expect(
        Boolean(atPress && atRest),
        `the canvas's ink at the press and at rest, ${where}`,
      ).toBe(true);
      type Ink = [number, number, number, number];
      const none: Ink = [0, 0, 0, 0];
      const hull = ((a: Ink, b: Ink) => {
        const left = Math.max(clip.x, Math.min(a[0], b[0]));
        const top = Math.max(clip.y, Math.min(a[1], b[1]));
        const right = Math.min(
          clip.x + clip.width,
          Math.max(a[0] + a[2], b[0] + b[2]),
        );
        const bottom = Math.min(
          clip.y + clip.height,
          Math.max(a[1] + a[3], b[1] + b[3]),
        );
        return whole({
          x: left,
          y: top,
          width: right - left,
          height: bottom - top,
        });
      })(atPress ?? none, atRest ?? none);
      const inHull = (image: Image) =>
        crop(
          image,
          (hull.x - clip.x) * size.dpr,
          (hull.y - clip.y) * size.dpr,
          hull.width * size.dpr,
          hull.height * size.dpr,
        );
      const before0 = inHull(before);
      const settled = inHull(settledShot);
      const total = change(before0, settled);
      const shares = frames.map(
        (f) => change(before0, inHull(f.image)) / total,
      );
      const firstShare = shares[0] ?? Number.NaN;
      const shrinks = shares.filter(
        (s, i) => i > 0 && s < (shares[i - 1] ?? 0) - 0.02,
      );
      const atMs = (ms: number) =>
        shares[frames.findIndex((f) => f.k * FRAME >= ms)] ?? Number.NaN;
      const draws = (await run.frames()).filter((f) => f.t >= pressedAt);
      const shifts = (await shiftsRead(run.page)).filter(
        (s) => s.inBand && s.value > 0,
      );
      note(
        testInfo,
        "MI8 settle",
        `${where}: held at ${JSON.stringify(held)}, after ${JSON.stringify(after)}; the hull's box ${hull.width} x ${hull.height} at ${hull.x}, ${hull.y} in the band's ${clip.width} x ${clip.height}; the whole change ${total}; its share by frame ${frames.map((f, i) => `${f.k}: ${round(shares[i] ?? Number.NaN, 3)}`).join(", ")}; ${draws.length} frames drawn after the press, at most ${Math.max(0, ...draws.map((d) => d.draws))} draws; band shifts ${JSON.stringify(shifts)}. ${SWIFTSHADER}.`,
      );
      expect(
        total,
        `the band changes from the press to rest, ${where}`,
      ).toBeGreaterThan(0);
      expect
        .soft(
          firstShare,
          `the first frame after the press's share of the whole change, ${where}`,
        )
        .toBeLessThanOrEqual(0.2);
      expect
        .soft(
          shrinks.length,
          `frames whose share of the change falls back by more than 2%, ${where}`,
        )
        .toBe(0);
      expect
        .soft(
          atMs(200),
          `the change's share by 200 ms (not yet whole), ${where}`,
        )
        .toBeLessThanOrEqual(0.95);
      expect
        .soft(
          atMs(FADE_MS + FRAME),
          `the change's share by ${FADE_MS} ms and a frame, ${where}`,
        )
        .toBeGreaterThanOrEqual(0.95);
      expect
        .soft(
          Math.max(0, ...draws.map((d) => d.draws)),
          `draws in a frame after the press, ${where}`,
        )
        .toBeLessThanOrEqual(8);
      expect
        .soft(shifts, `layout shifts in the band after the press, ${where}`)
        .toEqual([]);
      expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
      await run.close();
    }
  }
});

// ---------------------------------------------------------------------------------------------
// MI10: the loft's first moving frame, in real time.

/** Cold real-time loads per window: frame 1's cost varies run to run on SwiftShader. */
const RUNS = 3;
/**
 * More loads a window may take, while none of its loads has lofted: a frame 1 that costs the loft's
 * whole length settles at once, as on main (decision 12). On 422dedd under 4 workers all 3 loads at
 * 1440 settled at frame 1 once in 3 repeats (by a slow-frame-1 rule fix round 1 removed), which
 * left the read with nothing to read.
 */
const MORE_RUNS = 3;
/**
 * At most this share of the boxed number's ride to rest on the first lofting frame. On main's
 * clock (5065562), where frame 1 costs nothing, the ride runs 0.0065 of the way at eased share
 * 0.011, 0.015 at 0.033 and 0.029 at 0.067 at 1440 (152.9 px), and moves 0.5 px of 33 by 0.07 at
 * 390: 2.5% is about Iris's eased share of 0.05.
 */
const FIRST_RIDE = 0.025;

/**
 * The records the phone's MI10 runs read. Below 768 a newest led out to a pocket (0.0 to 5.0, 5.1,
 * 6.0, 6.1) keeps its place through the loft by design (sprint 126, Lb2: one list in the 2D and the
 * settled 3D, so the loft never moves a number), and its boxed number rides 0 px: 130's retro seated
 * the newest on 5.0 and MI10 read a ride of 0 at 390 (.crew/sprint/130/, fix round 1). Up to 129 the
 * newest is 129 on 2.2, lettered on its plank, which rides (33 px at 390 on main). Frozen records
 * never rot; a deployed base (PLAYWRIGHT_BASE_URL) is read as it stands.
 */
const RIDES = 129;
let ridesDir: string | undefined;

/** Where the phone's MI10 loads `/`: a kept site on the records up to RIDES, the feed resting. */
async function ridesBase(crew: Crew) {
  if (process.env.PLAYWRIGHT_BASE_URL)
    return { base: "", pinned: false, failed: null };
  ridesDir ??= recordsUpTo(RIDES).dir;
  const site = await crew.site(
    "mi10-rides",
    { fixture: "resting" },
    true,
    ridesDir,
  );
  const home = await untilHome(site.baseURL, "resting");
  return {
    base: site.baseURL,
    pinned: true,
    failed:
      home.seen === "resting"
        ? null
        : `the site on the records up to ${RIDES} showed ${home.seen}, not resting`,
  };
}

test(`MI10 the first moving frame (check 10, call 3): on ${RUNS} cold real-time loads each at 1440 x 900 and 390 x 664 (DPR 2) on SwiftShader (390 on a site reading the records up to ${RIDES}, whose newest letters on its plank there: a pocketed newest never rides), read from the rAF stamps the chunk's frames get: the first lofting frame moves the newest's boxed number at most ${FIRST_RIDE * 100}% of its ride from frame 1 to rest (about an eased share of 0.05; today 0.40 to 0.84), and where the loft plays to its end, settled comes ${DURATION} ms after frame 1's stamp, within the frame that lands it; a load whose frame 1 costs the loft's whole length settles at once and moves nothing (decision 12), and each window has a run with a lofting frame (up to ${MORE_RUNS} more loads while none has)`, async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(420_000);
  const rides = await ridesBase(crew);
  expect(
    rides.failed,
    `the phone's site on the records up to ${RIDES}`,
  ).toBeNull();
  for (const size of [DESK, PHONE]) {
    let lofted = 0;
    let pocketed = false;
    const base = size === PHONE ? rides.base : "";
    for (let r = 1; r <= RUNS || (lofted === 0 && r <= RUNS + MORE_RUNS); r++) {
      const where = `${at(size)}${base ? ` on the records up to ${RIDES}` : ""}, run ${r}`;
      const run = await open(browser, size, [stampFrames]);
      await run.goto(`${base}/`);
      await run.waitFor([...REST], FIRST);
      // A deployed base can't be pinned: where its newest is led out to a pocket at 390 (5.0 since
      // 130), the loft never moves it (Lb2) and there is no ride to read, which is said, not read.
      if (size === PHONE && !rides.pinned)
        pocketed = await run.page.evaluate(
          () =>
            [...document.querySelectorAll("[data-boxed]")]
              .find((e) => e.checkVisibility())
              ?.classList.contains("plan-dot") ?? false,
        );
      if (pocketed) {
        await run.close();
        testInfo.annotations.push({
          type: "skip",
          description: `MI10 at ${at(size)} on the deployed base: its newest is led out to a pocket, which the loft never moves (sprint 126, Lb2), so it has no ride to read; the records up to ${RIDES} are read wherever the suite serves the site`,
        });
        break;
      }
      const log = await run.page.evaluate(
        () =>
          (window as Window & { __stamps?: Stamp[] }).__stamps?.slice() ?? [],
      );
      await run.close();
      const landed = log.find((s) => s.after === "landed");
      const firstLoft = log.find((s) => s.after === "lofting");
      const restAt = log.findIndex(
        (s) => s.after === "settled" || s.after === "still",
      );
      const rest = log[restAt];
      if (!landed || !rest) {
        expect(
          { landed: Boolean(landed), rest: Boolean(rest) },
          `frame 1 and rest in the stamps, ${where}`,
        ).toEqual({ landed: true, rest: true });
        continue;
      }
      const ride = (s: Stamp | undefined) =>
        s?.at && landed.at
          ? Math.hypot(s.at[0] - landed.at[0], s.at[1] - landed.at[1])
          : Number.NaN;
      const full = ride(rest);
      const u = firstLoft
        ? (firstLoft.now - landed.now) / DURATION
        : Number.NaN;
      const share = ride(firstLoft) / full;
      note(
        testInfo,
        "MI10 first frame",
        `${where}: frame 1 stamped ${round(landed.now)} ms; first lofting frame ${firstLoft ? `${round(firstLoft.now - landed.now)} ms after it (u ${round(u, 3)} on frame 1's clock), the boxed number ${round(ride(firstLoft), 2)} px of its ${round(full, 2)} px ride (${round(share * 100, 1)}%)` : "none"}; ${log.filter((s) => s.after === "lofting").length} lofting frames; ${rest.after} at ${round(rest.now - landed.now)} ms. ${SWIFTSHADER}.`,
      );
      expect(
        full,
        `the boxed number's ride from frame 1 to rest, ${where}`,
      ).toBeGreaterThan(1);
      if (!firstLoft) continue;
      lofted++;
      expect
        .soft(
          share,
          `the first lofting frame's share of the boxed number's ride, ${where}`,
        )
        .toBeLessThanOrEqual(FIRST_RIDE);
      if (rest.after === "settled") {
        const before = log[restAt - 1];
        const late = rest.now - landed.now - DURATION;
        const frame = rest.now - (before?.now ?? rest.now);
        expect
          .soft(
            late >= 0 && late <= frame + 0.5,
            `settled ${round(rest.now - landed.now)} ms after frame 1's stamp, against ${DURATION} and the landing frame's ${round(frame)} ms, ${where}`,
          )
          .toBe(true);
      }
    }
    if (!pocketed)
      expect
        .soft(lofted, `runs with a lofting frame at ${at(size)}`)
        .toBeGreaterThan(0);
  }
});

// ---------------------------------------------------------------------------------------------
// MI12: the first press plays.

/** Cold contexts the first press is read on. */
const COLD = 3;
/** How long a press has to lift its plank out (data-unloft "out"), ms: Q1 opens by 900. */
const OUT_BY = 2000;
/**
 * The least time a lift holds data-unloft "out", ms. A played unloft held it 672 to 755 ms (Pixel's
 * first-press.md, OUT_MS 700); a dropped one, sprint 121's end test reading a frame stamped before
 * the press's clock as home, cleared it 2 to 15 ms after setting it with the plank still in its
 * seat (Pixel's 2.1 to 4.1; this check's read of his reverted build, 4.9 to 14.4).
 */
const FLIGHT_MS = 300;

/** A point the 3D picks a faced plank at, 4 px round (pickHolds), hovering a 16 x 10 grid. */
async function faced(page: Page) {
  const { band, faces } = await page.evaluate(() => {
    const r = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    return {
      band: r && {
        left: r.left,
        right: r.right,
        top: Math.max(0, r.top),
        bottom: Math.min(innerHeight, r.bottom),
      },
      faces: [...document.querySelectorAll("[data-open-face]")].map((e) =>
        Number(e.getAttribute("data-open-face")),
      ),
    };
  });
  if (!band) return null;
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < 16; i++) {
      const x = band.left + ((band.right - band.left) * (i + 0.5)) / 16;
      const y = band.top + ((band.bottom - band.top) * (j + 0.5)) / 10;
      const seat = await hoverPick(page, x, y);
      const n = seat ? SEATED[seat] : undefined;
      if (
        seat &&
        n !== undefined &&
        faces.includes(n) &&
        (await pickHolds(page, x, y, seat))
      )
        return { x, y, seat, n };
    }
  return null;
}

test(`MI12 the first press plays (the contract's 12, Hd's gap 3; Pixel's first-press.md): at 1024 x 768 in Full, on ${COLD} cold contexts (a first visit each), once the model is at rest and the replay done, the visit's first press (a mouse click) on a drawn plank with a face lifts it out of its seat: within ${OUT_BY} ms [data-model]'s data-unloft turns "out" with data-unloft-n its sprint and holds it at least ${FLIGHT_MS} ms (a flight dropped at its first frame clears it within 15), and the address names it; the first context finds the plank by the 3D's hover pick, the others press there cold, with no hover first; in each, frames are in flight through the press (a rAF loop from 300 ms before it, the pointer waiting in the window's corner), the condition under which sprint 121's end test dropped 17 of 18 first presses`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  const size = TABLET;
  let aim: Awaited<ReturnType<typeof faced>> = null;
  for (let c = 1; c <= COLD; c++) {
    const where = `${at(size)}, cold context ${c}`;
    const run = await open(browser, size, [logUnloft]);
    await run.goto();
    const rest = await restPlayed(run, [...REST], FIRST);
    if (!aim) {
      aim = await faced(run.page);
      expect(aim, `a faced plank the 3D picks, ${where}`).not.toBeNull();
      if (!aim) {
        await run.close();
        return;
      }
    }
    // Frames in flight through the press (Pixel's first-press.md, sprint 122's condition): a loop
    // asking for every frame from 300 ms before the click to 2.5 s after, the pointer waiting in
    // the window's corner. On an idle page the first frame is stamped after the press, which is
    // why an idle read passed sprint 121's end test (23 of 24); with frames in flight it dropped
    // 17 of 18 first presses.
    await run.page.mouse.move(1, 1);
    await run.page.evaluate(() => {
      const end = performance.now() + 2800;
      const loop = () => {
        if (performance.now() < end) requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
    await pause(300);
    const t0 = await run.page.evaluate(() => performance.now());
    await run.page.mouse.click(aim.x, aim.y);
    const end = Date.now() + OUT_BY + 1000;
    let log: HookLog = [];
    for (;;) {
      log = await run.page.evaluate(
        () =>
          (window as Window & { __unloft?: HookLog }).__unloft?.slice() ?? [],
      );
      const lifted = log.find(
        (e) => e.t >= t0 && e.name === "data-unloft" && e.value === "out",
      );
      const landed =
        lifted &&
        log.some(
          (e) => e.t > lifted.t && e.name === "data-unloft" && e.value === null,
        );
      if (landed || Date.now() > end) break;
      await pause(50);
    }
    const out = log.find(
      (e) => e.t >= t0 && e.name === "data-unloft" && e.value === "out",
    );
    const outN = log.find(
      (e) => e.t >= t0 && e.name === "data-unloft-n" && e.value !== null,
    );
    const cleared = out
      ? log.find(
          (e) => e.t > out.t && e.name === "data-unloft" && e.value === null,
        )
      : undefined;
    const held = out ? (cleared?.t ?? Number.POSITIVE_INFINITY) - out.t : 0;
    const hash = await run.page.evaluate(() => location.hash);
    note(
      testInfo,
      "MI12 first press",
      `${where}: at rest ${rest}; pressed seat ${aim.seat} (${aim.n}) at ${round(aim.x)}, ${round(aim.y)}${c === 1 ? " after the hover search" : ", cold"}, frames in flight; hooks after the press ${JSON.stringify(log.filter((e) => e.t >= t0).map((e) => `${round(e.t - t0)} ${e.name}=${e.value}`))}; address ${hash || "(none)"}`,
    );
    expect
      .soft(
        out ? out.t - t0 : null,
        `ms from the first press to data-unloft "out", ${where}`,
      )
      .not.toBeNull();
    if (out)
      expect
        .soft(out.t - t0, `ms to data-unloft "out", ${where}`)
        .toBeLessThanOrEqual(OUT_BY);
    expect
      .soft(
        held,
        `ms data-unloft holds "out" before it clears (a lift, not a dropped flight), ${where}`,
      )
      .toBeGreaterThanOrEqual(FLIGHT_MS);
    expect
      .soft(outN?.value, `data-unloft-n after the press, ${where}`)
      .toBe(String(aim.n));
    expect
      .soft(hash, `the address after the press, ${where}`)
      .toBe(`#${aim.n}`);
    expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
    await run.close();
  }
});
