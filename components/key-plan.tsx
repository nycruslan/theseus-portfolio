import type { CSSProperties } from "react";
import { PlateOpens, plateName } from "@/components/plate";
import { profile } from "@/content/profile";
import { caseStudies } from "@/content/work";
import { type Callout, keyPlan, SILHOUETTE } from "@/lib/key-plan";
import { leads, PARTICULARS_COMPANY } from "@/lib/particulars";
import { studyPath } from "@/lib/portfolio";

/**
 * The key plan (.crew/sprint/88/contract.md; Iris's A2 and "The corner: my calls" in
 * .crew/sprint/86/direction-iris.md): the AI platform Ruslan leads, each of his five systems named,
 * drawn small and dimensioned with his figures, in the drawing's right-hand corner from 1024 px and
 * after the contact links below it (app/globals.css, "The key plan"). Server HTML with no script:
 * the words are the owner's, quoted from his case studies and his JPMorgan summary; the crew's own
 * lettering carries no digit. No heading, section, figure or nav, which the page's other checks
 * count. Each title is the one link to its case study.
 */
export function KeyPlan() {
  const summary = profile.experience.find(
    (role) => role.company === PARTICULARS_COMPANY,
  )?.summary;
  const lead = summary ? leads(summary) : null;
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
          </li>
        ))}
      </ol>
    </div>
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
