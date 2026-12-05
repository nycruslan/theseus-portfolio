import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { NARROW, WIDE } from "../lib/hull-layouts";
import { MERGED, type Retro } from "./retros";

// The oracle for Ub, the wake in plan on `/` (.crew/sprint/93/contract.md, U9 to U15; Iris's
// rulings, ruling-iris.md), in this suite's own lines, never the page's reader: the strokes from
// the merge records (retros.ts), filled from a feed's `last` by the contract's data rules, the
// weeks, the fold, each stroke's place and the dates by the readings Atlas accepted and briefed to
// Forge word for word (.crew/sprint/93/oracle.md). The page reads return what they find and assert
// nothing; the specs assert (U9 in W10, U10 and U11 in B3.16, U12 in B2.3, U13 in W9, U14 in W10,
// U15 in W11, so the suite holds its count, the contract's "Tests" budget).

export const WAKE = "[data-wake]";
/** The full version's floors, largest first (ruling-iris.md 3.6). */
const FLOORS = [520, 360, 200] as const;
/** The phone version's one floor. */
export const PHONE_FLOOR = 96;
/** The arm's angle from the centreline astern, 19°28′, in degrees. */
export const ARM = 19 + 28 / 60;
export const ARM_TOLERANCE = 0.25;
/** The pitch between strokes, and between crests, from 768 (ruling-iris.md 3.3). */
export const PITCH = { full: 3, phone: 2 } as const;
export const CREST_PITCH = { full: 24, phone: 16 } as const;
/** The dates' drop distances (U12), in the drawing's floor units. */
const DATE_GAP = 66;
const NO_MERGE_GAP = 70;
/** Amendment B: a Monday nearer the apex than this (floor units) has no date. */
const APEX_CLEAR = 24;
/** Amendment D: counts at least this far apart (floor units), newest first. */
const COUNT_GAP = 48;
/** The fold's run-on past the far crest, floor units (12 on the phone's floor, amendment E). */
export const RUN_ON = { full: 24, phone: 12 } as const;
/**
 * The weight budget, weighed as it's served since Jb (K6, .crew/sprint/97/contract.md, call 4):
 * [data-wake]'s outerHTML at most WAKE_GZIP bytes in gzip at Node's default level, with WAKE_BYTES
 * raw a backstop on the DOM. Raised from 32,768 raw, which the record passes about 29 Jan 2027;
 * the fold's own bound is about 44 KB raw (.crew/sprint/93/decisions.md, Fix round 2).
 */
export const WAKE_BYTES = 49_152;
export const WAKE_GZIP = 8_192;
/** The cap (U10): the stern stands at least this far right of the text edge from 1024. */
export const ROOM_CAP = 264;

const DAY = 86_400_000;
const WEEK = 7 * DAY;
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

/** The windows U9 to U12 read from 1024: every pinned window from 1024 (e2e/first-screen.ts). */
export const WIDE_WINDOWS = [
  [1920, 1080],
  [1920, 950],
  [1536, 715],
  [1512, 865],
  [1470, 840],
  [1440, 900],
  [1440, 790],
  [1440, 700],
  [1366, 625],
  [1366, 595],
  [1280, 800],
  [1280, 680],
  [1180, 740],
  [1024, 768],
  [1024, 640],
] as const;
/** U10's cap windows, where the room astern is under 264 px today. */
export const CAPPED = [
  [1100, 900],
  [1024, 1000],
] as const;

// ---------------------------------------------------------------------------------------------
// The data rules (contract, "The data rules")

/** A sprint on record as the wake draws it: its time in ms, or null when it is untimed. */
export type Stroke = { sprint: number; at: number | null };

/** The feed's `last`, as the site checks its number (sprintOf): the sprint it names and when. */
export type Last = { sprint: number; mergedAt: string } | null;

/**
 * Every sprint on record, oldest first: a record's mergedAt always wins; a sprint without one takes
 * `last.mergedAt` when `last` names it; otherwise it is untimed.
 */
export function strokesOf(
  retros: readonly Retro[] = MERGED,
  last: Last = null,
): Stroke[] {
  return retros.map(({ sprint, merge }) => ({
    sprint,
    at: merge
      ? Date.parse(merge.mergedAt)
      : last && last.sprint === sprint
        ? Date.parse(last.mergedAt)
        : null,
  }));
}

