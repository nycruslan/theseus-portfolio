/**
 * Why a page needs this (sprint 89's fix round 2): / and the case studies opt into the plate's
 * cross-document view transition (PlateOpens, components/plate.tsx), and Chromium (156) hands a
 * transition to whatever page a navigation out of them lands on, by link, Back or Forward. Where
 * that page hasn't opted in (every page but those), or hasn't yet resolved its opt-in at an early
 * first frame (a Log record whose rendering a `rel="expect"` unblocks mid-parse), Chromium skips
 * the transition before `pagereveal` shows it to the page, and rejects its `ready` promise with an
 * InvalidStateError ("Transition was aborted because of invalid state. ViewTransition opt-in
 * disabled") without marking it handled. The page never saw the promise, so nothing can catch it,
 * and it surfaces as an uncaught error. A skip the case study asks for (Calm, Off, a traversal)
 * rejects `ready` the same way, with an AbortError ("Transition was skipped").
 *
 * So every page but / listens for an unhandled rejection and cancels it, only where its reason is a
 * view transition's own abort or skip: a DOMException whose message is Chromium's for those. Any
 * other rejection reports as before. It runs before the page's first frame, when the skip happens:
 * the link holds rendering until the script is parsed (React hoists it into the head). / carries no
 * script for it (G21): no page it can be reached from with a transition, since only a case study
 * opts in elsewhere, and a case study skips every transition out of itself (app/work/[slug]/
 * page.tsx).
 */
const GUARD = `addEventListener("unhandledrejection",e=>{const r=e.reason;r instanceof DOMException&&/^Transition was (aborted|skipped)/.test(r.message)&&e.preventDefault()})`;

const ID = "transition-guard";

export function TransitionGuard() {
  return (
    <>
      <link rel="expect" href={`#${ID}`} blocking="render" />
      <script id={ID}>{GUARD}</script>
    </>
  );
}
