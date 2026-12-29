import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { decodePng, type Image } from "./pixels";
import { MERGED, ORDER, type Retro } from "./retros";

// The oracle for Ea, the ship takes the band (.crew/sprint/100/first-contract.md, E1 to E8; Iris's
// calls, .crew/sprint/100/direction-iris.md), in this suite's own lines, never the page's reader:
// the seats from the merge records by ORDER, the caption's two counts, the key's weeks (the week
// rule moved here from e2e/wake.ts, whose wake left / with sprint 101), and the page's reads of the
// caption, the key, the crew line and the drawing's lettering. The reads return what they find and
// assert nothing; the specs assert (E1 in W10 and B3.16, E2 in W9, E3 in B2.3, E4 in B1.4, E5 in
// W2 and K7, E6 in B3.16, E7 in W11, E8 in B1.8), so the suite holds its count and its shards.

/** The caption, key and keel's words: one element in the band's container, outside [data-plan]. */
export const SHIP_KEY = "[data-ship-key]";
/** The crew line, in main > header below 1024 and on /read. */
export const CREW_LINE = "p[data-crew-line]";
/** A key row: one per week, carrying data-from (its Monday, "2026-11-30"), data-aboard and data-merged. */
const WEEK_ROW = "[data-week]";
/** The pencil's row in the key, live only: not a [data-week] (Atlas's interface, sprint 101). */
const PENCIL_ROW = "[data-pencil]";
/**
 * Below 768 the narrow drawing letters only the newest merged plank and the pencil, in Off and in
 * Full: its lifts are 7.3 px deep, so no number fits, and 22 led out can't clear each other
 * (.crew/sprint/101/decisions.md, 2, Atlas's call). From 768 every plank is lettered.
 */
export const EVERY_NUMBER_FROM = 768;

export const CAPTION_TITLE = "The Theseus is this site.";
/**
 * Sprint 132 (Va, .crew/sprint/132/contract.md, VA8): the caption's words by the band's form, as
 * Iris's frames have them. In the wide form "The Theseus is this site, each plank numbered for its
 * sprint."; in the column and split forms "The Theseus is this site." alone. The first sentence
 * ("His AI crew rebuilds it…") leaves, since the title says it.
 */
const CAPTION_TITLE_WIDE = "The Theseus is this site,";
export const CAPTION_WIDE = "each plank numbered for its sprint.";
export const KEY_HEAD = "Aboard, by the week laid:";
export const CREW_LINE_WORDS =
  "Rebuilt in public by his AI crew, a plank a sprint.";
/** The pencil's row, live only. */
const drawingNow = (n: number) => `Drawing now · ${n}`;
/** The caption, key and keel show from this width; the crew line below it. */
export const CAPTION_FROM = 1024;

// ---------------------------------------------------------------------------------------------
// The week rule (from e2e/wake.ts, sprint 93's data rules): a sprint's time is its record's
// mergedAt, else the feed's last.mergedAt when last names it, else none (undated). Weeks run Monday
// to Sunday in UTC.

const DAY = 86_400_000;
const WEEK = 7 * DAY;
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

/** A sprint on record: its merge time in ms, or null when it is undated. */
export type Stroke = { sprint: number; at: number | null };

/** The feed's `last`, as the site checks its number: the sprint it names and when it merged. */
export type Last = { sprint: number; mergedAt: string } | null;

/**
 * Every sprint on record, oldest first: a record's mergedAt always wins; a sprint without one takes
 * `last.mergedAt` when `last` names it; otherwise it is undated.
 */
export function strokesOf(
  retros: readonly Retro[] = MERGED,
  last: Last = null,
): Stroke[] {
  return retros.map(({ sprint, merge }) => ({
    sprint,
    at: merge
      ? Date.parse(merge.mergedAt)
      : last && last.sprint === sprint
        ? Date.parse(last.mergedAt)
        : null,
  }));
}

/** The newest time among the dated strokes. */
export const newestTime = (strokes: readonly Stroke[]) =>
  Math.max(...strokes.flatMap((s) => (s.at === null ? [] : [s.at])));

/** The UTC Monday 00:00 on or before `t`. */
export function mondayOf(t: number) {
  const d = new Date(t);
  const midnight = Date.UTC(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate(),
  );
  return midnight - ((d.getUTCDay() + 6) % 7) * DAY;
}

/**
 * "19 Oct", never with a year: the key's rows run back a few weeks from the newest merge, so none
 * can be read as another year (Iris, .crew/sprint/102/decisions.md, 5.5).
 */
