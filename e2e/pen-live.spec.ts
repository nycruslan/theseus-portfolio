import { type Browser, expect, type Page } from "@playwright/test";
import {
  type Answer,
  type Crew,
  crewOf,
  STATE_WAIT,
  crewTest as test,
  untilHome,
} from "./crew-feed";
import { FIXTURE_STUDIO, feedOf, toAnswer } from "./crew-live";
import {
  clockAt,
  clockless,
  FACE,
  type FaceWords,
  faceFor,
  faceRead,
  goalSeen,
  inkNear,
  stripRead,
  stripSpeaks,
  titleFor,
} from "./face";
import { layerFor } from "./live-layer";
import { note, pause } from "./model";
import {
  cueRead,
  doorsRead,
  facedHere,
  openRead,
  openWords,
  shownFaces,
  squash,
} from "./open-face";
import { HULL_3D, numbersRead } from "./pen";
import {
  liveMarks,
  openPen,
  PEN_AS,
  type PenLive,
  type PenOptions,
  type Reply,
  type Still,
  servedAsOf,
  stillRead,
} from "./pen-live";
import { MERGED } from "./retros";
import { shiftsFrom, shiftsSince, TITLE, titleMarkup } from "./title";
import { openModel, refuseWebGl } from "./webgl";
import { at } from "./window";

// Sprint 112, Gb: live while you look (.crew/sprint/112/contract.md, checks 1 to 5, written before
// the build, with Atlas's amendments in decisions.md 6 and 7). A visitor reading / while the crew
// works sees the pen's words (Ga's label from 1024 and the crew line below it) change in place
// about every 30 s, and / go back to today's resting words when the run ends.
//
// Since Ha (sprint 118) the words are the plank's face from 1024 and the strip below it
// (.crew/sprint/118/contract.md, check 2: "Gb's poll rewrites the face in place, V1 to V5's
// promises, retargeted; V4 unedited"). The oracle is e2e/face.ts (faceFor over a feed answer), so
// the words a swap must show come from the rule, never from the page. Ga's label and its leader are
// gone, and with them V1's leader reads (.crew/sprint/118/checks.md). The harness is
// e2e/pen-live.ts: B3's harness in Full with WebGL, Playwright's clock paused at rest and stepped a
// 30 s tick at a time, `/api/crew` answered by `page.route` from the feed fixtures (crew-live's
// toAnswer of feedOf), each request stamped with the page's clock.
//
// The hooks are Ga's ([data-pen] and its data-pen state, [data-pen-leader], p[data-crew-line] with
// data-at-work and its aria-hidden dot) and one Gb adds, named by Atlas (decisions.md 6):
// `data-pen-as` on [data-pen], the served answer's asOf in epoch seconds. A polled answer carries
// no asOf (B4.25), so its clock is the browser's on arrival: line 2 after a swap reads the page's
// clock at the answer, HH:MM UTC, as the page stamps its own clock when it calls fetch
// (e2e/pen-live.ts).
//
// The served render is the feed harness's (e2e/crew-feed.ts): B4's kept `home-live` and
// `home-resting` sites, and the suite's own server, which is down.

test.describe.configure({ mode: "default" });
test.skip(
  Boolean(process.env.PLAYWRIGHT_BASE_URL),
  "PLAYWRIGHT_BASE_URL is set: these checks need this checkout's build, served without a feed (the down state) and from copies pointed at the fixture server",
);

const TICK = 30_000;
/** Ten fake minutes of ticks. */
const TEN_MINUTES = 20;
const STALE_MS = 10 * 60_000;
/** From this width the face shows; below it the strip. */
const LABEL_FROM = 1024;
/** Boxes that must not move, to this, px. */
const STILL = 0.5;
/** The pencil row's goal link, which a swap must not take focus from. */
const GOAL = "tr[data-pencil] .rev-goal";
/** Clear of the hull and the plank numbers, as S4 reads it. */
const CLEAR = 4;

// The answers the route gives, each a feed answer the oracle reads (FIXTURE_STUDIO's origin):
// - A, the live fixture as the home-live site serves it: Atlas first at work, three names.
// - B, another agent and another line on the same run: now names Iris, who is at work with Atlas.
// - OPEN, the same run waiting on the owner (health's line; the crew line keeps today's words).
// - RESTING and DOWN, the run over and the feed down: today's words.
const A = () => feedOf("live");
const B = () =>
  feedOf("live", {
    current: {
      now: "Iris is cropping the 1440 frame for the canvas.",
      roles: [
        { role: "lead", state: "working", line: "Briefing Probe on the poll" },
        { role: "engineer", state: "done", line: "Built the label" },
        {
          role: "design-director",
          state: "working",
          line: "Crop the 1440 frame for the canvas",
        },
      ],
    },
  });
const OPEN = () =>
  feedOf("live", {
    current: {
      live: false,
      now: null,
      health: {
        state: "waiting",
        label: "Waiting on the owner",
        line: "The pull request waits for the owner.",
        quote: false,
      },
    },
  });
const RESTING = () => feedOf("resting");
/** Live, with the run's number gone (X7): / tells no run, so it takes the resting site's face. */
const NUMBERLESS = () => feedOf("live", { current: { sprint: null } });

/** The distinct numbers the hull's boxed spans carry, and the number the face shows (X7). */
const boxedRead = (page: Page) =>
  page.evaluate(() => ({
    numbers: [
      ...new Set(
        [...document.querySelectorAll("main > [data-plan] [data-boxed]")].map(
          (el) => (el.textContent ?? "").trim(),
        ),
      ),
    ],
    face:
      document
        .querySelector("main > [data-plan] [data-plank-face]")
        ?.getAttribute("data-plank-n") ?? null,
    // The hull's plank numbers, the pencil's included: whether one of them reads the face's number.
    lettered: [
      ...document.querySelectorAll(
        "main > [data-plan] .plan-view > span.plan-plank",
      ),
    ].map((el) => (el.textContent ?? "").trim()),
  }));
/**
 * The run in progress as production's is during a sprint: unmerged (999, another repository's PR),
 * so its pencil is on the next seat, where the 3D dot rides off the 2D's at 1440 and the rider's
 * offset shows (decisions.md 11, Iris's read: the open leader slanting from x 720 to 710).
 */
const NEXT = { sprint: 999 };
const LIVE_NEXT = () => feedOf("live", { current: NEXT });
const OPEN_NEXT = () =>
  feedOf("live", {
    current: {
      ...NEXT,
      live: false,
      now: null,
      health: {
        state: "waiting",
        label: "Waiting on the owner",
        line: "The pull request waits for the owner.",
        quote: false,
      },
    },
  });
