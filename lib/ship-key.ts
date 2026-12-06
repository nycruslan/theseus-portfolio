import type { Feed } from "./crew-run";
import { seatPlanks } from "./lines-plan";
import type { Pencil } from "./live-layer";
import { dayWords } from "./log-dates";
import type { SprintEntry } from "./sprint-log";

// The ship's key on / (.crew/sprint/100/first-contract.md, E2 and E3; Iris's call 1 in
// .crew/sprint/100/direction-iris.md): the caption's two counts and the key's rows, from the merge
// records. The week rule is the one the wake drew by (sprint 93), moved here when the wake left
// `/`: Monday to Sunday in UTC, each merge in the week its time falls in, counted back from the
// newest merge's week and never from the clock, so a prerender never ages and the rows are the
// same a day or a week after the newest merge. Probe's oracle (e2e/ship.ts) reads the same rules.

const DAY = 86_400_000;
const WEEK = 7 * DAY;

/** The Monday 00:00 UTC on or before an instant. */
function mondayOf(t: number): number {
  const day = Math.floor(t / DAY) * DAY;
  // 1 Jan 1970 was a Thursday: day 4 counts from Sunday, so Monday is (weekday + 6) % 7 back.
  const weekday = new Date(day).getUTCDay();
  return day - ((weekday + 6) % 7) * DAY;
}

const isInstant = (value: string | null | undefined): value is string =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));

/** One row of the key: a week with planks aboard, or an empty one between two. */
export type WeekRow = {
  /** Its Monday, "2026-11-30". */
  from: string;
  /** "Since 30 Nov", "23 to 29 Nov": the row's dates. */
  when: string;
  /** "15 of 15", "none merged": its count. The row reads "Since 30 Nov · 15 of 15". */
  tally: string;
  /** Its planks aboard, and its merges. */
  aboard: number;
  merged: number;
};

export type ShipKey = {
  /** Every sprint on record, the foot's count. */
  laid: number;
  /** The planks merged sprints hold, less the pencil's seat while it holds one. */
  aboard: number;
  /** Newest first. */
  weeks: WeekRow[];
  /** The sprint drawing now, while the crew is live. */
  drawing: number | null;
};

/** "16 to 22 Nov", or "26 Oct to 1 Nov" across a month, each with its year when it isn't `year`. */
function weekWords(monday: number, year: number): string {
  const sunday = new Date(monday + 6 * DAY).toISOString();
  const start = new Date(monday);
  const end = new Date(sunday);
  const from =
    start.getUTCMonth() === end.getUTCMonth()
      ? String(start.getUTCDate())
      : dayWords(start.toISOString(), year);
  return `${from} to ${dayWords(sunday, year)}`;
}

/**
 * The key from the records, newest first (`entries`, as lib/sprint-log.ts reads them), the pencil
 * when the crew has one, and what the feed says while the layer is told (null while it is down).
 * A merge's time is its record's, or else the feed's `last.mergedAt` when `last` names it; a
 * sprint with neither is undated, lettered on the hull but counted in no week until it is dated.
 */
export function shipKey(
  entries: readonly SprintEntry[],
  pencil: Pencil | null,
  feed: Feed | null,
): ShipKey {
  const merged = entries.map((entry) => entry.sprint).reverse();
  const held = [...seatPlanks(merged)]
    .filter(([seat]) => seat !== pencil?.seat)
    .map(([, sprint]) => sprint);
  const last = feed?.last;
  const times = new Map<number, number>();
  for (const { sprint, merge } of entries) {
    const at =
      merge?.mergedAt ??
      (last?.sprint === sprint && isInstant(last.mergedAt)
        ? last.mergedAt
        : null);
    if (isInstant(at)) times.set(sprint, Date.parse(at));
  }
  const weekOf = (sprint: number) => {
    const t = times.get(sprint);
    return t === undefined ? null : mondayOf(t);
  };
  const count = (sprints: readonly number[]) => {
    const weeks = new Map<number, number>();
    for (const sprint of sprints) {
      const week = weekOf(sprint);
      if (week !== null) weeks.set(week, (weeks.get(week) ?? 0) + 1);
    }
    return weeks;
  };
  const aboardBy = count(held);
  const mergedBy = count(merged);
  const year = new Date(Math.max(...times.values())).getUTCFullYear();
  const weeks: WeekRow[] = [];
  const known = [...aboardBy.keys()];
  if (known.length > 0) {
    const [newest, oldest] = [Math.max(...known), Math.min(...known)];
    for (let monday = newest; monday >= oldest; monday -= WEEK) {
      const aboard = aboardBy.get(monday) ?? 0;
      const all = mergedBy.get(monday) ?? 0;
      const when =
        monday === newest
          ? `Since ${dayWords(new Date(monday).toISOString(), year)}`
          : weekWords(monday, year);
      weeks.push({
        from: new Date(monday).toISOString().slice(0, 10),
        when,
        tally: all === 0 ? "none merged" : `${aboard} of ${all}`,
        aboard,
        merged: all,
      });
    }
  }
  return {
    laid: entries.length,
    aboard: held.length,
    weeks,
    drawing: pencil?.live ? pencil.sprint : null,
  };
}
