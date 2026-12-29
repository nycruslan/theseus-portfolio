import type { CSSProperties } from "react";
import { sofiaCondensed } from "@/app/fonts";
import { Bar } from "@/components/bar";
import { Facts } from "@/components/facts";
import { Foot } from "@/components/foot";
import { FootRecord } from "@/components/foot-record";
import { KeyPlan } from "@/components/key-plan";
import { LinesPlan } from "@/components/lines-plan";
import { Model, MotionControl } from "@/components/model";
import { FaceDoor, type OpenFace, OpenFaces } from "@/components/open-faces";
import { Particulars } from "@/components/particulars";
import { type Face, PlankStrip } from "@/components/plank-face";
import { PlankTitle, type Title } from "@/components/plank-title";
import { Revisions, signatures } from "@/components/revisions";
import { KeelWords, ShipKey } from "@/components/ship-key";
import { SkipLink } from "@/components/skip-link";
import { TitleBlock } from "@/components/title-block";
import { profile } from "@/content/profile";
import { splitBio } from "@/lib/bio";
import type { Feed } from "@/lib/crew-run";
import { PLANKS } from "@/lib/hull-layouts";
import { seatOf, seatPlanks } from "@/lib/lines-plan";
import type { Layer } from "@/lib/live-layer";
import { facedOf } from "@/lib/open-faces";
import type { AtWork } from "@/lib/pen-words";
import { OWNER_EMAIL } from "@/lib/portfolio";
import { mergedAtOf, shipKey, washOf } from "@/lib/ship-key";
import { SITE_URL } from "@/lib/site";
import type { SprintEntry } from "@/lib/sprint-log";
import { LONGEST, strakeOf } from "@/lib/strake";

// Who this page is about, for search engines: the owner's facts from content/profile.ts as they
// appear on the page, and nothing more.
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.headline,
  description: profile.bio,
  url: SITE_URL,
  email: OWNER_EMAIL,
  sameAs: profile.links
    .map((link) => link.href)
    .filter((href) => !href.startsWith("mailto:")),
};

/**
 * The sheet: Ruslan's first page, as / renders it and as the trials page frames it
 * (pages/trials/frame.tsx, in the feed's down state). One component, so the frame is / as the
 * site builds it, never a copy that drifts. `entries` is the sprint log, newest first; the planks
 * are seated oldest first. The layer decides only pencil, copper and the rest line; `feed`, what the
 * feed says while the layer is told, only the merge time the records lack, for the ship's key and
 * the planks' wash, which date a sprint alike; `atWork`, who is at work and what they're doing,
 * the pen's words (lib/pen-words.ts), null wherever / says today's.
 */
