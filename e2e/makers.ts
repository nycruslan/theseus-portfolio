import type { Browser, Page } from "@playwright/test";
import { DESK_WINDOWS } from "./face";
import { HEIGHTS } from "./first-screen";
import { REST, restPlayed } from "./model";
import { playedThisVisit } from "./moment";
import { decodePng } from "./pixels";
import { beatsDone } from "./plan";
import { MERGED, ORDER } from "./retros";
import { letteringBreaks, letteringRead } from "./ship";
import { type ModelOptions, type ModelRun, openModel } from "./webgl";
import { at } from "./window";

// Sprint 125, Lb's first half ("Makers", .crew/sprint/125/contract.md, checks 1 to 7; MK1 to MK7 in
// e2e/makers.spec.ts): from 768 px the planks carry their number at 16 px and, beside it in the
// number's ink, the agent who drew it ("117 Forge"). The oracle is the record's, never the page's:
// the makers' rule (La's settlement 5, .crew/sprint/124/contract.md) over e2e/retros.ts's Drawn,
// which reads each retro's roles by the contract's own rule (Forge, Pixel; else Iris, Quill), and
// the pencil's names from the feed as e2e/live-layer.ts's layerFor gives the pencil row. The reads
// here return what they find and assert nothing: the spec asserts.
//
// The reads find the lettering by what it paints, not by its markup, so the mark may be a text in
// the number's span, a span of its own or a child of it: every character painted in the shown
// drawing outside the closed face, laid in lines by its range rect, and each number's run the
// characters on its line that touch it, with a space wherever the text has one or two elements meet
// across a gap.

/** Marks show from this width; below it the phone's lettering is unchanged (contract, the rule). */
export const MARKS_FROM = 768;
/** The numbers' size from MARKS_FROM, and below it (check 1). */
export const NUMBER_PX = 16;
export const PHONE_NUMBER_PX = 13;
/** The crew's names a Drawn list can hold (e2e/retros.ts drawnBy): anything else is a word added. */
const MAKER_NAMES = ["Forge", "Pixel", "Iris", "Quill"] as const;

/** The mark the rule gives sprint `n`'s plank: its Drawn list joined by ", ", or none. */
function markOf(n: number): string | null {
  const retro = MERGED.find((r) => r.sprint === n);
  return retro && retro.drawn.length > 0 ? retro.drawn.join(", ") : null;
}

/** The pencil's mark from its row's Drawn cell (layerFor's pencilRow.drawn): the names, or none. */
export const pencilMark = (drawn: string | null | undefined) =>
  drawn && drawn !== "—" ? drawn : null;

/** The 22 seats as the record seats them: seat to sprint, the merged planks only. */
export function seatedNow(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [i, retro] of MERGED.entries()) {
    const seat = ORDER[i % ORDER.length];
    if (seat) out[seat] = retro.sprint;
  }
  return out;
}

/** A box in viewport px. */
export type Rect = { left: number; top: number; right: number; bottom: number };

/** One plank number's run as painted: its digits, what stands on its line touching it, and their styles. */
export type Run = {
  /** The digits, as lettered. */
  n: string;
  /** Its seat by the oracle (`seats`), or null for digits no seat holds. */
  seat: string | null;
  /** The run as read: the number and anything on its line touching it, spaces where the text has them. */
  text: string;
  /** The words after the number's digits in the run (the mark as shown), or "" with none. */
  after: string;
  /** The words before them, which the rule never puts there. */
  before: string;
  digits: Rect;
  /** The union of the mark's characters' boxes, or null. */
  mark: Rect | null;
  /** Each mark character's box. */
  markRects: Rect[];
  numberPx: number;
  markPx: number[];
  /** The colours the digits and the mark paint (their -webkit-text-fill-color, else color), and their opacity up to main. */
  numberInk: string;
  markInk: string[];
  numberOpacity: number;
  markOpacity: number[];
  /** The digits' centre lies inside the 2D hull's outline (in its plank, not led out); null without a shown svg. */
  onHull: boolean | null;
  /** The digits' and the mark's elements: none focusable, every one inside an aria-hidden subtree. */
  focusable: boolean;
  hidden: boolean;
  /** The marks' font weights. */
  markWeight: string[];
  /** The number is the boxed one (the face's own plank: the newest at rest, the pencil live). */
  boxed: boolean;
  /** The number's baseline, viewport px: a zero-size inline-block's top in its span (E1's probe). */
  baseline: number;
};

/**
 * The shown drawing's lettering in `main > [data-plan]`, outside the closed face: each plank number
 * (a whole run of digits in a text node naming a sprint `seats` holds) with its run, and every other
 * painted character that belongs to no number's run (`strays`), as words. `seats` is seat to sprint.
 */
