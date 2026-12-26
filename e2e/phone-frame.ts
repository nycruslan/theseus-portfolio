import type { Page } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LinesPlan } from "../components/lines-plan";
import { LENGTH } from "../lib/half-model";
import { PLANKS } from "../lib/hull-layouts";
import type { Pencil } from "../lib/live-layer";
import { pause } from "./model";
import { type Replay as OracleReplay, replayOf } from "./moment";
import { cellsOf, MERGED, ORDER } from "./retros";
import { seatsOf } from "./ship";
import { washesOf } from "./wash";

// Sprint 126, Lb2's first half: the phone's frame (.crew/sprint/126/contract.md, PF1 to PF5). Below
// 768 the hull is drawn 1.5x and the band's edge crops it; the end that stays in frame is chosen by
// the plank the crew last worked. This is the suite's own statement of "The frame rule", from the
// contract's words and the hull's data (PLANKS, LENGTH), never lib/phone-frame.ts; and the reads
// PF1 to PF5 and the kept checks they move share. Nothing here asserts, so each spec's expects stay
// in its own patch.

export type FrameEnd = "stern" | "bow";

/**
 * The frame rule, word for word: the plank in PLANKS whose id is `seat`; none, "stern"; its centre
 * (x0 + x1) / 2 in hull units; less than LENGTH / 2, "stern", otherwise "bow".
 */
export function frameOf(seat: string | undefined | null): FrameEnd {
  const plank = PLANKS.find(({ id }) => id === seat);
  if (!plank) return "stern";
  return (plank.x0 + plank.x1) / 2 < LENGTH / 2 ? "stern" : "bow";
}

/** A plank's centre as a share of the hull's length (the contract's "Today": 2.1 at 0.480). */
export function centreOf(seat: string) {
  const plank = PLANKS.find(({ id }) => id === seat);
  return plank ? (plank.x0 + plank.x1) / 2 / LENGTH : Number.NaN;
}

/** The newest merged record's seat (the k-th merge takes ORDER[(k - 1) mod 22]): the seat at rest and feed down. */
export const NEWEST_SEAT = ORDER[(MERGED.length - 1) % ORDER.length] ?? "";

/** The windows below 768 W8 pins, every one of PF2 and PF3's (phone-window.spec.ts, W8). */
export const W8_WINDOWS = [
  [390, 664],
  [393, 659],
  [412, 780],
  [430, 746],
  [375, 548],
  [360, 560],
  [390, 844],
  [320, 568],
] as const;

/** E1's seat fixtures' two windows, PF2's 22 seats and PF3's Tab and PF5's windows. */
export const SEAT_WINDOWS = [
  [390, 664],
  [320, 568],
] as const;

/** How close the hull's end must stand to its place in the frame, CSS px (the contract's "1 px each"). */
export const AT_END = 1;
/** Where the frame puts the kept end: the stern at x 20, the bow at the band's width less 20 (check 2). */
export const END_INSET = 20;

/**
 * The band's scroller (Forge's interface, .crew/sprint/126/interface.md): `div[data-pan]` in the
 * title block's sky, wrapping the phone's door; the 2D and the canvas follow its scroll by a CSS
 * scroll timeline. Where it is missing or doesn't scroll, the read falls back to the first element
 * from the narrow drawing up to main whose overflow-x scrolls, so a red names what it found.
 */
export const PAN = "main > header [data-pan]";

export type FrameRead = {
  /** A scroller was found that scrolls sideways (overflow-x auto or scroll). */
  found: boolean;
  /** Which element scrolls, for the message. */
  scroller: string;
  /** [data-plan]'s data-frame, as the server wrote it ("" when absent). */
  frame: string;
  scrollLeft: number;
  scrollWidth: number;
  clientWidth: number;
  /** scrollWidth − clientWidth: how far the band can scroll. */
  max: number;
  /**
   * The offset from the left, CSS px: scrollLeft in a left-to-right scroller, max + scrollLeft where
   * the scroll origin is at the end (direction rtl or a reversed flex row, whose scrollLeft runs 0
   * to −max). Only for choosing a direction; the frame itself is read by position.
   */
  pos: number;
  /** [data-plan]'s box cut to the window: "the band's visible box" (interface.md), viewport px. */
  visible: { left: number; right: number; top: number; bottom: number };
  /** The 2D hull's painted ends (.plan-narrow .ln-outline's box, the scroll's translate in it), viewport px. */
  hull: { stern: number; bow: number } | null;
  /** The page's sideways overflow: documentElement.scrollWidth − clientWidth. */
  sideways: number;
  scrollX: number;
  scrollY: number;
  /** The shown narrow drawing's plank boxes by seat (viewport px), each `[left, right]`. */
  planks: Record<string, [number, number]>;
};

