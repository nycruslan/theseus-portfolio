import type { CaseStudy } from "@/content/work";
// Relative, not `@/`: lib/card.ts loads this module, and the e2e checks load lib/card.ts in
// Playwright's runner, which doesn't map tsconfig's paths.
import { type PlateStage, plateGeometry, type StageKind } from "./plate";

/**
 * The key plan on / (.crew/sprint/88/contract.md, "The rules"; Iris's A2 in
 * .crew/sprint/86/direction-iris.md): each of Ruslan's systems as a row, its title, its plate's
 * elevation drawn small, and the figures the particulars used to quote, now quoted from his case
 * studies. The silhouette reads the plate's own model (lib/plate.ts), so the two never disagree on
 * a system's stages, their kinds or its checkpoint.
 */

/**
 * The callouts, by the contract's table, in its order: a study's slug and a metric's label. A
 * callout shows only while its study holds a metric with that label; a metric not listed here
 * stays on its plate, one press away.
 */
const CALLOUTS: readonly (readonly [slug: string, label: string])[] = [
  ["multi-agent-platform", "Employees using it firm-wide"],
  ["multi-agent-platform", "Manual processing cut on the flagship workflow"],
  ["hybrid-rag", "Retrieval precision improvement"],
  ["mcp-servers", "Typical feature ship time"],
  ["ai-gateway", "Product teams routing through"],
  ["document-ai", "Use case"],
];

/** A figure on the key plan: its index in the study's metrics, the contract's `data-callout`. */
export type Callout = { index: number; value: string; label: string };

export type SilhouetteStage = {
  /** The plate's grid letter, A first. */
  letter: string;
  kind: StageKind;
  valve: boolean;
  /** Its parts' boxes, and for a checkpoint the valve on the path into it, as one path's data. */
  d: string;
};

export type Silhouette = {
  /** The path through the stages: the runs between them and a fork's split and rejoin. */
  path: string;
  /** The hatch marks inside the hatched stages' boxes, in pencil. */
  hatch: string;
  stages: SilhouetteStage[];
};

export type KeyPlanRow = {
  study: CaseStudy;
  callouts: Callout[];
  silhouette: Silhouette;
};

/**
 * The drawing's box, in px at its 88 px size: the path runs along y = 0, and the tallest stack
 * (four parts) reaches 11.25 either side of it. The SVG scales it to its width; its lines keep
 * their weight (app/globals.css, "The key plan").
 */
export const SILHOUETTE = { width: 88, height: 26 } as const;

/**
 * The lengths, in the same px: a part's side, a rung from a fork's rail to its parts, the run a
 * valve sits on and half its bowtie, and the margin that keeps the end boxes' lines whole.
 */
const BOX = 6;
const RUNG = 5;
const VALVE = 10;
const BOWTIE = 3.5;
const EDGE = 1;

const n = (value: number) => Math.round(value * 100) / 100;

/** A stack of `count` parts: each part's side and the y of each one's centre. */
function stackOf(count: number) {
  const pitch = count > 1 ? Math.min(10, 18 / (count - 1)) : 0;
  const side = count >= 4 ? 4 : BOX;
  const ys = Array.from(
    { length: count },
    (_, i) => (i - (count - 1) / 2) * pitch,
  );
  return { side, ys };
}

const box = (x: number, y: number, side: number) =>
  `M${n(x)} ${n(y - side / 2)}h${side}v${side}h${-side}z`;

/**
 * The plate's elevation at small scale: each stage a box per part, stacked where they sit side by
 * side, the path between the stages, a fork's split and rejoin as the plate's riser draws them (a
 * rail across the stack, a rung to each part), and a checkpoint's valve (bowtie and T-bar) on the
 * run into its box. The runs share what width the stages leave, so every silhouette is the same
 * width.
 */
function silhouetteOf(stages: PlateStage[]): Silhouette {
  const last = stages.length - 1;
  const blocks = stages.map((stage, i) => {
    const fork = stage.parts.length > 1;
    const into = fork && i > 0 ? RUNG : 0;
    const out = fork && i < last ? RUNG : 0;
    const valve = stage.valve ? VALVE : 0;
    const { side } = stackOf(stage.parts.length);
    return { into, out, valve, width: valve + into + side + out };
  });
  const used = blocks.reduce((sum, b) => sum + b.width, 0);
  const run = (SILHOUETTE.width - EDGE * 2 - used) / Math.max(1, last);

  let path = "";
  let hatch = "";
  let x = EDGE;
  const drawn = stages.map((stage, i) => {
    const block = blocks[i] ?? { into: 0, out: 0, valve: 0 };
    let d = "";
    if (i > 0) {
      const into = runInto(x, x + run + block.valve, stage.valve);
      path += into.path;
      d += into.valve;
      x += run + block.valve;
    }
    const lines = stackLines(stage, x, block.into, block.out);
    path += lines.path;
    hatch += lines.hatch;
    x = lines.right;
    return {
      letter: stage.letter,
      kind: stage.kind,
      valve: stage.valve,
      d: d + lines.boxes,
    };
  });
  return { path, hatch, stages: drawn };
}

/** The run from one stage to the next; into a checkpoint it is broken by the valve, its bowtie's
 * two tips on the run and its T-bar above. */
function runInto(start: number, end: number, valve: boolean) {
  if (!valve) return { path: `M${n(start)} 0H${n(end)}`, valve: "" };
  const mid = start + (end - start) / 2;
  const [a, b] = [mid - BOWTIE, mid + BOWTIE];
  return {
    path: `M${n(start)} 0H${n(a)}M${n(b)} 0H${n(end)}`,
    valve: `M${n(a)} -3v6L${n(b)} -3v6zM${n(mid)} 0v-7m-3 0h6`,
  };
}

/** A stage's parts from `x`: their boxes, the rails and rungs into and out of a stack, and the
 * hatch in an outside system's boxes. */
function stackLines(stage: PlateStage, x: number, into: number, out: number) {
  const { side, ys } = stackOf(stage.parts.length);
  const left = x + into;
  const right = left + side + out;
  const [top, bottom] = [ys[0] ?? 0, ys.at(-1) ?? 0];
  let path = into ? `M${n(x)} ${n(top)}V${n(bottom)}` : "";
  if (out) path += `M${n(right)} ${n(top)}V${n(bottom)}`;
  let boxes = "";
  let hatch = "";
  for (const y of ys) {
    if (into) path += `M${n(x)} ${n(y)}H${n(left)}`;
    if (out) path += `M${n(left + side)} ${n(y)}H${n(right)}`;
    boxes += box(left, y, side);
    if (stage.kind === "hatched") {
      hatch += `M${n(left)} ${n(y + side / 2)}l${side} ${-side}`;
    }
  }
  return { path, boxes, hatch, right };
}

/** The rows, in the studies' order, each with its callouts in the table's order. */
export function keyPlan(studies: readonly CaseStudy[]): KeyPlanRow[] {
  return studies.map((study) => {
    const callouts = CALLOUTS.flatMap(([slug, label]) => {
      if (slug !== study.slug) return [];
      const index = study.metrics.findIndex((m) => m.label === label);
      const metric = study.metrics[index];
      return metric
        ? [{ index, value: metric.value, label: metric.label }]
        : [];
    });
    return {
      study,
      callouts,
      silhouette: silhouetteOf(plateGeometry(study).stages),
    };
  });
}
