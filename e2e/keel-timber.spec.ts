import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { type Browser, expect, type Page, test } from "@playwright/test";
import { paintedInk } from "./face";
import { ariaText } from "./foot-record";
import { contrast, parseColor, type Rgb } from "./helpers";
import { inPlankOf, runsRead, seatedNow } from "./makers";
import { arrived, note, REST, restPlayed } from "./model";
import { decodePng } from "./pixels";
import { landed } from "./replay";
import {
  bottomRun,
  boxesAbove,
  hangColumn,
  KEEL_LEADER,
  KEEL_LETTERS,
  KEEL_TIMBER,
  type KeelRead,
  keelRead,
  keelWordsRead,
  lum,
  lumOf,
  RULE_ONE,
  timberSpan,
  withCss,
} from "./ship";
import { type ModelOptions, type ModelRun, openModel } from "./webgl";
import { at } from "./window";

// Sprint 133, Vb ("The keel", .crew/sprint/133/contract.md, VB1 to VB8): under the planks of the
// ship on `/` lies a timber in ink, the one the crew never replaces, lettered from 1024 with his
// first rule, at 768 after the since line, and drawn but not lettered on phones. Nothing a visitor
// already uses moves.
//
// The hooks the build adds (Probe's, declared before the build, e2e/ship.ts):
// - `[data-keel-timber]`: the 2D timber, in the shown drawing of `main > [data-plan]` (one per view);
// - `[data-keel-words]`: rule 1's words, `data-keel-form` "wide" (1440), "foot" (1366 and 1024) or
//   "since" (768);
// - `[data-keel-leader]`: the foot form's leader, up from the keel's low point to its words.
// The 3D keel is read as the suite reads the model: the harness's draws a frame (e2e/webgl.ts) and
// the canvas's own pixels, shot alone.
//
// Every check runs in the 2D sheet (WebGL refused, and without script) unless named; VB2 is Full's
// and Calm's. Atlas's decisions 1 and 2 (.crew/sprint/133/decisions.md): VB2's place is read on the
// first lofting frame, registered as B3.1 is, and at rest as hanging under the settled hull; the
// run is the contract's literal one (0.55 a px over a 12 px chord: the transom's foot to the
// forefoot).

test.describe.configure({ mode: "default" });

/** The milestone's six windows (sprint 131's plan). */
const SIX = [
  [1440, 900],
  [1366, 625],
  [1024, 768],
  [768, 1024],
  [390, 664],
  [320, 568],
] as const;
/** Iris's two short phones (decision 4's "nothing added above the links"). */
const SHORT_PHONES = [
  [375, 548],
  [360, 560],
] as const;

/** The timber's depth (VB1), px, ± DEPTH_TOLERANCE. */
const DEPTH: Readonly<Record<string, number>> = {
  "1440 x 900": 6,
  "1366 x 625": 5,
  "1024 x 768": 4.5,
  "768 x 1024": 4.5,
  "390 x 664": 3.5,
  "320 x 568": 3.5,
};
const DEPTH_TOLERANCE = 0.5;
/** "Never above the hull's lowest ink": the sub-pixel edges' read, px. */
const EDGE_READ = 0.35;
/** "Nor more than 1 px below it." */
const BELOW_MOST = 1;
/** The timber's ends against the garboard's (Atlas's decision 7), px. */
const END_SLACK = 1;
/** A plumb end: its end column at least this share of the depth 3 px in (a round or sloped cut reads less). */
const PLUMB = 0.8;
/** The lit edge: the film at 45% over the ink, 1 px, read as its rows' lifts from the body to the film, summed. */
const LIT_RANGE: readonly [number, number] = [0.3, 0.6];
/** "Ink": the body within this share of the ink-to-film distance from the ink. */
const INK_SHARE = 0.1;

/**
 * The settled 3D hull's lifts (VB3, Atlas's decision 4), px; nothing else moves. Decision 11: 11 px
 * at 1440, not 22 (S4 and VA7 red at 22 on 2f40e03), and capped by the unlifted bow's air.
 */
const LIFT: Readonly<Record<string, number>> = {
  "1440 x 900": 11,
  "1366 x 625": 5,
};
/** The 2D boxes, held to today's, px. */
const LIFT_TOLERANCE = 0.5;
/**
 * Today's boxes (main 9d4f03b, sprint 133's base, the default server, read by Probe on 29 Dec with
 * WebGL refused; the canvas in Full at rest): [left, top, width, height]. `hull` is the shown
 * drawing's hull, its clip path's box on the page (the 2D outline as drawn). The phone drawing's left
 * follows the frame the newest plank sets (sprint 126), so only tops and sizes are compared.
 */
const TODAY_BOXES: Readonly<
  Record<
    string,
    {
      plan: readonly number[];
      model: readonly number[];
      svg: readonly number[];
      hull: readonly number[];
      canvas?: readonly number[];
      /** The settled 3D hull's painted box in Full at rest (Iris's metric, face.ts paintedInk): its top row and width. */
      inkTop?: number;
      inkWidth?: number;
    }
  >
> = {
  "1440 x 900": {
    plan: [16, 387.19, 1408, 438.88],
    model: [16, 387.19, 1408, 438.88],
    svg: [-72.84, 369.48, 2109.25, 713.06],
    hull: [41.02, 513.3, 1215.2, 229.88],
    canvas: [16.16, 387.48, 1407, 438],
    inkTop: 467,
    inkWidth: 1217,
  },
  "1366 x 625": {
    plan: [16, 311.3, 1334, 249.7],
    model: [16, 311.3, 1334, 249.7],
    svg: [-40.59, 249.16, 1511.84, 511.09],
    hull: [41.03, 352.23, 871.01, 164.77],
    canvas: [16.41, 312.16, 1333, 248],
    inkTop: 321,
    inkWidth: 860,
  },
  "1024 x 768": {
    plan: [16, 457.19, 992, 241.34],
    model: [16, 457.19, 992, 241.34],
    svg: [-42.97, 407.89, 1314.98, 444.55],
    hull: [28.02, 497.55, 757.6, 143.31],
    canvas: [16.03, 457.89, 991, 240],
    inkTop: 483,
    inkWidth: 760,
  },
  "768 x 1024": {
    plan: [0, 447.3, 768, 223.77],
    model: [0, 447.3, 768, 223.77],
    svg: [-52.95, 388.78, 1277.47, 431.86],
    hull: [16.02, 475.88, 735.98, 139.22],
  },
  "390 x 664": {
    plan: [0, 419.25, 390, 126.69],
    model: [0, 407.25, 390, 138.69],
    svg: [-12.87, 343.66, 641.25, 427.5],
    hull: [20.01, 434.09, 513, 97.05],
  },
  "320 x 568": {
    plan: [0, 306.03, 320, 104.44],
    model: [0, 300.03, 320, 110.44],
    svg: [-6.14, 247.75, 510, 340],
    hull: [20.01, 319.67, 408, 77.19],
  },
};
/** The 1366 bow tip under the band's top rule (VB3): at least, px (design 4.7; today 9.7). */
const BOW_CLEAR = 4;

/** The contact links' foot (VB6): the milestone's six, and Iris's short phones (VA9's reads). */
const CONTACT_FOOT: Readonly<Record<string, number>> = {
  "1440 x 900": 868.2,
  "1366 x 625": 598.1,
  "1024 x 768": 751,
  "768 x 1024": 434.3,
  "390 x 664": 649.9,
  "320 x 568": 558.5,
  "375 x 548": 519.4,
  "360 x 560": 514.6,
};
/** The foot's box heights where its first line becomes the keel's (VB4), px, today. */
const FOOT_HEIGHT: Readonly<Record<string, number>> = {
  "1366 x 625": 48,
  "1024 x 768": 53.47,
};
/** Today's boxes above the band (VB6), e2e/fixtures/keel-above.json. */
const ABOVE: Readonly<Record<string, Record<string, number[] | null>>> =
  JSON.parse(
    readFileSync(
      join(process.cwd(), "e2e", "fixtures", "keel-above.json"),
      "utf8",
    ),
  );