export function runsRead(page: Page, seats: Record<string, number>) {
  return page.evaluate((seats) => {
    type R = { left: number; top: number; right: number; bottom: number };
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const plan = document.querySelector("main > [data-plan]");
    if (!plan) return null;
    const views = [...plan.querySelectorAll(".plan-view")].filter(shown);
    const view = views[0] ?? null;
    const svg = view?.querySelector("svg") ?? null;
    const ctm = svg?.getScreenCTM() ?? null;
    const clipId = svg
      ?.querySelector("g[clip-path]")
      ?.getAttribute("clip-path")
      ?.match(/#([^)"']+)/)?.[1];
    const hull =
      svg && clipId
        ? (svg.querySelector(
            `[id="${clipId}"] path`,
          ) as SVGGeometryElement | null)
        : null;
    const inHull = (x: number, y: number) => {
      if (!hull || !ctm) return null;
      return hull.isPointInFill(
        new DOMPoint(x, y).matrixTransform(ctm.inverse()),
      );
    };
    const opacityOf = (el: Element) => {
      let o = 1;
      for (let a: Element | null = el; a; a = a.parentElement) {
        o *= Number(getComputedStyle(a).opacity);
        if (a.matches("main")) break;
      }
      return o;
    };
    const inkOf = (el: Element, pseudo = false) => {
      const cs = getComputedStyle(el, pseudo ? "::after" : null);
      const fill = cs.getPropertyValue("-webkit-text-fill-color");
      return fill && fill !== cs.color && fill !== "currentcolor"
        ? fill
        : cs.color;
    };
    type C = {
      ch: string;
      node: number;
      at: number;
      el: Element;
      r: R;
      px: number;
      /** The number's ::after: a mark painted as generated text (Iris's recommended structure). */
      pseudo?: boolean;
    };
    const chars: C[] = [];
    const walker = document.createTreeWalker(plan, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let nodeIndex = 0;
    for (let t = walker.nextNode(); t; t = walker.nextNode(), nodeIndex++) {
      const el = t.parentElement;
      if (
        !el ||
        el.closest("[data-plank-face], [data-plank-strip], style, script") ||
        !shown(el)
      )
        continue;
      const text = t.textContent ?? "";
      const px = Number.parseFloat(getComputedStyle(el).fontSize);
      for (let i = 0; i < text.length; i++) {
        range.setStart(t, i);
        range.setEnd(t, i + 1);
        const r = [...range.getClientRects()].find(
          (q) => q.width > 0 && q.height > 0,
        );
        if (!r) continue;
        chars.push({
          ch: text[i] ?? "",
          node: nodeIndex,
          at: i,
          el,
          r: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
          px,
        });
      }
    }
    const isDigit = (c: C | undefined) => Boolean(c && /\d/.test(c.ch));
    const bySprint = new Map(
      Object.entries(seats).map(([seat, n]) => [String(n), seat]),
    );
    // The numbers: whole runs of digits within one text node.
    const tokens: C[][] = [];
    for (let i = 0; i < chars.length; i++) {
      const c = chars[i];
      if (!c || !isDigit(c)) continue;
      const prev = chars[i - 1];
      if (prev && isDigit(prev) && prev.node === c.node && prev.at === c.at - 1)
        continue;
      const token = [c];
      for (let j = i + 1; j < chars.length; j++) {
        const d = chars[j];
        const last = token.at(-1);
        if (!d || !last || !isDigit(d) || d.node !== c.node) break;
        if (d.at !== last.at + 1) break;
        token.push(d);
      }
      tokens.push(token);
    }
    // A mark painted as the number's ::after (`content: attr(data-drawn)`, direction.md 3) has no
    // text node: it is read as one character holding its whole text, its box the span's part after
    // the digits, from its own left margin to the span's content edge.
    for (const token of tokens) {
      const first = token[0];
      if (!first) continue;
      const el = first.el;
      const cs = getComputedStyle(el, "::after");
      if (
        !cs.content ||
        cs.content === "none" ||
        cs.content === "normal" ||
        cs.display === "none" ||
        cs.visibility !== "visible"
      )
        continue;
      const shownPart = cs.content.split(/\s\/\s/)[0] ?? "";
      const text = [
        ...shownPart.matchAll(/"((?:[^"\\]|\\.)*)"|attr\(([\w-]+)\)/g),
      ]
        .map((m) => m[1] ?? el.getAttribute(m[2] ?? "") ?? "")
        .join("")
        .trim();
      if (!text) continue;
      const box = el.getBoundingClientRect();
      const span = getComputedStyle(el);
      const last = token.at(-1)?.r.right ?? box.left;
      chars.push({
        ch: text,
        node: -1 - tokens.indexOf(token),
        at: 0,
        el,
        r: {
          left: last + Number.parseFloat(cs.marginLeft || "0"),
          top: box.top,
          right:
            box.right -
            Number.parseFloat(span.paddingRight || "0") -
            Number.parseFloat(span.borderRightWidth || "0"),
          bottom: box.bottom,
        },
        px: Number.parseFloat(cs.fontSize),
        pseudo: true,
      });
    }
    const union = (rs: R[]): R | null =>
      rs.length === 0
        ? null
        : {
            left: Math.min(...rs.map((r) => r.left)),
            top: Math.min(...rs.map((r) => r.top)),
            right: Math.max(...rs.map((r) => r.right)),
            bottom: Math.max(...rs.map((r) => r.bottom)),
          };
    const used = new Set<C>();
    // Each digit's number, so a run stops at another plank's digits: those are its neighbour, which
    // the clearances read, never its mark.
    const tokenOf = new Map<C, C[]>();
    for (const token of tokens) for (const c of token) tokenOf.set(c, token);
    const focusable =
      'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable]';
    const runs = tokens.map((token) => {
      const digits = union(token.map((c) => c.r)) as R;
      const cy = (digits.top + digits.bottom) / 2;
      const h = digits.bottom - digits.top;
      const em = token[0]?.px ?? 16;
      // Its line: every character whose middle is within a third of the digits' height of theirs.
      const line = chars
        .filter(
          (c) =>
            Math.abs((c.r.top + c.r.bottom) / 2 - cy) <= h / 3 ||
            token.includes(c),
        )
        .sort((a, b) => a.r.left - b.r.left);
      const first = line.indexOf(token[0] as C);
      const last = line.indexOf(token.at(-1) as C);
      // Touching: the next character starts within 0.7 em of the last one's end.
      const reach = 0.7 * em;
      let lo = first;
      let hi = last;
      while (hi + 1 < line.length) {
        const a = line[hi] as C;
        const b = line[hi + 1] as C;
        if (b.r.left - a.r.right > reach || b.r.left < a.r.left) break;
        if (tokenOf.has(b) && tokenOf.get(b) !== token) break;
        hi++;
      }
      while (lo - 1 >= 0) {
        const a = line[lo - 1] as C;
        const b = line[lo] as C;
        if (b.r.left - a.r.right > reach || a.r.right > b.r.right) break;
        if (tokenOf.has(a) && tokenOf.get(a) !== token) break;
        lo--;
      }
      const run = line.slice(lo, hi + 1);
      for (const c of run) used.add(c);
      const words = (cs: C[]) => {
        let s = "";
        for (const [i, c] of cs.entries()) {
          const p = cs[i - 1];
          if (
            p &&
            p.node !== c.node &&
            c.r.left - p.r.right > 0.5 &&
            !/\s$/.test(s) &&
            !/\s/.test(c.ch)
          )
            s += " ";
          if (c.pseudo && s !== "" && !/\s$/.test(s)) s += " ";
          s += /^\s$/.test(c.ch) ? " " : c.ch;
        }
        return s.replace(/\s+/g, " ").trim();
      };
      const iFirst = run.indexOf(token[0] as C);
      const iLast = run.indexOf(token.at(-1) as C);
      const beforeChars = run.slice(0, iFirst);
      const afterChars = run.slice(iLast + 1);
      const markChars = [...beforeChars, ...afterChars].filter(
        (c) => !/^\s$/.test(c.ch),
      );
      const n = token.map((c) => c.ch).join("");
      const els = [...new Set(run.map((c) => c.el))];
      return {
        n,
        seat: bySprint.get(n) ?? null,
        text: words(run),
        after: words(afterChars),
        before: words(beforeChars),
        digits,
        mark: union(markChars.map((c) => c.r)),
        markRects: markChars.map((c) => c.r),
        numberPx: token[0]?.px ?? Number.NaN,
        markPx: [...new Set(markChars.map((c) => c.px))],
        markWeight: [
          ...new Set(
            markChars.map(
              (c) =>
                getComputedStyle(c.el, c.pseudo ? "::after" : null).fontWeight,
            ),
          ),
        ],
        boxed: Boolean(token[0]?.el.closest("[data-boxed]")),
        numberInk: token[0] ? inkOf(token[0].el) : "",
        markInk: [...new Set(markChars.map((c) => inkOf(c.el, c.pseudo)))],
        numberOpacity: token[0] ? opacityOf(token[0].el) : 0,
        markOpacity: [
          ...new Set(
            markChars.map(
              (c) =>
                opacityOf(c.el) *
                (c.pseudo
                  ? Number(getComputedStyle(c.el, "::after").opacity)
                  : 1),
            ),
          ),
        ],
        baseline: (() => {
          const el = token[0]?.el;
          if (!el) return Number.NaN;
          const probe = document.createElement("i");
          probe.style.cssText =
            "display:inline-block;width:0;height:0;vertical-align:baseline";
          el.append(probe);
          const top = probe.getBoundingClientRect().top;
          probe.remove();
          return top;
        })(),
        onHull: inHull(
          (digits.left + digits.right) / 2,
          (digits.top + digits.bottom) / 2,
        ),
        focusable: els.some((el) => el.closest(focusable) !== null),
        hidden: els.every((el) => el.closest('[aria-hidden="true"]') !== null),
      };
    });
    // The rest: painted words no number's run took, by line.
    const rest = chars.filter((c) => !used.has(c) && !/^\s$/.test(c.ch));
    const strays: { text: string; box: R }[] = [];
    for (const c of rest.sort(
      (a, b) => a.r.top - b.r.top || a.r.left - b.r.left,
    )) {
      const last = strays.at(-1);
      if (
        last &&
        Math.abs(last.box.top - c.r.top) < 2 &&
        c.r.left - last.box.right < 0.7 * c.px
      ) {
        last.text += c.r.left - last.box.right > 2 ? ` ${c.ch}` : c.ch;
        last.box.right = Math.max(last.box.right, c.r.right);
        last.box.bottom = Math.max(last.box.bottom, c.r.bottom);
      } else strays.push({ text: c.ch, box: { ...c.r } });
    }
    const p = plan.getBoundingClientRect();
    return {
      view: view?.className ?? null,
      runs: runs.filter((r) => r.seat !== null),
      others: runs.filter((r) => r.seat === null).map((r) => r.text),
      strays: strays.map((s) => s.text),
      plan: { left: p.left, top: p.top, right: p.right, bottom: p.bottom },
      w: innerWidth,
      h: innerHeight,
    };
  }, seats);
}

