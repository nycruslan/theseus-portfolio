import type { Browser, Page } from "@playwright/test";
import { CANVAS, DURATION, ease, FIRST, REST, whole } from "./model";
import { decodePng, type Image } from "./pixels";
import { MERGED, ORDER, PLANK_IDS, type Retro } from "./retros";
import { type ModelOptions, openModel } from "./webgl";

// Ec's reads, for e2e/ship-moment.spec.ts (.crew/sprint/103/contract.md, E18 to E23): one plank
// out, one plank in, and the press. The moment's oracle, written from the contract's rule in this
// suite's own lines, never lib/lines-plan.ts's seatOf or seatHolders; a recorder of the model
// host's three hooks; and a map of which pixels are which seat's, in the 3D at rest and in the 2D,
// painted through the drawing's own data-wash (as e2e/wash.ts's plankMap is), so a press can be
// aimed at a plank's middle and a moment's frame read plank by plank. The reads assert nothing.

/** The moment's length (the contract's beats: lifted by 400, drifting by 800, seated at 1,200). */
export const MOMENT_MS = 1200;
/** The loft's eased progress the moment starts on, never before. */
export const START_E = 0.92;
/** Playwright's clock fires animation frames on a 16 ms grid, so a loft's frames are 16 ms apart. */
export const CLOCK_FRAME = 16;
/** The first frame after the landed one (16 ms apart) whose eased progress reaches START_E, in ms. */
export const START_MS = (() => {
  let t = 0;
  while (ease(t / DURATION) < START_E) t += CLOCK_FRAME;
  return t;
})();

/** The moment the records name: the newest merged sprint, its seat, and the holder it replaced. */
export type Moment = { in: number; out: number | "original"; seat: string };

/**
 * The contract's rule: the merged sprints ascending; the newest is the last; its seat is the
 * shipwright's ORDER at its index (mod 22); the seat's holder before it is the merged sprint one
 * full turn of ORDER earlier, or the seat's original when there is none.
 */
export function momentOf(retros: readonly Retro[] = MERGED): Moment | null {
  const merged = retros.map((r) => r.sprint).sort((a, b) => a - b);
  const k = merged.length - 1;
  const newest = merged[k];
  if (newest === undefined) return null;
  const before = merged[k - ORDER.length];
  return {
    in: newest,
    out: before ?? "original",
    seat: ORDER[k % ORDER.length] ?? "",
  };
}

/** Each seat's sprint for `retros`, by ORDER (seat to sprint), as / seats them. */
export function seatsFor(retros: readonly Retro[]): Map<string, number> {
  const seats = new Map<string, number>();
  [...retros]
    .sort((a, b) => a.sprint - b.sprint)
    .forEach((retro, i) => {
      seats.set(ORDER[i % ORDER.length] ?? "", retro.sprint);
    });
  return seats;
}

// ---------------------------------------------------------------------------------------------
// The hooks

export type MomentEntry = { name: string; value: string | null; t: number };

/**
 * An init script: every value data-moment, data-moment-in and data-moment-out take on
 * [data-model], in order, with performance.now() (the clock's time when it is installed). A value
 * set and replaced within one task is still recorded, from the mutation records' old values. An
 * attribute absent from the start is never recorded; one removed is recorded as null.
 */
export function recordMoment() {
  const names = ["data-moment", "data-moment-in", "data-moment-out"];
  const log: { name: string; value: string | null; t: number }[] = [];
  (window as Window & { __moment?: typeof log }).__moment = log;
  const last = (name: string) => {
    for (let i = log.length - 1; i >= 0; i--)
      if (log[i]?.name === name) return log[i]?.value ?? null;
    return null;
  };
  const push = (name: string, value: string | null) => {
    if (last(name) !== value) log.push({ name, value, t: performance.now() });
  };
  new MutationObserver((records) => {
    for (const record of records) {
      const name = record.attributeName ?? "";
      if (
        record.type === "attributes" &&
        record.target instanceof Element &&
        record.target.matches("[data-model]") &&
        names.includes(name)
      ) {
        push(name, record.oldValue);
      }
    }
    const host = document.querySelector("[data-model]");
    if (host) for (const name of names) push(name, host.getAttribute(name));
  }).observe(document, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: names,
    attributeOldValue: true,
  });
}

