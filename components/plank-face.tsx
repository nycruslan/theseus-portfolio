import type { CSSProperties, ReactNode } from "react";
import { PENCIL } from "@/lib/hull-layouts";
import {
  type AtWork,
  type RestWords,
  type StripPart,
  signedOf,
  stripOf,
} from "@/lib/pen-words";
import { LONGEST, strakeOf } from "@/lib/strake";
import { utcDay, utcTime } from "@/lib/utc";

/**
 * The plank laid out (.crew/sprint/118/contract.md and interface.md; Iris's canvas and her notes for
 * Ha, .crew/sprint/116/direction-iris.md): at rest and in down the newest merged plank, signed from
 * its record; while the crew works or waits, the pencil plank, with the pen's words. `cells` are
 * the record's signatures (components/revisions.tsx), so the face, the revision row and /log/N can't
 * disagree; `merged` the Approved cell in words; `laid` when it merged (lib/ship-key.ts, `mergedAtOf`):
 * its record's `mergedAt`, or else the feed's `last.mergedAt` when `last` names that sprint, none
 * with neither.
 */
export type Face =
  | {
      state: "rest";
      n: number;
      seat: string;
      goal: string;
      cells: readonly (readonly [head: string, who: string])[];
      merged: string;
      laid: Date | null;
    }
  | {
      state: "live";
      n: number;
      seat: string;
      goal: string | null;
      at: AtWork;
    };

/** A line of the face's record in graphite, its names in ink and left whole by a page translator. */
function Signed({ face }: { face: Face }) {
  if (face.state === "live") {
    const { copper, who, clock } = signedOf(face.at);
    return (
      <span data-face-signed="" className="face-signed">
        {copper === null ? null : (
          <span data-face-copper="" className="face-copper">
            {copper}
          </span>
        )}
        {who}
        <span className="face-g">{clock}</span>
      </span>
    );
  }
  return (
    <span data-face-signed="" className="face-signed">
      {face.cells.map(([head, who], i) => (
        <Cell
          key={head}
          head={i === 0 ? `${head} ` : ` · ${head} `}
          who={who}
        />
      ))}
    </span>
  );
}

function Cell({ head, who }: { head: string; who: string }) {
  return (
    <>
      <span className="face-g">{head}</span>
      <span translate="no">{who}</span>
    </>
  );
}

/**
 * "Merged on the checks alone · Laid 13 Dec, 16:11 UTC · signed by his AI crew" (rest only), each
 * clause its own span and the laid clause's dot too, so where the face has room for one short line
 * only it can say when the plank was laid alone (app/globals.css, the column and split forms).
 */
function Merged({ merged, laid }: { merged: string; laid: Date | null }) {
  return (
    <span data-face-merged="" className="face-merged">
      <span className="face-how">{merged}</span>
      {laid === null ? null : (
        <span className="face-g face-laid">
          <span className="face-dot"> · </span>
          {`Laid ${utcDay(laid)}, ${utcTime(laid)} UTC`}
        </span>
      )}
      <span className="face-g face-by"> · signed by his AI crew</span>
    </span>
  );
}

/**
 * The face's words, the same in both forms: the goal, who signed it or is at work, then how it
 * merged or open's line, a dot between each, which the stylesheet shows where two share a line.
 */
function Words({ face }: { face: Face }) {
  const dot = <span className="face-g"> · </span>;
  const goal =
    face.goal === null ? null : (
      <span data-face-goal="" className="face-goal">
        {face.goal}
      </span>
    );
  if (face.state === "rest") {
    return (
      <span className="face-words">
        {goal}
        {dot}
        <Signed face={face} />
        {dot}
        <Merged merged={face.merged} laid={face.laid} />
      </span>
    );
  }
  const { line, wide } = face.at;
  return (
    <span className="face-words">
      {goal}
      {goal === null ? null : dot}
      <Signed face={face} />
      {line === null ? null : (
        <>
          {dot}
          <span
            data-face-line=""
            {...(wide ? { "data-face-wide": "" } : {})}
            className="face-line"
          >
            {line}
          </span>
        </>
      )}
    </span>
  );
}

/**
 * The strake, developed from the plank's seams (lib/strake.ts), at its share of the longest one's
 * length, so the stylesheet draws all 22 at one scale; lettered with its number on its right. In
 * pencil it wears the pencil plank's hatch and dashed edge, as the drawing does.
 */
function Strake({ face }: { face: Face }) {
  const strake = strakeOf(face.seat);
  if (!strake) return null;
  const pencil = face.state === "live";
  const { hatch, dash } = PENCIL;
  return (
    <span
      className="face-strake"
      style={
        {
          "--w": Math.round((strake.w / LONGEST) * 1000) / 1000,
        } as CSSProperties
      }
    >
      <svg
        data-face-strake=""
        viewBox={`0 0 ${strake.w} ${strake.h}`}
        aria-hidden="true"
        focusable="false"
      >
        {pencil ? (
          <pattern
            id="face-hatch"
            patternUnits="userSpaceOnUse"
            width={hatch.period}
            height={hatch.period}
            patternTransform="rotate(45)"
          >
            <path
              className="hatch-line"
              strokeWidth={hatch.width}
              d={`M0 0V${hatch.period}M${hatch.period} 0V${hatch.period}`}
            />
          </pattern>
        ) : null}
        <path
          {...(pencil
            ? { fill: "url(#face-hatch)", strokeDasharray: dash.join(" ") }
            : {})}
          d={strake.d}
        />
      </svg>
      <span className="face-strake-n">{face.n}</span>
    </span>
  );
}