export type RunsRead = NonNullable<Awaited<ReturnType<typeof runsRead>>>;

/** Whether a stray word holds a maker's name: a mark standing apart from its number. */
export const strayNames = (read: RunsRead) =>
  read.strays.filter((s) =>
    MAKER_NAMES.some((name) => new RegExp(`\\b${name}\\b`).test(s)),
  );

/**
 * Each run's ink as painted: the band shot with only the drawing's lettering shown (the svg, the
 * closed face and everything else hidden; the lettering at opacity 0.99, which Chromium draws with
 * grayscale smoothing under LCD text too, e2e/pen.ts glyphInk), and the pixels off the ground inside
 * the digits' and the mark's character boxes, each a box of its own, over a magenta ground no ink
 * takes and with the chips clear. Scripts must be on: a style tag
 * hangs with them off (memory).
 */
export async function inkRead(page: Page, runs: readonly Run[]) {
  // A ground no ink is: a number standing in a wash-0 plank in dark takes the film's colour (E13),
  // and its names inherit it, so over the page's own ground it would read as no ink (Forge's read on
  // c721a3b). The lettering's chips go clear, so only glyphs (and a boxed number's box) paint.
  const found = { ground: [255, 0, 255] };
  const vw = page.viewportSize() ?? { width: 0, height: 0 };
  const style = await page.addStyleTag({
    content: `body * { visibility: hidden !important; transition: none !important; }
      main > [data-plan] .plan-view, main > [data-plan] .plan-view * { visibility: visible !important; }
      main > [data-plan] .plan-view svg, main > [data-plan] .plan-view svg *,
      main > [data-plan] [data-plank-face], main > [data-plan] [data-plank-face] * { visibility: hidden !important; }
      main > [data-plan] .plan-view > :not(svg) { opacity: 0.99 !important; background: transparent !important; }
      main > [data-plan] .plan-view ::before { visibility: hidden !important; }
      main > [data-plan] .plan-view { background: transparent !important; box-shadow: none !important; }
      html, body { background: rgb(255, 0, 255) !important; }`,
  });
  const shot = decodePng(
    await page.screenshot({
      clip: { x: 0, y: 0, width: vw.width, height: vw.height },
    }),
  );
  await style.evaluate((node) => (node as Element).remove());
  const g = found.ground;
  const ink = (x: number, y: number) => {
    const i = (y * shot.width + x) * 4;
    const mean =
      (Math.abs((shot.data[i] ?? 0) - (g[0] ?? 0)) +
        Math.abs((shot.data[i + 1] ?? 0) - (g[1] ?? 0)) +
        Math.abs((shot.data[i + 2] ?? 0) - (g[2] ?? 0))) /
      3;
    return mean > 24;
  };
  const sx = shot.width / vw.width;
  const sy = shot.height / vw.height;
  const boxOf = (rects: readonly Rect[]): Rect | null => {
    let [l, t, r, b] = [
      Number.POSITIVE_INFINITY,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
    ];
    for (const q of rects) {
      const x0 = Math.max(0, Math.floor((q.left - 0.5) * sx));
      const x1 = Math.min(shot.width, Math.ceil((q.right + 0.5) * sx));
      const y0 = Math.max(0, Math.floor(q.top * sy));
      const y1 = Math.min(shot.height, Math.ceil(q.bottom * sy));
      for (let y = y0; y < y1; y++)
        for (let x = x0; x < x1; x++) {
          if (!ink(x, y)) continue;
          l = Math.min(l, x / sx);
          r = Math.max(r, (x + 1) / sx);
          t = Math.min(t, y / sy);
          b = Math.max(b, (y + 1) / sy);
        }
    }
    return Number.isFinite(l) ? { left: l, top: t, right: r, bottom: b } : null;
  };
  /** The ink pixels' centres inside `rects`, viewport px. */
  const pixelsOf = (rects: readonly Rect[]) => {
    const out: [number, number][] = [];
    const seen = new Set<number>();
    for (const q of rects) {
      const x0 = Math.max(0, Math.floor((q.left - 0.5) * sx));
      const x1 = Math.min(shot.width, Math.ceil((q.right + 0.5) * sx));
      const y0 = Math.max(0, Math.floor(q.top * sy));
      const y1 = Math.min(shot.height, Math.ceil(q.bottom * sy));
      for (let y = y0; y < y1; y++)
        for (let x = x0; x < x1; x++) {
          const k = y * shot.width + x;
          if (seen.has(k) || !ink(x, y)) continue;
          seen.add(k);
          out.push([(x + 0.5) / sx, (y + 0.5) / sy]);
        }
    }
    return out;
  };
  return runs.map((run) => ({
    n: run.n,
    seat: run.seat,
    digits: boxOf([run.digits]),
    mark: run.markRects.length > 0 ? boxOf(run.markRects) : null,
    markPixels: run.markRects.length > 0 ? pixelsOf(run.markRects) : [],
    baseline: run.baseline,
  }));
}

