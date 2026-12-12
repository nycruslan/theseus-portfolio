import { SinceSentence } from "@/components/since-sentence";
import { atWorkLine, REST_LINE } from "@/lib/pen-words";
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
 *
 * While the crew is live and someone is at work, the line names who, after a copper dot, in ink
 * (.crew/sprint/111/contract.md, "The rule": "His AI crew is at work now: Atlas and Iris.", at
 * most 51 characters); `names` is null in every other state and on /read, which keep today's words.
 * On `/` the 3D chunk swaps it between the two as the crew's answers change (lib/model/pen-live.ts),
 * from the same words (lib/pen-words.ts).
 */
export function CrewLine({
  since,
  legend = true,
  names = null,
}: {
  since: Since | null;
  /** The rim's swatch in the sentence, where the page's drawing can show a rim. */
  legend?: boolean;
  /** Who is at work, in the names form (lib/pen-words.ts), while the crew is live. */
  names?: string | null;
}) {
  return (
    <>
      {names === null ? (
        <p data-crew-line="" className="rebuilt">
          {REST_LINE}
        </p>
      ) : (
        <p data-crew-line="" data-at-work="" className="rebuilt rebuilt-now">
          <span aria-hidden="true" className="rebuilt-dot" />
          {atWorkLine(names)}
        </p>
      )}
      {since === null ? null : (
        <p {...sinceHooks(since)} className="rebuilt rebuilt-since">
          <SinceSentence since={since} who="his crew" legend={legend} />
        </p>
      )}
    </>
  );
}
