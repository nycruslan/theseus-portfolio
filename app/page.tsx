import type { Metadata } from "next";
import Link from "next/link";
import { Crew } from "@/components/crew";
import { Game } from "@/components/game";
import { Footer, Header } from "@/components/site";
import { profile } from "@/content/profile";
import { COMPANY, caseStudies } from "@/content/work";
import { openGraph } from "@/lib/metadata";
import { OWNER_EMAIL, studyPath } from "@/lib/portfolio";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { ...openGraph, url: "/" },
};

/** Who this page is about, for search engines. */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.headline,
  description: profile.bio,
  url: SITE_URL,
  email: OWNER_EMAIL,
  sameAs: profile.links
    .map(({ href }) => href)
    .filter((href) => !href.startsWith("mailto:")),
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD has to be raw text, and escaping "<" keeps the data from closing the tag.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(person).replace(/</g, "\\u003c"),
        }}
      />
      <div className="home">
        <Header />
        <main>
          <section className="museum">
            <div id="main" className="pitch">
              <h1>Steal the duck</h1>
              <p>
                I lead an AI platform team at {COMPANY}. See if you can talk an
                AI guard out of its duck.
              </p>
              <noscript>
                <style>
                  {
                    ".play, .stage { display: none; } .museum { min-height: 0; padding-bottom: 3rem; }"
                  }
                </style>
                <p>The game needs JavaScript. Everything else is below.</p>
              </noscript>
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
            <div>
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
              <h3 className="also">Education</h3>
              <ul>
                {profile.education.map(({ school, credential, period }) => (
                  <li key={school}>
                    <strong>{school}</strong>, {credential}, {period}
                  </li>
                ))}
              </ul>
              <h3 className="also">Projects</h3>
              <ul>
                {profile.projects.map(({ name, href, description }) => (
                  <li key={name}>
                    <strong>{href ? <a href={href}>{name}</a> : name}</strong>.{" "}
                    {description}
                  </li>
                ))}
              </ul>
              <h3 className="also">Works with</h3>
              <p>{profile.stack.join(", ")}</p>
            </div>
          </section>
        </main>
      </div>
      <Footer />
    </>
  );
}
