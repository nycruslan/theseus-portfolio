import type { Feed } from "./crew-run";
import { ORDER, PLANKS } from "./hull-layouts";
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
// Since sprint 102 (Eb) the same weeks set each plank's wash and each row's swatches (`washOf`).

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
 * A sprint's merge instant, in ms: its record's, or else the feed's `last.mergedAt` when `last`
 * names it (E10's rule); null with neither. The wash and the newest face's laid date read it alike
 * (.crew/sprint/124/contract.md, check 6).
 */
export function mergedAtOf(
  { sprint, merge }: SprintEntry,
  feed: Feed | null,
): number | null {
  const last = feed?.last;
  const at =
    merge?.mergedAt ??
    (last?.sprint === sprint && isInstant(last.mergedAt)
      ? last.mergedAt
      : null);
  return isInstant(at) ? Date.parse(at) : null;
}

/** Each dated sprint's merge instant (`mergedAtOf`); a sprint with neither is undated. */
function mergeTimes(
  entries: readonly SprintEntry[],
  feed: Feed | null,
): Map<number, number> {
  const times = new Map<number, number>();
  for (const entry of entries) {
    const at = mergedAtOf(entry, feed);
    if (at !== null) times.set(entry.sprint, at);
  }
  return times;
}

/** A plank's wash, 0 the newest week's fill to 3 the oldest's (app/globals.css, `--wash-n`). */
export type Wash = 0 | 1 | 2 | 3;

const washAt = (weeks: number): Wash =>
  weeks <= 0 ? 0 : weeks === 1 ? 1 : weeks === 2 ? 2 : 3;

/**
 * Each sprint's wash (.crew/sprint/102/contract.md, "The rule"; Iris's call 4 in .crew/sprint/100/
 * direction-iris.md): the whole calendar weeks from its merge's Monday to the newest merge's,
 * capped at 3, so an empty week still ages the planks behind it (.crew/sprint/102/decisions.md,
 * 2). Dated as the key dates its rows, so a row's swatch is its planks' wash; never counted from
 * the clock, so a prerender never ages. An undated sprint is newer than every dated one: 0.
 */
export function washOf(
  entries: readonly SprintEntry[],
  feed: Feed | null = null,
): Map<number, Wash> {
  const times = mergeTimes(entries, feed);
  const newest = mondayOf(Math.max(...times.values()));
  return new Map(
    entries.map(({ sprint }): [number, Wash] => {
      const t = times.get(sprint);
      return [
        sprint,
        t === undefined ? 0 : washAt(Math.round((newest - mondayOf(t)) / WEEK)),
      ];
    }),
  );
}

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
  /**
   * Its planks aboard and its merges; a folded row's, every one dated before its Monday; the
   * newest row's, the undated ones too.
   */
  aboard: number;
  merged: number;
  /** The washes its planks aboard hold, newest first: one, or two on a folded row, or none. */
  washes: Wash[];
};

/**
 * The most rows the key shows (E3 as amended, .crew/sprint/101/decisions.md; Lens on db367b9): the
 * band holds about one more 21 px row than three, with the pencil's, before the foot's rule at
 * 1024 x 768. A run of empty weeks is one row, and past three rows every week older than the
 * newest two folds into one "Before <d Mon>" row, counting everything its words cover: the planks
 * aboard and the merges dated before that Monday (Iris, .crew/sprint/102/decisions.md 5.4), so a
 * folded key's rows sum to the caption's aboard and laid ("Before 30 Nov · 5 of 84").
 */
const ROWS = 3;

/**
 * What the crew replaced since the key's oldest week (.crew/sprint/106/contract.md, "The rule";
 * .crew/sprint/105/decisions.md 5): `base` is the Monday that starts the oldest row that is neither
 * the folded "Before …" row nor a "none merged" row, `count` the rows' `aboard` from the newest to
 * that row, so the sentence and the key agree by construction, and `total` the hull's seats, 22,
 * pencil or not (.crew/sprint/106/decisions.md 3: the phone has no key to explain a total of 21).
 */
export type Since = {
  /** The base Monday, "2026-11-30". */
  base: string;
  /** The base in the key's own words, "30 Nov". */
  date: string;
  count: number;
  total: number;
};

/**
 * The week the 3D replays (.crew/sprint/107/contract.md, "The rule"): the sprints whose plank
 * aboard merged on or after the base, the planks `since` counts, in merge order (the undated newest
 * last), and each one's seat's leaving plank, the sprint that held it at the base (null, its
 * original).
 */