/** Draws a frame today (main 9d4f03b, at 1440, 1366 and 1024): the keel adds at most one (VB2, Atlas's decision 6). */
const TODAY_DRAWS = { lofting: 4, rest: 4, calm: 4 };
/** VB2: the 3D keel against the 2D timber on the first lofting frame, px. */
const REGISTER = 2;
/** VB7: the timber in dark (Atlas's decision 7), and its luminance as the reads take it. */
const DARK_TIMBER = "#bec7c6";
const DARK_TIMBER_L = lum(0xbe, 0xc7, 0xc6);
/** VB4: the words at 1440 from any led-out number, px. */
const LED_OUT_CLEAR = 100;
/**
 * In Full the 1440 words ride down only, under the 3D keel, and the 3D leads 115 out 91.8 px from
 * them: Atlas's decision 8 holds 90 px there (Iris's final look reads "115 His rules").
 */
const LED_OUT_CLEAR_FULL = 90;
/** VB5: the words' glyphs from the numbers', the title's and the key's, px. */
const GLYPH_CLEAR = 4;

const AXE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

/** The 2D modes: WebGL refused, and scripts off. */
const MODES_2D: readonly { name: string; options: ModelOptions }[] = [
  { name: "WebGL refused", options: { refuse: true } },
  { name: "scripts off", options: { noScript: true } },
];

async function openAt(
  browser: Browser,
  width: number,
  height: number,
  options: ModelOptions = {},
): Promise<ModelRun> {
  const run = await openModel(browser, { width, height, ...options });
  await run.goto("/");
  return run;
}

/** Runs `read` with one window's failure soft, so the next window still reads. */
async function guarded(
  where: string,
  read: () => Promise<void>,
  errors: string[],
) {
  try {
    await read();
  } catch (error) {
    errors.push(`${where}: ${String(error).split("\n")[0]}`);
  }
}

const median = (values: readonly number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length === 0
    ? Number.NaN
    : (sorted[Math.floor(sorted.length / 2)] ?? Number.NaN);
};

/** The timber's columns inside its span, its ends' `trim` px left out. */
const interior = (read: KeelRead, trim = 2) => {
  const span = timberSpan(read);
  if (!span) return [];
  return read.columns.filter(
    (c) =>
      c.top !== null &&
      c.bottom !== null &&
      c.x >= span.from + trim &&
      c.x <= span.to - trim,
  );
};

/** What VB1 finds wrong with one 2D read. */
function timberBreaks(read: KeelRead, where: string) {
  const out: string[] = [];
  if (read.shownTimbers !== 1)
    out.push(`${read.shownTimbers} shown [data-keel-timber] in [data-plan]`);
  if (read.inView > 1) out.push(`${read.inView} in the shown drawing`);
  const inner = interior(read);
  if (inner.length === 0) return [...out, "the timber paints nothing"];
  const depth = median(inner.map((c) => (c.bottom ?? 0) - (c.top ?? 0)));
  const want = DEPTH[where] ?? Number.NaN;
  if (!(Math.abs(depth - want) <= DEPTH_TOLERANCE))
    out.push(`depth ${depth.toFixed(2)} px, not ${want} ± ${DEPTH_TOLERANCE}`);
  const gaps = inner
    .filter((c) => c.hull !== null)
    .map((c) => ({ x: c.x, d: (c.top ?? 0) - (c.hull ?? 0) }));
  const above = gaps.filter((g) => g.d < -EDGE_READ);
  const below = gaps.filter((g) => g.d > BELOW_MOST);
  if (above.length > 0)
    out.push(
      `top above the hull's lowest ink in ${above.length} columns, the worst ${Math.min(...above.map((g) => g.d)).toFixed(2)} px at x ${above.reduce((a, b) => (b.d < a.d ? b : a)).x}`,
    );
  if (below.length > 0)
    out.push(
      `top more than ${BELOW_MOST} px under the hull's lowest ink in ${below.length} columns, the worst ${Math.max(...below.map((g) => g.d)).toFixed(2)} px at x ${below.reduce((a, b) => (b.d > a.d ? b : a)).x}`,
    );
  // Its run (Atlas's decision 7): the garboard's length, from where its top seam meets the
  // outline aft to where it meets it fore, each end plumb. An end the window cuts (a phone's crop)
  // ends at the window's edge instead.
  const span = timberSpan(read);
  const g = read.garboard;
  const edge = read.clip;
  if (g && span && edge) {
    const aft = Math.max(g.from, edge.left);
    const fore = Math.min(g.to, edge.right);
    if (Math.abs(span.from - aft) > END_SLACK)
      out.push(
        `aft end at x ${span.from.toFixed(1)}, the garboard's ${g.from < edge.left ? "(cut by the window) " : ""}at ${aft.toFixed(1)}`,
      );
    if (Math.abs(span.to - fore) > END_SLACK)
      out.push(
        `fore end at x ${span.to.toFixed(1)}, the garboard's ${g.to > edge.right ? "(cut by the window) " : ""}at ${fore.toFixed(1)}`,
      );
    // Plumb: an end column's rows each covered alike (a sub-pixel end covers every row by the same
    // share), so its cover over its peak is the depth 3 px in; a round or sloped end covers its
    // middle rows more than its top and bottom and reads short. The end column is the first with a
    // quarter cover, the sliver before it being the antialiasing's.
    const painted = read.columns.filter((c) => c.peak >= 0.25);
    for (const [name, end, inside, cut] of [
      ["aft", painted[0], painted[3], g.from < edge.left],
      ["fore", painted.at(-1), painted.at(-4), g.to > edge.right],
    ] as const) {
      if (cut || !end || !inside) continue;
      const ratio = end.cover / end.peak / inside.cover;
      if (!(ratio >= PLUMB))
        out.push(
          `its ${name} end isn't plumb: ${(100 * ratio).toFixed(0)}% of its depth 3 px in`,
        );
    }
  } else out.push("no garboard read");
  const body = median(inner.flatMap((c) => (c.body === null ? [] : [c.body])));
  if (
    !(
      Math.abs(body - read.inkL) <=
      INK_SHARE * Math.abs(read.filmL - read.inkL)
    )
  )
    out.push(
      `its body's luminance ${body.toFixed(1)}, the ink's ${read.inkL.toFixed(1)} (the film's ${read.filmL.toFixed(1)})`,
    );
  if (read.washed) out.push("it carries a week's wash (data-wash)");
  const lift = median(inner.flatMap((c) => (c.lift === null ? [] : [c.lift])));
  if (!(lift >= LIT_RANGE[0] && lift <= LIT_RANGE[1]))
    out.push(
      `the lit edge under its top lifts ${Number.isNaN(lift) ? "nothing" : lift.toFixed(2)} toward the film, not ${LIT_RANGE.join(" to ")}`,
    );
  if (read.linecap === "round") out.push("its stroke ends round");
  if (read.covered.length > 0)
    out.push(`it covers plank numbers ${read.covered.join(", ")}`);
  return out;
}

test(`VB1 the timber: at ${SIX.map(([w, h]) => at(w, h)).join(", ")}, with WebGL refused and with scripts off, light, one ${KEEL_TIMBER} is shown in [data-plan] (one in the shown drawing) and paints under the garboard's length, its ends within ${END_SLACK} px of where the garboard's top seam meets the outline (the 6.j planks' boxes; Atlas's decision 7, retiring decision 2's literal run) and plumb (its end column's cover over its peak ${PLUMB * 100}% or more of its depth 3 px in), the window's edge where a phone's crop cuts it, its top in every column it spans never above the hull's lowest ink (the profile's outline filled, read to the sub-pixel, ${EDGE_READ} px for the read) nor more than ${BELOW_MOST} px under it; its depth (its median column) is ${Object.entries(
  DEPTH,
)
  .map(([w, d]) => `${d} px at ${w}`)
  .join(
    ", ",
  )} (± ${DEPTH_TOLERANCE}); its body is ink (within ${INK_SHARE} of the ink-to-film distance) with no week's wash, its ends aren't round, a lit edge under its top lifts ${LIT_RANGE.join(" to ")} of the way to the film (the film at 45%), and it covers no plank number`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  const errors: string[] = [];
  const lines: string[] = [];
  for (const [width, height] of SIX)
    for (const mode of MODES_2D) {
      const where = at(width, height);
      await guarded(
        `${where}, ${mode.name}`,
        async () => {
          const run = await openAt(browser, width, height, mode.options);
          try {
            const read = await keelRead(run.page);
            const span = timberSpan(read);
            lines.push(
              `${where} ${mode.name}: the garboard ${read.garboard?.from.toFixed(1)} to ${read.garboard?.to.toFixed(1)}, timber ${span ? `${span.from.toFixed(1)} to ${span.to.toFixed(1)}` : "none"}`,
            );
            expect
              .soft(
                timberBreaks(read, where),
                `the timber at ${where}, ${mode.name}`,
              )
              .toEqual([]);
          } finally {
            await run.close();
          }
        },
        errors,
      );
    }
  note(testInfo, "VB1 runs", lines.join("; "));
  expect(errors, "windows that couldn't be read").toEqual([]);
});

