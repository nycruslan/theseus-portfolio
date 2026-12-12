import type { Crew, Feed, RosterRole, Run } from "@/lib/crew-run";

// The pen's words on / (.crew/sprint/111/contract.md, "The rule", briefed word for word to Forge
// and Probe, whose oracle implements it apart): who is at work and what they're doing, from the
// server's read of the feed (lib/crew-feed.ts's readCrew, so a stale answer is already down). From
// 1024 two lines lettered in the band's clear strip, led out from the pen (components/pen-words.tsx);
// below 1024 the crew line names who is at work (components/crew-line.tsx). Resting, down, and live
// with nobody at work keep today's words, so the server's HTML is today's there. The 3D chunk swaps
// them in place from /api/crew's answers by these same rules (.crew/sprint/112/contract.md,
// lib/model/pen-live.ts), so the page and the server can't tell them apart.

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

/** A crew role the words can name (an answer's other roles are dropped, as lib/crew-run.ts drops them). */
export const isRole = (role: unknown): role is RosterRole =>
  typeof role === "string" && Object.hasOwn(NAMES, role);

/**
 * The longest line 1 in characters, as it is shown ("Atlas: " included), by window (Iris's call,
 * .crew/sprint/111/decisions.md 4 and 7): from 1366 (85.375rem) 72, which every seat's measure
 * holds there (461 px or more); from 1024 to 1365 51, the longest that holds one line at the least
 * measure 1024 x 768 leaves (322.5 px), in the suite's headless shell. Past a width's cap, line 1
 * takes the names form there (in open, the label isn't shown there).
 */
const PEN_CAP = 51;
const PEN_CAP_WIDE = 72;

/** The words from 1024: line 1, in the role form (a name, then its line) or whole, and line 2. */
export type PenWords = {
  state: "live" | "open";
  /** The role form's name, set at 600 before its line; null where line 1 is one run of words. */
  name: string | null;
  /** Line 1 after the name and its colon, or the whole of it. */
  line: string;
  /**
   * Line 1 from 1024 to 1365 where it differs from 1366's: the names form, while the role form is
   * past PEN_CAP but within PEN_CAP_WIDE. Both are in the HTML, each shown at its own widths.
   */
  narrow: string | null;
  /** Shown from 1366 only: open's line, past PEN_CAP but within PEN_CAP_WIDE. */
  wide: boolean;
  /** "His AI crew, sprint 111 · 08:25 UTC". */
  crew: string;
  /** The answer's clock, whole seconds since the epoch: the chunk judges a served render's age by it. */
  asOf: number;
};

/**
 * The label's widest line in characters at each band of the strip's scale (lib/pen-leader.ts): line
 * 1 below 1366 is the names form where there is one, and the role form from there.
 */
export function penChars({ name, line, narrow, crew }: PenWords) {
  const first = (name === null ? 0 : name.length + 2) + line.length;
  const below = Math.max(narrow?.length ?? first, crew.length);
  const from = Math.max(first, crew.length);
  return [below, from, from] as const;
}

/** What / says of the crew at work, in every width's words; null where it says today's. */
export type AtWork = {
  /** From 1024: the label; null where it isn't shown. */
  pen: PenWords | null;
  /** Below 1024: the names form for the crew line, live only; null keeps today's words. */
  names: string | null;
};

/** The crew line below 1024 (components/crew-line.tsx): today's words, or who is at work. */
export const REST_LINE = "Rebuilt in public by his AI crew, a plank a sprint.";
export const atWorkLine = (names: string) =>
  `His AI crew is at work now: ${names}.`;

/**
 * The layer as the words read it: only whether a sprint is in pencil, and which. The server passes
 * its Layer (lib/live-layer.ts); the chunk, the sprint an answer tells.
 */
type Drawn =
  | { state: "pencil"; pencil: { sprint: number } }
  | { state: "resting" | "down" };

/** "Atlas"; "Atlas and Iris"; "Atlas, Forge and Iris"; "Atlas and 3 others". */
function namesForm(names: readonly string[]): string {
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

/**
 * The crew as the words read it: its state, and while told the run's sprint, `now`, roles and
 * health line, with the answer's clock. The server passes its read (`Crew`); the chunk, the parts
 * of an answer it reads (lib/model/pen-live.ts).
 */
type Told =
  | {
      state: Exclude<Crew["state"], "down">;
      run: Pick<Run, "now" | "roles"> & { health: Pick<Run["health"], "line"> };
      feed?: Pick<Feed, "asOf">;
    }
  | { state: "down" };

/** The role whose line line 1 carries: the one `now` names first, or else the first at work. */
function agentOf(run: Pick<Run, "now">, working: Run["roles"]) {
  const now = run.now ?? "";
  return (
    working.find((role) => now.startsWith(`${NAMES[role.role]} `)) ?? working[0]
  );
}

/** The pen's words for the layer the sheet draws, from the server's read of the feed. */
export function atWorkOf(crew: Told, layer: Drawn): AtWork | null {
  if (
    layer.state !== "pencil" ||
    (crew.state !== "live" && crew.state !== "open")
  )
    return null;
  const { run, feed } = crew;
  // The label from its line 1, with line 2 from the answer's clock: none without one.
  const words = (
    state: PenWords["state"],
    name: string | null,
    line: string,
    narrow: string | null = null,
    wide = false,
  ): PenWords | null =>
    feed
      ? {
          state,
          name,
          line,
          narrow,
          wide,
          crew: `His AI crew, sprint ${layer.pencil.sprint} · ${clockOf(feed.asOf)} UTC`,
          asOf: Math.floor(Date.parse(feed.asOf) / 1000),
        }
      : null;
  if (crew.state === "open") {
    const line = run.health.line;
    const pen =
      isLine(line) && line.length <= PEN_CAP_WIDE
        ? words("open", null, line, null, line.length > PEN_CAP)
        : null;
    return pen && { pen, names: null };
  }
  const working = run.roles.filter((role) => role.state === "working");
  const agent = agentOf(run, working);
  if (!agent) return null;
  const names = namesForm(working.map((role) => NAMES[role.role]));
  const name = NAMES[agent.role];
  // Line 1 in the role form, as it is shown, while the agent has a line.
  const length = isLine(agent.line)
    ? `${name}: ${agent.line}`.length
    : Number.POSITIVE_INFINITY;
  const fallback = atWorkNow(names);
  return {
    pen:
      length <= PEN_CAP_WIDE
        ? words(
            "live",
            name,
            agent.line ?? "",
            length > PEN_CAP ? fallback : null,
          )
        : words("live", null, fallback),
    names,
  };
}
