import type { CSSProperties } from "react";
import { utcDay, utcTime } from "@/lib/utc";

/**
 * A plank's open face (.crew/sprint/119/contract.md, rules 1 to 5; interface.md): the record's words
 * as the closed face reads them (`signatures()`, components/revisions.tsx), what went wrong first in
 * the crew's words, and its steps. `previous` and `next` are the planks either side of it in merge
 * order that keep a face, none at either end.
 */
export type OpenFace = {
  n: number;
  goal: string;
  cells: readonly (readonly [head: string, who: string])[];
  merged: string;
  laid: Date | null;
  wrong: string | null;
  previous?: number;
  next?: number;
  /**
   * Its strake's share of the longest one's length (lib/strake.ts), where the landed strake's number
   * is led out (app/globals.css, the open face's `::after`); none where its seat has no strake.
   */
  w?: number;
};

/**
 * Where "Put it back" goes: an address no element on `/` carries, so the face it leaves stops being
 * the target and closes, and the browser has nothing to scroll to (interface.md). `#` alone would
 * scroll to the page's top.
 */
const PUT_BACK = "#ship";

/**
 * One open face, shown only while it is the page's target (app/globals.css, "The open faces"): its
 * number, its words (the goal, who signed it, how it merged), and its note (what went wrong, then
 * its links). Outside the drawing, so what it says is read when it is shown; hidden, it has neither
 * a Tab stop nor a node in the accessibility tree. Each step is a link to the next face's address,
 * a history entry of its own, so Back walks back. The links keep one order at every width, the
 * actions then the walk (Iris, direction.md 2), so Tab follows the eye.
 *
 * Every word and element here is in /'s HTML twice, as markup and in the page's flight data, for
 * every plank that keeps a face (lib/open-faces.ts), so the markup is as bare as the words allow:
 * a line is graphite and what it names is a bare `span` in ink (the merge line's day and time are
 * split so a phone shows "Merged on the checks alone, 13 Dec" and still reads the whole clause, as
 * Iris drew it), the stylesheet places the parts and
 * the steps by their order (the oldest face has no step back, the newest none on), and the steps
 * are named by `aria-label`, so a screen reader hears "Sprint 106", not the arrow.
 */
function Face({ face }: { face: OpenFace }) {
  const { n, goal, cells, merged, laid, wrong, previous, next, w } = face;
  return (
    <article
      id={`${n}`}
      data-open-face={n}
      aria-label={`Sprint ${n}`}
      {...(w === undefined ? {} : { style: { "--w": w } as CSSProperties })}
    >
      <span>{n}</span>
      <div>
        <p>{goal}</p>
        <p>
          {cells.flatMap(([head, who], i) => [
            i === 0 ? `${head} ` : ` · ${head} `,
            <span key={head} translate="no">
              {who}
            </span>,
          ])}
        </p>
        <p>
          <span>{merged}</span>
          {laid === null ? null : (
            <>
              {" "}
              <span>· Laid </span>
              {utcDay(laid)}
              <span>{`, ${utcTime(laid)} UTC`}</span>
            </>
          )}
        </p>
      </div>
      <div>
        {wrong === null ? null : (
          <p>
            Went wrong <span>{wrong}</span>
          </p>
        )}
        <p>
          <a href={`/log/${n}`}>Its record</a>
          <a href={PUT_BACK}>Put it back</a>
          {previous === undefined ? null : (
            <a href={`#${previous}`} aria-label={`Sprint ${previous}`}>
              {`‹ ${previous}`}
            </a>
          )}
          {next === undefined ? null : (
            <a href={`#${next}`} aria-label={`Sprint ${next}`}>
              {`${next} ›`}
            </a>
          )}
        </p>
      </div>
    </article>
  );
}

/**
 * The open plank's seat and number on the drawing (Iris, direction.md 3): CSS can't match the
 * target's id to the drawing's planks, so the rule has one selector per plank with a face, each
 * giving that plank's 2D link and its hull number (`data-n`) the drawing's own ink over the veil
 * (app/globals.css, "The open faces": `--veiled`, and the two tokens the number draws in, its ink
 * and the newest wash its box stands on in dark over the model), and the number the ink whatever
 * its wash would letter it in (`--open-ink`, "The wash's ink"). Each `:has()` is the sheet's, never
 * any element's: one with nothing before it is tried from every element, which with the veil's
 * rule for every element of the drawing cost `/` about 40% more style work at every resize (Probe on
 * 473e64f). Short, since it is in the HTML twice too.
 */
const seatRules = (faces: readonly OpenFace[]) =>
  `${faces.map(({ n }) => `.sheet:has(>.open-faces>[id="${n}"]:target)>[data-plan] :is([href="#${n}"],[data-n="${n}"])`).join()}{--veiled:0;--open-ink:var(--ink-of);--foreground:var(--ink-of);--wash-0:var(--wash-0-of)}`;

/**
 * A door to the shown plank's face (.crew/sprint/120/contract.md, rules 2 to 4; interface.md): a
 * plain link to its address, named "Open N" at every width, so every word it shows is a run of its
 * name (WCAG 2.5.3; decisions.md 9). The page has three, one shown at each width, each where Tab
 * meets it as the eye does (app/globals.css, "The doors below 1024" and "From 1024"): the phone's
 * over the ship and the strip, before the contact links; the strip's from 768 to 1023 (and the
 * band's in a short phone window), after them; and from 1024 the one laid over the title's boxed
 * number (since sprint 132, when the closed face's number left for the title), its unfilled
 * digits the box it takes, so its own ring is the title's box's. Every one opens the same plank
 * (rule 2), so the chunk's walk returns focus to whichever is shown.
 *
 * Below 1024 a door's words are its cue (Iris, .crew/sprint/120/direction.md A), "Open" on the
 * strip's first line, the number read only. While the strip shows another plank the stylesheet
 * draws "Open N" in its place, generated and unread, the name's own words (app/globals.css, "The
 * doors below 1024"). In a short phone window the cue is read only (D).
 */
export function FaceDoor({ n, cue = false }: { n: number; cue?: boolean }) {
  return (
    <a href={`#${n}`} className="face-door">
      {cue ? (
        <span>
          Open<span className="sr-only">{` ${n}`}</span>
        </span>
      ) : (
        <>
          <span className="sr-only">Open </span>
          <span>{n}</span>
        </>
      )}
    </a>
  );
}

/**
 * The open faces of the planks that keep one (lib/open-faces.ts: every merged plank aboard since
 * sprint 127), in merge order, each opened by its address with no script; the door to the shown
 * plank's face that the keyboard meets from 1024, its own link laid over the closed face's number,
 * since the drawing it lies in is inert (contract, X5; decisions.md 4); and the rules that open its
 * seat. After his systems and before the foot's record, so the Tab after the door lands in the face
 * it opened.
 */
export function OpenFaces({
  faces,
  door,
}: {
  faces: readonly OpenFace[];
  /** The plank every door opens (components/sheet.tsx; .crew/sprint/120/contract.md, rule 2). */
  door: number | undefined;
}) {
  if (faces.length === 0) return null;
  return (
    <div className="open-faces">
      <style>{seatRules(faces)}</style>
      {door === undefined ? null : (
        // From 1024 the title's line laid out unseen, so the door's digits stand on the title's.
        <span className="door-line">
          <FaceDoor n={door} />
        </span>
      )}
      {faces.map((face) => (
        <Face key={face.n} face={face} />
      ))}
    </div>
  );
}
