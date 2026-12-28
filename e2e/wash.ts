import { gzipSync } from "node:zlib";
import type { Browser, Page } from "@playwright/test";
import type { Rgb } from "./helpers";
import { arrived, CANVAS, FIRST, REST, whole } from "./model";
import { playedThisVisit } from "./moment";
import { decodePng, type Image } from "./pixels";
import { MERGED, PLANK_IDS, type Retro, SEATED } from "./retros";
import {
  flightElements,
  flightOf,
  type Last,
  mondayOf,
  type Pencil,
  shipOf,
  strokesOf,
} from "./ship";
import { openModel } from "./webgl";

// The oracle for Eb, the wash (.crew/sprint/102/contract.md, E10 to E16; the hooks are
// .crew/sprint/102/interface.md), beside e2e/ship.ts and in this suite's own lines, never the
// page's reader: each plank's wash from the merge records, the light washes from the sheet's
// tokens by Iris's call 4, the key's swatches per row, and the reads (the planks' hooks and fills,
// the key's swatches, and the plank map that measures the 3D's planks from screenshots). The reads
// return what they find and assert nothing; the specs assert (E10 in K1 and B1.4, E11, E13's Full
// half and E14 in B1.8, E12 in B2.3 and B1.8, E13's Off half in B1.4, E15 in B1.8 and B1.4, E16 in
// W11), so the suite holds its count and its shards.

export type Wash = 0 | 1 | 2 | 3;
export const WASHES: readonly Wash[] = [0, 1, 2, 3];

/**
 * The gate's ruling for dark (.crew/sprint/102/contract.md, "The gate"), recorded by Atlas in
 * .crew/sprint/102/decisions.md: "washed" while dark holds the gate's three (each wash its own
 * colour, the newest the lightest), "one fill" if it can't (every seated plank and every
 * swatch the dark --card, and E11's dark half not read). The one place the dark expectation is
 * set: a ruling flips this line. Ruled "washed" with DARK_WASHES' values (Pixel's gate, Atlas's
 * decision 4 in .crew/sprint/102/decisions.md).
 */
export const DARK: "washed" | "one fill" = "washed";

/** The dark washes the gate settled (decision 4), newest first, each older darker. */
export const DARK_WASHES: Record<Wash, Rgb> = {
  0: [0x94, 0x9d, 0x9f],
  1: [0x58, 0x64, 0x6a],
  2: [0x43, 0x4e, 0x53],
  3: [0x22, 0x2d, 0x31],
};

const DAY = 86_400_000;
const WEEK = 7 * DAY;

/**
 * Each sprint's wash (the contract's rule): the whole weeks from the Monday (UTC) of its merge time
 * to the newest merge's Monday, capped at 3, never counted from the clock; a sprint with no time
 * (undated) takes 0. A merge's time is the one the key keys by (lib/ship-key.ts, e2e/ship.ts's
 * strokesOf): its merge.json's mergedAt, else the feed's `last.mergedAt` when `last` names it
 * (Forge's washOf, sprint 102, read as "the rule lib/ship-key.ts already keys by"), so a plank
 * takes the wash of the key row it is counted in.
 */
export function washesOf(
  retros: readonly Retro[] = MERGED,
  last: Last = null,
): Map<number, Wash> {
  const strokes = strokesOf(retros, last);
  const times = strokes.flatMap((s) => (s.at === null ? [] : [s.at]));
  const newest = times.length > 0 ? mondayOf(Math.max(...times)) : 0;
  return new Map(
    strokes.map((s) => {
      if (s.at === null) return [s.sprint, 0 as Wash];
      const weeks = Math.round((newest - mondayOf(s.at)) / WEEK);
      return [s.sprint, Math.max(0, Math.min(3, weeks)) as Wash];
    }),
  );
}

/**
 * Each seat's data-wash as `/` must carry it, from the seats `/` shows (`seats`, seat to
 * data-sprint, null for an original plank: e2e/live-layer.ts's Layer) and the pencil's seat: a
 * merged sprint's plank its sprint's wash; the pencil's and an original plank none (null).
 */
export function seatWashes(
  seats: Record<string, string | null>,
  pencilSeat: string | null,
  last: Last = null,
  retros: readonly Retro[] = MERGED,
): Record<string, Wash | null> {
  const washes = washesOf(retros, last);
  return Object.fromEntries(
    Object.entries(seats).map(([seat, sprint]) => [
      seat,
      seat === pencilSeat || sprint === null
        ? null
        : (washes.get(Number(sprint)) ?? null),
    ]),
  );
}