function dayWords(t: number) {
  const d = new Date(t);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

// ---------------------------------------------------------------------------------------------
// Records a told site reads as its `.crew/sprint`

function copyRecords(keep: (sprint: number, file: string) => boolean) {
  const source = join(process.cwd(), ".crew", "sprint");
  const dir = mkdtempSync(join(tmpdir(), "ship-records-"));
  for (const folder of readdirSync(source)) {
    if (!/^\d+$/.test(folder)) continue;
    for (const file of ["retro.json", "merge.json"]) {
      if (!keep(Number(folder), file)) continue;
      const from = join(source, folder, file);
      if (existsSync(from)) cpSync(from, join(dir, folder, file));
    }
  }
  process.once("exit", () => rmSync(dir, { recursive: true, force: true }));
  return { dir };
}

/** The checkout's retros and merge records with `drop`'s merge.json left out. */
export const recordsWithout = (drop: readonly number[]) =>
  copyRecords(
    (sprint, file) => file !== "merge.json" || !drop.includes(sprint),
  );

/** MERGED as a site reading `recordsWithout(drop)` reads it. */
export const retrosWithout = (drop: readonly number[]) =>
  MERGED.map((retro) =>
    drop.includes(retro.sprint) ? { ...retro, merge: undefined } : retro,
  );

/** The checkout's retros and merge records up to sprint `n`: the record as it stood then. */
export const recordsUpTo = (n: number) => copyRecords((sprint) => sprint <= n);

/**
 * The bounded key's site (Lens's third review, the rows' bound): NEXT_WEEKS sprints merged one a
 * week in the weeks after the newest merge, from NEXT_SPRINT, the one after every sprint on record,
 * merged or not, so none meets a real record (a sprint that closed out has a retro before its
 * merge.json, as sprint 101's did). Four new weeks each holding a plank aboard, beside at least one
 * week of the records', give five rows before the bound, so the "Before" fold always occurs
 * however the records' weeks roll (Lens's nit on the fourth-week site).
 */
export const NEXT_SPRINT = Math.max(0, ...MERGED.map((r) => r.sprint)) + 1;
export const NEXT_WEEKS = 4;

/** The newest merged record: the template the new sprints' retros and merges are copied from. */
const merged = () => MERGED.filter((r) => r.merge).at(-1);

/** The k-th new sprint's PR, after every PR on record. */
const nextPr = (k: number) =>
  Math.max(0, ...MERGED.flatMap((r) => [r.pr ?? 0, r.merge?.pr ?? 0])) + 1 + k;

/** When the k-th new sprint merges: Tuesday noon (UTC), k + 1 weeks after the newest merge's. */
const nextAt = (k: number) => {
  const newest = Math.max(
    ...MERGED.flatMap((r) => (r.merge ? [Date.parse(r.merge.mergedAt)] : [])),
  );
  return new Date(
    mondayOf(newest) + (k + 1) * WEEK + DAY + DAY / 2,
  ).toISOString();
};

/**
 * The checkout's records and the new sprints, each a copy of the newest merged record's retro and
 * merge (never an unmerged sprint's).
 */
export function recordsWithNext() {
  const { dir } = copyRecords(() => true);
  const template = merged()?.sprint ?? 0;
  const from = join(process.cwd(), ".crew", "sprint", String(template));
  const retro = JSON.parse(readFileSync(join(from, "retro.json"), "utf8"));
  const merge = JSON.parse(readFileSync(join(from, "merge.json"), "utf8"));
  for (let k = 0; k < NEXT_WEEKS; k++) {
    const to = join(dir, String(NEXT_SPRINT + k));
    mkdirSync(to, { recursive: true });
    writeFileSync(
      join(to, "retro.json"),
      JSON.stringify({ ...retro, sprint: NEXT_SPRINT + k, pr: nextPr(k) }),
    );
    writeFileSync(
      join(to, "merge.json"),
      JSON.stringify({ ...merge, pr: nextPr(k), mergedAt: nextAt(k) }),
    );
  }
  return { dir };
}

/**
 * Sprint 114 (Gd, .crew/sprint/114/contract.md): the records as the deploy that follows sprint `n`'s
 * merge reads them, the "next deploy" oracle. The checkout's retros and merge records, plus `n`'s
 * retro: a copy of the newest retro merged on the checks alone (no needs-owner in its outcome) under
 * `n` and the next PR, with no merge.json, since a sprint's merge record lands with the next
 * sprint's pull request and until then the feed's last.mergedAt dates it (the week rule above).
 * `patch` sets the retro's own fields (the run's goal, so the record and the run agree).
 */
export function recordsWithMerged(
  n: number,
  patch: Record<string, unknown> = {},
  /** Undated retros put on record before `n` (`recordsWithUndated`), each moving its seat on one. */
  before: readonly number[] = [],
) {
  const { dir } = recordsWithUndated(before);
  const to = join(dir, String(n));
  mkdirSync(to, { recursive: true });
  writeFileSync(
    join(to, "retro.json"),
    JSON.stringify({
      ...mergedTemplate(),
      sprint: n,
      pr: nextPr(before.length),
      ...patch,
    }),
  );
  return { dir };
}

/**
 * Sprint 129 (decision 11): the checkout's records plus `sprints` as merged retros with no
 * merge.json (copies of `mergedTemplate` under each number), as a closed-out sprint reads before
 * its merge record lands. Each one walks a sprint on no record (the fixtures' 999) a seat on, so a
 * check can put that sprint's pencil on the seat it needs.
 */
export function recordsWithUndated(sprints: readonly number[]) {
  const { dir } = copyRecords(() => true);
  for (const [k, sprint] of sprints.entries()) {
    const to = join(dir, String(sprint));
    mkdirSync(to, { recursive: true });
    writeFileSync(
      join(to, "retro.json"),
      JSON.stringify({ ...mergedTemplate(), sprint, pr: nextPr(k) }),
    );
  }
  return { dir };
}

/**
 * The newest retro merged on the checks alone (no needs-owner in its outcome), as its file says:
 * the template `recordsWithMerged` copies, whose agents and Lens runs a fixture's run can be told
 * with, so the run and its record agree (sprint 114, fix round 1).
 */
export function mergedTemplate(): Record<string, unknown> {
  const source = join(process.cwd(), ".crew", "sprint");
  return (
    [...MERGED]
      .reverse()
      .map(
        (r) =>
          JSON.parse(
            readFileSync(join(source, String(r.sprint), "retro.json"), "utf8"),
          ) as Record<string, unknown>,
      )
      .find(
        (raw) =>
          !(
            typeof raw.outcome === "string" &&
            /\bneeds-owner\b/i.test(raw.outcome)
          ),
      ) ?? {}
  );
}

/**
 * A merge time in the week of the newest dated merge on record, after it: an hour later, or half
 * the time left in that week where less than two hours are, so the key's newest row takes the merge
 * (Gd's check 2: "the key's newest row moves from M to M + 1").
 */
export function mergedInNewestWeek() {
  const newest = newestTime(strokesOf());
  const left = mondayOf(newest) + WEEK - newest;
  return new Date(newest + Math.min(3_600_000, left / 2)).toISOString();
}

/** MERGED as a site reading `recordsWithNext()` reads it. */
export const retrosWithNext = (): Retro[] => {
  const template = merged();
  if (!template?.merge) return [...MERGED];
  const base = template.merge;
  return [
    ...MERGED,
    ...Array.from({ length: NEXT_WEEKS }, (_, k) => ({
      ...template,
      sprint: NEXT_SPRINT + k,
      pr: nextPr(k),
      merge: { ...base, pr: nextPr(k), mergedAt: nextAt(k) },
    })),
  ];
};

/** The key's last week row and its pencil row against [data-plan]'s foot, page px (E2, E3). */
export function keyFoot(page: Page) {
  return page.evaluate(() => {
    const foot = (el: Element | null | undefined) =>
      el ? el.getBoundingClientRect().bottom : null;
    const key = document.querySelector("[data-ship-key]");
    return {
      band: foot(document.querySelector("main > [data-plan]")),
      week: foot([...(key?.querySelectorAll("[data-week]") ?? [])].at(-1)),
      pencil: foot(key?.querySelector("[data-pencil]")),
      height: innerHeight,
    };
  });
}

/** MERGED as a site reading `recordsUpTo(n)` reads it. */
export const retrosUpTo = (n: number) =>
  MERGED.filter((retro) => retro.sprint <= n);

/**
 * F6's records (.crew/sprint/106/contract.md): the checkout's retros with their merge times moved
 * so the key's base is one week holding the newest `n` merges, whatever the records hold. The
 * newest n merged sprints merge in that week (W, four weeks before the newest merge's, so every
 * time is past and no clock matters: the key never reads it), one a minute from its Monday 12:00
 * UTC in sprint order; the week before it, W − 1, merges none; the rest alternate, newest first,
 * between W − 2 and W − 3, so their planks aboard hold both weeks. So the spans are W, W − 1's run
 * and two more,
 * past the key's three rows: it folds to "Since W · A of n", "<W − 1> · none merged" and
 * "Before <W − 1>", the base is W and the count the planks aboard among the n, at most the 22.
 * The n are the newest on record, an undated one included: on a close-out head the sprint being
 * merged has its retro but no merge.json yet, and is dated in W like the rest, from the newest
 * merge record's copy, so a PR's CI reads n seats as a merged head does (Lens on 60b198e: the
 * one-since records replayed two). With `undatedNewest` the newest of the n has no merge.json, so
 * only Fa's amendment counts it.
 */
export function recordsSince(n: number, undatedNewest = false) {
  const newest = newestTime(strokesOf());
  const w = mondayOf(newest) - 4 * WEEK;
  const since = MERGED.slice(-n);
  const rest = MERGED.slice(0, MERGED.length - since.length).filter(
    (r) => r.merge,
  );
  const at = new Map<number, string>();
  for (const [i, r] of rest.entries())
    at.set(
      r.sprint,
      new Date(
        w - ((rest.length - i) % 2 === 1 ? 2 : 3) * WEEK + DAY / 2 + i * 60_000,
      ).toISOString(),
    );
  for (const [i, r] of since.entries())
    at.set(r.sprint, new Date(w + DAY / 2 + i * 60_000).toISOString());
  const dropped = undatedNewest ? since.at(-1)?.sprint : undefined;
  const { dir } = copyRecords(
    (sprint, file) => file !== "merge.json" || sprint !== dropped,
  );
  const template = merged()?.merge;
  /** A sprint's merge record as the site reads it: its own, else the template's under its PR. */
  const mergeFor = (r: Retro, mergedAt: string) => {
    const own = r.merge ?? (template && { ...template, pr: r.pr ?? nextPr(0) });
    return own && { ...own, mergedAt };
  };
  for (const r of MERGED) {
    const mergedAt = at.get(r.sprint);
    if (mergedAt === undefined || r.sprint === dropped) continue;
    const file = join(dir, String(r.sprint), "merge.json");
    const merge = existsSync(file)
      ? { ...JSON.parse(readFileSync(file, "utf8")), mergedAt }
      : mergeFor(r, mergedAt);
    if (merge) writeFileSync(file, JSON.stringify(merge));
  }
  const retros: Retro[] = MERGED.map((r) => {
    const t = at.get(r.sprint);
    if (t === undefined) return r;
    return r.sprint === dropped
      ? { ...r, merge: undefined }
      : { ...r, merge: mergeFor(r, t) };
  });
  return { dir, retros };
}

// ---------------------------------------------------------------------------------------------
// The seats and the key

/** The sprint in progress, as the layer draws it in live and open; null otherwise. */
export type Pencil = { sprint: number; live: boolean } | null;

/** Each seat's sprint, from the merged retros in ascending order (seatPlanks, in these lines). */
export function seatsOf(retros: readonly Retro[]): Map<string, number> {
  const seats = new Map<string, number>();
  for (const [i, retro] of retros.entries()) {
    const seat = ORDER[i % ORDER.length];
    if (seat) seats.set(seat, retro.sprint);
  }
  return seats;
}

/** The pencil's seat: its own retro's when it has one, else the next seat. */
function pencilSeatIn(retros: readonly Retro[], n: number) {
  const i = retros.findIndex((retro) => retro.sprint === n);
  return ORDER[(i >= 0 ? i : retros.length) % ORDER.length] ?? "";
}

export type KeyRow = {
  /** The week's Monday, 00:00 UTC. */
  from: number;
  text: string;
  aboard: number;
  merged: number;
};

export type Ship = {
  /** Every seat's number as the hull letters it: the merged planks, and the pencil on its seat. */
  lettered: Map<string, number>;
  /** The seats merged sprints hold (the pencil's taken out). */
  aboard: Map<string, number>;
  /** The foot's count of merged sprints: the caption's N. */
  laid: number;
  /** The caption's title and body as the band's form shows them (Va): `--band-form`'s value. */
  captionAt: (form: string | null) => [string, string];
  /** The key's week rows, newest first. */
  rows: KeyRow[];
  /** The pencil's row, live only. */
  pencil: string | null;
  /**
   * The merged planks aboard that have no merge time yet: lettered, and since Fa counted in the
   * newest row (.crew/sprint/106/contract.md, "The rows"), where until Fa they were counted in none.
   */
  undated: number[];
  /** The sprints on record with a merge time (a record's, or the feed's `last`). */
  dated: number;
  /** Fa's dated sentence, by the contract's rule (`sinceOf`); null with no row to date it by. */
  since: Since | null;
  /** The newest merged sprint (the last retro), lettered on a phone's drawing with the pencil. */
  newest: number | null;
};

/**
 * What the band says for `retros` (the records a site reads), the feed's `last` and the pencil:
 * - the hull letters every seat with its holder, the pencil's sprint on its seat;
 * - the caption counts the retros laid and the merged planks aboard;
 * - the key has a row per week (Monday to Sunday, UTC) from the newest week holding a dated plank
 *   aboard back to the oldest, newest first: "Since <d Mon>" for the newest, "<d> to <d Mon>" for
 *   the rest (the Monday's month too when the Sunday's differs, and never a year: Iris's 5.5,
 *   .crew/sprint/102/decisions.md), then "A of M", the week's planks aboard of its merges, or "none merged";
 *   the weeks are the merges' own, so the clock never moves them;
 * - bounded (Lens's third review, E3 amended by Atlas, .crew/sprint/101/decisions.md): a run of
 *   consecutive weeks with no merge is one row, "<d> to <d Mon> · none merged" from the run's
 *   oldest Monday to its newest week's Sunday; then, past three rows, the newest two stand and every
 *   older row folds into one, "Before <d Mon> · A of M", dated by the second row's oldest Monday,
 *   its data-from the oldest folded Monday, A the folded weeks' planks aboard summed, and M every
 *   merge dated before that Monday, not only the folded weeks' (Iris's 5.4, .crew/sprint/102/
 *   decisions.md, in place of sprint 101's decision 15 "A and M summed" for M), so once folded the
 *   rows' A sum to the planks aboard less the pencil and the undated, and their M to every dated
 *   merge, the caption's laid less the undated;
 * - Fa's amendment (.crew/sprint/106/contract.md, "The rows"; .crew/sprint/105/decisions.md 5): a
 *   merged sprint with no merge time counts in the newest row, in its A (if aboard) and its M,
 *   instead of in no row, and the newest row exists even when only an undated sprint would fill it
 *   ("Since <the Monday of the newest dated merge>"); so the rows' A sum to the planks aboard less
 *   the pencil, and once folded their M to every sprint laid;
 * - "Drawing now · n" while live, beside the three.
 */
export function shipOf(
  retros: readonly Retro[] = MERGED,
  last: Last = null,
  pencil: Pencil = null,
): Ship {
  const seats = seatsOf(retros);
  const aboard = new Map(seats);
  const lettered = new Map(seats);
  if (pencil) {
    const seat = pencilSeatIn(retros, pencil.sprint);
    aboard.delete(seat);
    lettered.set(seat, pencil.sprint);
  }
  const strokes = strokesOf(retros, last);
  const at = new Map(strokes.map((s) => [s.sprint, s.at]));
  const onBoard = new Set(aboard.values());
  const undated = [...onBoard].filter((n) => (at.get(n) ?? null) === null);
  const held = [...onBoard].flatMap((n) => {
    const t = at.get(n) ?? null;
    return t === null ? [] : [mondayOf(t)];
  });
  // Each week from the newest holding a dated plank aboard back to the oldest, newest first, with
  // a run of empty weeks as one: [oldest Monday, newest Monday, aboard, merged].
  const weeks: [number, number, number, number][] = [];
  // Fa's amendment: the undated merges (every sprint laid with no merge time) and their planks
  // aboard count in the newest row, which then starts no later than the newest dated merge's week.
  const unmerged = strokes.filter((s) => s.at === null).length;
  const dates = strokes.flatMap((s) => (s.at === null ? [] : [s.at]));
  if (unmerged > 0 && dates.length > 0) held.push(mondayOf(Math.max(...dates)));
  if (held.length > 0) {
    const newest = Math.max(...held);
    const oldest = Math.min(...held);
    for (let from = newest; from >= oldest; from -= WEEK) {
      const inWeek = strokes.filter(
        (s) => s.at !== null && mondayOf(s.at) === from,
      );
      const count = inWeek.filter((s) => onBoard.has(s.sprint)).length;
      const run = weeks.at(-1);
      if (inWeek.length === 0 && run && run[3] === 0 && weeks.length > 1)
        run[0] = from;
      else weeks.push([from, from, count, inWeek.length]);
    }
    const top = weeks[0];
    if (top) {
      top[2] += undated.length;
      top[3] += unmerged;
    }
  }
  const span = (from: number, to: number) => {
    const sunday = to + 6 * DAY;
    const sameMonth =
      new Date(from).getUTCMonth() === new Date(sunday).getUTCMonth();
    return `${sameMonth ? new Date(from).getUTCDate() : dayWords(from)} to ${dayWords(sunday)}`;
  };
  const rows: KeyRow[] = weeks.map(([from, to, aboard, merged], i) => {
    const when = i === 0 ? `Since ${dayWords(from)}` : span(from, to);
    return {
      from,
      text: `${when} · ${merged === 0 ? "none merged" : `${aboard} of ${merged}`}`,
      aboard,
      merged,
    };
  });
  if (rows.length > 3) {
    const folded = rows.splice(2);
    const aboard = folded.reduce((n, r) => n + r.aboard, 0);
    const before = rows[1]?.from ?? 0;
    const merged = strokes.filter(
      (s) => s.at !== null && mondayOf(s.at) < before,
    ).length;
    rows.push({
      from: Math.min(...folded.map((r) => r.from)),
      text: `Before ${dayWords(before)} · ${aboard} of ${merged}`,
      aboard,
      merged,
    });
  }
  // The total is the hull's seats, always (.crew/sprint/106/decisions.md, 3).
  const since = sinceOf(rows, ORDER.length);
  return {
    lettered,
    aboard,
    laid: retros.length,
    captionAt: (form: string | null) => {
      const body =
        since === null
          ? `Of ${retros.length} laid, the newest ${aboard.size} are aboard.`
          : since.desk;
      return form === "wide"
        ? [CAPTION_TITLE_WIDE, `${CAPTION_WIDE} ${body}`]
        : [CAPTION_TITLE, body];
    },
    rows,
    pencil: pencil?.live ? drawingNow(pencil.sprint) : null,
    undated,
    dated: dates.length,
    since,
    newest: retros.at(-1)?.sprint ?? null,
  };
}

/** Fa's sentence (.crew/sprint/106/contract.md, "The rule" and "The words"). */
export type Since = {
  /** The base: the Monday that starts the oldest row neither folded ("Before …") nor "none merged". */
  base: number;
  /** The base in the key's words, "30 Nov". */
  date: string;
  /** The rows' A summed from the newest to the base's row. */
  count: number;
  /**
   * The hull's seats, 22, always: Atlas's decision 3 (.crew/sprint/106/decisions.md) supersedes the
   * contract's "the caption's aboard (21 while the pencil holds a seat)", so live reads "… of the 22".
   */
  total: number;
  /** How many rows, from the newest, the count sums. */
  rows: number;
  /** "19 of the 22", or "all 22" when the count is the total. */
  tally: string;
  /** Below 1024 the line under the strip, and on /read the crew line's second line. */
  phone: string;
  /** From 1024, the caption's second sentence, in ink. */
  desk: string;
};

/**
 * The rule, word for word from the contract: the base is the Monday that starts the oldest row that
 * is neither the folded "Before …" row nor a "none merged" row; the count is the sum of `aboard`
 * over the rows from the newest to the base's row (the undated newest included, by the amendment);
 * the total is the hull's seats, 22, never 21 under a pencil (decisions.md 3, superseding the
 * contract's "the caption's aboard"); "all <total>" when the count equals it; the date is the base
 * in the key's own words, no year. Null when no row qualifies (no dated merge on record).
 */
function sinceOf(rows: readonly KeyRow[], total: number): Since | null {
  let at = -1;
  for (const [i, row] of rows.entries())
    if (!row.text.startsWith("Before ") && row.merged > 0) at = i;
  const base = rows[at];
  if (!base) return null;
  const count = rows.slice(0, at + 1).reduce((n, r) => n + r.aboard, 0);
  const date = dayWords(base.from);
  const tally = count === total ? `all ${total}` : `${count} of the ${total}`;
  return {
    base: base.from,
    date,
    count,
    total,
    rows: at + 1,
    tally,
    // The phone's and /read's words since Ha (.crew/sprint/118/contract.md, question 4; sprint 116's
    // decision 10): "his AI crew replaced", "the" dropped, so "AI" stays in the phone's first
    // window and the two-digit form keeps one line at 320 x 568: "21 of 22", or "all 22".
    phone: `Since ${date} his AI crew replaced ${count === total ? `all ${total}` : `${count} of ${total}`}.`,
    desk: `Since ${date} it has replaced ${tally}.`,
  };
}

// ---------------------------------------------------------------------------------------------
// The page's reads

/**
 * [data-ship-key]'s reads: how many, where in the DOM, its box and shown state, and each part found
 * as the deepest element whose squashed text (whitespace collapsed, the middle dot spaced " · ") is
 * the part's words: the caption's title and body, the key's head and the keel, each read for its
 * words, shown state, words' box, size, line height, weight, colour, lines and whether it is in a
 * link; every week row (a [data-week]) with its hooks; and the pencil's row ([data-pencil]). Colours
 * are as computed (rgb()).
 */
export function shipKeyRead(
  page: Page,
  words: { title: string; body: string; head: string; keel: string },
) {
  return page.evaluate(
    ({ selector, week, pencil, words }) => {
      const squashed = (t: string) =>
        t
          .replace(/\s+/g, " ")
          .replace(/\s*·\s*/g, " · ")
          .trim();
      const shown = (el: Element) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      // An element's words as a visitor gets them: its text whose element shows, so a clause or a
      // stop set display: none for another form drops out (Va's caption, VA8).
      const said = (el: Element) => {
        let text = "";
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const parent = node.parentElement;
          if (!parent || parent.getClientRects().length > 0)
            text += node.textContent ?? "";
        }
        return squashed(text);
      };
      const all = [...document.querySelectorAll(selector)];
      const key = all.find(shown) ?? all[0] ?? null;
      const read = (el: Element | null | undefined) => {
        if (!el) return null;
        const range = document.createRange();
        range.selectNodeContents(el);
        const r = range.getBoundingClientRect();
        const tops = new Set(
          [...range.getClientRects()]
            .filter((x) => x.width > 0)
            .map((x) => Math.round(x.top)),
        );
        const cs = getComputedStyle(el);
        return {
          text: said(el),
          shown: shown(el),
          box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
          fontSize: Number.parseFloat(cs.fontSize),
          lineHeight: Number.parseFloat(cs.lineHeight),
          fontWeight: Number(cs.fontWeight),
          color: cs.color,
          lines: tops.size,
          link: Boolean(el.closest("a[href]")),
        };
      };
      const deepest = (root: Element | null, text: string) => {
        if (!root) return null;
        const hits = [root, ...root.querySelectorAll("*")].filter(
          (el) => said(el) === text,
        );
        return hits.at(-1) ?? null;
      };
      const plan = document.querySelector("main > [data-plan]");
      const r = key?.getBoundingClientRect();
      const rows = [...(key?.querySelectorAll(week) ?? [])].map((el) => ({
        ...read(el),
        from: el.getAttribute("data-from"),
        aboard: el.getAttribute("data-aboard"),
        merged: el.getAttribute("data-merged"),
      }));
      const pencilRow = key?.querySelector(pencil) ?? null;
      const after = (a: Element | null | undefined, b: Element | null) =>
        Boolean(
          a &&
            b &&
            a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING,
        );
      const titleEl = deepest(key, words.title);
      const bodyEl = deepest(key, words.body);
      const headEl = deepest(key, words.head);
      const keelEl = deepest(key, words.keel);
      const weekEls = [...(key?.querySelectorAll(week) ?? [])];
      return {
        count: all.length,
        inPlan: Boolean(key?.closest("[data-plan]")),
        inMain: Boolean(key?.closest("main")),
        shown: key ? shown(key) : false,
        box: r
          ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
          : null,
        text: squashed(key?.textContent ?? ""),
        title: read(titleEl),
        body: read(bodyEl),
        // Sprint 132 (Va): the body's paragraph, whose own colour the muted words take.
        bodyParagraph: read(bodyEl?.closest("p")),
        head: read(headEl),
        keel: read(keelEl),
        rows,
        pencil: pencilRow
          ? { ...read(pencilRow), week: pencilRow.matches(week) }
          : null,
        order: {
          bodyAfterTitle: after(titleEl, bodyEl),
          headAfterBody: after(bodyEl, headEl),
          rowsAfterHead: weekEls.every((el) => after(headEl, el)),
          pencilAfterRows: pencilRow
            ? weekEls.every((el) => after(el, pencilRow))
            : null,
        },
        links: key?.querySelectorAll("a[href]").length ?? 0,
        // A swatch: a mark in a week row with no words, an element or a pseudo-element with a box
        // or a background (none until Eb).
        swatches: weekEls.flatMap((row) =>
          [row, ...row.querySelectorAll("*")].flatMap((el) => {
            const marks: string[] = [];
            const r = el.getBoundingClientRect();
            if (
              el !== row &&
              (el.textContent ?? "").trim() === "" &&
              r.width * r.height > 0
            )
              marks.push(
                `<${el.tagName.toLowerCase()}> ${r.width}x${r.height}`,
              );
            for (const pseudo of ["::before", "::after"]) {
              const ps = getComputedStyle(el, pseudo);
              if (
                ps.content !== "none" &&
                ps.content !== "normal" &&
                (ps.backgroundColor !== "rgba(0, 0, 0, 0)" ||
                  ps.backgroundImage !== "none" ||
                  Number.parseFloat(ps.borderTopWidth) > 0)
              )
                marks.push(`${el.tagName.toLowerCase()}${pseudo}`);
            }
            return marks;
          }),
        ),
        tokens: {
          ink: getComputedStyle(document.body).color,
          muted: (() => {
            const probe = document.createElement("span");
            probe.style.color = "var(--muted)";
            document.body.append(probe);
            const c = getComputedStyle(probe).color;
            probe.remove();
            return c;
          })(),
          accent: (() => {
            const probe = document.createElement("span");
            probe.style.color = "var(--accent)";
            document.body.append(probe);
            const c = getComputedStyle(probe).color;
            probe.remove();
            return c;
          })(),
        },
        plan: plan
          ? (() => {
              const p = plan.getBoundingClientRect();
              return {
                left: p.left,
                top: p.top,
                right: p.right,
                bottom: p.bottom,
              };
            })()
          : null,
      };
    },
    { selector: SHIP_KEY, week: WEEK_ROW, pencil: PENCIL_ROW, words },
  );
}

