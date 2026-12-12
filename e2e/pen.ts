import type { Page } from "@playwright/test";
import { layerFor } from "./live-layer";
import { decodePng } from "./pixels";
import { CREW_LINE_WORDS } from "./ship";

// Sprint 111, Ga: the pen's words (.crew/sprint/111/contract.md, "The rule", briefed word for word
// to Forge and Probe). The oracle states the rule in this suite's own lines from the feed's answer
// the fixture server sends (crew-feed.ts's `body`), and imports nothing from the page: the state
// from B4b's oracle (live-layer.ts's layerFor, which reads B4a's), the roles by B4a's rule (a
// roster key and a known state, the first entry per key, in the feed's order).

/** The crew's names by role (the contract's "Names"). */
export const NAMES: Readonly<Record<string, string>> = {
  lead: "Atlas",
  "product-owner": "Quill",
  engineer: "Forge",
  "creative-engineer": "Pixel",
  "code-reviewer": "Lens",
  "qa-engineer": "Probe",
  "design-director": "Iris",
};

const AGENT_STATES = ["working", "waiting", "done", "not-called"];

/**
 * The character cap on line 1 from 1024 (the contract's "The character cap"): the longest line 1
 * that holds one line at 1024 x 768 in the suite's headless shell at the label's measure, and no
 * more than 72. AWAITING forge/111: Forge measures it and writes it in
 * .crew/sprint/111/decisions.md, and this constant takes the same number; until then it is the
 * contract's ceiling.
 */
export const CAP = 72;

/** The crew line's cap below 1024: three five-letter names meet it exactly. */
export const CREW_CAP = 51;

/** The words the label is measured with at the cap: plain English, as a role's line reads. */
const CAP_WORDS =
  "Read the live layer and the feed exports, then measure the label at every seat and window";

/**
 * A role's line that makes line 1 exactly CAP characters for `name` ("Atlas: " and the rest), cut
 * from CAP_WORDS at a letter, so the fit checks read the longest line 1 the rule lets through.
 */
export function lineAtCap(name: string) {
  const room = CAP - `${name}: `.length;
  return CAP_WORDS.slice(0, room).replace(/ $/, "s");
}

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** The run's roles by B4a's rule, in the feed's order: a roster key and state, first per key. */
function rolesOf(run: Json) {
  const roles: { role: string; state: string; line: string | null }[] = [];
  for (const entry of Array.isArray(run.roles) ? run.roles : []) {
    if (!isObject(entry)) continue;
    const { role, state } = entry;
    if (typeof role !== "string" || typeof state !== "string") continue;
    if (!(role in NAMES) || !AGENT_STATES.includes(state)) continue;
    if (roles.some((r) => r.role === role)) continue;
    roles.push({
      role,
      state,
      line: typeof entry.line === "string" ? entry.line : null,
    });
  }
  return roles;
}

/** The names form: one, two, three, then the first and the count of the rest. */
export function namesForm(names: readonly string[]) {
  const [first = "", second = "", third = ""] = names;
  if (names.length === 1) return first;
  if (names.length === 2) return `${first} and ${second}`;
  if (names.length === 3) return `${first}, ${second} and ${third}`;
  return `${first} and ${names.length - 1} others`;
}

/** Line 2: the run's sprint and the answer's clock as HH:MM UTC. */
export const line2 = (sprint: number, asOf: string | number) =>
  `His AI crew, sprint ${sprint} · ${new Date(asOf).toISOString().slice(11, 16)} UTC`;

export type Pen = {
  /** The feed's state as `/` tells it (B4b's oracle). */
  home: "live" | "open" | "resting" | "down";
  /**
   * The label's two lines from 1024, or null where the rule keeps today's words (no label). Line 2
   * is given as its sprint: the clock is the answer's, read in a window by the check (`line2`).
   */
  label: {
    line1: string;
    /** The name and colon set at 600 in the role form, or null in the other forms. */
    name: string | null;
    sprint: number;
    /** The leader leads from the copper tip in live, from the pencil's number in open. */
    from: "tip" | "number";
  } | null;
  /** The crew line's words below 1024. */
  crew: string;
  /** Whether the crew line carries its copper dot (live words only). */
  dot: boolean;
};

