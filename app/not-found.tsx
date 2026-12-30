import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/site";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: `Page not found — ${profile.name}`,
};

export default function NotFound() {
  return (
    <Page>
      <h1>No duck here</h1>
      <p>
        This page doesn't exist. <Link href="/">Go back to the museum</Link>.
      </p>
    </Page>
  );
}
