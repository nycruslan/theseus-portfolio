import type { Feed } from "./crew-run";
import { dayWords, utcYear } from "./log-dates";
import type { SprintEntry } from "./sprint-log";

// The crew's record as a wake in plan, astern of the sheet's half-breadth plan (.crew/sprint/93/
// contract.md; Iris's rulings, .crew/sprint/93/ruling-iris.md; Atlas's on the oracle, .crew/sprint/
// 93/decisions.md, which Probe's oracle implements word for word): one crest a week, one stroke per
// merged sprint at its merge time, on an arm at the Kelvin angle from the stern's foot. The server
// can't know the room the band gives it, so each drawing is computed at a floor radius F, in floor
// units, and the page scales it uniformly to its R (app/globals.css, "The wake"): a scale of R / F
// only ever spreads what the floor already keeps apart. Coordinates have the apex at the origin,
// astern to the left (-x) and up the page (-y), as the SVG draws them.

const DAY = 86_400_000;
const WEEK = 7 * DAY;

/** The Kelvin angle, 19°28′: its sine is exactly 1/3. */
const SIN = 1 / 3;
const COS = Math.sqrt(8) / 3;

/** A stroke crosses the arm at 55°: from the page's horizontal, 55° less the arm's own fall. */
const STROKE = ((55 - (Math.asin(SIN) * 180) / Math.PI) * Math.PI) / 180;
/** A stroke's half-length, in floor units: about 5 px at the floor. */
const HALF = 2.5;
/** The least distance between lettered counts' crests, in floor units (Atlas's ruling D). */
const COUNT_GAP = 48;

/** Each drawing the page may show: its floor, pitches, run-on and whether it is lettered. */
type Floor = {
  /** The arm's length to the far end, in floor units (px at the floor). */
  F: number;
  /** The least pitch between strokes, and from a stroke to a crest. */
  d: number;
  /** The least pitch between crests. */
  c: number;
  /** The fold's dash-dot past the oldest drawn crest. */
  runOn: number;
  /** Dates, counts and the far end's words (the full version, from 1024). */
  lettered: boolean;
};

const FLOORS: readonly Floor[] = [
  { F: 520, d: 3, c: 24, runOn: 24, lettered: true },
  { F: 360, d: 3, c: 24, runOn: 24, lettered: true },
  { F: 200, d: 3, c: 24, runOn: 24, lettered: true },
  // The phone's (Atlas's ruling E): no lettering, and a run-on that stays inside the text edge.
  { F: 96, d: 2, c: 16, runOn: 12, lettered: false },
];

/** A merged sprint: its merge time, from its record or the feed's, or none. */
type Mark = { sprint: number; at: string | null; t: number };

type Stroke = {
  sprint: number;
  /** The instant it is drawn at; null when untimed (drawn at the stern). */
  at: string | null;
  /** Its centre along the arm, in floor units from the apex. */
  x: number;
  d: string;
};

type Crest = {
  /** Its Monday, "2026-10-19". */
  week: string;
  merged: number;
  r: number;
  /** A week that ended before the stern with no merge: dashed pencil. */
  none: boolean;
  d: string;
};

/** A word on the drawing, anchored at a point in floor units. */
type Letter = {
  kind: "date" | "count" | "far";
  /** Empty only for the oldest crest's slot when the newest week, uncounted, is all that's drawn. */
  text: string;
  /** The far end's start date, after its count: ", from 13 Oct". */
  tail?: string;
  /** The Monday it dates or counts, for its hook. */
  week?: string;
  x: number;
  y: number;
  /**
   * The fold's words, "N earlier" and ", from 13 Oct", on the oldest drawn crest's count, which
   * the stylesheet places them from (app/globals.css, "The wake").
   */
  fold?: { text: string; tail: string };
};

