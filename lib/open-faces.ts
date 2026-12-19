// Which planks on `/` keep an open face (.crew/sprint/119/contract.md, rule 1), one rule for the
// faces the sheet renders (components/open-faces.tsx) and the drawing's links to them
// (components/lines-plan.tsx), so a press never points at a face the page lacks.

/**
 * The newest planks that keep a face in the HTML. Every word, element and seat rule of a face is in
 * /'s HTML twice, once as markup and once in the page's flight data, at about 300 B gzip a face, and
 * Hb1 may add 4,096 B to /'s HTML. So the oldest lose their faces first, and their presses keep
 * /log/N. Measured by E23's method on the default server with the records of 18 Dec (22 aboard, 97
 * to 118), against Ha's merged base's 31,146 B: 12 faces add 3,944 B, and a 13th would take it past
 * 4,096 (sprint 119's report). The floor is the newest 8.
 */
const FACES = 12;

/**
 * The sprints with a face, in merge order: every merged plank aboard, so not the pencil (its seat's
 * plank is out while it is drawn), an original or a plank since replaced, the newest FACES of them.
 * Merge order is `data-merged`'s, the sprints ascending, which leaves the undated newest last.
 */
export function facedOf(
  seats: ReadonlyMap<string, number>,
  pencilSeat?: string,
): number[] {
  return [...seats]
    .filter(([seat]) => seat !== pencilSeat)
    .map(([, sprint]) => sprint)
    .sort((a, b) => a - b)
    .slice(-FACES);
}