export function Sheet({
  entries,
  layer,
  feed = null,
  atWork = null,
}: {
  entries: readonly SprintEntry[];
  layer: Layer;
  feed?: Feed | null;
  atWork?: AtWork | null;
}) {
  const merged = entries.map((entry) => entry.sprint).reverse();
  const seats = seatPlanks(merged);
  const replaced = Math.min(entries.length, PLANKS.length);
  const pencil = layer.state === "pencil" ? layer.pencil : null;
  const newest = merged.at(-1);
  const seat = newest === undefined ? undefined : seatOf(merged, newest);
  // The planks laid since the base: the 3D's replay plays them (.crew/sprint/107/contract.md).
  const key = shipKey(entries, pencil, feed);
  // The plank laid out: the pencil's while the crew works or waits, else the newest merged one.
  const rest = restFaceOf(entries, seat, feed);
  // Every merged plank aboard that keeps a face, opened by its address (.crew/sprint/119/).
  const faces = openFacesOf(entries, seats, pencil, feed);
  const face: Face | null =
    pencil && atWork
      ? {
          state: "live",
          n: pencil.sprint,
          seat: pencil.seat,
          goal: pencil.goal,
          at: atWork,
        }
      : rest;
  const title = titleOf(entries, pencil);
  // What every door opens (.crew/sprint/120/contract.md, rule 2): the plank the closed face and the
  // strip show where it has a face, else the newest with one. Rule 1 keeps it through the chunk's
  // swaps between live and rest, so no door is ever rewritten.
  const door = faces.some(({ n }) => n === face?.n) ? face?.n : faces.at(-1)?.n;
  // The doors' cue, "Open", says "Open D" while the strip shows another plank, the pencil's during a
  // run (Iris, .crew/sprint/120/direction.md A; decisions.md 9): `--d` is the door's number, for the
  // doors and for the room the strip keeps them on its first line (app/globals.css, "The doors
  // below 1024"), and the strip marks when it shows another (`PlankStrip`'s `door`), as the chunk
  // does when it rewrites it. The strip's markup is the chunk's to rewrite, the cue never is.
  const cue =
    door === undefined
      ? {}
      : { style: { "--d": `"${door}"` } as CSSProperties };

  return (
    <>
      {/* The sky and the foot are drawn above and beside the drawing but follow it in the DOM, so a
        paint while the parser is still inside the sheet would show the drawing where they'll
        stand, then push it down as they arrive (B3.9's 0.2 at 390 × 844, 4x CPU). The first paint
        waits until the revisions' heading is parsed, so it is after the name, the key plan and the
        foot record, whose boxes set the drawing's place; Chromium lifts the block at the target's
        start tag. React hoists this link into the head. */}
      <link rel="expect" href="#revisions" blocking="render" />
      {/* No view transition guard here: / carries no script for the plate's move (G21). */}
      <SkipLink guard={false} />
      <Bar className={sofiaCondensed.variable} control={<MotionControl />} />
      {/* The sheet (.crew/sprint/91/first-contract.md; direction-iris.md): from 1024 px a frame 16 px
        in with three zones, the sky (the name, role and lead, his systems beside them), the band
        (the drawing as a strip, the model's layer on it) and the foot (the crew's record and the
        contact links), then the revision block and the facts; below 1024 one column, the name,
        role, lead and links first, then the drawing, his systems, the record, the revisions and
        the facts, and below 768 the drawing between his notes and the crew line, above the links
        (app/globals.css, "The sheet" and "The sheet on a phone window"). The drawing and the model lead the DOM, hidden
        from assistive tech, since the model lays its canvas on the element before it; Read as
        page's row follows the title block (B3.16), where the eye meets it below 768: everything
        read is in reading order, the name first. tabIndex -1: the skip link's landing spot, never
        a Tab stop. */}
      <main
        id="main"
        tabIndex={-1}
        className={`sheet ${sofiaCondensed.variable}`}
        {...cue}
      >
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD has to be the script's raw text (React would escape it as HTML), and escaping "<" keeps the data from closing the tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(person).replace(/</g, "\\u003c"),
          }}
        />
        <LinesPlan
          seats={seats}
          pencil={pencil}
          newest={seat}
          merged={merged}
          replay={key.replay}
          washes={washOf(entries, feed)}
          face={face}
          rest={rest}
          marks={marksOf(entries)}
        />
        <Model seated={[...seats.keys()]} />
        <TitleBlock
          since={key.since}
          title={title ? <PlankTitle title={title} /> : null}
          strip={face ? <PlankStrip face={face} door={door} /> : null}
          rule={<KeelWords form="since" />}
          door={door}
        />
        {/* The door below 768 where the ship follows the contact links, and from 768 to 1023 the
          strip's, under the band (app/globals.css, "The doors below 1024"): after the contact links
          and before Read as page's row and the key plan, so Tab meets it where the eye does
          (.crew/sprint/120/contract.md, rule 4). The phone's, over the ship and the strip, is the
          title block's, before the contact links. */}
        {door === undefined ? null : <FaceDoor n={door} cue />}
        {/* Below 768 px Read as page and the motion control, under the title block's ink rule
          (app/globals.css, "The sheet on a phone window"). In the DOM after the title block and
          before the particulars, so Tab meets them where the eye does, after the contact links
          (.crew/sprint/93/ruling-iris.md, 2.2); never between the drawing and the model, whose
          adjacency app/globals.css and the model's chunk key on. */}
        <Foot control={<MotionControl />} />
        {/* After the title block, so they are read after the name, the role and the bio. The
          particulars stand beside the name only from 1024 to 1279 under 720 px tall, where his
          systems can't with the drawing and the links in the window; everywhere else the key plan
          does, and there it follows the sheet (app/globals.css, "The key plan"). In Tab's order its
          links follow the contact links from 768 px, and Read as page and the motion control below
          768 (U14); the record's Log link follows them. */}
        <Particulars />
        <KeyPlan />
        {/* The planks' open faces and, from 1024, the keyboard's door to the shown plank's: after his
          systems' fifth note and before the record's link to the Log, so the Tab after the door
          lands in the face it opened (.crew/sprint/119/contract.md, X5). */}
        <OpenFaces faces={faces} door={door} />
        {/* Whose ship it is, at the band's left from 1024 (components/ship-key.tsx), then the
          crew's record, whose first line is rule 1's in the band's column and split forms, so the
          rule is read after the caption (.crew/sprint/133/contract.md, VB8). After everything that
          sets the band's place and before the revisions, whose heading the first paint waits for,
          so both are in the first paint; after the model's layer, whose state moves the keel's
          lettering onto the 3D keel. */}
        <ShipKey shipKey={key} />
        <FootRecord entries={entries} layer={layer} />
        <Revisions
          entries={entries}
          caption={splitBio(profile.bio).rest}
          planks={PLANKS.length}
          replaced={replaced}
          pencil={pencil}
          rest={layer.state === "resting" ? layer.run : null}
        />

        {/* The facts below the sheet, edge to edge inside its frame, 40 px of film under it from
          1024 px (components/facts.tsx). */}
        <Facts className="lg:mt-10" />
      </main>
    </>
  );
}