/**
 * The crew line in `scope` (main > header on /, the header on /read): how many, its words, its type,
 * its lines, its place against [data-notes] and the contact row, and its box.
 */
export function crewLineRead(page: Page, scope: string) {
  return page.evaluate(
    ({ selector, scope }) => {
      const shown = (el: Element) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      const root = document.querySelector(scope);
      const all = [...document.querySelectorAll(selector)];
      const inScope = [...(root?.querySelectorAll(selector) ?? [])];
      const line = inScope[0] ?? null;
      const notes = root?.querySelector("[data-notes]") ?? null;
      const contact = [...(root?.querySelectorAll("a[href]") ?? [])].find((a) =>
        /^(mailto:|https:\/\/(www\.)?(linkedin|github)\.com)/.test(
          a.getAttribute("href") ?? "",
        ),
      );
      const follows = (
        a: Element | null | undefined,
        b: Element | null | undefined,
      ) =>
        Boolean(
          a &&
            b &&
            a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING,
        );
      if (!line)
        return {
          count: all.length,
          inScope: 0,
          shown: false,
          text: "",
          fontSize: 0,
          lineHeight: 0,
          color: "",
          lines: 0,
          box: null,
          notesBottom: null,
          afterNotes: false,
          beforeContact: false,
          muted: "",
        };
      const range = document.createRange();
      range.selectNodeContents(line);
      const tops = new Set(
        [...range.getClientRects()]
          .filter((x) => x.width > 0)
          .map((x) => Math.round(x.top)),
      );
      const cs = getComputedStyle(line);
      const r = line.getBoundingClientRect();
      const probe = document.createElement("span");
      probe.style.color = "var(--muted)";
      line.append(probe);
      const muted = getComputedStyle(probe).color;
      probe.remove();
      const shownNotes = notes && shown(notes) ? notes : null;
      return {
        count: all.length,
        inScope: inScope.length,
        shown: shown(line),
        text: (line.textContent ?? "").replace(/\s+/g, " ").trim(),
        fontSize: Number.parseFloat(cs.fontSize),
        lineHeight: Number.parseFloat(cs.lineHeight),
        color: cs.color,
        lines: tops.size,
        box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
        notesBottom: shownNotes
          ? shownNotes.getBoundingClientRect().bottom
          : null,
        afterNotes: notes ? follows(notes, line) : true,
        beforeContact: follows(line, contact),
        muted,
      };
    },
    { selector: CREW_LINE, scope },
  );
}

