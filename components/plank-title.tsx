import { TITLE, TITLE_CLOSE } from "@/lib/pen-words";

/** The plank the title names, and whether the crew is told at work on it (`titleOf`). */
export type Title = { state: keyof typeof TITLE; n: number };

/**
 * The title (.crew/sprint/132/contract.md, "The title's rule"): "His AI crew laid plank N. The keel
 * is his." in the name's face, or "is drawing plank N" while the crew is told at work, where N is
 * the plank the face lays out, so the title, the face's `data-plank-n`, the strip's number and the
 * hull's one boxed number never disagree. Its number is boxed as the hull boxes it: in ink at rest,
 * a dashed pencil box live.
 *
 * Read once, in the title block after his notes and before the strip, and from 768 shown where Iris
 * drew it by the band's form (app/globals.css, "The title"): from 1024 it is placed on the band from
 * here by its box, never moved in the DOM; below 768 it is neither shown nor read. It is no heading,
 * no link and no live region: a swap isn't announced. One string child before the number and one
 * after it, so React writes no `<!-- -->` and the 3D chunk writes the same markup as the crew's
 * answers change (lib/model/pen-live.ts, `titleHtml`). The box round it is the band's size
 * container, so the title reads the band's form as the drawing does. Server HTML, no script.
 */
export function PlankTitle({ title }: { title: Title }) {
  return (
    <div className="title-band">
      <p data-title={title.state} className="title-line">
        {TITLE[title.state]}
        <span data-title-n="" className="title-n">
          {title.n}
        </span>
        {". "}
        <span className="title-close">{TITLE_CLOSE}</span>
      </p>
    </div>
  );
}
