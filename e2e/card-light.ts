import type { Page } from "@playwright/test";
import { CANVAS } from "./model";
import { decodePng, type Image } from "./pixels";
import type { Measured, PlankMap, Wash } from "./wash";

// Sprint 128, Lc, the card in light (.crew/sprint/128/contract.md, checks 1 to 7; the values and
// the reads are Iris's, .crew/sprint/128/direction.md, "What a check should hold"). The reads here
// measure what they find and assert nothing; e2e/card-light.spec.ts asserts. Every read is of `/`
// at rest in Full, shot three ways in one page: the canvas alone over nothing (the seams, with the
// lettering out of the way), the page as shown, and the page with the canvas hidden (the film the
// shadow lies on, so the construction lines cancel, Iris's method).

export type Scheme = "light" | "dark";

/** A window Iris read: its shade length in CSS px (`shade(w)`, before the 0.35 cap) and its lap. */
export type LightWindow = {
  width: number;
  height: number;
  dpr: number;
  shade: number;
  /** The lap's depth under the seam's ink, CSS px, light and dark (the table's 390 and 1440 rows). */
  lap: Record<Scheme, number>;
};

export const LIGHT_WINDOWS: readonly LightWindow[] = [
  { width: 1440, height: 900, dpr: 1, shade: 10, lap: { light: 1.2, dark: 1 } },
  {
    width: 1366,
    height: 625,
    dpr: 1,
    shade: 6.9,
    lap: { light: 1.2, dark: 1 },
  },
  {
    width: 1024,
    height: 768,
    dpr: 1,
    shade: 6.3,
    lap: { light: 1.2, dark: 1 },
  },
  { width: 390, height: 664, dpr: 2, shade: 4, lap: { light: 1, dark: 0.75 } },
];

/**
 * Iris's tolerances (direction.md, reads 1 to 4, as she amended read 1 on bf1eb95's reads, her
 * message to Probe in sprint 128: a ratio can't hold for a lift toward white across washes). The
 * lap is the share of the headroom it closes toward the lamp: (Y_lap - Y_face) / (Y_lamp - Y_face),
 * the lamp white in light and #fff4e7 (Y 0.918) in dark, on washes 1 to 3 in both schemes.
 */
const LAMP_Y: Record<Scheme, number> = { light: 1, dark: 0.918 };
export const LAP_RANGE: Record<Scheme, [number, number]> = {
  light: [0.2, 0.55],
  dark: [0.02, 0.12],
};
export const PEAK_RANGE: Record<Scheme, [number, number]> = {
  light: [0.75, 0.85],
  dark: [0.53, 0.67],
};
/** The run over shade(w): from 768, and at 390 (one device row is an eighth of a 4 px run). */
export const RUN_RANGE: [number, number] = [0.6, 1.0];
export const RUN_RANGE_PHONE: [number, number] = [0.6, 1.3];
/** Read 2: the lap row at most this share of the seam ink's Y in dark. */
export const LAP_UNDER_INK = 0.5;
/** The shade is never more than this share of the plank's own face depth. */
const SHADE_CAP = 0.35;
/** The film shadow's peak cover (unchanged): 18 % ink in light, 60 % black in dark. */
export const SHADOW_PEAK: Record<Scheme, number> = { light: 0.18, dark: 0.6 };
/** No cover: Iris's 0.005, or one level of the film where a level is more (dark: 1 / 23). */
export const NO_COVER = 0.005;
/** The most of the drawing's film CL3 may leave out as the 3D's leaders' ink (Lens on fc86fcf). */
export const LED_MOST = 0.03;
/** The most the cover may change between adjacent CSS px outside the hull (or one level). */
export const COVER_STEP = 0.03;

/** The lift of a plank id, k in "k.j". */
const liftOf = (seat: string) => Number(seat.split(".")[0]);

const toLinear = (c: number) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

/** WCAG relative luminance of the pixel at (x, y). */
function lumAt(image: Image, x: number, y: number) {
  const k = (y * image.width + x) * 4;
  return (
    0.2126 * toLinear(image.data[k] ?? 0) +
    0.7152 * toLinear(image.data[k + 1] ?? 0) +
    0.0722 * toLinear(image.data[k + 2] ?? 0)
  );
}

/**
 * One 8-bit level of a grey whose luminance is `Y`: the read's own grain. A dark wash's face sits
 * where one level on every channel is more than 2 % of it (wash 1 in dark, Y 0.110: 85,96,101 to
 * 84,95,101 is 2.1 %), so a face drifting a level over its depth never came "within 2 %" and the
 * run read 11 px for 6 (2.1 at 1024 x 768, .crew/sprint/130/, fix round 1).
 */
function levelAt(Y: number) {
  let v = 0;
  while (v < 254 && toLinear(v + 1) <= Y) v++;
  return toLinear(v + 1) - toLinear(v);
}

