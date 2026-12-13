import type { Browser, Page, Route } from "@playwright/test";
import { FIRST, pause, REST, restPlayed, SHOWN } from "./model";
import { playedThisVisit } from "./moment";
import { CREW_LINE } from "./ship";
import { type ModelOptions, type ModelRun, openModel } from "./webgl";

// Sprint 112, Gb: the pen's words live while you look (.crew/sprint/112/contract.md, checks 1 to 5;
// Atlas's amendments, decisions.md 6 and 7). The harness, assertion-free: a page on Playwright's
// clock with `/api/crew` answered by `page.route` (crew-live's method, e2e/crew-live.ts), each
// request stamped with the page's own clock, and a shim standing in for the tab's visibility.
//
// The page reaches rest in real time (the clock installed flowing, as Playwright's docs advise for
// a page that must load), and the clock is paused there, so each 30 s tick after it is the test's.
// The served render's clock is read from the hook Atlas named (decisions.md 6): `data-pen-as` on
// [data-pen], the answer's asOf in epoch seconds.

/** The served render's asOf on the label, epoch seconds (Atlas's amendment, decisions.md 6). */
export const PEN_AS = "data-pen-as";

/** What the route answers a request with. */
export type Reply = { json: unknown } | { status: number } | { hold: true };

/** A request to `/api/crew` from the page: its clock when it asked (ms) and its page's path. */
export type Asked = { t: number; path: string };

export type PenLive = {
  run: ModelRun;
  page: Page;
  /** Every `/api/crew` request this page made, in order. */
  asked: Asked[];
  /** What the route answers from now on. */
  answer(reply: Reply): void;
  /** Answers every held request with `reply`, and waits for the page to apply it. */
  release(reply: Reply): Promise<void>;
  /** Runs the clock `ms`, waits for a request it fires to reach the route and settle; the new ones. */
  tick(ms: number): Promise<number>;
  /**
   * Runs the clock up to `ms` in `step` ms slices and stops at the first slice that sends a
   * request, then waits for its answer to land with the clock still: the frames after the swap
   * are never run (decisions.md 11, the rider's frame). The new requests.
   */
  tickToAsk(ms?: number, step?: number): Promise<number>;
  /** `count` ticks of `ms`; the new requests over all of them. */
  ticks(count: number, ms?: number): Promise<number>;
  /**
   * `count` ticks of `ms` where none may ask: each tick waits only a moment, and the reach window is
   * waited once at the end, so any request still counts; the new requests over all of them.
   */
  quiet(count: number, ms?: number): Promise<number>;
  /** Waits up to `ms` of real time, clock untouched, for a request; the new ones since `mark`. */
  settle(ms?: number): Promise<number>;
  /** Marks the request count before an action outside the clock. */
  mark(): void;
  /** Sets the shim's visibility, dispatching visibilitychange (and marks). */
  visibility(state: "visible" | "hidden"): Promise<void>;
  /** The page's clock now, ms. */
  now(): Promise<number>;
  /** When the page saw the chunk mount (`[data-model]`'s first data-state) and the label first. */
  seen(): Promise<{ mount: number | null; label: number | null }>;
  close(): Promise<void>;
};

/** Real time a request may take to reach the route after the clock fires it. */
const REACH = 800;
/** Real time the page is given to apply an answer. */
const SETTLE = 300;

/** The tab's visibility, starting as `initial`: `window.__setVisibility(state)` switches it. */
function visibilityShim(initial: string) {
  let state: DocumentVisibilityState =
    initial === "hidden" ? "hidden" : "visible";
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => state,
  });
  Object.defineProperty(document, "hidden", {
    configurable: true,
    get: () => state !== "visible",
  });
  (
    window as Window & {
      __setVisibility?: (next: DocumentVisibilityState) => void;
    }
  ).__setVisibility = (next) => {
    state = next;
    document.dispatchEvent(new Event("visibilitychange"));
  };
}

/** The page's clock when the chunk mounted (data-state first set) and the label first showed. */
function watchMount() {
  const w = window as Window & {
    __penSeen?: { mount: number | null; label: number | null };
  };
  w.__penSeen = { mount: null, label: null };
  const look = () => {
    const seen = w.__penSeen;
    if (!seen) return;
    if (
      seen.mount === null &&
      document.querySelector("[data-model]")?.hasAttribute("data-state")
    )
      seen.mount = Date.now();
    if (seen.label === null && document.querySelector("[data-pen]"))
      seen.label = Date.now();
  };
  document.addEventListener(
    "DOMContentLoaded",
    () => {
      look();
      new MutationObserver(look).observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["data-state", "data-pen"],
      });
    },
    { once: true },
  );
}