export type Ink = Awaited<ReturnType<typeof inkRead>>[number];

/**
 * Iris's air for a mark (direction.md 1, as amended at 35b5c8d): every pixel whose centre lies
 * within `above` px of the names' ink at or above the number's baseline, or within `below` px of
 * their ink under it (g, Q's tail, the comma), is the plank's own face, read by pixels in whichever
 * drawing shows. The page is shot with the drawing's lettering hidden (everything in the shown view
 * but its svg; the 3D's leaders, ticks and hatch stay, and count); a face pixel is within `levels`
 * (any channel) of the face under the names (the median of the pixels in their ink's box above the
 * baseline). Returns, per mark, how many pixels break it and the first, page px.
 */
async function airRead(
  page: Page,
  marks: readonly {
    box: Rect;
    pixels: [number, number][];
    baseline: number;
  }[],
  above: number,
  below: number,
  levels: number,
) {
  if (marks.length === 0) return [];
  const vw = page.viewportSize() ?? { width: 0, height: 0 };
  const style = await page.addStyleTag({
    content: `main > [data-plan] .plan-view :not(svg, svg *) { visibility: hidden !important; transition: none !important; }`,
  });
  const shot = decodePng(
    await page.screenshot({
      clip: { x: 0, y: 0, width: vw.width, height: vw.height },
    }),
  );
  await style.evaluate((node) => (node as Element).remove());
  const sx = shot.width / vw.width;
  const sy = shot.height / vw.height;
  const at = (x: number, y: number) => {
    const i = (y * shot.width + x) * 4;
    return [shot.data[i] ?? 0, shot.data[i + 1] ?? 0, shot.data[i + 2] ?? 0];
  };
  const median = (vs: number[]) => {
    const s = [...vs].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)] ?? 0;
  };
  return marks.map(({ box, pixels: inks, baseline }) => {
    const x0 = Math.max(0, Math.floor(box.left * sx));
    const x1 = Math.min(shot.width, Math.ceil(box.right * sx));
    const y0 = Math.max(0, Math.floor(box.top * sy));
    const y1 = Math.min(
      shot.height,
      Math.ceil(Math.min(box.bottom, baseline) * sy),
    );
    const under: number[][] = [];
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) under.push(at(x, y));
    const face = [0, 1, 2].map((c) => median(under.map((p) => p[c] ?? 0)));
    const checked = new Set<number>();
    let pixels = 0;
    let first: [number, number] | null = null;
    for (const [ix, iy] of inks) {
      const r = iy < baseline ? above : below;
      const ya = Math.max(0, Math.floor((iy - r) * sy));
      const yb = Math.min(shot.height, Math.ceil((iy + r) * sy));
      const xa = Math.max(0, Math.floor((ix - r) * sx));
      const xb = Math.min(shot.width, Math.ceil((ix + r) * sx));
      for (let y = ya; y < yb; y++)
        for (let x = xa; x < xb; x++) {
          const k = y * shot.width + x;
          if (checked.has(k)) continue;
          const [cx, cy] = [(x + 0.5) / sx, (y + 0.5) / sy];
          if (Math.hypot(cx - ix, cy - iy) > r + 1e-6) continue;
          checked.add(k);
          const p = at(x, y);
          if (p.every((v, c) => Math.abs(v - (face[c] ?? 0)) <= levels))
            continue;
          pixels++;
          first ??= [cx, cy];
        }
    }
    return { face, pixels, first };
  });
}

/**
 * The 3D's leaders as drawn over the canvas (`[data-model] .model-leaders`, its first path): each
 * subpath's two ends, viewport px. A number the 3D leads out has one ending at it.
 */