/** Each seat's data-wash on the default server: SEATED's planks, no pencil. */
export const homeWashes = () =>
  seatWashes(
    Object.fromEntries(
      PLANK_IDS.map((id) => [
        id,
        SEATED[id] === undefined ? null : String(SEATED[id]),
      ]),
    ),
    null,
  );

/** A key row's swatches by the oracle: the washes its planks aboard hold, newest first, and whether it is a "none merged" row. */
export type RowSwatches = { washes: Wash[]; none: boolean };

/**
 * The key's swatches, row by row as shipOf gives the rows (newest first): a row's planks are the
 * planks aboard (the pencil's taken out) whose key time (a record's mergedAt, else the feed's
 * `last`) falls in its weeks, from its oldest Monday to the next newer row's; their washes by
 * the same times (washesOf). A row with no merge is "none merged", with the dashed swatch. A row whose
 * merges are all off the hull ("0 of M") holds no wash.
 */
export function keySwatches(
  retros: readonly Retro[] = MERGED,
  last: Last = null,
  pencil: Pencil = null,
): RowSwatches[] {
  const ship = shipOf(retros, last, pencil);
  const washes = washesOf(retros, last);
  const at = new Map(strokesOf(retros, last).map((s) => [s.sprint, s.at]));
  const aboard = [...ship.aboard.values()];
  return ship.rows.map((row, i) => {
    const upper = i === 0 ? Number.POSITIVE_INFINITY : ship.rows[i - 1]?.from;
    const inRow = aboard.filter((n) => {
      const t = at.get(n);
      if (t === null || t === undefined || upper === undefined) return false;
      const monday = mondayOf(t);
      return monday >= row.from && monday < upper;
    });
    return {
      washes: [...new Set(inRow.map((n) => washes.get(n) ?? 0))].sort(
        (a, b) => a - b,
      ),
      none: row.merged === 0,
    };
  });
}

// ---------------------------------------------------------------------------------------------
// Colour

const toLinear = (c: number) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (l: number) => {
  const s = l <= 0.0031308 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, s)) * 255);
};

/** `a` with `share` of `b`, mixed in linear light (srgb-linear), to 8 bits. */
const mixLinear = (a: Rgb, b: Rgb, share: number): Rgb =>
  a.map((c, i) =>
    fromLinear((1 - share) * toLinear(c) + share * toLinear(b[i] ?? 0)),
  ) as Rgb;

/**
 * The light washes (Iris's call 4): 0 --card; 1 --card-old; 2 --card-old with 18 % --foreground,
 * mixed in linear light; 3 the same with 36 % (28 % until sprint 122: washes 2 and 3 rendered
 * 0.035 L apart, which next week's records broke, .crew/sprint/121/decisions.md 23).
 */
export const lightWashes = (
  card: Rgb,
  cardOld: Rgb,
  ink: Rgb,
): Record<Wash, Rgb> => ({
  0: card,
  1: cardOld,
  2: mixLinear(cardOld, ink, 0.18),
  3: mixLinear(cardOld, ink, 0.36),
});

/** OKLab L of an sRGB colour, 0 to 1. */
export function oklabL([r, g, b]: Rgb) {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(
    0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb,
  );
  const m = Math.cbrt(
    0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb,
  );
  const s = Math.cbrt(
    0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb,
  );
  return 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
}

/** WCAG relative luminance of an sRGB colour. */
const relativeLuminance = ([r, g, b]: Rgb) =>
  0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

/** Two colours within `levels` on every channel. */
export const near = (a: Rgb | null, b: Rgb | null, levels = 1) =>
  Boolean(a && b && a.every((v, i) => Math.abs(v - (b[i] ?? -999)) <= levels));

const rgbOf = (value: string): Rgb | null => {
  const m = value.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
};

// ---------------------------------------------------------------------------------------------
// The page's reads

