import type { ReactNode } from "react";
import { SinceSentence } from "@/components/since-sentence";
import { REST_LINE } from "@/lib/pen-words";
import { type Since, sinceHooks } from "@/lib/ship-key";

/**
 * Whose ship this is, in one line (.crew/sprint/100/first-contract.md, E2; Iris's call 2): on /read
 * after its notes, 51 characters, one line at every phone window, 13 px graphite. On `/` below 1024
 * the phone strip takes its place under the ship (components/plank-face.tsx, `strip`; .crew/sprint/
 * 118/interface.md), and from 1024 the ship's key says it and this line is hidden. Under it, its own
 * line, what the crew replaced since the key's oldest week in ink (.crew/sprint/106/contract.md,
 * "The words"; .crew/sprint/118/contract.md, settled question 4), one line at 320 with the rim's
 * legend before its count (components/since-sentence.tsx). /read passes `legend={false}`: its
 * drawing never rims. Server HTML.
 */
export function CrewLine({
  since,
  legend = true,
  strip = null,
}: {
  since: Since | null;
  /** The rim's swatch in the sentence, where the page's drawing can show a rim. */
  legend?: boolean;
  /** `/`'s phone strip, in the line's place. */
  strip?: ReactNode;
}) {
  return (
    <>
      {strip ?? (
        <p data-crew-line="" className="rebuilt">
          {REST_LINE}
        </p>
      )}
      {since === null ? null : (
        <p {...sinceHooks(since)} className="rebuilt rebuilt-since">
          <SinceSentence since={since} who="his AI crew" legend={legend} />
        </p>
      )}
    </>
  );
}
