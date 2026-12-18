import { type Browser, expect, type Page } from "@playwright/test";
import {
  type Answer,
  type Crew,
  STATE_WAIT,
  crewTest as test,
  untilHome,
} from "./crew-feed";
import { DESK_WINDOWS, faceRead, inkNear } from "./face";
import { installRgba } from "./helpers";
import { note, REST, restPlayed } from "./model";
import {
  CAP_NARROW,
  CAP_WIDE,
  HULL_2D,
  HULL_3D,
  lineAtCap,
  numbersRead,
} from "./pen";
import { MERGED, ORDER, SEATED } from "./retros";
import { recordsUpTo } from "./ship";
import { type ModelRun, openModel } from "./webgl";
import { at } from "./window";

// Sprint 118, Ha: the plank laid out clears the lines plan (.crew/sprint/118/contract.md, check 4),
// S4 x 3, moved out of home-plank.spec.ts so the sweep's 22 seats run in CI's second shard, which
// has the room the first doesn't (Atlas, on bceb33b's run, where shard 1 hit its 30-minute cap).
// The full form is read settled in Calm: it shows over the model at rest as in Full, and Calm's
// band is Full's rest pixel for pixel (Probe's measure on bceb33b, seats 3.1, 5.0 and 0.0 at the
// three windows: 0 px of the band more than 8 levels apart, the face's box the same), without the
// loft and the week's replay to wait out, which were most of a seat's time.

test.describe.configure({ mode: "default" });
test.skip(
  Boolean(process.env.PLAYWRIGHT_BASE_URL),
  "PLAYWRIGHT_BASE_URL is set: these checks need this checkout's build, served from copies pointed at the fixture server",
);

/** The contract's clearance, px. */
const CLEAR = 4;

/** The longest goal on record: the face's widest goal line. */
const LONGEST_GOAL = [...MERGED]
  .map((r) => r.goal)
  .sort((a, b) => b.length - a.length)[0];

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
 * S4's seats: a site per seat and state, POOL at a time, each read and stopped before the next.
 * Rest: the records up to the seat's holder (it is the newest, on its own seat), the feed resting.
 * Live: the live fixture's run pencilled on the seat (a merged sprint keeps its own seat), its goal
 * the longest on record and the lead's role form at a cap (the wide cap on ORDER's even seats, the
 * narrow on its odd ones), so the face is at its fullest.
 */
const POOL = 3;
const THIRDS = [ORDER.slice(0, 8), ORDER.slice(8, 15), ORDER.slice(15)];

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
async function clears(page: Page, mode: "off" | "full", where: string) {
  const read = await faceRead(page);
  expect.soft(read.count, `one face ${where}`).toBe(1);
  expect
    .soft(read.shownForm, `the shown form ${where}`)
    .toBe(mode === "full" ? "full" : "flat");
  expect
    .soft(read.rects.length, `the face's laid-out ink ${where}`)
    .toBeGreaterThan(0);
  const hull = await inkNear(
    page,
    read.rects,
    CLEAR,
    mode === "full" ? HULL_3D : HULL_2D,
  );
  expect
    .soft(
      hull.pixels,
      `the hull's painted pixels (the sheer and every plank${mode === "off" ? ", the numbers' leaders" : ", the canvas"}) within ${CLEAR} px of the face's ink ${where}${hull.first ? `, first at ${hull.first.map((v) => v.toFixed(1)).join(", ")}` : ""}`,
    )
    .toBe(0);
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
  expect
    .soft(
      near,
      `plank numbers' glyphs within ${CLEAR} px of the face's ink ${where}`,
    )
    .toEqual([]);
  return read;
}

async function sweep(browser: Browser, crew: Crew, seats: readonly string[]) {
  const queue = seats.flatMap((seat) => [
    { seat, state: "rest" as const },
    { seat, state: "live" as const },
  ]);
  const lines: string[] = [];
  const worker = async () => {
    for (let job = queue.shift(); job !== undefined; job = queue.shift()) {
      const { seat, state } = job;
      const holder = SEATED[seat];
      if (holder === undefined) {
        lines.push(`seat ${seat}: no holder on record`);
        continue;
      }
      const name = `face-${state}-${seat.replace(".", "-")}`;
      const site =
        state === "rest"
          ? await crew.site(
              name,
              { fixture: "resting" },
              true,
              recordsUpTo(holder).dir,
            )
          : await crew.site(name, liveAnswer(seat), true);
      try {
        const home = await untilHome(
          site.baseURL,
          state === "rest" ? "resting" : "live",
          STATE_WAIT,
        );
        expect
          .soft(home.seen, `the state / shows on the ${name} site`)
          .toBe(state === "rest" ? "resting" : "live");
        for (const [width, height] of DESK_WINDOWS)
          for (const mode of ["off", "full"] as const) {
            const where = `at ${at(width, height)} in ${mode === "off" ? "Off" : "Calm, settled"}, sprint ${holder} ${state === "rest" ? "the newest" : "in pencil"} on seat ${seat}`;
            const run = await openRest(
              browser,
              site.baseURL,
              width,
              height,
              mode,
            );
            try {
              const read = await clears(run.page, mode, where);
              expect
                .soft(read.n, `the face's plank ${where}`)
                .toBe(String(holder));
              lines.push(
                `${where}: ${read.shownForm} ${JSON.stringify(read.shownBox)}`,
              );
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
  return lines;
}

for (const [i, seats] of THIRDS.entries()) {
  test(`S4 clear of the drawing, seats ${seats.join(", ")} (${i + 1} of 3): at 1440 x 900, 1366 x 625 and 1024 x 768, in Off (WebGL refused, the flat form) and settled in Calm (the full form over the model at rest), with each seat's holder the newest merged plank (the records up to it, resting) and in pencil (the live run on it, the longest goal on record and the lead's role form at a cap), the face's shown ink (every character's box and the strake) is ${CLEAR} px or more from the hull's painted pixels (the sheer and every plank: the 2D's in Off with the numbers' leaders, the canvas in Full) and from every plank number's painted glyphs`, async ({
    browser,
    crew,
  }) => {
    test.setTimeout(1_200_000);
    note(
      test.info(),
      "seats",
      (await sweep(browser, crew, seats)).sort().join("; "),
    );
  });
}
