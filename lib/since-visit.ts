/**
 * The returning visitor's sentence (.crew/sprint/109/contract.md, "The words"; Iris's words,
 * .crew/sprint/109/iris.md): the 3D chunk calls `swapSince` once it knows the visitor's
 * `theseus:seen`, and it rewrites each `[data-since]` sentence's words in place, keeping the swatch
 * and the box. The tally is the server's own (components/since-sentence.tsx imports it), so the two
 * sentences count alike; the server's import ships no script and the chunk's takes only what it
 * uses (B2.10: no byte on `/` outside the chunk). DOM only, no React: it runs in the chunk.
 */
export type Returning = {
  /** The visitor's `theseus:seen`, a merged sprint. */
  seen: number;
  /** The seats replaced since it, 0 to `total`. */
  count: number;
  /** The hull's seats, 22. */
  total: number;
};

/** "19 of the 22", "19 of 22" where `of` drops "the", or "all 22" once every seat was laid. */
export const tally = (count: number, total: number, of: string) =>
  count === total ? `all ${total}` : `${count} ${of} ${total}`;

/** Words that hold together, as the server's date and count do. */
function nowrap(...parts: (Node | string)[]) {
  const span = document.createElement("span");
  span.className = "whitespace-nowrap";
  span.append(...parts);
  return span;
}

/**
 * Rewrite `sentence` (an element carrying `data-since`) to the returning visitor's words, one
 * sentence in the key and under the phone strip. The key's: "Since your last visit: ▭ 6 of 22
 * replaced.", "… ▭ all 22 replaced.", or with none since, "Since your last visit: no plank
 * replaced." with no swatch, since nothing rims. The phone's keeps its first visit's shape, its
 * words shortened to stay one line at 320 (.crew/sprint/118/interface.md, word rule 11, Iris's
 * comma): "Since you left, his AI crew replaced ▭ 16 of 22.", "… ▭ all 22.", "… replaced no
 * plank.". "your last visit" and "you left," hold together as the date did, so a caption breaks
 * "Since | your last visit:", and the swatch rides in the count's span. The hooks say the returning
 * figures, `data-seen` in place of `data-base`.
 *
 * The words never set more lines than the server's, but at a few windows between the contract's
 * they set fewer (1424 × 700: 3 lines for the server's 4), which would lift the key's rows 19 px:
 * where the swap shortens its paragraph, the paragraph keeps its height, so nothing moves (CLS 0).
 */
export function swapSince(
  sentence: Element,
  { seen, count, total }: Returning,
): void {
  // The key's caption paragraph, or the phone's line, which is its own.
  const box = sentence.closest("p");
  const height = box?.getBoundingClientRect().height ?? 0;
  const swatch = sentence.querySelector(".since-swatch");
  const phone = !sentence.closest("[data-ship-key]");
  const figure =
    count > 0
      ? nowrap(...(swatch ? [swatch] : []), tally(count, total, "of"))
      : nowrap("no plank");
  sentence.replaceChildren(
    "Since ",
    ...(phone
      ? [nowrap("you left,"), " his AI crew replaced ", figure, "."]
      : [nowrap("your last visit"), ": ", figure, " replaced."]),
  );
  sentence.removeAttribute("data-base");
  sentence.setAttribute("data-seen", String(seen));
  sentence.setAttribute("data-count", String(count));
  sentence.setAttribute("data-total", String(total));
  if (box && box.getBoundingClientRect().height < height)
    box.style.minHeight = `${height}px`;
}
