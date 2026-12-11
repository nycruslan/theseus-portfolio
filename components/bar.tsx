import type { ReactNode } from "react";

// The labelled bar at the top of the sheet (.crew/sprint/22/contract.md, B1.3; .crew/sprint/23/
// notes-iris.md, section 5): the wordmark, then a link to each place on the site that exists today,
// Crew among them since its route does (.crew/sprint/31/contract.md, "The bar"). On the sheet the
// wordmark is plain text, since it would link to the page it sits on. Elsewhere
// (.crew/sprint/29/b5-first-contract.md, "The bar") it is the way home, Work and Contact point at
// the sheet's sections, and the page's own place is current: Log on the Log and its records, Crew
// on /crew, whose bar is the Log's. It sticks to the top while the page scrolls, so html's
// scroll-padding-top in app/globals.css keeps every fragment target and focused link clear of it.
// From 1024 px that padding, and the sticky tops of /crew's drawing and the trials' side, repeat
// its height, lg:h-14 (3.5rem): change them with it (.crew/sprint/81/contract.md).
// It isn't printed: on paper it is a strip of links nobody can follow. After the links, a page with
// a model passes the motion control into its slot, shown from 768 px: from 1024 at the bar's right
// end after Read as page, as the approved frame draws it. The sheet, the Log and /crew have one
// (/crew's since B4d, .crew/sprint/36/contract.md); the reading pages in components/document.tsx don't. The control is a slot, not an import, so its
// client module ships only where a page with a model renders it.
//
// Below 768 px five links don't fit and the bar is full: it shows Work, Crew, Log and Contact, and
// Read as page stays in the nav's DOM, hidden. Read as page, with the control, takes one row in the
// page instead (components/foot.tsx): hung from the title block's ink rule on the sheet, under the
// contact links (app/page.tsx; .crew/sprint/106/contract.md), at the drawing's foot on /crew, and
// under the h1
// at the drawings' head on the Log and its records (components/log.tsx; .crew/sprint/53/
// placement.md, the addendum).
//
// A reader's large default font grows the bar's words and padding (rem) but not the window (px):
// at 320 px from a 21 px font the four links ran off the page (.crew/sprint/68/contract.md). So the
// row wraps, only when the wordmark and the links can't share it: the links take a second row,
// still at the right, Contact's word still on the bar's edge. At the default font they always fit,
// so nothing moves there; the row's height is a floor, so it grows with the links' 44 px targets,
// which are in rem, and app/globals.css's scroll padding follows it.
type BarProps = {
  /** Where the bar is: the sheet, the Log, a record, the crew's page, a case study, or any other. */
  at?: "sheet" | "log" | "record" | "crew" | "work" | "page";
  /** The motion control, from a page with a model: the sheet, the Log and its records, and /crew. */
  control?: ReactNode;
  className?: string;
};

const LINK_CLASSES =
  "flex min-h-11 items-center px-1.5 text-step-base whitespace-nowrap font-semibold text-foreground underline-offset-[6px] max-[359px]:text-step-sm lg:min-h-0 lg:px-0 lg:py-1.5";

type BarLink = {
  label: string;
  href: string;
  /** The page's own place: Crew on /crew and Log on the Log ("page"), Log on a record ("true"). */
  current?: "page" | "true";
  /** It leaves the sheet for another view. */
  away?: boolean;
};

/** Underlined at rest: away, and the current place. The sheet's own places on hover only. */
const decoration = ({ away, current }: BarLink) =>
  away
    ? "underline decoration-1 hover:decoration-2"
    : current
      ? "underline decoration-2"
      : "decoration-2 hover:underline";

export function Bar({ at = "sheet", control, className = "" }: BarProps) {
  const home = at === "sheet" ? "" : "/";
  const links: BarLink[] = [
    {
      label: "Work",
      href: `${home}#work`,
      current: at === "work" ? "true" : undefined,
    },
    {
      label: "Crew",
      href: "/crew",
      current: at === "crew" ? "page" : undefined,
    },
    {
      label: "Log",
      href: "/log",
      current: at === "log" ? "page" : at === "record" ? "true" : undefined,
    },
    { label: "Contact", href: `${home}#contact` },
    { label: "Read as page", href: "/read", away: true },
  ];

  return (
    <header
      className={`sticky top-0 z-10 bg-background print:hidden lg:mt-4 ${className}`}
    >
      <div className="flex min-h-[52px] flex-wrap items-center justify-between border-b border-foreground px-4 lg:mx-4 lg:h-14 lg:justify-start lg:gap-10 lg:px-6">
        {/* bar-mark: its row's height when the links wrap under it (app/globals.css). */}
        <p
          translate="no"
          className="bar-mark font-cond text-step-xl leading-none font-bold"
        >
          {/* 44 px tall on phones, as the links beside it; 24 from 1024 px. */}
          {home ? (
            <a
              href="/"
              className="flex min-h-11 items-center text-foreground decoration-2 underline-offset-[6px] hover:underline lg:min-h-6"
            >
              Theseus
            </a>
          ) : (
            "Theseus"
          )}
        </p>
        {/* Its auto margin keeps it at the right on a row of its own, as justify-between does
          beside the wordmark. From 1024 px it grows instead, so the margin is 0. */}
        <nav
          aria-label="Main"
          className="ml-auto md:flex md:items-center md:gap-[18px] lg:flex-1 lg:gap-6"
        >
          {/* Below 768 px the negative margin sets the last word on the bar's edge, its target
            running past it. From 1024 px Read as page ends the links, at the right before the
            control, as the frame draws it. They wrap only where even a row of their own is too
            narrow (under 300 px at a 24 px font), so no label is ever cut. */}
          <ul className="-mr-1.5 flex flex-wrap justify-end md:mr-0 lg:flex-1 lg:gap-7">
            {links.map((link) => (
              <li
                key={link.label}
                className={link.away ? "max-md:hidden lg:ml-auto" : ""}
              >
                {/* 44 px tall on phones, as the canvas draws them; 6 px sides and, under 360 px,
                  the small step keep four on one line down to 320. A label never breaks, in
                  either face. The current place is underlined, as the frame draws Log on /log. */}
                <a
                  href={link.href}
                  aria-current={link.current}
                  className={`${LINK_CLASSES} ${decoration(link)}`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          {control}
        </nav>
      </div>
    </header>
  );
}