/**
 * An init script: every animation-frame callback gets a timestamp `ms` later than the one before
 * it at least, as a phone that can't keep up would, whatever this machine's load. A loft reads its
 * intervals from these, so at DPR 1 its quality ladder sees six slow frames and gives up.
 */
export function lateFrames(ms: number) {
  const original = window.requestAnimationFrame.bind(window);
  const now = performance.now.bind(performance);
  // Every callback of one frame shares its timestamp, so the frame, not the callback, is late;
  // performance.now() runs as late, so a loft timed by either clock sees the same slow frames.
  let real = Number.NaN;
  let lag = 0;
  let late = Number.NEGATIVE_INFINITY;
  performance.now = () => now() + lag;
  window.requestAnimationFrame = (callback) =>
    original((timestamp) => {
      if (timestamp !== real) {
        real = timestamp;
        const next = Math.max(timestamp + lag, late + ms);
        lag = next - timestamp;
        late = next;
      }
      callback(late);
    });
}

/** The recorder's log. */
export function momentLog(page: Page): Promise<MomentEntry[]> {
  return page.evaluate(() =>
    ((window as Window & { __moment?: MomentEntry[] }).__moment ?? []).map(
      (e) => ({ ...e }),
    ),
  );
}

/** The values one hook took, in order. */
export const valuesOf = (log: readonly MomentEntry[], name: string) =>
  log.filter((e) => e.name === name).map((e) => e.value);

/** The host's three hooks now (null where absent; "(none)" with no host). */
export function hooksNow(page: Page) {
  return page.evaluate(() => {
    const host = document.querySelector("[data-model]");
    const read = (name: string) => (host ? host.getAttribute(name) : "(none)");
    return {
      moment: read("data-moment"),
      in: read("data-moment-in"),
      out: read("data-moment-out"),
      state: read("data-state"),
    };
  });
}

/** Polls the host in real time until `ok` holds of its hooks, at most `timeout` ms; returns the last read. */
export async function untilHooks(
  page: Page,
  ok: (hooks: Awaited<ReturnType<typeof hooksNow>>) => boolean,
  timeout = FIRST,
) {
  const end = Date.now() + timeout;
  let read = await hooksNow(page);
  while (!ok(read) && Date.now() < end) {
    await new Promise((done) => setTimeout(done, 100));
    read = await hooksNow(page);
  }
  return read;
}

// ---------------------------------------------------------------------------------------------
// Seat maps: which pixels are which seat's

/** The paints a pass gives the washes 0 to 3: blue, red, green and magenta. */
const PAINT = ["#0000ff", "#ff0000", "#00ff00", "#ff00ff"];
const PASSES = 3;

/** Each seat's digit in pass `pass`: its code (index in PLANK_IDS plus 1) in base 4. */
const passDigits = (pass: number) =>
  Object.fromEntries(
    PLANK_IDS.map((id, i) => [id, Math.floor((i + 1) / 4 ** pass) % 4]),
  );

/**
 * An init script (or a call on a loaded page): every path[data-plank] in main > [data-plan] that
 * carries data-wash takes its seat's digit, and the four wash tokens are painted pure, so the
 * chunk (which reads them at mount) and the 2D (whose fills follow data-wash) both paint each plank
 * in its digit's colour.
 */
