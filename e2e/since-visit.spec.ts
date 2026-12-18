import { type Browser, expect, test } from "@playwright/test";
import { pressMode } from "./crew-model";
import { firstScreen } from "./first-screen";
import { motionReady } from "./helpers";
import { DURATION, FIRST, note, pause, REST, runTo } from "./model";
import {
  CLOCK_FRAME,
  canvasAlone,
  canvasClip,
  hooksNow,
  momentLog,
  PLAYED_MS,
  pixelsOff,
  playedThisVisit,
  recordMoment,
  replayOf,
  SLACK_MS,
  untilHooks,
  valuesOf,
} from "./moment";
import type { Image } from "./pixels";
import { baseDay, DESK, LEVELS, landed } from "./replay";
import { shipOf } from "./ship";
import {
  expandRuns,
  FIRST_MERGE,
  heldOf,
  LONGEST,
  mergedOf,
  NEWEST,
  phoneWordsFor,
  SEEN_ALL,
  SEEN_SOME,
  seenNow,
  sinceNow,
  sinceVisit,
  storedKeys,
  TOTAL,
  tokens,
  UNMERGED,
  untilSwapped,
  wordsFor,
} from "./since-visit";
import { type ModelOptions, type ModelRun, openModel } from "./webgl";
import { at } from "./window";

// Sprint 109, Fd: since your visit (.crew/sprint/109/contract.md, checks 2 to 8; check 1, the
// replay's pixels, is e2e/moment-since.spec.ts, in another shard). A visitor who comes back to / in
// a browser where the 3D plays is told, and shown, what the crew replaced since they last looked:
// the browser keeps one integer, `theseus:seen`, set here by openModel's `visited` before the first
// load. The oracle is e2e/since-visit.ts (the contract's rule over seatPlanks and the records); the
// words are Iris's (.crew/sprint/109/iris.md). Written before the build, red on the sprint's head
// (ba4dff9) but for the clauses the contract says hold as today (check 3, and check 8's B4.20 half).
// N4b (fix round 1, Lens on #191): Off and print give the server's words back, red on 54a07c1.

/** Share of the canvas's covered pixels two stills may differ at and still be the same picture (G6's). */
const OFF_SETTLED = 0.01;

/** A returning visit's load in Full, real time, with the moment recorder: the run, after goto. */
async function visit(
  browser: Browser,
  options: ModelOptions,
  url = "/",
): Promise<ModelRun> {
  const run = await openModel(browser, { ...DESK, ...options });
  await run.context.addInitScript(recordMoment);
  await run.goto(url);
  return run;
}

/** The hooks once the chunk has set data-moment-in and data-moment-out (the replay's plan). */
const planned = (run: ModelRun) =>
  untilHooks(
    run.page,
    (h) => h.in !== null && h.out !== null && h.in !== "(none)",
    FIRST,
  );

/** Real time until localStorage's theseus:seen is `want`, at most `timeout` ms; the last read. */
async function untilSeen(page: ModelRun["page"], want: string, timeout = 3000) {
  const end = Date.now() + timeout;
  let read = await seenNow(page);
  while (read !== want && Date.now() < end) {
    await pause(100);
    read = await seenNow(page);
  }
  return read;
}

/**
 * On the clock: from the landed frame to the loft's rest, then frame by frame until data-moment is
 * playing (or done, or 200 frames). Returns the landed time and the hooks there.
 */
async function toPlaying(run: ModelRun) {
  const { t } = await landed(run);
  await runTo(run, t + DURATION - 2 * CLOCK_FRAME);
  await run.until(REST, CLOCK_FRAME, 30_000);
  let hooks = await hooksNow(run.page);
  for (
    let k = 0;
    k < 200 && !["playing", "done"].includes(hooks.moment ?? "");
    k++
  ) {
    await run.step(CLOCK_FRAME);
    hooks = await hooksNow(run.page);
  }
  return { t, hooks };
}

/** On the clock, from wherever the load is: past the longest replay (G2's bound) and 4 frames. */
const playOn = (run: ModelRun) =>
  run.step(SLACK_MS + PLAYED_MS + 4 * CLOCK_FRAME);

// ---------------------------------------------------------------------------------------------
// N2