/**
 * The band as a visitor meets it: its scroller and where it stands, the hull's ends in the band,
 * each plank's place and the page's own sideways scroll.
 */
export function frameRead(page: Page): Promise<FrameRead> {
  return page.evaluate((pan) => {
    const plan = document.querySelector("main > [data-plan]");
    const narrow = plan?.querySelector(".plan-narrow") ?? null;
    const scrolls = (el: Element) => {
      const x = getComputedStyle(el).overflowX;
      return x === "auto" || x === "scroll";
    };
    let scroller: Element | null = null;
    const named = document.querySelector(pan);
    if (named && scrolls(named)) scroller = named;
    for (
      let a: Element | null = narrow ?? plan;
      !scroller && a && a !== document.body;
      a = a.parentElement
    )
      if (scrolls(a)) scroller = a;
    const el = scroller ?? named ?? plan;
    const vw = document.documentElement.clientWidth;
    const p = plan?.getBoundingClientRect();
    const visible = p
      ? {
          left: Math.max(0, p.left),
          right: Math.min(vw, p.right),
          top: Math.max(0, p.top),
          bottom: Math.min(innerHeight, p.bottom),
        }
      : { left: 0, right: vw, top: 0, bottom: innerHeight };
    const planks: Record<string, [number, number]> = {};
    for (const path of narrow?.querySelectorAll("path[data-plank]") ?? []) {
      if (path.getClientRects().length === 0) continue;
      const r = path.getBoundingClientRect();
      planks[path.getAttribute("data-plank") ?? ""] = [r.left, r.right];
    }
    const outline = narrow?.querySelector(".ln-outline");
    const o =
      outline && outline.getClientRects().length > 0
        ? outline.getBoundingClientRect()
        : null;
    const cs = el ? getComputedStyle(el) : null;
    const reversed =
      cs !== null &&
      (cs.direction === "rtl" ||
        (cs.display.includes("flex") && cs.flexDirection === "row-reverse"));
    const max = el ? el.scrollWidth - el.clientWidth : Number.NaN;
    const scrollLeft = el?.scrollLeft ?? Number.NaN;
    return {
      found: scroller !== null,
      scroller: el
        ? `<${el.tagName.toLowerCase()}${[...el.attributes]
            .filter((a) => a.name.startsWith("data-") || a.name === "class")
            .map((a) => ` ${a.name}="${a.value}"`)
            .join("")}>`
        : "none",
      frame: plan?.getAttribute("data-frame") ?? "",
      scrollLeft,
      scrollWidth: el?.scrollWidth ?? Number.NaN,
      clientWidth: el?.clientWidth ?? Number.NaN,
      max,
      pos: reversed ? max + scrollLeft : scrollLeft,
      visible,
      hull: o ? { stern: o.left, bow: o.right } : null,
      sideways: document.documentElement.scrollWidth - vw,
      scrollX,
      scrollY,
      planks,
    };
  }, PAN);
}

/** Where the kept end stands against its place, CSS px (0 is exact): the stern's from x 20, the bow's from the width less 20. */
export function endOff(read: FrameRead, end: FrameEnd) {
  if (!read.hull) return Number.NaN;
  return end === "stern"
    ? read.hull.stern - (read.visible.left + END_INSET)
    : read.hull.bow - (read.visible.right - END_INSET);
}

/** Whether the band frames `end` by position, to AT_END px, and can scroll at all. */
export const standsAt = (read: FrameRead, end: FrameEnd) =>
  read.found && read.max >= 1 && Math.abs(endOff(read, end)) <= AT_END;

/** A seat's 2D plank, sideways, against the band's visible box: "" when wholly inside (0.5 px), else why. */
export function seatCut(read: FrameRead, seat: string) {
  const box = read.planks[seat];
  if (!box) return `plank ${seat} not shown`;
  const [l, r] = box;
  const v = read.visible;
  if (l >= v.left - 0.5 && r <= v.right + 0.5) return "";
  return `plank ${seat} spans x ${l.toFixed(1)} to ${r.toFixed(1)}, the band shows ${v.left.toFixed(1)} to ${v.right.toFixed(1)}`;
}

