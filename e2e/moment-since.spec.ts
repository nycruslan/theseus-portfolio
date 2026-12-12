import { type Browser, expect, test } from "@playwright/test";
import { FIRST, note, REST } from "./model";
import {
  addPass,
  type Box,
  canvasAlone,
  canvasClip,
  mapOfCodes,
  pixelsOff,
  playedThisVisit,
  restMap,
  type SeatMap,
  seatRegions,
  untilHooks,
} from "./moment";
import { DESK, LEVELS, replayLoad, TOO_SMALL } from "./replay";
import { ORDER, PLANK_IDS } from "./retros";
import {
  SEEN_SOME,
  seatingDisagrees,
  sinceVisit,
  TOTAL,
  tokens,
  untilSwapped,
  wordsFor,
} from "./since-visit";
import { openModel } from "./webgl";

// Sprint 109, Fd: check 1 of since your visit (.crew/sprint/109/contract.md), the returning
// visitor's replay and marks against the rule, in pixels as G3 and G6 read Fb's (e2e/replay.ts's
// replayLoad, the loads G3 reads, with openModel's `visited`; restMap and G6's marks). A file of its own so its
// clocked loads run in another shard than checks 2 to 8 (e2e/since-visit.spec.ts). Written before
// the build, red on the sprint's head (ba4dff9): there every visit replays the week's 22.

/** G6's share of the covered pixels two pictures of one hull may differ at. */
const OFF_SETTLED = 0.01;
/**
 * The rewound hull is read on the loft's last frames: replayLoad steps from LEAD (6 frames) before
 * the loft's end, so 8 frames read every other one stay in the loft's tail and the replay's waiting
 * start, after the rewind (the loft's first 240 ms).
 */
const REWOUND_FRAMES = 8;
const REWOUND_EVERY = 2;
/**
 * On the rewound hull a seat not since shows its own plank (at least half its rest pixels in its own
 * region: the loft's tail still moves the hull a little), and a seat since its leaving plank (at
 * most a tenth of its own).
 */
const KEEPS = 0.5;
const LEAVES = 0.1;

/** The canvas alone with Calm stored, at rest and 1.5 s on: the hooks and the image (null with no canvas). */
async function calmStill(
  browser: Browser,
  visited: string | undefined,
  clip: Box,
) {
  const run = await openModel(browser, { ...DESK, stored: "calm", visited });
  try {
    if (visited === undefined) await run.context.addInitScript(playedThisVisit);
    await run.goto();
    await run.waitFor(REST, FIRST);
    const hooks = await untilHooks(
      run.page,
      (h) => visited === undefined || h.marked !== null,
      5000,
    );
    await new Promise((done) => setTimeout(done, 500));
    return {
      hooks,
      image: (await canvasClip(run.page))
        ? await canvasAlone(run.page, clip)
        : null,
      errors: [...run.errors],
    };
  } finally {
    await run.close();
  }
}

