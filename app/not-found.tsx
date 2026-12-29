import Link from "next/link";
import { Page } from "@/components/site";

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