/** What `/` must letter for the feed answer `feed` (null: no feed URL), served from `origin`. */
export function penFor(feed: unknown, origin: string | null): Pen {
  const layer = layerFor(feed, origin);
  const today: Pen = {
    home: layer.home,
    label: null,
    crew: CREW_LINE_WORDS,
    dot: false,
  };
  if ((layer.home !== "live" && layer.home !== "open") || layer.n === null)
    return today;
  const run = isObject(feed) && isObject(feed.current) ? feed.current : null;
  if (!run) return today;
  const roles = rolesOf(run);
  const atWork = roles.filter((r) => r.state === "working");
  const names = atWork.map((r) => NAMES[r.role] ?? "");
  if (layer.home === "open") {
    const health = isObject(run.health) ? run.health : {};
    const line = typeof health.line === "string" ? health.line : null;
    // "Today's words if it is null or past the cap": today there is no label.
    if (line === null || line.length > CAP) return today;
    return {
      ...today,
      label: { line1: line, name: null, sprint: layer.n, from: "number" },
    };
  }
  if (atWork.length === 0) return today;
  const now = typeof run.now === "string" ? run.now : "";
  const agent =
    atWork.find((r) => now.startsWith(`${NAMES[r.role]} `)) ?? atWork[0];
  const name = NAMES[agent?.role ?? ""] ?? "";
  const roleForm = agent?.line ? `${name}: ${agent.line}` : null;
  const fallback = `At work now: ${namesForm(names)}.`;
  const role = roleForm !== null && roleForm.length <= CAP;
  return {
    home: layer.home,
    label: {
      line1: role ? (roleForm ?? "") : fallback,
      name: role ? `${name}:` : null,
      sprint: layer.n,
      from: "tip",
    },
    crew: `His AI crew is at work now: ${namesForm(names)}.`,
    dot: true,
  };
}

// ---------------------------------------------------------------------------------------------
// What `/` shows. Hooks named in Ga's brief: the label is `[data-pen]`, one element; its leader is
// `[data-pen-leader]`, an svg in the page's layer. The label's lines are read as the browser lays
// them out (each character's box, grouped by line), never by its markup.

/** The label. */
export const PEN = "[data-pen]";
/** Its leader, an svg in the page's layer. */
export const LEADER = "[data-pen-leader]";

/** Characters on one laid-out line share a top within this, px. */
const SAME_LINE = 2;

/**
 * The label as laid out: its count and box, its visual lines' text (squashed), each character's
 * weight and colour by line, whether it is shown, and what in it takes focus or is a link.
 */
export function penRead(page: Page) {
  return page.evaluate(
    ({ pen, sameLine }) => {
      const all = [...document.querySelectorAll(pen)];
      const el = all[0];
      if (!el)
        return { count: 0, shown: false, box: null, lines: [], focusable: 0 };
      const r = el.getBoundingClientRect();
      const shown =
        el.getClientRects().length > 0 && r.width > 0 && r.height > 0;
      type Char = {
        ch: string;
        top: number;
        bottom: number;
        left: number;
        right: number;
        weight: number;
        color: string;
      };
      const chars: Char[] = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? "";
        const parent = node.parentElement;
        if (!parent || parent.closest("[aria-hidden='true']")) continue;
        const style = getComputedStyle(parent);
        for (let i = 0; i < text.length; i++) {
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const rect = [...range.getClientRects()].find(
            (b) => b.width > 0 || b.height > 0,
          );
          if (!rect) continue;
          chars.push({
            ch: text[i] ?? "",
            top: rect.top,
            bottom: rect.bottom,
            left: rect.left,
            right: rect.right,
            weight: Number(style.fontWeight),
            color: style.color,
          });
        }
      }
      const lines: {
        text: string;
        top: number;
        bottom: number;
        left: number;
        right: number;
        chars: Char[];
      }[] = [];
      for (const c of chars) {
        const line = lines.find((l) => Math.abs(l.top - c.top) <= sameLine);
        if (line) {
          line.chars.push(c);
          line.left = Math.min(line.left, c.left);
          line.right = Math.max(line.right, c.right);
          line.bottom = Math.max(line.bottom, c.bottom);
        } else
          lines.push({
            text: "",
            top: c.top,
            bottom: c.bottom,
            left: c.left,
            right: c.right,
            chars: [c],
          });
      }
      lines.sort((a, b) => a.top - b.top);
      for (const l of lines)
        l.text = l.chars
          .map((c) => c.ch)
          .join("")
          .replace(/\s+/g, " ")
          .trim();
      return {
        count: all.length,
        shown,
        box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
        lines,
        focusable:
          el.querySelectorAll("a, button, input, select, textarea, [tabindex]")
            .length + (el.matches("a, button, [tabindex]") ? 1 : 0),
      };
    },
    { pen: PEN, sameLine: SAME_LINE },
  );
}

export type PenRead = Awaited<ReturnType<typeof penRead>>;

// ---------------------------------------------------------------------------------------------
// The band's reads for the fit (L2): assertion-free, in the shown drawing (.plan-view with boxes).