test(`N2 ${SEEN_ALL} gives every seat: at 1440 x 900 in Full with theseus:seen ${SEEN_ALL}, data-moment-in is all ${TOTAL} seats' holders now in merge order and data-moment-out each one's holder at ${SEEN_ALL} (the rule, e2e/since-visit.ts), and the shown sentence reads "${wordsFor(TOTAL)}" with data-count and data-total ${TOTAL}, data-seen ${SEEN_ALL}, no data-base and the swatch`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(120_000);
  const want = sinceVisit(SEEN_ALL);
  expect(want, `${SEEN_ALL} is held on the records`).not.toBeNull();
  if (!want) return;
  expect(want.count, `the oracle's seats since ${SEEN_ALL}`).toBe(TOTAL);
  const run = await visit(browser, { visited: String(SEEN_ALL) });
  const hooks = await planned(run);
  const since = await untilSwapped(run.page, 10_000);
  note(
    testInfo,
    "N2",
    `in "${hooks.in}", out "${hooks.out}"; the sentence "${since.text}" (count ${since.count}, total ${since.total}, seen ${since.seen}, base ${since.base}); the oracle in "${want.in.join(" ")}", out "${want.out.join(" ")}"`,
  );
  expect
    .soft(hooks.in, "data-moment-in: every seat's holder now, in merge order")
    .toBe(want.in.join(" "));
  expect
    .soft(hooks.out, `data-moment-out: each seat's holder at ${SEEN_ALL}`)
    .toBe(want.out.join(" "));
  expect.soft(tokens(hooks.in).length, "seats replayed").toBe(TOTAL);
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
      text: wordsFor(TOTAL),
      count: String(TOTAL),
      total: String(TOTAL),
      seen: String(SEEN_ALL),
      base: null,
      swatch: true,
    });
  expect.soft(run.errors, "console errors").toEqual([]);
  await run.close();
});

// ---------------------------------------------------------------------------------------------
// N3

/** The values that aren't held: garbage, a non-integer, a sprint that never merged, the future, below the first. */
const NOT_HELD = [
  "garbage",
  `${SEEN_SOME}.5`,
  String(UNMERGED),
  String(NEWEST + 1),
  String(FIRST_MERGE - 1),
];

test(`N3 a value not held is a first visit: at 1440 x 900 in Full with theseus:seen "garbage", "${SEEN_SOME}.5", ${UNMERGED} (never merged), ${NEWEST + 1} (newer than the newest merge) and ${FIRST_MERGE - 1} (below the first), the shown sentence, its data-base and data-count, and data-moment-in are the first visit's as today (e2e/ship.ts's sentence, e2e/moment.ts's replay), with no data-seen`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  const first = shipOf().since;
  const replay = replayOf();
  expect(first, "the first visit's sentence by the oracle").not.toBeNull();
  expect(replay, "the first visit's replay by the oracle").not.toBeNull();
  if (!first || !replay) return;
  for (const value of NOT_HELD) {
    expect(heldOf(value), `"${value}" is not held, by the rule`).toBeNull();
    const run = await visit(browser, { visited: value });
    const hooks = await planned(run);
    // A swap, were there one, comes with the plan: give it a moment to show.
    await pause(1000);
    const since = await sinceNow(run.page);
    note(
      testInfo,
      "N3",
      `"${value}": in "${hooks.in}"; the sentence "${since.text}" (base ${since.base}, count ${since.count}, seen ${since.seen})`,
    );
    expect
      .soft(hooks.in, `data-moment-in with "${value}"`)
      .toBe(replay.in.join(" "));
    expect
      .soft(
        {
          shown: since.shown,
          text: since.text,
          base: since.base,
          count: since.count,
          seen: since.seen,
        },
        `the shown sentence with "${value}"`,
      )
      .toEqual({
        shown: 1,
        text: first.desk,
        base: baseDay(replay),
        count: String(first.count),
        seen: null,
      });
    expect.soft(run.errors, `console errors with "${value}"`).toEqual([]);
    await run.close();
  }
});

// ---------------------------------------------------------------------------------------------
// N4

