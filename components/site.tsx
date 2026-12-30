import Link from "next/link";
import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { REPO_URL } from "@/lib/site";

export function Header() {
  return (
    <header className="top">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Link className="name" href="/">
        {profile.name}
      </Link>
      <nav aria-label="Main">
        <Link href="/#work">Work</Link>
        <Link href="/ask">Ask</Link>
        <Link href="/#contact">Contact</Link>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer id="contact" className="contact">
      <h2>Let's talk</h2>
      <ul>
        {profile.links.map(({ label, href }) => (
          <li key={label}>
            {/* On paper the address is printed after the link. */}
            <a href={href} data-print={href.replace(/^mailto:/, "")}>
              {label}
            </a>
          </li>
        ))}
      </ul>
      <p>
        I work in {profile.location}. This site is open source.{" "}
        <a href={REPO_URL}>Read the code</a>.
      </p>
    </footer>
  );
}

/** Every page but the first. */
export function Page({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="main" className="page">
        {children}
      </main>
      <Footer />
    </>
  );
}
