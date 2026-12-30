import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/site";
import { profile } from "@/content/profile";
import { readEvals } from "@/lib/evals";
import { openGraph } from "@/lib/metadata";

const title = `How the assistant is tested — ${profile.name}`;

const description =
  "The questions my portfolio's assistant is tested on every week, and how it scored.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/evals" },
  openGraph: { ...openGraph, title, description, url: "/evals" },
};

export default async function EvalsPage() {
  const report = await readEvals();
  return (
    <Page>
      <h1>How the assistant is tested</h1>
      <p className="lead">
        Every Monday a fixed set of questions goes to{" "}
        <Link href="/ask">the assistant</Link>, and a stronger model grades each
        answer. Failures show up here too.
      </p>
      {report ? (
        <>
          <p>
            {report.passed} of {report.total} passed, scoring {report.overall}{" "}
            out of 10, on{" "}
            {new Date(report.ranAt).toLocaleDateString("en-US", {
              dateStyle: "long",
              timeZone: "UTC",
            })}
            . A question passes at 7.
          </p>
          {report.categories.map((category) => (
            <section key={category.label}>
              <h2>{category.label}</h2>
              {category.cases.map((item) => (
                <p key={item.prompt}>
                  <strong>{item.prompt}</strong>{" "}
                  {item.passed ? "Passed" : "Failed"}, {item.score} of 10.{" "}
                  {item.note}
                </p>
              ))}
            </section>
          ))}
        </>
      ) : (
        <p>
          There are no results to show right now. The tests run every Monday.
        </p>
      )}
    </Page>
  );
}