test(`N4 the write: at 1440 x 900, on Playwright's clock in Full with theseus:seen ${SEEN_SOME} and with none, theseus:seen is unchanged at the loft's rest and mid-replay (data-moment playing) and is the newest merge (${NEWEST}) once the replay is done; with Calm stored and with reduced motion it is ${NEWEST} once the marked still shows; Off, WebGL refused, Save-Data and /read leave ${SEEN_SOME} as it was; and localStorage holds nothing new beside it`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  const newest = String(NEWEST);
  for (const visited of [String(SEEN_SOME), undefined]) {
    const who = visited ? `theseus:seen ${visited}` : "a first visit";
    const run = await openModel(browser, { ...DESK, clock: true, visited });
    const atRest = await (async () => {
      const { t } = await landed(run);
      await runTo(run, t + DURATION - 2 * CLOCK_FRAME);
      await run.until(REST, CLOCK_FRAME, 30_000);
      return seenNow(run.page);
    })();
    let hooks = await hooksNow(run.page);
    for (
      let k = 0;
      k < 200 && !["playing", "done"].includes(hooks.moment ?? "");
      k++
    ) {
      await run.step(CLOCK_FRAME);
      hooks = await hooksNow(run.page);
    }
    // Mid-replay: a third of the way through its out and open.
    await run.step(400);
    const midMoment = (await hooksNow(run.page)).moment;
    const mid = await seenNow(run.page);
    await playOn(run);
    const end = await hooksNow(run.page);
    const after = await seenNow(run.page);
    const keys = await storedKeys(run.page);
    note(
      testInfo,
      "N4",
      `${who}: at rest ${atRest}, mid-replay (data-moment ${midMoment}) ${mid}, after (data-moment ${end.moment}) ${after}; keys ${JSON.stringify(keys)}`,
    );
    const before = visited ?? null;
    expect.soft(atRest, `theseus:seen at the loft's rest, ${who}`).toBe(before);
    expect.soft(midMoment, `data-moment mid-replay, ${who}`).toBe("playing");
    expect.soft(mid, `theseus:seen mid-replay, ${who}`).toBe(before);
    expect.soft(end.moment, `data-moment at the end, ${who}`).toBe("done");
    expect.soft(after, `theseus:seen once done, ${who}`).toBe(newest);
    expect
      .soft(
        keys.filter((k) => k !== "theseus:motion"),
        `localStorage's keys beside the motion mode, ${who}`,
      )
      .toEqual(["theseus:seen"]);
    expect.soft(run.errors, `console errors, ${who}`).toEqual([]);
    await run.close();
  }
  // The marked still: Calm and reduced motion write when it shows.
  for (const [name, options] of [
    ["Calm", { stored: "calm" }],
    ["reduced motion", { reducedMotion: "reduce" as const }],
  ] as const) {
    const run = await visit(browser, {
      ...options,
      visited: String(SEEN_SOME),
    });
    await run.waitFor(REST, FIRST);
    const hooks = await untilHooks(run.page, (h) => h.marked !== null, 5000);
    const read = await untilSeen(run.page, newest);
    note(
      testInfo,
      "N4 still",
      `${name}: data-marked "${hooks.marked}", theseus:seen ${read}`,
    );
    expect.soft(hooks.marked, `the marked still shows, ${name}`).not.toBeNull();
    expect.soft(read, `theseus:seen on the marked still, ${name}`).toBe(newest);
    expect.soft(run.errors, `console errors, ${name}`).toEqual([]);
    await run.close();
  }
  // Where the replay never runs, nothing is written.
  for (const [name, options, url] of [
    ["Off", { stored: "off" }, "/"],
    ["WebGL refused", { refuse: true }, "/"],
    ["Save-Data", { saveData: true }, "/"],
    ["/read", {}, "/read"],
  ] as const) {
    const run = await visit(
      browser,
      { ...options, visited: String(SEEN_SOME) },
      url,
    );
    await pause(3000);
    const read = await seenNow(run.page);
    note(testInfo, "N4 none", `${name}: theseus:seen ${read}`);
    expect.soft(read, `theseus:seen, ${name}`).toBe(String(SEEN_SOME));
    expect.soft(run.errors, `console errors, ${name}`).toEqual([]);
    await run.close();
  }
});

// ---------------------------------------------------------------------------------------------
// N4b (fix round 1: Lens on #191, Important)

/**
 * Every [data-since] in the document, in order: its words, its hooks, whether it shows, and its
 * paragraph's height and inline min-height (the swap's hold, lib/since-visit.ts).
 */