export type Drawing = {
  floor: Floor;
  /** The records before the far end, folded. */
  earlier: number;
  /** left, top, width, height in floor units, the apex at the origin. */
  box: readonly [number, number, number, number];
  arm: string;
  /** The fold's dash-dot; null when nothing folds. */
  runOn: string | null;
  /** The run-on's width across as a share of F, in hundredths: cqw of the room, which is R wide. */
  runAcross: number;
  crests: Crest[];
  /** Oldest first, in merge order: the farthest from the apex first. */
  strokes: Stroke[];
  letters: Letter[];
};

type Wake = {
  /** The first merge's instant. */
  from: string;
  /** The stern's instant. */
  to: string;
  drawings: Drawing[];
};

const isInstant = (value: string | null | undefined): value is string =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));

/** Two decimals: a hundredth of a floor unit is far under the half pixel the checks allow. */
const n = (value: number) => Math.round(value * 100) / 100;

/** The point at `r` along the arm. */
const onArm = (r: number): [number, number] => [-r * COS, -r * SIN];

/** The Monday 00:00 UTC on or before an instant. */
function mondayOf(t: number): number {
  const day = Math.floor(t / DAY) * DAY;
  // 1 Jan 1970 was a Thursday: day 4 counts from Sunday, so Monday is (weekday + 6) % 7 back.
  const weekday = new Date(day).getUTCDay();
  return day - ((weekday + 6) % 7) * DAY;
}

/**
 * The marks to draw, oldest first, by the contract's data rules: a stroke's time is its record's
 * `mergedAt`, and a record always wins; a sprint on record without one takes the feed's
 * `last.mergedAt` when `last` names it; otherwise it is untimed. `feed` is null when the layer is
 * down, so the down state reads the records alone.
 */
function marksOf(
  entries: readonly SprintEntry[],
  feed: Feed | null,
): {
  marks: Mark[];
  from: Mark;
  newest: Mark;
  to: number;
  toAt: string;
} | null {
  const last = feed?.last;
  const told = (sprint: number) =>
    last && last.sprint === sprint && isInstant(last.mergedAt)
      ? last.mergedAt
      : null;
  const known = entries.map((entry) => ({
    sprint: entry.sprint,
    at: entry.merge?.mergedAt ?? told(entry.sprint),
  }));
  const timed = known.flatMap(({ sprint, at }) =>
    at === null ? [] : [{ sprint, at, t: Date.parse(at) }],
  );
  const first = timed.reduce<Mark | null>(
    (a, b) => (a === null || b.t < a.t ? b : a),
    null,
  );
  const newest = timed.reduce<Mark | null>(
    (a, b) => (a === null || b.t > a.t ? b : a),
    null,
  );
  if (!first || !newest) return null;
  // The stern: the later of the feed's clock and the newest stroke while the feed is told, the
  // newest time on record while it is down.
  const asOf = feed && isInstant(feed.asOf) ? Date.parse(feed.asOf) : null;
  const [to, toAt] =
    asOf !== null && feed && asOf > newest.t
      ? [asOf, feed.asOf]
      : [newest.t, newest.at as string];
  const marks = known.map(({ sprint, at }) => ({
    sprint,
    at,
    t: at === null ? to : Date.parse(at),
  }));
  return { marks, from: first, newest, to, toAt };
}

type Week = {
  /** Its Monday, or for the first partial week the first merge. */
  start: number;
  /** Its crest's Monday, none for the first partial week. */
  crest: number | null;
  marks: Mark[];
};

/** The weeks from the first merge to the stern, oldest first: crests at each Monday after it. */
function weeksOf(marks: readonly Mark[], from: number, to: number): Week[] {
  const weeks: Week[] = [{ start: from, crest: null, marks: [] }];
  for (let m = mondayOf(from) + WEEK; m <= to; m += WEEK) {
    weeks.push({ start: m, crest: m, marks: [] });
  }
  for (const mark of marks) {
    const week = weeks.findLast((w) => w.start <= mark.t) ?? weeks[0];
    week?.marks.push(mark);
  }
  return weeks;
}

/** The drawn weeks' bounds along the arm: [near, far] and whether each is a crest. */
type Span = {
  week: Week;
  near: number;
  far: number;
  nearCrest: boolean;
  farCrest: boolean;
};