/**
 * Z5 (sprint 120, Hb2): the merge-lag state, the feed still pencilling the newest merged sprint N
 * on its own seat, as on production for minutes after every merge and on every preview (E22's
 * "merged sprint in pencil on its own seat").
 */
const LAG_N = MERGED.at(-1)?.sprint ?? 0;
const LAG = () => feedOf("live", { current: { sprint: LAG_N } });
const routed = (feed: unknown): Reply => ({
  json: toAnswer(feed, FIXTURE_STUDIO),
});
const DOWN: Reply = { json: { version: 1, state: "down", run: null } };
const FAILING: Reply = { status: 500 };

/** The face the oracle says / lays out for `feed`. */
const faceOf = (feed: unknown) => faceFor(feed, FIXTURE_STUDIO);
/** The state / shows for `feed`, by B4b's oracle. */
const homeOf = (feed: unknown) => layerFor(feed, FIXTURE_STUDIO).home;

type Site = { base: string; where: string; face: FaceWords };

const SITES: Record<string, Partial<Answer>> = {
  "home-live": { fixture: "live" },
  "home-resting": { fixture: "resting" },
  "pen-live-next": { fixture: "live", patch: { current: NEXT } },
  "pen-live-lag": { fixture: "live", patch: { current: { sprint: LAG_N } } },
  // Live with nobody at work: every role the live fixture has working, waiting.
  "pen-live-idle": {
    fixture: "live",
    patch: {
      current: {
        roles: [
          { role: "lead", state: "waiting", line: "Briefing Probe" },
          { role: "engineer", state: "done", line: "Built the label" },
          { role: "qa-engineer", state: "waiting", line: "Writes the checks" },
        ],
      },
    },
  },
};

function reach(crew: Crew, name: string) {
  return crew.once(`pen-live ${name}`, async () => {
    const site = await crew.site(name, SITES[name], true);
    const body = crew.feed.body(name);
    const origin = crew.feed.origin;
    const home = await untilHome(
      site.baseURL,
      layerFor(body, origin).home,
      STATE_WAIT,
    );
    return { base: site.baseURL, body, origin, home };
  });
}

/** B4's kept site `name`, asserted to show its state on /. */
async function siteOn(crew: Crew, name: string): Promise<Site> {
  const reached = await reach(crew, name);
  const want = layerFor(reached.body, reached.origin).home;
  expect(
    reached.home.seen,
    `the state / shows on the ${name} site within ${STATE_WAIT} ms`,
  ).toBe(want);
  return {
    base: reached.base,
    where: `the ${name} site`,
    face: faceFor(reached.body, reached.origin),
  };
}

test.beforeAll(async () => {
  const crew = await crewOf();
  for (const name of Object.keys(SITES)) void reach(crew, name);
});

/** The served render's asOf on the page (PEN_AS), ms, or null. */
const domAsOf = (page: Page) =>
  page.evaluate((hook) => {
    const as = document.querySelector("[data-plank-face]")?.getAttribute(hook);
    return as ? Number(as) * 1000 : null;
  }, PEN_AS);

/**
 * Opens / on `base` in Full at `size` with the clock at the served render's asOf plus `age` (now
 * plus `age` where the render carries no PEN_AS: the head before Gb), noting which.
 */
async function openAged(
  browser: Browser,
  base: string,
  age: number,
  options: Omit<PenOptions, "start" | "first"> & { first?: Reply },
) {
  const served = base === "" ? null : await servedAsOf(base);
  const start = (served ?? Date.now()) + age;
  note(
    test.info(),
    "clock",
    `${base || "the default server"}: served ${PEN_AS} ${served === null ? "absent" : new Date(served).toISOString()}, the page's clock from ${new Date(start).toISOString()}`,
  );
  return openPen(browser, `${base}/`, {
    wait: "rest",
    first: routed(A()),
    ...options,
    start,
  });
}

/**
 * The words / shows against the oracle's `face` at `width`: from 1024 the face's state, number, goal
 * and signature as the shown form lays them out (live, at the answer's clock `t`, or any HH:MM where
 * `t` is null: the served render's), the agent's line at the width's cap or none, and only Drawing
 * now in copper; below 1024 the strip's lines and its copper words.
 */
async function wordsTrue(
  page: Page,
  face: FaceWords,
  t: number | null,
  where: string,
  width: number,
) {
  if (width >= LABEL_FROM) {
    const read = await faceRead(page);
    const seen = (hook: string) =>
      read.shownForm === null
        ? undefined
        : read.forms[read.shownForm]?.seen[hook];
    expect.soft(read.count, `one ${FACE} ${where}`).toBe(1);
    expect.soft(read.state, `data-plank-face ${where}`).toBe(face.state);
    expect.soft(read.n, `data-plank-n ${where}`).toBe(face.n);
    expect
      .soft(
        goalSeen(seen("goal"), face.goal),
        `the goal ${where} ("${seen("goal")}")`,
      )
      .toBe(face.goal ?? "");
    if (face.state === "rest") {
      expect.soft(seen("signed"), `the signature ${where}`).toBe(face.signed);
      expect
        .soft(seen("merged"), `how it merged ${where}`)
        // Sprint 124 (La): the column band form hides "signed by his AI crew" (Iris's call,
        // .crew/sprint/124/interface.md), so the oracle reads the band's form (e2e/face.ts).
        .toBe(face.mergedAt(width, read.bandForm));
    } else {
      if (t !== null)
        expect
          .soft(
            seen("signed"),
            `the signature ${where}, at the answer's clock ${Number.isFinite(t) ? new Date(t).toISOString() : "(no answer)"}`,
          )
          .toBe(
            Number.isFinite(t)
              ? clockAt(face.signed, t)
              : "(no answer to date it)",
          );
      else
        expect
          .soft(seen("signed"), `the signature ${where}`)
          .toMatch(clockless(face.signed));
      expect
        .soft(seen("line"), `the agent's line ${where}`)
        .toBe(face.lineAt(width) ?? "");
    }
    expect
      .soft(
        read.chars
          .filter((c) => c.copper)
          .map((c) => c.ch)
          .join("")
          .trim() || null,
        `the copper words ${where}`,
      )
      .toBe(face.copper);
    // Decision 13: the strip the poll writes says the face's words to a screen reader from 1024.
    expect
      .soft(
        stripSpeaks(await stripRead(page), read, face),
        `what the strip says to a screen reader ${where}`,
      )
      .toEqual([]);
  } else {
    const strip = await stripRead(page);
    expect.soft(strip.count, `one strip ${where}`).toBe(1);
    expect.soft(strip.n?.text, `the strip's number ${where}`).toBe(face.n);
    expect
      .soft(strip.number, `the words around the strip's number ${where}`)
      .toEqual(SAID_NUMBER);
    expect
      .soft(strip.lines.length, `the strip's lines ${where}`)
      .toBe(face.strip.length);
    for (const [k, w] of face.strip.entries())
      if (typeof w === "string")
        expect.soft(strip.lines[k], `strip line ${k + 1} ${where}`).toBe(w);
      else
        expect
          .soft(strip.lines[k] ?? "", `strip line ${k + 1} ${where}`)
          .toMatch(w);
    expect
      .soft(strip.copperWords || null, `the strip's copper words ${where}`)
      .toBe(face.copper);
  }
}

