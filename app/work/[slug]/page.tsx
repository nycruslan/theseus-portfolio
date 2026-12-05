import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Document } from "@/components/document";
import { Plate, PlateOpens, SHEET_ID } from "@/components/plate";
import { Schedule } from "@/components/schedule";
import { profile } from "@/content/profile";
import { COMPANY, caseStudies } from "@/content/work";
import { openGraph } from "@/lib/metadata";
import { noteName, notes } from "@/lib/notes";
import { findStudy, OWNER_EMAIL, studyPath } from "@/lib/portfolio";

/**
 * An id no element carries: an expected element that never comes holds rendering until the page is
 * parsed (HTML's rel=expect), and that is when Chromium (156) scrolls to a fragment it didn't have
 * at commit, as #decisions never is (.crew/sprint/98/spike-pixel.md).
 */
const PARSED = "page-parsed";

/** Where a note's move can play: the opt-in's motion and the lead's name's window
 * (app/globals.css, "His call lands"). */
const LANDS =
  "(prefers-reduced-motion: no-preference) and (height >= 48rem) and (width >= calc(65em + 82px))";

/**
 * Calm and Off are kept only in the device's storage (components/model.tsx), which no stylesheet
 * reads, so the page a press lands on skips the move itself: the mode as the model's loader reads
 * it, short of the reduced motion that never opts in (app/globals.css, "The plate opens"). It skips
 * a traversal too, Back or Forward onto the page, which no press made (Lens). And it skips every
 * transition out of the case study, each a cut anyway, so no page is handed one it would abort,
 * / above all, which carries no guard (components/transition-guard.tsx, whose guard, from the skip
 * link, cancels these skips' rejections). Inline, since it must listen before the first frame and
 * a script file would add to /work's fetched script (G7), and here alone, so / ships none for it
 * (G21).
 */
const STILL = `addEventListener("pagereveal",e=>{let m;try{m=localStorage.getItem("theseus:motion")}catch{}if(m=="calm"||m=="off"||m!="full"&&navigator.connection?.saveData||self.navigation?.activation?.navigationType=="traverse")e.viewTransition?.skipTransition()});addEventListener("pageswap",e=>e.viewTransition?.skipTransition())`;

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const study = findStudy((await params).slug);
  if (!study) notFound();
  const title = `${study.title} — ${profile.name}`;
  const url = studyPath(study);
  return {
    title,
    description: study.blurb,
    alternates: { canonical: url },
    openGraph: {
      ...openGraph,
      type: "article",
      title,
      description: study.blurb,
      url,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: study.blurb,
    },
  };
}

export default async function CaseStudyPage({
  params,
}: PageProps<"/work/[slug]">) {
  const study = findStudy((await params).slug);
  if (!study) notFound();
  const index = caseStudies.indexOf(study);
  const next = caseStudies[(index + 1) % caseStudies.length];
  // The lead / shows as his note on this system, where a press on that note lands (app/globals.css,
  // "His call lands").
  const noted = notes([study])[0]?.lead;

  return (
    <Document at="work">
      {/* The plate opens (app/globals.css): this end's opt-in; the first frame waits for the plate,
        so its drawing is in the move's capture, and this handler runs before that frame. */}
      <PlateOpens />
      <link rel="expect" href={`#${SHEET_ID}`} blocking="render" />
      {/* His call lands (app/globals.css): where the move can play, the first frame waits for the
        whole page to be parsed. A note's press opens it at #decisions, and the move's new state is
        captured at that frame: released at the plate, it came mid-parse, before the scroll to
        #decisions, and the lead flew to where it sits at the page's top, 1,400 to 1,800 px below
        the window, or wasn't parsed yet and the note had nothing to land on; released once Key
        decisions was parsed, it still came before the scroll, which waits for the parse's end
        (.crew/sprint/98/spike-pixel.md). Elsewhere (phones, short or narrow windows, reduced
        motion) the media leaves the first paint where it was. */}
      <link rel="expect" href={`#${PARSED}`} blocking="render" media={LANDS} />
      <script>{STILL}</script>
      <article>
        <header className="doc-head">
          <a href="/#case-studies" className="doc-back">
            All case studies
          </a>
          <h1>{study.title}</h1>
          <p className="doc-lead">{study.blurb}</p>
          <dl className="doc-results">
            {study.metrics.map((metric) => (
              <div key={metric.label}>
                <dt>{metric.label}</dt>
                <dd>{metric.value}</dd>
              </div>
            ))}
            <div>
              <dt>Built at</dt>
              <dd>{COMPANY}</dd>
            </div>
          </dl>
        </header>

        <Schedule id="system" title="The system">
          <Plate study={study} size="sheet" />
        </Schedule>

        {study.sections.map((section) => (
          <Schedule key={section.id} id={section.id} title={section.title}>
            <div className="sched-body">
              {section.text ? (
                <p className="entry-text">{section.text}</p>
              ) : null}
              {section.points ? (
                <ul>
                  {section.points.map((point) => {
                    const lands =
                      section.id === "decisions" && point.lead === noted;
                    return (
                      <li key={point.lead} className="point">
                        <strong
                          data-noted={lands ? "" : undefined}
                          style={
                            lands
                              ? ({
                                  "--note": noteName(study.slug),
                                } as CSSProperties)
                              : undefined
                          }
                        >
                          {point.lead}
                        </strong>
                        <span className="entry-text">{point.text}</span>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          </Schedule>
        ))}

        <Schedule id="stack" title="Stack">
          <p className="sched-body entry-text">{study.stack.join(", ")}</p>
        </Schedule>
      </article>

      <nav aria-label="Next steps" className="doc-next">
        <a href={`mailto:${OWNER_EMAIL}`} className="doc-next-link">
          Email {profile.name}
        </a>
        <p>
          Or{" "}
          <a className="text-link" href="/ask">
            ask the assistant about this work
          </a>
          .
        </p>
        {next ? (
          <p>
            Next case study:{" "}
            <a className="text-link" href={studyPath(next)}>
              {next.title}
            </a>
          </p>
        ) : null}
      </nav>
    </Document>
  );
}
