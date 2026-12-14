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
 * The character caps on line 1's role form (the contract's "The character cap", Atlas's amendment
 * on forge/111's measure): up to CAP_WIDE characters from WIDE_FROM px wide, up to CAP_NARROW from
 * 1024 to WIDE_FROM - 1. A role form between the two is in the server's HTML in both forms, the one
 * not used at the width display: none, so the oracle picks by width. Named constants: if Forge's
 * measure in .crew/sprint/111/decisions.md settles other numbers, these take them.
 */
export const CAP_WIDE = 72;
export const CAP_NARROW = 51;
export const WIDE_FROM = 1366;
/** The cap at a window `width` px wide. */
const capAt = (width: number) => (width >= WIDE_FROM ? CAP_WIDE : CAP_NARROW);

/** The crew line's cap below 1024: three five-letter names meet it exactly. */
export const CREW_CAP = 51;

/** The words the label is measured with at the cap: plain English, as a role's line reads. */
const CAP_WORDS =
  "Read the live layer and the feed exports, then measure the label at every seat and window";

/**
 * A role's line that makes line 1 exactly `cap` characters for `name` ("Atlas: " and the rest), cut
 * from CAP_WORDS at a letter, so the fit checks read the longest line 1 the rule lets through.
 */
export function lineAtCap(name: string, cap: number) {
  const room = cap - `${name}: `.length;
  return CAP_WORDS.slice(0, room).replace(/ $/, "s");
}

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** The run's roles by B4a's rule, in the feed's order: a roster key and state, first per key. */
export function rolesOf(run: Json) {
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

/**
 * What `/` must letter for the feed answer `feed` (null: no feed URL), served from `origin`, in a
 * window `width` px wide (the label's cap is the width's).
 */
export function penFor(
  feed: unknown,
  origin: string | null,
  width = 1440,
): Pen {
  const cap = capAt(width);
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
    if (line === null || line.length > cap) return today;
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
  const role = roleForm !== null && roleForm.length <= cap;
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
const LEADER = "[data-pen-leader]";

/** Characters on one laid-out line share a top within this, px. */
const SAME_LINE = 2;

/**
 * The label as laid out: its count and box, its visual lines' text (squashed), each character's
 * weight and colour by line, whether it is shown, and what in it takes focus or is a link.
 */
export function penRead(page: Page) {
  return linesRead(page, PEN);
}

/**
 * An element as laid out, as penRead reads the label: the first match of `selector`, its lines
 * from its text's characters (so an inline-block mark beside the words, such as the crew line's
 * dot, is no line of its own).
 */
export function linesRead(page: Page, selector: string) {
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
        // Text only a reader hears (a visually hidden ". " between the lines): clipped away or a
        // pixel's box, so no laid-out line holds it.
        let heard = Boolean(parent.closest(".sr-only"));
        for (
          let a: Element | null = parent;
          a && a !== el.parentElement;
          a = a.parentElement
        ) {
          const s = getComputedStyle(a);
          const b = a.getBoundingClientRect();
          if (
            (s.clip !== "auto" && s.clip !== "") ||
            (s.clipPath !== "none" && s.clipPath !== "") ||
            (s.overflow === "hidden" && b.width <= 1 && b.height <= 1)
          )
            heard = true;
        }
        if (heard) continue;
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
    { pen: selector, sameLine: SAME_LINE },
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
/** What the hull read shows: Off's 2D hull and the numbers' leaders, or Full's canvas. */
export const HULL_2D = `main > [data-plan] .plan-view path[data-plank],
      main > [data-plan] .plan-view .ln-outline,
      main > [data-plan] .plan-view .ln-leader`;
export const HULL_3D = "main > [data-model], main > [data-model] *";

export async function hullInk(page: Page, clear = 4, shows = HULL_2D) {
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
      ${shows} { visibility: visible !important; }`,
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

/** The shown drawing's copper dot (its tip's widest-stroked path): centre, radius and top, page px. */
export function dotRead(page: Page) {
  return page.evaluate(() => {
    const tip = [
      ...document.querySelectorAll("main > [data-plan] [data-tip]"),
    ].find((el) => el.getClientRects().length > 0);
    if (!tip) return null;
    const widest = ([...tip.querySelectorAll("path")] as SVGPathElement[]).sort(
      (a, b) =>
        Number.parseFloat(getComputedStyle(b).strokeWidth) -
        Number.parseFloat(getComputedStyle(a).strokeWidth),
    )[0];
    const m = widest?.getScreenCTM();
    if (!widest || !m) return null;
    const b = widest.getBBox();
    const x = b.x + b.width / 2;
    const y = b.y + b.height / 2;
    const cx = m.a * x + m.c * y + m.e;
    const cy = m.b * x + m.d * y + m.f;
    const scale = Math.hypot(m.a, m.b);
    const r =
      (Number.parseFloat(getComputedStyle(widest).strokeWidth) / 2 +
        Math.max(b.width, b.height) / 2) *
      scale;
    return { cx, cy, r, top: cy - r };
  });
}

/**
 * The label's leader as painted, whatever draws it (an svg, or a box's ::before or ::after): the
 * shown [data-pen-leader] shot alone in [data-plan]'s box, and when it draws with a pseudo-element,
 * shot again with that hidden, the leader being the pixels that differ. Returns each leader pixel
 * (its centre, page px, and its coverage against `ink` over the ground), and the colours it is
 * painted in (the pseudo-element's shown background and borders, or the svg's strokes).
 */
export async function leaderInk(page: Page, ink: number[]) {
  const found = await page.evaluate((selector) => {
    const el = [...document.querySelectorAll(selector)].find(
      (e) => e.getClientRects().length > 0,
    );
    const plan = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    if (!el || !plan) return null;
    const pseudo = (["::after", "::before"] as const).find(
      (p) => !["none", "normal"].includes(getComputedStyle(el, p).content),
    );
    const colours: string[] = [];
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
      for (const shape of el.querySelectorAll("path, line, polyline, polygon"))
        colours.push(getComputedStyle(shape).stroke);
    const probe = document.createElement("div");
    probe.style.backgroundColor = "var(--background)";
    document.body.append(probe);
    const ground = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return {
      pseudo: pseudo ?? null,
      colours: [...new Set(colours)],
      ground,
      x: Math.max(0, Math.floor(plan.left)),
      y: Math.max(0, Math.floor(plan.top)),
      right: Math.min(innerWidth, Math.ceil(plan.right)),
      bottom: Math.min(innerHeight, Math.ceil(plan.bottom)),
    };
  }, LEADER);
  if (!found || found.right <= found.x || found.bottom <= found.y) return null;
  const clip = {
    x: found.x,
    y: found.y,
    width: found.right - found.x,
    height: found.bottom - found.y,
  };
  const alone = `body * { visibility: hidden !important; transition: none !important; }
    ${LEADER} { visibility: visible !important; }
    ${LEADER} * { visibility: ${found.pseudo ? "hidden" : "visible"} !important; }`;
  const a = await page.addStyleTag({ content: alone });
  const shotA = decodePng(await page.screenshot({ clip }));
  let shotB: ReturnType<typeof decodePng> | null = null;
  if (found.pseudo) {
    const b = await page.addStyleTag({
      content: `${LEADER}${found.pseudo} { visibility: hidden !important; }`,
    });
    shotB = decodePng(await page.screenshot({ clip }));
    await b.evaluate((node) => (node as Element).remove());
  }
  await a.evaluate((node) => (node as Element).remove());
  const ground = (await page.evaluate((c) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return [0, 0, 0];
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }, found.ground)) as number[];
  const points: { x: number; y: number; cover: number }[] = [];
  const sx = clip.width / shotA.width;
  const sy = clip.height / shotA.height;
  for (let y = 0; y < shotA.height; y++)
    for (let x = 0; x < shotA.width; x++) {
      const i = (y * shotA.width + x) * 4;
      const px = [0, 1, 2].map((c) => shotA.data[i + c] ?? 0);
      const ref = shotB
        ? [0, 1, 2].map((c) => shotB?.data[i + c] ?? 0)
        : ground;
      if (!px.some((v, c) => Math.abs(v - (ref[c] ?? 0)) > 6)) continue;
      // Coverage: how far from the ground toward the ink, on the channel that moves most.
      const c = [0, 1, 2].reduce(
        (best, k) =>
          Math.abs((ink[k] ?? 0) - (ground[k] ?? 0)) >
          Math.abs((ink[best] ?? 0) - (ground[best] ?? 0))
            ? k
            : best,
        0,
      );
      const span = (ink[c] ?? 0) - (ground[c] ?? 0);
      const cover =
        span === 0
          ? 1
          : Math.min(1, Math.max(0, ((px[c] ?? 0) - (ground[c] ?? 0)) / span));
      points.push({
        x: clip.x + (x + 0.5) * sx,
        y: clip.y + (y + 0.5) * sy,
        cover,
      });
    }
  return { pseudo: found.pseudo, colours: found.colours, points };
}

export type LeaderInk = NonNullable<Awaited<ReturnType<typeof leaderInk>>>;

/**
 * Whether the pixel at `i` is a glyph's ink: the mean of its channels more than GLYPH_INK levels
 * off the ground's. Under CI's LCD text (rgba=rgb) any one channel past 24 grew every digit 1 px a
 * side (Forge's measure on e6501e4, decisions.md 17), and on its own the mean still read a fringe
 * column (109 at 4.2, 1024 in Full: (145, 207, 231) on (234, 241, 238), mean 43). So the shots that
 * read glyphs also set the text at opacity 0.99, which Chromium draws with grayscale smoothing in
 * either setting: 109's box read 768 to 790 in both, where LCD alone read 791. The mean is the
 * single channel's rule for that grayscale ink.
 */
const GLYPH_INK = 24;
function glyphInk(data: Uint8Array, i: number, ground: readonly number[]) {
  const mean =
    (Math.abs((data[i] ?? 0) - (ground[0] ?? 0)) +
      Math.abs((data[i + 1] ?? 0) - (ground[1] ?? 0)) +
      Math.abs((data[i + 2] ?? 0) - (ground[2] ?? 0))) /
    3;
  return mean > GLYPH_INK;
}

/**
 * The shown drawing's plank numbers: their words, their chip (the film around the digits, as
 * drawn) and their glyphs' box, page px. The glyphs are read as painted: the band shot with only
 * the numbers shown (their chips the ground's colour), each number's glyphs the box of the pixels
 * in its chip off the ground, since a text box's line height reaches past the digits' ink.
 */
export async function numbersRead(page: Page) {
  const found = await page.evaluate(() => {
    const view = [
      ...document.querySelectorAll("main > [data-plan] .plan-view"),
    ].find((v) => v.getClientRects().length > 0);
    const plan = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    const probe = document.createElement("div");
    probe.style.backgroundColor = "var(--background)";
    document.body.append(probe);
    const ground = getComputedStyle(probe).backgroundColor;
    probe.remove();
    const numbers = [
      ...(view?.querySelectorAll(":scope > span.plan-plank") ?? []),
    ]
      .filter(
        (n) =>
          n.getClientRects().length > 0 &&
          n.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          }),
      )
      .map((n) => {
        // The chip as drawn: the text's range rect grown 2 px on every side (Atlas's ruling on
        // Forge's drawing; Sofia Sans' range rect stands 2 px above and 1 px below the span's box).
        const range = document.createRange();
        range.selectNodeContents(n);
        const rects = [...range.getClientRects()].filter((r) => r.width > 0);
        const c = rects.length ? rects : [n.getBoundingClientRect()];
        return {
          text: (n.textContent ?? "").trim(),
          chip: {
            left: Math.min(...c.map((r) => r.left)) - 2,
            top: Math.min(...c.map((r) => r.top)) - 2,
            right: Math.max(...c.map((r) => r.right)) + 2,
            bottom: Math.max(...c.map((r) => r.bottom)) + 2,
          },
        };
      });
    return {
      numbers,
      ground,
      clip: plan
        ? {
            x: Math.max(0, Math.floor(plan.left)),
            y: Math.max(0, Math.floor(plan.top)),
            right: Math.min(innerWidth, Math.ceil(plan.right)),
            bottom: Math.min(innerHeight, Math.ceil(plan.bottom)),
          }
        : null,
    };
  });
  const { clip } = found;
  if (!clip || clip.right <= clip.x || clip.bottom <= clip.y) return [];
  const style = await page.addStyleTag({
    content: `body * { visibility: hidden !important; transition: none !important; }
      main > [data-plan] .plan-view > span.plan-plank,
      main > [data-plan] .plan-view > span.plan-plank * { visibility: visible !important; }
      main > [data-plan] .plan-view > span.plan-plank { opacity: 0.99 !important; }
      ${LEADER}::before, ${LEADER}::after { visibility: hidden !important; }`,
  });
  const area = {
    x: clip.x,
    y: clip.y,
    width: clip.right - clip.x,
    height: clip.bottom - clip.y,
  };
  const shot = decodePng(await page.screenshot({ clip: area }));
  await style.evaluate((node) => (node as Element).remove());
  const ground = (await page.evaluate((c) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return [0, 0, 0];
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }, found.ground)) as number[];
  const sx = shot.width / area.width;
  const sy = shot.height / area.height;
  return found.numbers.map((n) => {
    const { chip } = n;
    let left = Number.POSITIVE_INFINITY;
    let top = Number.POSITIVE_INFINITY;
    let right = Number.NEGATIVE_INFINITY;
    let bottom = Number.NEGATIVE_INFINITY;
    const x0 = Math.max(0, Math.floor((chip.left - area.x) * sx));
    const x1 = Math.min(shot.width, Math.ceil((chip.right - area.x) * sx));
    const y0 = Math.max(0, Math.floor((chip.top - area.y) * sy));
    const y1 = Math.min(shot.height, Math.ceil((chip.bottom - area.y) * sy));
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * shot.width + x) * 4;
        if (!glyphInk(shot.data, i, ground)) continue;
        left = Math.min(left, area.x + x / sx);
        right = Math.max(right, area.x + (x + 1) / sx);
        top = Math.min(top, area.y + y / sy);
        bottom = Math.max(bottom, area.y + (y + 1) / sy);
      }
    // No ink read (a number off the band's shot): its chip stands for its glyphs.
    return Number.isFinite(left)
      ? { ...n, left, top, right, bottom }
      : {
          ...n,
          left: chip.left,
          top: chip.top,
          right: chip.right,
          bottom: chip.bottom,
        };
  });
}

type NumberBox = Awaited<ReturnType<typeof numbersRead>>[number];

const toBox = (n: NumberBox, x: number, y: number) =>
  Math.hypot(
    Math.max(0, n.left - x, x - n.right),
    Math.max(0, n.top - y, y - n.bottom),
  );

/**
 * The leader's shape from its pixels (those covering a quarter or more): its start, the lowest
 * pixel; its foot, the run of pixels at line 1's middle (`mid`), its elbow the end the rest of the
 * leader meets and its end the other; its width, the coverage summed down the foot's middle
 * column; and each number's gap from the leader's ink to its glyphs.
 */
export function leaderShape(
  ink: LeaderInk,
  mid: number,
  numbers: readonly NumberBox[],
) {
  const pts = ink.points.filter((p) => p.cover >= 0.25);
  if (pts.length === 0) return null;
  // Rows of the rising part (under the foot), each row's ink centre weighted by coverage, so a
  // 1 px line on a half pixel (two columns at half cover) reads where it is drawn.
  const rows = new Map<number, { x: number; cover: number }>();
  for (const p of ink.points) {
    if (p.y - mid <= 1.5) continue;
    const row = rows.get(p.y) ?? { x: 0, cover: 0 };
    rows.set(p.y, { x: row.x + p.x * p.cover, cover: row.cover + p.cover });
  }
  const rising = [...rows]
    .filter(([, r]) => r.cover >= 0.25)
    .map(([y, r]) => ({ y, x: r.x / r.cover, cover: r.cover }))
    .sort((a, b) => a.y - b.y);
  const centre = (list: typeof rising) =>
    list.length ? list.reduce((s, r) => s + r.x, 0) / list.length : Number.NaN;
  const lowest = rising.at(-1);
  // The start: the lowest row's ink centre, its y the line's foot (half a pixel under the centre).
  const start = {
    x: centre(rising.slice(-2)),
    y: lowest ? lowest.y : Number.NaN,
  };
  // The elbow: the rising part's line (a least-squares fit of x on y over its rows) at line 1's
  // middle, so a slid, slanted leader's elbow is where its line meets the foot.
  const fit = (() => {
    const n = rising.length;
    if (n < 2) return null;
    const my = rising.reduce((s, r) => s + r.y, 0) / n;
    const mx = rising.reduce((s, r) => s + r.x, 0) / n;
    const syy = rising.reduce((s, r) => s + (r.y - my) ** 2, 0);
    const b =
      syy === 0
        ? 0
        : rising.reduce((s, r) => s + (r.y - my) * (r.x - mx), 0) / syy;
    return { at: (y: number) => mx + b * (y - my) };
  })();
  const elbow = fit ? fit.at(mid) : centre(rising.slice(0, 2));
  const top = rising[0];
  const bottom = rising.at(-1);
  const slope =
    top && bottom && bottom.y > top.y
      ? (bottom.y - top.y) /
        Math.hypot(bottom.y - top.y, centre(rising.slice(-2)) - elbow)
      : 1;
  // Its width: the coverage summed across a rising row, set square to the line (the median row).
  const sums = rising.map((r) => r.cover).sort((a, b) => a - b);
  const width = (sums[Math.floor(sums.length / 2)] ?? 0) * slope;
  // The foot: ink at line 1's middle away from the elbow, run from the elbow to its far edge.
  const foot = pts.filter(
    (p) => Math.abs(p.y - mid) <= 1.5 && Math.abs(p.x - elbow) > 1,
  );
  const far = foot.length
    ? foot.reduce((a, p) =>
        Math.abs(p.x - elbow) > Math.abs(a.x - elbow) ? p : a,
      )
    : null;
  const end = far ? far.x + Math.sign(far.x - elbow) * 0.5 : elbow;
  const run = Math.abs(end - elbow);
  // Each number's nearest leader ink: a pixel's centre less half a pixel, to the glyphs' box.
  const gaps = numbers.map((n) => ({
    text: n.text,
    gap: Math.min(...pts.map((p) => toBox(n, p.x, p.y) - 0.5)),
  }));
  // Where the leader passes a number's chip: its ink in the 4 rows over the chip's top and under
  // its bottom, within the chip's sides grown 3 px (a nick at a corner shows there too).
  const crossings = numbers.flatMap((n) => {
    const { chip } = n;
    const span = (p: { x: number }) =>
      p.x > chip.left - 3 && p.x < chip.right + 3;
    const within = (p: { x: number }) => p.x > chip.left && p.x < chip.right;
    const above = pts.filter(
      (p) => span(p) && p.y < chip.top && p.y >= chip.top - 4,
    );
    const below = pts.filter(
      (p) => span(p) && p.y > chip.bottom && p.y <= chip.bottom + 4,
    );
    const inside = pts.filter(
      (p) => within(p) && p.y >= chip.top && p.y <= chip.bottom,
    );
    // A crossing: ink within the chip's sides from 4 rows over it to 4 under. Ink only beside
    // the chip (outside its sides) passes it, and the glyph gap reads that.
    const meets = pts.some(
      (p) => within(p) && p.y >= chip.top - 4 && p.y <= chip.bottom + 4,
    );
    if (!meets) return [];
    const side = (list: { x: number }[]) =>
      list.length
        ? Math.min(
            ...list.map((p) => Math.min(p.x - chip.left, chip.right - p.x)),
          )
        : null;
    return [
      {
        text: n.text,
        above: side(above),
        below: side(below),
        inside: inside.length,
      },
    ];
  });
  return {
    rows: rising,
    crossings,
    start,
    elbow,
    end,
    run,
    width,
    gaps,
    points: pts,
  };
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

/**
 * The label's ink as painted: [data-pen] shot alone (its film fill the ground's colour, the leader's
 * pseudo-elements hidden), each pixel off the ground by more than 24 levels, page px (centres). A
 * clearance "from the label's glyphs" reads these, since a character's text box reaches past its
 * ink, as the numbers' do.
 */
export async function labelInk(page: Page) {
  const found = await page.evaluate((pen) => {
    const el = document.querySelector(pen);
    if (!el || el.getClientRects().length === 0) return null;
    const r = el.getBoundingClientRect();
    const probe = document.createElement("div");
    probe.style.backgroundColor = "var(--background)";
    document.body.append(probe);
    const ground = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return {
      ground,
      x: Math.max(0, Math.floor(r.left)),
      y: Math.max(0, Math.floor(r.top)),
      right: Math.min(innerWidth, Math.ceil(r.right)),
      bottom: Math.min(innerHeight, Math.ceil(r.bottom)),
    };
  }, PEN);
  if (!found || found.right <= found.x || found.bottom <= found.y) return [];
  const style = await page.addStyleTag({
    content: `body * { visibility: hidden !important; transition: none !important; }
      ${PEN}, ${PEN} * { visibility: visible !important; }
      ${PEN} { opacity: 0.99 !important; }
      ${LEADER}::before, ${LEADER}::after { visibility: hidden !important; }`,
  });
  const area = {
    x: found.x,
    y: found.y,
    width: found.right - found.x,
    height: found.bottom - found.y,
  };
  const shot = decodePng(await page.screenshot({ clip: area }));
  await style.evaluate((node) => (node as Element).remove());
  const ground = (await page.evaluate((c) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return [0, 0, 0];
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }, found.ground)) as number[];
  const sx = area.width / shot.width;
  const sy = area.height / shot.height;
  const points: { x: number; y: number }[] = [];
  for (let y = 0; y < shot.height; y++)
    for (let x = 0; x < shot.width; x++) {
      const i = (y * shot.width + x) * 4;
      if (glyphInk(shot.data, i, ground))
        points.push({ x: area.x + (x + 0.5) * sx, y: area.y + (y + 0.5) * sy });
    }
  return points;
}