// --- VB2, the 3D keel --------------------------------------------------------------------------

/** The canvas alone, shot over nothing: per column of `clip`, its lowest ink (alpha ≥ 0.5, luminance under 110). */
async function canvasColumns(page: Page, clip: Clip) {
  const shot = await withCss(
    page,
    `html, body, body * { visibility: hidden !important; background: transparent !important; box-shadow: none !important; }
[data-model] canvas { visibility: visible !important; }`,
    async () =>
      decodePng(await page.screenshot({ clip, omitBackground: true })),
  );
  const dpr = shot.width / clip.width;
  const columns: { x: number; low: number | null; rows: Px[] }[] = [];
  for (let x = 0; x < shot.width; x++) {
    const rows: Px[] = [];
    let low: number | null = null;
    for (let y = 0; y < shot.height; y++) {
      const i = (y * shot.width + x) * 4;
      const a = (shot.data[i + 3] ?? 0) / 255;
      const l = lum(
        shot.data[i] ?? 0,
        shot.data[i + 1] ?? 0,
        shot.data[i + 2] ?? 0,
      );
      rows.push({ a, l });
      if (a >= 0.5 && l < 110) low = clip.y + (y + 1) / dpr;
    }
    columns.push({ x: clip.x + (x + 0.5) / dpr, low, rows });
  }
  return { columns, dpr };
}

type Px = { a: number; l: number };
type Clip = { x: number; y: number; width: number; height: number };

const bandClip = (read: KeelRead): Clip | null =>
  read.clip
    ? {
        x: Math.floor(read.clip.left),
        y: Math.floor(read.clip.top),
        width: Math.ceil(read.clip.right) - Math.floor(read.clip.left),
        height: Math.ceil(read.clip.bottom) - Math.floor(read.clip.top),
      }
    : null;

/**
 * At rest (Atlas's decision 1): the keel hangs under the settled hull. In the canvas alone, down each
 * column of the garboard's middle 80% (its span on the 2D), the lowest ink's band reads as the
 * timber (e2e/ship.ts hangColumn): its lit edge, summed as VB1 sums it, lifts LIT_RANGE toward the
 * film over the rows depth - 2 to depth px above its bottom, centred there, and no film lies between
 * the bottom and 2 px over its depth (the hull's ink meets its top). Today the rows over the outline
 * are the planks' wash, which lifts 2 and more there. Until Pixel's report (Atlas, after decision 7)
 * the read took the first row lifted a quarter of the way, which missed an edge split across two rows
 * (retired.md, "Corrected").
 */
async function hangBreaks(
  page: Page,
  clip: Clip,
  depth: number,
  filmL: number,
  garboard: { from: number; to: number } | null,
) {
  const { columns, dpr } = await canvasColumns(page, clip);
  // The settled model is as long as the drawing and centred over it across (lib/model/loft.ts), so
  // the garboard's span on the 2D is the keel's on the 3D; its middle 80% is read.
  if (!garboard) return { breaks: ["no garboard read on the 2D"], read: "" };
  const length = garboard.to - garboard.from;
  const middle = columns.filter(
    (c) =>
      c.low !== null &&
      c.x >= garboard.from + 0.1 * length &&
      c.x <= garboard.to - 0.1 * length,
  );
  const bad: string[] = [];
  const lits: number[] = [];
  for (const c of middle) {
    const low = Math.round(((c.low ?? 0) - clip.y) * dpr) - 1;
    const read = hangColumn(c.rows, low, depth, dpr, filmL);
    lits.push(read.lit);
    if (!(read.lit >= LIT_RANGE[0] && read.lit <= LIT_RANGE[1]))
      bad.push(
        `x ${c.x.toFixed(0)}: lit ${read.lit.toFixed(2)} over ${depth - 2} to ${depth} px`,
      );
    else if (!(read.at >= depth - 2 && read.at <= depth))
      bad.push(
        `x ${c.x.toFixed(0)}: the lit edge ${read.at.toFixed(2)} px over the bottom`,
      );
    else if (read.film !== null)
      bad.push(`x ${c.x.toFixed(0)}: film ${read.film} px over the bottom`);
  }
  const breaks =
    middle.length === 0
      ? ["no columns under the settled hull"]
      : bad.length > 0.1 * middle.length
        ? [
            `${bad.length} of ${middle.length} columns don't read as the keel hanging under the hull: ${bad.slice(0, 4).join("; ")}`,
          ]
        : [];
  return {
    breaks,
    read: `the garboard ${garboard.from.toFixed(0)} to ${garboard.to.toFixed(0)}, the lit edge's median ${median(lits).toFixed(2)}`,
  };
}

test(`VB2 the timber in 3D: in Full at 1440 x 900, 1366 x 625 and 1024 x 768, on the clock, the first lofting frame draws at most one more than today's (${TODAY_DRAWS.lofting}; the keel may ride in an existing draw, Atlas's decision 6), and down the 2D timber's columns (read with WebGL refused at the same window) the canvas's lowest ink lies within ${REGISTER} px of the timber's bottom (registered as B3.1 is: Atlas's decision 1); settled after the replay, and in Calm, a frame draws at most one more than today's (${TODAY_DRAWS.rest} and ${TODAY_DRAWS.calm}), no frame draws more than 8, and the keel hangs under the settled hull at its depth (its lit edge under its top, no film between it and the hull's ink); with Off stored the page asks for no WebGL and the 2D timber shows`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(600_000);
  const errors: string[] = [];
  const lines: string[] = [];
  for (const [width, height] of SIX.slice(0, 3)) {
    const where = at(width, height);
    const depth = DEPTH[where] ?? Number.NaN;
    await guarded(
      where,
      async () => {
        const flat = await openAt(browser, width, height, { refuse: true });
        const timber = await keelRead(flat.page);
        await flat.close();
        const clip = bandClip(timber);
        expect(clip, `[data-plan]'s box at ${where}`).not.toBeNull();
        if (!clip) return;
        // The first lofting frame, on the clock.
        const run = await openModel(browser, { width, height, clock: true });
        try {
          await landed(run);
          await run.until(["lofting"], 4);
          const frames = await run.frames();
          const last = frames.at(-1);
          expect
            .soft(
              last?.draws,
              `draws on the first lofting frame at ${where} (today's ${TODAY_DRAWS.lofting}, and the keel at most one more)`,
            )
            .toBeLessThanOrEqual(TODAY_DRAWS.lofting + 1);
          const { columns } = await canvasColumns(run.page, clip);
          const inner = interior(timber, 4);
          const off = inner.flatMap((c) => {
            const k = columns.find((q) => Math.abs(q.x - c.x) < 0.5);
            const d =
              k?.low == null || c.bottom === null
                ? Number.POSITIVE_INFINITY
                : Math.abs(k.low - c.bottom);
            return d > REGISTER ? [{ x: c.x, d }] : [];
          });
          lines.push(
            `${where}: ${inner.length} timber columns, ${off.length} off by more than ${REGISTER} px on the first lofting frame`,
          );
          expect
            .soft(inner.length, `the 2D timber's columns at ${where}`)
            .toBeGreaterThan(0);
          expect
            .soft(
              off
                .slice(0, 5)
                .map((o) => `x ${o.x.toFixed(0)}: ${o.d.toFixed(2)}`),
              `columns where the 3D keel's bottom is more than ${REGISTER} px from the 2D timber's, first lofting frame, ${where} (${off.length} in all)`,
            )
            .toEqual([]);
        } finally {
          await run.close();
        }
        // At rest, Full after the replay, and Calm.
        for (const [name, options] of [
          ["Full", {}],
          ["Calm", { stored: "calm" }],
        ] as const) {
          const rest = await openModel(browser, { width, height, ...options });
          try {
            await rest.goto("/");
            if (name === "Full") await restPlayed(rest, REST);
            else await rest.waitFor(REST);
            await rest.page.evaluate(
              () => new Promise((done) => setTimeout(done, 800)),
            );
            const frames = await rest.frames();
            const want = name === "Full" ? TODAY_DRAWS.rest : TODAY_DRAWS.calm;
            expect
              .soft(
                frames.at(-1)?.draws,
                `draws in the last frame at rest, ${name}, ${where} (today's ${want}, and the keel at most one more)`,
              )
              .toBeLessThanOrEqual(want + 1);
            expect
              .soft(
                Math.max(0, ...frames.map((f) => f.draws)),
                `the most draws in a frame, ${name}, ${where}`,
              )
              .toBeLessThanOrEqual(8);
            const hang = await hangBreaks(
              rest.page,
              clip,
              depth,
              timber.filmL,
              timber.garboard,
            );
            lines.push(`${where} ${name}: ${hang.read}`);
            expect
              .soft(
                hang.breaks,
                `the keel under the settled hull, ${name}, ${where}`,
              )
              .toEqual([]);
          } finally {
            await rest.close();
          }
        }
        // Off cuts to the 2D sheet.
        const off = await openAt(browser, width, height, { stored: "off" });
        try {
          expect
            .soft(await off.requests(), `WebGL asked for in Off, ${where}`)
            .toEqual([]);
          expect
            .soft(
              (await keelRead(off.page)).shownTimbers,
              `the 2D timber shown in Off, ${where}`,
            )
            .toBe(1);
        } finally {
          await off.close();
        }
      },
      errors,
    );
  }
  note(testInfo, "VB2", lines.join("; "));
  expect(errors, "windows that couldn't be read").toEqual([]);
});

