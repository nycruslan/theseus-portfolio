import type { CSSProperties } from "react";
import { type PenLeader, slideVars } from "@/lib/pen-leader";
import type { PenWords as Words } from "@/lib/pen-words";

/**
 * The pen's words from 1024 (.crew/sprint/111/contract.md; Iris's canvas, .crew/sprint/110/
 * direction-iris.md): two lines lettered in the band's clear strip above the hull, on the band's
 * rule, led out from the pen. Line 1 is the working agent's own line after its name at 600 (or the
 * names form, or in open the run's health line), in ink, within each width's cap
 * (lib/pen-words.ts); line 2 says whose crew and when the feed said it, in graphite. Laid on the
 * band by the stylesheet from the leader's start and slide (lib/pen-leader.ts; app/globals.css,
 * "The pen's words"), which the drawing's leader shares, and over the settled model riding the
 * dot by translate. Plain text, no link or Tab stop, read after the ship's key's caption. Server
 * HTML, which the 3D chunk swaps in place as the crew's answers change (lib/model/pen-live.ts):
 * `data-pen-as` is the answer's clock, by which it judges how old the served words are.
 */
export function PenWords({
  words,
  leader,
}: {
  words: Words;
  leader: PenLeader;
}) {
  const line1 =
    words.name === null ? (
      words.line
    ) : (
      <>
        <b>{`${words.name}:`}</b>
        {` ${words.line}`}
      </>
    );
  return (
    <p
      data-pen={words.state}
      data-pen-as={words.asOf}
      {...(words.wide ? { "data-pen-wide": "" } : {})}
      className="pen"
      style={
        {
          "--pen-at": leader.at,
          ...slideVars(leader),
          ...(leader.tier === undefined
            ? {}
            : { "--pen-tier": `${leader.tier}px`, "--pen-dx": leader.dx }),
        } as CSSProperties
      }
    >
      {words.narrow === null ? (
        <span data-pen-line="">{line1}</span>
      ) : (
        // Line 1 at each width's cap: the role form from 1366, the names form below it.
        <>
          <span data-pen-line="" className="pen-wide">
            {line1}
          </span>
          <span data-pen-line="" className="pen-narrow">
            {words.narrow}
          </span>
        </>
      )}
      {/* Read, not shown: the two lines are two sentences to a screen reader, not one run. */}
      <span className="sr-only">. </span>
      <span data-pen-crew="">{words.crew}</span>
    </p>
  );
}
