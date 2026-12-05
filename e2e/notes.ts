import type { CaseStudy } from "../content/work";

// The notes' oracle (Ja, .crew/sprint/95/first-contract.md, "The five notes"), written from the
// contract's table and never from the page's code (lib/notes.ts), so the two rules check each other.

/** A note: its system's slug, the study's lead it quotes, and the crew's short name for the system. */
export type Note = { slug: string; lead: string; short: string };

/** The contract's table, word for word, in the key plan's order. */
export const NOTES: readonly Note[] = [
  {
    slug: "multi-agent-platform",
    lead: "Human checkpoint on irreversible writes, never on reads.",
    short: "Orchestration",
  },
  {
    slug: "hybrid-rag",
    lead: "The eval harness is the artifact.",
    short: "Retrieval",
  },
  {
    slug: "mcp-servers",
    lead: "Servers are libraries, not services.",
    short: "MCP servers",
  },
  {
    slug: "ai-gateway",
    lead: "Route on use case, not team preference.",
    short: "Gateway",
  },
  {
    slug: "document-ai",
    lead: "The human reviews the report, not the doc.",
    short: "Documents",
  },
];

/** The note that stands alone where five don't fit: the flagship's. */
export const FLAGSHIP = "multi-agent-platform";

/** Where a note leads: its study's Key decisions. */
export const noteHref = (slug: string) => `/work/${slug}#decisions`;

/**
 * The rule (J2): a row shows only while the study with its slug holds, in its Key decisions (the
 * section whose id is "decisions"), a point whose lead equals the table's, character for character.
 * The rows keep the table's order.
 */
export function notesOf(
  studies: readonly Pick<CaseStudy, "slug" | "sections">[],
): Note[] {
  return NOTES.filter(({ slug, lead }) =>
    studies
      .find((study) => study.slug === slug)
      ?.sections.find((section) => section.id === "decisions")
      ?.points?.some((point) => point.lead === lead),
  );
}

/** `studies` with `slug`'s decision whose lead is `lead` given `to` as its lead instead. */
export function withLead(
  studies: readonly CaseStudy[],
  slug: string,
  lead: string,
  to: string,
): CaseStudy[] {
  return studies.map((study) =>
    study.slug !== slug
      ? study
      : {
          ...study,
          sections: study.sections.map((section) => ({
            ...section,
            points: section.points?.map((point) =>
              point.lead === lead ? { ...point, lead: to } : point,
            ),
          })),
        },
  );
}

/** `studies` with every Key decisions section's points removed: no leads to quote. */
export const withoutLeads = (studies: readonly CaseStudy[]): CaseStudy[] =>
  studies.map((study) => ({
    ...study,
    sections: study.sections.map((section) =>
      section.id === "decisions" ? { ...section, points: [] } : section,
    ),
  }));

/** `studies` with `slug`'s decisions section given another id: its leads stand outside Key decisions. */
export const withDecisionsMoved = (
  studies: readonly CaseStudy[],
  slug: string,
): CaseStudy[] =>
  studies.map((study) =>
    study.slug !== slug
      ? study
      : {
          ...study,
          sections: study.sections.map((section) =>
            section.id === "decisions"
              ? { ...section, id: "elsewhere" }
              : section,
          ),
        },
  );

// ---------------------------------------------------------------------------------------------
// Where the notes stand (plan.md, calls 1 to 3; Forge's build in .crew/sprint/96/).

/**
 * The windows where the flagship's note stands alone (J3): below 1024 where the window is under
 * 360 wide or 600 tall, and 1024 to 1279 under 720 tall.
 */
export const FLAGSHIP_ALONE: readonly (readonly [number, number])[] = [
  [320, 568],
  [375, 548],
  [360, 560],
  [792, 575],
  [1024, 640],
];

/**
 * Whether the notes stand in the key plan's rows at a window: where it takes two columns beside
 * the name, from 1280 under 900 tall or wider than 13:8 (fit 1, lib/trials-fits.ts). Under the lead
 * everywhere else, 1024 x 768 included: Iris's call during the build (.crew/sprint/96/decisions.md).
 */
export function placementAt(width: number, height: number): "rows" | "lead" {
  return width >= 1280 && (height < 900 || width / height >= 13 / 8)
    ? "rows"
    : "lead";
}