const rgbAt = (image: Image, x: number, y: number) => {
  const k = (y * image.width + x) * 4;
  return [
    image.data[k] ?? 0,
    image.data[k + 1] ?? 0,
    image.data[k + 2] ?? 0,
    image.data[k + 3] ?? 0,
  ];
};

const median = (list: number[]) => {
  const sorted = [...list].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? Number.NaN;
};

/** The three shots of one page at rest, each the whole viewport at the window's DPR. */
export type Shots = {
  /** The canvas alone over nothing: hull pixels opaque, the film shadow partly so. */
  canvas: Image;
  shown: Image;
  /** The page with `[data-model] canvas` set to visibility: hidden. */
  hidden: Image;
  /**
   * The page with the 3D's leaders and dots (`.model-leaders`) hidden: where it differs from
   * `shown` is their ink. A leader is lettering drawn on the film, never shadow: a phone pocket's
   * flat leader runs on the film under the hull (sprint 126, direction.md 3), and 130's to 5.0's
   * pocket at 390 crossed the shadow, its fringe read as an edge in it (.crew/sprint/130/).
   */
  bare: Image;
  /** Boxes in CSS px: [left, top, right, bottom]. */
  boxes: {
    plan: number[] | null;
    key: number[][];
    lettering: number[][];
  };
  /** The film's colour (the body's background) and the ink, as the page computes them. */
  film: number[];
  ink: number[];
};

