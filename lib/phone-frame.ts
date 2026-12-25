// The phone's frame (.crew/sprint/126/contract.md, "The frame rule"): below 768 the hull is drawn
// 1.5x and the band's edge crops it, so one end of the ship stays in place and the other runs off.
// The end kept is the one nearer the plank the crew last worked, so a merge can move what a phone
// shows. The server's 2D sheet writes it on the band and the 3D chunk reads the same seat through
// this same function, so the two can never frame different ends. It imports only the planks and
// the hull's length, so the chunk takes it without the drawing.

import { LENGTH } from "./half-model";
import { PLANKS } from "./hull-layouts";

/** The end of the hull a phone keeps in frame: the band scrolled to its start, or to its end. */
export type FrameEnd = "stern" | "bow";

/**
 * The end that frames `seat`: the stern where the plank's centre lies aft of midships, else the
 * bow; the stern where the hull has no such plank (no seat, or an unknown one).
 */
export function frameEnd(seat: string | undefined): FrameEnd {
  const plank = PLANKS.find(({ id }) => id === seat);
  if (!plank) return "stern";
  return (plank.x0 + plank.x1) / 2 < LENGTH / 2 ? "stern" : "bow";
}