/** The newest time among the timed strokes. */
export const newestTime = (strokes: readonly Stroke[]) =>
  Math.max(...strokes.flatMap((s) => (s.at === null ? [] : [s.at])));

/** The first merge, `data-from`. */
export const firstTime = (strokes: readonly Stroke[]) =>
  Math.min(...strokes.flatMap((s) => (s.at === null ? [] : [s.at])));

/** The UTC Monday 00:00 on or before `t`. */
export function mondayOf(t: number) {
  const d = new Date(t);
  const midnight = Date.UTC(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate(),
  );
  return midnight - ((d.getUTCDay() + 6) % 7) * DAY;
}

/** Every Monday m with from < m <= to: where a crest may stand. */
export function mondaysIn(from: number, to: number) {
  const out: number[] = [];
  for (let m = mondayOf(from) + WEEK; m <= to; m += WEEK) out.push(m);
  return out;
}

/** "19 Oct", with the year when it isn't `year` (lib/log-dates.ts's dayWords, in these lines). */
export function dayWords(t: number, year: number) {
  const d = new Date(t);
  const words = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  return d.getUTCFullYear() === year ? words : `${words} ${d.getUTCFullYear()}`;
}

/** Each stroke's time for ordering and weeks: an untimed stroke stands at the stern. */
const timeOf = (s: Stroke, to: number) => s.at ?? to;

/** Strokes newest first: by time (the untimed at the stern), then by sprint number, higher newer (ruling A). */
function newestFirst(strokes: readonly Stroke[], to: number) {
  return [...strokes].sort((a, b) => {
    const [ta, tb] = [timeOf(a, to), timeOf(b, to)];
    if (ta !== tb) return tb - ta;
    return b.sprint - a.sprint;
  });
}

export type Crest = {
  monday: number;
  /** In floor units from the apex. */
  r: number;
  merged: number;
  /** The week ended before the stern with no merge: a dashed pencil arc lettered "none merged". */
  none: boolean;
  /** The week holding the stern: its count isn't lettered. */
  newest: boolean;
};

export type Placed = Stroke & {
  /** The time position, floor units. */
  p: number;
  /** The place after the least-squares move, floor units. */
  x: number;
  /** The Monday of its week, or null for the partial first week. */
  week: number | null;
};

export type WakePlan = {
  floor: number;
  pitch: number;
  /** The far end: the first merge when nothing folds, else the oldest drawn crest's Monday. */
  far: number;
  folded: boolean;
  earlier: number;
  crests: Crest[];
  strokes: Placed[];
  /** The Mondays whose dates are lettered, newest first. */
  dates: number[];
  /** The counts lettered, newest first: "22 merged" or "none merged", by their week's Monday. */
  counts: { monday: number; words: string }[];
  /** The weeks with merges whose count D's spacing drops. */
  dropped: Crest[];
  /** Why each earlier candidate failed, for messages. */
  tried: string[];
};

/**
 * Pool-adjacent violators: the nondecreasing sequence nearest `targets` in least squares, then
 * clamped to [lo, hi] (optimal for one box on every term).
 */
function isotonic(targets: number[], lo: number, hi: number) {
  const blocks: { sum: number; n: number }[] = [];
  for (const t of targets) {
    blocks.push({ sum: t, n: 1 });
    while (blocks.length > 1) {
      const b = blocks[blocks.length - 1];
      const a = blocks[blocks.length - 2];
      if (!a || !b || a.sum / a.n <= b.sum / b.n) break;
      blocks.splice(-2, 2, { sum: a.sum + b.sum, n: a.n + b.n });
    }
  }
  return blocks.flatMap(({ sum, n }) =>
    Array.from({ length: n }, () => Math.min(hi, Math.max(lo, sum / n))),
  );
}

/**
 * The drawing for `floor` (oracle.md, readings 1 to 5): the fold oldest first, the crests, each
 * stroke's time position and least-squares place, the lettered dates.
 */