// --- VB3, the lifts ----------------------------------------------------------------------------

/** The band's boxes and every transform on the canvas, the drawing and their ancestors. */
function bandBoxes(page: Page) {
  return page.evaluate(() => {
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const quad = (el: Element | null | undefined) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return [r.left, r.top, r.width, r.height];
    };
    const plan = document.querySelector("main > [data-plan]");
    const view = [
      ...(plan?.querySelectorAll(":scope > .plan-view") ?? []),
    ].find(shown);
    const svg = view?.querySelector(":scope > svg");
    const model = document.querySelector("main > [data-model]");
    const canvas = model?.querySelector("canvas");
    const transformed: string[] = [];
    const seen = new Set<Element>();
    for (const start of [plan, view, svg, model, canvas])
      for (let el: Element | null = start ?? null; el; el = el.parentElement) {
        if (seen.has(el)) continue;
        seen.add(el);
        const cs = getComputedStyle(el);
        for (const [prop, value] of [
          ["transform", cs.transform],
          ["translate", cs.translate],
          ["scale", cs.scale],
          ["rotate", cs.rotate],
        ] as const)
          if (value && value !== "none")
            transformed.push(
              `${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? `.${el.className.split(" ")[0]}` : ""} ${prop}: ${value}`,
            );
      }
    const key = document.querySelector("main > .band-key");
    const m = (svg as SVGSVGElement | null | undefined)?.getScreenCTM();
    const hb = view
      ?.querySelector<SVGGraphicsElement>("svg clipPath path")
      ?.getBBox();
    return {
      hull:
        hb && m
          ? [
              m.a * hb.x + m.e,
              m.d * hb.y + m.f,
              m.a * hb.width,
              m.d * hb.height,
            ]
          : null,
      plan: quad(plan),
      model: quad(model),
      svg: quad(svg),
      canvas: canvas && shown(canvas) ? quad(canvas) : null,
      transformed,
      rule: key ? key.getBoundingClientRect().top : null,
    };
  });
}

/**
 * The transforms VB3 bans: every one in the band from 768, and below 768 all but the phone pan's
 * (sprint 126), a `translate` across alone ("Xpx", or "Xpx 0px"), which lifts nothing. A vertical
 * component, a scale or a rotation anywhere, or any transform property, still reads.
 */
function lifting(found: readonly string[], width: number) {
  if (width >= 768) return [...found];
  return found.filter((f) => !/ translate: -?[\d.]+px( 0px)?$/.test(f));
}

/** What VB3 finds moved against today: each box's top by the lift, its size not at all. */
function liftBreaks(
  now: Readonly<Record<string, unknown>>,
  today: Readonly<Record<string, unknown>>,
  lifts: Readonly<Record<string, number>>,
) {
  const out: string[] = [];
  for (const [name, lift] of Object.entries(lifts)) {
    const b = now[name] as number[] | null | undefined;
    const t = today[name] as readonly number[] | undefined;
    if (!t) continue;
    if (!b) {
      out.push(`${name}: no box`);
      continue;
    }
    const rose = (t[1] ?? 0) - (b[1] ?? 0);
    if (Math.abs(rose - lift) > LIFT_TOLERANCE)
      out.push(`${name} rose ${rose.toFixed(2)} px, not ${lift}`);
    for (const [i, what] of [
      [2, "width"],
      [3, "height"],
    ] as const)
      if (Math.abs((b[i] ?? 0) - (t[i] ?? 0)) > LIFT_TOLERANCE)
        out.push(`${name}'s ${what} ${b[i]?.toFixed(2)}, today's ${t[i]}`);
  }
  return out;
}

test(`VB3 the lifts (Atlas's decision 4): the 2D sheet and frame 1 don't move at any window: with WebGL refused [data-plan], [data-model], the shown drawing's svg (.plan-wide's) and the 2D hull as drawn keep today's boxes (main 9d4f03b, ${LIFT_TOLERANCE} px), and in Full and Calm at rest the canvas keeps its box; the settled 3D hull stands ${Object.entries(
  LIFT,
)
  .map(([w, l]) => `${l} px higher at ${w}`)
  .join(
    " and ",
  )} than on main's settle and no higher or lower at 1024 x 768, its painted top (Iris's metric) read in whole rows (± 1 px), its painted width not under main's (1 px); no transform, translate, scale or rotate is on the canvas, the drawing or any ancestor in the band; and at 1366 x 625 the settled bow tip stands at least ${BOW_CLEAR} px under the band's top rule (from the rule's top, as Iris reads production's 9.7 and the design's 4.7)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  const errors: string[] = [];
  const lines: string[] = [];
  for (const [width, height] of SIX) {
    const where = at(width, height);
    const today = TODAY_BOXES[where];
    const lift = LIFT[where] ?? 0;
    if (!today) continue;
    await guarded(
      where,
      async () => {
        const flat = await openAt(browser, width, height, { refuse: true });
        const now = await bandBoxes(flat.page);
        await flat.close();
        lines.push(
          `${where}: ${JSON.stringify({ plan: now.plan, svg: now.svg, hull: now.hull })}`,
        );
        expect
          .soft(
            liftBreaks(now, today, { plan: 0, model: 0, svg: 0, hull: 0 }),
            `the 2D band's boxes at ${where}, WebGL refused`,
          )
          .toEqual([]);
        expect
          .soft(
            lifting(now.transformed, width),
            `transforms in the band at ${where}`,
          )
          .toEqual([]);
        if (!today.canvas) return;
        for (const [name, options] of [
          ["Full", {}],
          ["Calm", { stored: "calm" }],
        ] as const) {
          const run = await openModel(browser, { width, height, ...options });
          try {
            await run.goto("/");
            if (name === "Full") await restPlayed(run, REST);
            else await run.waitFor(REST);
            await arrived(run.page);
            const boxes = await bandBoxes(run.page);
            expect
              .soft(
                liftBreaks(boxes, today, { plan: 0, model: 0, canvas: 0 }),
                `the band's boxes at ${where}, ${name} at rest`,
              )
              .toEqual([]);
            expect
              .soft(
                lifting(boxes.transformed, width),
                `transforms in the band at ${where}, ${name}`,
              )
              .toEqual([]);
            const ink = await paintedInk(run.page);
            const [top, inkWidth] = [ink.box[1], ink.box[2]];
            const rose = (today.inkTop ?? Number.NaN) - top;
            lines.push(
              `${where} ${name}: the settled hull's painted box ${ink.box.join(",")} (rose ${rose}), ${(top - (boxes.rule ?? Number.NaN)).toFixed(1)} px under the top rule`,
            );
            expect
              .soft(
                Math.abs(rose - lift),
                `the settled hull's painted top rose ${rose} px against the lift ${lift}, ${name}, ${where}`,
              )
              .toBeLessThanOrEqual(1);
            expect
              .soft(
                inkWidth,
                `the settled hull's painted width against main's ${today.inkWidth}, ${name}, ${where}`,
              )
              .toBeGreaterThanOrEqual((today.inkWidth ?? Number.NaN) - 1);
            if (where === "1366 x 625")
              expect
                .soft(
                  top - (boxes.rule ?? Number.NaN),
                  `px from the band's top rule to the bow tip, ${name}, ${where}`,
                )
                .toBeGreaterThanOrEqual(BOW_CLEAR);
          } finally {
            await run.close();
          }
        }
      },
      errors,
    );
  }
  note(testInfo, "VB3", lines.join("; "));
  expect(errors, "windows that couldn't be read").toEqual([]);
});