/** The three shots and the boxes, with nothing moved between them. */
export async function shoot(page: Page): Promise<Shots> {
  const read = await page.evaluate(() => {
    const r = (el: Element | null) => {
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return b.width > 0 && b.height > 0
        ? [b.left, b.top, b.right, b.bottom]
        : null;
    };
    const key = [
      "main [data-ship-key] .band-caption",
      "main [data-ship-key] .band-head",
      "main [data-ship-key] .band-weeks",
    ].flatMap((css) => {
      const box = r(document.querySelector(css));
      return box ? [box] : [];
    });
    // Every shown box over the drawing that paints its own fill (the numbers' chips, the makers,
    // the keel's chip, which Iris keeps as a label on the paper; since Vb, rule 1's words):
    // a fill over the film is no shadow, so the cover's steps are read around them.
    const plan = document.querySelector("main > [data-plan]");
    const lettering = [
      ...document.querySelectorAll(
        "main > [data-plan] *, main [data-keel-words], main [data-keel-words] *",
      ),
    ].flatMap((el) => {
      const cs = getComputedStyle(el);
      const filled =
        cs.backgroundColor !== "rgba(0, 0, 0, 0)" ||
        el.matches("[data-n], [data-n] *") ||
        (el.textContent?.trim() && el.children.length === 0);
      if (!filled || el.closest("svg") || el.matches("canvas")) return [];
      return [...el.getClientRects()].map((b) => [
        b.left,
        b.top,
        b.right,
        b.bottom,
      ]);
    });
    const rgb = (value: string) =>
      (value.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
    const probe = document.createElement("i");
    probe.style.color = "var(--foreground)";
    document.body.append(probe);
    const ink = rgb(getComputedStyle(probe).color);
    probe.remove();
    return {
      plan: r(plan),
      key,
      lettering,
      film: rgb(getComputedStyle(document.body).backgroundColor),
      ink,
    };
  });
  const shown = decodePng(await page.screenshot());
  const unled = await page.addStyleTag({
    content: ".model-leaders { visibility: hidden !important; }",
  });
  const bare = decodePng(await page.screenshot());
  await unled.evaluate((style) => (style as Element).remove());
  const hide = await page.addStyleTag({
    content: `${CANVAS} { visibility: hidden !important; }`,
  });
  const hidden = decodePng(await page.screenshot());
  await hide.evaluate((style) => (style as Element).remove());
  const only = await page.addStyleTag({
    content: `html, body, body * { visibility: hidden !important; background: transparent !important; box-shadow: none !important; text-shadow: none !important; }
${CANVAS}, ${CANVAS} * { visibility: visible !important; }`,
  });
  const canvas = decodePng(await page.screenshot({ omitBackground: true }));
  await only.evaluate((style) => (style as Element).remove());
  return {
    canvas,
    shown,
    hidden,
    bare,
    boxes: { plan: read.plan, key: read.key, lettering: read.lettering },
    film: read.film,
    ink: read.ink,
  };
}

// ---------------------------------------------------------------------------------------------
// The seams (direction reads 1 to 5)

/** One column's read of a top seam, in device px of the shots, Y as relative luminance. */
export type SeamRead = {
  seat: string;
  lift: number;
  /** The column, CSS px from the viewport's left. */
  x: number;
  inkRow: number;
  inkY: number;
  face: number;
  /** The brightest row in the first lap + 1 px under the ink, over the face. */
  lap: number;
  /** That row's share of the face's headroom to the lamp. */
  headroom: number;
  /** The darkest row within 3 px under the lap, over the face. */
  peak: number;
  /** From the lap's row to the first row within 2 % of the face (or one level, `levelAt`), over shade(w). */
  run: number;
  /** shade(w) here: the window's, or 0.35 x the face depth if less (CSS px). */
  shade: number;
  depth: number;
};

/** A run of one plank's map pixels down one map column (CSS rows of the clip). */
type Segment = { own: number; top: number; bottom: number };

function segmentsOf(map: PlankMap, cx: number) {
  const { width, height } = map.clip;
  const list: Segment[] = [];
  for (let cy = 0; cy < height; cy++) {
    const own = map.index[cy * width + cx] ?? -1;
    if (own < 0) continue;
    const last = list.at(-1);
    if (last && last.own === own && last.bottom === cy - 1) last.bottom = cy;
    else list.push({ own, top: cy, bottom: cy });
  }
  return list;
}

/** The segment just above `i` within `gap` rows, if any. */
const above = (list: Segment[], i: number, gap: number) => {
  const s = list[i];
  const prev = list[i - 1];
  return s && prev && s.top - prev.bottom - 1 <= gap ? prev : null;
};

/** The seam's gap in the map: the 1 px inset either side and the ink between. */
const SEAM_GAP = 4;

/** The seam's slope (rows per column) at map column `cx`: where `up`'s plank ends 3 columns either side. */
function slopeAt(map: PlankMap, cx: number, up: Segment) {
  const { width, height } = map.clip;
  const foot = (x: number) => {
    if (x < 0 || x >= width) return null;
    for (
      let cy = Math.min(height - 2, up.bottom + 8);
      cy >= Math.max(0, up.bottom - 8);
      cy--
    )
      if ((map.index[cy * width + x] ?? -1) === up.own) return cy;
    return null;
  };
  const [a, b] = [foot(cx - 3), foot(cx + 3)];
  return a === null || b === null ? Number.POSITIVE_INFINITY : (b - a) / 6;
}

/** The steepest seam a column reads as Iris does: down a column is across the seam within 3 %. */
const FLAT_SEAM = 0.25;

/**
 * Every top seam of lifts 1 to 6 the map shows, read down columns every `step` CSS px: where a
 * plank's map run has a plank of the lift above it within the seam's gap, at least 3 x shade(w)
 * deep (direction, "How to read a seam").
 */
export function seamReads(
  shots: Shots,
  map: PlankMap,
  seats: readonly string[],
  win: LightWindow,
  scheme: Scheme,
  step = 2,
): SeamRead[] {
  const image = shots.canvas;
  const { dpr } = win;
  const lap = win.lap[scheme];
  const reads: SeamRead[] = [];
  for (let cx = 1; cx < map.clip.width - 1; cx += step) {
    const list = segmentsOf(map, cx);
    const X = Math.round((map.clip.x + cx + 0.5) * dpr);
    if (X < 0 || X >= image.width) continue;
    for (let i = 0; i < list.length; i++) {
      const s = list[i] as Segment;
      const up = above(list, i, SEAM_GAP);
      const seat = seats[s.own] ?? "";
      const k = liftOf(seat);
      if (!up || k < 1 || liftOf(seats[up.own] ?? "") !== k - 1) continue;
      if (Math.abs(slopeAt(map, cx, up)) > FLAT_SEAM) continue;
      const depth = s.bottom - s.top + 2;
      const shade = Math.min(win.shade, SHADE_CAP * depth);
      if (depth < 3 * shade) continue;
      const Y = (row: number) => lumAt(image, X, row);
      const opaque = (row: number) =>
        (image.data[(row * image.width + X) * 4 + 3] ?? 0) >= 250;
      // The seam's ink: the darkest (light) or lightest (dark) row across the gap.
      const from = Math.floor((map.clip.y + up.bottom) * dpr);
      const to = Math.ceil((map.clip.y + s.top + 1) * dpr);
      let inkRow = from;
      for (let r = from; r <= to; r++)
        if (scheme === "light" ? Y(r) < Y(inkRow) : Y(r) > Y(inkRow))
          inkRow = r;
      const faceStart = inkRow + Math.ceil((lap + shade + 2) * dpr);
      const faceEnd = Math.floor((map.clip.y + s.bottom + 1.5 - 3) * dpr);
      if (faceEnd - faceStart < 2 * dpr) continue;
      let ok = true;
      for (let r = inkRow; r <= faceEnd && ok; r++) ok = opaque(r);
      if (!ok) continue;
      const face = median(
        Array.from({ length: faceEnd - faceStart + 1 }, (_, j) =>
          Y(faceStart + j),
        ),
      );
      // The ink's own rows: past halfway from the face's Y to the ink's, the line still (its
      // multisampled edge), so the lap is read from the first row back on the face's side.
      const half = (Y(inkRow) + face) / 2;
      const inInk = (r: number) =>
        scheme === "light" ? Y(r) < half : Y(r) > half;
      let after = inkRow + 1;
      while (after < faceStart && inInk(after)) after++;
      let lapRow = after;
      for (let r = after; r < after + Math.ceil((lap + 1) * dpr); r++)
        if (Y(r) > Y(lapRow)) lapRow = r;
      let peakRow = lapRow + 1;
      for (let r = lapRow + 1; r <= lapRow + Math.round(3 * dpr); r++)
        if (Y(r) < Y(peakRow)) peakRow = r;
      let end = peakRow;
      const near = Math.max(0.02 * face, levelAt(face));
      while (end < faceEnd && Math.abs(Y(end) - face) > near) end++;
      reads.push({
        seat,
        lift: k,
        x: map.clip.x + cx + 0.5,
        inkRow,
        inkY: Y(inkRow),
        face,
        lap: Y(lapRow) / face,
        headroom: (Y(lapRow) - face) / (LAMP_Y[scheme] - face),
        peak: Y(peakRow) / face,
        run: (end - lapRow) / dpr / shade,
        shade,
        depth,
      });
    }
  }
  return reads;
}

/** A seat's seam read: the medians of its columns. */
export type SeatSeam = {
  seat: string;
  wash: Wash | null;
  columns: number;
  lap: number;
  headroom: number;
  peak: number;
  run: number;
  face: number;
  /** The lap row over the seam ink's Y (dark: at most 0.5). */
  lapOverInk: number;
};

export function bySeat(
  reads: readonly SeamRead[],
  washes: Record<string, Wash | null>,
): SeatSeam[] {
  const seats = [...new Set(reads.map((r) => r.seat))].sort();
  return seats.map((seat) => {
    const own = reads.filter((r) => r.seat === seat);
    return {
      seat,
      wash: washes[seat] ?? null,
      columns: own.length,
      lap: median(own.map((r) => r.lap)),
      headroom: median(own.map((r) => r.headroom)),
      peak: median(own.map((r) => r.peak)),
      run: median(own.map((r) => r.run)),
      face: median(own.map((r) => r.face)),
      lapOverInk: median(own.map((r) => (r.lap * r.face) / r.inkY)),
    };
  });
}

/** How far up a butt's or a tip's gap the walk to a lift's top edge looks, CSS px. */
const EDGE_REACH = 12;

/**
 * Direction read 5, within the frame: under a top seam of lifts 1 to 6 the light may fall only in
 * the lap + shade(w) + 2 px band under the lift's edge, and everywhere else a plank is untouched:
 * under the sheer, under a butt away from a top seam, and under any other edge from 1 px in. Read
 * as steps, since a face drifts a level or two over its depth: no row differs from the row
 * `span` CSS px below it by more than `levels` on any channel, to 3 px above the run's lower edge,
 * on map rows whose plank holds 2 px either side (so a steep butt's ink never counts). Returns the
 * runs that step, worst first, and how many runs were read.
 */
export function untouched(
  shots: Shots,
  map: PlankMap,
  seats: readonly string[],
  win: LightWindow,
  scheme: Scheme,
  levels = 2,
  span = 4,
  step = 2,
) {
  const image = shots.canvas;
  const { dpr } = win;
  const lap = win.lap[scheme];
  const { width: mw } = map.clip;
  const strays: {
    seat: string;
    x: number;
    y: number;
    off: number;
    edge: string;
    median: number;
  }[] = [];
  let runs = 0;
  for (let cx = 3; cx < mw - 3; cx += step) {
    const list = segmentsOf(map, cx);
    const X = Math.round((map.clip.x + cx + 0.5) * dpr);
    if (X < 0 || X >= image.width) continue;
    for (let i = 0; i < list.length; i++) {
      const s = list[i] as Segment;
      const seat = seats[s.own] ?? "";
      const k = liftOf(seat);
      // The lift's own top edge in this column: up through planks of the same lift (butts).
      let j = i;
      let up = above(list, j, EDGE_REACH);
      while (up && liftOf(seats[up.own] ?? "") === k) {
        j--;
        up = above(list, j, EDGE_REACH);
      }
      let topSeam =
        k >= 1 && up !== null && liftOf(seats[up.own] ?? "") === k - 1;
      // Where a butt of the lift above meets the seam, the map's inset leaves a gap past reach in
      // this column: the seam a few columns over is this one's.
      const head = list[j] as Segment;
      for (let dx = 1; !topSeam && k >= 1 && dx <= 6; dx++)
        for (const side of [-dx, dx]) {
          if (topSeam || cx + side < 0 || cx + side >= mw) continue;
          const near = segmentsOf(map, cx + side);
          const at = near.findIndex(
            (n) => n.own === head.own && Math.abs(n.top - head.top) <= 3 * dx,
          );
          const over = at < 0 ? null : above(near, at, SEAM_GAP);
          if (over && liftOf(seats[over.own] ?? "") === k - 1) {
            topSeam = true;
            up = over;
          }
        }
      const butt = j !== i;
      const edge = topSeam
        ? butt
          ? "under a butt, near a top seam"
          : "under a top seam"
        : butt
          ? "under a butt"
          : k === 0
            ? "under the sheer"
            : "under an open edge";
      // Down a column the band is longer than across the seam by the seam's slope.
      const slope = topSeam && up ? slopeAt(map, cx, up) : 0;
      if (!Number.isFinite(slope)) continue;
      const litEnd =
        topSeam && up
          ? Math.ceil(
              (map.clip.y +
                up.bottom +
                1 +
                (lap + win.shade + 2) * Math.hypot(1, slope)) *
                dpr,
            )
          : 0;
      const start = Math.max(litEnd, Math.ceil((map.clip.y + s.top + 1) * dpr));
      const end = Math.floor((map.clip.y + s.bottom + 1.5 - 3) * dpr);
      const gap = Math.round(span * dpr);
      if (end - start < gap) continue;
      const holds = (row: number) => {
        const cy = Math.floor(row / dpr) - map.clip.y;
        for (let dx = -2; dx <= 2; dx++)
          if ((map.index[cy * mw + cx + dx] ?? -1) !== s.own) return false;
        return (image.data[(row * image.width + X) * 4 + 3] ?? 0) >= 250;
      };
      let worst = 0;
      let at = start;
      const offs: number[] = [];
      for (let r = start; r + gap <= end; r++) {
        if (!holds(r) || !holds(r + gap)) continue;
        const a = rgbAt(image, X, r);
        const b = rgbAt(image, X, r + gap);
        const off = Math.max(
          ...[0, 1, 2].map((c) => Math.abs((a[c] ?? 0) - (b[c] ?? 0))),
        );
        offs.push(off);
        if (off > worst) {
          worst = off;
          at = r;
        }
      }
      if (offs.length === 0) continue;
      runs++;
      // Light is a step the face's own turn doesn't carry: the worst step past the run's median
      // step by more than `levels`. A face's diffuse turn steps alike down its run (sprint 132,
      // Pixel's read: 0.0's stern counter, 245 to 236 over 9 px on the lightest wash at 390 x 664,
      // DPR 2, 5 levels per 4 px, pixel-identical with the seam light off), where a lit line or its
      // shade steps in a few rows and the rest of the run holds.
      const median =
        [...offs].sort((p, q) => p - q)[Math.floor(offs.length / 2)] ?? 0;
      if (worst > levels && worst - median > levels)
        strays.push({
          seat,
          x: map.clip.x + cx + 0.5,
          y: at / dpr,
          off: worst,
          edge,
          median,
        });
    }
  }
  strays.sort((a, b) => b.off - a.off);
  return { runs, strays };
}

// ---------------------------------------------------------------------------------------------
// The film shadow (direction reads 10 to 13)

/** The shadow's cover at each device px, NaN where it isn't film or is under the hull (2 px out). */
export type Cover = {
  width: number;
  height: number;
  dpr: number;
  a: Float32Array;
  /** One level of the film, as cover: Iris's 0.005 can't be read finer than this. */
  level: number;
  /** The hull: opaque canvas pixels. */
  hull: Uint8Array;
  /**
   * The share of [data-plan]'s film pixels (off the hull and the boxes) left out as the 3D's
   * leaders' ink: a late repaint between `shown` and `bare` would drop more, shrinking the read.
   */
  led: number;
};

/**
 * Iris's cover: in light a = (hidden - shown) / (hidden - ink), in dark a = 1 - shown / hidden,
 * each on the mean of the three channels, read only where the hidden page is the film (within 12
 * levels of the body's background, so the construction lines and lettering drop out) and at least
 * 2 CSS px outside the hull, outside every filled box over the drawing and off the 3D's leaders' ink.
 */
export function coverOf(shots: Shots, scheme: Scheme, dpr: number): Cover {
  const { shown, hidden, canvas } = shots;
  const { width, height } = shown;
  const hull = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++)
    hull[i] = (canvas.data[i * 4 + 3] ?? 0) >= 250 ? 1 : 0;
  const near = dilate(hull, width, height, Math.ceil(2 * dpr));
  const boxes = new Uint8Array(width * height);
  for (const [l = 0, t = 0, r = 0, b = 0] of shots.boxes.lettering) {
    const pad = 2;
    for (
      let y = Math.max(0, Math.floor((t - pad) * dpr));
      y < Math.min(height, Math.ceil((b + pad) * dpr));
      y++
    )
      for (
        let x = Math.max(0, Math.floor((l - pad) * dpr));
        x < Math.min(width, Math.ceil((r + pad) * dpr));
        x++
      )
        boxes[y * width + x] = 1;
  }
  // The 3D's leaders and dots: every pixel their hiding changes, 2 CSS px round, as a box's pad.
  const led = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++)
    for (let c = 0; c < 3; c++)
      if (shots.shown.data[i * 4 + c] !== shots.bare.data[i * 4 + c]) {
        led[i] = 1;
        break;
      }
  const leaders = dilate(led, width, height, Math.ceil(2 * dpr));
  const film = shots.film;
  const filmMean = ((film[0] ?? 0) + (film[1] ?? 0) + (film[2] ?? 0)) / 3;
  const inkMean =
    ((shots.ink[0] ?? 0) + (shots.ink[1] ?? 0) + (shots.ink[2] ?? 0)) / 3;
  const denom = scheme === "light" ? filmMean - inkMean : filmMean;
  const a = new Float32Array(width * height).fill(Number.NaN);
  const [pl = 0, pt = 0, pr = 0, pb = 0] = shots.boxes.plan ?? [];
  let [area, dropped] = [0, 0];
  for (let i = 0; i < width * height; i++) {
    if (near[i] || boxes[i]) continue;
    const [x, y] = [(i % width) / dpr, Math.floor(i / width) / dpr];
    if (x >= pl && x < pr && y >= pt && y < pb) {
      area++;
      if (leaders[i]) dropped++;
    }
    if (leaders[i]) continue;
    const k = i * 4;
    const h = [
      hidden.data[k] ?? 0,
      hidden.data[k + 1] ?? 0,
      hidden.data[k + 2] ?? 0,
    ];
    if (h.some((v, c) => Math.abs(v - (film[c] ?? 0)) > 12)) continue;
    const s = [
      shown.data[k] ?? 0,
      shown.data[k + 1] ?? 0,
      shown.data[k + 2] ?? 0,
    ];
    const hm = ((h[0] ?? 0) + (h[1] ?? 0) + (h[2] ?? 0)) / 3;
    const sm = ((s[0] ?? 0) + (s[1] ?? 0) + (s[2] ?? 0)) / 3;
    a[i] =
      scheme === "light"
        ? (hm - sm) / (hm - inkMean)
        : hm > 0
          ? 1 - sm / hm
          : 0;
  }
  return {
    width,
    height,
    dpr,
    a,
    level: 1 / Math.max(1, denom),
    hull,
    led: area ? dropped / area : 0,
  };
}