function everySince(page: ModelRun["page"]) {
  return page.evaluate(() =>
    [...document.querySelectorAll("[data-since]")].map((el) => {
      const p = el.closest("p") as HTMLElement | null;
      return {
        text: (el.textContent ?? "").replace(/\s+/g, " ").trim(),
        base: el.getAttribute("data-base"),
        seen: el.getAttribute("data-seen"),
        count: el.getAttribute("data-count"),
        total: el.getAttribute("data-total"),
        shown:
          el.getClientRects().length > 0 &&
          el.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          }),
        height: Math.round((p?.getBoundingClientRect().height ?? 0) * 2) / 2,
        minHeight: p?.style.minHeight ?? "",
      };
    }),
  );
}

/** The reads compared: everything but the inline min-height, which is noted (its box is the height). */
const words = (reads: Awaited<ReturnType<typeof everySince>>) =>
  reads.map(({ minHeight: _, ...rest }) => rest);

test(`N4b Off and print give the server's words back: at 1440 x 900 in Full with theseus:seen ${SEEN_SOME}, once the sentence has swapped, under print emulation and then after a press of Off, every [data-since] (the key's and the crew line's) is the server's as a first visit with WebGL refused shows it in the same medium: its words, data-base present, no data-seen, the server's data-count and data-total, shown where it shows, and its paragraph the server's height (no min-height left holding a returning box)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(120_000);
  // The server's sentences, on screen and in print: a first visit with no 3D.
  const ref = await openModel(browser, { ...DESK, refuse: true });
  await ref.goto();
  const server = await everySince(ref.page);
  await ref.page.emulateMedia({ media: "print" });
  const serverPrint = await everySince(ref.page);
  await ref.close();
  expect(server.length, "[data-since] on the server's /").toBeGreaterThan(0);
  expect
    .soft(
      server.map((s) => [s.base !== null, s.seen]),
      "the reference is the server's sentence (data-base, no data-seen)",
    )
    .toEqual(server.map(() => [true, null]));

  const run = await visit(browser, { visited: String(SEEN_SOME) });
  const swapped = await untilSwapped(run.page, 15_000);
  expect
    .soft(swapped.seen, "the returning swap happened before the reads")
    .toBe(String(SEEN_SOME));
  await run.page.emulateMedia({ media: "print" });
  await pause(300);
  const printed = await everySince(run.page);
  await run.page.emulateMedia({ media: null });
  await motionReady(run.page);
  const pressed = await pressMode(run.page, "Off");
  await pause(1000);
  const off = await everySince(run.page);
  note(
    testInfo,
    "N4b",
    `server ${JSON.stringify(server)}; print ${JSON.stringify(printed)}; Off (pressed ${pressed}) ${JSON.stringify(off)}`,
  );
  expect
    .soft(
      words(printed),
      "every [data-since] under print, the server's in print",
    )
    .toEqual(words(serverPrint));
  expect(pressed, "Off pressed in the shown motion slot").toBe(true);
  expect
    .soft(words(off), "every [data-since] after a press of Off, the server's")
    .toEqual(words(server));
  expect.soft(run.errors, "console errors").toEqual([]);
  await run.close();
});

// ---------------------------------------------------------------------------------------------
// N5

test(`N5 one visit reads one base: at 1440 x 900 on Playwright's clock in Full with theseus:seen ${SEEN_SOME}, the first load shows the returning words (data-seen ${SEEN_SOME}) and plays its replay to done, which writes ${NEWEST}; a reload and then a second goto of / in the same tab each replay nothing (data-moment never playing) and show the first load's words and hooks`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(180_000);
  const run = await openModel(browser, {
    ...DESK,
    clock: true,
    visited: String(SEEN_SOME),
  });
  await toPlaying(run);
  await playOn(run);
  const first = await sinceNow(run.page);
  const written = await seenNow(run.page);
  note(
    testInfo,
    "N5 first",
    `"${first.text}" (count ${first.count}, seen ${first.seen}); theseus:seen ${written}`,
  );
  expect
    .soft(first.seen, "the first load is a returning visit's (data-seen)")
    .toBe(String(SEEN_SOME));
  expect
    .soft(written, "theseus:seen after the first load's replay")
    .toBe(String(NEWEST));
  const words = (s: typeof first) => ({
    text: s.text,
    count: s.count,
    total: s.total,
    seen: s.seen,
    base: s.base,
    swatch: s.swatch,
  });
  for (const [name, again] of [
    ["a reload", () => run.page.reload()],
    ["a second goto of /", () => run.page.goto("/")],
  ] as const) {
    await again();
    await run.page.evaluate(() => document.fonts.ready);
    await run.until(REST, CLOCK_FRAME, 30_000);
    await playOn(run);
    const moments = valuesOf(await momentLog(run.page), "data-moment");
    const now = await sinceNow(run.page);
    note(
      testInfo,
      "N5 again",
      `${name}: data-moment ${JSON.stringify(moments)}; "${now.text}" (count ${now.count}, seen ${now.seen})`,
    );
    expect
      .soft(
        moments.includes("playing"),
        `data-moment turned playing on ${name}`,
      )
      .toBe(false);
    expect
      .soft(
        words(now),
        `the sentence and its hooks on ${name}, the first load's`,
      )
      .toEqual(words(first));
  }
  expect.soft(run.errors, "console errors").toEqual([]);
  await run.close();
});

