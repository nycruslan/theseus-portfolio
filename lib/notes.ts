import type { CaseStudy } from "@/content/work";

/**
 * His calls on / (.crew/sprint/95/first-contract.md, J1 and J2; Iris's "My calls" 1 in
 * .crew/sprint/95/direction-iris.md): one Key decision per system, in the key plan's order, each
 * quoted from its case study and linked to its reason there. The short names are the crew's labels,
 * so they carry no digit; the words beside them are always his.
 */
const NOTES: readonly (readonly [slug: string, lead: string, short: string])[] =
  [
    [
      "multi-agent-platform",
      "Human checkpoint on irreversible writes, never on reads.",
      "Orchestration",
    ],
    ["hybrid-rag", "The eval harness is the artifact.", "Retrieval"],
    ["mcp-servers", "Servers are libraries, not services.", "MCP servers"],
    ["ai-gateway", "Route on use case, not team preference.", "Gateway"],
    ["document-ai", "The human reviews the report, not the doc.", "Documents"],
  ];

export type Note = { slug: string; lead: string; short: string; href: string };

/**
 * The view transition name a pressed note shares with its lead in the study's Key decisions, one
 * per system, so a note can only ever land on its own lead (app/globals.css, "His call lands").
 * Set inline as `--note`; CSS names the note only while it's pressed.
 */
export const noteName = (slug: string) => `note-${slug}`;

/**
 * The notes, in the table's order, each only while its study still holds that lead, word for word,
 * among its Key decisions: a call that leaves its source leaves the page, and the others keep their
 * places. The href is where the lead stands, the study's `#decisions`.
 */
export function notes(studies: readonly CaseStudy[]): Note[] {
  return NOTES.flatMap(([slug, lead, short]) => {
    const decisions = studies
      .find((study) => study.slug === slug)
      ?.sections.find((section) => section.id === "decisions");
    return decisions?.points?.some((point) => point.lead === lead)
      ? [{ slug, lead, short, href: `/work/${slug}#decisions` }]
      : [];
  });
}