test(`N1 ${SEEN_SOME} against today's records: at 1440 x 900 in Full with theseus:seen ${SEEN_SOME}, data-moment-in is the seats whose holder now is past ${SEEN_SOME} (seatPlanks over every merged sprint) in merge order, data-moment-out each one's holder at ${SEEN_SOME}, and the shown sentence counts them ("Since your last visit: <n> of ${TOTAL} replaced.", data-count n, data-seen ${SEEN_SOME}, no data-base, the swatch kept); on Playwright's clock only those seats move (on the rewound hull, the loft's last frames while data-moment is waiting, read on seat maps painted through data-wash as G3's, each of them holds its leaving plank, at most ${LEAVES * 100}% of its own, and every other seat its own plank, at least ${KEEPS * 100}%); and with Calm stored data-marked is those sprints and the still is rimmed only there (it differs from an unmarked settled open inside each such seat, and on at most ${OFF_SETTLED * 100}% of the covered pixels outside them, G6's read)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(600_000);
  const visited = String(SEEN_SOME);
  const want = sinceVisit(SEEN_SOME);
  expect(want, `${SEEN_SOME} is held on the records`).not.toBeNull();
  if (!want) return;
  expect
    .soft(seatingDisagrees(), "seatPlanks against the suite's own seating")
    .toEqual([]);
  expect(want.count, `seats since ${SEEN_SOME}, some but not all`).toBeLessThan(
    TOTAL,
  );
  expect(want.count, `seats since ${SEEN_SOME}`).toBeGreaterThan(0);

  // The plan and the words, in real time.
  const run = await openModel(browser, { ...DESK, visited });
  await run.goto();
  const hooks = await untilHooks(
    run.page,
    (h) => h.in !== null && h.out !== null && h.in !== "(none)",
    FIRST,
  );
  const since = await untilSwapped(run.page, 10_000);
  note(
    testInfo,
    "N1 plan",
    `in "${hooks.in}", out "${hooks.out}"; "${since.text}" (count ${since.count}, seen ${since.seen}, base ${since.base}); the oracle ${want.count} since ${SEEN_SOME} on ${want.seats.join(" ")}: in "${want.in.join(" ")}", out "${want.out.join(" ")}"`,
  );
  expect
    .soft(
      hooks.in,
      `data-moment-in: the holders past ${SEEN_SOME}, in merge order`,
    )
    .toBe(want.in.join(" "));
  expect
    .soft(hooks.out, `data-moment-out: each seat's holder at ${SEEN_SOME}`)
    .toBe(want.out.join(" "));
  expect
    .soft(
      tokens(hooks.in).length,
      `data-moment-in's length against the sentence's data-count (${since.count})`,
    )
    .toBe(Number(since.count));
  expect
    .soft(
      {
        shown: since.shown,
        text: since.text,
        count: since.count,
        total: since.total,
        seen: since.seen,
        base: since.base,
        swatch: since.swatch,
      },
      "the shown sentence and its hooks",
    )
    .toEqual({
      shown: 1,
      text: wordsFor(want.count),
      count: String(want.count),
      total: String(TOTAL),
      seen: visited,
      base: null,
      swatch: true,
    });
  expect.soft(run.errors, "console errors, the plan").toEqual([]);
  await run.close();

  // Only those seats move. The seat map at rest (restMap: the unmarked settled hull, the same planks
  // whatever the visitor's seen), then three map passes on the clock with seen set, each read on the
  // loft's last frames while data-moment is waiting: the rewound hull, where each seat since shows
  // its leaving plank (data-out-wash painted 3 in every pass, no seat's code) and every other seat
  // its own plank, still. Each seat is counted inside its own rest region only (3 px round its
  // pixels), so a plank elsewhere can't stand in for it.
  const map = await restMap(browser, "", DESK);
  expect(map, "the seat map at rest").not.toBeNull();
  if (!map) return;
  const clip = map.clip;
  const codes = new Map<number, Int16Array>();
  const waiting = new Set<number>();
  const clips: (Box | null)[] = [];
  for (let pass = 0; pass < 3; pass++) {
    const load = await replayLoad(browser, "", DESK, {
      pass,
      every: REWOUND_EVERY,
      ink: false,
      frames: REWOUND_FRAMES,
      visited,
      shot: (step, image) => {
        if (step.moment === "waiting") waiting.add(step.k);
        codes.set(step.k, addPass(codes.get(step.k), image, pass));
      },
    });
    clips.push(load.clip);
    expect.soft(load.errors, `console errors, pass ${pass}`).toEqual([]);
  }
  expect
    .soft(clips, "each pass's canvas clip, the rest map's")
    .toEqual([clip, clip, clip]);
  const regions = seatRegions(map, ORDER, 3);
  const inRegion = (frame: SeatMap, seat: string) => {
    const own = PLANK_IDS.indexOf(seat);
    const region = regions.get(seat) as Uint8Array;
    let n = 0;
    for (let i = 0; i < frame.index.length; i++)
      if (region[i] === 1 && frame.index[i] === own) n++;
    return n;
  };
  const untouched = ORDER.filter((s) => !want.seats.includes(s));
  const read = ORDER.filter((s) => (map.seats[s]?.pixels ?? 0) >= TOO_SMALL);
  const rewound: string[] = [];
  const kept: string[] = [];
  const frames = [...codes.keys()].filter((k) => waiting.has(k)).sort();
  for (const k of frames) {
    const frame = mapOfCodes(codes.get(k) as Int16Array, clip);
    for (const seat of read) {
      const rest = map.seats[seat]?.pixels ?? 0;
      const n = inRegion(frame, seat);
      if (untouched.includes(seat) && n < KEEPS * rest)
        rewound.push(`${seat} at frame ${k}: ${n} of its ${rest} px`);
      if (want.seats.includes(seat) && n > LEAVES * rest)
        kept.push(`${seat} at frame ${k}: ${n} of its ${rest} px`);
    }
  }
  note(
    testInfo,
    "N1 rewound",
    `${want.seats.length} since (${want.seats.join(" ")}), ${untouched.length} untouched; rewound frames read ${frames.join(" ") || "none"}; too small to read: ${ORDER.filter((s) => !read.includes(s)).join(" ") || "none"}; untouched seats rewound: ${rewound.length} (${rewound.slice(0, 8).join("; ") || "none"}); seats since holding their own plank: ${kept.length} (${kept.slice(0, 8).join("; ") || "none"})`,
  );
  expect
    .soft(
      frames.length,
      "rewound frames read (data-moment waiting, the loft's last)",
    )
    .toBeGreaterThan(0);
  expect
    .soft(
      rewound,
      `seats not since ${SEEN_SOME} showing less than ${KEEPS * 100}% of their own plank on the rewound hull`,
    )
    .toEqual([]);
  expect
    .soft(
      kept,
      `seats since ${SEEN_SOME} showing more than ${LEAVES * 100}% of their own plank on the rewound hull (not rewound to their leaving plank)`,
    )
    .toEqual([]);

  // The rims: the Calm still against an unmarked settled open (a tab whose replay played, no seen).
  const marked = await calmStill(browser, visited, clip);
  const unmarked = await calmStill(browser, undefined, clip);
  expect(marked.image, "the Calm still's canvas").not.toBeNull();
  expect(unmarked.image, "the unmarked open's canvas").not.toBeNull();
  if (!marked.image || !unmarked.image) return;
  const sinceRegions = seatRegions(map, want.seats, 3);
  const anyRegion = (i: number) =>
    [...sinceRegions.values()].some((r) => r[i] === 1);
  const all = pixelsOff(marked.image, unmarked.image, LEVELS);
  const outside = pixelsOff(
    marked.image,
    unmarked.image,
    LEVELS,
    (i) => !anyRegion(i),
  );
  const bare: string[] = [];
  const small: string[] = [];
  for (const seat of want.seats) {
    const region = sinceRegions.get(seat) as Uint8Array;
    const own = PLANK_IDS.indexOf(seat);
    const mine = (i: number) =>
      region[i] === 1 && ((map.index[i] ?? -1) < 0 || map.index[i] === own);
    const d = pixelsOff(marked.image, unmarked.image, LEVELS, mine);
    const n = map.seats[seat]?.pixels ?? 0;
    const least = Math.max(10, 0.03 * n);
    if (n < TOO_SMALL) small.push(`${seat} (${n} mapped)`);
    else if (d.off < least)
      bare.push(
        `${seat}: ${d.off} px off (${n} mapped; at least ${Math.ceil(least)})`,
      );
  }
  note(
    testInfo,
    "N1 marks",
    `data-marked "${marked.hooks.marked}" (the unmarked open's "${unmarked.hooks.marked}", data-moment ${unmarked.hooks.moment}); ${all.off} of ${all.covered} covered px differ, ${outside.off} outside the seats since; seats without a rim: ${bare.join("; ") || "none"}; too small to read: ${small.join(", ") || "none"}`,
  );
  expect
    .soft(marked.hooks.marked, "data-marked with Calm: the sprints since")
    .toBe(want.in.join(" "));
  expect
    .soft(unmarked.hooks.marked, "data-marked on the unmarked reference")
    .toBeNull();
  expect(all.covered, "covered px of the Calm still").toBeGreaterThan(0);
  expect
    .soft(
      outside.off / Math.max(1, all.covered),
      `share of the covered px outside the seats since ${SEEN_SOME} where the still differs from the unmarked open`,
    )
    .toBeLessThanOrEqual(OFF_SETTLED);
  expect
    .soft(bare, `seats since ${SEEN_SOME} the still doesn't rim`)
    .toEqual([]);
  expect.soft(marked.errors, "console errors, Calm").toEqual([]);
});
