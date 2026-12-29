import type { ReactNode } from "react";
import { SinceSentence } from "@/components/since-sentence";
import { type ShipKey as Key, sinceHooks } from "@/lib/ship-key";

/**
 * Whose ship it is and what a plank is, at the band's left from 1024 (.crew/sprint/100/
 * first-contract.md, E2 and E3; Iris's call 1, direction-iris.md): the caption, its counts from the
 * records (lib/ship-key.ts), the key's rows, one a week, newest first, each led by a swatch of the
 * wash its planks hold (.crew/sprint/102/contract.md, E12; a dashed one for a week that merged
 * nothing), the drawing's pencil row while the crew is live, and the keel's box at the hull's low
 * point, rule 1's words in wide or the leader to the foot's in column and split, which follows the
 * 3D keel in Full (.crew/sprint/133/contract.md, VB4). Plain text, no link or Tab stop, read before
 * the foot's record, whose first line is rule 1's in column and split; the swatches are marks,
 * hidden from assistive tech. Laid on the band by the stylesheet (app/globals.css, "The
 * ship's key"), and display: none below 1024, where the title block's crew line says it. Server
 * HTML, no script.
 *
 * The caption's second sentence says what the crew replaced since the key's oldest week, in ink
 * (.crew/sprint/106/contract.md, "The words"): it takes the place of the old one's "of N laid",
 * which the foot still says, so the caption keeps its lines. Since sprint 132 the title says who
 * rebuilds it (components/plank-title.tsx), so "His AI crew rebuilds it…" left the caption, which is
 * worded by the band's form (Iris; .crew/sprint/132/contract.md, VA8): in wide "The Theseus is this
 * site, each plank numbered for its sprint.", in column and split "The Theseus is this site.", then
 * the since sentence on the same run. The form's words not shown are `display: none`, never
 * clipped (app/globals.css, "The ship's key").
 *
 * While the crew is at work its words lie on the pencil plank's face (components/plank-face.tsx,
 * .crew/sprint/118/), no longer beside the caption.
 */
export function ShipKey({ shipKey }: { shipKey: Key }) {
  const { laid, aboard, weeks, drawing, since } = shipKey;
  return (
    <div data-ship-key="" className="band-key">
      <div className="band-caption">
        <p className="band-title">
          The Theseus is this site<span className="band-wide">,</span>
          <span className="band-narrow">.</span>
        </p>
        <p>
          <span className="band-wide">{WIDE_CLAUSE}</span>
          {since === null ? (
            `Of ${laid} laid, the newest ${aboard} are aboard.`
          ) : (
            <span {...sinceHooks(since)} className="band-since">
              <SinceSentence since={since} who="it" />
            </span>
          )}
        </p>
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
      {keel}
    </div>
  );
}

/** The caption's clause in the wide form alone, one string, so React splits nothing. */
const WIDE_CLAUSE = "each plank numbered for its sprint. ";

/**
 * The keel's (.crew/sprint/133/contract.md, VB4; Iris's canvas, .crew/sprint/131/direction-iris.md
 * 4): in wide, rule 1's words on two lines under the timber toward its fore end; in column and
 * split, a leader up from the timber's low point to the foot's first line, which the words take
 * there (components/foot-record.tsx). The box is the one the chunk rides onto the 3D timber in Full
 * (`--keel-x`, `--keel-y`, `--keel-cut`; app/globals.css, "The model"): its words in wide, its
 * leader in column and split, each shown in its form alone, so the words are read once, after the
 * caption. Not yet a link: the open keel is Vd's.
 */
const keel = (
  <p data-keel-ride="">
    <KeelWords form="wide" />
    <span data-keel-leader="" />
  </p>
);

/** Rule 1's words as the keel letters them at rest (the contract's, Quill's), after its head. */
const RULE = " nothing merges until the tests, his gate and Lens pass.";

/**
 * Rule 1's words in one of the keel's forms (`data-keel-form`): `wide` under the timber (above),
 * `foot` the foot's first line (components/foot-record.tsx), `since` after the since line from 768
 * to 1023 (components/sheet.tsx).
 * Its head in ink at 600, as the caption's title is, a `b`, which names itself to the stylesheet;
 * the sentence one string after it, so its text is the rule's whole. No class: every byte here is
 * in `/`'s HTML six times (B1.4).
 */
export function KeelWords({ form }: { form: "wide" | "foot" | "since" }) {
  const Tag = form === "wide" ? "span" : "p";
  return (
    <Tag data-keel-words="" data-keel-form={form}>
      <b>His rules:</b>
      {RULE}
    </Tag>
  );
}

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