export function wakePlan(
  strokes: readonly Stroke[],
  to: number,
  floor: number,
  phone = floor === PHONE_FLOOR,
): WakePlan {
  const d = phone ? PITCH.phone : PITCH.full;
  const c = phone ? CREST_PITCH.phone : CREST_PITCH.full;
  const from = firstTime(strokes);
  const mondays = mondaysIn(from, to);
  const candidates = [from, ...mondays];
  const tried: string[] = [];
  const sorted = newestFirst(strokes, to);
  for (const far of candidates) {
    const folded = far !== from;
    const b = floor / (to - far);
    const r = (t: number) => b * (to - t);
    const drawn = mondays.filter((m) => m >= far);
    const sternWeek = mondayOf(to);
    const mergedIn = (monday: number) =>
      strokes.filter((s) => {
        const t = timeOf(s, to);
        return t >= monday && t < monday + WEEK;
      }).length;
    // Ruling R1: the newest, partial week's crest stands at max(r(its Monday), n x d), so it always
    // holds its n strokes at pitch d; every other crest at its Monday's time position.
    const crestR = (monday: number) =>
      monday === sternWeek
        ? Math.max(r(monday), mergedIn(monday) * d)
        : r(monday);
    const crests: Crest[] = drawn.map((monday) => {
      const merged = mergedIn(monday);
      return {
        monday,
        r: crestR(monday),
        merged,
        none: merged === 0 && monday + WEEK <= to,
        newest: monday === sternWeek,
      };
    });
    let fits = true;
    const why: string[] = [];
    // Crest spacing c between every two neighbours, the newest crest where R1 sets it included.
    const radii = crests.map((k) => k.r).sort((x, y) => x - y);
    radii.forEach((k, i) => {
      const next = radii[i + 1];
      if (next !== undefined && next - k < c - 1e-9) {
        fits = false;
        why.push(
          `crests at ${k.toFixed(1)} and ${next.toFixed(1)}, under ${c} apart`,
        );
      }
    });
    const placed: Placed[] = [];
    // The weeks newest first: [near, far) bounds in floor units, each a crest or not.
    const weeks: {
      monday: number | null;
      near: number;
      nearCrest: boolean;
      farR: number;
      farCrest: boolean;
    }[] = [];
    const newestFirstCrests = [...drawn].reverse();
    let near = 0;
    let nearCrest = false;
    for (const monday of newestFirstCrests) {
      const at = crestR(monday);
      weeks.push({ monday, near, nearCrest, farR: at, farCrest: true });
      near = at;
      nearCrest = true;
    }
    if (!folded) {
      weeks.push({
        monday: null,
        near,
        nearCrest,
        farR: floor,
        farCrest: false,
      });
    }
    for (const week of weeks) {
      const inWeek = sorted.filter((s) => {
        const t = timeOf(s, to);
        return week.monday === null
          ? drawn.length === 0 || t < (drawn[0] ?? Number.POSITIVE_INFINITY)
          : t >= week.monday && t < week.monday + WEEK;
      });
      const n = inWeek.length;
      if (n === 0) continue;
      const lo = week.near + (week.nearCrest ? d : 0);
      const hi = week.farR - (week.farCrest ? d : 0);
      // R1: the newest week leaves the fold test; its crest is set to hold it.
      if ((n - 1) * d > hi - lo + 1e-9 && week.monday !== sternWeek) {
        fits = false;
        why.push(
          `week ${week.monday === null ? "first" : new Date(week.monday).toISOString().slice(0, 10)} holds ${n} in ${(week.farR - week.near).toFixed(1)}`,
        );
        continue;
      }
      const p = inWeek.map((s) => r(timeOf(s, to)));
      const y = isotonic(
        p.map((v, j) => v - j * d),
        lo,
        hi - (n - 1) * d,
      );
      inWeek.forEach((s, j) => {
        placed.push({
          ...s,
          p: p[j] ?? Number.NaN,
          x: (y[j] ?? Number.NaN) + j * d,
          week: week.monday,
        });
      });
    }
    if (!fits) {
      tried.push(
        `far ${new Date(far).toISOString().slice(0, 10)}: ${why.join("; ")}`,
      );
      continue;
    }
    // Dates (reading 5): every no-merge Monday, then newest to oldest by the drop rule.
    const none = crests.filter((k) => k.none);
    const dates: number[] = [];
    let last: number | null = null;
    for (const k of [...crests].reverse()) {
      // Amendment B: a Monday under APEX_CLEAR of the apex isn't lettered; a no-merge one never is.
      const keep =
        k.none ||
        (k.r >= APEX_CLEAR &&
          (last === null || Math.abs(k.r - last) >= DATE_GAP) &&
          none.every((z) => Math.abs(k.r - z.r) >= NO_MERGE_GAP));
      if (keep) {
        dates.push(k.monday);
        last = k.r;
      }
    }
    // Counts (reading 1, amendments C' and D): newest first, each drawn week with merges but the
    // newest, lettered only at COUNT_GAP or more from the last count lettered.
    const counts: { monday: number; words: string }[] = [];
    const dropped: Crest[] = [];
    let lastCount: number | null = null;
    for (const k of [...crests].reverse()) {
      if (k.newest) continue;
      if (k.merged === 0) {
        // "none merged" is a no-merge week's, always (reading 1).
        if (k.none) counts.push({ monday: k.monday, words: "none merged" });
        continue;
      }
      if (lastCount !== null && Math.abs(k.r - lastCount) < COUNT_GAP) {
        dropped.push(k);
        continue;
      }
      counts.push({ monday: k.monday, words: `${k.merged} merged` });
      lastCount = k.r;
    }
    // Ruling R2: the sum wins over D. A drawing whose counts D would drop doesn't fit; it folds on.
    // Only on the lettered floors: the phone's 96 letters no counts (Forge's reading, sprint 93).
    if (dropped.length > 0 && !phone) {
      tried.push(
        `far ${new Date(far).toISOString().slice(0, 10)}: D drops the counts of ${dropped.map((k) => new Date(k.monday).toISOString().slice(0, 10)).join(", ")}`,
      );
      continue;
    }
    return {
      floor,
      pitch: d,
      far,
      folded,
      earlier: strokes.filter((s) => timeOf(s, to) < far).length,
      crests,
      strokes: placed,
      dates,
      counts,
      dropped,
      tried,
    };
  }
  // Nothing fits: the newest Monday alone, reported as is.
  return {
    floor,
    pitch: d,
    far: to,
    folded: true,
    earlier: strokes.length,
    crests: [],
    strokes: [],
    dates: [],
    counts: [],
    dropped: [],
    tried,
  };
}

