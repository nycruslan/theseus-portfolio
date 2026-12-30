import type { Metadata } from "next";
import Link from "next/link";
import { Ask } from "@/components/ask";
import { Page } from "@/components/site";
import { profile } from "@/content/profile";
import { CANNOT_ANSWER } from "@/lib/assistant";
import { openGraph } from "@/lib/metadata";
import { OWNER_EMAIL } from "@/lib/portfolio";
import { SITE_URL } from "@/lib/site";

const title = `Ask about my work — ${profile.name}`;

const description =
  "Ask an assistant that answers only from my résumé and case studies, and says so when it can't.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/ask" },
  openGraph: { ...openGraph, title, description, url: "/ask" },
};

export default function AskPage() {
  return (
    <Page>
      <h1>Ask about my work</h1>
      <p className="lead">
        This assistant answers only from my résumé and case studies. When the
        answer isn't there, it says so.{" "}
        <Link href="/evals">See how it's tested</Link>.
      </p>
      <noscript>
        <style>{".ask { display: none; }"}</style>
        <p>
          The assistant needs JavaScript. Email{" "}
          <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a> instead.
        </p>
      </noscript>
      <Ask fallback={CANNOT_ANSWER} />
      <h2>Bring your own agent</h2>
      <p>
        Point an MCP client at <code>{SITE_URL}/api/mcp</code>. It's read-only
        and needs no sign-in.
      </p>
    </Page>
  );
}