type Box = { left: number; top: number; right: number; bottom: number };

/**
 * [data-plan]'s box and middle; the label's client rects; the ancestors that clip its text; the
 * shown plank numbers within `clear` px of its box; and the other band lettering its box meets.
 */
export function bandRead(page: Page, clear = 4) {
  return page.evaluate(
    ({ pen, clear }) => {
      const box = (el: Element): Box => {
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      };
      const shown = (el: Element) => el.getClientRects().length > 0;
      const gap = (a: Box, b: Box) =>
        Math.hypot(
          Math.max(0, a.left - b.right, b.left - a.right),
          Math.max(0, a.top - b.bottom, b.top - a.bottom),
        );
      const meets = (a: Box, b: Box) =>
        a.left < b.right &&
        a.right > b.left &&
        a.top < b.bottom &&
        a.bottom > b.top;
      const plan = document.querySelector("main > [data-plan]");
      const label = document.querySelector(pen);
      const view = [...(plan?.querySelectorAll(".plan-view") ?? [])].find(
        shown,
      );
      if (!plan || !label)
        return {
          plan: plan ? box(plan) : null,
          middle: null,
          labelRects: 0,
          clipped: [],
          numbersNear: [],
          letteringMet: [],
        };
      const l = box(label);
      const range = document.createRange();
      range.selectNodeContents(label);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0);
      const clipped: string[] = [];
      for (let a = label.parentElement; a; a = a.parentElement) {
        const s = getComputedStyle(a);
        if (
          s.overflowX === "visible" &&
          s.overflowY === "visible" &&
          s.clipPath === "none"
        )
          continue;
        const b = box(a);
        if (
          rects.some(
            (r) =>
              r.left < b.left - 0.5 ||
              r.right > b.right + 0.5 ||
              r.top < b.top - 0.5 ||
              r.bottom > b.bottom + 0.5,
          )
        )
          clipped.push(
            `<${a.tagName.toLowerCase()} class="${a.getAttribute("class") ?? ""}">`,
          );
      }
      const numbersNear = [
        ...(view?.querySelectorAll(":scope > span.plan-plank") ?? []),
      ]
        .filter(shown)
        .filter((n) => gap(l, box(n)) < clear)
        .map(
          (n) =>
            `${(n.textContent ?? "").trim()} ${JSON.stringify(box(n))}, ${gap(l, box(n)).toFixed(1)} px`,
        );
      const others = [
        ...(view?.querySelectorAll(":scope > span:not(.plan-plank)") ?? []),
        ...document.querySelectorAll(
          "[data-ship-key] .band-caption > *, [data-ship-key] [data-keel] span",
        ),
      ].filter(shown);
      const letteringMet = others
        .filter((o) => meets(l, box(o)))
        .map(
          (o) =>
            `"${(o.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 30)}" ${JSON.stringify(box(o))}`,
        );
      const p = box(plan);
      return {
        plan: p,
        middle: (p.left + p.right) / 2,
        labelRects: label.getClientRects().length,
        clipped,
        numbersNear,
        letteringMet,
      };
    },
    { pen: PEN, clear },
  );
}

/**
 * Pixels of the hull (every plank's paint and the outline) or of a number's leader within `clear`
 * px of the label's box: everything else on the page hidden, the label's box grown by `clear` shot
 * against the page's ground. Returns the count and the first, in page px.
 */
export async function hullInk(page: Page, clear = 4) {
  const area = await page.evaluate(
    ({ pen, clear }) => {
      const el = document.querySelector(pen);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const probe = document.createElement("div");
      probe.style.backgroundColor = "var(--background)";
      document.body.append(probe);
      const ground = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return {
        x: Math.max(0, Math.floor(r.left - clear)),
        y: Math.max(0, Math.floor(r.top - clear)),
        right: Math.min(innerWidth, Math.ceil(r.right + clear)),
        bottom: Math.min(innerHeight, Math.ceil(r.bottom + clear)),
        ground,
      };
    },
    { pen: PEN, clear },
  );
  if (!area || area.right <= area.x || area.bottom <= area.y)
    return { pixels: -1, first: null };
  const style = await page.addStyleTag({
    content: `body * { visibility: hidden !important; transition: none !important; }
      main > [data-plan] .plan-view path[data-plank],
      main > [data-plan] .plan-view .ln-outline,
      main > [data-plan] .plan-view .ln-leader { visibility: visible !important; }`,
  });
  const ground = (await page.evaluate((c) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext("2d");
    if (!ctx) return [0, 0, 0];
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }, area.ground)) as number[];
  const shot = decodePng(
    await page.screenshot({
      clip: {
        x: area.x,
        y: area.y,
        width: area.right - area.x,
        height: area.bottom - area.y,
      },
    }),
  );
  await style.evaluate((node) => (node as Element).remove());
  let pixels = 0;
  let first: [number, number] | null = null;
  for (let y = 0; y < shot.height; y++)
    for (let x = 0; x < shot.width; x++) {
      const i = (y * shot.width + x) * 4;
      const off = [0, 1, 2].some(
        (c) => Math.abs((shot.data[i + c] ?? 0) - (ground[c] ?? 0)) > 6,
      );
      if (off) {
        pixels++;
        first ??= [
          area.x + (x * (area.right - area.x)) / shot.width,
          area.y + (y * (area.bottom - area.y)) / shot.height,
        ];
      }
    }
  return { pixels, first };
}

