import type { ShipKey as Key } from "@/lib/ship-key";

/**
 * Whose ship it is and what a plank is, at the band's left from 1024 (.crew/sprint/100/
 * first-contract.md, E2 and E3; Iris's call 1, direction-iris.md): the caption, its counts from the
 * records (lib/ship-key.ts), the key's rows, one a week, newest first, as text (the swatches are
 * Eb's), the drawing's pencil row while the crew is live, and the keel's lettering on its L leader
 * at the hull's lowest point, which follows the 3D keel in Full (.crew/sprint/101/interface.md).
 * Plain text, no link or Tab stop, read after the foot's record; laid on the band by the stylesheet
 * (app/globals.css, "The ship's key"), and display: none below 1024, where the title block's crew
 * line says it. Server HTML, no script.
 */
export function ShipKey({ shipKey }: { shipKey: Key }) {
  const { laid, aboard, weeks, drawing } = shipKey;
  return (
    <div data-ship-key="" className="band-key">
      <div className="band-caption">
        <p className="band-title">The Theseus is this site.</p>
        <p>{`His AI crew rebuilds it a plank a sprint. Each plank is numbered for its sprint; of ${laid} laid, the newest ${aboard} are aboard.`}</p>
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
              {week.words}
            </li>
          ))}
          {/* The pencil's row, copper only while live, with the hatch its plank wears. */}
          {drawing === null ? null : (
            <li data-pencil="" className="band-drawing">
              {`Drawing now · ${drawing}`}
              <span aria-hidden="true" className="swatch swatch-pencil" />
            </li>
          )}
        </ul>
      </div>
      <p data-keel="" className="band-keel">
        Keel: his rules
      </p>
    </div>
  );
}