/** Tokens as the page resolves them where `within` is (default the body), as rgb triples. */
export function tokenColors(
  page: Page,
  names: readonly string[],
  within = "body",
) {
  return page
    .evaluate(
      ({ names, within }) => {
        const host = document.querySelector(within) ?? document.body;
        const probe = document.createElement("span");
        host.append(probe);
        const out = Object.fromEntries(
          names.map((name) => {
            probe.style.color = `var(${name})`;
            return [name, getComputedStyle(probe).color];
          }),
        );
        probe.remove();
        return out;
      },
      { names: [...names], within },
    )
    .then((raw) =>
      Object.fromEntries(
        Object.entries(raw).map(([name, value]) => [name, rgbOf(value)]),
      ),
    );
}

/** The four wash tokens as the page resolves them. */
export async function washTokens(page: Page) {
  const read = await tokenColors(
    page,
    WASHES.map((w) => `--wash-${w}`),
  );
  return Object.fromEntries(
    WASHES.map((w) => [w, read[`--wash-${w}`] ?? null]),
  ) as Record<Wash, Rgb | null>;
}

/** One `path[data-plank]` in `/`'s drawings: its seat, hooks, classes and computed fill. */
export type PlankRead = {
  drawing: string;
  seat: string;
  sprint: string | null;
  wash: string | null;
  seated: boolean;
  shown: boolean;
  fill: Rgb | null;
  fillRaw: string;
};

/** Every `path[data-plank]` in main > [data-plan]'s two drawings (.plan-wide, .plan-narrow). */
export function planksRead(page: Page) {
  return page
    .evaluate(() =>
      [
        ...document.querySelectorAll(
          "main > [data-plan] :is(.plan-wide, .plan-narrow) path[data-plank]",
        ),
      ].map((p) => ({
        drawing: p.closest(".plan-wide") ? "wide" : "narrow",
        seat: p.getAttribute("data-plank") ?? "",
        sprint: p.getAttribute("data-sprint"),
        wash: p.getAttribute("data-wash"),
        seated: p.classList.contains("plank-seated"),
        shown: p.getClientRects().length > 0,
        fillRaw: getComputedStyle(p).fill,
      })),
    )
    .then((list) =>
      list.map((p): PlankRead => ({ ...p, fill: rgbOf(p.fillRaw) })),
    );
}

/** A swatch in a key row, as the page draws it. */
export type SwatchRead = {
  wash: string | null;
  none: boolean;
  className: string;
  hidden: boolean;
  text: string;
  focusable: boolean;
  box: { width: number; height: number };
  background: Rgb | null;
  backgroundRaw: string;
  borderStyle: string;
  border: Rgb | null;
};

/**
 * The shown [data-ship-key]'s rows: each [data-week] row's `.swatch` elements in DOM order, the
 * pencil row's, and --muted resolved in the key.
 */
export function swatchesRead(page: Page) {
  return page
    .evaluate(() => {
      const keys = [...document.querySelectorAll("[data-ship-key]")];
      const key = keys.find((k) => k.getClientRects().length > 0) ?? keys[0];
      const read = (el: Element) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const focusable =
          (el as HTMLElement).tabIndex >= 0 ||
          Boolean(el.querySelector("a[href], button, input, [tabindex]"));
        return {
          wash: el.getAttribute("data-wash"),
          none: el.classList.contains("swatch-none"),
          className: el.getAttribute("class") ?? "",
          hidden: Boolean(el.closest('[aria-hidden="true"]')),
          text: (el.textContent ?? "").trim(),
          focusable,
          box: { width: r.width, height: r.height },
          backgroundRaw: cs.backgroundColor,
          borderStyle: cs.borderTopStyle,
          borderRaw: cs.borderTopColor,
        };
      };
      const probe = document.createElement("span");
      probe.style.color = "var(--muted)";
      key?.append(probe);
      const muted = probe.isConnected ? getComputedStyle(probe).color : "";
      probe.remove();
      return {
        found: Boolean(key),
        rows: [...(key?.querySelectorAll("[data-week]") ?? [])].map((row) =>
          [...row.querySelectorAll(".swatch")].map(read),
        ),
        pencil: [...(key?.querySelectorAll("[data-pencil] .swatch") ?? [])].map(
          read,
        ),
        muted,
      };
    })
    .then((read) => {
      const swatch = (s: (typeof read.rows)[number][number]): SwatchRead => ({
        wash: s.wash,
        none: s.none,
        className: s.className,
        hidden: s.hidden,
        text: s.text,
        focusable: s.focusable,
        box: s.box,
        background: rgbOf(s.backgroundRaw),
        backgroundRaw: s.backgroundRaw,
        borderStyle: s.borderStyle,
        border: rgbOf(s.borderRaw),
      });
      return {
        found: read.found,
        rows: read.rows.map((row) => row.map(swatch)),
        pencil: read.pencil.map(swatch),
        muted: rgbOf(read.muted),
      };
    });
}