export type Number_ = {
  text: string;
  /** The seat it letters: the plank whose number it is, by the oracle. */
  seat: string | null;
  box: { left: number; top: number; right: number; bottom: number };
  shown: boolean;
  /** Its digits' ink, grown by 2.5 px as painted (Atlas's decision 5), lies inside its plank's visible part (its box, cut by the hull). */
  fits: boolean;
  /** Its centre is inside the hull's outline. */
  onHull: boolean;
  /** A leader runs from within 4 px of its box to inside its own plank. */
  leader: boolean;
  /** Its plank meets the hull's underside. */
  underside: boolean;
  /** Its centre is under the hull (the hull lies straight above it). */
  below: boolean;
  /** It ends left of its plank's stern end, beside the plank. */
  astern: boolean;
  /** Its leader's length, px (the longest that reaches it), or 0. */
  leaderLength: number;
  /**
   * On the phone's drawing, it hangs on a dotted leader: a shown `circle.ln-dot` on its plank
   * (Iris's ruling on Lens's review, sprint 101), judged by phonePlace, not by the stern-end rule.
   */
  dotted: boolean;
  /**
   * Off the hull and under it: how its digits' ink stands to the base rule (Atlas's decision 6,
   * Iris): "between", 3 px or more clear of the hull above and of the rule below; "under", 4 px or
   * more below the rule and clear of every station figure by 4; or what breaks it, in words.
   */
  rule: string | null;
  fontSize: number;
  color: string;
};

/**
 * The shown drawing's lettering in `[data-plan]`: each plank number (a lettering span whose text is
 * a sprint the oracle seats, `seats` seat to sprint), placed against its plank and the hull, the
 * station figures, the planks' hooks, and every leader sampled for points inside the hull but outside
 * its own plank (a leader that crosses the outline). Geometry from the SVG through getScreenCTM, the
 * hull from the planks' clip path.
 */