export type Replay = {
  into: number[];
  out: (number | null)[];
  /**
   * The sprints of `into` that merged with no merge time yet, which go last in it; none where the
   * caller knows no times.
   */
  undated?: number[];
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
  /** The dated sentence's figures; null with no dated row to count from. */
  since: Since | null;
  /** The planks laid since the base, as the replay moves them; null with no base. */
  replay: Replay | null;
};

/**
 * The hooks on the one element that prints either sentence (.crew/sprint/106/decisions.md 2), so a
 * check reads the figures the words were made from.
 */
export const sinceHooks = (since: Since) => ({
  "data-since": "",
  "data-base": since.base,
  "data-count": since.count,
  "data-total": since.total,
});

/**
 * "30 Nov", never with its year (Iris, .crew/sprint/102/decisions.md 5.5): the rows reach back a
 * few weeks from the newest merge, so "28 Dec to 3 Jan" under "Since 4 Jan" reads as no other year,
 * and no date sets wider than this year's widest week. `dayWords` adds a year unlike the one given,
 * so it is given the date's own.
 */
function dateWords(t: number): string {
  const date = new Date(t);
  return dayWords(date.toISOString(), date.getUTCFullYear());
}

/**
 * "16 to 22 Nov", or "26 Oct to 1 Nov" across a month: the week of `monday`, or the weeks from it to
 * the week of `last`.
 */
function weekWords(monday: number, last = monday): string {
  const sunday = last + 6 * DAY;
  const [start, end] = [new Date(monday), new Date(sunday)];
  const from =
    start.getUTCMonth() === end.getUTCMonth() &&
    start.getUTCFullYear() === end.getUTCFullYear()
      ? String(start.getUTCDate())
      : dateWords(monday);
  return `${from} to ${dateWords(sunday)}`;
}

/**
 * A row of the key as it is counted: a week from its Monday, a run of empty weeks from its oldest
 * (`last`, its newest), or with `before` every week older than that Monday, folded.
 */
type Span = {
  monday: number;
  last: number;
  aboard: number;
  merged: number;
  washes: Wash[];
  before?: number;
};

/** The dated sentence's figures from the key's rows, newest first (the contract's "The rule"). */
function sinceOf(rows: readonly Span[]): Since | null {
  // The base's row: the oldest neither folded nor "none merged".
  const at = rows.findLastIndex(
    (row) => row.before === undefined && row.merged > 0,
  );
  const base = rows[at];
  if (!base) return null;
  return {
    base: new Date(base.monday).toISOString().slice(0, 10),
    date: dateWords(base.monday),
    count: rows.slice(0, at + 1).reduce((sum, row) => sum + row.aboard, 0),
    total: PLANKS.length,
  };
}

/**
 * The key from the records, newest first (`entries`, as lib/sprint-log.ts reads them), the pencil
 * when the crew has one, and what the feed says while the layer is told (null while it is down).
 * A merge's time is its record's, or else the feed's `last.mergedAt` when `last` names it; a
 * sprint with neither is undated, lettered on the hull and, since Fa, counted in the newest row
 * (.crew/sprint/105/decisions.md 5: it is newer than every dated merge, so that open-ended row is
 * certainly its week, and a sentence one short of the planks the hull shows would read as wrong).
 */