/**
 * The page's own clock each time it calls fetch for `/api/crew` (`window.__asked`), read in the
 * call itself: the route then answers at once, never behind a page.evaluate that queues behind the
 * chunk's build and first frames (about 2 s under SwiftShader, Pixel's measure on pixel/112).
 */
function stampAsks() {
  const w = window as Window & { __asked?: number[] };
  w.__asked = [];
  const original = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const href =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    if (new URL(href, location.href).pathname === "/api/crew")
      w.__asked?.push(Date.now());
    return original(input, init);
  };
}

async function fulfil(route: Route, reply: Reply) {
  if ("hold" in reply) return;
  if ("json" in reply) {
    await route
      .fulfill({
        status: 200,
        contentType: "application/json",
        headers: { "cache-control": "public, max-age=0, s-maxage=30" },
        body: JSON.stringify(reply.json),
      })
      .catch(() => undefined);
    return;
  }
  await route
    .fulfill({
      status: reply.status,
      contentType: "application/json",
      headers: { "cache-control": "no-store" },
      body: '{"error":"Not answering"}',
    })
    .catch(() => undefined);
}

/**
 * Pauses the flowing clock a moment ahead of the page's now. On a loaded machine the clock can pass
 * a target read a moment earlier before the call lands ("Cannot fast-forward to the past", V1 on the
 * integrated head beside two builds), so the target is PAUSE_AHEAD ahead and a miss reads now again.
 */
const PAUSE_AHEAD = 500;
async function pauseSoon(page: Page) {
  for (let attempt = 1; ; attempt++) {
    const now = await page.evaluate(() => Date.now());
    try {
      await page.clock.pauseAt(now + PAUSE_AHEAD * attempt);
      return;
    } catch (error) {
      if (attempt >= 5 || !/past/i.test(String(error))) throw error;
    }
  }
}

/**
 * The served render's asOf (ms) on `base`'s `/`, from [data-pen]'s PEN_AS in its HTML, after one
 * request that lets a stale render regenerate behind it; null where the label or the hook isn't.
 */
export async function servedAsOf(base: string) {
  await fetch(`${base}/`).catch(() => undefined);
  await pause(2000);
  const html = await fetch(`${base}/`)
    .then((r) => r.text())
    .catch(() => "");
  const tag = html.match(/<p\b[^>]*\sdata-pen="[^"]*"[^>]*>/)?.[0] ?? "";
  const as = tag.match(new RegExp(`\\s${PEN_AS}="(\\d+)"`))?.[1];
  return as === undefined ? null : Number(as) * 1000;
}

export type PenOptions = Omit<ModelOptions, "clock"> & {
  /** The page's clock at load, ms. */
  start: number;
  /** The tab hidden from the first script. */
  hidden?: boolean;
  /** What the route answers first. */
  first: Reply;
  /**
   * What to wait for before the clock pauses: the model at rest with its replay done (Full and
   * Calm), the chunk's mount only (data-state set: a hidden tab), or the load and 2 s.
   */
  wait?: "rest" | "mount" | "load";
  /**
   * A tab whose replay already played this visit (e2e/moment.ts playedThisVisit): the model opens
   * to the unmarked settled hull, as a visitor's does once Fb's replay has played, never the marked
   * still SwiftShader's real time ends on (sprint 114, Gd's "next deploy" pixels).
   */
  played?: boolean;
};

/**
 * Opens `url` in B3's harness with the clock installed at `clock` and flowing, the visibility shim
 * and the route; waits for the load (and, with `model`, the model at rest with its replay done),
 * then pauses the clock. Nothing here asserts.
 */
