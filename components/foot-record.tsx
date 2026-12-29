import { Fragment, type ReactNode } from "react";
import { RestSentence, signatures } from "@/components/revisions";
import { KeelWords } from "@/components/ship-key";
import { approvals, crewCount } from "@/lib/crew-key";
import type { Layer } from "@/lib/live-layer";
import type { SprintEntry } from "@/lib/sprint-log";

const NONE = "—";

/** The Approved cell's word while the crew waits on him (lib/live-layer.ts). */
const WAITING = "Waiting for owner";

/** Ink, underlined as the sheet's other links, a 24 px target that keeps its line's height. */
const LOG_LINK =
  "inline-block py-1 -my-1 whitespace-nowrap text-foreground underline decoration-1 underline-offset-[3px] hover:decoration-2";

/** The goal as a sentence: the retro's words verbatim, with a full stop unless they end in one. */
const sentence = (goal: string) => (/[.!?]$/.test(goal) ? goal : `${goal}.`);

/**
 * The names in the table's cells, in its order (Drawn, then Lens, then Probe), with the cells that
 * hold nobody ("—") left out: a Drawn cell may hold two, "Forge, Pixel".
 */
const namesOf = (cells: readonly string[]) =>
  cells
    .flatMap((cell) => cell.split(", "))
    .filter((name) => name !== "" && name !== NONE);

/**
 * The names as words, "Forge", "Forge and Lens", "Forge, Lens and Probe", each in its own element
 * that a page translator leaves alone, as the table's cells are.
 */
function Names({ names }: { names: readonly string[] }) {
  return names.map((name, i) => (
    <Fragment key={name}>
      {i === 0 ? "" : i === names.length - 1 ? " and " : ", "}
      <span translate="no">{name}</span>
    </Fragment>
  ));
}

/**
 * A revision in plain words (.crew/sprint/97/contract.md, call 2): "Newest, 96: <goal>. By Forge,
 * Lens and Probe; merged on the checks alone." In three parts, the head, the goal and who signed it
 * (with "drawing now" while live), so from 1024 the goal alone takes the ellipsis
 * (app/globals.css, "The sheet"). With no goal the head is the sentence: "In progress, 97."
 */
function RevisionLine({
  head,
  goal,
  children,
}: {
  head: string;
  goal: string | null;
  children: ReactNode;
}) {
  return (
    <>
      <span>{goal === null ? `${head}.` : `${head}: `}</span>
      {goal === null ? null : (
        <span className="foot-goal">{sentence(goal)}</span>
      )}
      <span className="foot-by">{children}</span>
    </>
  );
}

/**
 * The sheet's foot (.crew/sprint/91/first-contract.md, U4; .crew/sprint/97/contract.md, calls 1
 * and 2): the crew's record in two lines, so the first screen says who did the work and who governed
 * it while the table opens the second. The count, in the keel's terms from the keel's own count
 * (lib/crew-key.ts), with the one link to the Log; then the line the revision block leads with, by
 * the feed's state, in plain words: the sprint in progress and who has signed it so far ("drawing
 * now" in copper only while live), the rest line's sentence while the crew rests, and the newest
 * merged sprint and how it merged when the feed is down. Server HTML with no script, as the block
 * is. Its hooks are its own: the block's (`data-rest`, `data-pencil`, `data-live`) stay the block's
 * alone. "drawing now" carries the block's `data-drawing`, the one place copper may be painted
 * outside the drawing.
 */
export function FootRecord({
  entries,
  layer,
}: {
  /** Every sprint on record, newest first (lib/sprint-log.ts). */
  entries: readonly SprintEntry[];
  layer: Layer;
}) {
  const count = crewCount(approvals(entries));
  // From 1024 the lines lie in a box of the band's size, so they take the band's form, as the ship's
  // key does: in column and split rule 1's words are the first line (components/ship-key.tsx,
  // `KeelWords`), the count the second, and the lead line goes in every state (decision 5), while
  // the record's own box keeps its two lines' height (app/globals.css, "The record";
  // .crew/sprint/133/contract.md, VB4). Read after the ship's caption, which the sheet sets before
  // the record. Below 1024 the words aren't shown and both boxes are only their children.
  return (
    <div data-foot-record="" className="foot-record">
      <div className="foot-band">
        <div className="foot-lines">
          <KeelWords form="foot" />
          <p data-foot-count="" className="foot-count">
            <span className="foot-claim">
              {count.claim}
              {/* Folds out of sight, never out of the accessibility tree or print, where the
                foot's column can't hold the line (app/globals.css, "The record"). */}
              <span className="foot-checks">{count.checks}</span>
              {count.owner}
            </span>{" "}
            <a href="/log" className={LOG_LINK}>
              All in the Log
            </a>
          </p>
          <LeadLine entries={entries} layer={layer} />
        </div>
      </div>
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
    const names = namesOf([pencil.drawn, pencil.checked, pencil.tested]);
    // Only where the feed's cell says so; a live sprint's never does (lib/live-layer.ts).
    const waiting = pencil.approved === WAITING;
    return (
      <p
        data-foot-lead=""
        data-state={pencil.live ? "live" : "open"}
        className="foot-lead foot-rev"
      >
        <RevisionLine head={`In progress, ${pencil.sprint}`} goal={pencil.goal}>
          {names.length > 0 ? (
            <>
              {" By "}
              <Names names={names} />
              {waiting ? " so far; waiting for his call." : " so far."}
            </>
          ) : waiting ? (
            " Waiting for his call."
          ) : null}
          {pencil.live ? (
            <>
              {" "}
              <span data-drawing="" className="rev-drawing">
                <span aria-hidden="true" className="rev-dot" />
                drawing now
              </span>
            </>
          ) : null}
        </RevisionLine>
      </p>
    );
  }
  const newest = entries[0];
  if (!newest) return null;
  const [drawn, checked, tested] = signatures(newest).map(([, cell]) => cell);
  const names = namesOf([drawn ?? NONE, checked ?? NONE, tested ?? NONE]);
  const how = newest.ownersCall ? "his own call" : "the checks alone";
  return (
    <p data-foot-lead="" data-state="down" className="foot-lead foot-rev">
      <RevisionLine
        head={`Newest, ${newest.sprint}`}
        goal={newest.goal || null}
      >
        {names.length > 0 ? (
          <>
            {" By "}
            <Names names={names} />
            {`; merged on ${how}.`}
          </>
        ) : (
          ` Merged on ${how}.`
        )}
      </RevisionLine>
    </p>
  );
}
