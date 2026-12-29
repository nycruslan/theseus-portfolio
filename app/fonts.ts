import { Sofia_Sans_Extra_Condensed } from "next/font/google";

// The display face: the names, the wordmark and the section heads. Declared once here and imported
// by the routes that set it (/, /read, /crew, and /log with its records, whose heads the frames draw
// in it), never by the layout or the 404, so only those routes preload it (.crew/sprint/22/
// contract.md, B1.10; app/not-found.tsx says why the 404 takes the text face). `optional` draws with
// the face only if it is there for the first paint, so it never swaps in later and moves the page
// (B1.8). Meanwhile the fallback holds the same lines: not next/font's, whose one source, local
// Arial, a phone without Arial (Android, Linux) doesn't have, so the page fell to the generic sans at
// full size, the wordmark 35 px wider and the bar overflowing at 320 (.crew/sprint/27/notes-iris.md,
// section 8). The face in app/globals.css ("The display face's fallback") carries next/font's
// metrics over Arial and its metric twins, Liberation Sans and Arimo.
//
// One weight, 700, the only one the face is set in (sprint 132's font rider, .crew/sprint/132/
// contract.md, R2): the static instance's latin file is 15,884 B where the variable one was 40,336
// (the text face's, Sofia Sans, is 40,520 on both), so it lands sooner inside `optional`'s
// first-paint window, which on 2 of 40 cold loads it missed, and the name, now with the title in
// its face, painted in the fallback. Same glyphs and advances at 700, so nothing moves.
export const sofiaCondensed = Sofia_Sans_Extra_Condensed({
  subsets: ["latin"],
  weight: "700",
  display: "optional",
  variable: "--font-sofia-cond",
  adjustFontFallback: false,
  fallback: ["Sofia Sans Extra Condensed Local"],
});
