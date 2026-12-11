import { type Since, sinceTally } from "@/lib/ship-key";

/**
 * What the crew replaced since the key's oldest week (.crew/sprint/106/contract.md, "The words"):
 * "Since 30 Nov it has replaced 19 of the 22." in the key's caption from 1024, and with "his crew"
 * for "it" on the crew line's second line, below 1024 and on /read, where "it" has no ship before
 * it. The date and the count each hold together, so a narrow caption never breaks "30 | Nov" or
 * "19 of | the 22" (.crew/sprint/106/decisions.md 4); the words between them still wrap. Read as
 * one sentence: the spans carry no role and the spaces are real. Server HTML.
 */
export function SinceSentence({
  since,
  who,
}: {
  since: Since;
  who: "it" | "his crew";
}) {
  return (
    <>
      {"Since "}
      <span className="whitespace-nowrap">{since.date}</span>
      {` ${who} has replaced `}
      <span className="whitespace-nowrap">{sinceTally(since)}</span>
      {"."}
    </>
  );
}