/** Square dilation of a mask by r px. */
function dilate(mask: Uint8Array, width: number, height: number, r: number) {
  const across = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    let last = -Infinity;
    for (let x = 0; x < width; x++) {
      if (mask[y * width + x]) last = x;
      if (x - last <= r) across[y * width + x] = 1;
    }
    last = Infinity;
    for (let x = width - 1; x >= 0; x--) {
      if (mask[y * width + x]) last = x;
      if (last - x <= r) across[y * width + x] = 1;
    }
  }
  const out = new Uint8Array(width * height);
  for (let x = 0; x < width; x++) {
    let last = -Infinity;
    for (let y = 0; y < height; y++) {
      if (across[y * width + x]) last = y;
      if (y - last <= r) out[y * width + x] = 1;
    }
    last = Infinity;
    for (let y = height - 1; y >= 0; y--) {
      if (across[y * width + x]) last = y;
      if (last - y <= r) out[y * width + x] = 1;
    }
  }
  return out;
}

/** The largest cover over a set of device px, and where. */
function most(cover: Cover, pixels: Iterable<number>) {
  let best = { a: 0, x: -1, y: -1, n: 0 };
  for (const i of pixels) {
    const v = cover.a[i] ?? Number.NaN;
    if (Number.isNaN(v)) continue;
    best.n++;
    if (v > best.a)
      best = {
        a: v,
        x: (i % cover.width) / cover.dpr,
        y: Math.floor(i / cover.width) / cover.dpr,
        n: best.n,
      };
  }
  return best;
}

