/**
 * The returning visitor's sentence (.crew/sprint/109/contract.md, "The words"): the 3D chunk calls
 * this once it knows the visitor's `theseus:seen`, and it rewrites the one `[data-since]` sentence's
 * words in place, keeping the swatch and the box. Forge owns this file; the chunk only calls it.
 * Interface fixed by Atlas before the build so Pixel and Forge can work in parallel.
 */
export type Returning = {
  /** The visitor's `theseus:seen`, a merged sprint. */
  seen: number;
  /** The seats replaced since it, 0 to `total`. */
  count: number;
  /** The hull's seats, 22. */
  total: number;
};

/** Rewrite `sentence` (an element carrying `data-since`) to the returning visitor's words. */
export function swapSince(sentence: Element, returning: Returning): void {
  // Stub: Forge replaces it in sprint 109.
  void sentence;
  void returning;
}