export function letteringRead(page: Page, seats: Record<string, number>) {
  return page.evaluate((seats) => {
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const plan = document.querySelector("main > [data-plan]");
    const view = [...(plan?.querySelectorAll(".plan-view") ?? [])].find(shown);
    const svg = view?.querySelector("svg");
    const empty = {
      view: null as string | null,
      planks: [] as { seat: string; sprint: string | null }[],
      numbers: [] as Number_[],
      figures: [] as { text: string; box: Number_["box"] }[],
      crossings: [] as string[],
      spans: [] as string[],
    };
    if (!view || !svg) return empty;
    const ctm = svg.getScreenCTM();
    if (!ctm) return empty;
    const inv = ctm.inverse();
    const clipId = svg
      .querySelector("g[clip-path]")
      ?.getAttribute("clip-path")
      ?.match(/#([^)"']+)/)?.[1];
    const hull = clipId
      ? (svg.querySelector(
          `[id="${clipId}"] path`,
        ) as SVGGeometryElement | null)
      : null;
    const toUser = (x: number, y: number) =>
      new DOMPoint(x, y).matrixTransform(inv);
    const inHull = (x: number, y: number) =>
      hull ? hull.isPointInFill(toUser(x, y)) : false;
    const planks = [
      ...svg.querySelectorAll<SVGGeometryElement>("path[data-plank]"),
    ].map((p) => {
      const r = p.getBoundingClientRect();
      return {
        seat: p.getAttribute("data-plank") ?? "",
        sprint: p.getAttribute("data-sprint"),
        r: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
      };
    });
    const bySeat = new Map(planks.map((p) => [p.seat, p]));
    const inRect = (
      r: { left: number; top: number; right: number; bottom: number },
      x: number,
      y: number,
      grow = 0,
    ) =>
      x >= r.left - grow &&
      x <= r.right + grow &&
      y >= r.top - grow &&
      y <= r.bottom + grow;
    const bySprint = new Map(
      Object.entries(seats).map(([seat, n]) => [String(n), seat]),
    );
    // The leaders, each subpath sampled every px in screen space.
    // A phone number on a dotted leader: its inclined leader crosses strakes by Iris's ruling (sprint
    // 101), which phonePlace reads (butts, figures, the angle), so it is no crossing here.
    const dotted = new Set(
      view.classList.contains("plan-narrow")
        ? [...view.querySelectorAll("circle.ln-dot[data-dot]")]
            .filter(shown)
            .map((c) => c.getAttribute("data-dot") ?? "")
        : [],
    );
    const leaderPaths = [
      ...view.querySelectorAll<SVGPathElement>("path.ln-leader, [data-leader]"),
    ].filter((p) => !dotted.has(p.getAttribute("data-lead") ?? ""));
    const ns = "http://www.w3.org/2000/svg";
    const leaders: { x: number; y: number }[][] = [];
    for (const lp of leaderPaths) {
      const d = lp.getAttribute("d") ?? "";
      for (const part of d.split(/(?=M)/).filter((s) => s.trim() !== "")) {
        const tmp = document.createElementNS(ns, "path");
        tmp.setAttribute("d", part);
        svg.append(tmp);
        const length = tmp.getTotalLength();
        const userStep = 1 / Math.max(ctm.a, 1e-6);
        const pts: { x: number; y: number }[] = [];
        for (let s = 0; s <= length; s += userStep) {
          const p = tmp.getPointAtLength(s).matrixTransform(ctm);
          pts.push({ x: p.x, y: p.y });
        }
        const end = tmp.getPointAtLength(length).matrixTransform(ctm);
        pts.push({ x: end.x, y: end.y });
        tmp.remove();
        if (pts.length > 1) leaders.push(pts);
      }
    }
    const crossings: string[] = [];
    for (const pts of leaders) {
      const ends = [pts[0], pts.at(-1)];
      // The plank an end lies in, and only then one it lies within 1 px of: a leader rising into a
      // keel sliver (5.0 on the phone) ends within 1 px of the plank above it too.
      const holding = (grow: number) =>
        planks.find((p) =>
          ends.some(
            (e) => e && inRect(p.r, e.x, e.y, grow) && inHull(e.x, e.y),
          ),
        );
      const own = holding(0) ?? holding(1);
      const strays = pts.filter(
        (p) => inHull(p.x, p.y) && !(own && inRect(own.r, p.x, p.y, 1)),
      );
      if (strays.length > 0) {
        const s = strays[0];
        crossings.push(
          `the leader to ${own?.seat ?? "no plank"} crosses the hull at (${s?.x.toFixed(1)}, ${s?.y.toFixed(1)}), ${strays.length} px`,
        );
      }
    }
    const spans = [...view.querySelectorAll(":scope > span")].filter(shown);
    // The base rule: the profile's .ln-base, its middle in screen px.
    const baseEl = view.querySelector(".ln-base");
    const baseRect = baseEl?.getBoundingClientRect();
    const baseY = baseRect ? (baseRect.top + baseRect.bottom) / 2 : null;
    const figureBoxes = spans
      .filter((sp) => /^(\d|10)$/.test((sp.textContent ?? "").trim()))
      .map((sp) => sp.getBoundingClientRect());
    const numbers: Number_[] = [];
    const figures: { text: string; box: Number_["box"] }[] = [];
    for (const span of spans) {
      const text = (span.textContent ?? "").trim();
      const r = span.getBoundingClientRect();
      const box = {
        left: r.left,
        top: r.top,
        right: r.right,
        bottom: r.bottom,
      };
      if (/^(\d|10|DWL)$/.test(text)) {
        figures.push({ text, box });
        continue;
      }
      const seat = bySprint.get(text) ?? null;
      if (!/^\d+$/.test(text)) continue;
      const plank = seat ? bySeat.get(seat) : undefined;
      const cx = (box.left + box.right) / 2;
      const cy = (box.top + box.bottom) / 2;
      // The number's box is its digits' ink: the span's width by the figures' height (9 px at
      // 13 px in the headless shell, Atlas's interface), centred on the span. Every px along it
      // grown by AIR lies inside the plank's box and the hull. The figures stand on the baseline
      // as painted (a zero-size inline-block's top), which Chromium snaps to a whole pixel, so the
      // air is read as painted: Atlas's decision 5, 2.5 px read by pixels (2.9 by geometry).
      const AIR = 2.5;
      const figure =
        (9 / 13) * Number.parseFloat(getComputedStyle(span).fontSize);
      const probe = document.createElement("i");
      probe.style.cssText =
        "display:inline-block;width:0;height:0;vertical-align:baseline";
      span.append(probe);
      const baseline = probe.getBoundingClientRect().top;
      probe.remove();
      const half = figure / 2;
      const inkMid = baseline - half;
      let fits = Boolean(plank);
      if (plank) {
        const g = {
          left: box.left - AIR,
          top: inkMid - half - AIR,
          right: box.right + AIR,
          bottom: inkMid + half + AIR,
        };
        for (let x = g.left; x <= g.right && fits; x += 1)
          for (const y of [g.top, g.bottom])
            if (!inRect(plank.r, x, y) || !inHull(x, y)) fits = false;
        for (let y = g.top; y <= g.bottom && fits; y += 1)
          for (const x of [g.left, g.right])
            if (!inRect(plank.r, x, y) || !inHull(x, y)) fits = false;
      }
      // It meets the underside where, down some column of its box, the hull ends inside the
      // plank or at its lower edge: the lowest point inside has open film just under it.
      let underside = false;
      if (plank) {
        for (
          let x = plank.r.left + 0.5;
          x < plank.r.right && !underside;
          x += 1
        ) {
          let lowest: number | null = null;
          for (let y = plank.r.top + 0.5; y <= plank.r.bottom - 0.5; y += 1)
            if (inHull(x, y)) lowest = y;
          if (lowest !== null && !inHull(x, lowest + 2)) underside = true;
        }
      }
      let below = false;
      if (!inHull(cx, cy))
        for (let y = box.top - 1; y > box.top - 400; y -= 1)
          if (inHull(cx, y)) {
            below = true;
            break;
          }
      let stern = Number.POSITIVE_INFINITY;
      if (plank)
        for (let x = plank.r.left; x <= plank.r.right; x += 1) {
          let any = false;
          for (let y = plank.r.top; y <= plank.r.bottom; y += 1)
            if (inHull(x, y)) {
              any = true;
              break;
            }
          if (any) {
            stern = x;
            break;
          }
        }
      const astern = Boolean(
        plank &&
          box.right <= stern + 0.5 &&
          cy >= plank.r.top - 4 &&
          cy <= plank.r.bottom + 4,
      );
      const near = (p: { x: number; y: number } | undefined) =>
        Boolean(
          p &&
            p.x >= box.left - 4 &&
            p.x <= box.right + 4 &&
            p.y >= box.top - 4 &&
            p.y <= box.bottom + 4,
        );
      const inPlank = (p: { x: number; y: number } | undefined) =>
        Boolean(p && plank && inRect(plank.r, p.x, p.y, 1) && inHull(p.x, p.y));
      const reaching = leaders.filter(
        (pts) =>
          (near(pts[0]) && inPlank(pts.at(-1))) ||
          (near(pts.at(-1)) && inPlank(pts[0])),
      );
      const leader = reaching.length > 0;
      const leaderLength = Math.max(
        0,
        ...reaching.map((pts) => {
          const [a, b] = [pts[0], pts.at(-1)];
          return a && b ? Math.hypot(b.x - a.x, b.y - a.y) : 0;
        }),
      );
      // The base rule against a number under the hull (decision 6).
      let rule: string | null = null;
      if (below && baseY !== null) {
        const ink = { top: inkMid - half, bottom: inkMid + half };
        let hullFoot = Number.NEGATIVE_INFINITY;
        for (let x = box.left; x <= box.right; x += 1)
          for (let y = ink.top - 1; y > ink.top - 400; y -= 1)
            if (inHull(x, y)) {
              hullFoot = Math.max(hullFoot, y);
              break;
            }
        if (ink.top >= hullFoot + 3 - 0.1 && ink.bottom <= baseY - 3 + 0.1)
          rule = "between";
        else if (ink.top >= baseY + 4 - 0.1) {
          const near4 = figureBoxes.filter(
            (f) =>
              f.left < box.right + 4 &&
              f.right > box.left - 4 &&
              f.top < ink.bottom + 4 &&
              f.bottom > ink.top - 4,
          );
          rule =
            near4.length === 0
              ? "under"
              : `under the rule but within 4 px of a station figure`;
        } else
          rule = `ink ${ink.top.toFixed(1)} to ${ink.bottom.toFixed(1)}, the hull's foot ${hullFoot.toFixed(1)}, the rule ${baseY.toFixed(1)}`;
      }
      const cs = getComputedStyle(span);
      numbers.push({
        text,
        seat,
        box,
        shown: shown(span),
        fits,
        onHull: inHull(cx, cy),
        leader,
        underside,
        below,
        astern,
        leaderLength,
        dotted: seat !== null && dotted.has(seat),
        rule,
        fontSize: Number.parseFloat(cs.fontSize),
        color: cs.color,
      });
    }
    return {
      view: view.className,
      planks: planks.map((p) => ({ seat: p.seat, sprint: p.sprint })),
      numbers,
      figures,
      crossings,
      spans: spans.map((s) => (s.textContent ?? "").trim()),
    };
  }, seats);
}

export type Lettering = Awaited<ReturnType<typeof letteringRead>>;

/**
 * Iris's lettering rule against a read: what breaks it, in words. On the phone's drawing (below
 * 768) a led-out number hangs under its own plank's underside on a vertical leader, or else on a
 * dotted leader, never left of its stern end (Iris's ruling on Lens's review, sprint 101): a dotted
 * number's leader, dot and angle are phonePlace's to read (e2e/phone-window.spec.ts), so here it
 * is held only to being off the hull, clear of the rule and of every other number and figure.
 */
export function letteringBreaks(read: Lettering) {
  const out: string[] = [];
  const phone = read.view?.includes("plan-narrow") ?? false;
  // Sprint 125 (Lb, .crew/sprint/125/contract.md, check 1): the wide drawing's numbers are 16 px
  // from 768, the phone's stay 13 (MK1 in e2e/makers.spec.ts reads the same).
  const size = phone ? 13 : 16;
  for (const n of read.numbers) {
    if (!n.seat) continue;
    if (n.fontSize !== size)
      out.push(`${n.text} is ${n.fontSize} px, not ${size}`);
    if (n.fits) continue;
    if (phone && n.astern)
      out.push(`${n.text} (${n.seat}) is left of its stern end on the phone`);
    if (n.dotted) {
      if (n.onHull) out.push(`${n.text} (${n.seat}) is on the hull`);
      // An inclined leader can set it beyond the hull's ends, with no hull above it to be under.
      if (n.below && n.rule !== "between" && n.rule !== "under")
        out.push(
          `${n.text} (${n.seat}) on its dotted leader isn't clear of the rule: ${n.rule ?? "no rule read"}`,
        );
      continue;
    }
    if (n.leader && n.leaderLength < 8)
      out.push(
        `${n.text} (${n.seat})'s leader is ${n.leaderLength.toFixed(1)} px, under 8`,
      );
    if (n.below && n.rule !== "between" && n.rule !== "under")
      out.push(
        `${n.text} (${n.seat}) on the base rule: ${n.rule ?? "no rule read"}`,
      );
    if (n.onHull) {
      out.push(
        `${n.text} (${n.seat}) is on the hull but its figures' ink doesn't fit its plank with 2.5 px of air as painted`,
      );
      continue;
    }
    if (!n.leader)
      out.push(`${n.text} (${n.seat}) is led out with no leader to its plank`);
    if (n.underside && !n.below)
      out.push(
        `${n.text} (${n.seat}) meets the underside but isn't below the hull`,
      );
    if (!n.underside && (phone || !n.astern))
      out.push(
        phone
          ? `${n.text} (${n.seat}) has no underside to hang from and no dot`
          : `${n.text} (${n.seat}) isn't left of its plank's stern end`,
      );
  }
  const boxes = [
    ...read.numbers.map((n) => ({ what: n.text, box: n.box })),
    ...read.figures.map((f) => ({ what: `figure ${f.text}`, box: f.box })),
  ];
  for (const [i, a] of boxes.entries())
    for (const b of boxes.slice(i + 1)) {
      if (!read.numbers.some((n) => n.text === a.what || n.text === b.what))
        continue;
      const w =
        Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
      const h =
        Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
      if (w > 0 && h > 0) out.push(`${a.what} meets ${b.what}`);
    }
  out.push(...read.crossings);
  return out;
}

// ---------------------------------------------------------------------------------------------
// E5's boxes above the band

/** A box as [left, top, width, height], CSS px, to the thousandth. */
export type Quad = [number, number, number, number];

/**
 * Every shown box above [data-plan]'s top that E5 pins, and [data-plan]'s own: the h1, the role, the
 * lead, each shown note (its li) and each key-plan row (li[data-system]), by name.
 */
export function boxesAbove(page: Page) {
  return page.evaluate(() => {
    const shown = (el: Element) => el.getClientRects().length > 0;
    const read = (el: Element | null | undefined): Quad | null => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return [r.left, r.top, r.width, r.height].map(
        (v) => Math.round(v * 1000) / 1000,
      ) as Quad;
    };
    const header = document.querySelector("main > header");
    const out: Record<string, Quad | null> = {
      h1: read(header?.querySelector("h1")),
      role: read(header?.querySelector(".title-role")),
      lead: read(header?.querySelector(".title-lead")),
    };
    for (const li of [
      ...(header?.querySelectorAll("[data-notes] li") ?? []),
    ].filter(shown))
      out[
        `note ${li.querySelector("[data-note]")?.getAttribute("data-note") ?? ""}`
      ] = read(li);
    for (const li of [
      ...document.querySelectorAll("main > [data-key-plan] li[data-system]"),
    ].filter(shown))
      out[`row ${li.getAttribute("data-system")}`] = read(li);
    out.plan = read(document.querySelector("main > [data-plan]"));
    return out;
  });
}

