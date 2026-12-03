import { type Callout, SILHOUETTE, type Silhouette } from "@/lib/key-plan";

/**
 * A system drawn small, as /'s key plan draws it (lib/key-plan.ts): the path through its stages,
 * the hatch in an outside system's boxes, and each stage with its plate's kind and valve, for the
 * checks to match against the plate. Lines only, and hidden from assistive tech: the system's
 * title and figures are the page's text. Its strokes are the stylesheet's.
 */
export function SystemDrawing({
  silhouette,
  className,
}: {
  silhouette: Silhouette;
  className: string;
}) {
  return (
    <svg
      viewBox={`0 ${-SILHOUETTE.height / 2} ${SILHOUETTE.width} ${SILHOUETTE.height}`}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path className="sil-path" d={silhouette.path} />
      {silhouette.hatch ? (
        <path className="sil-hatch" d={silhouette.hatch} />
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
  );
}

/** A figure and its label, the value set apart as the key plan and the plate set it. */
export function CalloutLine({
  callout,
  className,
}: {
  callout: Callout;
  className: string;
}) {
  return (
    <p data-callout={callout.index} className={className}>
      <span className="callout-value">{callout.value}</span>{" "}
      <span>{callout.label}</span>
    </p>
  );
}