/**
 * The newest merged plank's words, kept on a pencil's face as data for the poll, which writes them
 * as this file renders them (lib/model/pen-live.ts, `restHtml`): its number, goal, the record's
 * cells, how it merged, and when it was laid, whole and as the strip's day.
 */
function restWords(face: Face): RestWords | null {
  if (face.state !== "rest") return null;
  const { n, goal, cells, merged, laid } = face;
  return {
    n,
    goal,
    cells: cells.map(([head, who]) => [head, who]),
    merged,
    laid: laid === null ? null : `${utcDay(laid)}, ${utcTime(laid)} UTC`,
    day: laid === null ? null : utcDay(laid),
  };
}

/**
 * The face from 1024, inside `[data-plan]` and so hidden from assistive tech with the drawing: at
 * rest the foot's lead line and the revision block say the same in words, and while the crew works
 * the live strip, clipped from sight, says all of it (`PlankStrip`; .crew/sprint/118/contract.md,
 * settled question 1: lettering, with no link and no Tab stop; decisions.md 13). Its number left it
 * for the title, which says it in the name's face (components/plank-title.tsx; .crew/sprint/132/
 * contract.md, VA8); `data-plank-n` still names the plank. Two forms in one held box, one shown
 * (app/globals.css, "The plank laid out"): the full form with its strake once the model has settled,
 * the flat form on the 2D sheet (Off, no WebGL, no script, and until the loft settles).
 *
 * While the face is the pencil's, it keeps `rest`, the newest merged plank's face, as data
 * (`data-face-rest`): an answer that the crew rests, or a feed gone down or stale, takes the page
 * to the resting site's face and strip (lib/model/pen-live.ts), which only the server can sign.
 * Data, not a template: React hydrates the page, and would lay a template's children out.
 */
export function PlankFace({
  face,
  rest = null,
}: {
  face: Face;
  rest?: Face | null;
}) {
  const kept = face.state === "live" && rest ? restWords(rest) : null;
  return (
    <div
      data-plank-face={face.state}
      data-plank-n={face.n}
      {...(face.state === "live" && face.at.asOf !== null
        ? { "data-pen-as": face.at.asOf }
        : {})}
      {...(kept ? { "data-face-rest": JSON.stringify(kept) } : {})}
      className="face"
    >
      <div data-face-form="full" className="face-full">
        <Words face={face} />
        <Strake face={face} />
      </div>
      <div data-face-form="flat" className="face-flat">
        <Words face={face} />
      </div>
    </div>
  );
}

/** A strip line: its copper words, while live, then the rest. */
function StripLine({ children }: { children: ReactNode }) {
  return (
    <span data-strip-line="" className="plank-strip-line">
      {children}
    </span>
  );
}

/** A live or open strip part, from the pen's words: a line shown, or words read only. */
function Told({ part }: { part: StripPart }) {
  if (!part.shown) return <span className="sr-only">{part.text}</span>;
  return (
    <StripLine>
      {part.copper === null ? null : (
        <span data-face-copper="" className="face-copper">
          {part.copper}
        </span>
      )}
      {part.text}
    </StripLine>
  );
}

/**
 * The phone strip below 1024 (.crew/sprint/118/interface.md; Iris's notes for Ha): in the crew
 * line's place under the ship, the face's number in a box and two lines of 13/17. At rest who drew
 * and checked the newest plank and how it merged; while the crew works the goal and who is drawing,
 * "Drawing now" in copper. Read in the title block, after his notes; no link and no Tab stop in Ha.
 * The 3D chunk rewrites it as the crew's answers change (lib/model/pen-live.ts).
 *
 * From 1024 the face says it in the drawing, which is hidden from assistive tech, so there the live
 * strip stays for screen readers, clipped from sight (app/globals.css; decisions.md 13), and says
 * all the face says: what the lines leave out is read, not shown (`stripOf`).
 *
 * `door` is the plank the doors open (.crew/sprint/120/contract.md, rule 2): a strip that shows
 * another, the pencil's during a run, is marked `data-strip-other`, and the doors' cue then names
 * the plank they open, "Open D" (app/globals.css, "The doors below 1024"). The chunk marks the
 * strips it writes the same way.
 */
export function PlankStrip({ face, door }: { face: Face; door?: number }) {
  // The two lines are two sentences to a screen reader, not one run.
  const stop = <span className="sr-only">. </span>;
  return (
    <p
      data-plank-strip={face.state}
      {...(door === undefined || door === face.n
        ? {}
        : { "data-strip-other": "" })}
      className="plank-strip"
    >
      <span className="sr-only">Sprint </span>
      <span data-strip-n="" className="plank-strip-n">
        {face.n}
      </span>
      {stop}
      {face.state === "rest" ? (
        <>
          <StripLine>
            {face.cells.slice(0, 2).map(([head, who], i) => (
              <Cell
                key={head}
                head={i === 0 ? `${head} ` : ` · ${head} `}
                who={who}
              />
            ))}
          </StripLine>
          {stop}
          <StripLine>
            {face.merged}
            {face.laid === null ? null : (
              <span className="face-g">{`, ${utcDay(face.laid)}`}</span>
            )}
          </StripLine>
        </>
      ) : (
        stripOf(face.goal, face.at).map((part) => (
          <Told key={`${part.shown}${part.text}`} part={part} />
        ))
      )}
    </p>
  );
}
