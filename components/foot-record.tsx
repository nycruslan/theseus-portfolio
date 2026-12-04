import { RestSentence, signatures } from "@/components/revisions";
import { crewCount } from "@/lib/crew-key";
import type { Layer } from "@/lib/live-layer";
import type { SprintEntry } from "@/lib/sprint-log";

const NONE = "—";

/** Ink, underlined as the sheet's other links, a 24 px target that keeps its line's height. */
const LOG_LINK =
  "inline-block py-1 -my-1 whitespace-nowrap text-foreground underline decoration-1 underline-offset-[3px] hover:decoration-2";

/**
 * A revision as one line (.crew/sprint/91/direction-iris.md, "Type"): number · goal · who drew,
 * checked and tested it · who approved it. The names are the table's cells, the ones that hold
 * nobody ("—") left out, so the line reads as a signature, not a row of dashes; as in the table,
 * a page translator leaves the crew's names alone.
 */
function RevisionLine({
  sprint,
  goal,
  cells,
  approved,
  live = false,
}: {
  sprint: number;
  goal: string;
  cells: readonly string[];
  approved: string;
  /** The sprint is being drawn now: "drawing now" follows, in copper. */
  live?: boolean;
}) {
  const names = cells.filter((cell) => cell !== NONE).join(", ") || NONE;
  // Three parts, so from 1024 the goal alone takes the ellipsis (app/globals.css, "The sheet").
  return (
    <>
      <span>{`${sprint} · `}</span>
      <span className="foot-goal">{goal}</span>
      <span>
        {" · "}
        <span translate="no">{names}</span>
        {` · ${approved}`}
        {live ? (
          <>
            {" "}
            <span data-drawing="" className="rev-drawing">
              <span aria-hidden="true" className="rev-dot" />
              drawing now
            </span>
          </>
        ) : null}
      </span>
    </>
  );
}

/**
 * The sheet's foot (.crew/sprint/91/first-contract.md, U4; direction-iris.md, "Type"): the crew's
 * record in two lines, so the first screen says who did the work while the table opens the second.
 * The count, the Log's own, with the one link to it; then the line the revision block leads with,
 * by the feed's state: the sprint in pencil while the crew works or waits ("drawing now" in copper
 * only while live), the rest line's sentence while it rests, and the newest merged row when the feed
 * is down. Server HTML with no script, as the block is. Its hooks are its own: the block's
 * (`data-rest`, `data-pencil`, `data-live`) stay the block's alone. "drawing now" carries the
 * block's `data-drawing`, the one place copper may be painted outside the drawing.
 */
export function FootRecord({
  entries,
  layer,
}: {
  /** Every sprint on record, newest first (lib/sprint-log.ts). */
  entries: readonly SprintEntry[];
  layer: Layer;
}) {
  return (
    <div data-foot-record="" className="foot-record">
      <p data-foot-count="" className="foot-count">
        <span className="foot-claim">{crewCount(entries.length)}</span>{" "}
        <a href="/log" className={LOG_LINK}>
          All in the Log
        </a>
      </p>
      <LeadLine entries={entries} layer={layer} />
    </div>
  );
}

function LeadLine({
  entries,
  layer,
}: {
  entries: readonly SprintEntry[];
  layer: Layer;
}) {
  if (layer.state === "resting") {
    return (
      <p data-foot-lead="" data-state="resting" className="foot-lead">
        <RestSentence rest={layer.run} />
      </p>
    );
  }
  if (layer.state === "pencil") {
    const { pencil } = layer;
    return (
      <p
        data-foot-lead=""
        data-state={pencil.live ? "live" : "open"}
        className="foot-lead foot-rev"
      >
        <RevisionLine
          sprint={pencil.sprint}
          goal={pencil.goal ?? "In progress"}
          cells={[pencil.drawn, pencil.checked, pencil.tested]}
          approved={pencil.approved}
          live={pencil.live}
        />
      </p>
    );
  }
  const newest = entries[0];
  if (!newest) return null;
  const [drawn, checked, tested, approved] = signatures(newest).map(
    ([, cell]) => cell,
  );
  return (
    <p data-foot-lead="" data-state="down" className="foot-lead foot-rev">
      <RevisionLine
        sprint={newest.sprint}
        goal={newest.goal}
        cells={[drawn ?? NONE, checked ?? NONE, tested ?? NONE]}
        approved={approved ?? NONE}
      />
    </p>
  );
}