/**
 * The copper dot of the shown drawing's tip (its widest-stroked path: centre and radius), and the
 * label's leader as drawn: sampled every half pixel along each shape in [data-pen-leader] in page
 * px, its start, elbow (the first point at its foot's height) and foot, its stroke's colours and
 * widths, the plank numbers within `clear` px of it, whether it or the label covers the dot, and
 * whether the leader one slide step less would already clear every number.
 */
export function placesRead(
  page: Page,
  { clear, step, foot }: { clear: number; step: number; foot: number },
) {
  return page.evaluate(
    ({ pen, leaderSel, clear, step, foot }) => {
      const shown = (el: Element) => el.getClientRects().length > 0;
      const apply = (m: DOMMatrix, x: number, y: number): [number, number] => [
        m.a * x + m.c * y + m.e,
        m.b * x + m.d * y + m.f,
      ];
      const tip = [
        ...document.querySelectorAll("main > [data-plan] [data-tip]"),
      ].find(shown);
      let dot: { cx: number; cy: number; r: number; top: number } | null = null;
      if (tip) {
        const paths = [...tip.querySelectorAll("path")] as SVGPathElement[];
        const widest = paths.sort(
          (a, b) =>
            Number.parseFloat(getComputedStyle(b).strokeWidth) -
            Number.parseFloat(getComputedStyle(a).strokeWidth),
        )[0];
        const m = widest?.getScreenCTM();
        if (widest && m) {
          const b = widest.getBBox();
          const [cx, cy] = apply(m, b.x + b.width / 2, b.y + b.height / 2);
          const scale = Math.hypot(m.a, m.b);
          const r =
            (Number.parseFloat(getComputedStyle(widest).strokeWidth) / 2) *
              scale +
            (Math.max(b.width, b.height) / 2) * scale;
          dot = { cx, cy, r, top: cy - r };
        }
      }
      const view = [
        ...document.querySelectorAll("main > [data-plan] .plan-view"),
      ].find(shown);
      const numbers = [
        ...(view?.querySelectorAll(":scope > span.plan-plank") ?? []),
      ]
        .filter(shown)
        .map((n) => {
          const r = n.getBoundingClientRect();
          return {
            text: (n.textContent ?? "").trim(),
            left: r.left,
            top: r.top,
            right: r.right,
            bottom: r.bottom,
          };
        });
      const near = (pts: [number, number][], slack: number) =>
        numbers
          .filter((n) =>
            pts.some(
              ([x, y]) =>
                Math.hypot(
                  Math.max(0, n.left - x, x - n.right),
                  Math.max(0, n.top - y, y - n.bottom),
                ) < slack,
            ),
          )
          .map((n) => n.text);
      const svg = document.querySelector(leaderSel);
      const shapes = svg
        ? (
            [
              ...svg.querySelectorAll("path, line, polyline, polygon"),
            ] as SVGGeometryElement[]
          ).filter(shown)
        : [];
      if (shapes.length === 0) return { dot, leader: null, lessClears: false };
      const points: [number, number][] = [];
      const strokes: string[] = [];
      const widths: number[] = [];
      for (const s of shapes) {
        const m = s.getScreenCTM();
        if (!m) continue;
        const length = s.getTotalLength();
        for (let d = 0; d <= length + 0.25; d += 0.5) {
          const p = s.getPointAtLength(Math.min(d, length));
          points.push(apply(m, p.x, p.y));
        }
        const cs = getComputedStyle(s);
        strokes.push(cs.stroke);
        widths.push(Number.parseFloat(cs.strokeWidth) * Math.hypot(m.a, m.b));
      }
      const start = points[0] ?? [0, 0];
      const end = points.at(-1) ?? [0, 0];
      const elbow = points.find(([, y]) => Math.abs(y - end[1]) <= 0.5) ?? end;
      const label = document.querySelector(pen)?.getBoundingClientRect();
      const onDot =
        dot !== null &&
        (points.some(
          ([x, y]) =>
            Math.hypot(x - (dot?.cx ?? 0), y - (dot?.cy ?? 0)) < (dot?.r ?? 0),
        ) ||
          (label !== undefined &&
            label.left < dot.cx + dot.r &&
            label.right > dot.cx - dot.r &&
            label.top < dot.cy + dot.r &&
            label.bottom > dot.cy - dot.r));
      // One step less slid, the same way, its foot the same way: would it clear every number?
      const slid = elbow[0] - start[0];
      const k = Math.round(Math.abs(slid) / step);
      let lessClears = false;
      if (k >= 1) {
        const ex = start[0] + Math.sign(slid) * (k - 1) * step;
        const fx = ex + Math.sign(end[0] - elbow[0]) * foot;
        const pts: [number, number][] = [];
        const legs: [[number, number], [number, number]][] = [
          [start, [ex, end[1]]],
          [
            [ex, end[1]],
            [fx, end[1]],
          ],
        ];
        for (const [[x0, y0], [x1, y1]] of legs) {
          const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
          for (let i = 0; i <= n; i++)
            pts.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]);
        }
        lessClears = near(pts, clear).length === 0;
      }
      return {
        dot,
        leader: {
          start,
          end,
          elbow,
          strokes: [...new Set(strokes)],
          widths: [...new Set(widths.map((w) => Math.round(w * 100) / 100))],
          numbersNear: near(points, clear - 0.5),
          onDot,
        },
        lessClears,
      };
    },
    { pen: PEN, leaderSel: LEADER, clear, step, foot },
  );
}