// ---------------------------------------------------------------------------------------------
// N6

/** The canvas alone at rest with Calm stored, in a tab whose replay played where `played` (null with no canvas). */
async function calmStill(
  browser: Browser,
  options: ModelOptions,
  played: boolean,
) {
  const run = await openModel(browser, { ...DESK, stored: "calm", ...options });
  try {
    if (played) await run.context.addInitScript(playedThisVisit);
    await run.goto();
    await run.waitFor(REST, FIRST);
    await pause(1500);
    const clip = await canvasClip(run.page);
    return {
      hooks: await hooksNow(run.page),
      image: clip ? await canvasAlone(run.page, clip) : null,
      errors: [...run.errors],
    };
  } finally {
    await run.close();
  }
}

test(`N6 none since: with theseus:seen the newest merge (${NEWEST}), at 1440 x 900 on Playwright's clock in Full no replay plays (data-moment never playing, data-moment-in empty) and nothing is marked; the sentence reads "${wordsFor(0)}" with data-count 0, data-total ${TOTAL}, data-seen ${NEWEST}, no data-base and no swatch; with Calm stored the still has no rim (data-marked absent, the canvas within ${LEVELS} levels of an unmarked settled open on all but ${OFF_SETTLED * 100}% of its covered pixels); and at 320 x 568 the phone's since line is a returning sentence (Since your last visit…, its words left open by Ha's word rule 6) on one line`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  const visited = String(NEWEST);
  const run = await openModel(browser, { ...DESK, clock: true, visited });
  await toPlaying(run);
  await playOn(run);
  const moments = valuesOf(await momentLog(run.page), "data-moment");
  const hooks = await hooksNow(run.page);
  const since = await sinceNow(run.page);
  note(
    testInfo,
    "N6",
    `data-moment ${JSON.stringify(moments)}, in "${hooks.in}", marked "${hooks.marked}"; "${since.text}" (count ${since.count}, seen ${since.seen}, swatch ${since.swatch})`,
  );
  expect
    .soft(moments.includes("playing"), "data-moment turned playing")
    .toBe(false);
  expect.soft(tokens(hooks.in), "data-moment-in's sprints").toEqual([]);
  expect.soft(tokens(hooks.marked), "data-marked's sprints").toEqual([]);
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
      text: wordsFor(0),
      count: "0",
      total: String(TOTAL),
      seen: visited,
      base: null,
      swatch: false,
    });
  expect.soft(run.errors, "console errors, Full").toEqual([]);
  await run.close();

  // No rim: the Calm still against the unmarked settled open (a tab whose replay played, no seen).
  const still = await calmStill(browser, { visited }, false);
  const unmarked = await calmStill(browser, {}, true);
  expect(still.image, "the Calm still's canvas").not.toBeNull();
  expect(unmarked.image, "the unmarked settled open's canvas").not.toBeNull();
  const d =
    still.image && unmarked.image
      ? pixelsOff(still.image as Image, unmarked.image as Image, LEVELS)
      : { covered: 0, off: 0 };
  note(
    testInfo,
    "N6 Calm",
    `data-marked "${still.hooks.marked}"; ${d.off} of ${d.covered} covered px more than ${LEVELS} levels off the unmarked settled open (its data-marked "${unmarked.hooks.marked}")`,
  );
  expect.soft(tokens(still.hooks.marked), "data-marked with Calm").toEqual([]);
  expect(d.covered, "covered px of the Calm still").toBeGreaterThan(0);
  expect
    .soft(
      d.off / Math.max(1, d.covered),
      "share of the Calm still off the unmarked open",
    )
    .toBeLessThanOrEqual(OFF_SETTLED);
  expect.soft(still.errors, "console errors, Calm").toEqual([]);

  // The phone's line.
  const phone = await visit(browser, { width: 320, height: 568, visited });
  await phone.waitFor(REST, FIRST);
  const line = await untilSwapped(phone.page, 10_000);
  note(
    testInfo,
    "N6 phone",
    `"${line.text}" on ${line.lines} line(s), seen ${line.seen}`,
  );
  expect
    .soft(
      [line.shown, line.text.startsWith("Since your last visit"), line.lines],
      "the crew line's sentence at 320 x 568: shown, its words, its lines",
    )
    // Ha left the phone's none-since words open (.crew/sprint/118/interface.md, word rule 6): the
    // returning sentence, shown on one line, whatever its words after "Since your last visit".
    .toEqual([1, true, 1]);
  expect.soft(phone.errors, "console errors at 320 x 568").toEqual([]);
  await phone.close();
});

