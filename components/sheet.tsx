import { sofiaCondensed } from "@/app/fonts";
import { Bar } from "@/components/bar";
import { Facts } from "@/components/facts";
import { Foot } from "@/components/foot";
import { KeyPlan } from "@/components/key-plan";
import { LinesPlan } from "@/components/lines-plan";
import { Model, MotionControl } from "@/components/model";
import { Particulars } from "@/components/particulars";
import { Revisions } from "@/components/revisions";
import { SkipLink } from "@/components/skip-link";
import { TitleBlock } from "@/components/title-block";
import { profile } from "@/content/profile";
import { splitBio } from "@/lib/bio";
import { PLANKS } from "@/lib/hull-layouts";
import { seatPlanks } from "@/lib/lines-plan";
import type { Layer } from "@/lib/live-layer";
import { OWNER_EMAIL } from "@/lib/portfolio";
import { SITE_URL } from "@/lib/site";
import type { SprintEntry } from "@/lib/sprint-log";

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
 * are seated oldest first. The layer decides only pencil, copper and the rest line.
 */
export function Sheet({
  entries,
  layer,
}: {
  entries: readonly SprintEntry[];
  layer: Layer;
}) {
  const merged = entries.map((entry) => entry.sprint).reverse();
  const seats = seatPlanks(merged);
  const replaced = Math.min(entries.length, PLANKS.length);
  const pencil = layer.state === "pencil" ? layer.pencil : null;

  return (
    <>
      {/* No view transition guard here: / carries no script for the plate's move (G21). */}
      <SkipLink guard={false} />
      <Bar className={sofiaCondensed.variable} control={<MotionControl />} />
      {/* The sheet (.crew/sprint/22/contract.md): the drawing, then the title block and the revision
        block side by side from 1024 px inside a frame 16 px in, stacked below it with the title
        block first. The title block leads in the DOM at every width, so the name is read first, then
        the key plan. The facts follow below the sheet. tabIndex -1: the skip link's landing spot, never a Tab stop.
        The title block's column is never under 27.5rem, a 384 px measure that keeps the bio's lead
        on four lines; it binds only from 1024 to 1058, where 3/7 of the frame is narrower
        (.crew/sprint/45/placement.md). */}
      <main
        id="main"
        tabIndex={-1}
        className={`grid grid-cols-1 lg:grid-cols-[minmax(0,4fr)_minmax(27.5rem,3fr)] lg:px-4 ${sofiaCondensed.variable}`}
      >
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD has to be the script's raw text (React would escape it as HTML), and escaping "<" keeps the data from closing the tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(person).replace(/</g, "\\u003c"),
          }}
        />
        {/* Placed on both axes: from 1280 px the particulars take row 1 too, and a drawing placed
          by span alone would be moved into new implicit columns (.crew/sprint/39/placement.md). */}
        <LinesPlan
          seats={seats}
          pencil={pencil}
          className="lg:col-[1/-1] lg:row-start-1 lg:border-x lg:border-foreground"
        />
        <Model seated={[...seats.keys()]} />
        {/* Below 768 px Read as page and the motion control, which app/globals.css hangs from the
          bar at the drawing's head ("The sheet on a phone window"). In the DOM here: after the
          model, whose adjacency to the drawing app/globals.css keys the planks on, and before the
          title block, so Tab reaches them before the name, as the eye does. */}
        <Foot control={<MotionControl />} />
        <TitleBlock className="lg:col-start-2 lg:row-start-2" />
        {/* After the title block, so they are read after the name, the role and the bio, and
          never between the drawing and the model. The particulars are shown only from 1024 to 1279
          under 720 px tall, beside the drawing at the band's foot (app/globals.css, "The
          particulars"); everywhere else the key plan holds his figures. The key plan stands in the
          drawing's right-hand corner from 1024, and after the contact links below 1024 and where
          the particulars are shown (app/globals.css, "The key plan"). Its links follow the contact
          links in Tab's order. */}
        <Particulars />
        <KeyPlan />
        <Revisions
          entries={entries}
          caption={splitBio(profile.bio).rest}
          planks={PLANKS.length}
          replaced={replaced}
          pencil={pencil}
          rest={layer.state === "resting" ? layer.run : null}
          className="lg:col-start-1 lg:row-start-2"
        />

        {/* The facts below the sheet, edge to edge inside its frame, 40 px of film under it from
          1024 px (components/facts.tsx). */}
        <Facts className="lg:col-span-2 lg:mt-10" />
      </main>
    </>
  );
}
