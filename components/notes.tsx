// Relative, not `@/`: J2's check renders this in Playwright's runner, which doesn't map tsconfig's
// paths (.crew/sprint/96/).
import type { CSSProperties } from "react";
import { type CaseStudy, caseStudies } from "../content/work";
import { noteName, notes } from "../lib/notes";

/**
 * His calls under the lead (.crew/sprint/95/first-contract.md; Iris's "What Ja's contract must hold
 * me to" in .crew/sprint/95/direction-iris.md): the five notes, each his Key decision word for word
 * and a link to its reason, with the system's short name beside it. In the title block after the
 * lead, so it is read and tabbed after the bio and before the contact links. Below 1024 it stands
 * above the links; from 1024 under the lead wherever the key plan is one column, and where it is two
 * the notes go into its rows instead (components/key-plan.tsx). One placement is ever shown: the
 * flagship's note alone where five don't fit, and none where even one would push the drawing out of
 * the window or, from 1024 to 1279, the band under its floor (app/globals.css, "His calls"). /read
 * sets the same block after its contact row, all five at every window (.crew/sprint/97/, call 5).
 * Server HTML, no script.
 * `studies` is for the checks' fixtures; the page passes none.
 */
export function Notes({
  studies = caseStudies,
}: {
  studies?: readonly CaseStudy[];
}) {
  const shown = notes(studies);
  if (shown.length === 0) return null;
  return (
    <div data-notes="" className="notes">
      <p>Notes</p>
      <ul>
        {shown.map((note) => (
          <li key={note.slug}>
            <a
              data-note={note.slug}
              href={note.href}
              // The name it takes while pressed, for the move to its lead (app/globals.css, "His
              // call lands").
              style={{ "--note": noteName(note.slug) } as CSSProperties}
            >
              {note.lead}
            </a>{" "}
            <span>{note.short}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