/** Scrolls the band as far as it goes toward its left ("left") or right end, in the page. */
export function scrollBandTo(page: Page, side: "left" | "right" | number) {
  return page.evaluate(
    ({ pan, side }) => {
      const plan = document.querySelector("main > [data-plan]");
      const narrow = plan?.querySelector(".plan-narrow") ?? null;
      const scrolls = (el: Element) => {
        const x = getComputedStyle(el).overflowX;
        return x === "auto" || x === "scroll";
      };
      let el: Element | null = document.querySelector(pan);
      if (el && !scrolls(el)) el = null;
      for (
        let a: Element | null = narrow ?? plan;
        !el && a && a !== document.body;
        a = a.parentElement
      )
        if (scrolls(a)) el = a;
      if (!el) return false;
      // The browser clamps scrollLeft to the range, whichever side its origin is on.
      el.scrollLeft =
        side === "left" ? -1e6 : side === "right" ? 1e6 : (side as number);
      return true;
    },
    { pan: PAN, side },
  );
}

/**
 * Records the band's scrollLeft every animation frame from the first script on, in the page
 * (`window.__pfPos`, a value kept only when it changes): an init script, so it runs only with
 * scripts on. The first frame the band exists is first paint's.
 */
export function recordFrames(pan: string) {
  const w = window as Window & { __pfPos?: number[] };
  w.__pfPos = [];
  const tick = () => {
    const plan = document.querySelector("main > [data-plan]");
    const narrow = plan?.querySelector(".plan-narrow") ?? null;
    const scrolls = (el: Element) => {
      const x = getComputedStyle(el).overflowX;
      return x === "auto" || x === "scroll";
    };
    let el: Element | null = document.querySelector(pan);
    if (el && !scrolls(el)) el = null;
    for (
      let a: Element | null = narrow ?? plan;
      !el && a && a !== document.body;
      a = a.parentElement
    )
      if (scrolls(a)) el = a;
    const list = w.__pfPos ?? [];
    if (el && list.at(-1) !== el.scrollLeft) list.push(el.scrollLeft);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** The scrollLeft values recordFrames kept, in order. */
export const framesSeen = (page: Page) =>
  page.evaluate(
    () => (window as Window & { __pfPos?: number[] }).__pfPos ?? [],
  );

/** Starts recordFrames' list afresh, from the band's scrollLeft now. */
export const markFrames = (page: Page) =>
  page.evaluate(() => {
    const w = window as Window & { __pfPos?: number[] };
    w.__pfPos = [];
  });

/**
 * CLS as the document recorded it: a buffered observer's layout shifts not flagged hadRecentInput,
 * read synchronously (works with scripts off, as K11's read does).
 */
export function clsNow(page: Page) {
  return page.evaluate(() => {
    const observer = new PerformanceObserver(() => undefined);
    observer.observe({ type: "layout-shift", buffered: true });
    const entries = observer.takeRecords() as (PerformanceEntry & {
      value: number;
      hadRecentInput: boolean;
    })[];
    observer.disconnect();
    return entries
      .filter((e) => !e.hadRecentInput)
      .reduce((sum, e) => sum + e.value, 0);
  });
}

/**
 * A finger on (x, y) dragged sideways by `dx` CSS px (negative: leftward) in 10 moves a frame
 * apart, then held still 300 ms before it lifts, so the band scrolls by the drag and doesn't fling
 * on (model.ts touchDrag, turned sideways). Real input through the protocol, scripts on or off.
 */
export async function swipe(page: Page, x: number, y: number, dx: number) {
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", at: number) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x: at, y }],
    });
  await touch("touchStart", x);
  for (let i = 1; i <= 10; i++) {
    await touch("touchMove", x + (dx * i) / 10);
    await pause(16);
  }
  for (let i = 0; i < 6; i++) {
    await pause(50);
    await touch("touchMove", x + dx);
  }
  await touch("touchEnd", x + dx);
  await cdp.detach();
}

/**
 * The Tab walk from the document's start: each stop as `tag|href|name` with every run of digits
 * written N (so a merge's number moves nothing), marked IN-BAND when it lies in [data-plan] or
 * [data-model]; it stops where focus leaves the page or comes round again.
 */