// --- VB4, the words per form -------------------------------------------------------------------

/** The form each window letters (VB4); null where nothing is lettered. */
const FORM_AT: Readonly<Record<string, string | null>> = {
  "1440 x 900": "wide",
  "1366 x 625": "foot",
  "1024 x 768": "foot",
  "768 x 1024": "since",
  "390 x 664": null,
  "320 x 568": null,
  "375 x 548": null,
  "360 x 560": null,
};
const SIZE: Readonly<Record<string, number>> = {
  wide: 16,
  foot: 16,
  since: 13,
};
/** Lines a form holds (decision 7: 1440's words on one line). */
const LINES: Readonly<Record<string, number>> = { wide: 1, foot: 1 };
/** 1440's line ends at the keel's fore end (decision 7), px. */
const FORE_END = 2;

type Rect = { left: number; top: number; right: number; bottom: number };
const gapOf = (a: Rect, b: Rect) =>
  Math.hypot(
    Math.max(0, a.left - b.right, b.left - a.right),
    Math.max(0, a.top - b.bottom, b.top - a.bottom),
  );

test(`VB4 the words per form: at each window, with WebGL refused, with scripts off and in Full at rest, rule 1 reads exactly "${RULE_ONE}" in one shown ${KEEL_LETTERS}, not a link and no Tab stop, and "Keel: his rules" is gone from / (its old hook, [data-keel], may carry the foot form's leader: Atlas's decision 5): at 1440 x 900 data-keel-form wide, one 16 px line under the 2D timber toward its fore end (its middle forward of the timber's), ending at the timber's fore end (${FORE_END} px; Atlas's decision 7), ${LED_OUT_CLEAR} px or more from any led-out plank number in the 2D (by the hull's fill) and ${LED_OUT_CLEAR_FULL} px in Full (the 3D's, by its leaders; decision 8: the words ride down only); at 1366 x 625 and 1024 x 768 foot, one 16 px line, the foot's first as seen (inside the foot's box, no other foot line above it), with a shown ${KEEL_LEADER} from the keel's low point (its top within 2 px of the timber's bottom, within 12 px of the hull's lowest point across) down to the words (4 px), the foot's "Newest" line gone, the foot's box ${Object.entries(
  FOOT_HEIGHT,
)
  .map(([w, h]) => `${h} px at ${w}`)
  .join(
    " and ",
  )} tall (0.5 px), and how the newest plank merged ("Merged on …") in the face's shown words; at 768 x 1024 since, 13 px, after the shown since line in the DOM and not above it, with one line count across the modes; on phones (and 375 x 548, 360 x 560) none shown`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(420_000);
  const errors: string[] = [];
  const lines: string[] = [];
  const sinceLines: number[] = [];
  const modes: readonly { name: string; options: ModelOptions }[] = [
    ...MODES_2D,
    { name: "Full", options: {} },
  ];
  for (const [width, height] of [...SIX, ...SHORT_PHONES])
    for (const mode of modes) {
      const where = at(width, height);
      const form = FORM_AT[where] ?? null;
      if (mode.name === "Full" && width < 768) continue;
      await guarded(
        `${where}, ${mode.name}`,
        async () => {
          const run = await openAt(browser, width, height, mode.options);
          try {
            if (mode.name === "Full") await restPlayed(run, REST);
            const read = await keelWordsRead(run.page);
            const shown = read.words.filter((w) => w.shown);
            const ctx = `${where}, ${mode.name}`;
            expect
              .soft(read.oldWords, `"Keel: his rules" on /, ${ctx}`)
              .toBe(false);
            for (const w of read.words) {
              expect.soft(w.link, `the words in a link, ${ctx}`).toBe(false);
              expect.soft(w.tabStops, `Tab stops in the words, ${ctx}`).toBe(0);
            }
            if (form === null) {
              expect
                .soft(
                  shown.map((w) => w.text),
                  `shown keel words, ${ctx}`,
                )
                .toEqual([]);
              return;
            }
            expect
              .soft(
                shown.map((w) => [w.form, w.text]),
                `the shown keel words and their form, ${ctx}`,
              )
              .toEqual([[form, RULE_ONE]]);
            const [w] = shown;
            if (!w) return;
            lines.push(
              `${ctx}: ${w.lines.length} lines, ${w.size} px, box ${[w.box.left, w.box.top, w.box.right, w.box.bottom].map((v) => v.toFixed(1)).join(",")}`,
            );
            expect.soft(w.size, `the words' size, ${ctx}`).toBe(SIZE[form]);
            if (LINES[form] !== undefined)
              expect
                .soft(w.lines.length, `the words' lines, ${ctx}`)
                .toBe(LINES[form]);
            else sinceLines.push(w.lines.length);
            const flat = mode.name !== "Full";
            const timber = flat ? await keelRead(run.page) : null;
            const span = timber ? timberSpan(timber) : null;
            if (form === "wide") {
              if (timber && span) {
                const under = timber.columns.filter(
                  (c) =>
                    c.bottom !== null &&
                    c.x >= w.box.left &&
                    c.x <= w.box.right,
                );
                const keelFoot = Math.max(...under.map((c) => c.bottom ?? 0));
                expect
                  .soft(
                    w.lines[0]?.top ?? 0,
                    `the words' top against the timber's bottom over them (${keelFoot.toFixed(1)}), ${ctx}`,
                  )
                  .toBeGreaterThanOrEqual(keelFoot);
                expect
                  .soft(
                    (w.box.left + w.box.right) / 2,
                    `the words' middle against the timber's (${((span.from + span.to) / 2).toFixed(1)}), ${ctx}`,
                  )
                  .toBeGreaterThan((span.from + span.to) / 2);
                expect
                  .soft(
                    Math.abs((w.lines.at(-1)?.right ?? 0) - span.to),
                    `the line's end (${w.lines.at(-1)?.right.toFixed(1)}) from the keel's fore end (${span.to.toFixed(1)}), ${ctx}`,
                  )
                  .toBeLessThanOrEqual(FORE_END);
              } else if (flat)
                expect.soft(span, `the timber, ${ctx}`).not.toBeNull();
              const runs = await runsRead(run.page, seatedNow());
              const clear =
                mode.name === "Full" ? LED_OUT_CLEAR_FULL : LED_OUT_CLEAR;
              if (runs) {
                const inPlank = await inPlankOf(
                  run.page,
                  runs,
                  mode.name === "Full" ? "Full at rest" : "no WebGL",
                );
                const near = runs.runs
                  .filter((r) => inPlank.get(r.n) === false)
                  .map((r) => ({
                    n: r.n,
                    d: Math.min(...w.lines.map((l) => gapOf(l, r.digits))),
                  }))
                  .filter((r) => r.d < clear);
                expect
                  .soft(
                    near.map((r) => `${r.n} at ${r.d.toFixed(1)} px`),
                    `led-out numbers within ${clear} px of the words, ${ctx}`,
                  )
                  .toEqual([]);
              }
            }
            if (form === "foot") {
              // The foot's first line as seen, wherever the words stand in the DOM: their box
              // inside the foot's, and no other shown line of the foot above them.
              const foot = read.foot;
              expect
                .soft(
                  foot !== null &&
                    w.box.top >= foot.top - 0.5 &&
                    w.box.bottom <= foot.top + foot.height + 0.5,
                  `the words (${w.box.top.toFixed(1)} to ${w.box.bottom.toFixed(1)}) inside the foot's box (${foot?.top.toFixed(1)}, ${foot?.height.toFixed(1)} tall), ${ctx}`,
                )
                .toBe(true);
              expect
                .soft(
                  (foot?.lines ?? [])
                    .filter((l) => !l.keel && l.top < w.box.bottom - 0.5)
                    .map((l) => l.text.slice(0, 40)),
                  `the foot's lines above the words, ${ctx}`,
                )
                .toEqual([]);
              expect
                .soft(
                  read.foot?.lines.filter((l) => l.text.startsWith("Newest"))
                    .length,
                  `the foot's Newest line, ${ctx}`,
                )
                .toBe(0);
              expect
                .soft(
                  Math.abs(
                    (read.foot?.height ?? 0) - (FOOT_HEIGHT[where] ?? 0),
                  ),
                  `the foot's height ${read.foot?.height} against today's ${FOOT_HEIGHT[where]}, ${ctx}`,
                )
                .toBeLessThanOrEqual(0.5);
              expect
                .soft(
                  read.faceWords,
                  `the face's shown words say how it merged, ${ctx}`,
                )
                .toMatch(/Merged on (the checks alone|his own call)/);
              expect
                .soft(read.leader, `a shown ${KEEL_LEADER}, ${ctx}`)
                .not.toBeNull();
              const runAt = timber
                ? bottomRun(
                    timber.columns,
                    timber.clip
                      ? { left: timber.clip.left, right: timber.clip.right }
                      : null,
                  )
                : null;
              if (read.leader && timber && runAt) {
                const lx = (read.leader.left + read.leader.right) / 2;
                const c = timber.columns.find((q) => Math.abs(q.x - lx) < 0.5);
                expect
                  .soft(
                    Math.abs(lx - runAt.lowestAt),
                    `the leader's x ${lx.toFixed(1)} from the hull's lowest point ${runAt.lowestAt}, ${ctx}`,
                  )
                  .toBeLessThanOrEqual(12);
                expect
                  .soft(
                    Math.abs(read.leader.top - (c?.bottom ?? Number.NaN)),
                    `the leader's top ${read.leader.top.toFixed(1)} from the timber's bottom, ${ctx}`,
                  )
                  .toBeLessThanOrEqual(2);
                expect
                  .soft(
                    Math.abs(
                      read.leader.bottom - (w.lines[0]?.top ?? Number.NaN),
                    ),
                    `the leader's foot ${read.leader.bottom.toFixed(1)} from the words' top, ${ctx}`,
                  )
                  .toBeLessThanOrEqual(4);
              }
            }
            if (form === "since") {
              expect
                .soft(
                  read.since?.before,
                  `the words after the since line in the DOM, ${ctx}`,
                )
                .toBe(true);
              expect
                .soft(
                  (w.lines[0]?.top ?? 0) + 0.5,
                  `the words' first line against the since line's top, ${ctx}`,
                )
                .toBeGreaterThanOrEqual(
                  read.since?.top ?? Number.POSITIVE_INFINITY,
                );
            }
          } finally {
            await run.close();
          }
        },
        errors,
      );
    }
  expect
    .soft(
      new Set(sinceLines).size,
      `768's line counts across the modes: ${sinceLines.join(", ")}`,
    )
    .toBe(1);
  note(testInfo, "VB4", lines.join("; "));
  expect(errors, "windows that couldn't be read").toEqual([]);
});

