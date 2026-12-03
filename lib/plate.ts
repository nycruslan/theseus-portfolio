import type { CaseStudy } from "@/content/work";

/**
 * A case study's system as a drawing (.crew/sprint/87/contract.md, "The rules"; Iris's calls in
 * .crew/sprint/87/calls-iris.md): its stages lettered on a grid, each stage's kind by the hatch
 * rule, and each figure placed as an extent over a run of stages or on the plate's Detail. This
 * is the one flow-to-geometry function: the plate draws it (components/plate.tsx), the key plan's
 * silhouette on / reads it (lib/key-plan.ts), and the grow-into-plate (Gc) is to read it too.
 */

/**
 * Iris's hatch calls (calls-iris.md, "The hatch calls"): the parts that name a system the platform
 * reads from or writes to. An end stage is hatched only when every part in it is one of these.
 */
const OUTSIDE = new Set([
  "Internal systems",
  "System of record",
  "Internal APIs",
  "Databases",
  "AWS Bedrock",
  "Azure OpenAI",
  "Anthropic API",
]);

/**
 * The figures drawn apart, on the Detail (rule 2): a share of one quantity, drawn to proportion,
 * and a comparison whose two lengths aren't stated. Iris's calls, keyed by the figure's label.
 */
const DETAIL = new Set([
  "Manual processing cut on the flagship workflow",
  "Typical feature ship time",
]);

/**
 * Iris's notes map (calls-iris.md, "Notes"): which stage each Key decision's lead is noted on,
 * by a part of that stage. A lead the map doesn't place goes in the title block's Note
 * (components/plate.tsx).
 */
const NOTED_ON: Record<string, string> = {
  "Replay-from-step.": "LangGraph orchestrator",
  "Typed messages between agents.": "Claude agents",
  "Per-agent memory, not shared.": "Claude agents",
  "Human checkpoint on irreversible writes, never on reads.":
    "Human checkpoint on writes",
  "Per-domain index, not one big lake.": "Dense retrieval",
  "Re-ranker is small and aggressive.": "Cross-encoder re-rank",
  "Servers are libraries, not services.": "MCP servers, in-process",
  "Schema is enforced at the boundary.": "MCP servers, in-process",
  "Observability is mandatory, not optional.": "Auth",
  "Route on use case, not team preference.": "Routing by use case",
  "Failover is automatic and silent.": "Routing by use case",
  "Cost dashboards are public.": "Routing by use case",
  "Structured extraction, not summarization.": "Claude Vision",
  "Multi-model pass on disagreement.": "Gemini on disagreement",
  "The human reviews the report, not the doc.": "JSON report for the analyst",
};

/** A human checkpoint is drawn as a valve on the path into its box (calls-iris.md, A1 refined 2). */
const CHECKPOINT = /\bcheckpoint\b/i;

/** Hatched: an end that is outside systems. Outlined: an end that is a caller, an input or an output. */
export type StageKind = "hatched" | "outlined" | "own";

export type PlateStage = {
  letter: string;
  parts: string[];
  kind: StageKind;
  /** Where each part's centre sits across the stage, as a share of its height (0 to 1). */
  centres: number[];
  /** A checkpoint: the path into it carries a valve in place of its arrowhead. */
  valve: boolean;
};

/** How a Detail figure is drawn: a share cut from a whole, two lengths not to scale, or one line. */
export type DetailDrawing =
  | { kind: "share"; share: number }
  | { kind: "versus" }
  | { kind: "line" };

export type PlateFigure = {
  /** The figure's index in the study's metrics. */
  index: number;
  value: string;
  label: string;
  /** The contract's `data-to`: "stages:B-D" or "detail". */
  to: string;
} & (
  | {
      on: "stages";
      /** The run, as stage indexes, first and last inclusive. */
      from: number;
      until: number;
      /** Which tier it takes, 0 first: figures over overlapping runs take different tiers. */
      tier: number;
    }
  | { on: "detail"; drawing: DetailDrawing }
);

export type PlateGeometry = {
  stages: PlateStage[];
  figures: PlateFigure[];
  /** How many tiers the extents take. */
  tiers: number;
  notes: PlateNote[];
};

/** A Key decision's lead, with the stage it is noted on, or null when set apart. */
export type PlateNote = { lead: string; at: number | null };

const letterOf = (index: number) => String.fromCharCode(65 + index);

function kindOf(parts: string[], index: number, count: number): StageKind {
  const end = index === 0 || index === count - 1;
  if (!end) return "own";
  return parts.every((part) => OUTSIDE.has(part)) ? "hatched" : "outlined";
}

function drawingOf(value: string): DetailDrawing {
  const share = value.match(/(\d+(?:\.\d+)?)\s*%/);
  if (share) return { kind: "share", share: Number(share[1]) / 100 };
  return /\bvs\.?\s/.test(value) ? { kind: "versus" } : { kind: "line" };
}

/**
 * The run a figure measures, by the contract's three rules in order: the stage whose part its
 * label names, word for word (rule 1); the Detail (rule 2); else the platform's own stages, those
 * neither hatched nor outlined (rule 3).
 */
function runOf(
  label: string,
  stages: PlateStage[],
): { from: number; until: number } | null {
  // Whole words only, so a part can't match inside a longer word. Lookarounds rather than \b,
  // since a part may begin or end with a non-word character ("Sparse retrieval (BM25)").
  const names = (part: string) =>
    new RegExp(
      `(?<!\\w)${part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\w)`,
      "i",
    ).test(label);
  const at = stages.findIndex((stage) => stage.parts.some(names));
  if (at !== -1) return { from: at, until: at };
  if (DETAIL.has(label)) return null;
  const own = stages.flatMap((stage, i) => (stage.kind === "own" ? [i] : []));
  const from = own[0] ?? 0;
  return { from, until: own.at(-1) ?? from };
}

export function plateGeometry(study: CaseStudy): PlateGeometry {
  const count = study.flow.length;
  const stages = study.flow.map((parts, i) => ({
    letter: letterOf(i),
    parts,
    kind: kindOf(parts, i, count),
    centres: parts.map((_, j) => (j + 0.5) / parts.length),
    valve: parts.length === 1 && CHECKPOINT.test(parts[0] ?? ""),
  }));

  // Each extent takes the first tier where it overlaps no extent already set.
  const taken: { from: number; until: number; tier: number }[] = [];
  const figures = study.metrics.map((metric, index): PlateFigure => {
    const run = runOf(metric.label, stages);
    if (!run) {
      return {
        index,
        ...metric,
        to: "detail",
        on: "detail",
        drawing: drawingOf(metric.value),
      };
    }
    let tier = 0;
    while (
      taken.some(
        (t) => t.tier === tier && t.from <= run.until && run.from <= t.until,
      )
    ) {
      tier += 1;
    }
    taken.push({ ...run, tier });
    return {
      index,
      ...metric,
      to: `stages:${letterOf(run.from)}-${letterOf(run.until)}`,
      on: "stages",
      ...run,
      tier,
    };
  });

  const leads = study.sections.find((s) => s.id === "decisions")?.points ?? [];
  const notes = leads.map(({ lead }) => {
    const part = NOTED_ON[lead];
    const at = stages.findIndex((stage) => stage.parts.some((p) => p === part));
    return { lead, at: at === -1 ? null : at };
  });

  return {
    stages,
    figures,
    tiers: taken.reduce((most, t) => Math.max(most, t.tier + 1), 0),
    notes,
  };
}