// ---------------------------------------------------------------------------------------------
// The plank map: which of the 3D's pixels are which plank's, at rest

/**
 * The map's passes. Each pass loads `/` in Full with every seated plank's data-wash rewritten to
 * one base-3 digit of its code (its index in PLANK_IDS plus 1) and the washes 0, 1 and 2 painted
 * red, green and blue, which the chunk takes as its albedo (interface.md: it reads each plank's
 * data-wash and the computed --wash-n tokens); three passes tell 26 codes apart. A plank that
 * carries no data-wash keeps its own face and is in no pass, so on a build without the hook the
 * map is empty.
 */
const PASSES = 3;
const PAINT = ["#ff0000", "#00ff00", "#0000ff"];

function paintPass({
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
    const style = document.createElement("style");
    style.textContent = `:root { ${paint.map((c, i) => `--wash-${i}: ${c} !important;`).join(" ")} }`;
    document.head.append(style);
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", apply, { once: true });
  else apply();
}

/** The map at a window: each pixel of `clip` (viewport px at DPR 1) a PLANK_IDS index or -1, inset 1 px from every seam. */
export type PlankMap = {
  clip: { x: number; y: number; width: number; height: number };
  index: Int16Array;
  /** Pixels per seat after the inset. */
  counts: Record<string, number>;
  /** The passes' rest states, for the note. */
  states: string[];
};

/** The canvas alone over nothing, as model.ts's modelCoverage shoots it, in a clip. */
async function canvasAlone(page: Page, clip: PlankMap["clip"]) {
  const handle = await page.addStyleTag({
    content: `html, body, body * { visibility: hidden !important; background: transparent !important; box-shadow: none !important; text-shadow: none !important; }
${CANVAS}, ${CANVAS} * { visibility: visible !important; }`,
  });
  const png = await page.screenshot({ clip, omitBackground: true });
  await handle.evaluate((style) => (style as Element).remove());
  return decodePng(png);
}

/** The canvas's box at the window, whole px, cut to the viewport. */
async function canvasClip(page: Page) {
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
  if (!read) return null;
  const w = whole(read.box);
  const x = Math.max(0, w.x);
  const y = Math.max(0, w.y);
  const width = Math.min(read.vw, w.x + w.width) - x;
  const height = Math.min(read.vh, w.y + w.height) - y;
  return width > 0 && height > 0 ? { x, y, width, height } : null;
}

/** A pixel's base-3 digit in a pass: the dominant channel by 48 levels, opaque, else -1. */
function digitAt(image: Image, i: number) {
  const k = i * 4;
  if ((image.data[k + 3] ?? 0) < 250) return -1;
  const c = [
    image.data[k] ?? 0,
    image.data[k + 1] ?? 0,
    image.data[k + 2] ?? 0,
  ];
  const top = Math.max(...c);
  const at = c.indexOf(top);
  const second = Math.max(...c.filter((_, j) => j !== at));
  return top - second >= 48 ? at : -1;
}

/**
 * The plank map at `width` x `height` in `scheme` (the geometry is the scheme's either way): three
 * Full loads to rest in a tab whose replay played, each pass's canvas shot alone, each pixel's code read from its digits, then
 * every pixel whose 8 neighbours don't all hold its plank dropped (the 1 px inset from its seams).
 */
export async function plankMap(
  browser: Browser,
  width: number,
  height: number,
  scheme: "light" | "dark" = "light",
): Promise<PlankMap | null> {
  const ids = [...PLANK_IDS];
  const images: Image[] = [];
  const states: string[] = [];
  let clip: PlankMap["clip"] | null = null;
  for (let pass = 0; pass < PASSES; pass++) {
    const digits = Object.fromEntries(
      ids.map((id, i) => [id, Math.floor((i + 1) / 3 ** pass) % 3]),
    );
    const run = await openModel(browser, { width, height, scheme });
    try {
      // The settled hull after a played replay (sprint 107): an open that replays rewinds each
      // replayed seat to its leaving plank, unpainted, and an unseen one ends rimmed, so a map read
      // at REST on / measured 1 plank of 22 at 390 x 664.
      await run.context.addInitScript(playedThisVisit);
      await run.context.addInitScript(paintPass, { digits, paint: PAINT });
      await run.goto();
      states.push(await run.waitFor(REST, FIRST));
      // Since sprint 129 (Ld) a played tab arrives with a 240 ms fade: shot at rest it read the
      // canvas at opacity 0 (4 of 4 on 064be9a), and B1.8's E11 map once skipped all 22 planks.
      await arrived(run.page);
      clip ??= await canvasClip(run.page);
      if (!clip) return null;
      images.push(await canvasAlone(run.page, clip));
    } finally {
      await run.close();
    }
  }
  if (!clip) return null;
  const n = clip.width * clip.height;
  const raw = new Int16Array(n).fill(-1);
  for (let i = 0; i < n; i++) {
    let code = 0;
    let ok = true;
    for (let pass = 0; pass < PASSES && ok; pass++) {
      const image = images[pass];
      const d = image ? digitAt(image, i) : -1;
      if (d < 0) ok = false;
      else code += d * 3 ** pass;
    }
    if (ok && code >= 1 && code <= ids.length) raw[i] = code - 1;
  }
  const index = new Int16Array(n).fill(-1);
  const counts: Record<string, number> = {};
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
      const seat = ids[own] ?? "";
      counts[seat] = (counts[seat] ?? 0) + 1;
    }
  return { clip, index, counts, states };
}