/** The strip's number said "Sprint <n>. ", the words outside it and visually hidden (decision 13). */
const SAID_NUMBER = {
  before: "Sprint ",
  after: ". ",
  beforeHidden: true,
  afterHidden: true,
};

/** The face's and the strip's words as served: what V2 holds the ends to. */
async function restRead(page: Page) {
  const face = await faceRead(page);
  const strip = await stripRead(page);
  return {
    number: strip.number,
    state: face.state,
    n: face.n,
    forms: Object.fromEntries(
      Object.entries(face.forms).map(([name, form]) => [name, form.dom]),
    ),
    strip: strip.lines,
  };
}

/** The newest request's clock: the answer the page shows. */
const lastAsked = (live: PenLive) => live.asked.at(-1)?.t ?? Number.NaN;

/** Steps the clock with the route answering `reply`; the requests it drew. */
async function swapTo(live: PenLive, reply: Reply) {
  live.answer(reply);
  return live.tick(TICK);
}

/**
 * V1's reads after a swap to open from 1024, taken as the swap leaves the page: no live marks left
 * and nothing in copper on the face (open is never copper, B4.17). Ga's leader rules went with the
 * leader (.crew/sprint/118/checks.md).
 */
async function openTrue(live: PenLive, where: string) {
  expect
    .soft(
      await liveMarks(live.page),
      `[data-drawing] and the key's li[data-pencil] ${where} (copper means live only)`,
    )
    .toEqual({ drawing: 0, keyPencil: 0 });
  const read = await faceRead(live.page);
  expect.soft(read.leader, `[data-pen-leader]s ${where}`).toBe(0);
  expect
    .soft(
      read.chars.filter((c) => c.copper).length,
      `copper characters on the face ${where}`,
    )
    .toBe(0);
}

// ---------------------------------------------------------------------------------------------

