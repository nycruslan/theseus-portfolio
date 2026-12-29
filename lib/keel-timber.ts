// The keel's timber (.crew/sprint/133/contract.md, VB1 and VB2; Iris's canvas,
// .crew/sprint/131/direction-iris.md 3): the one timber the crew never replaces, in ink under the
// hull's bottom run. The 2D sheet draws it as a path (lib/lines-plan.ts, components/lines-plan.tsx,
// app/globals.css "The keel") and the 3D lays one mesh on the same run, so both read it here. No
// React and no SVG: it imports only the hull's shape, as lib/hull-layouts.ts does, so the chunk can
// take it without the drawing.
//
// Hull units as in lib/half-model.ts: x from the stern (0) to the bow (LENGTH), y down from the bow
// tip. A layout (lib/hull-layouts.ts) maps them onto its drawing's viewBox, `ox + x * s` and
// `oy + y * s`: the sheet's wide drawing is WIDE, the phone's NARROW.

import { LENGTH, profile } from "./half-model";
import type { Layout } from "./hull-layouts";

/** How steep the bottom may be and still carry the keel: its slope, rise over run (Iris's 0.55). */
const LEVEL = 0.55;

/** The bottom's slope at x, down positive, by a central difference a hundredth of a unit wide. */
const slope = (x: number) => (profile(x + 0.005) - profile(x - 0.005)) / 0.01;

/**
 * The forefoot: the first x forward of midships where the stem rises past LEVEL, by bisection (the
 * profile's rise only steepens from there to the bow, lib/half-model.ts).
 */
function forefoot() {
  let [a, b] = [LENGTH / 2, LENGTH];
  for (let i = 0; i < 40; i++) {
    const mid = (a + b) / 2;
    if (-slope(mid) <= LEVEL) a = mid;
    else b = mid;
  }
  return (a + b) / 2;
}

/**
 * The keel, as the 2D draws it and the 3D matches it:
 * - `aft` and `fore`, its run in hull x, square-ended (cut plumb) at both: from the stern's turn,
 *   the transom's foot (x 0), where the counter is never steeper than LEVEL (0.48 at its
 *   steepest), to the forefoot, where the stem rises past LEVEL (559.85 of 624, 0.897 of the
 *   length). Between them its top follows the profile (`keelTop`).
 * - `ink`, how far under the outline's path its top lies, in CSS px, measured square to the path:
 *   the outline's half-stroke (`.ln-outline`, 1.6 px), so the timber starts at the hull's lowest
 *   ink. The 2D draws it as a stroke `2 * (ink + depth)` px wide on the outline's path, clipped to
 *   the run under the path, so its depth is square to the path too.
 * - `depth`, how deep it is under that top, in CSS px, by the band's form from 1024
 *   (`--band-form`: 6 in wide, 1440 x 900; 5 in column, 1366 x 625; 4.5 in split, 1024 x 768), 4.5
 *   from 768 to 1023, and 3.5 under 768. The stylesheet sets the same on the shown drawing as
 *   `--keel-depth`, which the chunk can read.
 * - `color`, its ink, the outline's: `--foreground`, #111c22 in light and #e2eae9 in dark.
 * - `lit`, its lit edge: the film, `--background` (#eaf1ee light, #10191c dark), at `alpha` over the
 *   timber's ink, an opacity (composited in sRGB, so a 45% sRGB mix of the film into the ink), from
 *   the timber's top down `depth` px, under the outline, which paints over the timber.
 */
export const KEEL_TIMBER = {
  aft: 0,
  fore: forefoot(),
  ink: 0.8,
  depth: { wide: 6, column: 5, split: 4.5, tablet: 4.5, phone: 3.5 },
  color: { token: "--foreground", light: "#111c22", dark: "#e2eae9" },
  lit: { token: "--background", alpha: 0.45, depth: 1 },
} as const;

/** The outline's path at hull x, in a layout's viewBox y: the keel's top is `ink` px under it. */
export const keelTop = ({ oy, s }: Layout, x: number) => oy + profile(x) * s;

/** The keel's run in a layout's viewBox x, stern end to fore end. */
export const keelRun = ({ ox, s }: Layout) =>
  [ox + KEEL_TIMBER.aft * s, ox + KEEL_TIMBER.fore * s] as const;
