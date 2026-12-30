import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page } from "@/components/site";
import { profile } from "@/content/profile";
import { COMPANY, caseStudies } from "@/content/work";
import { openGraph } from "@/lib/metadata";
import { findStudy, studyPath } from "@/lib/portfolio";

export const generateStaticParams = () =>
  caseStudies.map(({ slug }) => ({ slug }));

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
  };
}

export default async function StudyPage({ params }: PageProps<"/work/[slug]">) {
  const study = findStudy((await params).slug);
  if (!study) notFound();
  const next =
    caseStudies[(caseStudies.indexOf(study) + 1) % caseStudies.length];
  return (
    <Page>
      <h1>{study.title}</h1>
      <p className="lead">{study.blurb}</p>
      <dl className="metrics">
        {study.metrics.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div>
          <dt>Built at</dt>
          <dd>{COMPANY}</dd>
        </div>
      </dl>
      <h2>How it fits together</h2>
      <ol className="flow">
        {study.flow.map((stage) => (
          <li key={stage.join()}>
            {stage.map((part) => (
              <span key={part}>{part}</span>
            ))}
          </li>
        ))}
      </ol>
      {study.sections.map((section) => (
        <section key={section.id} id={section.id}>
          <h2>{section.title}</h2>
          {section.text ? <p>{section.text}</p> : null}
          {section.points?.map((point) => (
            <p key={point.lead}>
              <strong>{point.lead}</strong> {point.text}
            </p>
          ))}
        </section>
      ))}
      <h2>Built with</h2>
      <p>{study.stack.join(", ")}</p>
      {next ? (
        <p className="next">
          <span>Next system</span>
          <Link href={studyPath(next)}>{next.title}</Link>
        </p>
      ) : null}
    </Page>
  );
}