test("V1 the swap: on the live site in Full at 1440 x 900, served A (the live fixture) with /api/crew answering B (another agent at work, another line), within one 30 s tick the face ([data-plank-face], since Ha) lays out the oracle's words for B, its signature at the answer's clock (the page's clock when it asked, HH:MM UTC); then answered open, open's words (His AI crew · HH:MM UTC, health's line, nothing in copper), on the live fixture's seat and on the next seat, a run in progress's, and no [data-drawing] or [data-ship-key] li[data-pencil] or [data-pen-leader] left (decisions.md 11); at 390 x 664 the strip's lines change to B's with Drawing now in copper, and open gives open's strip without it; and (X7, sprint 119) answered live on the fixture's run, then live without a run number, then live on it again, then resting, after each answer at most one number on the hull carries data-boxed, the one the face shows: exactly it where a hull number reads it, none where none does (decisions.md 21); and (Z5, sprint 120) on a site whose feed pencils N, the newest merged sprint, on its own seat, at 1440 x 900 and 390 x 664: as served (Off, WebGL refused) N keeps its face among rule 1's newest, /#N opens it with its record's words and every door goes to #N; in Full at 390 x 664, once the feed answers the next run (N+1), the door's cue reads Open N beside N+1 (decision 9); once answered resting, the closed face and the strip are N's rest face, the one boxed hull number is N, every door still goes to #N, and Enter on the shown door opens N's face", async ({
  browser,
  crew,
}) => {
  test.setTimeout(540_000);
  const live = await siteOn(crew, "home-live");
  for (const [width, height] of [
    [1440, 900],
    [390, 664],
  ] as const) {
    const where = `at ${at(width, height)} in Full on ${live.where}`;
    const page = await openAged(browser, live.base, TICK, { width, height });
    try {
      await wordsTrue(page.page, live.face, null, `served, ${where}`, width);
      const served = await liveMarks(page.page);
      if (width >= LABEL_FROM)
        expect
          .soft(
            served.drawing > 0 && served.keyPencil > 0,
            `the live marks on the served live render ${where} (so leaving live has them to remove): ${JSON.stringify(served)}`,
          )
          .toBe(true);
      const b = B();
      const asked = await swapTo(page, routed(b));
      expect.soft(asked, `requests in the first 30 s tick ${where}`).toBe(1);
      await wordsTrue(
        page.page,
        faceOf(b),
        lastAsked(page),
        `after B ${where}`,
        width,
      );
      const open = OPEN();
      expect(homeOf(open), "OPEN reads open by Ga's rule").toBe("open");
      // Stopped at the request, so nothing runs a frame after the swap lands.
      page.answer(routed(open));
      await page.tickToAsk();
      await wordsTrue(
        page.page,
        faceOf(open),
        lastAsked(page),
        `after open ${where}`,
        width,
      );
      if (width >= LABEL_FROM) await openTrue(page, `after open ${where}`);
      expect.soft(page.run.errors, `console errors ${where}`).toEqual([]);
    } finally {
      await page.close();
    }
  }
  // X7 (sprint 119, .crew/sprint/119/contract.md; Lens's nit at lib/model/pen-live.ts:442): the
  // face's number is the one boxed hull number through every answer, a run that loses its number
  // and gets it back included.
  {
    const where = `at 1440 x 900 in Full on ${live.where}`;
    const page = await openAged(browser, live.base, TICK, {
      width: 1440,
      height: 900,
    });
    try {
      const sequence = [
        ["live on the fixture's run", A()],
        ["live without a run number", NUMBERLESS()],
        ["live on the fixture's run again", A()],
        ["resting", RESTING()],
      ] as const;
      for (const [what, feed] of sequence) {
        await swapTo(page, routed(feed));
        const boxed = await boxedRead(page.page);
        // The contract's words, at most one number boxed, the one the face shows, read in two
        // branches (decisions.md 21): where a hull number reads the face's number, exactly that one
        // is boxed, as before (while live the face is the pencil's, and its own number is the one
        // boxed, as S2 holds); where none does, none is boxed. The second comes when the pencil's
        // run sits on the seat of the face's plank, so the face's number is lettered nowhere, which
        // the 22-seat order brings round every 22 merges (the close-out's 119 on 3.0, under the live
        // fixture's 31).
        const lettered =
          boxed.face !== null && boxed.lettered.includes(boxed.face);
        note(
          test.info(),
          "X7 branch",
          `after ${what}: face ${boxed.face}, ${lettered ? "lettered on the hull: exactly it boxed" : "not lettered on the hull (the pencil holds its seat): none boxed"}; boxed ${JSON.stringify(boxed.numbers)}`,
        );
        expect
          .soft(
            boxed.numbers.length,
            `hull numbers boxed after ${what}, ${where} (at most one)`,
          )
          .toBeLessThanOrEqual(1);
        expect
          .soft(
            boxed.numbers,
            `the boxed hull numbers after ${what}, ${where} (face ${boxed.face}, ${lettered ? "lettered" : "not lettered"} on the hull)`,
          )
          .toEqual(lettered && boxed.face !== null ? [boxed.face] : []);
      }
    } finally {
      await page.close();
    }
  }
  // Z5 (sprint 120, Hb2; Lens's door nit and sprint 119's decision 22): while the feed pencils N,
  // the newest merged sprint, on its own seat, N keeps its face (rule 1), /#N opens it with its
  // record's words, every door goes to #N and the faces are the newest by rule 1, N among them; once
  // the feed answers resting the closed face and the strip are N's rest face, exactly one hull
  // number is boxed, N, every door still goes to #N, and Enter on the shown one opens N's face.
  {
    const lag = await siteOn(crew, "pen-live-lag");
    for (const [width, height] of [
      [1440, 900],
      [390, 664],
    ] as const) {
      const where = `at ${at(width, height)} on ${lag.where} (${LAG_N} in pencil on its own seat)`;
      // As served: Off with WebGL refused, the server's render.
      const off = await openModel(browser, {
        width,
        height,
        refuse: true,
        stored: "off",
      });
      try {
        await off.page.goto(`${lag.base}/`);
        const { faced, d } = await facedHere(off.page);
        const served = await openRead(off.page);
        expect
          .soft(
            {
              faces: served.faces.map((f) => Number(f.n)).sort((a, b) => a - b),
              last: faced.at(-1),
              d,
            },
            `the faces as served (rule 1 with the pencil's own sprint aboard), Off, ${where}`,
          )
          .toEqual({ faces: faced, last: LAG_N, d: LAG_N });
        const doors = await doorsRead(off.page);
        expect
          .soft(
            [
              doors.doors.length > 0,
              doors.doors
                .filter((x) => x.href !== `#${LAG_N}`)
                .map((x) => x.href),
            ],
            `the doors as served all go to #${LAG_N}, Off, ${where}`,
          )
          .toEqual([true, []]);
        await off.page.goto("about:blank");
        await off.page.goto(`${lag.base}/#${LAG_N}`);
        const open = await openRead(off.page);
        const words = openWords(LAG_N);
        const face = open.faces.find((f) => f.n === String(LAG_N));
        expect
          .soft(
            {
              shown: shownFaces(open),
              missing: [
                words?.n ?? "(no record)",
                words?.goal ?? "",
                ...(words?.cells ?? []),
                words?.how ?? "",
                ...(words?.wrong ? [words.wrong] : []),
              ].filter((piece) => !squash(face?.text ?? "").includes(piece)),
            },
            `/#${LAG_N}, Off, ${where}`,
          )
          .toEqual({ shown: [String(LAG_N)], missing: [] });
      } finally {
        await off.close();
      }
      // In Full through V1's answers: served live on N, then answered resting.
      const page = await openAged(browser, lag.base, TICK, {
        width,
        height,
        first: routed(LAG()),
      });
      try {
        const before = await doorsRead(page.page);
        expect
          .soft(
            before.doors
              .filter((x) => x.href !== `#${LAG_N}`)
              .map((x) => x.href),
            `doors not to #${LAG_N} as served, Full, ${where}`,
          )
          .toEqual([]);
        // Lens's nit (decision 9): a merge-lag page left open into the next run, the feed now
        // answering live on N+1, shows N+1 in pencil, and the door, still to N, says "Open N"
        // beside it, never the bare "Open" that names the strip's own number. Below 1024, where the
        // cue shows.
        if (width < LABEL_FROM) {
          await swapTo(
            page,
            routed(feedOf("live", { current: { sprint: LAG_N + 1 } })),
          );
          const cue = await cueRead(page.page);
          expect
            .soft(
              {
                cue: cue?.cue,
                doors: (await doorsRead(page.page)).doors.map((x) => x.href),
              },
              `the cue once the feed answers the next run (${LAG_N + 1}), Full, ${where}`,
            )
            .toMatchObject({ cue: `Open ${LAG_N}` });
          expect
            .soft(
              (await doorsRead(page.page)).doors
                .filter((x) => x.href !== `#${LAG_N}`)
                .map((x) => x.href),
              `doors not to #${LAG_N} during the next run, Full, ${where}`,
            )
            .toEqual([]);
        }
        const resting = RESTING();
        await swapTo(page, routed(resting));
        await wordsTrue(
          page.page,
          faceOf(resting),
          null,
          `after resting, Full, ${where}`,
          width,
        );
        const boxed = await boxedRead(page.page);
        expect
          .soft(
            { face: boxed.face, boxed: boxed.numbers },
            `the rest face and the boxed hull numbers after resting, Full, ${where}`,
          )
          .toEqual({ face: String(LAG_N), boxed: [String(LAG_N)] });
        const after = await doorsRead(page.page);
        expect
          .soft(
            [
              after.doors.length > 0,
              after.doors
                .filter((x) => x.href !== `#${LAG_N}`)
                .map((x) => x.href),
            ],
            `the doors after resting all go to #${LAG_N}, Full, ${where}`,
          )
          .toEqual([true, []]);
        await page.page.evaluate(() => {
          const door = [...document.querySelectorAll("main a[href]")].find(
            (a) =>
              /^#\d+$/.test(a.getAttribute("href") ?? "") &&
              a.getClientRects().length > 0 &&
              !a.closest(
                '[data-open-face], [data-plan], [data-model], [aria-hidden="true"]',
              ),
          ) as HTMLElement | undefined;
          door?.focus({ focusVisible: true } as FocusOptions);
        });
        await page.page.keyboard.press("Enter");
        let shown: string[] = [];
        for (let k = 0; k < 20 && shown.length === 0; k++) {
          shown = shownFaces(await openRead(page.page));
          if (shown.length === 0) await pause(50);
        }
        expect
          .soft(shown, `Enter on the shown door after resting, Full, ${where}`)
          .toEqual([String(LAG_N)]);
        expect
          .soft(page.run.errors, `console errors, Full, ${where}`)
          .toEqual([]);
      } finally {
        await page.close();
      }
    }
  }
  // The open swap on the seat a run in progress takes (decisions.md 11): from the next-seat site served
  // live, where Full's leader stands upright over the settled 3D, answered open with the clock
  // stopped at the request.
  {
    const prod = await siteOn(crew, "pen-live-next");
    const where = `at 1440 x 900 in Full on ${prod.where}`;
    const page = await openAged(browser, prod.base, TICK, {
      width: 1440,
      height: 900,
      first: routed(LIVE_NEXT()),
    });
    try {
      const open = OPEN_NEXT();
      expect(homeOf(open), "OPEN_NEXT reads open by Ga's rule").toBe("open");
      page.answer(routed(open));
      await page.tickToAsk();
      await wordsTrue(
        page.page,
        faceOf(open),
        lastAsked(page),
        `after open ${where}`,
        1440,
      );
      await openTrue(page, `after open ${where}`);
    } finally {
      await page.close();
    }
  }
});