/**
 * The title's plank (.crew/sprint/132/contract.md, "The title's rule"): while the crew is told at
 * work on a numbered run, the layer's pencil, the run's sprint, "is drawing"; in every other state
 * the newest plank the hull seats, the highest sprint with a retro in the build whether or not its
 * merge record is written yet (`entries[0]`, the rest face's plank), "laid". No retro, no title. The
 * 3D chunk keeps the same rule through the crew's answers (lib/model/pen-live.ts).
 */
function titleOf(
  entries: readonly SprintEntry[],
  pencil: { sprint: number } | null,
): Title | null {
  const newest = entries[0];
  if (!newest) return null;
  return pencil
    ? { state: "live", n: pencil.sprint }
    : { state: "rest", n: newest.sprint };
}

/**
 * Each merged sprint's makers, as the drawing letters them beside its number (La's settlement 5,
 * .crew/sprint/124/contract.md): the Drawn cell of its signatures, every name in Drawn's order
 * joined by ", " ("109 Forge, Pixel"); a sprint with no Drawn list carries none.
 */
function marksOf(entries: readonly SprintEntry[]) {
  return new Map(
    entries.flatMap((entry) => {
      const [[, drawn] = ["", ""]] = signatures(entry);
      return entry.drawn.length > 0 ? [[entry.sprint, drawn] as const] : [];
    }),
  );
}

/**
 * A merged plank's words as its face signs them, from its record (`signatures()`), so the face, the
 * revision row and /log/N can't disagree: the first three cells, the Approved cell in words, and
 * when it was laid, none without an instant (.crew/sprint/118/contract.md, settled question 2). The
 * instant is its merge record's, or for the newest plank, whose record the next sprint writes, the
 * feed's while the feed names it, as the wash dates it (`mergedAtOf`; .crew/sprint/124/contract.md,
 * check 6). Down, the feed is null, so the page is the records' alone (B4.20).
 */
function signedFaceOf(entry: SprintEntry, feed: Feed | null) {
  const cells = signatures(entry).map(([head, who]) => [head, who] as const);
  const mergedAt = mergedAtOf(entry, feed);
  return {
    n: entry.sprint,
    goal: entry.goal,
    cells: cells.slice(0, 3),
    merged: `Merged on ${entry.ownersCall ? "his own call" : "the checks alone"}`,
    laid: mergedAt === null ? null : new Date(mergedAt),
  };
}

/**
 * The newest merged plank's face (.crew/sprint/118/contract.md, "The outcome"), which the sheet
 * lays out unless the crew works or waits (the pencil's, with the pen's words, above): from its
 * record, and its laid date from the feed while the record has none (`signedFaceOf`). None before
 * any merge.
 */
function restFaceOf(
  entries: readonly SprintEntry[],
  seat: string | undefined,
  feed: Feed | null,
): Face | null {
  const newest = entries[0];
  if (!newest || seat === undefined) return null;
  return { state: "rest", seat, ...signedFaceOf(newest, feed) };
}

/**
 * The open faces (.crew/sprint/119/contract.md, rules 1 to 3): the planks `facedOf` keeps, in merge
 * order, each with its record's words, the first thing that went wrong (none where the retro names
 * nothing), and the faces either side of it as its steps.
 */
function openFacesOf(
  entries: readonly SprintEntry[],
  seats: ReadonlyMap<string, number>,
  pencil: { seat: string; sprint: number } | null,
  feed: Feed | null,
): OpenFace[] {
  const records = new Map(entries.map((entry) => [entry.sprint, entry]));
  const seatOfSprint = new Map(
    [...seats].map(([seat, sprint]) => [sprint, seat]),
  );
  const kept = facedOf(seats, pencil);
  return kept.flatMap((sprint, i) => {
    const entry = records.get(sprint);
    if (!entry) return [];
    return [
      {
        ...signedFaceOf(entry, feed),
        wrong: entry.wentWrong[0] ?? null,
        previous: kept[i - 1],
        next: kept[i + 1],
        ...shareOf(seatOfSprint.get(sprint)),
      },
    ];
  });
}

/** A seat's strake as a share of the longest's length, to the thousandth; none without one. */
function shareOf(seat: string | undefined) {
  const strake = seat === undefined ? null : strakeOf(seat);
  return strake ? { w: Math.round((strake.w / LONGEST) * 1000) / 1000 } : {};
}
