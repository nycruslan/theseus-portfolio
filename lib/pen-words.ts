import type { Crew, Feed, RosterRole, Run } from "@/lib/crew-run";

// Who is at work and what they're doing, the pencil plank's words on `/` (.crew/sprint/118/
// contract.md, check 2, and interface.md, rules 3 to 10, briefed word for word to Forge and Probe,
// whose oracle implements them apart; Ga's rule before it, .crew/sprint/111/contract.md): from the
// server's read of the feed (lib/crew-feed.ts's readCrew, so a stale answer is already down). From
// 1024 the face lays them on the pencil plank (components/plank-face.tsx), below it the phone strip
// says them in two lines. The 3D chunk swaps them in place from /api/crew's answers by these same
// rules (lib/model/pen-live.ts), so the page and the server can't tell them apart.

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
 * The longest agent's line in characters, as it is shown ("Atlas: " included), by window (Iris's
 * call, .crew/sprint/111/decisions.md 4 and 7, kept for the face, .crew/sprint/116/direction-iris.md,
 * answer 3): from 1366 (85.375rem) 72, which the face's measure holds there; from 1024 to 1365 51.
 * Past a width's cap the line drops there; it never falls back.
 */
const PEN_CAP = 51;
const PEN_CAP_WIDE = 72;

/** The run as the face and the strip say it while the crew works, or open waits. */
export type AtWork = {
  /** Live: "Drawing now" in copper. Open: nobody draws, and nothing is copper. */
  live: boolean;
  /** Who is at work, in the names form ("Atlas, Forge and Probe"); null when nobody is. */
  names: string | null;
  /** The face's third line: live, the agent's own line in the role form; open, the run's health line. */
  line: string | null;
  /** The line is past PEN_CAP, within PEN_CAP_WIDE: shown from 1366 only. */
  wide: boolean;
  /** The answer's clock, "08:25"; null without one. */
  clock: string | null;
  /**
   * The answer's clock, whole seconds since the epoch, the face's `data-pen-as`: the chunk judges a
   * served render's age by it. Null without one.
   */
  asOf: number | null;
};

/**
 * The newest merged plank's face as data, kept on a pencil's face for the 3D chunk's poll
 * (components/plank-face.tsx; lib/model/pen-live.ts): its record's words, "Laid" whole
 * ("13 Dec, 16:11 UTC") and the strip's day ("13 Dec"), each null without a merge record.
 */
export type RestWords = {
  n: number;
  goal: string;
  cells: (readonly [head: string, who: string])[];
  merged: string;
  laid: string | null;
  day: string | null;
};

/** The crew line below 1024 on /read (components/crew-line.tsx): today's words. */
export const REST_LINE = "Rebuilt in public by his AI crew, a plank a sprint.";

/**
 * The layer as the words read it: only whether a sprint is in pencil. The server passes its Layer
 * (lib/live-layer.ts); the chunk, whether an answer tells a numbered run.
 */
type Drawn = { state: "pencil" } | { state: "resting" | "down" };

