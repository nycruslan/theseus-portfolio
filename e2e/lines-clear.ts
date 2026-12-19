import type { Browser, Page } from "@playwright/test";
import { type Answer, type Crew, STATE_WAIT, untilHome } from "./crew-feed";
import { DESK_WINDOWS, faceRead, inkNear, restFace } from "./face";
import { installRgba } from "./helpers";
import { REST, restPlayed } from "./model";
import {
  CAP_NARROW,
  CAP_WIDE,
  HULL_2D,
  HULL_3D,
  lineAtCap,
  numbersRead,
} from "./pen";
import { MERGED, ORDER, type Retro, SEAT_OF, SEATED } from "./retros";
import { recordsUpTo } from "./ship";
import { type ModelRun, openModel } from "./webgl";
import { at } from "./window";

// Sprint 118, Ha: the plank laid out clears the lines plan (.crew/sprint/118/contract.md, check 4).
// The reads S4 asserts, assertion-free, shared by its two files: e2e/newest-clear.spec.ts (every
// seat's holder as the newest merged plank, and the longest rest records) and
// e2e/lines-clear-pencil.spec.ts (every seat in pencil). Split so the sweep left CI's second shard
// for its first and third (round 7, .crew/sprint/118/checks.md; decision 13, Important 3 on a558633);
// since sprint 119's fix round 3 the pencil half sorts into the second again, then the lightest
// (.crew/sprint/119/checks.md, "CI's cap").
//
// The full form is read settled in Calm: it shows over the model at rest as in Full, and Calm's
// band is Full's rest pixel for pixel (Probe's measure on bceb33b, seats 3.1, 5.0 and 0.0 at the
// three windows: 0 px of the band more than 8 levels apart, the face's box the same), without the
// loft and the week's replay to wait out, which were most of a seat's time.

/** The contract's clearance, px. */
export const CLEAR = 4;

/** The longest goal on record: the face's widest goal line. */
const LONGEST_GOAL = [...MERGED]
  .map((r) => r.goal)
  .sort((a, b) => b.length - a.length)[0];

/**
 * The longest rest records (decision 13, Important 2 on a558633): the plank whose goal is longest
 * (the flat form's first line) and the one whose signature and how it merged are longest (its
 * second, at 1440), each read as the newest on records up to it, on its own seat.
 */
export const LONGEST_REST = [
  ...new Set(
    [
      (r: Retro) => restFace(r).goal?.length ?? 0,
      (r: Retro) =>
        `${restFace(r).signed} · ${restFace(r).mergedAt(1440)}`.length,
    ].map(
      (size) =>
        [...MERGED].sort((a, b) => size(b) - size(a))[0]?.sprint ?? Number.NaN,
    ),
  ),
].filter((n) => Number.isFinite(n));

/** The seats in three runs, each a test of its own. */
export const THIRDS = [ORDER.slice(0, 8), ORDER.slice(8, 15), ORDER.slice(15)];

/** Sites read at a time. */
const POOL = 3;

/** / at a window: in Off (WebGL refused, the flat form), or in Calm settled (the full form). */
async function openRest(
  browser: Browser,
  base: string,
  width: number,
  height: number,
  mode: "off" | "full",
): Promise<ModelRun> {
  const run = await openModel(
    browser,
    mode === "off"
      ? { width, height, refuse: true }
      : { width, height, stored: "calm" },
  );
  await run.context.addInitScript(installRgba);
  await run.goto(`${base}/`);
  if (mode === "full") await restPlayed(run, REST);
  return run;
}

/**
 * The live fixture's run pencilled on `seat` (a merged sprint keeps its own seat), its goal the
 * longest on record and the lead's role form at a cap (the wide cap on ORDER's even seats, the
 * narrow on its odd ones), so the face is at its fullest.
 */
function liveAnswer(seat: string): Partial<Answer> {
  const cap = ORDER.indexOf(seat) % 2 === 0 ? CAP_WIDE : CAP_NARROW;
  return {
    fixture: "live",
    patch: {
      current: {
        sprint: SEATED[seat],
        pr: null,
        goal: LONGEST_GOAL,
        now: "Atlas is briefing the crew.",
        roles: [
          { role: "lead", state: "working", line: lineAtCap("Atlas", cap) },
          { role: "engineer", state: "working", line: "Building the face" },
          { role: "qa-engineer", state: "working", line: "Writing the checks" },
        ],
      },
    },
  };
}