export function shipKey(
  entries: readonly SprintEntry[],
  pencil: Pencil | null,
  feed: Feed | null,
): ShipKey {
  const merged = entries.map((entry) => entry.sprint).reverse();
  const seated = [...seatPlanks(merged)].filter(
    ([seat]) => seat !== pencil?.seat,
  );
  const held = seated.map(([, sprint]) => sprint);
  const times = mergeTimes(entries, feed);
  const undated = {
    aboard: held.filter((sprint) => !times.has(sprint)).length,
    merged: merged.filter((sprint) => !times.has(sprint)).length,
  };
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
  // The washes each week's planks aboard hold: one a week, as the week sets the wash.
  const wash = washOf(entries, feed);
  const washesBy = new Map<number, Set<Wash>>();
  for (const sprint of held) {
    const week = weekOf(sprint);
    if (week === null) continue;
    const washes = washesBy.get(week) ?? new Set<Wash>();
    washesBy.set(week, washes.add(wash.get(sprint) ?? 0));
  }
  // Each week from the newest with planks aboard back to the oldest, newest first: a run of empty
  // weeks one span (`last`, its newest Monday), then everything past the newest two spans one.
  const spans: Span[] = [];
  const known = [...aboardBy.keys()];
  // With an undated merge the newest row starts at the newest dated merge's Monday, even where no
  // dated plank aboard would open it.
  if (undated.merged > 0 && times.size > 0)
    known.push(mondayOf(Math.max(...times.values())));
  if (known.length > 0) {
    const [newest, oldest] = [Math.max(...known), Math.min(...known)];
    for (let monday = newest; monday >= oldest; monday -= WEEK) {
      const aboard = aboardBy.get(monday) ?? 0;
      const merged = mergedBy.get(monday) ?? 0;
      const washes = [...(washesBy.get(monday) ?? [])];
      const run = spans.at(-1);
      if (merged === 0 && run && run.merged === 0) run.monday = monday;
      else spans.push({ monday, last: monday, aboard, merged, washes });
    }
  }
  const newestSpan = spans[0];
  if (newestSpan) {
    newestSpan.aboard += undated.aboard;
    newestSpan.merged += undated.merged;
    // An undated plank takes the newest wash (`washOf`).
    if (undated.aboard > 0 && !newestSpan.washes.includes(0))
      newestSpan.washes.unshift(0);
  }
  const kept = spans.length > ROWS ? spans.slice(0, ROWS - 1) : spans;
  const older = spans.slice(kept.length);
  const iso = (t: number) => new Date(t).toISOString();
  // A week map's count over every week before `monday`, the older weeks with no plank aboard too.
  const before = (weeks: ReadonlyMap<number, number>, monday: number) =>
    [...weeks].reduce((sum, [week, n]) => (week < monday ? sum + n : sum), 0);
  const opening = kept.at(-1);
  if (older.length > 0 && opening) {
    kept.push({
      monday: Math.min(...older.map((span) => span.monday)),
      last: Math.max(...older.map((span) => span.last)),
      aboard: before(aboardBy, opening.monday),
      merged: before(mergedBy, opening.monday),
      // Newest first, as the spans run: a wash's number grows with its age.
      washes: [...new Set(older.flatMap((span) => span.washes))].sort(
        (a, b) => a - b,
      ),
      before: opening.monday,
    });
  }
  const weeks: WeekRow[] = kept.map((span, i) => ({
    from: iso(span.monday).slice(0, 10),
    when:
      span.before !== undefined
        ? `Before ${dateWords(span.before)}`
        : i === 0
          ? `Since ${dateWords(span.monday)}`
          : weekWords(span.monday, span.last),
    tally:
      span.merged === 0 ? "none merged" : `${span.aboard} of ${span.merged}`,
    aboard: span.aboard,
    merged: span.merged,
    washes: span.washes,
  }));
  const since = sinceOf(kept);
  return {
    laid: entries.length,
    aboard: held.length,
    weeks,
    drawing: pencil?.live ? pencil.sprint : null,
    since,
    replay: since && replayOf(merged, seated, times, Date.parse(since.base)),
  };
}

/**
 * The replay from the base (`Replay`): every plank aboard merged on or after the base Monday, the
 * undated ones too, by merge time with the undated last (a tie by sprint number); each seat's
 * leaving plank is the last sprint seated there, as `seatPlanks` seats every merged sprint, that
 * is dated before the base, so `into` is `since.count` long by the same rows.
 */
function replayOf(
  merged: readonly number[],
  seated: readonly (readonly [string, number])[],
  times: ReadonlyMap<number, number>,
  base: number,
): Replay {
  const at = (sprint: number) => times.get(sprint) ?? Number.POSITIVE_INFINITY;
  // Each seat's holder at the base: walked over every merged sprint in sprint order, as
  // `seatPlanks` seats them, keeping only the ones dated before the base, so a sprint that merged
  // out of order across the base Monday leaves the seats as they stood (Lens on 1a9da83).
  const before = new Map<string, number>();
  for (const [i, sprint] of merged.entries()) {
    const seat = ORDER[i % ORDER.length];
    if (seat && at(sprint) < base) before.set(seat, sprint);
  }
  const going = seated
    .filter(([, sprint]) => at(sprint) >= base)
    .sort(([, a], [, b]) => at(a) - at(b) || a - b);
  return {
    into: going.map(([, sprint]) => sprint),
    out: going.map(([seat]) => before.get(seat) ?? null),
    undated: going
      .filter(([, sprint]) => !times.has(sprint))
      .map(([, sprint]) => sprint),
  };
}
