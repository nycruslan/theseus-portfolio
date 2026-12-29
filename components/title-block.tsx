import type { ReactNode } from "react";
import { CrewLine } from "@/components/crew-line";
import { Notes } from "@/components/notes";
import { FaceDoor } from "@/components/open-faces";
import { profile } from "@/content/profile";
import { splitBio } from "@/lib/bio";
import type { Since } from "@/lib/ship-key";
import { STUDIO_URL } from "@/lib/site";

const LINK =
  "text-foreground underline decoration-1 underline-offset-[3px] hover:decoration-2";

// The sheet's title block (notes-iris.md, section 7; .crew/sprint/91/direction-iris.md): the owner's
// name as the largest text on the page, his role and place, the bio's first two sentences and his
// links. It is main's header, the first thing a screen reader meets in main and the page's largest
// paint (B1.9). Its name, role and lead are the sheet's sky, read first at every width; from 1024
// the contact links stand at the sheet's foot, on the right, and below it they follow the lead, and
// below 768 the ship between his notes and its caption, by the grid alone (app/globals.css, "The
// sheet" and "The sheet on a phone window"). `since` is the ship's key's, for the caption, `title`
// the crew's line in the name's face, read after his notes and before the strip (components/
// plank-title.tsx; .crew/sprint/132/contract.md, VA6), `strip` the phone strip, the plank laid out
// below 1024 (components/plank-face.tsx), and `door` the plank
// the doors open (.crew/sprint/120/contract.md, rule 2). The phone's door is laid over the ship and
// the strip where the ship stands over them, read last in the sky so Tab meets it just before the
// contact links (rule 4).
export function TitleBlock({
  since,
  title = null,
  strip = null,
  rule = null,
  door,
}: {
  since: Since | null;
  /** The title, none before any retro. */
  title?: ReactNode;
  /** The phone strip, in the crew line's place (components/crew-line.tsx). */
  strip?: ReactNode;
  /**
   * Rule 1's words after the since line, shown from 768 to 1023 alone (components/ship-key.tsx,
   * `KeelWords`; .crew/sprint/133/contract.md, VB4).
   */
  rule?: ReactNode;
  /** The plank the doors open, none before any merge. */
  door?: number;
}) {
  return (
    <header className="title-block">
      <div className="title-sky">
        <h1 className="title-name font-cond font-bold">{profile.name}</h1>
        <div className="title-role flex flex-wrap items-baseline justify-between gap-x-4 border-t border-foreground">
          <p className="text-step-lg leading-[1.2] font-[650]">
            {profile.headline}
          </p>
          <p className="text-step-sm text-muted">{profile.location}</p>
        </div>
        <p className="title-lead text-step-base leading-[1.45]">
          {splitBio(profile.bio).lead}
        </p>
        <Notes />
        {title}
        <CrewLine since={since} strip={strip} />
        {rule}
        {/* The band's scroller below 768 (.crew/sprint/126/interface.md): the phone's door inside
          it, so a swipe that starts on the ship and the arrow keys on the focused door scroll it
          with no script, while the door keeps its place in Tab and reading order. The drawing and
          the model's layer, which lead main, follow its scroll (app/globals.css, "The phone's
          crop"). */}
        {door === undefined ? null : (
          <div data-pan="">
            <FaceDoor n={door} cue />
          </div>
        )}
      </div>
      {/* No id: #contact is the Contact section. Below 1024 its top rule closes the title block;
          from 1024 it is the foot's right-hand side (app/globals.css, "The sheet"), its gap 22 px
          from 1366. */}
      <p className="title-contact flex flex-wrap items-center gap-x-[18px] text-step-base min-[85.375rem]:gap-x-[22px]">
        <a
          href="#case-studies"
          className={`inline-flex min-h-11 items-center lg:min-h-0 ${LINK}`}
        >
          Case studies
        </a>
        <a
          href="/ask"
          className={`inline-flex min-h-11 items-center lg:min-h-0 ${LINK}`}
        >
          Ask AI
        </a>
        {/* From 768: a phone's row has no room, so a phone reaches the Studio from /crew. */}
        <a
          href={STUDIO_URL}
          className={`hidden min-h-11 items-center md:inline-flex lg:min-h-0 ${LINK}`}
        >
          Live Studio
        </a>
        {/* Read aloud, not shown: the row has no room for it and stays on one line. */}
        <span className="sr-only">Contact</span>
        {profile.links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className={`inline-flex min-h-11 items-center lg:min-h-0 ${LINK}`}
          >
            {link.label}
          </a>
        ))}
      </p>
    </header>
  );
}