/**
 * Elements on / painting `accent` (B1.6's properties, pseudo-elements included) that are none of
 * B4.17's parts (the tip, "drawing now", the copper swatch, the key's pencil row) and not inside
 * the crew line: B4.17's rule read at a phone's width, where the crew line's dot is the one more.
 */
export function copperBeyond(page: Page, accent: number[], crewLine: string) {
  return page.evaluate(
    ({ target, crewLine }) => {
      const rgba = (
        window as Window & { __rgba?: (c: string) => number[] | null }
      ).__rgba;
      if (!rgba) return ["no __rgba"];
      const same = (value: string) => {
        const c = rgba(value);
        return Boolean(
          c?.every(
            (v, i) => Math.abs(v - (target[i] ?? -9)) <= (i < 3 ? 1 : 0.02),
          ),
        );
      };
      const ownText = (el: Element) =>
        [...el.childNodes].some(
          (n) =>
            n.nodeType === Node.TEXT_NODE &&
            (n.textContent ?? "").trim() !== "",
        );
      const allowed =
        '[data-tip], [data-drawing], li[data-key="copper"] .swatch-tip, [data-ship-key] [data-pencil]';
      const out: string[] = [];
      for (const el of document.body.querySelectorAll("*")) {
        if (el.getClientRects().length === 0) continue;
        if (el.closest(allowed) || el.closest(`main > header ${crewLine}`))
          continue;
        for (const pseudo of [null, "::before", "::after"] as const) {
          const s = getComputedStyle(el, pseudo);
          if (pseudo && ["none", "normal"].includes(s.content)) continue;
          const props: [string, string, boolean][] = [
            [
              "color",
              s.color,
              pseudo !== null || ownText(el) || el.tagName === "A",
            ],
            ["background-color", s.backgroundColor, true],
            [
              "border-top-color",
              s.borderTopColor,
              s.borderTopStyle !== "none" &&
                Number.parseFloat(s.borderTopWidth) > 0,
            ],
            [
              "border-bottom-color",
              s.borderBottomColor,
              s.borderBottomStyle !== "none" &&
                Number.parseFloat(s.borderBottomWidth) > 0,
            ],
            [
              "outline-color",
              s.outlineColor,
              s.outlineStyle !== "none" &&
                Number.parseFloat(s.outlineWidth) > 0,
            ],
            [
              "fill",
              s.fill,
              el instanceof SVGElement && !pseudo && s.fill !== "none",
            ],
            [
              "stroke",
              s.stroke,
              el instanceof SVGElement && !pseudo && s.stroke !== "none",
            ],
          ];
          for (const [property, value, painted] of props)
            if (painted && same(value))
              out.push(
                `<${el.tagName.toLowerCase()}>${pseudo ?? ""} "${(el.textContent ?? "").trim().slice(0, 24)}" ${property}`,
              );
        }
      }
      return out;
    },
    { target: accent, crewLine },
  );
}