export async function openPen(
  browser: Browser,
  url: string,
  options: PenOptions,
): Promise<PenLive> {
  const run = await openModel(browser, options);
  const { page, context } = run;
  await context.addInitScript(
    visibilityShim,
    options.hidden ? "hidden" : "visible",
  );
  await context.addInitScript(watchMount);
  await context.addInitScript(stampAsks);
  if (options.played) await context.addInitScript(playedThisVisit);
  let next = options.first;
  const asked: Asked[] = [];
  let mark = 0;
  const held: { route: Route; entry: Asked; k: number }[] = [];
  const answering: Promise<void>[] = [];
  /**
   * The k-th request's clock, from the page's own stamp, read after the answer has gone; NaN where
   * the page asked by something other than fetch (then nothing stamped it).
   */
  const stamp = async (entry: Asked, k: number) => {
    entry.t = await page
      .evaluate(
        (i) => (window as Window & { __asked?: number[] }).__asked?.[i],
        k,
      )
      .then((t) => t ?? Number.NaN)
      .catch(() => Number.NaN);
  };
  await page.route("**/api/crew", async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    const entry: Asked = { t: Number.NaN, path: new URL(page.url()).pathname };
    const k = asked.push(entry) - 1;
    if ("hold" in next) {
      held.push({ route, entry, k });
      return;
    }
    // Answered first, stamped after: the answer never waits on the page.
    const done = fulfil(route, next).then(() => stamp(entry, k));
    answering.push(done);
    return done;
  });
  await page.clock.install({ time: options.start });
  await run.goto(url);
  if (options.wait === "rest")
    await restPlayed(run, REST).catch(() => undefined);
  else if (options.wait === "mount")
    await run.waitFor(SHOWN, FIRST).catch(() => undefined);
  else await pause(2000);
  // Two frames for the page to settle, then the clock is the test's.
  await page
    .evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        ),
    )
    .catch(() => undefined);
  await Promise.all(answering);
  await pause(SETTLE);
  await pauseSoon(page);

  const waitAsk = async (before: number, ms: number) => {
    const started = Date.now();
    while (asked.length === before && Date.now() - started < ms)
      await pause(25);
    await Promise.all(answering);
    await pause(SETTLE);
    return asked.length - before;
  };
  const live: PenLive = {
    run,
    page,
    asked,
    answer(reply) {
      next = reply;
    },
    async release(reply) {
      const routes = held.splice(0);
      await Promise.all(
        routes.map((h) =>
          fulfil(h.route, reply).then(() => stamp(h.entry, h.k)),
        ),
      );
      await pause(SETTLE);
    },
    async tick(ms) {
      await Promise.all(answering);
      const before = asked.length;
      await page.clock.runFor(ms);
      return waitAsk(before, REACH);
    },
    async tickToAsk(ms = 30_000, step = 250) {
      await Promise.all(answering);
      const before = asked.length;
      for (let ran = 0; ran < ms && asked.length === before; ran += step) {
        await page.clock.runFor(Math.min(step, ms - ran));
        await pause(20);
      }
      return waitAsk(before, REACH);
    },
    async ticks(count, ms = 30_000) {
      let n = 0;
      for (let i = 0; i < count; i++) n += await live.tick(ms);
      return n;
    },
    async quiet(count, ms = 30_000) {
      const before = asked.length;
      for (let i = 0; i < count; i++) {
        await page.clock.runFor(ms);
        await pause(50);
      }
      await pause(REACH);
      await Promise.all(answering);
      return asked.length - before;
    },
    settle: (ms = 3000) => waitAsk(mark, ms),
    mark() {
      mark = asked.length;
    },
    async visibility(state) {
      mark = asked.length;
      await page.evaluate(
        (s) =>
          (
            window as Window & { __setVisibility?: (next: string) => void }
          ).__setVisibility?.(s),
        state,
      );
    },
    now: () => page.evaluate(() => Date.now()),
    seen: () =>
      page.evaluate(
        () =>
          (
            window as Window & {
              __penSeen?: { mount: number | null; label: number | null };
            }
          ).__penSeen ?? { mount: null, label: null },
      ),
    close: () => run.close(),
  };
  return live;
}

/** The crew line in main > header: its words, its hooks and children (its markup), and its dot. */
export function crewRead(page: Page) {
  return page.evaluate((selector) => {
    const line = document.querySelector(`main > header ${selector}`);
    if (!line) return null;
    const dot = line.querySelector(":scope > [aria-hidden='true']");
    const r = dot?.getBoundingClientRect();
    return {
      text: (line.textContent ?? "").replace(/\s+/g, " ").trim(),
      markup: {
        attributes: [...line.attributes]
          .map((a) => (a.name === "class" ? `class=${a.value}` : a.name))
          .sort(),
        children: [...line.children].map(
          (c) =>
            `<${c.tagName.toLowerCase()} class="${c.getAttribute("class") ?? ""}" aria-hidden="${c.getAttribute("aria-hidden") ?? ""}">`,
        ),
      },
      atWork: line.hasAttribute("data-at-work"),
      dotShown: Boolean(dot && r && r.width > 0 && r.height > 0),
    };
  }, CREW_LINE);
}