/**
 * Each drawn week's crest radius, oldest first, null for the first partial week, which has none:
 * its Monday's, except the newest week's, which stands at least n d out, n its strokes, so it
 * always holds them at pitch d between the apex and itself (fix round 1, R1). Placed at its Monday
 * alone, a merge just after Monday 00:00 had no room and folded nearly the whole record.
 */
function crestRadii(
  weeks: readonly Week[],
  r: (t: number) => number,
  d: number,
): (number | null)[] {
  return weeks.map((week, i) => {
    if (week.crest === null) return null;
    const at = r(week.crest);
    return i === weeks.length - 1 ? Math.max(at, week.marks.length * d) : at;
  });
}

function spansOf(
  weeks: readonly Week[],
  radii: readonly (number | null)[],
  F: number,
): Span[] {
  return weeks.map((week, i) => ({
    week,
    near: radii[i + 1] ?? 0,
    far: radii[i] ?? F,
    nearCrest: i < weeks.length - 1,
    farCrest: week.crest !== null,
  }));
}

/**
 * Whether a drawing fits (Atlas's rule 3, with fix round 1's R1 and R2): crests stand c apart, the
 * newest's own place included; every week but the newest holds its strokes at pitch d (the newest
 * does by its crest's place); and where the drawing is lettered, D's 48 units drop no count, so
 * the counts always add up to the foot's number. A drawing that would drop one folds further.
 */
function fits(
  spans: readonly Span[],
  radii: readonly (number | null)[],
  { d, c, lettered }: Floor,
): boolean {
  const crests = radii.filter((r): r is number => r !== null);
  for (const [i, r] of crests.entries()) {
    const newer = crests[i + 1];
    if (newer !== undefined && r - newer < c - 1e-9) return false;
  }
  const held = spans
    .slice(0, -1)
    .every(({ week, near, far, nearCrest, farCrest }) => {
      const count = week.marks.length;
      if (count === 0) return true;
      const need = (count - 1) * d + (nearCrest ? d : 0) + (farCrest ? d : 0);
      return need <= far - near + 1e-9;
    });
  if (!held || !lettered) return held;
  let last: number | null = null;
  for (let i = spans.length - 2; i >= 0; i--) {
    const r = radii[i];
    if (r === null || r === undefined || spans[i]?.week.marks.length === 0) {
      continue;
    }
    if (last !== null && r - last < COUNT_GAP) return false;
    last = r;
  }
  return true;
}

/**
 * The least-squares places, newest first: PAVA on r - j d (non-decreasing), clamped to the week's
 * bounds less the run its strokes take.
 */
function place(targets: readonly number[], lo: number, hi: number, d: number) {
  const blocks: { sum: number; count: number }[] = [];
  for (const [j, target] of targets.entries()) {
    blocks.push({ sum: target - j * d, count: 1 });
    for (;;) {
      const b = blocks.at(-1);
      const a = blocks.at(-2);
      if (!a || !b || a.sum / a.count <= b.sum / b.count) break;
      blocks.splice(-2, 2, { sum: a.sum + b.sum, count: a.count + b.count });
    }
  }
  const top = hi - (targets.length - 1) * d;
  return blocks
    .flatMap(({ sum, count }) =>
      Array.from({ length: count }, () =>
        Math.min(Math.max(sum / count, lo), top),
      ),
    )
    .map((y, j) => y + j * d);
}

/** Every stroke's run, the same for all: twice the half-length, at 55° to the arm. */
const RUN = `l${n(2 * HALF * Math.cos(STROKE))} ${n(-2 * HALF * Math.sin(STROKE))}`;

/**
 * A stroke's path: a short line through its centre on the arm, at 55° to it, written short (a start
 * and the shared run), since every merge adds one to each drawing and `[data-wake]` has 8 KB as
 * it's served, gzipped, and 48 KB raw (U15's weight budget, .crew/sprint/97/contract.md, call 4).
 * Its start keeps two decimals: one cost up to 0.14 of the pitch, which the phone's 2 units at a
 * scale of 1.02 couldn't spare (W9 at 360 x 560).
 */