function leaderEnds(page: Page) {
  return page.evaluate(() => {
    const layer = document.querySelector("main > [data-model] .model-leaders");
    const path = layer?.querySelector("path");
    if (!layer || !path || layer.getClientRects().length === 0) return [];
    const d = path.getAttribute("d") ?? "";
    const ctm = path.getScreenCTM();
    if (!ctm) return [];
    const ns = "http://www.w3.org/2000/svg";
    const ends: { x: number; y: number }[] = [];
    for (const part of d.split(/(?=M)/).filter((s) => s.trim() !== "")) {
      const tmp = document.createElementNS(ns, "path");
      tmp.setAttribute("d", part);
      layer.append(tmp);
      const length = tmp.getTotalLength();
      for (const at of [0, length]) {
        const p = tmp.getPointAtLength(at).matrixTransform(ctm);
        ends.push({ x: p.x, y: p.y });
      }
      tmp.remove();
    }
    return ends;
  });
}

/** px between two boxes (0 where they meet). */
const gapOf = (a: Rect, b: Rect) =>
  Math.hypot(
    Math.max(0, a.left - b.right, b.left - a.right),
    Math.max(0, a.top - b.bottom, b.top - a.bottom),
  );

/**
 * The band's words as FS3 reads them (e2e/full-size.spec.ts wordsRead): the caption, the week key,
 * the keel's words and the closed face's shown form, each text's range rects, viewport px.
 */
function bandWordsRead(page: Page) {
  return page.evaluate(() => {
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const rectsOf = (el: Element | null | undefined) => {
      const out: {
        left: number;
        top: number;
        right: number;
        bottom: number;
      }[] = [];
      if (!el || !shown(el)) return out;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (!node.textContent?.trim() || !parent || !shown(parent)) continue;
        range.selectNodeContents(node);
        for (const r of range.getClientRects())
          if (r.width > 1 && r.height > 1)
            out.push({
              left: r.left,
              top: r.top,
              right: r.right,
              bottom: r.bottom,
            });
      }
      return out;
    };
    const key = document.querySelector("main [data-ship-key]");
    const face = document.querySelector(
      "main > [data-plan] > [data-plank-face]",
    );
    const form = face
      ? [...face.querySelectorAll("[data-face-form]")].find(shown)
      : undefined;
    return {
      caption: [
        ...rectsOf(key?.querySelector(".band-title")),
        ...rectsOf(key?.querySelector(".band-title + p")),
      ],
      key: [
        ...rectsOf(key?.querySelector(".band-head")),
        ...rectsOf(key?.querySelector(".band-weeks")),
      ],
      // Since Vb (sprint 133) rule 1's words, the shown [data-keel-words], where "Keel: his rules" stood.
      keel: rectsOf(
        [...document.querySelectorAll("main [data-keel-words]")].find(shown),
      ),
      face: rectsOf(form ?? face),
    };
  });
}

/**
 * The shown door (`main a.face-door`) as a visitor meets it: its href and name; its box's middle and
 * what the pointer meets there (the topmost element, whether it is the door or in it, and its
 * cursor); whether its own glyphs paint (their fill not transparent) on an opaque ground of its
 * own; and the digits of its own text.
 */
export function doorRead(page: Page) {
  return page.evaluate(() => {
    const door = [
      ...document.querySelectorAll<HTMLAnchorElement>("main a.face-door"),
    ].find(
      (a) =>
        a.getClientRects().length > 0 &&
        a.checkVisibility({ visibilityProperty: true, opacityProperty: true }),
    );
    if (!door) return null;
    const r = door.getBoundingClientRect();
    const middle = [(r.left + r.right) / 2, (r.top + r.bottom) / 2] as [
      number,
      number,
    ];
    const top = document.elementFromPoint(middle[0], middle[1]);
    const clear = (c: string) =>
      c === "transparent" ||
      /rgba\([^)]*,\s*0\)$/.test(c) ||
      /\/\s*0\)$/.test(c);
    const cs = getComputedStyle(door);
    const fill = cs.getPropertyValue("-webkit-text-fill-color") || cs.color;
    return {
      href: door.getAttribute("href") ?? "",
      name: (door.getAttribute("aria-label") ?? door.textContent ?? "")
        .replace(/\s+/g, " ")
        .trim(),
      middle,
      hit: {
        door: Boolean(top?.closest("a.face-door")),
        cursor: top ? getComputedStyle(top).cursor : "",
        what: top
          ? `<${top.tagName.toLowerCase()} class="${top.getAttribute("class") ?? ""}">`
          : "(nothing)",
      },
      fills: !clear(fill) && !clear(cs.color),
      ground: !clear(cs.backgroundColor),
      own: (door.textContent ?? "").match(/\d+/g) ?? [],
    };
  });
}

/** The open face shown now (its data-open-face), or null. */
export function openShown(page: Page) {
  return page.evaluate(() => {
    const face = [...document.querySelectorAll("[data-open-face]")].find(
      (f) =>
        f.getClientRects().length > 0 &&
        f.checkVisibility({ visibilityProperty: true }),
    );
    return face?.getAttribute("data-open-face") ?? null;
  });
}

/**
 * The wide drawing's faced numbers (`[data-n]`, a plank with a face, from 1024) as they stand: each
 * one's ::after display (the mark's), whether it is boxed, its Drawn attribute, the span's box width,
 * its digits' box (their range) and its computed outline. MK8's read (Lens on 1c6f9c1).
 */
export function facedNumbers(page: Page) {
  return page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        "main > [data-plan] > .plan-wide [data-n]",
      ),
    ].map((span) => {
      const style = getComputedStyle(span);
      const range = document.createRange();
      range.selectNodeContents(span);
      const d = range.getBoundingClientRect();
      return {
        n: span.dataset.n ?? "",
        drawn: span.dataset.drawn ?? null,
        boxed: span.hasAttribute("data-boxed"),
        after: getComputedStyle(span, "::after").display,
        width: span.getBoundingClientRect().width,
        digits: { left: d.left, top: d.top, right: d.right, bottom: d.bottom },
        outline: `${style.outlineWidth} ${style.outlineStyle}`,
        shown: span.getClientRects().length > 0,
      };
    }),
  );
}

