import type { Since } from "@/lib/ship-key";
import { tally } from "@/lib/since-visit";

/**
 * The words around the figures, as each place says them. The key keeps "it has replaced 19 of the
 * 22."; the phone's line and /read say "his crew has replaced 19 of 22.", which drops "the" and
 * keeps "has", since "Since" with a date takes the perfect (.crew/sprint/108/decisions.md 6, C;
 * Iris's call 6). With "the", the legend's 22 px wrapped every two-digit count at 320 in the suite's
 * Chromium (decision 4); without it the line sets one line in the 288 px column. The tally is
 * lib/since-visit.ts's, which the returning visitor's sentence counts by too.
 */
const WORDS = {
  it: { replaced: " it has replaced ", of: "of the" },
  "his crew": { replaced: " his crew has replaced ", of: "of" },
} as const;

/**
 * What the crew replaced since the key's oldest week (.crew/sprint/106/contract.md, "The words"):
 * "Since 30 Nov it has replaced 19 of the 22." in the key's caption from 1024, and "Since 30 Nov his
 * crew has replaced 19 of 22." on the crew line's second line, below 1024 and on /read, where "it"
 * has no ship before it (WORDS, above). The date and the count each hold together, so a narrow
 * caption never breaks "30 | Nov" or "19 of | 22" (.crew/sprint/106/decisions.md 4); the words
 * between them still wrap. Read as one sentence: the spans carry no role and the spaces are real.
 * Server HTML.
 *
 * Before the count stands the pencil rim's legend (.crew/sprint/108/contract.md, "The legend";
 * Iris's call 4): a swatch that says a rimmed plank is one of the count, in every mode on `/`, since
 * the words are the same whether or not this visitor sees a rim. It rides inside the count's span,
 * so it never ends a line apart from its count, and it is aria-hidden and wordless, so the sentence
 * reads as its words alone. Drawn by the stylesheet (app/globals.css, "The rim's legend"). A page
 * whose drawing never rims leaves it out (`legend={false}`, /read: there it read as an empty
 * checkbox, .crew/sprint/108/decisions.md 6, B).
 */
export function SinceSentence({
  since,
  who,
  legend = true,
}: {
  since: Since;
  who: keyof typeof WORDS;
  /** The rim's swatch before the count, where the page's drawing can show a rim. */
  legend?: boolean;
}) {
  const words = WORDS[who];
  return (
    <>
      {"Since "}
      <span className="whitespace-nowrap">{since.date}</span>
      {words.replaced}
      <span className="whitespace-nowrap">
        {legend ? <span aria-hidden="true" className="since-swatch" /> : null}
        {tally(since.count, since.total, words.of)}
      </span>
      {"."}
    </>
  );
}