// ---------------------------------------------------------------------------------------------
// The markup's weight as served (E7): each part's HTML and its copy in the RSC payload

/** The RSC payload's text: every `self.__next_f.push([1, "…"])` string, decoded, in order. */
export function flightOf(html: string) {
  const out: string[] = [];
  for (const m of html.matchAll(
    /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g,
  )) {
    try {
      out.push(JSON.parse(m[1] ?? '""') as string);
    } catch {
      // A chunk that isn't a JSON string carries no markup.
    }
  }
  return out.join("");
}

/**
 * The RSC elements whose props hold `marker` (an attribute, as `"data-ship-key"`, or a class's
 * words): from the `["$",` that opens each to its matching `]`, strings skipped.
 */
export function flightElements(flight: string, marker: string) {
  const found: string[] = [];
  let from = 0;
  for (;;) {
    const hit = flight.indexOf(marker, from);
    if (hit < 0) break;
    const start = flight.lastIndexOf('["$",', hit);
    let depth = 0;
    let end = -1;
    let inString = false;
    for (let i = Math.max(start, 0); i < flight.length; i++) {
      const c = flight[i];
      if (inString) {
        if (c === "\\") i++;
        else if (c === '"') inString = false;
        continue;
      }
      if (c === '"') inString = true;
      else if (c === "[") depth++;
      else if (c === "]") {
        depth--;
        if (depth === 0) {
          end = i + 1;
          break;
        }
      }
    }
    if (start < 0 || end < 0) break;
    found.push(flight.slice(start, end));
    from = end;
  }
  return found;
}

/**
 * Ea's added markup in a served document (`html`, the raw response): [data-ship-key] and the crew
 * line as HTML, the narrow drawing's plank numbers (new in Ea: main letters none below 768), and
 * the lettering Ea adds to the drawings main already lettered (Lens on sprint 101): each leader as
 * a path of its own (`path[data-lead]`, where main drew one combined `ln-leader`), and on a
 * switching number its tier class (` plan-out-<n>`) and its `--dx` / `--dy` offsets. Each with its
 * RSC copy, read from the payload where it can be found there, and else counted once more. Read in
 * the page through DOMParser, so nothing runs.
 */