// ---------------------------------------------------------------------------------------------
// The checks' terms and their assertion-free reads, shared by the MK specs (e2e/makers.spec.ts,
// e2e/home-makers.spec.ts): Iris's terms (.crew/sprint/125/direction.md) as constants, the modes,
// and what each rule breaks, in words. The specs assert.

/** Every pinned window from 768 (`HEIGHTS`), and the phones' below it. */
export const FROM_768 = HEIGHTS.filter(([w]) => w >= MARKS_FROM).map(
  ([w, h]) => [w, h] as const,
);
export const BELOW_768 = HEIGHTS.filter(([w]) => w < MARKS_FROM).map(
  ([w, h]) => [w, h] as const,
);

/** The names: 13 px (--step-sm), weight 400, after the number (Iris, term 1). */
export const MARK_PX = 13;
export const MARK_WEIGHT = "400";
/** The names' ink from the number's: a 5 px gap between boxes, read as 4 to 7 px of ink (term 1). */
export const JOINT: readonly [number, number] = [4, 7];
/**
 * Every pixel within AIR px of a mark's glyph ink is its own plank's face (term 3, E1's 2.5 px),
 * read as no pixel more than FACE_LEVELS from the face under the mark, with the lettering hidden.
 */
export const AIR = 2.5;
/** Ink under the number's baseline (g, Q's tail, the comma): one face row (Iris, 35b5c8d). */
const DESCENDER_AIR = 1;
const FACE_LEVELS = 20;
/** A mark's ink from any other number's or mark's: 4 px, 8 where their ink rows overlap (term 3). */
export const CLEAR = 4;
export const ROW_CLEAR = 8;
/** A mark's ink from the band's words, by their range rects (term 3; Ha's 4 px). */
export const WORDS_CLEAR = 4;
/** At 1440 x 900 at least this share of the marked planks show their mark (check 2). */
export const SHOWN_SHARE = 0.5;
/**
 * The plank the face shows (the newest at rest, the pencil during a run: the boxed number) carries
 * no names, its face being its signature (Iris's give-way 3; Atlas's decision 2), and counts in no
 * floor.
 */
const BOXED_UNMARKED = true;
/** A number the 3D leads out has a leader ending within this many px of its digits. */
const LEADER_REACH = 6;

/**
 * Iris's give-way (term 2): where a mark can't fit, the whole mark is hidden and the number shows
 * alone, placed by today's rule. Never a first name only, a cut word, an ellipsis or a led-out mark;
 * names partly painted are read by inkWhole.
 */
const GIVE_WAY = (n: string, mark: string) => [`${n} ${mark}`, n];

/** The four ways check 1 reads the sheet, each a context of its own. */
export const MODES = [
  { name: "Off", options: { stored: "off" } },
  { name: "no WebGL", options: { refuse: true } },
  { name: "scripts off", options: { noScript: true } },
  { name: "Full at rest", options: {} },
] as const satisfies readonly { name: string; options: ModelOptions }[];
export type Mode = (typeof MODES)[number]["name"] | "Calm settled";

/** `/` at a window in a mode's context: Full and Calm wait for rest in a tab whose replay played. */
export async function homeAt(run: ModelRun, mode: Mode, base = "") {
  await run.goto(`${base}/`);
  // Off has no refusal for beatsDone to wait on: beats, where Off plays any, start at load.
  if (mode === "Off") await beatsDone(run.page, 1500);
  if (mode === "Full at rest" || mode === "Calm settled")
    await restPlayed(run, REST);
}

export async function openMode(
  browser: Browser,
  mode: Mode,
  scheme: "light" | "dark" = "light",
) {
  const options: ModelOptions =
    mode === "Calm settled"
      ? { stored: "calm" }
      : (MODES.find((m) => m.name === mode)?.options ?? {});
  const run = await openModel(browser, {
    width: 1440,
    height: 900,
    scheme,
    ...options,
  });
  if (mode === "Full at rest" || mode === "Calm settled")
    await run.context.addInitScript(playedThisVisit);
  return run;
}

/** Whether the mode shows the 3D, whose numbers ride and lead out by its own geometry. */
export const threeD = (mode: Mode) =>
  mode === "Full at rest" || mode === "Calm settled";

/** What check 1 breaks in a read: a shown plank number not at its width's size. */
export function sizeBreaks(read: RunsRead, width: number) {
  const want = width >= MARKS_FROM ? NUMBER_PX : PHONE_NUMBER_PX;
  return read.runs
    .filter((r) => r.numberPx !== want)
    .map((r) => `${r.n} (${r.seat}) is ${r.numberPx} px, not ${want}`);
}

export type Pencil = { n: string; mark: string | null } | null;

/** The mark a run must carry by the rule: the record's, the pencil's from the feed, none boxed. */
function wanted(run: Run, pencil: Pencil) {
  if (BOXED_UNMARKED && run.boxed) return null;
  if (pencil && run.n === pencil.n) return pencil.mark;
  return markOf(Number(run.n));
}

/**
 * Which numbers stand in their plank, in the drawing that shows (term 4): in the 2D its digits'
 * middle inside the hull's outline; in the 3D no leader of its own (`.model-leaders`) ending at it.
 */
export async function inPlankOf(page: Page, read: RunsRead, mode: Mode) {
  if (!threeD(mode))
    return new Map(read.runs.map((r) => [r.n, r.onHull === true]));
  const ends = await leaderEnds(page);
  return new Map(
    read.runs.map((r) => {
      const grown = {
        left: r.digits.left - LEADER_REACH,
        top: r.digits.top - LEADER_REACH,
        right: r.digits.right + LEADER_REACH,
        bottom: r.digits.bottom + LEADER_REACH,
      };
      const led = ends.some(
        (e) =>
          e.x >= grown.left &&
          e.x <= grown.right &&
          e.y >= grown.top &&
          e.y <= grown.bottom,
      );
      return [r.n, !led];
    }),
  );
}

/**
 * What check 2 breaks in a read from 768: each run against the rule (the words, the names' size,
 * weight, ink and opacity), and no name apart from its number. `inPlank` from inPlankOf.
 */