// --- VB5, the clearances -----------------------------------------------------------------------

/** The others VB5 holds the words clear of: plank numbers (digits, their marks and leaders aside), the title and the key. */
const OTHERS = {
  numbers: "main > [data-plan] .plan-plank:not(.plan-quiet)",
  title: "main [data-title]",
  key: "main [data-ship-key] .band-head, main [data-ship-key] .band-weeks",
};

/** The px between the words' painted glyphs and each other group's, up to 3 × GLYPH_CLEAR (Infinity past it). */
async function glyphGaps(page: Page) {
  const box = await page.evaluate((letters) => {
    const el = [...document.querySelectorAll(letters)].find(
      (e) => e.getClientRects().length > 0,
    );
    const r = el?.getBoundingClientRect();
    return r
      ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
      : null;
  }, KEEL_LETTERS);
  if (!box) return null;
  const vw = page.viewportSize() ?? { width: 0, height: 0 };
  const reach = 3 * GLYPH_CLEAR;
  const x0 = Math.max(0, Math.floor(box.left - reach));
  const y0 = Math.max(0, Math.floor(box.top - reach));
  const clip = {
    x: x0,
    y: y0,
    width: Math.min(vw.width, Math.ceil(box.right + reach)) - x0,
    height: Math.min(vw.height, Math.ceil(box.bottom + reach)) - y0,
  };
  const alone = (keep: string, extra = "") =>
    withCss(
      page,
      `html, body, body * { visibility: hidden !important; background: transparent !important; box-shadow: none !important; outline-color: transparent !important; border-color: transparent !important; }
${keep
  .split(",")
  .map((s) => `${s}, ${s} *`)
  .join(", ")} { visibility: visible !important; }
${extra}`,
      async () =>
        decodePng(await page.screenshot({ clip, omitBackground: true })),
    );
  const words = await alone(KEEL_LETTERS);
  const out: Record<string, number> = {};
  for (const [name, keep] of Object.entries(OTHERS)) {
    const other = await alone(
      keep,
      name === "numbers"
        ? "main > [data-plan] .plan-plank::after, main > [data-plan] .plan-plank::before { visibility: hidden !important; }"
        : "",
    );
    let best = Number.POSITIVE_INFINITY;
    const s = words.width / clip.width;
    const r = Math.ceil(reach * s);
    for (let y = 0; y < words.height; y++)
      for (let x = 0; x < words.width; x++) {
        if ((words.data[(y * words.width + x) * 4 + 3] ?? 0) < 128) continue;
        for (let dy = -r; dy <= r; dy++)
          for (let dx = -r; dx <= r; dx++) {
            const [ox, oy] = [x + dx, y + dy];
            if (ox < 0 || oy < 0 || ox >= other.width || oy >= other.height)
              continue;
            if ((other.data[(oy * other.width + ox) * 4 + 3] ?? 0) < 128)
              continue;
            best = Math.min(best, Math.hypot(dx, dy) / s);
          }
      }
    out[name] = best;
  }
  return out;
}

test(`VB5 the clearances: at 1440 x 900, 1366 x 625, 1024 x 768 and 768 x 1024, with WebGL refused and in Full at rest, the keel's words' painted glyphs stand ${GLYPH_CLEAR} px or more from every plank number's painted digits, the title's and the key's (Iris's design: 18.1 px at 1440, 11.5 at 1366, 5.6 from 115 at 1024)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  const errors: string[] = [];
  const lines: string[] = [];
  for (const [width, height] of SIX.slice(0, 4))
    for (const mode of [MODES_2D[0], { name: "Full", options: {} }] as const) {
      if (!mode) continue;
      const where = at(width, height);
      await guarded(
        `${where}, ${mode.name}`,
        async () => {
          const run = await openAt(browser, width, height, mode.options);
          try {
            if (mode.name === "Full") await restPlayed(run, REST);
            const gaps = await glyphGaps(run.page);
            expect
              .soft(gaps, `the keel's words shown, ${where}, ${mode.name}`)
              .not.toBeNull();
            if (!gaps) return;
            lines.push(
              `${where} ${mode.name}: ${Object.entries(gaps)
                .map(
                  ([k, v]) =>
                    `${k} ${Number.isFinite(v) ? v.toFixed(1) : "clear"}`,
                )
                .join(", ")}`,
            );
            for (const [name, gap] of Object.entries(gaps))
              expect
                .soft(
                  gap,
                  `px from the words' glyphs to the ${name}', ${where}, ${mode.name}`,
                )
                .toBeGreaterThanOrEqual(GLYPH_CLEAR);
          } finally {
            await run.close();
          }
        },
        errors,
      );
    }
  note(testInfo, "VB5", lines.join("; "));
  expect(errors, "windows that couldn't be read").toEqual([]);
});

