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

import { ends, profile, seamDepth } from "./half-model";
import type { Layout } from "./hull-layouts";

/** The garboard's top seam meets the outline here, aft and forward, in hull x. */
const [AFT, FORE] = ends(seamDepth(6));

/**
 * The keel, as the 2D draws it and the 3D matches it. Only what code reads is here, since the chunk
 * ships it whole; the rest is the stylesheet's (app/globals.css, "The keel"):
 * - `aft` and `fore`, its run in hull x, square-ended (cut plumb) at both: the garboard's length,
 *   where its top seam (lift 6's) meets the outline, so the seam, the outline and the timber's end
 *   meet at one point (Iris's early read, .crew/sprint/133/decisions.md 7): 180.83 to 514.66 of
 *   624, 0.2898 to 0.8248 of the length. Between them its top follows the profile (`keelTop`).
 * - `ink`, how far under the outline's path its top lies, in CSS px, measured square to the path:
 *   the outline's half-stroke (`.ln-outline`, 1.6 px), so the timber starts at the hull's lowest
 *   ink. The 2D draws it as a stroke `2 * (ink + depth)` px wide on the outline's path, clipped to
 *   the run under the path, so its depth is square to the path too.
 * - `lit`, its lit edge: the film, `--background` (#eaf1ee light, #10191c dark), at `alpha` over the
 *   timber's ink, an opacity (composited in sRGB, so a 45% sRGB mix of the film into the ink), from
 *   the timber's top down `depth` px, under the outline, which paints over the timber.
 *
 * In the stylesheet: its depth under that top, in CSS px, `--keel-depth` on the shown drawing (6 in
 * the band's wide form, 1440 x 900; 5 in column, 1366 x 625; 4.5 in split, 1024 x 768, and from 768
 * to 1023; 3.5 under 768), and its ink, `--keel-ink` on :root (#111c22 light, the outline's; #bec7c6
 * dark, one step under the outline's light ink).
 */
export const KEEL_TIMBER = {
  aft: AFT,
  fore: FORE,
  ink: 0.8,
  lit: { alpha: 0.45, depth: 1 },
} as const;

/** The outline's path at hull x, in a layout's viewBox y: the keel's top is `ink` px under it. */
export const keelTop = ({ oy, s }: Layout, x: number) => oy + profile(x) * s;

/** The keel's run in a layout's viewBox x, stern end to fore end. */
export const keelRun = ({ ox, s }: Layout) =>
  [ox + KEEL_TIMBER.aft * s, ox + KEEL_TIMBER.fore * s] as const;
