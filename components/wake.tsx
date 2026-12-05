import type { CSSProperties } from "react";
import type { Feed } from "@/lib/crew-run";
import type { SprintEntry } from "@/lib/sprint-log";
import { type Drawing, wakeOf } from "@/lib/wake";

const pct = (value: number) => `${Math.round(value * 10000) / 100}%`;

/**
 * The crew's record as a wake in plan, astern of the strip's half-breadth plan (.crew/sprint/93/
 * contract.md, U9 to U15; Iris's rulings, .crew/sprint/93/ruling-iris.md): one crest a week and one
 * stroke per merged sprint at its merge time, drawn from the merge records (lib/wake.ts). Server SVG
 * and HTML with no script, no link and nothing focusable, hidden from assistive tech as the strip
 * is: the foot's count line and the Log say the same in words.
 *
 * Two versions, one shown per window (app/globals.css, "The wake"): from 1024 the full one, its
 * caption at the band's top left, dates, counts and the far end's words, in the drawing for the
 * largest floor its room holds; on a phone window that has the room, the 96 floor with its own
 * caption and no words. Each drawing is computed at its floor and scaled to the room by the
 * stylesheet. `feed` is what the crew feed says while the layer is told, null while it is down.
 */
export function Wake({
  entries,
  feed,
}: {
  entries: readonly SprintEntry[];
  feed: Feed | null;
}) {
  const wake = wakeOf(entries, feed);
  if (!wake) return null;
  const drawings = (lettered: boolean) =>
    wake.drawings
      .filter((drawing) => drawing.floor.lettered === lettered)
      .map((drawing) => (
        <WakeDrawing key={drawing.floor.F} drawing={drawing} />
      ));
  return (
    <div
      data-wake=""
      data-from={wake.from}
      data-to={wake.to}
      aria-hidden="true"
      className="wake"
    >
      <div className="wake-full">
        <Centreline />
        {/* The angle is the caption's to say, never a mark on the drawing, where a figure by the
          apex would read as a count and its arc as a crest (.crew/sprint/93/review-iris.md, 2).
          The captions are the drawing's lettering, not the page's prose, so no paragraph: the
          version not shown would be a paragraph missing from print (B2.7). */}
        <div data-wake-caption="" className="wake-caption">
          <span className="wake-title">Wake, in plan, at 19°28′</span>{" "}
          <span>
            One crest a week, one stroke per merged sprint at its merge time.
          </span>
        </div>
        {/* The room astern of the far crest, and over it under the caption, as the window leaves
          them: the fold's words read beside that crest's count, above it or after it, by which
          holds them (app/globals.css, "The wake"). */}
        <div className="wake-fit">
          <div className="wake-deep">
            <div className="wake-r">{drawings(true)}</div>
          </div>
        </div>
      </div>
      <div className="wake-phone">
        <Centreline />
        {/* Whose merges, in words short enough to stand clear of the strip's stern at 360 x 560
          (.crew/sprint/97/decisions.md, Atlas's call): the contract's longer first line ran into
          it. */}
        <div data-wake-caption="" className="wake-caption">
          His AI crew: <br />a stroke a merge.
        </div>
        <div className="wake-r">{drawings(false)}</div>
      </div>
    </div>
  );
}

/**
 * The half-breadth plan's centreline, run on astern to the text edge in its own dash-dot. Its own
 * svg, stretched to whatever room the window leaves, since the drawings scale and the run doesn't;
 * drawn from the strip's end, so its dashes carry on from there.
 */
function Centreline() {
  return (
    <svg
      className="wake-line"
      viewBox="0 0 100 2"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M100 1H0" />
    </svg>
  );
}

function WakeDrawing({ drawing }: { drawing: Drawing }) {
  const { floor, box, crests, strokes, letters } = drawing;
  const [x0, y0, w, h] = box;
  const { F } = floor;
  // The apex is the right edge of the room's box (.wake-r, R wide), so the drawing, scaled by R / F,
  // is placed in fractions of R: its left and its top (a margin, whose percentage reads the width).
  // --run is the fold's run-on across, in the room's cqw, which the fold's words are placed by.
  return (
    <div
      data-wake-r={F}
      data-earlier={drawing.runOn ? undefined : 0}
      className="wake-draw"
      style={
        {
          left: pct(1 + x0 / F),
          marginTop: pct(y0 / F),
          width: pct(w / F),
          "--run": `${drawing.runAcross}cqw`,
        } as CSSProperties
      }
    >
      <svg
        viewBox={`${x0} ${y0} ${w} ${h}`}
        aria-hidden="true"
        focusable="false"
      >
        <path data-arm="" className="wake-arm" d={drawing.arm} />
        {drawing.runOn ? (
          <path
            data-earlier={drawing.earlier}
            className="wake-run"
            d={drawing.runOn}
          />
        ) : null}
        {/* Crests and strokes are styled by their hooks, with no class: each merge adds a stroke
          to every drawing, and the wake keeps under 8 KB as it's served, gzipped (U15). */}
        {crests.map((crest) => (
          <path
            key={crest.week}
            data-week={crest.week}
            data-merged={crest.merged}
            className={crest.none ? "wake-none" : undefined}
            d={crest.d}
          />
        ))}
        {/* The strokes oldest first, alone in their group: a stroke's place among its siblings is
          its place in the record, which the inking reads (app/globals.css, "The strokes ink in"),
          so the order costs 7 B a drawing, not a byte a stroke. */}
        <g>
          {strokes.map((stroke) => (
            <path
              key={stroke.sprint}
              data-sprint={stroke.sprint}
              data-at={stroke.at ?? undefined}
              data-untimed={stroke.at === null ? "" : undefined}
              d={stroke.d}
            />
          ))}
        </g>
      </svg>
      {letters.map((letter) => (
        <span
          key={`${letter.kind}-${letter.week ?? letter.text}`}
          data-wake-date={letter.kind === "date" ? letter.week : undefined}
          data-wake-count={letter.kind === "count" ? letter.week : undefined}
          data-wake-far={letter.kind === "far" ? "" : undefined}
          className={`wake-${letter.kind}${letter.text === "none merged" ? " wake-blank" : ""}${letter.text ? "" : " wake-slot"}`}
          style={{
            left: pct((letter.x - x0) / w),
            top: pct((letter.y - y0) / h),
          }}
        >
          {/* The far end's number in ink, as the counts are, its start date in graphite. */}
          {letter.tail ? (
            <>
              <span className="wake-far-count">{letter.text}</span>
              {letter.tail}
            </>
          ) : (
            letter.text
          )}
          {/* The fold's words ride on the oldest drawn count, placed from its box, all in graphite:
            ink is a drawn week's count, and these count no drawn week (Iris). */}
          {letter.fold ? (
            <span data-wake-far="" className="wake-fold">
              {`${letter.fold.text}${letter.fold.tail}`}
            </span>
          ) : null}
        </span>
      ))}
    </div>
  );
}