/**
 * The median the gate and the key's swatches share (.crew/sprint/122/contract.md, item 2): index
 * ⌊n / 2⌋ of the list sorted ascending, so the lighter of a two-plank week's L, and the middle of
 * an odd count.
 */
const median = (list: number[]) => {
  const sorted = [...list].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? Number.NaN;
};

/** A plank measured on a view: its OKLab L and relative luminance, each the median of its mapped pixels. */
export type Measured = { seat: string; pixels: number; L: number; Y: number };

/**
 * Each mapped plank's median OKLab L and luminance on `view` (a viewport screenshot at DPR 1), from
 * the map's pixels `keep` holds (all of them without it).
 */
export function measurePlanks(
  map: PlankMap,
  view: Image,
  keep?: Uint8Array,
): Measured[] {
  const ids = [...PLANK_IDS];
  const Ls = ids.map(() => [] as number[]);
  const Ys = ids.map(() => [] as number[]);
  for (let y = 0; y < map.clip.height; y++)
    for (let x = 0; x < map.clip.width; x++) {
      const own = map.index[y * map.clip.width + x] ?? -1;
      if (own < 0 || (keep && !keep[y * map.clip.width + x])) continue;
      const k = ((map.clip.y + y) * view.width + (map.clip.x + x)) * 4;
      const rgb: Rgb = [
        view.data[k] ?? 0,
        view.data[k + 1] ?? 0,
        view.data[k + 2] ?? 0,
      ];
      Ls[own]?.push(oklabL(rgb));
      Ys[own]?.push(relativeLuminance(rgb));
    }
  return ids.flatMap((seat, i) =>
    (Ls[i]?.length ?? 0) > 0
      ? [
          {
            seat,
            pixels: Ls[i]?.length ?? 0,
            L: median(Ls[i] ?? []),
            Y: median(Ys[i] ?? []),
          },
        ]
      : [],
  );
}

/** The gate's read (contract, "The gate"): each wash's swatch, spread and gap, and the planks off their swatch. */
export type Gate = {
  /** Each present wash: its planks measured, its swatch (their median L), spread (max - min) and the gap to its nearest present neighbour wash's swatch. */
  washes: {
    wash: Wash;
    planks: number;
    swatch: number;
    spread: number;
    gap: number;
    Y: number;
  }[];
  /** "seat (wash n): L against its swatch S" for each plank more than 0.03 off. */
  off: string[];
  /** The newest present wash's swatch is the lightest. */
  newestLightest: boolean;
  /** Seats the oracle washes that the inset map left no pixel of. */
  skipped: string[];
};