function strokePath(x: number) {
  const [cx, cy] = onArm(x);
  const [dx, dy] = [HALF * Math.cos(STROKE), -HALF * Math.sin(STROKE)];
  return `M${n(cx - dx)} ${n(cy - dy)}${RUN}`;
}

/** An arc centred on the apex, from the centreline up to the arm. */
function arcPath(r: number) {
  const [x, y] = onArm(r);
  return `M${n(-r)} 0A${n(r)} ${n(r)} 0 0 1 ${n(x)} ${n(y)}`;
}

function drawingOf(
  floor: Floor,
  marks: readonly Mark[],
  from: Mark,
  to: number,
  year: number,
): Drawing {
  const { F, d, runOn, lettered } = floor;
  const all = weeksOf(marks, from.t, to);
  // The fold, oldest first: the first merge, then each Monday; the first that fits, or the newest.
  const candidates = [
    { far: from.t, weeks: all },
    ...all.flatMap((week, i) =>
      week.crest === null ? [] : [{ far: week.crest, weeks: all.slice(i) }],
    ),
  ];
  const tryOf = ({ far, weeks }: (typeof candidates)[number]) => {
    const k = F / Math.max(to - far, 1);
    const r = (t: number) => k * (to - t);
    const radii = crestRadii(weeks, r, d);
    return { far, weeks, r, radii, spans: spansOf(weeks, radii, F) };
  };
  const tries = candidates.map(tryOf);
  const chosen =
    tries.find(({ spans, radii }) => fits(spans, radii, floor)) ?? tries.at(-1);
  if (!chosen) throw new Error("the wake has no week to draw");
  const { far, weeks, r, radii, spans } = chosen;
  const folded = far !== from.t;
  const earlier = marks.filter((mark) => mark.t < far).length;

  const strokes: Stroke[] = spans.flatMap(
    ({ week, near, far: end, nearCrest, farCrest }) => {
      // Newest first; among equal times, the higher number nearer the apex (Atlas's ruling A).
      const sorted = week.marks.toSorted(
        (a, b) => b.t - a.t || b.sprint - a.sprint,
      );
      const xs = place(
        sorted.map((mark) => r(mark.t)),
        near + (nearCrest ? d : 0),
        end - (farCrest ? d : 0),
        d,
      );
      // Placed newest first, written oldest first: the order the page inks them in (app/globals.css,
      // "The strokes ink in"), so it costs no byte a stroke.
      return sorted
        .map((mark, j) => {
          const x = xs[j] ?? 0;
          return { sprint: mark.sprint, at: mark.at, x, d: strokePath(x) };
        })
        .reverse();
    },
  );

  const crests: Crest[] = weeks.flatMap((week, i) => {
    const rc = radii[i];
    if (week.crest === null || rc === null || rc === undefined) return [];
    const none = week.marks.length === 0 && week.crest + WEEK <= to;
    return [
      {
        week: new Date(week.crest).toISOString().slice(0, 10),
        merged: week.marks.length,
        r: rc,
        none,
        d: arcPath(rc),
      },
    ];
  });

  // The first week, the one with no crest of its own, when nothing folds.
  const first = folded ? 0 : (weeks[0]?.marks.length ?? 0);
  const letters: Letter[] = lettered
    ? letter(crests, { F, folded, earlier, first, from, year })
    : [];
  const end = folded ? F + runOn : F;
  const left = Math.max(F, end * COS) + 4;
  const top = end * SIN + 4;
  return {
    floor,
    earlier,
    box: [-n(left), -n(top), n(left + 4), n(top + 4)],
    arm: `M0 0L${n(-F * COS)} ${n(-F * SIN)}`,
    runOn: folded
      ? `M${n(-F * COS)} ${n(-F * SIN)}L${n(-end * COS)} ${n(-end * SIN)}`
      : null,
    runAcross: Math.round(((runOn * COS) / F) * 1e6) / 1e4,
    crests,
    strokes,
    letters,
  };
}