/** Read 10: the most cover over the 40 px above the hull's top edge, in every hull column. */
export function halo(cover: Cover, plan: number[]) {
  const { width, height, dpr, hull } = cover;
  const pixels: number[] = [];
  const [l = 0, t = 0, r = 0, b = 0] = plan;
  for (
    let x = Math.max(0, Math.ceil(l * dpr));
    x < Math.min(width, r * dpr);
    x++
  ) {
    let top = -1;
    for (let y = Math.ceil(t * dpr); y < Math.min(height, b * dpr); y++)
      if (hull[y * width + x]) {
        top = y;
        break;
      }
    if (top < 0) continue;
    for (
      let y = Math.max(Math.ceil(t * dpr), top - Math.round(40 * dpr));
      y < top;
      y++
    )
      pixels.push(y * width + x);
  }
  return most(cover, pixels);
}

/** Read 11, the foot: the most cover in the rows 1 to 3 px above the band's foot rule. */
export function atFoot(cover: Cover, plan: number[]) {
  const { width, dpr } = cover;
  const [l = 0, , r = 0, b = 0] = plan;
  // The rule is the drawing's last CSS px row (825 at 1440 x 900, its bottom 826.06).
  const rule = Math.floor(b) - 1;
  const pixels: number[] = [];
  for (let up = 1; up <= 3; up++)
    for (
      let y = Math.round((rule - up) * dpr);
      y < Math.round((rule - up + 1) * dpr);
      y++
    )
      for (
        let x = Math.ceil(l * dpr);
        x < Math.min(width, Math.floor(r * dpr));
        x++
      )
        pixels.push(y * width + x);
  return most(cover, pixels);
}