/** The gate over `measured`, with each seat's wash from `washOf` (seats it gives null are left out). */
export function gateOf(
  measured: Measured[],
  washOf: Record<string, Wash | null>,
): Gate {
  const byWash = new Map<Wash, Measured[]>();
  for (const m of measured) {
    const wash = washOf[m.seat];
    if (wash === null || wash === undefined) continue;
    byWash.set(wash, [...(byWash.get(wash) ?? []), m]);
  }
  const present = [...byWash.keys()].sort((a, b) => a - b);
  const swatch = new Map(
    present.map((w) => [w, median((byWash.get(w) ?? []).map((m) => m.L))]),
  );
  const washes = present.map((wash, i) => {
    const list = byWash.get(wash) ?? [];
    const Ls = list.map((m) => m.L);
    const s = swatch.get(wash) ?? Number.NaN;
    const neighbours = [present[i - 1], present[i + 1]].flatMap((w) =>
      w === undefined ? [] : [Math.abs((swatch.get(w) ?? Number.NaN) - s)],
    );
    return {
      wash,
      planks: list.length,
      swatch: s,
      spread: Math.max(...Ls) - Math.min(...Ls),
      gap:
        neighbours.length > 0
          ? Math.min(...neighbours)
          : Number.POSITIVE_INFINITY,
      Y: median(list.map((m) => m.Y)),
    };
  });
  const off = measured.flatMap((m) => {
    const wash = washOf[m.seat];
    if (wash === null || wash === undefined) return [];
    const s = swatch.get(wash) ?? Number.NaN;
    return Math.abs(m.L - s) <= 0.03
      ? []
      : [`${m.seat} (wash ${wash}): ${m.L.toFixed(3)} against ${s.toFixed(3)}`];
  });
  const newest = present[0];
  const newestLightest =
    newest !== undefined &&
    present.every(
      (w) => w === newest || (swatch.get(w) ?? 1) < (swatch.get(newest) ?? 0),
    );
  const seen = new Set(measured.map((m) => m.seat));
  const skipped = Object.entries(washOf)
    .filter(([seat, wash]) => wash !== null && !seen.has(seat))
    .map(([seat]) => seat);
  return { washes, off, newestLightest, skipped };
}

// ---------------------------------------------------------------------------------------------
// The wash's markup as served (E16)

/**
 * Eb's added markup in a served document (`html`, the raw response), read through DOMParser so
 * nothing runs: each ` data-wash="n"` attribute in the drawings (on a plank's path, and since
 * Forge's 282b4b9 on a seated plank's number span) and each key swatch (`.swatch[data-wash]`,
 * `.swatch-none`) whole, and their RSC copies: each swatch's element and each other element's
 * `"data-wash"` prop (React writes it a bare number) with its comma. The pencil's hatch swatch is
 * Ea's.
 */
export async function washMarkup(page: Page, html: string) {
  const parts = await page.evaluate((html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const planks = [
      ...doc.querySelectorAll("[data-plan] path[data-plank][data-wash]"),
    ];
    const spans = [
      ...doc.querySelectorAll("[data-plan] span[data-wash]:not(.swatch)"),
    ];
    const swatches = [
      ...doc.querySelectorAll(
        "[data-ship-key] .swatch[data-wash], [data-ship-key] .swatch-none",
      ),
    ];
    return {
      planks: planks.map((p) => ` data-wash="${p.getAttribute("data-wash")}"`),
      spans: spans.map((p) => ` data-wash="${p.getAttribute("data-wash")}"`),
      swatches: swatches.map((el) => el.outerHTML),
    };
  }, html);
  const flight = flightOf(html);
  const rscSwatches = [
    ...new Set([
      ...flightElements(flight, '"data-wash"').filter(
        (e) => e.startsWith('["$","span"') && /"className":"swatch/.test(e),
      ),
      ...flightElements(flight, "swatch-none"),
    ]),
  ];
  const rest = rscSwatches.reduce((left, el) => left.replace(el, ""), flight);
  // React writes a number prop bare ("data-wash":0) and a string one quoted.
  const rscProps = [...rest.matchAll(/"data-wash":(?:"[^"]*"|\d+),?/g)].map(
    (m) => m[0],
  );
  const served = [
    ...parts.planks,
    ...parts.spans,
    ...parts.swatches,
    ...rscSwatches,
    ...rscProps,
  ].join("");
  return {
    counts: {
      planks: parts.planks.length,
      spans: parts.spans.length,
      swatches: parts.swatches.length,
      rscSwatches: rscSwatches.length,
      rscProps: rscProps.length,
    },
    raw: Buffer.byteLength(served),
    gzip: gzipSync(served).length,
  };
}