/**
 * Decision 12 (Iris's "115 His rules" at 1280 x 800): VB4's wide words in the 3D, swept over the wide
 * form's windows, VA7's and S4's wide rows and four more.
 */
const WIDE_SWEEP = [
  [1920, 1080],
  [1440, 900],
  [1280, 800],
  [1300, 900],
  [1600, 1000],
  [1680, 1050],
] as const;

test(`VB4 the wide words across the wide form (Atlas's decision 12): in Full and in Calm at rest at ${WIDE_SWEEP.map(([w, h]) => at(w, h)).join(", ")}, where the band takes the wide form, rule 1's wide words stand ${LED_OUT_CLEAR_FULL} px or more from every led-out plank number (the 3D's, by its leaders) whose digits share their rows, and their glyphs ${GLYPH_CLEAR} px or more from every number's, the title's and the key's (VB5's read)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(600_000);
  const errors: string[] = [];
  const lines: string[] = [];
  for (const [width, height] of WIDE_SWEEP)
    for (const [name, options, mode] of [
      ["Full", {}, "Full at rest"],
      ["Calm", { stored: "calm" }, "Calm settled"],
    ] as const) {
      const where = `${at(width, height)}, ${name}`;
      await guarded(
        where,
        async () => {
          const run = await openModel(browser, { width, height, ...options });
          try {
            await run.goto("/");
            if (name === "Full") await restPlayed(run, REST);
            else await run.waitFor(REST);
            await arrived(run.page);
            const read = await keelWordsRead(run.page);
            const w = read.words.find((x) => x.shown);
            const form = await run.page.evaluate(() => {
              const wide = document.querySelector(
                "main > [data-plan] > .plan-wide",
              );
              return wide
                ? getComputedStyle(wide).getPropertyValue("--band-form").trim()
                : "";
            });
            if (form !== "wide") {
              lines.push(`${where}: the ${form || "no"} form, not read`);
              return;
            }
            expect
              .soft(w?.form, `the shown words' form, ${where}`)
              .toBe("wide");
            if (!w) return;
            const runs = await runsRead(run.page, seatedNow());
            const inPlank = runs
              ? await inPlankOf(run.page, runs, mode)
              : new Map<string, boolean>();
            const near = (runs?.runs ?? [])
              .filter((r) => inPlank.get(r.n) === false)
              .filter((r) =>
                w.lines.some(
                  (l) => r.digits.top < l.bottom && r.digits.bottom > l.top,
                ),
              )
              .map((r) => ({
                n: r.n,
                d: Math.min(...w.lines.map((l) => gapOf(l, r.digits))),
              }));
            const gaps = await glyphGaps(run.page);
            lines.push(
              `${where}: led out on the words' rows ${near.map((r) => `${r.n} at ${r.d.toFixed(1)}`).join(", ") || "none"}; glyphs ${Object.entries(
                gaps ?? {},
              )
                .map(
                  ([k, v]) =>
                    `${k} ${Number.isFinite(v) ? v.toFixed(1) : "clear"}`,
                )
                .join(", ")}`,
            );
            expect
              .soft(
                near
                  .filter((r) => r.d < LED_OUT_CLEAR_FULL)
                  .map((r) => `${r.n} at ${r.d.toFixed(1)} px`),
                `led-out numbers on the words' rows within ${LED_OUT_CLEAR_FULL} px, ${where}`,
              )
              .toEqual([]);
            for (const [k, gap] of Object.entries(gaps ?? {}))
              expect
                .soft(gap, `px from the words' glyphs to the ${k}', ${where}`)
                .toBeGreaterThanOrEqual(GLYPH_CLEAR);
          } finally {
            await run.close();
          }
        },
        errors,
      );
    }
  note(testInfo, "VB4 sweep", lines.join("; "));
  expect(errors, "windows that couldn't be read").toEqual([]);
});

// --- VB6, nothing a visitor uses moves ---------------------------------------------------------

test(`VB6 nothing a visitor uses moves: with WebGL refused and with scripts off, the contact links' foot is ${Object.entries(
  CONTACT_FOOT,
)
  .map(([w, f]) => `${f} at ${w}`)
  .join(
    ", ",
  )} (0.5 px), every box above the band (the h1, role, lead, notes and key-plan rows) is today's (e2e/fixtures/keel-above.json, main 9d4f03b, 0.5 px) and the layout shifts sum to 0; with WebGL refused at 1440 x 900 and 390 x 664 the LCP element is text outside the drawing; /crew has no ${KEEL_TIMBER} (the script bytes are B2.10's and G7's, unedited)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  const errors: string[] = [];
  for (const [width, height] of [...SIX, ...SHORT_PHONES])
    for (const mode of MODES_2D) {
      const where = at(width, height);
      await guarded(
        `${where}, ${mode.name}`,
        async () => {
          const run = await openAt(browser, width, height, mode.options);
          try {
            const read = await run.page.evaluate(() => {
              const shown = (el: Element) =>
                el.getClientRects().length > 0 &&
                el.checkVisibility({
                  visibilityProperty: true,
                  opacityProperty: true,
                });
              const contact = [
                ...document.querySelectorAll("main .title-contact a"),
              ].filter(shown);
              const observer = new PerformanceObserver(() => undefined);
              observer.observe({ type: "layout-shift", buffered: true });
              const cls = (
                observer.takeRecords() as (PerformanceEntry & {
                  value: number;
                })[]
              ).reduce((n, e) => n + e.value, 0);
              observer.disconnect();
              return {
                foot: Math.max(
                  ...contact.map((a) => a.getBoundingClientRect().bottom),
                ),
                cls,
              };
            });
            const ctx = `${where}, ${mode.name}`;
            expect
              .soft(
                Math.abs(read.foot - (CONTACT_FOOT[where] ?? 0)),
                `the contact links' foot ${read.foot} against ${CONTACT_FOOT[where]}, ${ctx}`,
              )
              .toBeLessThanOrEqual(0.5);
            expect.soft(read.cls, `layout shift, ${ctx}`).toBe(0);
            const above = await boxesAbove(run.page);
            const today = ABOVE[where] ?? {};
            const moved = Object.entries(today).flatMap(([name, t]) => {
              const b = above[name];
              if (!t) return b ? [`${name}: new`] : [];
              if (!b) return [`${name}: gone`];
              return t.some((v, i) => Math.abs(v - (b[i] ?? 0)) > 0.5)
                ? [`${name}: ${b.join(",")} (today ${t.join(",")})`]
                : [];
            });
            expect
              .soft(moved, `boxes above the band that moved, ${ctx}`)
              .toEqual([]);
            if (
              mode.name === "WebGL refused" &&
              (width === 1440 || width === 390)
            ) {
              const lcp = await run.page.evaluate(
                () =>
                  new Promise<{
                    tag: string;
                    text: string;
                    inPlan: boolean;
                  } | null>((done) => {
                    new PerformanceObserver((list) => {
                      const e = list.getEntries().at(-1) as
                        | (PerformanceEntry & { element: Element | null })
                        | undefined;
                      const el = e?.element ?? null;
                      done(
                        el
                          ? {
                              tag: el.tagName.toLowerCase(),
                              text: (el.textContent ?? "").trim().slice(0, 40),
                              inPlan:
                                el.closest("[data-plan], [data-model]") !==
                                null,
                            }
                          : null,
                      );
                    }).observe({
                      type: "largest-contentful-paint",
                      buffered: true,
                    });
                    setTimeout(() => done(null), 3000);
                  }),
              );
              expect
                .soft(lcp?.text, `the LCP element's text, ${ctx}`)
                .toBeTruthy();
              expect
                .soft(
                  ["img", "image", "canvas", "svg", "video"].includes(
                    lcp?.tag ?? "",
                  ),
                  `the LCP element (${lcp?.tag}) is an image or a drawing, ${ctx}`,
                )
                .toBe(false);
              expect
                .soft(lcp?.inPlan, `the LCP element in the drawing, ${ctx}`)
                .toBe(false);
            }
          } finally {
            await run.close();
          }
        },
        errors,
      );
    }
  const crew = await openModel(browser, { refuse: true });
  try {
    const response = await crew.page.goto("/crew");
    expect.soft(response?.status(), "/crew's status").toBe(200);
    expect
      .soft(
        await crew.page.evaluate(
          (t) => document.querySelectorAll(t).length,
          KEEL_TIMBER,
        ),
        `${KEEL_TIMBER} on /crew`,
      )
      .toBe(0);
  } finally {
    await crew.close();
  }
  note(testInfo, "VB6", `${errors.length} windows unread`);
  expect(errors, "windows that couldn't be read").toEqual([]);
});