/**
 * The first stern, to the minute, at which `floor`'s drawing folds on these strokes (R4: Lens put
 * 520's at about 5 Dec 17:16 UTC on 4 Dec's records), searched from the newest record over 60 days.
 */
export function foldPoint(strokes: readonly Stroke[], floor: number) {
  const start = newestTime(strokes);
  const end = start + 60 * DAY;
  const folds = (to: number) => wakePlan(strokes, to, floor).folded;
  if (folds(start)) return start;
  let t = start;
  const hour = 3_600_000;
  while (t < end && !folds(t)) t += hour;
  let lo = t - hour;
  let hi = t;
  while (hi - lo > 60_000) {
    const mid = (lo + hi) / 2;
    if (folds(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}

/**
 * The far end's words (amendment C'): "N earlier, from 13 Oct" when weeks fold, else the oldest
 * week's count with the start date, "9 merged, from 13 Oct".
 */
export function farWords(plan: WakePlan, strokes: readonly Stroke[]) {
  const year = new Date(newestTime(strokes)).getUTCFullYear();
  const first = dayWords(firstTime(strokes), year);
  return plan.folded
    ? `${plan.earlier} earlier, from ${first}`
    : `${oldestWeek(plan)} merged, from ${first}`;
}

/** The strokes of the partial first week, the one with no crest of its own (nothing folds). */
const oldestWeek = (plan: WakePlan) =>
  plan.strokes.filter((s) => s.week === null).length;

/** The year the dates are written against: the newest record's. */
export const yearOf = (strokes: readonly Stroke[]) =>
  new Date(newestTime(strokes)).getUTCFullYear();

/** The largest floor at or under R, or null. */
export const floorFor = (R: number) =>
  FLOORS.find((floor) => floor <= R + 1e-9) ?? null;

// ---------------------------------------------------------------------------------------------
// The fill's records (U9): a scratch copy of the merge records with the newest two taken out

/**
 * A folder of the checkout's retros and merge records with `drop`'s merge.json left out, for a
 * site to read as its `.crew/sprint`, removed as the worker exits (a site may read it until then).
 */
export function recordsWithout(drop: readonly number[]) {
  const source = join(process.cwd(), ".crew", "sprint");
  const dir = mkdtempSync(join(tmpdir(), "wake-records-"));
  for (const folder of readdirSync(source)) {
    if (!/^\d+$/.test(folder)) continue;
    for (const file of ["retro.json", "merge.json"]) {
      if (file === "merge.json" && drop.includes(Number(folder))) continue;
      const from = join(source, folder, file);
      if (existsSync(from)) cpSync(from, join(dir, folder, file));
    }
  }
  process.once("exit", () => rmSync(dir, { recursive: true, force: true }));
  return { dir };
}

/** MERGED as a site reading `recordsWithout(drop)` reads it. */
export const retrosWithout = (drop: readonly number[]) =>
  MERGED.map((retro) =>
    drop.includes(retro.sprint) ? { ...retro, merge: undefined } : retro,
  );

// ---------------------------------------------------------------------------------------------
// The page's reads: what the wake's hooks say, and its geometry at the window

/** The wake's hooks in the DOM, every drawing, shown or not; nothing measured. */
export function wakeHooks(page: Page) {
  return page.evaluate((selector) => {
    const all = [...document.querySelectorAll(selector)];
    const wake = all[0];
    const main = document.querySelector("main");
    const follows = (a: Element | null | undefined, b: Element | null) =>
      Boolean(
        a &&
          b &&
          a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
    const plan = document.querySelector("main > [data-plan]");
    const revisions = document.querySelector(
      'section[aria-labelledby="revisions"]',
    );
    const foot = document.querySelector("main > .foot");
    const drawings = [...(wake?.querySelectorAll("[data-wake-r]") ?? [])].map(
      (el) => ({
        r: el.getAttribute("data-wake-r"),
        shown: el.getClientRects().length > 0,
        strokes: [...el.querySelectorAll("[data-sprint]")].map((s) => ({
          sprint: Number(s.getAttribute("data-sprint")),
          at: s.getAttribute("data-at"),
          untimed: s.hasAttribute("data-untimed"),
        })),
        crests: [...el.querySelectorAll("[data-week]")].map((k) => ({
          week: k.getAttribute("data-week"),
          merged: k.getAttribute("data-merged"),
        })),
        // On the drawing itself (data-earlier="0") when nothing folds, on its run-on when it does.
        earlier: [
          ...(el.hasAttribute("data-earlier") ? [el] : []),
          ...el.querySelectorAll("[data-earlier]"),
        ].map((e) => e.getAttribute("data-earlier")),
      }),
    );
    return {
      count: all.length,
      tag: wake?.tagName.toLowerCase() ?? null,
      ariaHidden: wake?.getAttribute("aria-hidden") ?? null,
      inPlan: Boolean(wake?.closest("[data-plan]")),
      inFigure: Boolean(wake?.closest("figure")),
      inMain: Boolean(wake && main?.contains(wake)),
      afterFoot: follows(foot, wake ?? null),
      beforeRevisions: follows(wake, revisions),
      // [data-plan], [data-model] and .foot keep their adjacency (mount.ts and the CSS key on it).
      modelAfterPlan:
        plan?.nextElementSibling?.hasAttribute("data-model") ?? false,
      from: wake?.getAttribute("data-from") ?? null,
      to: wake?.getAttribute("data-to") ?? null,
      bytes: wake ? new Blob([wake.outerHTML]).size : 0,
      drawings,
      shown: drawings.filter((dr) => dr.shown).map((dr) => dr.r),
    };
  }, WAKE);
}

export type Mark = {
  kind: "stroke" | "crest" | "earlier" | "other";
  /** data-sprint, data-week or data-earlier. */
  key: string | null;
  merged: number | null;
  /** Sampled points, screen px. */
  points: [number, number][];
  stroke: string;
  dash: number[];
  box: { left: number; top: number; right: number; bottom: number };
};

export type WakeGeometry = Awaited<ReturnType<typeof wakeGeometry>>;

/**
 * The shown wake at the window, in screen px: the strip's apex (station 0's foot on the
 * half-breadth centreline, the shown strip's (ox, hbY) through its svg's CTM), the text edge, the
 * band, every mark's sampled geometry with its stroke and dashes, and every letter. Null parts
 * where the page has none.
 */
export function wakeGeometry(page: Page) {
  return page.evaluate(
    ({ selector, wide, narrow }) => {
      const shown = (el: Element) => el.getClientRects().length > 0;
      const plan = document.querySelector("main > [data-plan]");
      const view = [...(plan?.querySelectorAll(".plan-view") ?? [])].find(
        shown,
      );
      const svg = view?.querySelector("svg:not(.plan-pen)") as
        | SVGSVGElement
        | null
        | undefined;
      const isWide = view?.classList.contains("plan-wide") ?? false;
      const [ox, hbY] = isWide ? wide : narrow;
      const ctm = svg?.getScreenCTM();
      const apex = ctm ? new DOMPoint(ox, hbY).matrixTransform(ctm) : null;
      const header = document.querySelector("main > header");
      const band = plan?.getBoundingClientRect();
      const rect = (r: DOMRect) => ({
        left: r.left,
        top: r.top,
        right: r.right,
        bottom: r.bottom,
      });
      const wake = document.querySelector(selector);
      const drawing = [...(wake?.querySelectorAll("[data-wake-r]") ?? [])].find(
        shown,
      );
      const geometryOf = (el: Element): SVGGeometryElement[] =>
        el instanceof SVGGeometryElement
          ? [el]
          : [
              ...el.querySelectorAll(
                "path, line, polyline, polygon, circle, ellipse, rect",
              ),
            ].filter(
              (g): g is SVGGeometryElement => g instanceof SVGGeometryElement,
            );
      const sample = (g: SVGGeometryElement) => {
        const m = g.getScreenCTM();
        if (!m) return [] as [number, number][];
        let length = 0;
        try {
          length = g.getTotalLength();
        } catch {
          return [];
        }
        // An even count, so a stroke's middle sample is its midpoint (Forge's finding, sprint 93).
        const n = Math.min(800, 2 * Math.max(1, Math.ceil(length)));
        const out: [number, number][] = [];
        for (let i = 0; i <= n; i++) {
          const p = g.getPointAtLength((length * i) / n).matrixTransform(m);
          out.push([p.x, p.y]);
        }
        return out;
      };
      const dashOf = (g: Element) =>
        (getComputedStyle(g).strokeDasharray || "none")
          .split(/[\s,]+/)
          .map((v) => Number.parseFloat(v))
          .filter((v) => Number.isFinite(v));
      const marks: {
        kind: "stroke" | "crest" | "earlier" | "other";
        key: string | null;
        merged: number | null;
        points: [number, number][];
        stroke: string;
        dash: number[];
        box: { left: number; top: number; right: number; bottom: number };
      }[] = [];
      if (drawing) {
        const owned = new Set<Element>();
        const add = (
          el: Element,
          kind: "stroke" | "crest" | "earlier",
          key: string | null,
        ) => {
          const geoms = geometryOf(el);
          for (const g of geoms) owned.add(g);
          const first = geoms[0];
          marks.push({
            kind,
            key,
            merged:
              kind === "crest" ? Number(el.getAttribute("data-merged")) : null,
            points: geoms.flatMap(sample),
            stroke: first ? getComputedStyle(first).stroke : "",
            dash: first ? dashOf(first) : [],
            box: rect(el.getBoundingClientRect()),
          });
        };
        for (const el of drawing.querySelectorAll("[data-sprint]"))
          add(el, "stroke", el.getAttribute("data-sprint"));
        for (const el of drawing.querySelectorAll("[data-week]"))
          add(el, "crest", el.getAttribute("data-week"));
        for (const el of drawing.querySelectorAll("[data-earlier]"))
          add(el, "earlier", el.getAttribute("data-earlier"));
        for (const g of geometryOf(drawing)) {
          if (owned.has(g) || g.closest("defs, clipPath, mask, pattern"))
            continue;
          marks.push({
            kind: "other",
            key: null,
            merged: null,
            points: sample(g),
            stroke: getComputedStyle(g).stroke,
            dash: dashOf(g),
            box: rect(g.getBoundingClientRect()),
          });
        }
      }
      // Every shown letter in the wake: the innermost elements holding text, by their text's boxes.
      const letters: {
        text: string;
        box: { left: number; top: number; right: number; bottom: number };
        lines: string[];
        fontSize: number;
        fontWeight: string;
        color: string;
      }[] = [];
      for (const el of wake?.querySelectorAll("*") ?? []) {
        const own = [...el.childNodes].filter(
          (n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim(),
        );
        if (own.length === 0 || !shown(el)) continue;
        if (
          !el.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          })
        )
          continue;
        // Its own text nodes' boxes, so a heading inside a caption is boxed apart from it.
        const rects = own
          .flatMap((node) => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return [...range.getClientRects()];
          })
          .filter((r) => r.width > 0 && r.height > 0);
        if (rects.length === 0) continue;
        const tops = new Map<number, string[]>();
        // Lines: the text's rects grouped by their top, each line's words in order.
        for (const node of own) {
          const text = node.textContent ?? "";
          const words = [...text.matchAll(/\S+/g)];
          for (const w of words) {
            const r = document.createRange();
            r.setStart(node, w.index ?? 0);
            r.setEnd(node, (w.index ?? 0) + w[0].length);
            const b = r.getBoundingClientRect();
            const key = Math.round(b.top);
            const found = [...tops.keys()].find((t) => Math.abs(t - key) <= 2);
            const line = tops.get(found ?? key) ?? [];
            line.push(w[0]);
            tops.set(found ?? key, line);
          }
        }
        const s = getComputedStyle(el);
        letters.push({
          // Its own text only: a caption whose heading is a child keeps the two apart.
          text: own
            .map((n) => n.textContent ?? "")
            .join(" ")
            .replace(/\s+/g, " ")
            .trim(),
          box: {
            left: Math.min(...rects.map((r) => r.left)),
            top: Math.min(...rects.map((r) => r.top)),
            right: Math.max(...rects.map((r) => r.right)),
            bottom: Math.max(...rects.map((r) => r.bottom)),
          },
          lines: [...tops.entries()]
            .sort(([a], [b]) => a - b)
            .map(([, words]) => words.join(" ")),
          fontSize: Number.parseFloat(s.fontSize),
          fontWeight: s.fontWeight,
          color: s.color,
        });
      }
      const probe = document.createElement("span");
      probe.style.fontSize = "var(--step-sm)";
      document.body.append(probe);
      const stepSm = Number.parseFloat(getComputedStyle(probe).fontSize);
      probe.remove();
      return {
        apex: apex ? { x: apex.x, y: apex.y } : null,
        textEdge: header ? header.getBoundingClientRect().left : null,
        band: band ? rect(band) : null,
        stripWide: isWide,
        drawing: drawing
          ? {
              r: drawing.getAttribute("data-wake-r"),
              box: rect(drawing.getBoundingClientRect()),
            }
          : null,
        marks,
        letters,
        stepSm,
        cw: document.documentElement.clientWidth,
      };
    },
    {
      selector: WAKE,
      wide: [WIDE.ox, WIDE.hbY] as [number, number],
      narrow: [NARROW.ox, NARROW.hbY] as [number, number],
    },
  );
}

/**
 * U12's neighbours: the shown strip's lettering and plank boxes, the shown corner block's box (the
 * key plan, or the particulars where they stand), and the tokens the wake may paint, resolved.
 */
export function neighbours(page: Page) {
  return page.evaluate(() => {
    const shown = (el: Element) => el.getClientRects().length > 0;
    const rect = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    };
    const probe = document.createElement("span");
    document.body.append(probe);
    const color = (value: string) => {
      probe.style.color = value;
      return getComputedStyle(probe).color;
    };
    const tokens = {
      ink: color("var(--foreground)"),
      muted: color("var(--muted)"),
      pencil: color("var(--pencil)"),
      background: color("var(--background)"),
    };
    probe.remove();
    return {
      lettering: [
        ...document.querySelectorAll("main > [data-plan] .plan-view > span"),
      ]
        .filter(shown)
        .map((el) => ({ what: (el.textContent ?? "").trim(), box: rect(el) })),
      planks: [...document.querySelectorAll("main > [data-plan] [data-plank]")]
        .filter(shown)
        .map((el) => ({
          what: `plank ${el.getAttribute("data-plank")}`,
          box: rect(el),
        })),
      corner: [
        ...document.querySelectorAll(
          "main > [data-key-plan], main > dl[data-particulars]",
        ),
      ]
        .filter(shown)
        .map((el) => ({ what: el.tagName.toLowerCase(), box: rect(el) })),
      tokens,
    };
  });
}

/** Two boxes overlap by some area. */
export const overlaps = (
  a: { left: number; top: number; right: number; bottom: number },
  b: { left: number; top: number; right: number; bottom: number },
) =>
  a.left < b.right - 0.01 &&
  b.left < a.right - 0.01 &&
  a.top < b.bottom - 0.01 &&
  b.top < a.bottom - 0.01;

// ---------------------------------------------------------------------------------------------
// Geometry from the reads, in screen px

/** A point's radius from the apex and its angle above the centreline astern, in degrees. */
export function polar(
  apex: { x: number; y: number },
  [x, y]: [number, number],
) {
  const dx = apex.x - x;
  const dy = apex.y - y;
  return { r: Math.hypot(dx, dy), deg: (Math.atan2(dy, dx) * 180) / Math.PI };
}

/** A crest's read: its radius spread round the apex, its foot and its arm end. */
export function crestRead(apex: { x: number; y: number }, mark: Mark) {
  const polars = mark.points.map((p) => polar(apex, p));
  const radii = polars.map((p) => p.r);
  const ends = [mark.points[0], mark.points.at(-1)].filter(
    (p): p is [number, number] => p !== undefined,
  );
  const endPolars = ends.map((p) => polar(apex, p));
  const arm = endPolars.reduce(
    (a, b) => (b.deg > a.deg ? b : a),
    endPolars[0] ?? { r: Number.NaN, deg: Number.NaN },
  );
  const foot = endPolars.reduce(
    (a, b) => (b.deg < a.deg ? b : a),
    endPolars[0] ?? { r: Number.NaN, deg: Number.NaN },
  );
  const footPoint = ends[endPolars.indexOf(foot)] ?? [Number.NaN, Number.NaN];
  const armPoint = ends[endPolars.indexOf(arm)] ?? [Number.NaN, Number.NaN];
  return {
    r: radii.length
      ? radii.reduce((a, b) => a + b, 0) / radii.length
      : Number.NaN,
    spread: radii.length ? Math.max(...radii) - Math.min(...radii) : Number.NaN,
    armDeg: arm.deg,
    footDeg: foot.deg,
    foot: footPoint,
    armEnd: armPoint,
  };
}

/** A stroke's centre: its sampled geometry's midpoint, by polar position. */
export function strokeCentre(apex: { x: number; y: number }, mark: Mark) {
  const mid = mark.points[Math.floor(mark.points.length / 2)];
  return mid ? polar(apex, mid) : { r: Number.NaN, deg: Number.NaN };
}

/**
 * Iris's floor (U11, U13) on radii along the arm, screen px, each list ascending: strokes at least
 * `d` apart and from each crest, crests at least `c` apart (0.05 px for rounding). The breaks.
 */
export function pitchBreaks(
  strokes: readonly number[],
  crests: readonly number[],
  d: number,
  c: number,
) {
  const out: string[] = [];
  const near = (a: number, b: number, min: number) => b - a < min - 0.05;
  strokes.forEach((r, i) => {
    const next = strokes[i + 1];
    if (next !== undefined && near(r, next, d))
      out.push(`strokes at ${r.toFixed(2)} and ${next.toFixed(2)}`);
    for (const k of crests)
      if (Math.abs(k - r) < d - 0.05)
        out.push(`a stroke at ${r.toFixed(2)} by the crest at ${k.toFixed(2)}`);
  });
  crests.forEach((k, i) => {
    const next = crests[i + 1];
    if (next !== undefined && near(k, next, c))
      out.push(`crests at ${k.toFixed(2)} and ${next.toFixed(2)}`);
  });
  return out;
}

/** Distance between two boxes (0 where they meet). */
export function boxGap(
  a: { left: number; top: number; right: number; bottom: number },
  b: { left: number; top: number; right: number; bottom: number },
) {
  const dx = Math.max(0, a.left - b.right, b.left - a.right);
  const dy = Math.max(0, a.top - b.bottom, b.top - a.bottom);
  return Math.hypot(dx, dy);
}

/** Distance from a point to a box (0 inside). */
export function pointGap(
  [x, y]: [number, number],
  b: { left: number; top: number; right: number; bottom: number },
) {
  const dx = Math.max(0, b.left - x, x - b.right);
  const dy = Math.max(0, b.top - y, y - b.bottom);
  return Math.hypot(dx, dy);
}

/** The contract's R from the window's reads: min(room − 24, 3 × (apex y − band top − 74)). */
export function rOf(g: Pick<WakeGeometry, "apex" | "textEdge" | "band">) {
  if (!g.apex || g.textEdge === null || !g.band) return Number.NaN;
  return Math.min(g.apex.x - g.textEdge - 24, 3 * (g.apex.y - g.band.top - 74));
}

/** The stern instant as the page says it, `data-to`, in ms. */
export const parseTime = (value: string | null) =>
  value === null ? Number.NaN : Date.parse(value);