export async function tabWalk(page: Page, limit = 120) {
  // From the document's start: the skip link focused, the first stop. A blur leaves Chromium's
  // starting point where focus was, and a fragment landing (/#N) puts it at the target, after the
  // bar, the notes and the band's scroller (fix round 4: the walk with a face open by its address
  // began at the face's own links and so never met the scroller before it).
  const started = await page.evaluate(() => {
    window.getSelection()?.removeAllRanges();
    const skip = document.querySelector<HTMLElement>('a[href="#main"]');
    skip?.focus();
    if (skip && document.activeElement === skip) return true;
    (document.activeElement as HTMLElement | null)?.blur?.();
    return false;
  });
  const stops: string[] = [];
  for (let i = 0; i < limit; i++) {
    if (i > 0 || !started) await page.keyboard.press("Tab");
    const stop = await page.evaluate(() => {
      const a = document.activeElement;
      if (!a || a === document.body) return null;
      const n = (s: string) => s.replace(/\d+/g, "N");
      const name = (a.getAttribute("aria-label") ?? a.textContent ?? "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 40);
      // The band's scroller itself (main > header [data-pan]) is marked: a scroller with nothing
      // focusable shown in it becomes a Tab stop of its own (Chrome's focusable scrollers).
      return `${a.tagName.toLowerCase()}|${n(a.getAttribute("href") ?? "")}|${n(name)}${a.closest("[data-plan], [data-model]") ? "|IN-BAND" : ""}${a.matches("main > header [data-pan]") ? "|PAN" : ""}`;
    });
    if (stop === null || stop === stops[0]) break;
    stops.push(stop);
  }
  return stops;
}

/** The shown door (`a.face-door` with a box), focused from script; its href, or null with none shown. */
export function focusDoor(page: Page) {
  return page.evaluate(() => {
    const door = [
      ...document.querySelectorAll<HTMLAnchorElement>("main a.face-door"),
    ].find((a) => a.getClientRects().length > 0);
    door?.focus();
    return door && document.activeElement === door
      ? (door.getAttribute("href") ?? "")
      : null;
  });
}

/** The band's visible box's centre, where a finger lands "on the drawing" (inside the door's box), in viewport px. */
export const onDrawing = (read: FrameRead) => ({
  x: (read.visible.left + read.visible.right) / 2,
  y: (read.visible.top + read.visible.bottom) / 2,
});

// --- E1's seat fixtures, as PF2 lays them --------------------------------------------------------

/**
 * Each of the 22 seats as the newest merged plank, as E1 draws them (phone-window.spec.ts, "the
 * phone's place"): the records that stood when that seat took the newest plank, drawn by the
 * sheet's own LinesPlan with their washes, replay, marks and face, and live with the next sprint in
 * pencil on the next seat. LinesPlan writes [data-plan]'s data-frame (Forge's hook), so each markup
 * carries the frame the server would write for it.
 */
export function seatDrawings() {
  const last = MERGED.length - 1;
  return Array.from({ length: ORDER.length }, (_, j) => {
    const i = last - ORDER.length + 1 + j;
    const records = MERGED.slice(0, i + 1);
    const seats = seatsOf(records);
    const newest = ORDER[i % ORDER.length] ?? "";
    const sprint = MERGED[i]?.sprint ?? Number.NaN;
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
    const asProp = (r: OracleReplay | null) =>
      r && {
        into: r.in,
        out: r.out.map((o) => (o === "original" ? null : o)),
      };
    const marks: ReadonlyMap<number, string> = new Map(
      records.flatMap((r) =>
        r.drawn.length > 0 ? [[r.sprint, r.drawn.join(", ")] as const] : [],
      ),
    );
    const props = {
      seats,
      newest,
      washes: washesOf(records),
      marks,
      replay: asProp(replayOf(records)),
    };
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
}

/**
 * Lays a drawing's markup in place of `/`'s main > [data-plan], the element itself (its data-frame
 * with it), and the band's scroller back to unscrolled, so the band frames it as a served page's
 * does. Returns whether the served band's markup and
 * frame were the drawing's (the guard: today's records draw what / serves).
 */
export function layBand(page: Page, html: string) {
  return page.evaluate((markup) => {
    const plan = document.querySelector("main > [data-plan]");
    const t = document.createElement("template");
    t.innerHTML = markup;
    const drawn = t.content.firstElementChild;
    if (!plan || !drawn) return false;
    const same =
      plan.innerHTML === drawn.innerHTML &&
      plan.getAttribute("data-frame") === drawn.getAttribute("data-frame");
    plan.replaceWith(drawn);
    // Unscrolled, as a served band is: scrollLeft 0 is the served end with either origin
    // (Forge's bow frame turns the scroller rtl from the hook, interface.md).
    const pan = document.querySelector("main > header [data-pan]");
    if (pan) pan.scrollLeft = 0;
    return same;
  }, html);
}