// ---------------------------------------------------------------------------------------------
// N7

/** The windows the swap is read at: the contract's five, and Iris's in-between caption (1424 x 700). */
const WINDOWS = [
  [1440, 900],
  [1366, 625],
  [1024, 768],
  [1424, 700],
  [390, 664],
  [320, 568],
] as const;
/** Where the caption keeps today's line count (Atlas's correction: 4, 3 and 4). */
const LINES_HELD = ["1440 x 900", "1366 x 625", "1024 x 768"];

/** A load at a window, left to rest and the moment done: its sentence, contact links and CLS. */
async function swapRead(
  browser: Browser,
  size: { width: number; height: number },
  visited?: string,
) {
  const run = await openModel(browser, { ...size, visited });
  try {
    await run.goto();
    const swapped = visited ? await untilSwapped(run.page) : null;
    await run.waitFor(REST, FIRST);
    await untilHooks(run.page, (h) => h.moment === "done", 15_000);
    await pause(500);
    const screen = await firstScreen(run.page);
    return {
      swapped,
      since: await sinceNow(run.page),
      links: screen.items.filter((i) => i.what.includes("link to")),
      cls: await run.page.evaluate(
        () => (window as Window & { __cls?: number }).__cls ?? Number.NaN,
      ),
      errors: [...run.errors],
    };
  } finally {
    await run.close();
  }
}

test(`N7 the swap holds still: by B1.8's read (J7 and W11's), CLS 0 from load through the swap to the moment's end in Full with theseus:seen ${LONGEST} (${sinceVisit(LONGEST)?.count} since, the widest count) at 1440 x 900, 1366 x 625, 1024 x 768, 1424 x 700, 390 x 664 and 320 x 568; at each, every contact link where a first visit has it (within 0.5 px); the key's caption keeps the first visit's line count at 1440 x 900, 1366 x 625 and 1024 x 768; and at 320 x 568 the phone's since line is one line; its words below 1024 are Ha's, Since your last visit his AI crew replaced <count> of ${TOTAL}.`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(420_000);
  const count = sinceVisit(LONGEST)?.count ?? Number.NaN;
  expect(count, `the oracle's count since ${LONGEST}`).toBe(TOTAL - 1);
  for (const [width, height] of WINDOWS) {
    const where = at(width, height);
    const first = await swapRead(browser, { width, height });
    const back = await swapRead(browser, { width, height }, String(LONGEST));
    const moved = back.links
      .map((l, i) => {
        const was = first.links[i]?.box;
        const now = l.box;
        if (!was || !now)
          return `${l.what}: ${now ? "" : "not found"}${was ? "" : " (not on the first visit)"}`;
        const d = Math.max(
          ...(["left", "top", "right", "bottom"] as const).map((k) =>
            Math.abs(now[k] - was[k]),
          ),
        );
        return d > 0.5 ? `${l.what}: ${d.toFixed(2)} px off` : "";
      })
      .filter((s) => s !== "");
    note(
      testInfo,
      "N7",
      `${where}: "${back.since.text}" (seen ${back.since.seen}) on ${back.since.lines} line(s), its paragraph ${back.since.paragraphLines} lines ${back.since.paragraphHeight.toFixed(1)} px against the first visit's ${first.since.paragraphLines} lines ${first.since.paragraphHeight.toFixed(1)} px; CLS ${back.cls} (first visit ${first.cls}); links moved: ${moved.join("; ") || "none"}`,
    );
    expect
      .soft(
        [back.swapped?.seen, back.since.text],
        `the swap happened, ${where}: data-seen and the words`,
      )
      // Below 1024 the phone's since line under the strip takes Ha's words (.crew/sprint/118/
      // interface.md, word rule 6); the key's caption keeps its own.
      .toEqual([
        String(LONGEST),
        width < 1024 ? phoneWordsFor(count) : wordsFor(count),
      ]);
    expect.soft(back.cls, `layout shift through the swap, ${where}`).toBe(0);
    expect
      .soft(back.links.length, `contact links read, ${where}`)
      .toBeGreaterThan(0);
    expect
      .soft(moved, `contact links off where a first visit has them, ${where}`)
      .toEqual([]);
    if (LINES_HELD.includes(where))
      expect
        .soft(
          back.since.paragraphLines,
          `the key caption's lines, ${where}: the first visit's`,
        )
        .toBe(first.since.paragraphLines);
    if (width === 320)
      expect
        .soft(back.since.lines, `the crew line's sentence's lines, ${where}`)
        .toBe(1);
    expect.soft(back.errors, `console errors, ${where}`).toEqual([]);
  }
});