export function paintSeats({
  digits,
  paint,
}: {
  digits: Record<string, number>;
  paint: string[];
}) {
  const apply = () => {
    for (const p of document.querySelectorAll(
      "main > [data-plan] path[data-plank][data-wash]",
    )) {
      const digit = digits[p.getAttribute("data-plank") ?? ""];
      if (digit !== undefined) p.setAttribute("data-wash", String(digit));
    }
    // The moment's leaving plank takes its wash from the drawing's data-out-wash (interface.md):
    // 3 in every pass gives it code 63, no seat's, so it never reads as a seated plank.
    for (const holder of document.querySelectorAll(
      "main > [data-plan][data-out-wash], main > [data-plan] [data-out-wash]",
    ))
      holder.setAttribute("data-out-wash", "3");
    let style = document.getElementById("probe-paint");
    if (!style) {
      style = document.createElement("style");
      style.id = "probe-paint";
      document.head.append(style);
    }
    style.textContent = `:root { ${paint.map((c, i) => `--wash-${i}: ${c} !important;`).join(" ")} }`;
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", apply, { once: true });
  else apply();
}

/** The paint for pass `pass`, for addInitScript or evaluate. */
export const passPaint = (pass: number) => ({
  digits: passDigits(pass),
  paint: PAINT,
});

/**
 * A pixel's digit in a pass: opaque, each channel clearly on (170 or more) or off (40 or less), in
 * one of the four paints; else -1. Strict, so a seam, a number, the lit edge or a plank in pencil
 * passing over (a blend) reads as no seat.
 */
function digitAt(image: Image, i: number) {
  const k = i * 4;
  if ((image.data[k + 3] ?? 0) < 250) return -1;
  const bit = (v: number) => (v >= 170 ? 1 : v <= 40 ? 0 : -1);
  const [r, g, b] = [0, 1, 2].map((c) => bit(image.data[k + c] ?? 0));
  if (r === -1 || g === -1 || b === -1) return -1;
  const key = `${r}${g}${b}`;
  return key === "001"
    ? 0
    : key === "100"
      ? 1
      : key === "010"
        ? 2
        : key === "101"
          ? 3
          : -1;
}

export type Box = { x: number; y: number; width: number; height: number };

/** A seat's mapped pixels: how many, their box and the one nearest their mean (viewport px). */
export type SeatSpot = {
  pixels: number;
  box: Box;
  centre: { x: number; y: number };
};

/** A map of `clip` (viewport px at DPR 1): each pixel a PLANK_IDS index or -1, inset 1 px. */
export type SeatMap = {
  clip: Box;
  index: Int16Array;
  seats: Record<string, SeatSpot>;
};

/** The map from three passes' images of one clip. */
export function mapOf(images: readonly Image[], clip: Box): SeatMap {
  const n = clip.width * clip.height;
  const raw = new Int16Array(n).fill(-1);
  for (let i = 0; i < n; i++) {
    let code = 0;
    let ok = true;
    for (let pass = 0; pass < PASSES && ok; pass++) {
      const image = images[pass];
      const d = image ? digitAt(image, i) : -1;
      if (d < 0) ok = false;
      else code += d * 4 ** pass;
    }
    if (ok && code >= 1 && code <= PLANK_IDS.length) raw[i] = code - 1;
  }
  const index = new Int16Array(n).fill(-1);
  const sums = new Map<
    number,
    {
      n: number;
      x: number;
      y: number;
      x0: number;
      y0: number;
      x1: number;
      y1: number;
    }
  >();
  for (let y = 1; y < clip.height - 1; y++)
    for (let x = 1; x < clip.width - 1; x++) {
      const i = y * clip.width + x;
      const own = raw[i] ?? -1;
      if (own < 0) continue;
      let inside = true;
      for (let dy = -1; dy <= 1 && inside; dy++)
        for (let dx = -1; dx <= 1 && inside; dx++)
          if (raw[i + dy * clip.width + dx] !== own) inside = false;
      if (!inside) continue;
      index[i] = own;
      const s = sums.get(own) ?? {
        n: 0,
        x: 0,
        y: 0,
        x0: x,
        y0: y,
        x1: x,
        y1: y,
      };
      s.n++;
      s.x += x;
      s.y += y;
      s.x0 = Math.min(s.x0, x);
      s.y0 = Math.min(s.y0, y);
      s.x1 = Math.max(s.x1, x);
      s.y1 = Math.max(s.y1, y);
      sums.set(own, s);
    }
  const seats: Record<string, SeatSpot> = {};
  for (const [own, s] of sums) {
    const [mx, my] = [s.x / s.n, s.y / s.n];
    let best = { x: mx, y: my, d: Number.POSITIVE_INFINITY };
    for (let y = s.y0; y <= s.y1; y++)
      for (let x = s.x0; x <= s.x1; x++) {
        if (index[y * clip.width + x] !== own) continue;
        const d = (x - mx) ** 2 + (y - my) ** 2;
        if (d < best.d) best = { x, y, d };
      }
    seats[PLANK_IDS[own] ?? ""] = {
      pixels: s.n,
      box: {
        x: clip.x + s.x0,
        y: clip.y + s.y0,
        width: s.x1 - s.x0 + 1,
        height: s.y1 - s.y0 + 1,
      },
      centre: { x: clip.x + best.x + 0.5, y: clip.y + best.y + 0.5 },
    };
  }
  return { clip, index, seats };
}

/** The canvas's box at the window, whole px, cut to the viewport; null with no canvas. */
export async function canvasClip(page: Page): Promise<Box | null> {
  const read = await page.evaluate((css) => {
    const r = document.querySelector(css)?.getBoundingClientRect();
    return r
      ? {
          box: { x: r.left, y: r.top, width: r.width, height: r.height },
          vw: innerWidth,
          vh: innerHeight,
        }
      : null;
  }, CANVAS);
  if (!read || read.box.width === 0) return null;
  const w = whole(read.box);
  const x = Math.max(0, w.x);
  const y = Math.max(0, w.y);
  const width = Math.min(read.vw, w.x + w.width) - x;
  const height = Math.min(read.vh, w.y + w.height) - y;
  return width > 0 && height > 0 ? { x, y, width, height } : null;
}

/** The canvas alone over nothing, in `clip`: everything else hidden for the shot, then shown again. */
export async function canvasAlone(page: Page, clip: Box) {
  const handle = await page.addStyleTag({
    content: `html, body, body * { visibility: hidden !important; background: transparent !important; box-shadow: none !important; text-shadow: none !important; }
${CANVAS}, ${CANVAS} * { visibility: visible !important; }`,
  });
  const png = await page.screenshot({ clip, omitBackground: true });
  await handle.evaluate((style) => (style as Element).remove());
  return decodePng(png);
}

/**
 * The 3D's seat map at rest: three Calm loads of `${base}/` (Calm opens settled, so no loft and no
 * moment), each pass painted at DOMContentLoaded, the canvas shot alone. Null when no load came to
 * rest with a canvas.
 */
export async function restMap(
  browser: Browser,
  base: string,
  options: ModelOptions,
): Promise<SeatMap | null> {
  const images: Image[] = [];
  let clip: Box | null = null;
  for (let pass = 0; pass < PASSES; pass++) {
    const run = await openModel(browser, { ...options, stored: "calm" });
    try {
      await run.context.addInitScript(paintSeats, passPaint(pass));
      await run.goto(`${base}/`);
      await run.waitFor(REST, FIRST);
      clip ??= await canvasClip(run.page);
      if (!clip) return null;
      images.push(await canvasAlone(run.page, clip));
    } finally {
      await run.close();
    }
  }
  return clip ? mapOf(images, clip) : null;
}

/**
 * The 2D's seat map on a page loaded in Off (its fills follow data-wash): the three passes painted
 * in turn on the one page, the shown drawing shot each time. The page is left painted.
 */
export async function offMap(page: Page): Promise<SeatMap | null> {
  const box = await page.evaluate(() => {
    const shown = [
      ...document.querySelectorAll("main > [data-plan] .plan-view svg"),
    ].find((el) => el.getClientRects().length > 0);
    const r = shown?.getBoundingClientRect();
    return r
      ? {
          x: r.left,
          y: r.top,
          width: r.width,
          height: r.height,
          vw: innerWidth,
          vh: innerHeight,
        }
      : null;
  });
  if (!box) return null;
  const w = whole(box);
  const clip = {
    x: Math.max(0, w.x),
    y: Math.max(0, w.y),
    width: Math.min(box.vw, w.x + w.width) - Math.max(0, w.x),
    height: Math.min(box.vh, w.y + w.height) - Math.max(0, w.y),
  };
  if (clip.width <= 0 || clip.height <= 0) return null;
  const images: Image[] = [];
  for (let pass = 0; pass < PASSES; pass++) {
    await page.evaluate(paintSeats, passPaint(pass));
    await page.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        ),
    );
    images.push(decodePng(await page.screenshot({ clip })));
  }
  return mapOf(images, clip);
}

