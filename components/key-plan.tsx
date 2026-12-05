import type { CSSProperties } from "react";
import { PlateOpens, plateName } from "@/components/plate";
import { profile } from "@/content/profile";
import { caseStudies } from "@/content/work";
import { type Callout, keyPlan, SILHOUETTE } from "@/lib/key-plan";
import { type Note, noteName, notes } from "@/lib/notes";
import { leads, PARTICULARS_COMPANY } from "@/lib/particulars";
import { studyPath } from "@/lib/portfolio";

/**
 * The key plan (.crew/sprint/88/contract.md; Iris's A2 and "The corner: my calls" in
 * .crew/sprint/86/direction-iris.md): the AI platform Ruslan leads, each of his five systems named,
 * drawn small and dimensioned with his figures, in the drawing's right-hand corner from 1024 px and
 * after the contact links below it (app/globals.css, "The key plan"). Server HTML with no script:
 * the words are the owner's, quoted from his case studies and his JPMorgan summary; the crew's own
 * lettering carries no digit. No heading, section, figure or nav, which the page's other checks
 * count. Each title links to its case study; where the rows hold his notes, a row's note links to
 * the same study's Key decisions (`#decisions`), where its reason stands.
 */
export function KeyPlan() {
  const summary = profile.experience.find(
    (role) => role.company === PARTICULARS_COMPANY,
  )?.summary;
  const lead = summary ? leads(summary) : null;
  // His call on each system, the one under the lead (lib/notes.ts), for where the rows stand in two
  // columns and the notes go into them (app/globals.css, "His calls").
  const noted = new Map(notes(caseStudies).map((note) => [note.slug, note]));
  return (
    <div data-key-plan="" className="key-plan">
      <PlateOpens />
      <p className="key-head">
        Key plan <span>Each opens its case study</span>
      </p>
      {lead ? (
        <p data-leads="" className="key-leads">
          <span>{lead.term}</span> <span>{lead.phrase}</span>
        </p>
      ) : null}
      <ol className="key-rows">
        {keyPlan(caseStudies).map(({ study, callouts, silhouette }) => (
          <li key={study.slug} data-system={study.slug}>
            <a href={studyPath(study)}>{study.title}</a>
            <svg
              viewBox={`0 ${-SILHOUETTE.height / 2} ${SILHOUETTE.width} ${SILHOUETTE.height}`}
              aria-hidden="true"
              focusable="false"
              // The name it shares with its plate, for the move to it (app/globals.css, "The plate
              // opens").
              style={{ "--plate": plateName(study) } as CSSProperties}
            >
              <path className="key-path" d={silhouette.path} />
              {silhouette.hatch ? (
                <path className="key-hatch" d={silhouette.hatch} />
              ) : null}
              {silhouette.stages.map((stage) => (
                <path
                  key={stage.letter}
                  data-stage=""
                  data-kind={stage.kind}
                  data-valve={stage.valve ? "" : undefined}
                  d={stage.d}
                />
              ))}
            </svg>
            {callouts.map((callout) => (
              <CalloutLine key={callout.index} callout={callout} />
            ))}
            <RowNote note={noted.get(study.slug)} />
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * The system's note in its row, after its figures, so Tab reaches it right after the system's link.
 * Shown only where the notes stand in the rows; the row's label is "Note".
 */
function RowNote({ note }: { note: Note | undefined }) {
  if (!note) return null;
  return (
    <p className="key-note">
      <span>Note</span>{" "}
      <a
        data-note={note.slug}
        href={note.href}
        // The name it takes while pressed (app/globals.css, "His call lands").
        style={{ "--note": noteName(note.slug) } as CSSProperties}
      >
        {note.lead}
      </a>
    </p>
  );
}

/** A figure and its label, the value set apart as the plate sets it. */
function CalloutLine({ callout }: { callout: Callout }) {
  return (
    <p data-callout={callout.index} className="key-callout">
      <span className="key-value">{callout.value}</span>{" "}
      <span>{callout.label}</span>
    </p>
  );
}