/**
 * Read 11, the steps: the largest change in cover between neighbours one CSS px apart (right and
 * down) inside the drawing, both read, and that step less one level of the film (the read's own
 * grain), with where.
 */
export function steps(cover: Cover, plan: number[]) {
  const { width, height, dpr, a } = cover;
  const [l = 0, t = 0, r = 0, b = 0] = plan;
  const d = Math.round(dpr);
  let best = { step: 0, x: -1, y: -1 };
  for (
    let y = Math.ceil(t * dpr);
    y < Math.min(height - d, Math.floor(b * dpr) - d);
    y++
  )
    for (
      let x = Math.ceil(l * dpr);
      x < Math.min(width - d, Math.floor(r * dpr) - d);
      x++
    ) {
      const v = a[y * width + x] ?? Number.NaN;
      if (Number.isNaN(v)) continue;
      for (const n of [y * width + x + d, (y + d) * width + x]) {
        const w = a[n] ?? Number.NaN;
        if (Number.isNaN(w)) continue;
        const step = Math.abs(v - w);
        if (step > best.step) best = { step, x: x / dpr, y: y / dpr };
      }
    }
  return best;
}

/** Read 12: the most cover within 2 px outside each edge of the key's boxes. */
export function aroundKey(cover: Cover, key: number[][]) {
  const { width, height, dpr } = cover;
  return key.map((box) => {
    const [l = 0, t = 0, r = 0, b = 0] = box;
    const pixels: number[] = [];
    const [L, T, R, B] = [
      Math.floor(l * dpr),
      Math.floor(t * dpr),
      Math.ceil(r * dpr),
      Math.ceil(b * dpr),
    ];
    const ring = Math.round(2 * dpr);
    for (let y = T - ring; y < B + ring; y++)
      for (let x = L - ring; x < R + ring; x++) {
        if (x < 0 || y < 0 || x >= width || y >= height) continue;
        if (x >= L && x < R && y >= T && y < B) continue;
        pixels.push(y * width + x);
      }
    return { box, ...most(cover, pixels) };
  });
}