test("V2 the ends: on the live site in Full at 1440 x 900, answered resting, then down, then (a third visit) failing with 500 until the served answer is 10 minutes older than the page's clock, / takes the resting site's face and strip (data-plank-face rest, the newest merged plank's words in both forms, the strip's lines as the resting site serves them; no [data-drawing] or [data-ship-key] li[data-pencil], as the resting site, decisions.md 11), keeps A's live face through every failed tick before the stale rule, and asks /api/crew no more in the 10 fake minutes after", async ({
  browser,
  page: plain,
  crew,
}) => {
  test.setTimeout(420_000);
  const live = await siteOn(crew, "home-live");
  const resting = await siteOn(crew, "home-resting");
  const width = 1440;
  const height = 900;
  await plain.setViewportSize({ width, height });
  await plain.context().addInitScript(refuseWebGl);
  await plain.goto(`${resting.base}/`);
  const reference = await restRead(plain);
  expect(reference.state, `${FACE} on ${resting.where}`).toBe("rest");
  // The rest strip the poll writes (restHtml) is held to this one, which says its number too.
  expect
    .soft(
      reference.number,
      `the words around the strip's number on ${resting.where}`,
    )
    .toEqual(SAID_NUMBER);
  const restingMarks = await liveMarks(plain);
  expect
    .soft(restingMarks, `the live marks on ${resting.where}`)
    .toEqual({ drawing: 0, keyPencil: 0 });
  const restingRead = async (page: Page, where: string) => {
    expect
      .soft(
        await liveMarks(page),
        `[data-drawing] and the key's li[data-pencil] ${where}, against ${resting.where}'s (decisions.md 11)`,
      )
      .toEqual(restingMarks);
    expect
      .soft(
        await restRead(page),
        `the face and the strip's words ${where}, against ${resting.where}'s`,
      )
      .toEqual(reference);
  };

  for (const [name, reply, feed] of [
    ["resting", routed(RESTING()), RESTING()],
    ["down", DOWN, null],
  ] as const) {
    const where = `answered ${name}, at ${at(width, height)} in Full on ${live.where}`;
    const page = await openAged(browser, live.base, TICK, { width, height });
    try {
      const served = await liveMarks(page.page);
      expect
        .soft(
          served.drawing > 0 && served.keyPencil > 0,
          `the live marks on the served live render ${where}: ${JSON.stringify(served)}`,
        )
        .toBe(true);
      await swapTo(page, reply);
      expect
        .soft(page.asked.length, `requests by the first tick ${where}`)
        .toBe(1);
      await wordsTrue(page.page, faceOf(feed), null, where, width);
      await restingRead(page.page, where);
      page.mark();
      const after = await page.quiet(TEN_MINUTES);
      expect
        .soft(after, `requests in the 10 fake minutes after it ${where}`)
        .toBe(0);
    } finally {
      await page.close();
    }
  }

  // Stale: no told answer after the served one, every poll failing.
  const where = `failing, at ${at(width, height)} in Full on ${live.where}`;
  const page = await openAged(browser, live.base, TICK, {
    width,
    height,
    first: FAILING,
  });
  try {
    const served = await domAsOf(page.page);
    expect
      .soft(served, `${FACE}'s ${PEN_AS} on the served live render ${where}`)
      .not.toBeNull();
    const asOf = served ?? (await page.now()) - TICK;
    const steps: { t: number; label: number; asked: number }[] = [];
    let endedAt: number | null = null;
    for (let i = 0; i < TEN_MINUTES + 4 && endedAt === null; i++) {
      const asked = await page.tick(TICK);
      const t = await page.now();
      const label = (await faceRead(page.page)).state === "live" ? 1 : 0;
      steps.push({ t: t - asOf, label, asked });
      if (label === 0) endedAt = t;
    }
    note(
      test.info(),
      "V2 stale",
      steps
        .map((s) => `${s.t / 1000}s: ${s.label} label, ${s.asked} asked`)
        .join("; "),
    );
    expect
      .soft(
        steps.filter((s) => s.t <= STALE_MS - 1000 && s.label !== 1),
        `ticks before the served answer is 10 minutes old without A's live face ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        steps.filter((s) => s.t <= STALE_MS - 1000 && s.asked < 1),
        `ticks before the stale rule that asked nothing ${where} (a failed request counts as no change: the next tick asks)`,
      )
      .toEqual([]);
    expect
      .soft(
        endedAt !== null && endedAt - asOf <= STALE_MS + TICK + 1000,
        `today's words by one tick past 10 minutes after the served asOf ${where} (ended ${endedAt === null ? "never" : `${(endedAt - asOf) / 1000} s`} after it)`,
      )
      .toBe(true);
    await restingRead(page.page, where);
    page.mark();
    expect
      .soft(
        await page.quiet(TEN_MINUTES),
        `requests in the 10 fake minutes after the stale rule ${where}`,
      )
      .toBe(0);
  } finally {
    await page.close();
  }
});

/** A site's title markup as the server renders it: scripts off, so nothing rewrites it. */
async function servedTitle(browser: Browser, base: string) {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(`${base}/`);
    return await titleMarkup(page);
  } finally {
    await context.close();
  }
}