// ---------------------------------------------------------------------------------------------
// Frames on the clock

/** The median of each channel (alpha included) over the map's pixels of one seat in an image of its clip. */
export function seatMedian(image: Image, map: SeatMap, seat: string) {
  const own = PLANK_IDS.indexOf(seat);
  const channels: number[][] = [[], [], [], []];
  for (let i = 0; i < map.index.length; i++) {
    if (map.index[i] !== own) continue;
    for (let c = 0; c < 4; c++) channels[c]?.push(image.data[i * 4 + c] ?? 0);
  }
  const n = channels[0]?.length ?? 0;
  if (n === 0) return null;
  const med = (list: number[]) => {
    const s = [...list].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)] ?? 0;
  };
  return { n, rgba: channels.map(med) as [number, number, number, number] };
}

/**
 * Every lettering number shown in the drawing: its text, its ink and its effective opacity (its own
 * and its ancestors' up to the drawing), whatever rides it. Positions are left out: they ease with
 * the loft.
 */
export function inkRead(page: Page) {
  return page.evaluate(() => {
    const plan = document.querySelector("main > [data-plan]");
    const out: {
      text: string;
      /** The drawing's own lettering, or the chunk's copy for the leaving plank (.model-number). */
      from: "drawing" | "model";
      color: string;
      opacity: number;
      shown: boolean;
      /** The digits' box middle and box, viewport px. */
      x: number;
      y: number;
      box: { left: number; top: number; right: number; bottom: number };
      /** The span's place among the drawing's spans in DOM order (one element across frames), -1 for the chunk's. */
      key: number;
    }[] = [];
    const spans = [
      ...[...(plan?.querySelectorAll(".plan-view span") ?? [])].map(
        (span, i) => [span, "drawing", i] as const,
      ),
      ...[...document.querySelectorAll("[data-model] .model-number")].map(
        (span) => [span, "model", -1] as const,
      ),
    ];
    for (const [span, from, key] of spans) {
      const text = (span.textContent ?? "").trim();
      if (!/^\d+$/.test(text) || span.querySelector("span")) continue;
      let opacity = 1;
      for (
        let el: Element | null = span;
        el && el !== document.body;
        el = el.parentElement
      )
        opacity *= Number(getComputedStyle(el).opacity);
      const style = getComputedStyle(span);
      const range = document.createRange();
      range.selectNodeContents(span);
      const r = range.getBoundingClientRect();
      out.push({
        text,
        from,
        color: style.color,
        opacity: +opacity.toFixed(3),
        shown:
          span.getClientRects().length > 0 &&
          style.visibility !== "hidden" &&
          !(span as HTMLElement).hidden &&
          opacity > 0,
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
        key,
      });
    }
    return out;
  });
}

