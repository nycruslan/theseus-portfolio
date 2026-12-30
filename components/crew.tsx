import { crewRecord } from "@/lib/crew";
import { REPO_URL, STUDIO_URL } from "@/lib/site";

const CREW = [
  { name: "Atlas", does: "leads each sprint and merges it" },
  { name: "Quill", does: "plays the site and picks what to improve" },
  { name: "Forge", does: "builds it and tests it" },
  { name: "Lens", does: "reviews it with fresh eyes, and can block it" },
];

/** The agents that work on this site, and the rules that keep them safe. */
export function Crew() {
  const { shipped, caught } = crewRecord();
  return (
    <section className="crew" id="crew">
      <h2>Agents work here too</h2>
      <div>
        <p className="lead">
          A crew of AI agents looks after this site, under the same kind of
          rules as the game. It has shipped {shipped} changes, and its reviewer
          flagged {caught} serious problems along the way.
        </p>
        <dl>
          {CREW.map(({ name, does }) => (
            <div key={name} className="member">
              <dt>{name}</dt>
              <dd>{does}</dd>
            </div>
          ))}
        </dl>
        <p>
          Nothing merges until the tests and the reviewer pass. My facts and the
          crew's own rules change only when I approve.
        </p>
        <p className="links">
          <a href={STUDIO_URL}>Watch the crew</a>
          <a href={`${REPO_URL}/pulls?q=is%3Apr+is%3Amerged`}>
            See what it shipped
          </a>
        </p>
      </div>
    </section>
  );
}