test("VA2 the swap writes the server's markup (sprint 132, Va): in Full at 1440 x 900 and 768 x 1024, through V1's sequence (served A on the live site, answered B, then open, then the next run, 999, then resting) and V2's (served live, answered resting; answered down; failing with 500 until the served answer is 10 minutes old), after each answer the title's markup ([data-title], comments aside) equals what the server renders for that state (the live site's for A, B and open, the pen-live-next site's for 999, the resting site's for resting, down and stale) and its words are e2e/face.ts titleFor's for the answer; and each swap shifts nothing (CLS 0). A swap's frames are V5's to read", async ({
  browser,
  crew,
}) => {
  test.setTimeout(600_000);
  const live = await siteOn(crew, "home-live");
  const resting = await siteOn(crew, "home-resting");
  const next = await siteOn(crew, "pen-live-next");
  const served = {
    live: await servedTitle(browser, live.base),
    resting: await servedTitle(browser, resting.base),
    next: await servedTitle(browser, next.base),
  };
  expect
    .soft(served.live, `the title as ${live.where} serves it`)
    .not.toBeNull();
  expect
    .soft(served.resting, `the title as ${resting.where} serves it`)
    .not.toBeNull();
  expect
    .soft(served.next, `the title as ${next.where} serves it`)
    .not.toBeNull();
  const words = (page: Page) =>
    page.evaluate(
      (sel) =>
        (document.querySelector(sel)?.textContent ?? "")
          .replace(/\s+/g, " ")
          .trim() || null,
      TITLE,
    );
  const holds = async (
    page: Page,
    feed: unknown,
    want: string | null,
    where: string,
  ) => {
    expect
      .soft(await titleMarkup(page), `the title's markup ${where}`)
      .toBe(want);
    expect
      .soft(await words(page), `the title's words ${where}`)
      .toBe(titleFor(feed, FIXTURE_STUDIO)?.text ?? null);
    expect.soft(await shiftsSince(page), `layout shift ${where}`).toBe(0);
  };
  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
  ] as const) {
    // V1's sequence.
    {
      const where = `at ${at(width, height)} in Full on ${live.where}`;
      const page = await openAged(browser, live.base, TICK, { width, height });
      try {
        await holds(page.page, A(), served.live, `served A, ${where}`);
        await shiftsFrom(page.page);
        for (const [name, feed, want] of [
          // The next run before resting: a resting answer ends the poll (V2), so nothing after it
          // is asked (CI on 153c70c).
          ["B", B(), served.live],
          ["open", OPEN(), served.live],
          ["the next run", LIVE_NEXT(), served.next],
          ["resting", RESTING(), served.resting],
        ] as const) {
          page.answer(routed(feed));
          await page.tickToAsk();
          await page.settle(1000);
          await holds(page.page, feed, want, `answered ${name}, ${where}`);
        }
      } finally {
        await page.close();
      }
    }
    // V2's ends.
    for (const [name, reply, feed] of [
      ["resting", routed(RESTING()), RESTING()],
      ["down", DOWN, null],
    ] as const) {
      const where = `answered ${name}, at ${at(width, height)} in Full on ${live.where}`;
      const page = await openAged(browser, live.base, TICK, { width, height });
      try {
        await shiftsFrom(page.page);
        await swapTo(page, reply);
        await page.settle(1000);
        await holds(page.page, feed, served.resting, where);
      } finally {
        await page.close();
      }
    }
    const where = `failing until stale, at ${at(width, height)} in Full on ${live.where}`;
    const page = await openAged(browser, live.base, TICK, {
      width,
      height,
      first: FAILING,
    });
    try {
      await shiftsFrom(page.page);
      for (let i = 0; i < TEN_MINUTES + 4; i++) {
        await page.tick(TICK);
        if ((await faceRead(page.page)).state !== "live") break;
      }
      await page.settle(1000);
      await holds(page.page, null, served.resting, where);
    } finally {
      await page.close();
    }
  }
});

test("V3 the old render: in Full at 1440 x 900, on the suite's own server (down) with /api/crew answering live, the first request goes at load and the live face shows within 2 s of the chunk's mount (by the page's clock), its shown form inside [data-plan] with no leader; on the live site with the served asOf (data-pen-as on the face) 5 minutes before the page's clock, a request at load; 30 s before it, none until the first 30 s tick, then one; live with nobody at work (the pencil's face naming nobody, the live marks drawn) 5 minutes old, a failed load ask keeps the marks and the next tick asks again", async ({
  browser,
  crew,
}) => {
  test.setTimeout(300_000);
  const live = await siteOn(crew, "home-live");
  const width = 1440;
  const height = 900;

  // Down: the prerender after a quiet spell.
  {
    const where = `on the default server (down), answered live, at ${at(width, height)} in Full`;
    const a = A();
    const page = await openAged(browser, "", 0, { width, height });
    try {
      const seen = await page.seen();
      const first = page.asked[0]?.t ?? null;
      note(
        test.info(),
        "V3 down",
        `mount ${seen.mount}, first request ${first}, label ${seen.label} (page clock, ms)`,
      );
      expect(seen.mount, `the chunk's mount ${where}`).not.toBeNull();
      expect
        .soft(
          first !== null && first - (seen.mount ?? 0) <= 2000,
          `a request at load ${where}: ${first === null ? "none" : `${first - (seen.mount ?? 0)} ms after the mount`}`,
        )
        .toBe(true);
      expect
        .soft(
          seen.label !== null && seen.label - (seen.mount ?? 0) <= 2000,
          `the live face within 2 s of the mount ${where}: ${seen.label === null ? "never" : `${seen.label - (seen.mount ?? 0)} ms`}`,
        )
        .toBe(true);
      await wordsTrue(page.page, faceOf(a), first, where, width);
      const face = await faceRead(page.page);
      expect
        .soft(
          face.shownBox !== null &&
            face.plan !== null &&
            face.shownBox.left >= face.plan.left - 0.5 &&
            face.shownBox.top >= face.plan.top - 0.5 &&
            face.shownBox.right <= face.plan.right + 0.5 &&
            face.shownBox.bottom <= face.plan.bottom + 0.5,
          `the face's shown form inside [data-plan] ${where}: ${JSON.stringify(face.shownBox)} in ${JSON.stringify(face.plan)}`,
        )
        .toBe(true);
      expect
        .soft(
          face.leader,
          `[data-pen-leader]s ${where} (the swap changes no drawing)`,
        )
        .toBe(0);
    } finally {
      await page.close();
    }
  }

  // Live, 5 minutes old: asks at load. 30 s old: waits for the tick.
  for (const age of [5 * 60_000, TICK]) {
    const where = `on ${live.where}, the served asOf ${age / 1000} s before the page's clock, at ${at(width, height)} in Full`;
    const page = await openAged(browser, live.base, age, { width, height });
    try {
      expect
        .soft(
          await domAsOf(page.page),
          `${FACE}'s ${PEN_AS} on the served live render ${where}`,
        )
        .not.toBeNull();
      const seen = await page.seen();
      const now = await page.now();
      expect(seen.mount, `the chunk's mount ${where}`).not.toBeNull();
      const atLoad = page.asked.filter(
        (r) => r.t - (seen.mount ?? 0) <= 2000,
      ).length;
      if (age > 60_000) {
        expect.soft(atLoad, `requests at load ${where}`).toBe(1);
      } else {
        expect(
          now - (seen.mount ?? now),
          `the page's clock since the mount at rest ${where} (under the 30 s tick, so the read holds)`,
        ).toBeLessThan(TICK);
        expect.soft(page.asked.length, `requests at load ${where}`).toBe(0);
        expect
          .soft(
            await page.tick(TICK),
            `requests in the first 30 s tick ${where}`,
          )
          .toBe(1);
      }
    } finally {
      await page.close();
    }
  }

  // Live with nobody at work: the pencil's face with nobody named (Ha's words; Ga's had no label)
  // and the live marks drawn. Its load ask failing is no change (Lens on e85e347): the marks and the
  // face stay and the next tick asks again. Ga's idle render had no words, so no served clock, and
  // asked at load whatever its age; Ha's face names nobody at the answer's clock (word rule 3), so
  // it carries data-pen-as and a fresh one waits a tick, as above. The page's clock is 5 minutes
  // past it, so the load ask this reads still goes.
  {
    const idle = await siteOn(crew, "pen-live-idle");
    const where = `on ${idle.where} (live, nobody at work, 5 minutes old), its load ask failing, at ${at(width, height)} in Full`;
    const page = await openAged(browser, idle.base, 5 * 60_000, {
      width,
      height,
      first: FAILING,
    });
    try {
      await wordsTrue(page.page, idle.face, null, where, width);
      const marks = await liveMarks(page.page);
      expect
        .soft(
          marks.drawing > 0 && marks.keyPencil > 0,
          `the live marks after the failed load ask ${where}: ${JSON.stringify(marks)}`,
        )
        .toBe(true);
      expect.soft(page.asked.length, `requests at load ${where}`).toBe(1);
      expect
        .soft(await page.tick(TICK), `requests at the next 30 s tick ${where}`)
        .toBe(1);
      expect
        .soft(
          await liveMarks(page.page),
          `the live marks after the tick's failed ask too ${where}`,
        )
        .toEqual(marks);
    } finally {
      await page.close();
    }
  }
});