// ---------------------------------------------------------------------------------------------
// Navigations

/**
 * Once armed, answers every main-frame document navigation with 204 No Content, so the page stays
 * where it is, and records each one's path (Back would reload and rebuild the model). Unarmed,
 * navigations go through, so the page's own loads and a return to / aren't caught.
 */
export async function catchNavigations(page: Page) {
  const caught: string[] = [];
  let armed = false;
  await page.route("**/*", (route) => {
    const request = route.request();
    if (
      armed &&
      request.isNavigationRequest() &&
      request.frame() === page.mainFrame()
    ) {
      caught.push(new URL(request.url()).pathname);
      return route.fulfill({ status: 204 });
    }
    return route.fallback();
  });
  return {
    caught,
    arm() {
      caught.length = 0;
      armed = true;
    },
    disarm() {
      armed = false;
    },
  };
}

/** The path the page's URL now shows. */
export const pathNow = (page: Page) => new URL(page.url()).pathname;

/** The script responses a page receives, by path, from when this is called. */
export function watchScripts(page: Page) {
  const paths: string[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script")
      paths.push(new URL(response.url()).pathname);
  });
  return paths;
}

/**
 * Every element inside [data-plan] or [data-model] a keyboard can reach (tabIndex 0 or more, not
 * disabled, shown), and every link or focusable element there with no aria-hidden="true" ancestor:
 * what would put the press in the Tab order or the accessibility tree.
 */
export function inertRead(page: Page) {
  return page.evaluate(() => {
    const scopes = [
      ...document.querySelectorAll("main > [data-plan], [data-model]"),
    ];
    const focusable =
      "a[href], area[href], button, input, select, textarea, summary, iframe, [tabindex], [contenteditable]";
    const name = (el: Element) =>
      `<${el.tagName.toLowerCase()}${el.getAttribute("href") ? ` href=${el.getAttribute("href")}` : ""}${el.hasAttribute("tabindex") ? ` tabindex=${el.getAttribute("tabindex")}` : ""}>`;
    const stops: string[] = [];
    const exposed: string[] = [];
    for (const scope of scopes)
      for (const el of scope.querySelectorAll(focusable)) {
        const t = (el as HTMLElement | SVGElement).tabIndex;
        if (
          t >= 0 &&
          !(el as HTMLButtonElement).disabled &&
          el.getClientRects().length > 0
        )
          stops.push(name(el));
        if (!el.closest('[aria-hidden="true"]')) exposed.push(name(el));
      }
    return { stops, exposed };
  });
}