export function markBreaks(
  read: RunsRead,
  inPlank: ReadonlyMap<string, boolean>,
  pencil: Pencil,
) {
  const out: string[] = [];
  let marked = 0;
  let shows = 0;
  const makers = new Set<string>();
  const named = new Set<string>();
  for (const run of read.runs) {
    const mark = wanted(run, pencil);
    const where = `${run.n} (${run.seat}${run.boxed ? ", boxed" : ""})`;
    if (run.before !== "")
      out.push(`${where} has "${run.before}" before it on its line`);
    const plank = inPlank.get(run.n) ?? false;
    if (!plank || mark === null) {
      if (run.text !== run.n)
        out.push(
          `${where} ${!plank ? "is led out" : run.boxed ? "is the boxed number" : "has no Drawn list"} but reads "${run.text}"`,
        );
      continue;
    }
    marked++;
    for (const name of mark.split(", ")) makers.add(name);
    const allowed = GIVE_WAY(run.n, mark);
    if (!allowed.includes(run.text)) {
      out.push(
        `${where} reads "${run.text}", where the rule gives "${run.n} ${mark}" (or the number alone, Iris's give-way)`,
      );
      continue;
    }
    if (run.text === run.n) continue;
    shows++;
    for (const name of mark.split(", ")) named.add(name);
    if (run.markInk.length !== 1 || run.markInk[0] !== run.numberInk)
      out.push(
        `${where}'s names paint ${run.markInk.join(" and ")}, not the number's ${run.numberInk}`,
      );
    if (run.markOpacity.some((o) => Math.abs(o - run.numberOpacity) > 0.01))
      out.push(
        `${where}'s names are at opacity ${run.markOpacity.join(", ")}, the number at ${run.numberOpacity}`,
      );
    if (run.markPx.length !== 1 || run.markPx[0] !== MARK_PX)
      out.push(
        `${where}'s names are ${run.markPx.join(", ")} px, not ${MARK_PX}`,
      );
    if (run.markWeight.length !== 1 || run.markWeight[0] !== MARK_WEIGHT)
      out.push(
        `${where}'s names are weight ${run.markWeight.join(", ")}, not ${MARK_WEIGHT}`,
      );
  }
  for (const s of strayNames(read))
    out.push(`"${s}" stands apart from any number`);
  return {
    out,
    marked,
    shows,
    /** Decision 4: the makers of the markable planks no shown mark names. */
    unnamed: [...makers].filter((name) => !named.has(name)),
  };
}

/** Rows overlap: two inks share a pixel row. */
const rowsMeet = (a: Rect, b: Rect) => a.top < b.bottom && b.top < a.bottom;

/** Marks whose ink comes within CLEAR px (ROW_CLEAR where rows overlap) of another plank's lettering. */
function lettersMeet(ink: readonly Ink[]) {
  const out: string[] = [];
  for (const a of ink) {
    if (!a.mark) continue;
    for (const b of ink) {
      if (b.n === a.n) continue;
      for (const [what, box] of [
        ["number", b.digits],
        ["names", b.mark],
      ] as const) {
        if (!box) continue;
        const want = rowsMeet(a.mark, box) ? ROW_CLEAR : CLEAR;
        const g = gapOf(a.mark, box);
        if (g < want)
          out.push(
            `${a.n}'s names are ${g.toFixed(1)} px from ${b.n}'s ${what} (${want} wanted)`,
          );
      }
    }
  }
  return out;
}

/**
 * What a shown mark breaks as painted (scripts on): it paints whole (its ink reaching its first and
 * last characters' boxes), 4 to 7 px of ink after its number on the number's rows, with AIR px of
 * its own plank's face round it (by pixels, in the drawing that shows), clear of other labels and
 * of the band's words, and inside [data-plan] and the window.
 */
export async function markInkBreaks(page: Page, read: RunsRead, mode: Mode) {
  const out: string[] = [];
  const shown = read.runs.filter((r) => r.text !== r.n && r.markRects.length);
  const ink = await inkRead(page, read.runs);
  const byN = new Map(ink.map((i) => [i.n, i]));
  const air = await airRead(
    page,
    shown.flatMap((r) => {
      const i = byN.get(r.n);
      return i?.mark
        ? [{ box: i.mark, pixels: i.markPixels, baseline: i.baseline }]
        : [];
    }),
    AIR,
    DESCENDER_AIR,
    FACE_LEVELS,
  );
  let k = 0;
  const words = await bandWordsRead(page);
  for (const r of shown) {
    const i = byN.get(r.n);
    const m = i?.mark;
    if (!i || !m) {
      out.push(`${r.n}'s names paint no ink`);
      continue;
    }
    const a = air[k++];
    const first = Math.min(...r.markRects.map((q) => q.left));
    const last = Math.max(...r.markRects.map((q) => q.right));
    if (m.left > first + 2.5 || m.right < last - 2.5)
      out.push(
        `${r.n}'s names paint ${m.left.toFixed(1)} to ${m.right.toFixed(1)}, their characters ${first.toFixed(1)} to ${last.toFixed(1)}: partly painted`,
      );
    if (i.digits) {
      const joint = m.left - i.digits.right;
      if (joint < (JOINT[0] ?? 0) || joint > (JOINT[1] ?? 0))
        out.push(
          `${r.n}'s names stand ${joint.toFixed(1)} px of ink after it, not ${JOINT.join(" to ")}`,
        );
      if (!rowsMeet(m, i.digits)) out.push(`${r.n}'s names aren't on its rows`);
    }
    if (a && a.pixels > 0)
      out.push(
        `${r.n}'s names: ${a.pixels} px within ${AIR} px of their ink aren't their plank's face (${a.face.join(", ")}), first at ${a.first?.map((v) => v.toFixed(1)).join(", ")}`,
      );
    for (const [name, rects] of Object.entries(words))
      for (const q of rects) {
        const g = gapOf(m, q);
        if (g < WORDS_CLEAR) {
          out.push(`${r.n}'s names are ${g.toFixed(1)} px from ${name}`);
          break;
        }
      }
    const p = read.plan;
    if (
      m.left < p.left ||
      m.top < p.top ||
      m.right > p.right ||
      m.bottom > p.bottom ||
      m.left < 0 ||
      m.top < 0 ||
      m.right > read.w ||
      m.bottom > read.h
    )
      out.push(`${r.n}'s names lie outside [data-plan] or the window`);
  }
  out.push(...lettersMeet(ink));
  if (!threeD(mode)) {
    const items = shown.flatMap((r) => {
      const i = byN.get(r.n);
      if (!r.seat || !i?.digits || !i.mark) return [];
      // Centred on its figures and bulk as a number is today (Iris, 35b5c8d): the figures' ink,
      // which the names' bulk shares; descenders hang free.
      const line = {
        left: i.digits.left,
        top: i.digits.top,
        right: i.mark.right,
        bottom: i.digits.bottom,
      };
      return [{ n: r.n, seat: r.seat, digits: i.digits, line }];
    });
    for (const [k, at] of (await linesRead(page, items)).entries()) {
      const item = items[k];
      if (!item) continue;
      if (!at?.own) {
        out.push(`${item.n} stands off its own plank ${item.seat}`);
        continue;
      }
      const off =
        (item.line.top + item.line.bottom) / 2 - (at.top + at.bottom) / 2;
      if (Math.abs(off) > CENTRED)
        out.push(
          `${item.n}'s line (ink ${item.line.top.toFixed(1)} to ${item.line.bottom.toFixed(1)}) stands ${off.toFixed(1)} px off the middle of its plank's edges (${at.top.toFixed(1)} to ${at.bottom.toFixed(1)})`,
        );
    }
  }
  return { out, ink };
}