/** Read 13: the most cover within 40 px of the hull (the shadow lands right of and under it). */
export function lands(cover: Cover) {
  const { width, height, dpr, hull } = cover;
  const near = dilate(hull, width, height, Math.round(40 * dpr));
  const pixels: number[] = [];
  for (let i = 0; i < width * height; i++) if (near[i]) pixels.push(i);
  return most(cover, pixels);
}

// ---------------------------------------------------------------------------------------------
// The washes with the seams on (direction read 7) and the light's share in the loft (read 9)

/**
 * Direction read 7's window on the map: each map pixel deeper than `lap` + `shade` + 1 px under its
 * plank's top seam (down the column, by the seam's slope; lifts 1 to 6) and 2 px from its other
 * edges (the map's 1 px inset and 1 px more each way). 1 keeps the pixel.
 */
export function awayFromSeams(
  map: PlankMap,
  seats: readonly string[],
  lap: number,
  shade: number,
) {
  const { width: mw, height: mh } = map.clip;
  const keep = new Uint8Array(mw * mh);
  for (let cx = 1; cx < mw - 1; cx++) {
    const list = segmentsOf(map, cx);
    for (let i = 0; i < list.length; i++) {
      const s = list[i] as Segment;
      const k = liftOf(seats[s.own] ?? "");
      let j = i;
      let up = above(list, j, EDGE_REACH);
      while (up && liftOf(seats[up.own] ?? "") === k) {
        j--;
        up = above(list, j, EDGE_REACH);
      }
      let from = s.top + 1;
      if (k >= 1 && up && liftOf(seats[up.own] ?? "") === k - 1) {
        const slope = slopeAt(map, cx, up);
        if (!Number.isFinite(slope)) continue;
        from = Math.max(
          from,
          Math.ceil(up.bottom + 1 + (lap + shade + 1) * Math.hypot(1, slope)),
        );
      }
      for (let cy = from; cy <= s.bottom - 1; cy++)
        if (
          (map.index[cy * mw + cx - 1] ?? -1) === s.own &&
          (map.index[cy * mw + cx + 1] ?? -1) === s.own
        )
          keep[cy * mw + cx] = 1;
    }
  }
  return keep;
}