/** The face's shown form against the hull and the numbers, at one window, in Off or Full. */
async function clearRead(page: Page, mode: "off" | "full") {
  const read = await faceRead(page);
  const hull = await inkNear(
    page,
    read.rects,
    CLEAR,
    mode === "full" ? HULL_3D : HULL_2D,
  );
  const near = (await numbersRead(page))
    .map((n) => ({
      text: n.text,
      gap: Math.min(
        ...read.rects.map((r) =>
          Math.hypot(
            Math.max(0, r.left - n.right, n.left - r.right),
            Math.max(0, r.top - n.bottom, n.top - r.bottom),
          ),
        ),
      ),
    }))
    .filter((n) => n.gap < CLEAR)
    .map((n) => `${n.text} ${n.gap.toFixed(1)} px`);
  return { read, hull, near };
}

/** A job of the sweep: a seat's holder as the newest (rest), the run in pencil on it (live). */
export type Job = { seat: string; state: "rest" | "live"; holder?: number };

/** One window's read of one job, with what the check names it by. */
export type Clear = Awaited<ReturnType<typeof clearRead>> & {
  where: string;
  mode: "off" | "full";
  holder: number;
};

/** A job's site and what / showed on it, then each window's read. */
export type Swept = {
  name: string;
  expected: "resting" | "live";
  seen: string | null;
  clears: Clear[];
};

/** The jobs for `seats` in `state`, and any `holders` as the newest on their own seats. */
export function jobsFor(
  seats: readonly string[],
  state: "rest" | "live",
  holders: readonly number[] = [],
): Job[] {
  return [
    ...seats.map((seat) => ({ seat, state })),
    ...holders.map((n) => ({
      seat: SEAT_OF.get(n) ?? `of ${n}`,
      state: "rest" as const,
      holder: n,
    })),
  ];
}

/**
 * S4's sweep: a site per job, POOL at a time, each read at the three desk windows in Off and Calm
 * settled and stopped before the next. Rest: the records up to the holder, the feed resting. Live:
 * liveAnswer on the seat. Asserts nothing: the specs do.
 */
export async function sweep(browser: Browser, crew: Crew, jobs: Job[]) {
  const queue = [...jobs];
  const swept: Swept[] = [];
  const worker = async () => {
    for (let job = queue.shift(); job !== undefined; job = queue.shift()) {
      const { seat, state } = job;
      const holder = job.holder ?? SEATED[seat];
      const expected = state === "rest" ? "resting" : "live";
      const name = `face-${state}-${job.holder === undefined ? seat.replace(".", "-") : `longest-${holder}`}`;
      if (holder === undefined) {
        swept.push({ name, expected, seen: null, clears: [] });
        continue;
      }
      const site =
        state === "rest"
          ? await crew.site(
              name,
              { fixture: "resting" },
              true,
              recordsUpTo(holder).dir,
            )
          : await crew.site(name, liveAnswer(seat), true);
      const done: Swept = { name, expected, seen: null, clears: [] };
      swept.push(done);
      try {
        const home = await untilHome(site.baseURL, expected, STATE_WAIT);
        done.seen = home.seen;
        for (const [width, height] of DESK_WINDOWS)
          for (const mode of ["off", "full"] as const) {
            const where = `at ${at(width, height)} in ${mode === "off" ? "Off" : "Calm, settled"}, sprint ${holder} ${state === "rest" ? `the newest${job.holder === undefined ? "" : " (a longest rest record)"}` : "in pencil"} on seat ${seat}`;
            const run = await openRest(
              browser,
              site.baseURL,
              width,
              height,
              mode,
            );
            try {
              done.clears.push({
                ...(await clearRead(run.page, mode)),
                where,
                mode,
                holder,
              });
            } finally {
              await run.close();
            }
          }
      } finally {
        await site.stop();
      }
    }
  };
  await Promise.all(Array.from({ length: POOL }, worker));
  return swept;
}