/** "Atlas"; "Atlas and Iris"; "Atlas, Forge and Iris"; "Atlas and 3 others". */
function namesForm(names: readonly string[]): string {
  const [first = "", ...rest] = names;
  if (rest.length === 0) return first;
  if (rest.length >= 3) return `${first} and ${rest.length} others`;
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/** The answer's clock as HH:MM. */
const clockOf = (asOf: string) => new Date(asOf).toISOString().slice(11, 16);

/** A line to letter: a blank one is none, which would leave "Atlas: " with nothing after it. */
const isLine = (line: string | null): line is string =>
  line !== null && line.trim() !== "";

/**
 * The crew as the words read it: its state, and while told the run's `now`, roles and health
 * line, with the answer's clock. The server passes its read (`Crew`); the chunk, the parts of an
 * answer it reads (lib/model/pen-live.ts).
 */
type Told =
  | {
      state: Exclude<Crew["state"], "down">;
      run: Pick<Run, "now" | "roles"> & { health: Pick<Run["health"], "line"> };
      feed?: Pick<Feed, "asOf">;
    }
  | { state: "down" };

/** The role whose line the face carries: the one `now` names first, or else the first at work. */
function agentOf(run: Pick<Run, "now">, working: Run["roles"]) {
  const now = run.now ?? "";
  return (
    working.find((role) => now.startsWith(`${NAMES[role.role]} `)) ?? working[0]
  );
}

/** A line within the caps, or none past the wide one. */
const capped = (line: string | null) =>
  isLine(line) && line.length <= PEN_CAP_WIDE
    ? { line, wide: line.length > PEN_CAP }
    : { line: null, wide: false };

/** The pencil plank's words for the layer the sheet draws, from the server's read of the feed. */
export function atWorkOf(crew: Told, layer: Drawn): AtWork | null {
  if (
    layer.state !== "pencil" ||
    (crew.state !== "live" && crew.state !== "open")
  )
    return null;
  const { run, feed } = crew;
  const clock = feed ? clockOf(feed.asOf) : null;
  const asOf = feed ? Math.floor(Date.parse(feed.asOf) / 1000) : null;
  if (crew.state === "open")
    return {
      live: false,
      names: null,
      ...capped(run.health.line),
      clock,
      asOf,
    };
  const working = run.roles.filter((role) => role.state === "working");
  const agent = agentOf(run, working);
  const names = working.length
    ? namesForm(working.map((role) => NAMES[role.role]))
    : null;
  // The role form as it is shown, counted whole against the caps.
  const role =
    agent && isLine(agent.line) ? `${NAMES[agent.role]}: ${agent.line}` : null;
  return { live: true, names, ...capped(role), clock, asOf };
}

/** The face's signed line: [the copper words, or null in open; the rest in ink; the clock]. */
export function signedOf({ live, names, clock }: AtWork) {
  const crew = names === null ? "his AI crew" : `${names}, his AI crew`;
  return {
    copper: live ? "Drawing now" : null,
    who: live ? `: ${crew}` : "His AI crew",
    clock: clock === null ? "" : ` · ${clock} UTC`,
  };
}

/** A part of the strip: a line shown (its copper words, then the rest), or words read, not shown. */
export type StripPart =
  | { shown: true; copper: string | null; text: string }
  | { shown: false; text: string };

const lineOf = (text: string, copper: string | null = null): StripPart => ({
  shown: true,
  copper,
  text,
});
const readOf = (text: string): StripPart => ({ shown: false, text });

/**
 * The phone strip while the crew works or waits, in order. Shown (.crew/sprint/118/interface.md,
 * rules 5 and 8): live, the goal and "Drawing now: names" (one line when the goal is null); open,
 * the goal and the run's health line, either alone when the other is null, or "His AI crew" when
 * both are. Read and not shown (decisions.md 13), the rest of what the face says, once: from 1024
 * the face is hidden from assistive tech with the drawing, and the strip, clipped from sight there,
 * is what a screen reader hears. Live ", his AI crew", the clock and the agent's line after the
 * names; open "His AI crew" and the clock where the face has them; and a stop between sentences.
 */
export function stripOf(goal: string | null, at: AtWork): StripPart[] {
  const { clock } = signedOf(at);
  return at.live ? liveStrip(goal, at, clock) : openStrip(goal, at, clock);
}

function liveStrip(
  goal: string | null,
  { names, line }: AtWork,
  clock: string,
) {
  const rest = `${names === null ? "" : ", his AI crew"}${clock}${line === null ? "" : `. ${line}`}`;
  return [
    ...(goal === null ? [] : [lineOf(goal), readOf(". ")]),
    lineOf(`: ${names ?? "his AI crew"}`, "Drawing now"),
    ...(rest ? [readOf(rest)] : []),
  ];
}

/** Open: the face's "His AI crew · HH:MM UTC" between the goal and the health line. */
function openStrip(goal: string | null, { line }: AtWork, clock: string) {
  if (goal === null && line === null)
    return [lineOf("His AI crew"), ...(clock ? [readOf(clock)] : [])];
  return [
    ...(goal === null ? [] : [lineOf(goal)]),
    readOf(
      `${goal === null ? "" : ". "}His AI crew${clock}${line === null ? "" : ". "}`,
    ),
    ...(line === null ? [] : [lineOf(line)]),
  ];
}