/**
 * Each mapped plank's median OKLab L and luminance from its pixels away from the light
 * (awayFromSeams), on the canvas alone at the window's DPR. B1.8's gate takes these as it takes
 * measurePlanks' (direction read 7: thresholds unchanged).
 */
export function deepPlanks(
  shots: Shots,
  map: PlankMap,
  seats: readonly string[],
  win: LightWindow,
  scheme: Scheme,
  oklabL: (rgb: [number, number, number]) => number,
): Measured[] {
  const image = shots.canvas;
  const { dpr } = win;
  const keep = awayFromSeams(map, seats, win.lap[scheme], win.shade);
  const { width: mw, height: mh } = map.clip;
  const Ls = seats.map(() => [] as number[]);
  const Ys = seats.map(() => [] as number[]);
  for (let cy = 0; cy < mh; cy++)
    for (let cx = 0; cx < mw; cx++) {
      if (!keep[cy * mw + cx]) continue;
      const own = map.index[cy * mw + cx] ?? -1;
      for (let dy = 0; dy < dpr; dy++)
        for (let dx = 0; dx < dpr; dx++) {
          const X = (map.clip.x + cx) * dpr + dx;
          const Yr = (map.clip.y + cy) * dpr + dy;
          const p = rgbAt(image, X, Yr);
          if ((p[3] ?? 0) < 250) continue;
          Ls[own]?.push(oklabL([p[0] ?? 0, p[1] ?? 0, p[2] ?? 0]));
          Ys[own]?.push(lumAt(image, X, Yr));
        }
    }
  return seats.flatMap((seat, i) =>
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

/**
 * The light in a frame, read from the canvas alone without a map (the loft moves the seams): down
 * every second column, each seam's ink (a row past half of the face 14 px under it, darker in
 * light, lighter in dark), its lap (the brightest of the next lap + 1 px past the ink's own rows)
 * and its shadow's peak (the darkest 3 px under the lap), against that face (the median of 6 px
 * from lap + shade + 2 px under the ink, flat within 3 %), on faces whose Y lies in `faces`. The
 * light's lift and depth are the 90th percentiles of the lap's headroom share and of 1 - peak /
 * face over the seams read: a sheer or a butt reads 0, so the top of the spread is the lit seams'.
 */
export function lightIn(
  image: Image,
  win: LightWindow,
  scheme: Scheme,
  faces: [number, number],
) {
  const { dpr } = win;
  const lap = win.lap[scheme];
  const lifts: number[] = [];
  const depths: number[] = [];
  const off = Math.ceil((lap + win.shade + 2) * dpr);
  const span = Math.round(6 * dpr);
  for (let X = 0; X < image.width; X += 2) {
    for (let r = 1; r + off + span < image.height; r++) {
      const opaque = (row: number) =>
        (image.data[(row * image.width + X) * 4 + 3] ?? 0) >= 250;
      if (!opaque(r)) continue;
      const Y = (row: number) => lumAt(image, X, row);
      const rows = Array.from({ length: span }, (_, n) => r + off + n);
      if (!rows.every(opaque)) continue;
      const ys = rows.map(Y);
      const face = median(ys);
      if (face < faces[0] || face > faces[1]) continue;
      if (Math.max(...ys) - Math.min(...ys) > 0.03 * face) continue;
      const ink = Y(r);
      const isInk =
        scheme === "light" ? ink < face / 2 : ink > face + (1 - face) / 2;
      // The ink's darkest (lightest) row only, so a line is read once.
      const next = Y(r + 1);
      if (!isInk || (scheme === "light" ? next < ink : next > ink)) continue;
      const half = (ink + face) / 2;
      let after = r + 1;
      while (
        after < r + off &&
        (scheme === "light" ? Y(after) < half : Y(after) > half)
      )
        after++;
      let lapRow = after;
      for (let q = after; q < after + Math.ceil((lap + 1) * dpr); q++)
        if (Y(q) > Y(lapRow)) lapRow = q;
      let peak = Y(lapRow + 1);
      for (let q = lapRow + 1; q <= lapRow + Math.round(3 * dpr); q++)
        peak = Math.min(peak, Y(q));
      // A second line inside the read (a butt, a plank's tip) isn't a face under one seam.
      let clean = true;
      for (let q = after; q < r + off && clean; q++)
        clean = scheme === "light" ? Y(q) >= half : Y(q) <= half;
      if (!clean || !rows.every((q) => q < image.height)) continue;
      lifts.push((Y(lapRow) - face) / (LAMP_Y[scheme] - face));
      depths.push(1 - peak / face);
      r += off;
    }
  }
  const p90 = (list: number[]) => {
    const sorted = [...list].sort((a, b) => a - b);
    return sorted[Math.floor(0.9 * (sorted.length - 1))] ?? Number.NaN;
  };
  return { seams: lifts.length, lift: p90(lifts), depth: p90(depths) };
}
