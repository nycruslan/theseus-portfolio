import { SinceSentence } from "@/components/since-sentence";
import { type Since, sinceHooks } from "@/lib/ship-key";

/**
 * Whose ship this is, in one line (.crew/sprint/100/first-contract.md, E2; Iris's call 2): on / below
 * 1024 the caption under the ship, which stands between his notes and the contact links on a phone
 * (components/ship-key.tsx says it from 1024 and this line is hidden there), and on /read after its
 * notes. 51 characters, one line at every phone window, 13 px graphite. Under it, its own line,
 * what the crew replaced since the key's oldest week in ink (.crew/sprint/106/contract.md, "The
 * words"), at most 44 characters, one line at 320 with the rim's legend before its count
 * (components/since-sentence.tsx). /read passes `legend={false}`: its drawing never rims. Server
 * HTML.
 */
export function CrewLine({
  since,
  legend = true,
}: {
  since: Since | null;
  /** The rim's swatch in the sentence, where the page's drawing can show a rim. */
  legend?: boolean;
}) {
  return (
    <>
      <p data-crew-line="" className="rebuilt">
        Rebuilt in public by his AI crew, a plank a sprint.
      </p>
      {since === null ? null : (
        <p {...sinceHooks(since)} className="rebuilt rebuilt-since">
          <SinceSentence since={since} who="his crew" legend={legend} />
        </p>
      )}
    </>
  );
}
