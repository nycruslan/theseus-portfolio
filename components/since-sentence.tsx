import { type Since, sinceTally } from "@/lib/ship-key";

/**
 * Who replaced the planks, and the verb, as each place says it. The phone's line has no "has":
 * with the legend before its count, "his crew has replaced 19 of the 22." wrapped every two-digit
 * count at 320 (Playwright's Chromium sets it 277 px of the 288 px column, and the legend adds 22),
 * and without it the line keeps 10 px to spare on its widest words (.crew/sprint/108/decisions.md
 * 4). It reads as Iris's returning form already does ("his crew replaced 6 of 22").
 */
const REPLACED = {
  it: " it has replaced ",
  "his crew": " his crew replaced ",
} as const;

/**
 * What the crew replaced since the key's oldest week (.crew/sprint/106/contract.md, "The words"):
 * "Since 30 Nov it has replaced 19 of the 22." in the key's caption from 1024, and "Since 30 Nov his
 * crew replaced 19 of the 22." on the crew line's second line, below 1024 and on /read, where "it"
 * has no ship before it (REPLACED, above, for the verb). The date and the count each hold together,
 * so a narrow caption never breaks "30 | Nov" or "19 of | the 22" (.crew/sprint/106/decisions.md
 * 4); the words between them still wrap. Read as one sentence: the spans carry no role and the
 * spaces are real. Server HTML.
 *
 * Before the count stands the pencil rim's legend (.crew/sprint/108/contract.md, "The legend";
 * Iris's call 4): a swatch that says a rimmed plank is one of the count, in every mode, since the
 * words are the same whether or not this visitor sees a rim. It rides inside the count's span, so it
 * never ends a line apart from its count, and it is aria-hidden and wordless, so the sentence reads
 * as its words alone. Drawn by the stylesheet (app/globals.css, "The rim's legend").
 */
export function SinceSentence({
  since,
  who,
}: {
  since: Since;
  who: keyof typeof REPLACED;
}) {
  return (
    <>
      {"Since "}
      <span className="whitespace-nowrap">{since.date}</span>
      {REPLACED[who]}
      <span className="whitespace-nowrap">
        <span aria-hidden="true" className="since-swatch" />
        {sinceTally(since)}
      </span>
      {"."}
    </>
  );
}