// ---------------------------------------------------------------------------------------------
// N8

/** main's markup in an HTML document, from its opening tag to its close. */
const mainOf = (html: string) =>
  html.slice(html.indexOf("<main"), html.indexOf("</main>") + 7);

test(`N8 the server's HTML never depends on storage, and the hook: / as served carries data-merged on main > [data-plan] (the wrapper with data-out), which expands ("a-b" runs) to the records' merged sprints ascending; after a returning visit in Full (theseus:seen ${SEEN_SOME}) wrote theseus:seen, the context holds no cookie, the visit sent no request but GET and HEAD, and a reload's document has main's markup exactly as a cold GET of /. B4.20 (e2e/live-layer.spec.ts) holds the down state against the default server's HTML, unedited`, async ({
  browser,
  request,
}, testInfo) => {
  test.setTimeout(120_000);
  const cold = await (await request.get("/")).text();
  const tag = cold.match(/<div data-plan=""[^>]*>/)?.[0] ?? "";
  const merged = tag.match(/\sdata-merged="([^"]*)"/)?.[1] ?? null;
  note(testInfo, "N8 hook", `${tag.slice(0, 200)}; data-merged "${merged}"`);
  expect
    .soft(/\sdata-out="/.test(tag), "the wrapper carries data-out")
    .toBe(true);
  expect
    .soft(
      expandRuns(merged),
      "data-merged expanded: the records' merged sprints, ascending",
    )
    .toEqual(mergedOf());

  const methods: string[] = [];
  const run = await openModel(browser, { ...DESK, visited: String(SEEN_SOME) });
  run.page.on("request", (r) =>
    methods.push(`${r.method()} ${new URL(r.url()).pathname}`),
  );
  await run.goto();
  await run.waitFor(REST, FIRST);
  await untilHooks(run.page, (h) => h.moment === "done", 15_000);
  const written = await untilSeen(run.page, String(NEWEST));
  const cookies = await run.context.cookies();
  const reload = await run.page.reload();
  const body = (await reload?.text()) ?? "";
  note(
    testInfo,
    "N8 storage",
    `theseus:seen ${written}; ${cookies.length} cookies; requests not GET or HEAD: ${methods.filter((m) => !/^(GET|HEAD) /.test(m)).join(", ") || "none"}; main ${mainOf(body).length} and ${mainOf(cold).length} characters`,
  );
  expect
    .soft(
      cookies.map((c) => c.name),
      "cookies after the visit",
    )
    .toEqual([]);
  expect
    .soft(
      methods.filter((m) => !/^(GET|HEAD) /.test(m)),
      "requests the visit sent but GET and HEAD",
    )
    .toEqual([]);
  expect(mainOf(cold).length, "main in a cold GET of /").toBeGreaterThan(0);
  expect
    .soft(
      mainOf(body) === mainOf(cold),
      "the reload's main equals a cold GET's",
    )
    .toBe(true);
  expect.soft(run.errors, "console errors").toEqual([]);
  await run.close();
});