// --- VB7, ink and contrast ---------------------------------------------------------------------

/** WCAG's ratio from two sRGB grey luminances (0 to 255). */
const greyRatio = (a: number, b: number) => {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [x, y] = [lin(a), lin(b)].sort((p, q) => q - p);
  return ((x ?? 0) + 0.05) / ((y ?? 0) + 0.05);
};

/** The words' colour and the ground under them (the words hidden, the median of their box). */
async function wordsContrast(page: Page) {
  const info = await page.evaluate((letters) => {
    const el = [...document.querySelectorAll(letters)].find(
      (e) => e.getClientRects().length > 0,
    );
    if (!el) return null;
    const r = el.getBoundingClientRect();
    let opacity = 1;
    for (let a: Element | null = el; a; a = a.parentElement)
      opacity *= Number(getComputedStyle(a).opacity);
    return {
      color: getComputedStyle(el).color,
      opacity,
      clip: {
        x: Math.floor(r.left),
        y: Math.floor(r.top),
        width: Math.ceil(r.right) - Math.floor(r.left),
        height: Math.ceil(r.bottom) - Math.floor(r.top),
      },
    };
  }, KEEL_LETTERS);
  if (!info) return null;
  const shot = await withCss(
    page,
    `${KEEL_LETTERS}, ${KEEL_LETTERS} * { visibility: hidden !important; }`,
    async () => decodePng(await page.screenshot({ clip: info.clip })),
  );
  const channel = (k: number) => {
    const v: number[] = [];
    for (let i = 0; i < shot.width * shot.height; i++)
      v.push(shot.data[i * 4 + k] ?? 0);
    return median(v);
  };
  const ground: Rgb = [channel(0), channel(1), channel(2)];
  const rgba = parseColor(info.color);
  if (!rgba) return null;
  const a = (rgba[3] ?? 1) * info.opacity;
  const ink: Rgb = [0, 1, 2].map(
    (k) => (rgba[k] ?? 0) * a + (ground[k] ?? 0) * (1 - a),
  ) as Rgb;
  return contrast(ink, ground);
}

test(`VB7 ink and contrast: at 1440 x 900, 1366 x 625, 1024 x 768 and 768 x 1024, light and dark, with WebGL refused and in Full at rest (over the hull's shadow, where the words have no film), the keel's words meet 4.5:1 against the pixels under them; in dark, with WebGL refused at the six windows, the 2D timber's body is ${DARK_TIMBER} (color-mix in oklab, the foreground 85% with the background; Atlas's decision 7) within 3 levels of luminance and stands 3:1 or more from the film (light is the outline's ink, VB1)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(420_000);
  const errors: string[] = [];
  const lines: string[] = [];
  for (const scheme of ["light", "dark"] as const)
    for (const [width, height] of SIX) {
      const where = at(width, height);
      const modes =
        width >= 768
          ? [MODES_2D[0], { name: "Full", options: {} }]
          : [MODES_2D[0]];
      for (const mode of modes) {
        if (!mode) continue;
        await guarded(
          `${where}, ${scheme}, ${mode.name}`,
          async () => {
            const run = await openAt(browser, width, height, {
              ...mode.options,
              scheme,
            });
            try {
              if (mode.name === "Full") await restPlayed(run, REST);
              const ctx = `${where}, ${scheme}, ${mode.name}`;
              if (width >= 768) {
                const ratio = await wordsContrast(run.page);
                lines.push(`${ctx}: ${ratio?.toFixed(2)}`);
                expect
                  .soft(ratio, `the keel's words' contrast, ${ctx}`)
                  .toBeGreaterThanOrEqual(4.5);
              }
              if (scheme === "dark" && mode.name !== "Full") {
                const read = await keelRead(run.page);
                const outline = await run.page.evaluate(() => {
                  const path = [
                    ...document.querySelectorAll(
                      "main > [data-plan] > .plan-view svg > path.ln-outline",
                    ),
                  ].find((p) => p.getClientRects().length > 0);
                  return path ? getComputedStyle(path).stroke : "";
                });
                const body = median(
                  interior(read).flatMap((c) =>
                    c.body === null ? [] : [c.body],
                  ),
                );
                const outlineL = lumOf(outline);
                lines.push(
                  `${ctx}: timber ${body.toFixed(1)}, outline ${outlineL.toFixed(1)}`,
                );
                expect
                  .soft(
                    Math.abs(body - DARK_TIMBER_L),
                    `the timber's body (${body.toFixed(1)}) against ${DARK_TIMBER}'s ${DARK_TIMBER_L.toFixed(1)} (the outline's ink ${outlineL.toFixed(1)}), ${ctx}`,
                  )
                  .toBeLessThanOrEqual(3);
                expect
                  .soft(
                    greyRatio(body, read.filmL),
                    `the timber against the film, ${ctx}`,
                  )
                  .toBeGreaterThanOrEqual(3);
              }
            } finally {
              await run.close();
            }
          },
          errors,
        );
      }
    }
  note(testInfo, "VB7", lines.join("; "));
  expect(errors, "windows that couldn't be read").toEqual([]);
});

// --- VB8, readers ------------------------------------------------------------------------------

test(`VB8 readers: at the six windows with WebGL refused, from 768 main's accessibility tree holds "${RULE_ONE}" exactly once, after the ship's caption ("The Theseus is this site", from 1024) or the since line (768), and no live region holds it; the timber is in an aria-hidden subtree and takes no focus; axe with the strict tags is clean, light and dark`, async ({
  browser,
}) => {
  test.setTimeout(300_000);
  const errors: string[] = [];
  for (const [width, height] of SIX)
    for (const scheme of ["light", "dark"] as const) {
      const where = at(width, height);
      await guarded(
        `${where}, ${scheme}`,
        async () => {
          const run = await openAt(browser, width, height, {
            refuse: true,
            scheme,
          });
          try {
            const ctx = `${where}, ${scheme}`;
            if (scheme === "light") {
              const text = ariaText(
                await run.page.locator("main").ariaSnapshot({ timeout: 5000 }),
              );
              const count = text.split(RULE_ONE).length - 1;
              if (width >= 768) {
                expect
                  .soft(count, `rule 1 in main's accessibility tree, ${ctx}`)
                  .toBe(1);
                const anchor =
                  width >= 1024
                    ? "The Theseus is this site"
                    : await run.page.evaluate(() =>
                        (
                          [
                            ...document.querySelectorAll("main [data-since]"),
                          ].find((e) => e.getClientRects().length > 0)
                            ?.textContent ?? ""
                        )
                          .replace(/\s+/g, " ")
                          .trim()
                          .slice(0, 20),
                      );
                expect
                  .soft(
                    anchor !== "" &&
                      text.indexOf(anchor) >= 0 &&
                      text.indexOf(anchor) < text.indexOf(RULE_ONE),
                    `rule 1 read after "${anchor}", ${ctx}`,
                  )
                  .toBe(true);
                const words = await keelWordsRead(run.page);
                expect
                  .soft(
                    words.words.filter((w) => w.live).length,
                    `keel words in a live region, ${ctx}`,
                  )
                  .toBe(0);
              }
              const timber = await keelRead(run.page);
              expect
                .soft(
                  [timber.ariaHidden, timber.focusable],
                  `the timber hidden and unfocusable, ${ctx}`,
                )
                .toEqual([true, false]);
            }
            const axe = await new AxeBuilder({ page: run.page })
              .withTags(AXE_TAGS)
              .analyze();
            expect
              .soft(
                axe.violations.map((v) => `${v.id}: ${v.nodes.length}`),
                `axe on /, ${ctx}`,
              )
              .toEqual([]);
          } finally {
            await run.close();
          }
        },
        errors,
      );
    }
  expect(errors, "windows that couldn't be read").toEqual([]);
});
