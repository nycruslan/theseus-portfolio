import { SinceSentence } from "@/components/since-sentence";
import { type Since, sinceHooks } from "@/lib/ship-key";

/**
 * Whose ship this is, in one line (.crew/sprint/100/first-contract.md, E2; Iris's call 2): on / below
 * 1024 the caption under the ship, which stands between his notes and the contact links on a phone
 * (components/ship-key.tsx says it from 1024 and this line is hidden there), and on /read after its
 * notes. 51 characters, one line at every phone window, 13 px graphite. Under it, its own line,
 * what the crew replaced since the key's oldest week in ink (.crew/sprint/106/contract.md, "The
 * words"), at most 44 characters with its legend's swatch, one line at 320 (components/
 * since-sentence.tsx). Server HTML.
 */
export function CrewLine({ since }: { since: Since | null }) {
  return (
    <>
      <p data-crew-line="" className="rebuilt">
        Rebuilt in public by his AI crew, a plank a sprint.
      </p>
      {since === null ? null : (
        <p {...sinceHooks(since)} className="rebuilt rebuilt-since">
          <SinceSentence since={since} who="his crew" />
        </p>
      )}
    </>
  );
}