export type CrewRead = NonNullable<Awaited<ReturnType<typeof crewRead>>>;

/** The label's state hook, and its leader's painted colours (the shown [data-pen-leader]'s). */
export function labelHooks(page: Page) {
  return page.evaluate(() => {
    const label = document.querySelector("[data-pen]");
    const leaders = [...document.querySelectorAll("[data-pen-leader]")].filter(
      (el) => el.getClientRects().length > 0,
    );
    const colours: string[] = [];
    for (const el of leaders) {
      const pseudo = (["::after", "::before"] as const).find(
        (p) => !["none", "normal"].includes(getComputedStyle(el, p).content),
      );
      if (pseudo) {
        const s = getComputedStyle(el, pseudo);
        if (s.backgroundColor !== "rgba(0, 0, 0, 0)")
          colours.push(s.backgroundColor);
        for (const side of ["Top", "Right", "Bottom", "Left"] as const)
          if (
            s[`border${side}Style`] !== "none" &&
            Number.parseFloat(s[`border${side}Width`]) > 0
          )
            colours.push(s[`border${side}Color`]);
      } else
        for (const shape of el.querySelectorAll(
          "path, line, polyline, polygon",
        ))
          colours.push(getComputedStyle(shape).stroke);
    }
    return {
      state: label?.getAttribute("data-pen") ?? null,
      leaders: leaders.length,
      colours: [...new Set(colours)],
    };
  });
}

/**
 * What must hold still through a swap: CLS so far (B3's recorder, no input in these checks), the
 * frames the canvas drew, every box above the band (E5's, ship.ts boxesAbove's set read here with
 * the contact row's links), each to the thousandth.
 */
export function stillRead(page: Page) {
  return page.evaluate(() => {
    const w = window as Window & {
      __cls?: number;
      __gl?: { frames: unknown[] };
    };
    const read = (el: Element | null | undefined) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return [r.left, r.top, r.width, r.height].map(
        (v) => Math.round(v * 1000) / 1000,
      );
    };
    const shown = (el: Element) => el.getClientRects().length > 0;
    const header = document.querySelector("main > header");
    const boxes: Record<string, number[] | null> = {
      h1: read(header?.querySelector("h1")),
      role: read(header?.querySelector(".title-role")),
      lead: read(header?.querySelector(".title-lead")),
      plan: read(document.querySelector("main > [data-plan]")),
    };
    for (const li of [
      ...(header?.querySelectorAll("[data-notes] li") ?? []),
    ].filter(shown))
      boxes[
        `note ${li.querySelector("[data-note]")?.getAttribute("data-note") ?? ""}`
      ] = read(li);
    for (const li of [
      ...document.querySelectorAll("main > [data-key-plan] li[data-system]"),
    ].filter(shown))
      boxes[`row ${li.getAttribute("data-system")}`] = read(li);
    for (const a of [...(header?.querySelectorAll("a[href]") ?? [])].filter(
      (a) =>
        shown(a) &&
        /^(mailto:|https:\/\/(www\.)?(linkedin|github)\.com)/.test(
          a.getAttribute("href") ?? "",
        ),
    ))
      boxes[`link ${a.getAttribute("href")}`] = read(a);
    return {
      cls: w.__cls ?? Number.NaN,
      frames: w.__gl?.frames.length ?? Number.NaN,
      boxes,
    };
  });
}

export type Still = Awaited<ReturnType<typeof stillRead>>;

/**
 * The marks that say live (decisions.md 11): the drawing-now marks (`[data-drawing]`, the foot's and
 * the revision block's) and the ship's key's pencil item. From 1024 today's resting / has none.
 */
export function liveMarks(page: Page) {
  return page.evaluate(() => ({
    drawing: document.querySelectorAll("[data-drawing]").length,
    keyPencil: document.querySelectorAll("[data-ship-key] li[data-pencil]")
      .length,
  }));
}
