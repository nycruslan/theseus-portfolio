/**
 * A figure's value as the owner wrote it, with each "~" set in a span of its own: in Sofia Sans the
 * tilde is nearly flat and reads as a minus from 13 to 23 px, "~55%" as "-55%" (.crew/sprint/87/
 * decisions.md, 1). app/globals.css sets it larger (`.approx`); the text and its copy stay the
 * owner's. The caller holds the value's own element, so this adds no box.
 */
export function Value({ value }: { value: string }) {
  const at = value.indexOf("~");
  if (at === -1) return value;
  return (
    <>
      {value.slice(0, at) || null}
      <span className="approx">~</span>
      <Value value={value.slice(at + 1)} />
    </>
  );
}
