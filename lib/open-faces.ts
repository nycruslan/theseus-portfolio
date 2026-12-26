// Which planks on `/` keep an open face (.crew/sprint/119/contract.md, rule 1; .crew/sprint/120/
// contract.md, rule 1), one rule for the faces the sheet renders (components/open-faces.tsx) and the
// drawing's links to them (components/lines-plan.tsx), so a press never points at a face the page
// lacks.

/**
 * The sprints with a face, in merge order: every merged plank aboard, so not an original or a plank
 * since replaced. Nor the plank on the pencil's seat, which is out while the pencil is drawn, unless
 * the pencil is that plank's own sprint: the feed still pencils a sprint for minutes after it merges,
 * and on every preview, and its face stays so the door and the boxed number agree from the server's
 * render on (.crew/sprint/120/decisions.md 1). Merge order is `data-merged`'s, the sprints ascending,
 * which leaves the undated newest last.
 *
 * Every plank aboard keeps its face since sprint 127 (.crew/sprint/127/decisions.md 1). A face's
 * words, elements and seat rule are in /'s HTML twice, as markup and in the page's flight data: the
 * 22 cost 3,154 B more than the newest 12 by E23's gzip on the default server (35,296 to 38,450 B,
 * G7's reads on the sprint's base and its build), inside the sprint's 3,584, and 2,221 B on the
 * early site (35,620 to 37,841 B). Until then only the newest 12 kept one, under Hb1's 4,096 B
 * (sprint 119's report). A press on a plank with no face still opens its sprint's page in the Log
 * (components/lines-plan.tsx).
 */
export function facedOf(
  seats: ReadonlyMap<string, number>,
  pencil?: { seat: string; sprint: number } | null,
): number[] {
  return [...seats]
    .filter(
      ([seat, sprint]) => seat !== pencil?.seat || sprint === pencil.sprint,
    )
    .map(([, sprint]) => sprint)
    .sort((a, b) => a - b);
}