test("V4 nobody else asks: on the live site with /api/crew answering live and the served answer 5 minutes old, no request to /api/crew in 10 fake minutes from / in Off, Calm, reduced motion (Calm), with WebGL refused, in forced colours, or in Full in a hidden tab, which asks once at once when shown; none from the chunk on /log in Full, and on /crew in Full the requests are /crew's own (one at load, then one a 30 s tick, never two within 29.5 s)", async ({
  browser,
  crew,
}) => {
  test.setTimeout(480_000);
  const live = await siteOn(crew, "home-live");
  const size = { width: 1440, height: 900 };
  const quiet: [string, Omit<PenOptions, "start" | "first">][] = [
    ["Off", { ...size, stored: "off", wait: "load" }],
    ["Calm", { ...size, stored: "calm", wait: "rest" }],
    ["reduced motion", { ...size, reducedMotion: "reduce", wait: "rest" }],
    ["WebGL refused", { ...size, refuse: true, wait: "load" }],
    ["forced colours", { ...size, forcedColors: "active", wait: "load" }],
  ];
  for (const [name, options] of quiet) {
    const where = `on / in ${name}, ${live.where}`;
    const page = await openAged(browser, live.base, 5 * 60_000, options);
    try {
      await page.quiet(TEN_MINUTES);
      expect
        .soft(
          page.asked.length,
          `requests to /api/crew in 10 fake minutes ${where}`,
        )
        .toBe(0);
    } finally {
      await page.close();
    }
  }

  {
    const where = `on / in Full in a hidden tab, ${live.where}`;
    const page = await openAged(browser, live.base, 5 * 60_000, {
      ...size,
      hidden: true,
      wait: "mount",
    });
    try {
      const mounted = (await page.seen()).mount;
      expect(mounted, `the chunk's mount ${where}`).not.toBeNull();
      await page.quiet(TEN_MINUTES);
      expect
        .soft(page.asked.length, `requests in 10 fake minutes hidden ${where}`)
        .toBe(0);
      await page.visibility("visible");
      const atOnce = await page.settle(1500);
      // "At once": with the clock paused, a request on a zero-delay timer is allowed 1 s of it.
      const total = atOnce + (atOnce === 0 ? await page.tick(1000) : 0);
      expect.soft(total, `requests at once when shown ${where}`).toBe(1);
    } finally {
      await page.close();
    }
  }

  for (const path of ["/log", "/crew"]) {
    const where = `on ${path} in Full, ${live.where}`;
    const page = await openPen(browser, `${live.base}${path}`, {
      ...size,
      start: Date.now(),
      first: routed(A()),
      wait: "rest",
    });
    try {
      // /crew's own poller asks each tick: step it as crew-live does. /log must stay silent.
      if (path === "/crew") await page.ticks(TEN_MINUTES);
      else await page.quiet(TEN_MINUTES);
      const times = page.asked.map((r) => r.t);
      note(
        test.info(),
        `V4 ${path}`,
        `${times.length} requests at ${times.map((t) => (t - (times[0] ?? 0)) / 1000).join(", ")} s`,
      );
      if (path === "/log")
        expect.soft(times.length, `requests to /api/crew ${where}`).toBe(0);
      else {
        expect
          .soft(times.length, `/crew's own requests ${where}`)
          .toBeGreaterThanOrEqual(TEN_MINUTES);
        expect
          .soft(
            times.slice(1).filter((t, i) => t - (times[i] ?? 0) < 29_500),
            `requests less than 29.5 s after the one before ${where} (a second asker)`,
          )
          .toEqual([]);
      }
    } finally {
      await page.close();
    }
  }
});

/** The ticks the 3D drew, `[data-model]`'s data-marks (Gc's hook; null before Gc). */
const ticksDrawn = (page: Page) =>
  page.evaluate(
    () =>
      document.querySelector("[data-model]")?.getAttribute("data-marks") ??
      null,
  );

