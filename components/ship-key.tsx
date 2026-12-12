import type { ReactNode } from "react";
import { PenWords } from "@/components/pen-words";
import { SinceSentence } from "@/components/since-sentence";
import type { PenLeader } from "@/lib/pen-leader";
import type { PenWords as Words } from "@/lib/pen-words";
import { type ShipKey as Key, sinceHooks } from "@/lib/ship-key";

/**
 * Whose ship it is and what a plank is, at the band's left from 1024 (.crew/sprint/100/
 * first-contract.md, E2 and E3; Iris's call 1, direction-iris.md): the caption, its counts from the
 * records (lib/ship-key.ts), the key's rows, one a week, newest first, each led by a swatch of the
 * wash its planks hold (.crew/sprint/102/contract.md, E12; a dashed one for a week that merged
 * nothing), the drawing's pencil row while the crew is live, and the keel's lettering on its L
 * leader at the hull's lowest point, which follows the 3D keel in Full (.crew/sprint/101/
 * interface.md). Plain text, no link or Tab stop, read after the foot's record; the swatches are
 * marks, hidden from assistive tech. Laid on the band by the stylesheet (app/globals.css, "The
 * ship's key"), and display: none below 1024, where the title block's crew line says it. Server
 * HTML, no script.
 *
 * The caption's second sentence says what the crew replaced since the key's oldest week, in ink
 * (.crew/sprint/106/contract.md, "The words"): it takes the place of the old one's "of N laid",
 * which the foot still says, so the caption keeps its lines.
 *
 * While the crew is at work, the pen's words stand beside the caption on its first line, laid on
 * the band as the key is (components/pen-words.tsx, .crew/sprint/111/contract.md); `pen` is null
 * in every other state, so the key's HTML is today's.
 */
export function ShipKey({
  shipKey,
  pen = null,
}: {
  shipKey: Key;
  pen?: { words: Words; leader: PenLeader } | null;
}) {
  const { laid, aboard, weeks, drawing, since } = shipKey;
  return (
    <div data-ship-key="" className="band-key">
      <div className="band-caption">
        <p className="band-title">The Theseus is this site.</p>
        {since === null ? (
          <p>{`His AI crew rebuilds it a plank a sprint. Each plank is numbered for its sprint; of ${laid} laid, the newest ${aboard} are aboard.`}</p>
        ) : (
          <p>
            His AI crew rebuilds it a plank a sprint, each numbered for its
            sprint.{" "}
            <span {...sinceHooks(since)} className="band-since">
              <SinceSentence since={since} who="it" />
            </span>
          </p>
        )}
        <p className="band-head">Aboard, by the week laid:</p>
        <ul className="band-weeks">
          {weeks.map((week) => (
            <li
              key={week.from}
              data-week=""
              data-from={week.from}
              data-aboard={week.aboard}
              data-merged={week.merged}
              className={week.merged === 0 ? "band-none" : undefined}
            >
              <Row when={week.when} tally={week.tally}>
                {week.merged === 0 ? (
                  <span aria-hidden="true" className="swatch swatch-none" />
                ) : (
                  week.washes.map((wash) => (
                    <span
                      key={wash}
                      aria-hidden="true"
                      className="swatch"
                      data-wash={wash}
                    />
                  ))
                )}
              </Row>
            </li>
          ))}
          {/* The pencil's row, copper only while live, with the hatch its plank wears. */}
          {drawing === null ? null : (
            <li data-pencil="" className="band-drawing">
              <Row when="Drawing now" tally={String(drawing)}>
                <span aria-hidden="true" className="swatch swatch-pencil" />
              </Row>
            </li>
          )}
        </ul>
      </div>
      {/* One child either way, so the key's HTML (its flight data too) is today's when there are
        no words (B4.20, E23). */}
      {pen === null ? (
        keel
      ) : (
        <>
          <PenWords words={pen.words} leader={pen.leader} />
          {keel}
        </>
      )}
    </div>
  );
}

/* The words in a span of their own, which carries their film fill over the canvas. */
const keel = (
  <p data-keel="" className="band-keel">
    <span>Keel: his rules</span>
  </p>
);

/**
 * A row's mark, then its two columns, its dates and its count, with the dot between them read and
 * not drawn, so the row reads "Since 30 Nov · 15 of 15" (app/globals.css, "The ship's key").
 */
function Row({
  when,
  tally,
  children,
}: {
  when: string;
  tally: string;
  /** The row's swatches, which stand in its first column. */
  children?: ReactNode;
}) {
  return (
    <>
      {/* Every row has this cell, swatches or none, so its dates never take the swatches' column. */}
      <span className="band-mark">{children}</span>
      <span>{when}</span>
      <span className="band-dot">{" · "}</span>
      <span>{tally}</span>
    </>
  );
}
