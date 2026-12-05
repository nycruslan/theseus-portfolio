import { profile } from "@/content/profile";
import type { SprintEntry } from "@/lib/sprint-log";

// The key to the revision table (.crew/sprint/40/contract.md, "Data rules"): the names in it are AI
// agents, and what the two words under Approved mean, in a stranger's words. / and the Log render
// both parts, and /crew the first where its job column folds, so the three can't disagree. It names
// the owner by his first name, as the page's h1 does, since a visitor doesn't know who "the owner"
// is (decisions.md, 3). One line at 1440, so the first screen keeps its contact links
// (decisions.md, 8).

/** The owner's first name, which the key and the keel's record call him by. */
export const [FIRST_NAME = profile.name] = profile.name.split(" ");

/** The key's first sentence: who the names are. /crew repeats it where its job column folds. */
export const CREW_WHO = `Every name is an AI agent ${FIRST_NAME} directs.`;

/** How the merged sprints were approved: on the checks alone (Gate), or on his own call (Owner). */
type Approvals = { merged: number; checks: number; owner: number };

/**
 * The record behind both counts (.crew/sprint/97/contract.md, call 1): every merged sprint's retro,
 * and how many were his own call by `ownersCall`, as /log's Approved column reads it. /crew's keel
 * and /'s foot both count here, so the three can't disagree.
 */
export function approvals(
  retros: readonly Pick<SprintEntry, "ownersCall">[],
): Approvals {
  const owner = retros.filter((retro) => retro.ownersCall).length;
  return { merged: retros.length, checks: retros.length - owner, owner };
}

/**
 * The sheet's foot (.crew/sprint/91/first-contract.md, U4; .crew/sprint/97/contract.md, call 1): the
 * crew's record in one sentence, in the keel's terms, so the first screen says who did the work and
 * who governed it before the table does. In three parts, since the middle one folds out of sight
 * where the foot's column can't hold the line (app/globals.css, "The record").
 */
export const crewCount = ({ merged, checks, owner }: Approvals) => ({
  claim: `${merged} ${merged === 1 ? "sprint" : "sprints"} merged by AI agents ${FIRST_NAME} directs: `,
  checks: `${checks} on the checks alone, `,
  owner: `${owner} on his own call.`,
});

/**
 * The rest: what the two words under Approved mean. "his rules" links to the keel on /crew
 * (.crew/sprint/48/contract.md, K9), so the words around it are strings of their own.
 */
export const CREW_APPROVED = {
  before: "Approved: Gate is CI, ",
  rules: "his rules",
  after: " and Lens's review; Owner is his own call.",
} as const;