/** What moved from `before` to `after`: each box off by more than STILL, by name. */
function moved(before: Still, after: Still) {
  const out: string[] = [];
  const names = new Set([
    ...Object.keys(before.boxes),
    ...Object.keys(after.boxes),
  ]);
  for (const name of names) {
    const a = before.boxes[name];
    const b = after.boxes[name];
    if (
      !a ||
      !b ||
      a.some((v, i) => Math.abs(v - (b[i] ?? Number.NaN)) > STILL)
    )
      out.push(`${name}: ${JSON.stringify(a)} to ${JSON.stringify(b)}`);
  }
  return out;
}

/**
 * One swap read for V5: the page at rest before it, then `swap()` (none: the swap was the load's);
 * CLS, the canvas's frames (a swap at a tick), every box above the band and every contact link
 * against `first` (the page as it loaded, or the down server's layout for the load's swap);
 * the words must be the oracle's (else nothing swapped and nothing was read); from 1024 with a
 * live face, S4's reads: no plank number's glyphs within 4 px of the face's ink, and no pixel the
 * canvas paints within 4 px.
 */
async function swapStill(
  live: PenLive,
  first: Still,
  face: FaceWords,
  swap: (() => Promise<unknown>) | null,
  where: string,
  width: number,
  focused: string | null = null,
) {
  const before = await stillRead(live.page);
  const ticksBefore = await ticksDrawn(live.page);
  await swap?.();
  // Read first: the fit reads below hide the page (visibility), which would blur it themselves.
  if (focused)
    expect
      .soft(
        await live.page.evaluate(
          (goal) =>
            document.activeElement?.matches(goal) === true &&
            document.activeElement.isConnected,
          focused,
        ),
        `focus on ${focused} through the swap, ${where} (now ${await live.page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80) ?? "none")})`,
      )
      .toBe(true);
  const after = await stillRead(live.page);
  await wordsTrue(live.page, face, null, `swapped, ${where}`, width);
  expect
    .soft(after.cls - first.cls, `layout shift through the swap ${where}`)
    .toBe(0);
  // Since Gc (sprint 113) a swap that changes the tally draws its one frame (open to resting takes
  // the ticks away, .crew/sprint/113/contract.md check 3); a swap of words alone still draws none.
  const ticksAfter = await ticksDrawn(live.page);
  if (swap)
    expect
      .soft(
        after.frames - before.frames,
        `WebGL frames the swap drew ${where} (data-marks ${ticksBefore} to ${ticksAfter}: one frame where the tally changed, none where only the words did)`,
      )
      .toBe(ticksBefore === ticksAfter ? 0 : 1);
  expect
    .soft(
      moved(first, after),
      `boxes above the band and contact links that moved ${where}`,
    )
    .toEqual([]);
  if (width >= LABEL_FROM && face.state === "live") {
    const read = await faceRead(live.page);
    const near = (await numbersRead(live.page))
      .filter((n) =>
        read.rects.some(
          (r) =>
            Math.hypot(
              Math.max(0, r.left - n.right, n.left - r.right),
              Math.max(0, r.top - n.bottom, n.top - r.bottom),
            ) < CLEAR,
        ),
      )
      .map((n) => n.text);
    expect
      .soft(near, `plank numbers within ${CLEAR} px of the face's ink ${where}`)
      .toEqual([]);
    const hull = await inkNear(live.page, read.rects, CLEAR, HULL_3D);
    expect
      .soft(
        hull.pixels,
        `pixels the canvas paints within ${CLEAR} px of the face's ink ${where} (first at ${JSON.stringify(hull.first)})`,
      )
      .toBe(0);
  }
}

for (const [width, height] of [
  [1440, 900],
  [1366, 625],
  [1024, 768],
  [390, 664],
] as const) {
  test(`V5 nothing moves, at ${at(width, height)}: in Full through every swap of V1 to V3 (the live site's A to B, to open and to resting at the 30 s ticks; the default server's down render to live at its load request), CLS stays 0 (from load, for the load's swap), the canvas draws no frame for a tick's swap of words alone and one where the swap changes the tally's ticks (data-marks; Gc, sprint 113), every box above the band and every contact link stays where it loaded (0.5 px; for the load's swap, where the default server lays them out with no swap), and from 1024 the live face's ink is clear of the canvas's hull and every plank number by 4 px as S4 reads it, and focus on the pencil row's goal link stays on it through the swap to open`, async ({
    browser,
    page: plain,
    crew,
  }) => {
    test.setTimeout(300_000);
    const live = await siteOn(crew, "home-live");
    const where = (what: string) => `${what}, at ${at(width, height)} in Full`;
    // The down server's layout with no swap, WebGL refused: Full lays the sheet out as Off does
    // (W7). A correct build gives up a load request after 10 s, and on a down render that ends the
    // visit, so the load's swap is read as it lands, not held to rest.
    await plain.setViewportSize({ width, height });
    await plain.context().addInitScript(refuseWebGl);
    await plain.goto("/");
    await plain.evaluate(() => document.fonts.ready);
    const downLayout: Still = { ...(await stillRead(plain)), cls: 0 };
    {
      const page = await openAged(browser, live.base, TICK, { width, height });
      try {
        const first = await stillRead(page.page);
        for (const [name, feed] of [
          ["A to B", B()],
          ["live to open", OPEN()],
          ["open to resting", RESTING()],
        ] as const) {
          // From 1024 a visitor on the pencil row's goal link keeps it through the swap to open
          // (Lens on e85e347): focused without scrolling, so the boxes read where they loaded.
          const focusing = name === "live to open" && width >= LABEL_FROM;
          if (focusing)
            expect
              .soft(
                await page.page.evaluate((goal) => {
                  const a = document.querySelector<HTMLElement>(goal);
                  a?.focus({ preventScroll: true });
                  return document.activeElement === a && a !== null;
                }, GOAL),
                where(`${GOAL} focused before live to open`),
              )
              .toBe(true);
          await swapStill(
            page,
            first,
            faceOf(feed),
            () => swapTo(page, routed(feed)),
            where(`${name} on ${live.where}`),
            width,
            focusing ? GOAL : null,
          );
        }
        expect.soft(page.run.errors, where("console errors")).toEqual([]);
      } finally {
        await page.close();
      }
    }
    {
      const a = A();
      const page = await openAged(browser, "", 0, {
        width,
        height,
        first: routed(a),
      });
      try {
        expect
          .soft(
            page.asked.length,
            where("requests at load on the default server"),
          )
          .toBe(1);
        await swapStill(
          page,
          downLayout,
          faceOf(a),
          null,
          where("down to live at load on the default server"),
          width,
        );
      } finally {
        await page.close();
      }
    }
  });
}