export async function addedMarkup(page: Page, html: string) {
  const parts = await page.evaluate(
    ({ html, key, line }) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const numbers = [
        ...doc.querySelectorAll("[data-plan] .plan-narrow > span"),
      ].filter((s) => /^\d{2,}$/.test((s.textContent ?? "").trim()));
      const switching = [
        ...doc.querySelectorAll(
          '[data-plan] .plan-view > span[class*="plan-out-"]',
        ),
      ];
      return {
        key: [...doc.querySelectorAll(key)].map((el) => el.outerHTML),
        line: [...doc.querySelectorAll(line)].map((el) => el.outerHTML),
        numbers: numbers.map((el) => el.outerHTML),
        leads: [...doc.querySelectorAll("[data-plan] path[data-lead]")].map(
          (el) => el.outerHTML,
        ),
        // As served: the class token with its space, and each offset's declaration with its `;`.
        switching: switching.flatMap((el) => [
          ...(el.getAttribute("class") ?? "")
            .split(/\s+/)
            .filter((c) => c.startsWith("plan-out-"))
            .map((c) => ` ${c}`),
          ...((el.getAttribute("style") ?? "").match(/--d[xy]:[^;]*;?/g) ?? []),
        ]),
      };
    },
    { html, key: SHIP_KEY, line: CREW_LINE },
  );
  const flight = flightOf(html);
  const rsc = [
    ...flightElements(flight, '"data-ship-key"'),
    ...flightElements(flight, '"data-crew-line"'),
  ];
  const rscLeads = flightElements(flight, '"data-lead"');
  // A leader's tier class is inside its element, counted whole above.
  const spans = rscLeads.reduce((rest, lead) => rest.replace(lead, ""), flight);
  const rscSwitching = [
    ...spans.matchAll(/ plan-out-\d+|"--d[xy]":"[^"]*",?/g),
  ].map((m) => m[0]);
  // The narrow numbers' RSC copies, by their own HTML's count: each span's RSC form is about its
  // HTML's size, counted once more.
  return {
    html: [
      ...parts.key,
      ...parts.line,
      ...parts.numbers,
      ...parts.leads,
      ...parts.switching,
    ],
    rsc: [...rsc, ...parts.numbers, ...rscLeads, ...rscSwitching],
    counts: {
      key: parts.key.length,
      line: parts.line.length,
      numbers: parts.numbers.length,
      rsc: rsc.length,
      leads: parts.leads.length,
      rscLeads: rscLeads.length,
      switching: parts.switching.length,
      rscSwitching: rscSwitching.length,
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Vb, the keel (.crew/sprint/133/contract.md, VB1 to VB8). The hooks the build adds, declared by
// Probe before it: `[data-keel-timber]`, the 2D timber in the shown drawing (one per view, the
// shown view's alone painted), and `[data-keel-words]`, rule 1's words, with `data-keel-form` set
// to "wide" (1440's two lines under the keel), "foot" (the foot's first line at 1366 and 1024) or
// "since" (after the since line at 768), and `[data-keel-leader]`, the foot form's leader up from
// the keel's low point (any element whose box runs from the keel to the words). The reads return what they find and assert nothing; the
// specs assert (e2e/keel-timber.spec.ts).

export const KEEL_TIMBER = "[data-keel-timber]";
export const KEEL_LETTERS = "[data-keel-words]";
/** The foot form's leader, up from the keel's low point to its words (1366 and 1024). */
export const KEEL_LEADER = "[data-keel-leader]";
/** Rule 1's words at rest (Iris's direction 5, Quill's words), exactly. */
export const RULE_ONE =
  "His rules: nothing merges until the tests, his gate and Lens pass.";
/** The bottom run's level (Iris's direction 3): within 0.55 px a px of level over a 12 px chord. */
const RUN_SLOPE = 0.55;
const RUN_SPAN = 12;

/** One column of the shown drawing, page px: the hull's lowest ink and the timber's edges. */
export type KeelColumn = {
  /** The column's centre. */
  x: number;
  /** The hull's lowest ink (the profile's outline filled, its lowest edge), or null. */
  hull: number | null;
  /** The timber's top and bottom edges as painted, or null where it paints nothing. */
  top: number | null;
  bottom: number | null;
  /** Its ink's luminance, the median of its lower half's whole pixels. */
  body: number | null;
  /** Its cover summed down the column (px of rows at whole cover) and its most cover in a row, as seen. */
  cover: number;
  peak: number;
  /** Its lit edge as seen: its upper half's lift from its body toward the film, summed over its rows (a 1 px edge of the film at 45% reads 0.45). */
  lift: number | null;
};

/**
 * CSS for a shot, put in and taken out by `page.evaluate`, which works with scripts off, where
 * `addStyleTag` hangs (memory, sprint 9).
 */
export async function withCss<T>(
  page: Page,
  css: string,
  read: () => Promise<T>,
) {
  await page.evaluate((css) => {
    const style = document.createElement("style");
    style.setAttribute("data-probe-css", "");
    style.textContent = css;
    document.head.append(style);
  }, css);
  try {
    return await read();
  } finally {
    await page.evaluate(() => {
      for (const s of document.querySelectorAll("style[data-probe-css]"))
        s.remove();
    });
  }
}

// A clip path's or mask's contents hidden would hide what they clip or mask (memory, sprint 36):
// the timber is masked since dc615b3, its strokes `<use>` of the hull's clip path.
const HIDE_ALL = `html, body, body * { visibility: hidden !important; background: transparent !important; box-shadow: none !important; text-shadow: none !important; }
svg clipPath, svg clipPath *, svg mask, svg mask * { visibility: visible !important; }`;

export const lum = (r: number, g: number, b: number) =>
  0.2126 * r + 0.7152 * g + 0.0722 * b;

/** An `rgb()` string's luminance, or NaN. */
export const lumOf = (rgb: string) => {
  const c = /(\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?)/.exec(rgb);
  return c ? lum(Number(c[1]), Number(c[2]), Number(c[3])) : Number.NaN;
};

/**
 * The keel in the shown drawing on `/` (VB1): the shown view, its box in the window (`clip`), the
 * timbers in the document and in it, the timber's paint (stroke-linecap, wash, opacity), the film's
 * and the ink's colours, the shown plank numbers' boxes, and per column of `clip` the hull's lowest
 * ink (the profile's own `.ln-outline` filled, shot alone, its lowest covered edge to the
 * sub-pixel) and the timber's top and bottom edges, body and lit edge as seen (the timber shot
 * alone, less what the outline paints over it).
 * Columns past the hull's clip box (the body plan's) are left out. Read with WebGL refused or
 * scripts off, where the 2D is the drawing a visitor sees.
 */
export async function keelRead(page: Page) {
  const meta = await page.evaluate((timber) => {
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const plan = document.querySelector("main > [data-plan]");
    const views = [...(plan?.querySelectorAll(":scope > .plan-view") ?? [])];
    const view = views.find(shown) ?? null;
    const name = view?.classList.contains("plan-narrow")
      ? ".plan-narrow"
      : ".plan-wide";
    const pr = plan?.getBoundingClientRect();
    const clip = pr
      ? {
          left: Math.max(0, pr.left),
          top: Math.max(0, pr.top),
          right: Math.min(innerWidth, pr.right),
          bottom: Math.min(innerHeight, pr.bottom),
        }
      : null;
    const svg = view?.querySelector("svg") ?? null;
    const m = svg?.getScreenCTM();
    const hull = view?.querySelector<SVGGraphicsElement>("svg clipPath path");
    const hb = hull?.getBBox();
    const hullBox =
      hb && m
        ? {
            left: m.a * hb.x + m.e,
            right: m.a * (hb.x + hb.width) + m.e,
            top: m.d * hb.y + m.f,
            bottom: m.d * (hb.y + hb.height) + m.f,
          }
        : null;
    // The garboard, the lowest lift (seats 6.j): its planks' boxes run from where its top seam
    // meets the outline aft to where it meets it fore (lib/hull-layouts.ts cuts each lift at the
    // profile's ends at its top seam), so their union's ends are the keel's (Atlas's decision 7).
    const garboards = view
      ? [
          ...view.querySelectorAll<SVGGraphicsElement>(
            'svg path[data-plank^="6."]',
          ),
        ]
      : [];
    const xs = garboards.flatMap((g) => {
      const b = g.getBBox();
      return m ? [m.a * b.x + m.e, m.a * (b.x + b.width) + m.e] : [];
    });
    const garboard =
      xs.length > 0 ? { from: Math.min(...xs), to: Math.max(...xs) } : null;
    const inView = view ? [...view.querySelectorAll(timber)] : [];
    const el = inView.find(shown) ?? inView[0] ?? null;
    const cs = el ? getComputedStyle(el) : null;
    const probe = document.createElement("span");
    probe.style.cssText =
      "position:absolute;visibility:hidden;color:var(--foreground);background:var(--background)";
    document.body.append(probe);
    const tokens = getComputedStyle(probe);
    const [ink, film] = [tokens.color, tokens.backgroundColor];
    probe.remove();
    const numbers = view
      ? [...view.querySelectorAll(":scope > .plan-plank")]
          .filter((s) => shown(s) && !s.classList.contains("plan-quiet"))
          .map((s) => {
            // The digits' own box, the text's range, which names the digits painted in it.
            const range = document.createRange();
            range.selectNodeContents(s);
            const r = range.getBoundingClientRect();
            return {
              text: (s.textContent ?? "").trim(),
              left: r.left,
              top: r.top,
              right: r.right,
              bottom: r.bottom,
            };
          })
      : [];
    return {
      view: view ? name : null,
      clip,
      hullBox,
      garboard,
      timbers: document.querySelectorAll(timber).length,
      shownTimbers: [...(plan?.querySelectorAll(timber) ?? [])].filter(shown)
        .length,
      inView: inView.length,
      linecap: cs?.strokeLinecap ?? null,
      washed: el ? el.closest("[data-wash]") !== null : false,
      ariaHidden: el ? el.closest('[aria-hidden="true"]') !== null : false,
      focusable: el
        ? el.closest("a[href], [tabindex]:not([tabindex='-1'])") !== null
        : false,
      ink,
      film,
      numbers,
    };
  }, KEEL_TIMBER);
  const empty = {
    ...meta,
    columns: [] as KeelColumn[],
    dpr: 1,
    filmL: lumOf(meta.film),
    inkL: lumOf(meta.ink),
    covered: [] as string[],
  };
  if (!meta.clip || !meta.view) return empty;
  const clip = {
    x: Math.floor(meta.clip.left),
    y: Math.floor(meta.clip.top),
    width: Math.ceil(meta.clip.right) - Math.floor(meta.clip.left),
    height: Math.ceil(meta.clip.bottom) - Math.floor(meta.clip.top),
  };
  if (clip.width <= 0 || clip.height <= 0) return empty;
  const v = `main > [data-plan] > ${meta.view}`;
  const hullShot = await withCss(
    page,
    `${HIDE_ALL}
${v} > svg > path.ln-outline:not(${KEEL_TIMBER}) { visibility: visible !important; fill: #000 !important; stroke: #000 !important; opacity: 1 !important; }`,
    async () =>
      decodePng(await page.screenshot({ clip, omitBackground: true })),
  );
  const timberShot = await withCss(
    page,
    `${HIDE_ALL}
${v} ${KEEL_TIMBER}, ${v} ${KEEL_TIMBER} * { visibility: visible !important; }`,
    async () =>
      decodePng(await page.screenshot({ clip, omitBackground: true })),
  );
  // The timber as a visitor sees it: whatever the drawing paints over it (the outline, where it
  // comes after) hides its pixels. The outline is shot over the timber twice, in magenta and in
  // green, in its own paint order: where the two shots differ in red, the outline covers.
  const over = (colour: string) =>
    withCss(
      page,
      `${HIDE_ALL}
${v} ${KEEL_TIMBER}, ${v} ${KEEL_TIMBER} * { visibility: visible !important; }
${v} > svg > path.ln-outline:not(${KEEL_TIMBER}) { visibility: visible !important; stroke: ${colour} !important; fill: none !important; opacity: 1 !important; }`,
      async () =>
        decodePng(await page.screenshot({ clip, omitBackground: true })),
    );
  const [magenta, green] = [await over("#ff00ff"), await over("#00ff00")];
  // The numbers' digits as painted, alone: their chips, boxes and marks aside.
  const digits = await withCss(
    page,
    `${HIDE_ALL}
${v} > .plan-plank:not(.plan-quiet) { visibility: visible !important; outline-color: transparent !important; border-color: transparent !important; }
${v} > .plan-plank::before, ${v} > .plan-plank::after { visibility: hidden !important; }`,
    async () =>
      decodePng(await page.screenshot({ clip, omitBackground: true })),
  );
  const filmL = lumOf(meta.film);
  const dpr = hullShot.width / clip.width;
  const columns: KeelColumn[] = [];
  const covered = new Set<string>();
  const alpha = (img: Image, x: number, y: number) =>
    (img.data[(y * img.width + x) * 4 + 3] ?? 0) / 255;
  /** The timber's coverage as seen: its own, less the share the outline paints over it. */
  const seen = (x: number, y: number) => {
    const i = (y * magenta.width + x) * 4;
    const m = Math.min(
      1,
      Math.abs((magenta.data[i] ?? 0) - (green.data[i] ?? 0)) / 255,
    );
    return { a: alpha(timberShot, x, y) * (1 - m), m };
  };
  for (let x = 0; x < hullShot.width; x++) {
    const px = clip.x + (x + 0.5) / dpr;
    if (meta.hullBox && px > meta.hullBox.right + 2) continue;
    // An antialiased edge, read to the sub-pixel: from the far side, the coverage summed up to
    // the first nearly whole pixel, so a stroke's soft interior pixels add no more than they cover.
    let hull: number | null = null;
    let tail = 0;
    for (let y = hullShot.height - 1; y >= 0; y--) {
      const a = alpha(hullShot, x, y);
      if (a >= 0.9) {
        hull = clip.y + (y + 1 + tail) / dpr;
        break;
      }
      tail += a;
    }
    let top: number | null = null;
    let bottom: number | null = null;
    let [t0, t1] = [-1, -1];
    let lead = 0;
    let [cover, peak] = [0, 0];
    for (let y = 0; y < timberShot.height; y++) {
      const { a } = seen(x, y);
      cover += a;
      peak = Math.max(peak, a);
    }
    for (let y = 0; y < timberShot.height; y++) {
      const { a } = seen(x, y);
      if (a <= 0.02) continue;
      if (t0 < 0) {
        t0 = y;
        // Its top: the soft pixels over its first nearly whole one, summed (two rows at most).
        let full = y;
        while (
          full < timberShot.height &&
          seen(x, full).a < 0.9 &&
          full - y < 2
        )
          full++;
        for (let k = y; k < full; k++) lead += seen(x, k).a;
        top = clip.y + (full - lead) / dpr;
      }
      t1 = y;
      bottom = clip.y + (y + Math.min(1, a)) / dpr;
      if (a >= 0.5 && alpha(digits, x, y) >= 0.5) {
        const py = clip.y + (y + 0.5) / dpr;
        for (const n of meta.numbers)
          if (px >= n.left && px <= n.right && py >= n.top && py <= n.bottom)
            covered.add(n.text);
      }
    }
    let body: number | null = null;
    let lift: number | null = null;
    if (t0 >= 0) {
      const whole: { y: number; l: number; m: number }[] = [];
      for (let y = t0; y <= t1; y++) {
        const { m } = seen(x, y);
        if (alpha(timberShot, x, y) < 0.95) continue;
        const i = (y * timberShot.width + x) * 4;
        whole.push({
          y,
          m,
          l: lum(
            timberShot.data[i] ?? 0,
            timberShot.data[i + 1] ?? 0,
            timberShot.data[i + 2] ?? 0,
          ),
        });
      }
      const mid = (t0 + t1) / 2;
      const lower = whole
        .filter((p) => p.y > mid && p.m < 0.05)
        .map((p) => p.l)
        .sort((a, b) => a - b);
      const b = lower[Math.floor(lower.length / 2)];
      if (b !== undefined) {
        body = b;
        // The lit edge as seen: each upper pixel's lift toward the film, times its share the
        // outline leaves showing, summed, so a 1 px edge at 45% reads 0.45 wherever it falls.
        const upper = whole.filter((p) => p.y <= mid);
        if (upper.length > 0 && filmL !== b)
          lift = upper.reduce(
            (n, p) => n + Math.max(0, (p.l - b) / (filmL - b)) * (1 - p.m),
            0,
          );
      }
    }
    columns.push({
      x: px,
      hull,
      top,
      bottom,
      cover: cover / dpr,
      peak,
      body,
      lift,
    });
  }
  return {
    ...meta,
    columns,
    dpr,
    filmL,
    inkL: lumOf(meta.ink),
    covered: [...covered],
  };
}

export type KeelRead = Awaited<ReturnType<typeof keelRead>>;

/**
 * The hull's bottom run (VB1, Iris's direction 3; Atlas's decision 2): from the stern's turn to
 * the forefoot, the columns round the hull's lowest point where the bottom rises no more than
 * RUN_SLOPE a px over the RUN_SPAN px chord centred on them, as page x of its ends; `cutAft` and `cutFore` where it reaches `clip`'s edge
 * (the shown drawing's box in the window: a phone's crop), so that end isn't the run's. Null with
 * no hull read.
 */
export function bottomRun(
  columns: readonly KeelColumn[],
  clip: { left: number; right: number } | null = null,
) {
  const hull = columns.filter(
    (c): c is KeelColumn & { hull: number } => c.hull !== null,
  );
  const step = (hull[1]?.x ?? 0) - (hull[0]?.x ?? 0) || 1;
  const half = Math.max(1, Math.round(RUN_SPAN / 2 / step));
  if (hull.length < 2 * half + 1) return null;
  let low = 0;
  hull.forEach((c, i) => {
    if (c.hull > (hull[low]?.hull ?? 0)) low = i;
  });
  // A column is level where the chord centred on it, RUN_SPAN px, rises at most RUN_SLOPE a px;
  // within half a chord of the hull's end the chord is the one from the end.
  const level = (i: number) => {
    if (i < 0 || i >= hull.length) return false;
    const a = Math.max(0, Math.min(i - half, hull.length - 1 - 2 * half));
    return (
      Math.abs((hull[a + 2 * half]?.hull ?? 0) - (hull[a]?.hull ?? 0)) <=
      RUN_SLOPE * RUN_SPAN
    );
  };
  if (!level(low)) return null;
  let [a, b] = [low, low];
  while (level(a - 1)) a--;
  while (level(b + 1)) b++;
  const from = hull[a];
  const to = hull[b];
  if (!from || !to) return null;
  return {
    from: from.x,
    to: to.x,
    lowest: hull[low]?.hull ?? Number.NaN,
    lowestAt: hull[low]?.x ?? Number.NaN,
    cutAft: clip !== null && from.x <= clip.left + 1,
    cutFore: clip !== null && to.x >= clip.right - 1,
  };
}

/** The timber's span, page x of its first and last painted columns, from a keelRead. */
export function timberSpan(read: KeelRead) {
  const painted = read.columns.filter((c) => c.top !== null);
  const [first, last] = [painted[0], painted.at(-1)];
  return first && last ? { from: first.x, to: last.x } : null;
}

/**
 * Rule 1's words on `/` (VB4, VB7, VB8): every `[data-keel-words]`, shown or not, with its form,
 * words as shown (squashed), size, lines (its characters' boxes grouped by their middles), its link,
 * Tab stops, aria-hidden and live-region ancestors and where it stands; and what the old label
 * leaves behind ("Keel: his rules" and `[data-keel]`).
 */
export function keelWordsRead(page: Page) {
  return page.evaluate(
    ({ letters, rule, leaderHook }) => {
      const shown = (el: Element) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
      const squash = (s: string) => s.replace(/\s+/g, " ").trim();
      type R = { left: number; top: number; right: number; bottom: number };
      const words = [...document.querySelectorAll(letters)].map((el) => {
        const lines: R[] = [];
        const range = document.createRange();
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const parent = n.parentElement;
          if (!parent || !shown(parent)) continue;
          const text = n.textContent ?? "";
          for (let i = 0; i < text.length; i++) {
            if (!text[i]?.trim()) continue;
            range.setStart(n, i);
            range.setEnd(n, i + 1);
            const r = range.getBoundingClientRect();
            if (r.width === 0) continue;
            const middle = (r.top + r.bottom) / 2;
            const line = lines.find(
              (l) => Math.abs((l.top + l.bottom) / 2 - middle) < r.height / 2,
            );
            if (line) {
              line.left = Math.min(line.left, r.left);
              line.right = Math.max(line.right, r.right);
              line.top = Math.min(line.top, r.top);
              line.bottom = Math.max(line.bottom, r.bottom);
            } else
              lines.push({
                left: r.left,
                top: r.top,
                right: r.right,
                bottom: r.bottom,
              });
          }
        }
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return {
          form: el.getAttribute("data-keel-form"),
          shown: shown(el),
          text: squash(el.textContent ?? ""),
          size: Number.parseFloat(cs.fontSize),
          color: cs.color,
          lines: lines.sort((a, b) => a.top - b.top),
          box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
          link: el.closest("a") !== null || el.querySelector("a") !== null,
          tabStops: [
            ...el.querySelectorAll(
              "a[href], button, input, select, textarea, [tabindex]",
            ),
          ].filter((t) => t.getAttribute("tabindex") !== "-1").length,
          ariaHidden: el.closest('[aria-hidden="true"]') !== null,
          live:
            el.closest('[aria-live], [role="status"], [role="alert"]') !== null,
          inPlan: el.closest("main > [data-plan]") !== null,
        };
      });
      const text = squash(document.querySelector("main")?.textContent ?? "");
      const foot = document.querySelector("[data-foot-record]");
      // The foot's lines as seen: its shown text's characters grouped by their middles, the keel's
      // words marked, whatever elements hold them.
      const footLines: {
        text: string;
        keel: boolean;
        top: number;
        bottom: number;
      }[] = [];
      if (foot) {
        const range = document.createRange();
        const walker = document.createTreeWalker(foot, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const parent = n.parentElement;
          if (!parent || !shown(parent)) continue;
          const keel = parent.closest(letters) !== null;
          const text = n.textContent ?? "";
          for (let i = 0; i < text.length; i++) {
            range.setStart(n, i);
            range.setEnd(n, i + 1);
            const r = range.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            const middle = (r.top + r.bottom) / 2;
            const line = footLines.find(
              (l) =>
                l.keel === keel &&
                Math.abs((l.top + l.bottom) / 2 - middle) < r.height / 2,
            );
            if (line) {
              line.text += text[i];
              line.top = Math.min(line.top, r.top);
              line.bottom = Math.max(line.bottom, r.bottom);
            } else
              footLines.push({
                text: text[i] ?? "",
                keel,
                top: r.top,
                bottom: r.bottom,
              });
          }
        }
        footLines.sort((a, b) => a.top - b.top);
        for (const l of footLines) l.text = squash(l.text);
      }
      const fr = foot?.getBoundingClientRect();
      const planBottom =
        document.querySelector("main > [data-plan]")?.getBoundingClientRect()
          .bottom ?? Number.NEGATIVE_INFINITY;
      const leader = [...document.querySelectorAll(leaderHook)].find(shown);
      const lr = leader?.getBoundingClientRect();
      const face = document.querySelector(
        "main > [data-plan] [data-plank-face]",
      );
      const faceForm = face
        ? [...face.querySelectorAll("[data-face-form]")].find(shown)
        : undefined;
      const since = [...document.querySelectorAll("main [data-since]")].find(
        shown,
      );
      const sr = since?.getBoundingClientRect();
      return {
        // The foot's box under the band: a record that reaches up into the band (a box laid on
        // it) is read from the band's foot down.
        foot: fr
          ? {
              top: Math.max(fr.top, planBottom),
              height: fr.bottom - Math.max(fr.top, planBottom),
              lines: footLines,
            }
          : null,
        leader: lr
          ? { left: lr.left, top: lr.top, right: lr.right, bottom: lr.bottom }
          : null,
        faceWords: squash(
          (faceForm as HTMLElement | undefined)?.innerText ?? "",
        ),
        since: sr
          ? {
              top: sr.top,
              bottom: sr.bottom,
              before: [...document.querySelectorAll(letters)].some(
                (w) =>
                  (since?.compareDocumentPosition(w) ?? 0) &
                  Node.DOCUMENT_POSITION_FOLLOWING,
              ),
            }
          : null,
        words,
        oldWords: text.includes("Keel: his rules"),
        ruleCount: text.split(rule).length - 1,
      };
    },
    { letters: KEEL_LETTERS, rule: RULE_ONE, leaderHook: KEEL_LEADER },
  );
}

/**
 * One canvas column at rest against the keel hanging under the settled hull (VB2, Atlas's decision
 * 1): `rows` top to bottom (alpha 0 to 1, luminance 0 to 255), `low` the index of its lowest ink
 * row, `depth` the window's keel depth in CSS px. Reads the lit edge as VB1 does, as the lifts of
 * the rows toward the film summed (an edge split across two rows reads whole, Pixel's x 511 and 512
 * at 1440), over the rows whose centres stand depth - 2 to depth px (half a row either way) above the
 * keel's bottom edge, read to the sub-pixel, with their centre;
 * and the first row of film (alpha under 0.5) from the bottom up to 2 px over the keel's depth, or
 * null where the keel and the hull's ink above it leave none.
 */
export function hangColumn(
  rows: readonly { a: number; l: number }[],
  low: number,
  depth: number,
  dpr: number,
  filmL: number,
) {
  const body =
    ((rows[low]?.l ?? 0) + (rows[low - 1]?.l ?? rows[low]?.l ?? 0)) / 2;
  // The keel's bottom edge to the sub-pixel: its lowest ink row's own cover (a soft foot row is part
  // of a pixel), so a row's height over the edge is its centre's, and an edge one row off by the
  // foot's antialiasing reads where it is (Pixel's x 511 at 1440, after be46889).
  const edge = low + Math.min(1, rows[low]?.a ?? 1);
  let [lit, moment] = [0, 0];
  for (let k = 1; k <= Math.ceil((depth + 1) * dpr); k++) {
    const p = rows[low - k];
    const over = edge - (low - k + 0.5);
    if (!p || p.a < 0.5) continue;
    if (over < (depth - 2) * dpr - 0.5 || over > depth * dpr + 0.5) continue;
    const lift = Math.max(0, (p.l - body) / (filmL - body));
    lit += lift;
    moment += lift * over;
  }
  let film: number | null = null;
  for (let k = 0; k <= Math.ceil((depth + 2) * dpr); k++)
    if ((rows[low - k]?.a ?? 0) < 0.5) {
      film = k / dpr;
      break;
    }
  return {
    lit: lit / dpr,
    at: lit > 0 ? moment / lit / dpr : Number.NaN,
    film,
  };
}