/** The windows check 3 reads: the face's three from 1024 and the 768 one. */
export const CLEAR_AT = [...DESK_WINDOWS, [768, 1024]] as const;

/**
 * Where each 2D line stands in its plank (Iris's direction.md 1, "The line is what gets placed"):
 * for each item, whether its digits' middle is inside its own plank's face (its fill within the
 * hull's; a number never changes plank), and that face's edges straight up and down from the line's middle, in viewport px.
 */
function linesRead(
  page: Page,
  items: readonly { seat: string; digits: Rect; line: Rect }[],
) {
  return page.evaluate((items) => {
    const view = [
      ...document.querySelectorAll("main > [data-plan] .plan-view"),
    ].find((v) => v.getClientRects().length > 0);
    const svg = view?.querySelector("svg");
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return items.map(() => null);
    const inv = ctm.inverse();
    // A plank's path runs past the hull, which clips it: its face is the two fills' overlap.
    const clipId = svg
      .querySelector("g[clip-path]")
      ?.getAttribute("clip-path")
      ?.match(/#([^)"']+)/)?.[1];
    const hull = clipId
      ? (svg.querySelector(
          `[id="${clipId}"] path`,
        ) as SVGGeometryElement | null)
      : null;
    return items.map(({ seat, digits, line }) => {
      const plank = svg.querySelector(
        `path[data-plank="${seat}"]`,
      ) as SVGGeometryElement | null;
      if (!plank || !hull) return null;
      const inside = (x: number, y: number) => {
        const p = new DOMPoint(x, y).matrixTransform(inv);
        return plank.isPointInFill(p) && hull.isPointInFill(p);
      };
      const own = inside(
        (digits.left + digits.right) / 2,
        (digits.top + digits.bottom) / 2,
      );
      const x = (line.left + line.right) / 2;
      const y = (line.top + line.bottom) / 2;
      let top = y;
      let bottom = y;
      if (inside(x, y)) {
        while (top > y - 60 && inside(x, top - 0.25)) top -= 0.25;
        while (bottom < y + 60 && inside(x, bottom + 0.25)) bottom += 0.25;
      }
      return { own, top, bottom };
    });
  }, items);
}

/** The line's middle from its plank's edges' middle, at most (px; the 2D's spot rounds). */
export const CENTRED = 1.5;

/** What check 3 breaks at one load: the rule, the marks as painted and, in the 2D, E1's number fit. */
async function clearBreaks(
  page: Page,
  seats: Record<string, number>,
  pencil: Pencil,
  mode: Mode,
) {
  const read = await runsRead(page, seats);
  if (!read) return ["no drawing read"];
  const inPlank = await inPlankOf(page, read, mode);
  const out = [
    ...markBreaks(read, inPlank, pencil).out,
    ...(await markInkBreaks(page, read, mode)).out,
  ];
  // A read with no mark passes on nothing: where the floor stands, some mark must show.
  const vp = page.viewportSize();
  if (
    vp?.width === 1440 &&
    vp.height === 900 &&
    !read.runs.some((r) => r.text !== r.n)
  )
    out.push("no mark shows at 1440 x 900, so nothing was read clear");
  if (threeD(mode)) return out;
  // The numbers at 16 px by E1's own rule (ship.ts letteringBreaks: in its plank with its air as
  // painted, or led out clear of the rule, none meeting), its 13 px pin left to MK1.
  const lettering = await letteringRead(page, seats);
  if (lettering.numbers.filter((n) => n.seat).length !== read.runs.length)
    out.push(
      `E1's read finds ${lettering.numbers.filter((n) => n.seat).length} numbers, the runs ${read.runs.length}`,
    );
  out.push(...letteringBreaks(lettering));
  return out;
}

/** Reads `/` on `base` at CLEAR_AT in `mode` and `scheme`: each window's breaks. */
export async function clearAt(
  browser: Browser,
  base: string,
  mode: Mode,
  scheme: "light" | "dark",
  seats: Record<string, number>,
  pencil: Pencil,
  where: string,
) {
  const run = await openMode(browser, mode, scheme);
  const out: string[] = [];
  try {
    for (const [width, height] of CLEAR_AT) {
      await run.page.setViewportSize({ width, height });
      await homeAt(run, mode, base);
      for (const b of await clearBreaks(run.page, seats, pencil, mode))
        out.push(`${at(width, height)}, ${mode}, ${scheme}, ${where}: ${b}`);
    }
  } finally {
    await run.close();
  }
  return out;
}

/** Sites read at a time in the seats' sweep. */
export const POOL = 3;