/**
 * The full version's words (Atlas's rulings 1, 5, B, C', D): dates, counts and the far end's. The
 * counts and the far end's number, with the newest week's strokes, make the foot's count.
 */
function letter(
  crests: readonly Crest[],
  {
    F,
    folded,
    earlier,
    first,
    from,
    year,
  }: {
    F: number;
    folded: boolean;
    earlier: number;
    /** The first week's merges, when nothing folds. */
    first: number;
    from: Mark;
    year: number;
  },
): Letter[] {
  const words = (week: string) => dayWords(`${week}T00:00:00Z`, year);
  // Newest first, and the newest week, which holds the stern, carries no count.
  const newestFirst = crests.toSorted((a, b) => a.r - b.r);
  const counts: Letter[] = [];
  let lastCount: number | null = null;
  for (const crest of newestFirst.slice(1)) {
    const [x, y] = onArm(crest.r);
    if (crest.none) {
      counts.push({
        kind: "count",
        text: "none merged",
        week: crest.week,
        x,
        y,
      });
      continue;
    }
    if (crest.merged === 0) continue;
    if (lastCount !== null && crest.r - lastCount < COUNT_GAP) continue;
    counts.push({
      kind: "count",
      text: `${crest.merged} merged`,
      week: crest.week,
      x,
      y,
    });
    lastCount = crest.r;
  }

  // Dates: every no-merge Monday, then the others newest first, kept 66 from the last lettered, 70
  // from a no-merge Monday, and 24 from the apex, where the strip's "Half-breadth plan" starts.
  const blank = crests.filter((crest) => crest.none);
  const dated = new Set(blank);
  let lastDate: number | null = null;
  for (const crest of newestFirst) {
    if (crest.none) {
      lastDate = crest.r;
      continue;
    }
    if (crest.r < 24) continue;
    if (lastDate !== null && crest.r - lastDate < 66) continue;
    if (blank.some((b) => Math.abs(b.r - crest.r) < 70)) continue;
    dated.add(crest);
    lastDate = crest.r;
  }
  const dates: Letter[] = newestFirst
    .filter((crest) => dated.has(crest))
    .map((crest) => ({
      kind: "date",
      text: words(crest.week),
      week: crest.week,
      x: -crest.r,
      y: 0,
    }));

  // The far end: the first week's count with the start date when nothing folds, lettered as a
  // count; when weeks fold, the records folded, in addition to the oldest drawn week's count and
  // placed from it (fix round 1, R3), so they ride on that count's letter. Its crest is at r = F;
  // when it is the newest week's, which carries no count, an empty slot stands in for it there.
  const [fx, fy] = onArm(F);
  const fromWords = dayWords(from.at as string, year);
  const tail = `, from ${fromWords}`;
  if (!folded) {
    const far: Letter = {
      kind: "far",
      text: `${first} merged`,
      tail,
      x: fx,
      y: fy,
    };
    return [...dates, ...counts, far];
  }
  const fold = { text: `${earlier} earlier`, tail };
  const oldest = newestFirst.at(-1);
  const holder = counts.find((count) => count.week === oldest?.week);
  if (holder) {
    holder.fold = fold;
    return [...dates, ...counts];
  }
  const slot: Letter = {
    kind: "count",
    text: "",
    week: oldest?.week,
    x: fx,
    y: fy,
    fold,
  };
  return [...dates, ...counts, slot];
}

/**
 * The wake from the record, newest first as lib/sprint-log.ts reads it, and what the feed says
 * while the layer is told (null while it is down). Null when no sprint has a merge time.
 */
export function wakeOf(
  entries: readonly SprintEntry[],
  feed: Feed | null,
): Wake | null {
  const read = marksOf(entries, feed);
  if (!read) return null;
  const { marks, from, newest, to, toAt } = read;
  // Dates carry their year only when it isn't the newest record's, as the Log's do.
  const year = utcYear(newest.at as string);
  return {
    from: from.at as string,
    to: toAt,
    drawings: FLOORS.map((floor) => drawingOf(floor, marks, from, to, year)),
  };
}
