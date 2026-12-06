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

/**
 * One row of the key: a week with planks aboard, a run of empty weeks between two, or every week
 * older than the newest two rows, folded (`ROWS`).
 */
export type WeekRow = {
  /** Its oldest Monday, "2026-11-30". */
  from: string;
  /** "Since 30 Nov", "23 to 29 Nov", "Before 16 Nov": the row's dates. */
  when: string;
  /** "15 of 15", "none merged": its count. The row reads "Since 30 Nov · 15 of 15". */
  tally: string;
  /** Its planks aboard, and its merges, summed over a folded row's weeks. */
  aboard: number;
  merged: number;
};

/**
 * The most rows the key shows (E3 as amended, .crew/sprint/101/decisions.md; Lens on db367b9): the
 * band holds about one more 21 px row than three, with the pencil's, before the foot's rule at
 * 1024 x 768. A run of empty weeks is one row, and past three rows every week older than the
 * newest two folds into one "Before" row, its counts summed, so the rows' planks aboard still sum
 * to the caption's. The words are provisional (Iris, Eb).
 */
const ROWS = 3;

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

/**
 * "16 to 22 Nov", or "26 Oct to 1 Nov" across a month, each with its year when it isn't `year`: the
 * week of `monday`, or the weeks from it to the week of `last`.
 */
function weekWords(monday: number, year: number, last = monday): string {
  const sunday = new Date(last + 6 * DAY).toISOString();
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
  // Each week from the newest with planks aboard back to the oldest, newest first: a run of empty
  // weeks one span (`last`, its newest Monday), then everything past the newest two spans one.
  type Span = {
    monday: number;
    last: number;
    aboard: number;
    merged: number;
    before?: number;
  };
  const spans: Span[] = [];
  const known = [...aboardBy.keys()];
  if (known.length > 0) {
    const [newest, oldest] = [Math.max(...known), Math.min(...known)];
    for (let monday = newest; monday >= oldest; monday -= WEEK) {
      const aboard = aboardBy.get(monday) ?? 0;
      const merged = mergedBy.get(monday) ?? 0;
      const run = spans.at(-1);
      if (merged === 0 && run && run.merged === 0) run.monday = monday;
      else spans.push({ monday, last: monday, aboard, merged });
    }
  }
  const kept = spans.length > ROWS ? spans.slice(0, ROWS - 1) : spans;
  const older = spans.slice(kept.length);
  const iso = (t: number) => new Date(t).toISOString();
  const opening = kept.at(-1);
  if (older.length > 0 && opening) {
    kept.push({
      monday: Math.min(...older.map((span) => span.monday)),
      last: Math.max(...older.map((span) => span.last)),
      aboard: older.reduce((sum, span) => sum + span.aboard, 0),
      merged: older.reduce((sum, span) => sum + span.merged, 0),
      before: opening.monday,
    });
  }
  const weeks: WeekRow[] = kept.map((span, i) => ({
    from: iso(span.monday).slice(0, 10),
    when:
      span.before !== undefined
        ? `Before ${dayWords(iso(span.before), year)}`
        : i === 0
          ? `Since ${dayWords(iso(span.monday), year)}`
          : weekWords(span.monday, year, span.last),
    tally:
      span.merged === 0 ? "none merged" : `${span.aboard} of ${span.merged}`,
    aboard: span.aboard,
    merged: span.merged,
  }));
  return {
    laid: entries.length,
    aboard: held.length,
    weeks,
    drawing: pencil?.live ? pencil.sprint : null,
  };
}
