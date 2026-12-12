/**
 * The sentence's words, and the returning visitor's (.crew/sprint/109/contract.md, "The words"):
 * the server sets the first visit's through components/since-sentence.tsx, and the 3D chunk calls
 * `swapSince` once it knows the visitor's `theseus:seen`, which rewrites the one `[data-since]`
 * sentence's words in place, keeping the swatch and the box. One source for both, so the two never
 * drift; the server's import ships no script, and the chunk's takes only what `swapSince` uses
 * (B2.10: no byte on `/` outside the chunk). DOM only, no React: it runs in the chunk.
 */
export type Returning = {
  /** The visitor's `theseus:seen`, a merged sprint. */
  seen: number;
  /** The seats replaced since it, 0 to `total`. */
  count: number;
  /** The hull's seats, 22. */
  total: number;
};

/**
 * The words around the figures, as each place says them. The key keeps "it has replaced 19 of the
 * 22."; the phone's line and /read say "his crew has replaced 19 of 22.", which drops "the" and
 * keeps "has", since "Since" with a date takes the perfect (.crew/sprint/108/decisions.md 6, C;
 * Iris's call 6). With "the", the legend's 22 px wrapped every two-digit count at 320 in the suite's
 * Chromium (decision 4); without it the line sets one line in the 288 px column. `back` is the
 * returning visitor's verb after "Since your last visit".
 */
export const WORDS = {
  it: {
    replaced: " it has replaced ",
    back: " it has replaced ",
    of: "of the",
  },
  "his crew": {
    replaced: " his crew has replaced ",
    back: " his crew replaced ",
    of: "of",
  },
} as const;

/** "19 of the 22", "19 of 22" where `of` drops "the", or "all 22" once every seat was laid. */
export const tally = (count: number, total: number, of: string) =>
  count === total ? `all ${total}` : `${count} ${of} ${total}`;

/**
 * Rewrite `sentence` (an element carrying `data-since`) to the returning visitor's words: "Since
 * your last visit it has replaced 6 of the 22." in the key, "Since your last visit his crew
 * replaced 6 of 22." on the crew line, each in the form the server's sentence was in. The swatch
 * moves into the new count's span, so it still never ends a line apart from its count, and the
 * hooks say the returning figures: `data-seen` in place of `data-base`.
 */
export function swapSince(
  sentence: Element,
  { seen, count, total }: Returning,
): void {
  // The crew line names his crew, the server's words and the returning ones alike, and the key
  // never does, so a second call reads the same form as the first.
  const words =
    WORDS[sentence.textContent?.includes(" his crew ") ? "his crew" : "it"];
  const figure = document.createElement("span");
  figure.className = "whitespace-nowrap";
  figure.append(
    sentence.querySelector(".since-swatch") ?? "",
    tally(count, total, words.of),
  );
  sentence.replaceChildren(`Since your last visit${words.back}`, figure, ".");
  sentence.removeAttribute("data-base");
  sentence.setAttribute("data-seen", String(seen));
  sentence.setAttribute("data-count", String(count));
  sentence.setAttribute("data-total", String(total));
}
