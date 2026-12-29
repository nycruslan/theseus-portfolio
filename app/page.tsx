import type { Metadata } from "next";
import Link from "next/link";
import { Crew } from "@/components/crew";
import { Game } from "@/components/game";
import { Footer, Header } from "@/components/site";
import { profile } from "@/content/profile";
import { caseStudies } from "@/content/work";
import { openGraph } from "@/lib/metadata";
import { studyPath } from "@/lib/portfolio";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { ...openGraph, url: "/" },
};

export default function Home() {
  return (
    <>
      <main>
        <section className="museum">
          <Header />
          <div className="pitch">
            <h1>Steal the duck</h1>
            <p>
              I lead an AI platform team at JPMorgan Chase. See if you can talk
              an AI guard out of its duck.
            </p>
          </div>
          <Game />
        </section>

        <section id="work" className="work">
          <h2>The real systems</h2>
          <ul>
            {caseStudies.map((study) => (
              <li key={study.slug}>
                <Link href={studyPath(study)}>
                  <h3>{study.title}</h3>
                  <p>{study.blurb}</p>
                  <p className="result">
                    <strong>{study.metrics[0]?.value}</strong>{" "}
                    {study.metrics[0]?.label}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <Crew />

        <section id="career" className="career">
          <h2>Where I've worked</h2>
          <ol>
            {profile.experience.map((role) => (
              <li key={role.period}>
                <h3>{role.company}</h3>
                <p className="when">
                  {role.title}, {role.period}
                </p>
                <p>{role.summary}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <Footer />
    </>
  );
}
