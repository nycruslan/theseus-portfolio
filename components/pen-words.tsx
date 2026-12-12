import type { CSSProperties } from "react";
import type { PenLeader } from "@/lib/pen-leader";
import type { PenWords as Words } from "@/lib/pen-words";

/**
 * The pen's words from 1024 (.crew/sprint/111/contract.md; Iris's canvas, .crew/sprint/110/
 * direction-iris.md): two lines lettered in the band's clear strip above the hull, on the caption's
 * first line, led out from the pen. Line 1 is the working agent's own line after its name at 600
 * (or the names form, or in open the run's health line), in ink; line 2 says whose crew and when
 * the feed said it, in graphite. Laid on the band by the stylesheet from the leader's start and
 * slide (lib/pen-leader.ts; app/globals.css, "The pen's words"), which the drawing's leader shares.
 * Plain text, no link or Tab stop, read after the ship's key's caption. Server HTML.
 */
export function PenWords({
  words,
  leader,
}: {
  words: Words;
  leader: PenLeader;
}) {
  return (
    <p
      data-pen={words.state}
      className="pen"
      style={
        {
          "--pen-at": leader.at,
          "--pen-slide": `${leader.slide}px`,
        } as CSSProperties
      }
    >
      <span data-pen-line="">
        {words.name === null ? (
          words.line
        ) : (
          <>
            <b>{`${words.name}:`}</b>
            {` ${words.line}`}
          </>
        )}
      </span>
      <span data-pen-crew="">{words.crew}</span>
    </p>
  );
}
