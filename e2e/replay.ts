import { type Crew, STATE_WAIT } from "./crew-feed";
import { FIRST, pause, SHOWN } from "./model";
import { type Replay, recordMoment, replayOf } from "./moment";
import { MERGED, type Retro } from "./retros";
import { recordsSince } from "./ship";
import type { ModelRun } from "./webgl";
// The replay's shared reads (sprint 107, Fb), for e2e/ship-moment.spec.ts and
// e2e/hull-replay.spec.ts: the sites and fixtures, the tolerances, and the clocked loads with their
// frame-by-frame folds. Moved out of ship-moment.spec.ts in fix round 1, so that G3 and G4, the
// heaviest checks, run from a file of its own in another shard (shard 4's 30-minute cap). The reads
// assert nothing.

export const SPEC = "ship-moment";
/** The told sites are copies of this checkout's build, which a deployed base URL can't make. */
export const TOLD = !process.env.PLAYWRIGHT_BASE_URL;

export const DESK = { width: 1440, height: 900 } as const;
export const PHONE = { width: 390, height: 664 } as const;
/** E20's pixel tolerance against a settled open: B3.1's scheme-switch read, 8 levels, 1%. */
export const LEVELS = 8;
/**
 * A seat that maps fewer pixels than this at rest (5.0's led-out wedge maps none at 1440 once
 * inset) can't be read plank by plank: it is named, not read, in G3, G4 and G6, where it is also
 * too small to hold a rim 2 px inside its seams.
 */
export const TOO_SMALL = 60;

// ---------------------------------------------------------------------------------------------
// Sites

export type Told = {
  base: string;
  where: string;
  retros: readonly Retro[];
  replay: Replay | null;
  seen: string;
};

/** The base Monday ("2026-11-30") of a replay, as [data-since]'s data-base writes it. */
export const baseDay = (replay: Replay | null) =>
  replay ? new Date(replay.base).toISOString().slice(0, 10) : "";

/**
 * Reads / until its [data-since] carries the replay's base and count (the since fixtures seat every
 * plank as the default records do, so only the sentence tells their records are read).
 */
async function untilSince(base: string, replay: Replay | null) {
  const want = `${baseDay(replay)} ${replay?.count}`;
  const t = Date.now();
  let seen = "";
  while (Date.now() - t < STATE_WAIT + 15_000) {
    const html = await fetch(`${base}/`)
      .then((r) => r.text())
      .catch(() => "");
    const tag = html.match(/<[^>]*\sdata-since[\s=>][^>]*>/)?.[0] ?? "";
    seen = `${tag.match(/\sdata-base="([^"]+)"/)?.[1]} ${tag.match(/\sdata-count="(\d+)"/)?.[1]}`;
    if (seen === want) return "dated as told";
    await pause(1000);
  }
  return `not dated as told after ${Date.now() - t} ms: ${seen}`;
}

/**
 * A since fixture, once per worker: the feed down, the records' merge times moved so the base's week
 * holds the newest `n` merges (e2e/ship.ts's recordsSince, F6's), so the replay has `n` seats.
 */
export function sinceSite(crew: Crew, n: number): Promise<Told> {
  return crew.once(`${SPEC} since ${n}`, async () => {
    const { dir, retros } = recordsSince(n);
    const site = await crew.site(
      `${SPEC}-since-${n}`,
      { status: 500 },
      true,
      dir,
    );
    const replay = replayOf(retros);
    return {
      base: site.baseURL,
      where: `the ${n}-since records (${n} replayed seat${n === 1 ? "" : "s"})`,
      retros,
      replay,
      seen: await untilSince(site.baseURL, replay),
    };
  });
}

/** The default server: the checkout's records, the feed down. */
export const DEFAULT_TOLD: Told = {
  base: "",
  where: "the default server",
  retros: MERGED,
  replay: replayOf(),
  seen: "default",
};

// ---------------------------------------------------------------------------------------------
// G2

/** Opens / on the clock with the recorder and holds it at the landed frame; returns its time. */
export async function landed(run: ModelRun, base = "") {
  await run.context.addInitScript(recordMoment);
  await run.goto(`${base}/`);
  const first = await run.until(SHOWN, 4, FIRST);
  const t =
    (await run.states()).find((s) => s.state === "landed")?.t ?? Number.NaN;
  return { first, t };
}
