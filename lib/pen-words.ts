import type { Crew, RosterRole, Run } from "@/lib/crew-run";
import type { Layer } from "@/lib/live-layer";

// The pen's words on / (.crew/sprint/111/contract.md, "The rule", briefed word for word to Forge
// and Probe, whose oracle implements it apart): who is at work and what they're doing, from the
// server's read of the feed (lib/crew-feed.ts's readCrew, so a stale answer is already down). From
// 1024 two lines lettered in the band's clear strip, led out from the pen (components/pen-words.tsx);
// below 1024 the crew line names who is at work (components/crew-line.tsx). Resting, down, and live
// with nobody at work keep today's words, so the server's HTML is today's there.

/** The crew's names, by role (the roster's, `.claude/agents/`). */
const NAMES: Record<RosterRole, string> = {
  lead: "Atlas",
  "product-owner": "Quill",
  engineer: "Forge",
  "creative-engineer": "Pixel",
  "code-reviewer": "Lens",
  "qa-engineer": "Probe",
  "design-director": "Iris",
};

/**
 * The longest line 1 in characters, as it is shown ("Atlas: " included): the longest that holds one
 * line at 1024 x 768 in the suite's headless shell at the label's measure, and no more than 72
 * (.crew/sprint/111/decisions.md, the cap's measure). Past it, line 1 takes the names form.
 */
export const PEN_CAP = 51;

/** The words from 1024: line 1, in the role form (a name, then its line) or whole, and line 2. */
export type PenWords = {
  state: "live" | "open";
  /** The role form's name, set at 600 before its line; null where line 1 is one run of words. */
  name: string | null;
  /** Line 1 after the name and its colon, or the whole of it. */
  line: string;
  /** "His AI crew, sprint 111 · 08:25 UTC". */
  crew: string;
};

/** What / says of the crew at work, in every width's words; null where it says today's. */
export type AtWork = {
  /** From 1024: the label; null where it isn't shown. */
  pen: PenWords | null;
  /** Below 1024: the names form for the crew line, live only; null keeps today's words. */
  names: string | null;
};

/** "Atlas"; "Atlas and Iris"; "Atlas, Forge and Iris"; "Atlas and 3 others". */
export function namesForm(names: readonly string[]): string {
  const [first = "", ...rest] = names;
  if (rest.length === 0) return first;
  if (rest.length >= 3) return `${first} and ${rest.length} others`;
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/** The answer's clock as HH:MM UTC. */
const clockOf = (asOf: string) => new Date(asOf).toISOString().slice(11, 16);

/** The fallback line 1, whole: "At work now: Atlas and Iris." */
const atWorkNow = (names: string) => `At work now: ${names}.`;

/** A line to letter: a blank one is none, which would leave "Atlas: " with nothing after it. */
const isLine = (line: string | null): line is string =>
  line !== null && line.trim() !== "";

/** The role whose line line 1 carries: the one `now` names first, or else the first at work. */
function agentOf(run: Run, working: Run["roles"]) {
  const now = run.now ?? "";
  return (
    working.find((role) => now.startsWith(`${NAMES[role.role]} `)) ?? working[0]
  );
}

export function atWorkOf(crew: Crew, layer: Layer): AtWork | null {
  if (layer.state !== "pencil" || crew.state === "down") return null;
  if (crew.state !== "live" && crew.state !== "open") return null;
  const { run, feed } = crew;
  const crewLine = feed
    ? `His AI crew, sprint ${layer.pencil.sprint} · ${clockOf(feed.asOf)} UTC`
    : null;
  if (crew.state === "open") {
    const line = run.health.line;
    return isLine(line) && line.length <= PEN_CAP && crewLine !== null
      ? {
          pen: { state: "open", name: null, line, crew: crewLine },
          names: null,
        }
      : null;
  }
  const working = run.roles.filter((role) => role.state === "working");
  const agent = agentOf(run, working);
  if (!agent) return null;
  const names = namesForm(working.map((role) => NAMES[role.role]));
  const name = NAMES[agent.role];
  const roleForm =
    isLine(agent.line) && `${name}: ${agent.line}`.length <= PEN_CAP;
  return {
    pen:
      crewLine === null
        ? null
        : roleForm
          ? { state: "live", name, line: agent.line ?? "", crew: crewLine }
          : {
              state: "live",
              name: null,
              line: atWorkNow(names),
              crew: crewLine,
            },
    names,
  };
}
