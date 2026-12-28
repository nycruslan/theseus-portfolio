import { type Browser, expect, type Page } from "@playwright/test";
import { crewTest as test, untilHome } from "./crew-feed";
import { FIXTURE_STUDIO, feedOf, toAnswer } from "./crew-live";
import { paintedInk } from "./face";
import { MODES, motionReady } from "./helpers";
import {
  FIRST,
  note,
  pause,
  REST,
  restPlayed,
  SHOWN,
  TOUCH_SLOP,
  touchDrag,
} from "./model";
import { openOf, openRead } from "./open-face";
import { openPen, servedAsOf } from "./pen-live";
import {
  AT_END,
  centreOf,
  clsNow,
  END_INSET,
  endOff,
  type FrameEnd,
  type FrameRead,
  focusDoor,
  frameOf,
  frameRead,
  framesSeen,
  layBand,
  markFrames,
  NEWEST_SEAT,
  onDrawing,
  PAN,
  recordFrames,
  SEAT_WINDOWS,
  scrollBandTo,
  seatCut,
  seatDrawings,
  standsAt,
  swipe,
  tabWalk,
  W8_WINDOWS,
} from "./phone-frame";
import { MERGED, ORDER, PLANK_IDS, SEAT_OF, SEATED } from "./retros";
import { plankMap } from "./wash";
import { type ModelOptions, type ModelRun, openModel } from "./webgl";
import { at } from "./window";

// Sprint 126, Lb2's first half: full size on phones (.crew/sprint/126/contract.md, checks 1 to 5),
// written before the build. Below 768 `/` draws the ship 1.5x and lets the band's edge crop it; the
// end that stays in frame follows the plank the crew last worked (the frame rule, stated in
// e2e/phone-frame.ts from the contract's words); the rest of the hull is a swipe or an arrow key
// away inside the band, the page itself never scrolls sideways, nothing above the band moves, and a
// face whose seat lies out of frame still opens, its seat cut into frame where the chunk runs. The
// checks are PF ("phone frame"), PF1 to PF5, one a contract check. Kept checks the contract moves
// are rewritten where they live, each with its reason (contract, "Kept checks this moves").

/** The three paths check 2 and check 3 read: the chunk at rest, Off with WebGL refused, scripts off. */
const PATHS = ["Full", "Off, WebGL refused", "scripts off"] as const;
type Path = (typeof PATHS)[number];

const optionsOf = (path: Path): ModelOptions =>
  path === "Full"
    ? {}
    : path === "scripts off"
      ? { noScript: true }
      : { refuse: true };

/** `/` (or `url`) on a path at a window, at rest in Full; a recorder of the band's frames with scripts on. */
async function openOn(
  browser: Browser,
  path: Path,
  width: number,
  height: number,
  extra: ModelOptions = {},
  url = "/",
) {
  const run = await openModel(browser, {
    width,
    height,
    ...optionsOf(path),
    ...extra,
  });
  if (path !== "scripts off")
    await run.context.addInitScript(recordFrames, PAN);
  await run.goto(url);
  if (path === "Full") await restPlayed(run, REST, FIRST);
  return run;
}

/** Brings the band wholly into the window when it isn't (320 x 568's strip, W9's scrolled read). */
async function bandInView(page: Page) {
  await page.evaluate(() => {
    const r = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    if (r && r.bottom > innerHeight) scrollBy(0, r.bottom + 2 - innerHeight);
  });
  await pause(200);
}

const bandAt = (read: FrameRead) =>
  `${read.scroller} scrollLeft ${read.scrollLeft.toFixed(1)} of ${read.max.toFixed(1)}, the 2D hull's stern at x ${read.hull?.stern.toFixed(1) ?? "?"} and bow at ${read.hull?.bow.toFixed(1) ?? "?"} in [data-plan] ${read.visible.left.toFixed(1)} to ${read.visible.right.toFixed(1)}, data-frame "${read.frame}"`;

// --- PF1 ---------------------------------------------------------------------------------------

/** Check 1's floors, px²: 1.5x today's 26,978 at 390 x 664, 1.3x today's at 320 x 568 and 360 x 640. */
const PAINTED_FLOORS: Readonly<Record<string, number>> = {
  "390 x 664": 40_467,
  "320 x 568": 22_224,
  "360 x 640": 29_445,
};

/** Check 1's floor for the 2D hull's outline cut to the band's visible box at 390 x 664, px²: 1.5x 342 x 64.7. */
const OUTLINE_FLOOR = 33_191;

test(`PF1 the ship is bigger (check 1): on the default server in Full at rest, the hull's painted area by Iris's metric (FS1's paintedInk) is at least ${Object.entries(
  PAINTED_FLOORS,
)
  .map(([w, f]) => `${f.toLocaleString("en-US")} px² at ${w}`)
  .join(
    ", ",
  )} (1.5x today's 26,978 at 390 x 664, 1.3x today's 17,095 and 22,650), the band wholly in the window; and with WebGL refused at 390 x 664 the 2D hull's outline (.plan-narrow .ln-outline), cut to the band's visible box, is at least ${OUTLINE_FLOOR.toLocaleString("en-US")} px² (1.5x today's 342 x 64.7)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  const lines: string[] = [];
  for (const where of Object.keys(PAINTED_FLOORS)) {
    const [width = 0, height = 0] = where.split(" x ").map(Number);
    const run = await openOn(browser, "Full", width, height);
    try {
      await bandInView(run.page);
      const ink = await paintedInk(run.page);
      const floor = PAINTED_FLOORS[where] ?? Number.NaN;
      lines.push(
        `${where}: ${ink.box[2]} x ${ink.box[3]} = ${ink.area} at x ${ink.box[0]} (floor ${floor})`,
      );
      expect
        .soft(
          ink.area,
          `the painted area at ${where} in Full at rest, ${ink.box[2]} x ${ink.box[3]}`,
        )
        .toBeGreaterThanOrEqual(floor);
      expect.soft(run.errors, `page errors at ${where}`).toEqual([]);
    } finally {
      await run.close();
    }
  }
  const off = await openOn(browser, "Off, WebGL refused", 390, 664);
  try {
    const read = await frameRead(off.page);
    const outline = await off.page.evaluate(() => {
      const path = document.querySelector(
        "main > [data-plan] .plan-narrow .ln-outline",
      );
      if (!path || path.getClientRects().length === 0) return null;
      const r = path.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    });
    expect
      .soft(outline, "the 2D hull's outline at 390 x 664, WebGL refused")
      .not.toBeNull();
    if (outline) {
      const v = read.visible;
      const w = Math.max(
        0,
        Math.min(outline.right, v.right) - Math.max(outline.left, v.left),
      );
      const h = Math.max(
        0,
        Math.min(outline.bottom, v.bottom) - Math.max(outline.top, v.top),
      );
      lines.push(
        `2D outline at 390 x 664: ${(outline.right - outline.left).toFixed(1)} x ${(outline.bottom - outline.top).toFixed(1)}, cut to the band ${w.toFixed(1)} x ${h.toFixed(1)} = ${Math.round(w * h)} (floor ${OUTLINE_FLOOR})`,
      );
      expect
        .soft(
          w * h,
          `the 2D outline cut to the band's visible box at 390 x 664, ${w.toFixed(1)} x ${h.toFixed(1)}`,
        )
        .toBeGreaterThanOrEqual(OUTLINE_FLOOR);
    }
  } finally {
    await off.close();
  }
  note(testInfo, "PF1 painted", lines.join("; "));
});

// --- PF2 ---------------------------------------------------------------------------------------

/** One read of the frame against the oracle: its breaks, empty when it holds. */
function frameBreaks(read: FrameRead, end: FrameEnd, seat: string) {
  const out: string[] = [];
  if (!read.found)
    out.push(
      `no band scrolls sideways (${read.scroller}, scrollWidth ${read.scrollWidth}, clientWidth ${read.clientWidth})`,
    );
  else if (read.max < 1)
    out.push(`the band can't scroll (max ${read.max.toFixed(1)})`);
  if (!(Math.abs(endOff(read, end)) <= AT_END))
    out.push(
      `the ${end} frame puts the ${end} end ${END_INSET} px in, it stands ${endOff(read, end).toFixed(1)} px off: ${bandAt(read)}`,
    );
  if (read.frame !== end)
    out.push(`[data-plan]'s data-frame "${read.frame}", the oracle's "${end}"`);
  const cut = seatCut(read, seat);
  if (cut) out.push(cut);
  return out;
}

/**
 * The seats the 3D draws edge-on, which map no pixel at rest: 5.0, the counter's strake (sprint 107's
 * fix round, e2e/replay.ts TOO_SMALL, ship-moment.spec.ts pencilSite). Its 2D plank is still read by
 * position; in Full the frame is read by the 3D hull's own end it stands at.
 */
const EDGE_ON_3D = new Set(["5.0"]);

/**
 * The seat map's pixels for `seat`, sideways, against the band's visible box: "" when inside, a
 * pixel of air each side. For an edge-on seat (EDGE_ON_3D), the mapped hull's `end` (every plank's
 * pixels, its least x for the stern and its greatest for the bow) stands inside the box instead:
 * the 3D frames the end that holds the seat (.crew/sprint/130/, fix round 1, 5.0 newest).
 */
function mapCut(
  map: NonNullable<Awaited<ReturnType<typeof plankMap>>>,
  seat: string,
  visible: FrameRead["visible"],
  end: FrameEnd,
) {
  const k = PLANK_IDS.indexOf(seat);
  let [x0, x1] = [Number.POSITIVE_INFINITY, -1];
  let [h0, h1] = [Number.POSITIVE_INFINITY, -1];
  for (let y = 0; y < map.clip.height; y++)
    for (let x = 0; x < map.clip.width; x++) {
      const own = map.index[y * map.clip.width + x] ?? -1;
      if (own < 0) continue;
      h0 = Math.min(h0, x + map.clip.x);
      h1 = Math.max(h1, x + map.clip.x);
      if (own === k) {
        x0 = Math.min(x0, x + map.clip.x);
        x1 = Math.max(x1, x + map.clip.x);
      }
    }
  const left = Math.floor(visible.left) + 2;
  const right = Math.ceil(visible.right) - 3;
  if (x1 < 0 && EDGE_ON_3D.has(seat)) {
    if (h1 < 0) return `the seat map maps no plank in Full (edge-on ${seat})`;
    if (end === "stern" ? h0 <= left : h1 >= right)
      return `edge-on ${seat} (no mapped pixel): the 3D hull's ${end} end at x ${end === "stern" ? h0 : h1}, at the band's edge (${visible.left.toFixed(1)} to ${visible.right.toFixed(1)})`;
    return "";
  }
  if (x1 < 0) return `seat ${seat} maps no pixel in Full`;
  // The map is inset 1 px from every seam and the band's clip; a seat the band cuts reaches its edge.
  if (x0 <= left || x1 >= right)
    return `seat ${seat}'s mapped pixels span x ${x0} to ${x1}, at the band's edge (${visible.left.toFixed(1)} to ${visible.right.toFixed(1)})`;
  return "";
}

test(`PF2 the record sets the frame (check 2), on the default server: at every W8 window (${W8_WINDOWS.map(
  ([w, h]) => at(w, h),
).join(
  ", ",
)}), in Full at rest, Off with WebGL refused and scripts off, the band frames the newest record's seat (${NEWEST_SEAT}, centre ${centreOf(NEWEST_SEAT).toFixed(3)}: "${frameOf(NEWEST_SEAT)}" by the oracle of frameEnd): read by position (the 2D hull's stern end at x 20 in "stern", its bow end at the band's width less 20 in "bow", 1 px each, never by scrollLeft's sign; the band scrolling at all), [data-plan]'s data-frame the same, the seat's 2D plank wholly inside the band's visible box sideways, and in Full (390 x 664 and 320 x 568) the seat's pixels in the seat map E22 paints through data-wash too (for 5.0, edge-on in the 3D and mapping none, the mapped hull's end it stands at); the frame the same at first paint and at rest (every frame recorded from the first script), so the chunk's mount scrolls nothing, and CLS 0`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(600_000);
  const seat = NEWEST_SEAT;
  const end = frameOf(seat);
  const broken: string[] = [];
  const lines: string[] = [];
  for (const [width, height] of W8_WINDOWS) {
    for (const path of PATHS) {
      const where = `${path} at ${at(width, height)}`;
      const run = await openOn(browser, path, width, height);
      try {
        const read = await frameRead(run.page);
        lines.push(`${where}: ${bandAt(read)}`);
        for (const b of frameBreaks(read, end, seat))
          broken.push(`${where}: ${b}`);
        if (path !== "scripts off") {
          const seen = await framesSeen(run.page);
          if (seen.some((left) => Math.abs(left - read.scrollLeft) > 1))
            broken.push(
              `${where}: the band's scrollLeft from first paint ${JSON.stringify(seen)}, at rest ${read.scrollLeft.toFixed(1)}: the frame moved`,
            );
        }
        const cls = await clsNow(run.page);
        if (cls > 0) broken.push(`${where}: CLS ${cls.toFixed(4)}`);
        if (path !== "scripts off" && run.errors.length)
          broken.push(`${where}: page errors ${JSON.stringify(run.errors)}`);
      } finally {
        await run.close();
      }
    }
  }
  // Full's seat by the seat map (three Full loads a window), against the band's visible box.
  for (const [width, height] of SEAT_WINDOWS) {
    const where = `Full at ${at(width, height)}`;
    const map = await plankMap(browser, width, height);
    const run = await openOn(browser, "Off, WebGL refused", width, height);
    const visible = (await frameRead(run.page)).visible;
    await run.close();
    if (!map) {
      broken.push(`${where}: no seat map (no canvas)`);
      continue;
    }
    const cut = mapCut(map, seat, visible, end);
    if (cut) broken.push(`${where}: ${cut}`);
  }
  note(testInfo, "PF2 default", lines.join("; "));
  expect
    .soft(broken, `the newest record's seat ${seat} frames "${end}"`)
    .toEqual([]);
});

test(`PF2 every seat frames its own end (check 2), on E1's seat fixtures: the oracle holds the rule's tally (12 seats frame the stern and 10 the bow, where the contract's "How it falls today" says 11 and 11: 4.1's centre is 0.530, a bow; along ORDER, read as a cycle, the end changes on 14 of the 22 merges; 2.1 at 0.480 frames the stern and 1.2 at 0.680 the bow); at 390 x 664 and 320 x 568, with each of the 22 seats as the newest merged plank (the sheet's own LinesPlan laid in, its data-frame with it) and live with the next sprint in pencil on the next seat, in Off and scripts off, and in Full at rest for the 22 at rest, the band frames frameEnd of the framed seat (the pencil's live) by position, as on the default server, and that seat's 2D plank lies wholly inside its visible box; pressing Full scrolls nothing; and the guard: today's records draw what / serves`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(900_000);
  const ends = ORDER.map((seat) => frameOf(seat));
  const changes = ends.filter((end, i) => end !== ends.at(i - 1)).length;
  expect
    .soft(
      {
        stern: ends.filter((e) => e === "stern").length,
        bow: ends.filter((e) => e === "bow").length,
        changes,
        "2.1": [centreOf("2.1").toFixed(3), frameOf("2.1")],
        "1.2": [centreOf("1.2").toFixed(3), frameOf("1.2")],
        none: [frameOf(undefined), frameOf("9.9")],
      },
      "the oracle of frameEnd against the contract's tally",
    )
    .toEqual({
      stern: 12,
      bow: 10,
      changes: 14,
      "2.1": ["0.480", "stern"],
      "1.2": ["0.680", "bow"],
      none: ["stern", "stern"],
    });
  const drawings = seatDrawings();
  const broken: string[] = [];
  for (const [width, height] of SEAT_WINDOWS) {
    // Scripts off: one page, each drawing laid in turn (no script needs to run for CSS to frame it).
    const plain = await openOn(browser, "scripts off", width, height);
    try {
      for (const d of drawings)
        for (const [html, seat, what] of [
          [d.html, d.newest, `${d.newest} newest (${d.sprint})`],
          [
            d.live,
            d.pencil.seat,
            `${d.newest} newest with ${d.pencil.sprint} in pencil on ${d.pencil.seat}`,
          ],
        ] as const) {
          await layBand(plain.page, html);
          const read = await frameRead(plain.page);
          for (const b of frameBreaks(read, frameOf(seat), seat))
            broken.push(`${what}, scripts off at ${at(width, height)}: ${b}`);
        }
    } finally {
      await plain.close();
    }
    for (const d of drawings) {
      const run = await openModel(browser, { width, height, stored: "off" });
      const what = `${d.newest} newest (${d.sprint})`;
      try {
        await run.context.addInitScript(recordFrames, PAN);
        await run.goto();
        // The guard reads the served band, before anything is laid over it.
        const same = await layBand(run.page, d.html);
        await layBand(run.page, d.live);
        const live = await frameRead(run.page);
        for (const b of frameBreaks(
          live,
          frameOf(d.pencil.seat),
          d.pencil.seat,
        ))
          broken.push(
            `${what} with ${d.pencil.sprint} in pencil on ${d.pencil.seat}, Off at ${at(width, height)}: ${b}`,
          );
        await layBand(run.page, d.html);
        if (d.sprint === MERGED.at(-1)?.sprint && !same)
          broken.push(
            `today's records don't draw what / serves at ${at(width, height)} (the guard)`,
          );
        const off = await frameRead(run.page);
        for (const b of frameBreaks(off, frameOf(d.newest), d.newest))
          broken.push(`${what}, Off at ${at(width, height)}: ${b}`);
        const before = (await framesSeen(run.page)).length;
        await run.page
          .getByRole("button", { name: "Full", exact: true })
          .click({ timeout: 10_000 });
        const state = await restPlayed(run, REST, FIRST);
        const full = await frameRead(run.page);
        for (const b of frameBreaks(full, frameOf(d.newest), d.newest))
          broken.push(`${what}, Full (${state}) at ${at(width, height)}: ${b}`);
        const after = (await framesSeen(run.page)).slice(before);
        if (after.length > 0)
          broken.push(
            `${what}: pressing Full scrolled the band through ${JSON.stringify(after)} at ${at(width, height)}`,
          );
      } catch (error) {
        broken.push(`${what} at ${at(width, height)}: ${String(error)}`);
      } finally {
        await run.close();
      }
    }
  }
  note(
    testInfo,
    "PF2 seats",
    ORDER.map((seat) => `${seat} ${frameOf(seat)}`).join(", "),
  );
  expect.soft(broken, "every seat frames its own end").toEqual([]);
});

/** A seat of the other end from the newest record's, and the merged sprint that holds it. */
function otherEnd() {
  const seat = ORDER.find(
    (s) => frameOf(s) !== frameOf(NEWEST_SEAT) && SEATED[s] !== undefined,
  );
  return { seat: seat ?? "", sprint: seat ? (SEATED[seat] ?? 0) : 0 };
}

test.describe("on the feed's live fixture", () => {
  test.skip(
    Boolean(process.env.PLAYWRIGHT_BASE_URL),
    "the feed's sites need this checkout's build",
  );
  test(`PF2 live sets the frame, and a swap to rest under an open page leaves it (check 2): on the live fixture pencilling a merged sprint on its own seat at the other end from the newest record's (${otherEnd().sprint} on ${otherEnd().seat}, "${frameOf(otherEnd().seat)}"), in Full at rest at 390 x 664, the band stands at the pencil's end; when the feed's answer turns to rest and the page applies it (the strip's words swap), the band's scroll stays where it was (1 px), at no other position in any frame between`, async ({
    browser,
    crew,
  }) => {
    test.setTimeout(300_000);
    const { seat, sprint } = otherEnd();
    expect(seat, "a seat of the other end, held by a merged sprint").not.toBe(
      "",
    );
    const answer = {
      fixture: "live" as const,
      patch: { current: { sprint } },
    };
    const site = await crew.site(`pf-live-${sprint}`, answer, true);
    const home = await untilHome(site.baseURL, "live");
    expect(home.seen, "the live site's / shows live").toBe("live");
    const served = await servedAsOf(site.baseURL);
    const live = await openPen(browser, `${site.baseURL}/`, {
      width: 390,
      height: 664,
      start: (served ?? Date.now()) + 1000,
      first: { json: toAnswer(feedOf("live", answer.patch), FIXTURE_STUDIO) },
      wait: "rest",
      played: true,
    });
    try {
      const { page } = live;
      // The strip is the chunk's to rewrite on a swap (components/sheet.tsx): live it shows the
      // pencil's face, at rest the newest's, so its words changing says the page applied the answer.
      const strip = () =>
        page.evaluate(
          () =>
            document.querySelector("main p[data-plank-strip]")?.textContent ??
            "",
        );
      const liveWords = await strip();
      const before = await frameRead(page);
      expect
        .soft(
          frameBreaks(before, frameOf(seat), seat),
          `live, ${sprint} in pencil on ${seat}`,
        )
        .toEqual([]);
      await markFrames(page);
      live.answer({
        json: toAnswer(feedOf("resting"), FIXTURE_STUDIO),
      });
      const asks = await live.tickToAsk();
      await page.clock.runFor(2000);
      await pause(500);
      const restWords = await strip();
      expect
        .soft(asks, "the poll asked after the turn to rest")
        .toBeGreaterThan(0);
      expect
        .soft(
          restWords !== liveWords,
          `the strip swapped from the live face ("${liveWords}") to the rest's ("${restWords}")`,
        )
        .toBe(true);
      const after = await frameRead(page);
      expect
        .soft(
          Math.abs(after.scrollLeft - before.scrollLeft),
          `the band's scroll after the swap to rest: ${bandAt(after)}, was ${bandAt(before)}`,
        )
        .toBeLessThanOrEqual(1);
      expect
        .soft(
          (await framesSeen(page)).filter(
            (left) => Math.abs(left - before.scrollLeft) > 1,
          ),
          "frames where the band stood elsewhere during the swap",
        )
        .toEqual([]);
    } finally {
      await live.close();
    }
  });
});

// --- PF3 ---------------------------------------------------------------------------------------

/** Main's Tab walk on / at the phone windows, digits written N (base e5ef49b, read by tabWalk). */
const BAR_STOPS = [
  "a|#main|Skip to content",
  "a|#work|Work",
  "a|/crew|Crew",
  "a|/log|Log",
  "a|#contact|Contact",
];
const NOTE_STOPS = [
  "a|/work/multi-agent-platform#decisions|Human checkpoint on irreversible writes,",
  "a|/work/hybrid-rag#decisions|The eval harness is the artifact.",
  "a|/work/mcp-servers#decisions|Servers are libraries, not services.",
  "a|/work/ai-gateway#decisions|Route on use case, not team preference.",
  "a|/work/document-ai#decisions|The human reviews the report, not the do",
];
const DOOR_STOP = "a|#N|Open N";
const CONTACT_STOPS = [
  "a|#case-studies|Case studies",
  "a|/ask|Ask AI",
  "a|mailto:nycruslan@gmail.com|Email",
  "a|https://www.linkedin.com/in/nycruslan/|LinkedIn",
  "a|https://github.com/nycruslan|GitHub",
  "a|/read|Read as page",
];
const MOTION_STOPS = MODES.map((mode) => `button||${mode}`);
const SYSTEMS = [
  "a|/work/multi-agent-platform|Multi-agent orchestration platform",
  "a|/work/hybrid-rag|Hybrid retrieval pipeline",
  "a|/work/mcp-servers|Internal MCP servers",
  "a|/work/ai-gateway|Model-agnostic AI gateway",
  "a|/work/document-ai|Multimodal document pipelines",
];
const TAIL_STOPS = [
  ...SYSTEMS,
  "a|/log|All in the Log",
  "a|/crew#keel|his rules",
  "a|/log|All N revisions in the Log",
  "a|/log/N|Rebuild it yourself",
  ...SYSTEMS,
  "a|https://github.com/nycruslan/theseus-portfolio|GitHub",
  "a|https://github.com/nycruslan/view-json-react|GitHub",
  "a|mailto:nycruslan@gmail.com|Email",
  "a|https://www.linkedin.com/in/nycruslan/|LinkedIn",
  "a|https://github.com/nycruslan|GitHub",
];
const mainWalk = (width: number, scripts: boolean) => [
  ...BAR_STOPS,
  ...(width >= 390 ? NOTE_STOPS : []),
  DOOR_STOP,
  ...CONTACT_STOPS,
  ...(scripts ? MOTION_STOPS : []),
  ...TAIL_STOPS,
];

/** The 150 px swipe, toward the frame's far end (leftward from the stern's frame). */
const SWIPE = 150;
/** How far the swipe must move the band, as |ΔscrollLeft|. */
const SWIPE_MOVES = 100;

/** The strip's words' box (the plank's strip, under the band and inside the door's box). */
const stripBox = (page: Page) =>
  page.evaluate(() => {
    const r = document
      .querySelector("main p[data-plank-strip]")
      ?.getBoundingClientRect();
    return r ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
  });

test(`PF3 the band scrolls on its own, and the page never does (check 3): at every W8 window, in Full at rest, Off with WebGL refused and scripts off, with touch: the page's documentElement.scrollWidth − clientWidth is 0 with the band at either end and scrollX 0; a ${SWIPE} px touch swipe (CDP Input.dispatchTouchEvent) toward the frame's far end that starts in the door's box, on the drawing and on the strip's row, moves the band ${SWIPE_MOVES} px or more (|ΔscrollLeft|), the strip's words hold still (0.5 px), scrollX stays 0, no face opens and the address doesn't change; a vertical ${SWIPE} px drag from the drawing still scrolls the page (E22's clause, by its distance less the touch slop and 16 px); with the door (a.face-door) focused, → and ← move the band (toward its far end, then back) with and without script, and Enter still opens D's face; and at 390 x 844 in Full, once a swipe ends, nothing draws for 2 s (B3.6's stillness)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(900_000);
  const broken: string[] = [];
  const lines: string[] = [];
  for (const [width, height] of W8_WINDOWS)
    for (const path of PATHS) {
      const where = `${path} at ${at(width, height)}`;
      let run: ModelRun | null = null;
      try {
        run = await openOn(browser, path, width, height, { touch: true });
        const { page } = run;
        const served = await frameRead(page);
        if (!served.found || served.max < 1)
          broken.push(`${where}: the band doesn't scroll (${bandAt(served)})`);
        // The page never scrolls sideways, the band at either end.
        for (const side of ["left", "right"] as const) {
          await scrollBandTo(page, side);
          const r = await frameRead(page);
          if (r.sideways !== 0 || r.scrollX !== 0)
            broken.push(
              `${where}: with the band at its ${side} end (scrollLeft ${r.scrollLeft.toFixed(1)}) the page's scrollWidth − clientWidth is ${r.sideways}, scrollX ${r.scrollX}`,
            );
        }
        const strip = await stripBox(page);
        const points = [
          { on: "the drawing", ...onDrawing(served) },
          ...(strip
            ? [
                {
                  on: "the strip",
                  x: strip.x + strip.w / 2,
                  y: strip.y + strip.h / 2,
                },
              ]
            : []),
        ];
        if (!strip) broken.push(`${where}: no plank's strip to swipe on`);
        const frames = path === "Full" ? (await run.frames()).length : 0;
        for (const { on, x, y } of points) {
          await scrollBandTo(page, served.scrollLeft);
          await pause(100);
          const before = await frameRead(page);
          const words = await stripBox(page);
          const href = page.url();
          // Toward the far end: leftward (the content moves left) from the stern's frame.
          const dx = before.pos < before.max / 2 ? -SWIPE : SWIPE;
          await swipe(page, x, y, dx);
          await pause(300);
          const swiped = await frameRead(page);
          const travel = Math.abs(swiped.scrollLeft - before.scrollLeft);
          const faces = (await openRead(page)).faces.filter((f) => f.shown);
          const held = await stripBox(page);
          lines.push(
            `${where}: a ${dx} swipe on ${on} moved ${travel.toFixed(1)}`,
          );
          if (!(travel >= SWIPE_MOVES))
            broken.push(
              `${where}: a ${dx} px swipe on ${on} at (${x.toFixed(0)}, ${y.toFixed(0)}) moved the band ${travel.toFixed(1)} px`,
            );
          if (
            words &&
            (!held ||
              Math.abs(held.x - words.x) > 0.5 ||
              Math.abs(held.y - words.y) > 0.5)
          )
            broken.push(
              `${where}: the strip's words moved in a swipe on ${on}, ${JSON.stringify(words)} to ${JSON.stringify(held)}`,
            );
          if (swiped.scrollX !== 0)
            broken.push(
              `${where}: scrollX ${swiped.scrollX} after a swipe on ${on}`,
            );
          if (page.url() !== href)
            broken.push(
              `${where}: a swipe on ${on} moved the address to ${page.url()}`,
            );
          if (faces.length > 0)
            broken.push(
              `${where}: a swipe on ${on} opened ${faces.map((f) => f.n).join(", ")}`,
            );
        }
        // When it stops: nothing draws once the swipe is done (B3.6's window).
        if (path === "Full" && width === 390 && height === 844) {
          const ended = (await run.frames()).length;
          await pause(2000);
          const still = (await run.frames()).length - ended;
          lines.push(
            `${where}: ${ended - frames} frames during the swipes, ${still} in 2 s after`,
          );
          if (still !== 0)
            broken.push(`${where}: ${still} frames drawn in 2 s after a swipe`);
        }
        const { x, y } = onDrawing(served);
        // A vertical drag from the drawing scrolls the page.
        const top = await page.evaluate(() => scrollY);
        await touchDrag(page, x, y, SWIPE);
        await pause(300);
        const moved = (await page.evaluate(() => scrollY)) - top;
        if (moved < SWIPE - TOUCH_SLOP - 16)
          broken.push(
            `${where}: a ${SWIPE} px vertical drag from the drawing scrolled the page ${moved.toFixed(1)} px`,
          );
        await page.evaluate(() => scrollTo(0, 0));
        await pause(200);
        // The keyboard: the door focused, → and ←.
        const door = await focusDoor(page);
        if (door === null) {
          broken.push(`${where}: no shown a.face-door to focus`);
          continue;
        }
        const k0 = await frameRead(page);
        const first = k0.pos < k0.max / 2 ? "ArrowRight" : "ArrowLeft";
        const back = first === "ArrowRight" ? "ArrowLeft" : "ArrowRight";
        await page.keyboard.press(first);
        await pause(400);
        const k1 = await frameRead(page);
        await page.keyboard.press(back);
        await pause(400);
        const k2 = await frameRead(page);
        const sign = first === "ArrowRight" ? 1 : -1;
        if (!((k1.pos - k0.pos) * sign > 1))
          broken.push(
            `${where}: ${first} with the door focused moved the band ${(k1.pos - k0.pos).toFixed(1)} px`,
          );
        if (!((k1.pos - k2.pos) * sign > 1))
          broken.push(
            `${where}: ${back} with the door focused moved the band ${(k2.pos - k1.pos).toFixed(1)} px`,
          );
        if (k2.scrollX !== 0)
          broken.push(`${where}: scrollX ${k2.scrollX} after the arrows`);
        // Enter still opens D's face. Since sprint 127 (Lb3) the arrows can leave D's plank short of
        // wholly in view, and then Enter walks the band to it first, the face shown from about
        // 520 ms and wholly in by 632 (WK1 times it on the clock; the contract mutant read this at
        // 400 ms with the address set and no face yet). So the read polls, in real time, for up to
        // a second, the walk's 632 ms and SwiftShader's slack; at once where nothing walks.
        await page.keyboard.press("Enter");
        let hash = "";
        let shown: string[] = [];
        for (let waited = 0; waited <= 1000; waited += 100) {
          await pause(100);
          hash = await page.evaluate(() => location.hash);
          shown = (await openRead(page)).faces
            .filter((f) => f.shown)
            .map((f) => `#${f.n}`);
          if (hash === door && shown.join() === door) break;
        }
        if (hash !== door || shown.join() !== door)
          broken.push(
            `${where}: Enter on the door (${door}) left the address at "${hash}" with ${JSON.stringify(shown)} open`,
          );
      } catch (error) {
        broken.push(`${where}: ${String(error)}`);
      } finally {
        await run?.close();
      }
    }
  note(testInfo, "PF3 swipes", lines.join("; "));
  expect.soft(broken, "the band scrolls on its own").toEqual([]);
});

test("PF3 no new Tab stop (check 3): at 390 x 664 and 320 x 568, with scripts (WebGL allowed, Full at rest) and without, Tab from the document's start meets main's stops in main's order (pinned on the base e5ef49b, digits written N): the bar, his notes (from 390), the door (Open D, #D) as the one stop over the ship, the contact links, Read as page, the motion buttons (with scripts), the key plan, the record and the facts; and nothing in [data-plan] or [data-model] is a Tab stop", async ({
  browser,
}) => {
  test.setTimeout(240_000);
  for (const [width, height] of SEAT_WINDOWS)
    for (const path of ["Full", "scripts off"] as const) {
      const where = `${path} at ${at(width, height)}`;
      const run = await openOn(browser, path, width, height);
      try {
        if (path === "Full") await motionReady(run.page);
        const walk = await tabWalk(run.page);
        expect
          .soft(
            walk.filter((stop) => stop.endsWith("|IN-BAND")),
            `Tab stops in [data-plan] or [data-model], ${where}`,
          )
          .toEqual([]);
        expect
          .soft(walk, `Tab's stops and order against main's, ${where}`)
          .toEqual(mainWalk(width, path === "Full"));
      } finally {
        await run.close();
      }
    }
});

test("PF3 no new Tab stop with a face open (check 3; Lens on 9455e0c): at 390 x 664 and 320 x 568, with scripts (Full at rest) and without, with D's face open by its address (/#D, a fresh document) and by the door (focused, Enter), Tab from the document's start meets the face's own links (Put it back among them), never the band's scroller ([data-pan], whose door is gone under the face) nor any other stop that isn't a link or a button, and not the door; nothing in [data-plan] or [data-model]", async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  const lines: string[] = [];
  for (const [width, height] of SEAT_WINDOWS)
    for (const path of ["Full", "scripts off"] as const)
      for (const how of ["address", "door"] as const) {
        const where = `${path} at ${at(width, height)}, D's face open by its ${how}`;
        const run = await openOn(browser, path, width, height);
        try {
          const door = await run.page.evaluate(
            () =>
              [...document.querySelectorAll("main a.face-door")]
                .find((a) => a.getClientRects().length > 0)
                ?.getAttribute("href") ?? null,
          );
          expect
            .soft(door, `the door's address at rest, ${where}`)
            .toMatch(/^#\d+$/);
          if (!door) continue;
          if (how === "address") {
            await run.page.goto("about:blank");
            await run.page.goto(`/${door}`);
          } else {
            await focusDoor(run.page);
            await run.page.keyboard.press("Enter");
          }
          await pause(path === "Full" ? 1500 : 300);
          const shown = (await openRead(run.page)).faces
            .filter((f) => f.shown)
            .map((f) => `#${f.n}`);
          expect.soft(shown, `the face open, ${where}`).toEqual([door]);
          const walk = await tabWalk(run.page);
          lines.push(`${where}: ${walk.length} stops`);
          expect
            .soft(
              walk.filter(
                (stop) =>
                  stop.endsWith("|PAN") ||
                  stop.endsWith("|IN-BAND") ||
                  !/^(a|button)\|/.test(stop) ||
                  stop === DOOR_STOP,
              ),
              `Tab stops that are the band's scroller, in the band, neither a link nor a button, or the door, ${where}`,
            )
            .toEqual([]);
          expect
            .soft(
              walk.includes("a|#ship|Put it back"),
              `the open face's Put it back among the Tab stops, ${where}`,
            )
            .toBe(true);
        } finally {
          await run.close();
        }
      }
  note(testInfo, "PF3 face open", lines.join("; "));
});

// --- PF4 ---------------------------------------------------------------------------------------

type Quad = readonly [number, number, number, number];

/**
 * Main's boxes above the band at each HEIGHTS row below 768, WebGL refused (base e5ef49b, read by
 * this check's own read, rounded to 0.1 px): the bar, the h1, the role, the lead and each shown note
 * ([left, top, width, height]), main > header's top and [data-plan]'s; and the contact links' slack
 * under the window's foot (the contract's list: 14.1 at 390 x 664, 8.1 at 393 x 659, ...).
 */
const ABOVE: Readonly<
  Record<
    string,
    { plan: number; header: number; boxes: Record<string, Quad>; slack: number }
  >
> = {
  "430 x 746": {
    plan: 400.4,
    header: 52,
    boxes: {
      bar: [0, 0, 430, 52],
      h1: [16, 64, 398, 54],
      role: [16, 128, 398, 29.5],
      lead: [16, 165.5, 398, 92.9],
      "note 0": [62, 268.4, 352, 24],
      "note 1": [62, 292.4, 352, 24],
      "note 2": [62, 316.4, 352, 24],
      "note 3": [62, 340.4, 352, 24],
      "note 4": [62, 364.4, 352, 24],
    },
    slack: 102.2,
  },
  "412 x 780": {
    plan: 400.4,
    header: 52,
    boxes: {
      bar: [0, 0, 412, 52],
      h1: [16, 64, 380, 54],
      role: [16, 128, 380, 29.5],
      lead: [16, 165.5, 380, 92.9],
      "note 0": [62, 268.4, 334, 24],
      "note 1": [62, 292.4, 334, 24],
      "note 2": [62, 316.4, 334, 24],
      "note 3": [62, 340.4, 334, 24],
      "note 4": [62, 364.4, 334, 24],
    },
    slack: 142,
  },
  "393 x 659": {
    plan: 419.3,
    header: 52,
    boxes: {
      bar: [0, 0, 393, 52],
      h1: [16, 64, 361, 54],
      role: [16, 128, 361, 29.5],
      lead: [16, 165.5, 361, 92.8],
      "note 0": [62, 268.3, 315, 43],
      "note 1": [62, 311.3, 315, 24],
      "note 2": [62, 335.3, 315, 24],
      "note 3": [62, 359.3, 315, 24],
      "note 4": [62, 383.3, 315, 24],
    },
    slack: 8.1,
  },
  "390 x 844": {
    plan: 419.3,
    header: 52,
    boxes: {
      bar: [0, 0, 390, 52],
      h1: [16, 64, 358, 54],
      role: [16, 128, 358, 29.5],
      lead: [16, 165.5, 358, 92.8],
      "note 0": [62, 268.3, 312, 43],
      "note 1": [62, 311.3, 312, 24],
      "note 2": [62, 335.3, 312, 24],
      "note 3": [62, 359.3, 312, 24],
      "note 4": [62, 383.3, 312, 24],
    },
    slack: 194.1,
  },
  "390 x 664": {
    plan: 419.3,
    header: 52,
    boxes: {
      bar: [0, 0, 390, 52],
      h1: [16, 64, 358, 54],
      role: [16, 128, 358, 29.5],
      lead: [16, 165.5, 358, 92.8],
      "note 0": [62, 268.3, 312, 43],
      "note 1": [62, 311.3, 312, 24],
      "note 2": [62, 335.3, 312, 24],
      "note 3": [62, 359.3, 312, 24],
      "note 4": [62, 383.3, 312, 24],
    },
    slack: 14.1,
  },
  "375 x 548": {
    plan: 293.4,
    header: 52,
    boxes: {
      bar: [0, 0, 375, 52],
      h1: [16, 64, 343, 54],
      role: [16, 128, 343, 29.5],
      lead: [16, 165.5, 343, 115.9],
    },
    slack: 28.6,
  },
  "360 x 560": {
    plan: 293.4,
    header: 52,
    boxes: {
      bar: [0, 0, 360, 52],
      h1: [16, 64, 328, 54],
      role: [16, 128, 328, 29.5],
      lead: [16, 165.5, 328, 115.9],
    },
    slack: 45.4,
  },
  "320 x 568": {
    plan: 306,
    header: 52,
    boxes: {
      bar: [0, 0, 320, 52],
      h1: [16, 64, 288, 54],
      role: [16, 128, 288, 48.1],
      lead: [16, 184.1, 288, 115.9],
    },
    slack: 9.5,
  },
};

/** W8's and F2's margin over the window's foot, px. */
const FOLD_MARGIN = 8;

test(`PF4 the facts and the links don't move (check 4): at every HEIGHTS row below 768 (${Object.keys(
  ABOVE,
).join(
  ", ",
)}), WebGL refused, the bar, the h1, the role, the lead and each shown note keep main's boxes, and main > header's and [data-plan]'s tops main's, to 0.5 px (pinned on the base e5ef49b); and the three contact links end ${FOLD_MARGIN} px or more over the window's foot (W8 and F2 hold the rest unedited; the slack is recorded against main's)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  const moved: string[] = [];
  const slack: string[] = [];
  for (const [where, was] of Object.entries(ABOVE)) {
    const [width = 0, height = 0] = where.split(" x ").map(Number);
    const run = await openOn(browser, "Off, WebGL refused", width, height);
    try {
      const read = await run.page.evaluate(() => {
        const q = (el: Element | null) => {
          if (!el || el.getClientRects().length === 0) return null;
          const r = el.getBoundingClientRect();
          return [r.left, r.top, r.width, r.height];
        };
        const header = document.querySelector("main > header");
        const boxes: Record<string, number[] | null> = {
          bar: q(document.querySelector("header:has(nav)")),
          h1: q(header?.querySelector("h1") ?? null),
          role: q(header?.querySelector(".title-role") ?? null),
          lead: q(header?.querySelector(".title-lead") ?? null),
        };
        [...(header?.querySelectorAll("[data-notes] li") ?? [])]
          .filter((li) => li.getClientRects().length > 0)
          .forEach((li, i) => {
            boxes[`note ${i}`] = q(li);
          });
        // Email, LinkedIn and GitHub (W8's three; the row also holds Case studies and Ask AI).
        const links = [
          ...document.querySelectorAll("main > header .title-contact a[href]"),
        ].filter(
          (a) =>
            a.getClientRects().length > 0 &&
            /^mailto:|linkedin\.com|github\.com/.test(
              a.getAttribute("href") ?? "",
            ),
        );
        return {
          boxes,
          header: header?.getBoundingClientRect().top ?? Number.NaN,
          plan:
            document
              .querySelector("main > [data-plan]")
              ?.getBoundingClientRect().top ?? Number.NaN,
          links: links.length,
          foot: Math.max(...links.map((a) => a.getBoundingClientRect().bottom)),
        };
      });
      for (const [name, box] of Object.entries(was.boxes)) {
        const got = read.boxes[name];
        if (!got || got.some((v, i) => Math.abs(v - (box[i] ?? 0)) > 0.5))
          moved.push(
            `${where} ${name}: ${JSON.stringify(got?.map((v) => Number(v.toFixed(1))))}, main's ${JSON.stringify(box)}`,
          );
      }
      const extra = Object.keys(read.boxes).filter(
        (name) => !(name in was.boxes),
      );
      if (extra.length)
        moved.push(`${where}: shown now, not on main: ${extra}`);
      for (const [name, got, want] of [
        ["main > header's top", read.header, was.header],
        ["[data-plan]'s top", read.plan, was.plan],
      ] as const)
        if (!(Math.abs(got - want) <= 0.5))
          moved.push(`${where} ${name}: ${got.toFixed(1)}, main's ${want}`);
      const left = height - read.foot;
      slack.push(`${where}: ${left.toFixed(1)} (main ${was.slack})`);
      expect.soft(read.links, `contact links shown at ${where}`).toBe(3);
      expect
        .soft(
          left,
          `the contact links' slack over the window's foot at ${where} (main's ${was.slack})`,
        )
        .toBeGreaterThanOrEqual(FOLD_MARGIN);
    } finally {
      await run.close();
    }
  }
  note(testInfo, "PF4 links' slack", slack.join("; "));
  expect.soft(moved, "boxes above the band that moved").toEqual([]);
});

// --- PF5 ---------------------------------------------------------------------------------------

/** "Wholly in view" (sprint 127, Iris's direction.md): the seat's 2D plank 8 px or more inside each edge of the band's window. */
const WHOLLY = 8;
const whollyIn = (read: FrameRead, seat: string) => {
  const box = read.planks[seat];
  return Boolean(
    box &&
      box[0] >= read.visible.left + WHOLLY &&
      box[1] <= read.visible.right - WHOLLY,
  );
};

/**
 * The faces on the default server (rule 1: the newest aboard that keep one, as many as the page
 * opens), D the newest, and a face whose seat frames the other end from the served frame: the first
 * walking back from D, so a step or ← reaches it from D.
 *
 * Sprint 127 moves the pick (.crew/sprint/127/decisions.md 3, Iris's rule 7): a face whose plank
 * already lies wholly in view moves nothing, since a cut that changes nothing a visitor needs is
 * motion under the face for nothing, and it would make Put it back land on a different frame than
 * the visitor had. So `m`, which must cut, is the first walking back whose plank is not wholly in
 * view with the band at rest on the served frame (122 on 4.0 today), read on the page; and `held`
 * is the first walking back that frames the other end yet lies wholly in view at the served frame
 * (a seat both ends hold: 125 on 2.1 today), which must leave the band where it is. Read at rest,
 * the band on its served end.
 */
async function outOfFrame(page: Page) {
  const faces = (await openRead(page)).faces.map((f) => Number(f.n));
  const d = faces.at(-1) ?? 0;
  const served = frameOf(NEWEST_SEAT);
  const read = await frameRead(page);
  const seatOf = (n: number) => SEAT_OF.get(n) ?? "";
  const m = [...faces]
    .reverse()
    .find(
      (n) =>
        frameOf(seatOf(n)) !== served &&
        read.planks[seatOf(n)] !== undefined &&
        !whollyIn(read, seatOf(n)),
    );
  const held = [...faces]
    .reverse()
    .find((n) => frameOf(seatOf(n)) !== served && whollyIn(read, seatOf(n)));
  return { faces, d, m, held, served };
}

/**
 * A face on a seat both ends hold, landed on by its address in a fresh document (decisions.md 3):
 * from the landing to 1 s after Put it back, every recorded frame keeps the band where it was
 * served, and its plank lies wholly in view (8 px), open and closed.
 */
async function heldStill(run: ModelRun, n: number) {
  const out: string[] = [];
  const seat = SEAT_OF.get(n) ?? "";
  await run.page.goto("about:blank");
  await run.page.goto(`/#${n}`);
  await run.waitFor(REST, FIRST).catch(() => null);
  await pause(1000);
  const open = await frameRead(run.page);
  if (!whollyIn(open, seat))
    out.push(
      `/#${n} (seat ${seat}, held by both ends): its plank isn't wholly in view: ${bandAt(open)}`,
    );
  await run.page
    .locator(`${openOf(n)} a[href="#ship"]`)
    .click({ timeout: 5000 });
  await pause(1000);
  const shut = await frameRead(run.page);
  if (!whollyIn(shut, seat))
    out.push(
      `/#${n} closed by Put it back: its plank isn't wholly in view: ${bandAt(shut)}`,
    );
  const moved = (await framesSeen(run.page)).filter(
    (left) => Math.abs(left) > 1,
  );
  if (moved.length)
    out.push(
      `/#${n} (seat ${seat}, wholly in view as served): the band moved through scrollLeft ${JSON.stringify([...new Set(moved)])}`,
    );
  return out;
}

/** The open face's painted area against the window, "" when it is shown and wholly inside. */
async function faceWhole(page: Page, n: number) {
  const read = await openRead(page);
  const face = read.faces.find((f) => f.n === String(n));
  if (!face?.shown || !face.area) return `face ${n} not shown`;
  const a = face.area;
  const [w, h] = await page.evaluate(() => [innerWidth, innerHeight]);
  return a.left >= -0.5 &&
    a.top >= -0.5 &&
    a.right <= (w ?? 0) + 0.5 &&
    a.bottom <= (h ?? 0) + 0.5
    ? ""
    : `face ${n} at ${JSON.stringify(a)}, outside the window`;
}

/**
 * The band under an open face n: cut to frameEnd of its seat. While a face is open the ship isn't
 * shown, so this reads the scroller: at its stern end the offset from the left is 0, at its bow
 * end the whole range (1 px), whichever side its origin is on. And every frame recorded since the
 * mark stood at `from` (its scrollLeft before the open) or where it landed: a cut, never a pan.
 */
async function cutTo(page: Page, n: number, from: number) {
  const seat = SEAT_OF.get(n) ?? "";
  const end = frameOf(seat);
  const at = (r: FrameRead) =>
    r.found &&
    r.max >= 1 &&
    Math.abs(r.pos - (end === "stern" ? 0 : r.max)) <= AT_END;
  // The chunk sets the band in the task that opens the face: give it a moment to land.
  let read = await frameRead(page);
  for (let i = 0; i < 20 && !at(read); i++) {
    await pause(100);
    read = await frameRead(page);
  }
  const out: string[] = [];
  if (!at(read))
    out.push(`face ${n} (seat ${seat}, "${end}"): the band ${bandAt(read)}`);
  const between = (await framesSeen(page)).filter(
    (left) => Math.abs(left - read.scrollLeft) > 1 && Math.abs(left - from) > 1,
  );
  if (between.length)
    out.push(
      `face ${n}: the band passed through scrollLeft ${JSON.stringify(between)} on its way from ${from.toFixed(1)} (a pan, not a cut)`,
    );
  return { out, read };
}

/**
 * After a close: the ship shows face n's plank wholly in frame and stays on that frame (Iris's call
 * 6): the band frames n's end by position, the plank inside the band's box, and for 1 s after the
 * close the scroller keeps the scrollLeft the cut set (no return to the served frame, no move).
 */
async function staysOn(page: Page, n: number, cut: FrameRead, how: string) {
  const seat = SEAT_OF.get(n) ?? "";
  await markFrames(page);
  await pause(1000);
  const read = await frameRead(page);
  const out: string[] = [];
  if (!standsAt(read, frameOf(seat)))
    out.push(
      `${how}: the ${frameOf(seat)} frame for ${n}'s seat ${seat} reads ${endOff(read, frameOf(seat)).toFixed(1)} px off: ${bandAt(read)}`,
    );
  const cutOff = seatCut(read, seat);
  if (cutOff) out.push(`${how}: ${cutOff}`);
  const moved = (await framesSeen(page)).filter(
    (left) => Math.abs(left - cut.scrollLeft) > 1,
  );
  if (moved.length)
    out.push(
      `${how}: the band moved from the cut's scrollLeft ${cut.scrollLeft.toFixed(1)} through ${JSON.stringify(moved)}`,
    );
  return out;
}

/** Boxes and scrollY that E22 and Z4 hold through an open and close. */
const pageStill = (page: Page) =>
  page.evaluate(() => {
    const q = (s: string) => {
      const r = document.querySelector(s)?.getBoundingClientRect();
      return r ? [r.left, r.top + scrollY, r.width, r.height] : null;
    };
    return {
      scrollY,
      boxes: {
        h1: q("main > header h1"),
        plan: q("main > [data-plan]"),
        contact: q("main > header .title-contact"),
        strip: q("main p[data-plank-strip]"),
      },
    };
  });

type Still = Awaited<ReturnType<typeof pageStill>>;

const stillBreaks = (a: Still, b: Still, where: string) => {
  const out: string[] = [];
  if (Math.abs(a.scrollY - b.scrollY) > 0.5)
    out.push(`${where}: scrollY ${b.scrollY}, was ${a.scrollY}`);
  for (const [k, box] of Object.entries(a.boxes)) {
    const got = b.boxes[k as keyof Still["boxes"]];
    if (
      (box === null) !== (got === null) ||
      box?.some((v, i) => Math.abs(v - (got?.[i] ?? Number.NaN)) > 0.5)
    )
      out.push(
        `${where}: ${k} at ${JSON.stringify(got)}, was ${JSON.stringify(box)}`,
      );
  }
  return out;
};

test("PF5 a face for an out-of-frame seat (check 5): at 390 x 664 and 320 x 568, with the chunk (Full and Calm), a face whose frameEnd(seat) differs from the served frame, opened by /#N, by a step from D's face and by ← from D's (the door's Enter, then ←), opens wholly in the window, and from the open on the band stands at frameEnd of that face's seat, cut there with no frame between (no pan); after Put it back, Escape or Back the ship shows that plank wholly in frame (its 2D plank inside the band's visible box, the band still at its end) and the page's boxes and scrollY are as before the open; without the chunk (Off with WebGL refused, scripts off) the face opens wholly in the window and closes by Put it back, and where the band stands is recorded, not failed (bringing a seat into frame there needs script). Since sprint 127 (decisions.md 3, Iris's rule 7): the face that must cut is the newest whose 2D plank isn't wholly in view (8 px) at the served frame, and a face on a seat both ends hold, wholly in view as served, landed by /#N moves the band on no frame and lies wholly in view open and after Put it back; the no pan is the cut's: the door's Enter here is at rest with D in view, so nothing walks, and a press from D's far end walks (WK1, e2e/band-walk.spec.ts)", async ({
  browser,
}, testInfo) => {
  test.setTimeout(900_000);
  const broken: string[] = [];
  const recorded: string[] = [];
  for (const [width, height] of SEAT_WINDOWS) {
    for (const mode of ["full", "calm"] as const) {
      const where = `${mode === "full" ? "Full" : "Calm"} at ${at(width, height)}`;
      // Scenario 1: the out-of-frame face by its address, in a fresh document; closed by Put it back.
      let run: ModelRun | null = null;
      try {
        run = await openModel(browser, { width, height, stored: mode });
        await run.context.addInitScript(recordFrames, PAN);
        await run.goto();
        await restPlayed(run, REST, FIRST);
        const { d, m, held, served, faces } = await outOfFrame(run.page);
        if (m === undefined) {
          broken.push(
            `${where}: no face of ${JSON.stringify(faces)} frames other than the served "${served}"`,
          );
          continue;
        }
        await run.page.goto("about:blank");
        await run.page.goto(`/#${m}`);
        await run.waitFor(SHOWN, FIRST).catch(() => null);
        // A fresh document's band is unscrolled, scrollLeft 0, whichever end it serves.
        const landed = await cutTo(run.page, m, 0);
        for (const b of landed.out) broken.push(`${where}, /#${m}: ${b}`);
        const whole = await faceWhole(run.page, m);
        if (whole) broken.push(`${where}, /#${m}: ${whole}`);
        await run.page
          .locator(`${openOf(m)} a[href="#ship"]`)
          .click({ timeout: 5000 });
        for (const b of await staysOn(
          run.page,
          m,
          landed.read,
          `/#${m} then Put it back`,
        ))
          broken.push(`${where}, ${b}`);

        // Sprint 127 (decisions.md 3): a seat both ends hold, in view as served, moves nothing.
        if (held === undefined)
          recorded.push(`${where}: no face on a seat both ends hold today`);
        else
          for (const b of await heldStill(run, held))
            broken.push(`${where}, ${b}`);

        // Scenario 2: D's face, then its steps back to the out-of-frame face; closed by Escape.
        await run.page.evaluate(() => scrollTo(0, 0));
        await run.page.goto("about:blank");
        await run.page.goto("/");
        await restPlayed(run, REST, FIRST);
        const before = await pageStill(run.page);
        const fromPos = (await frameRead(run.page)).scrollLeft;
        await markFrames(run.page);
        await focusDoor(run.page);
        await run.page.keyboard.press("Enter");
        await pause(600);
        for (let i = 0; i < faces.length; i++) {
          const hash = await run.page.evaluate(() => location.hash);
          if (hash === `#${m}`) break;
          const now = Number(hash.slice(1));
          const prev = faces[faces.indexOf(now) - 1];
          if (prev === undefined) break;
          await run.page
            .locator(`${openOf(now)} a[href="#${prev}"]`)
            .click({ timeout: 5000 });
          await pause(400);
        }
        const stepped = await cutTo(run.page, m, fromPos);
        for (const b of stepped.out)
          broken.push(`${where}, stepped from ${d} to ${m}: ${b}`);
        const whole2 = await faceWhole(run.page, m);
        if (whole2) broken.push(`${where}, stepped to ${m}: ${whole2}`);
        await run.page.keyboard.press("Escape");
        for (const b of await staysOn(
          run.page,
          m,
          stepped.read,
          `${m} closed by Escape`,
        ))
          broken.push(`${where}, ${b}`);
        for (const b of stillBreaks(
          before,
          await pageStill(run.page),
          `${where}, after Escape`,
        ))
          broken.push(b);
        await run.close();
        run = null;

        // Scenario 3: the door's Enter, then ← to the out-of-frame face; closed by Back.
        run = await openModel(browser, { width, height, stored: mode });
        await run.context.addInitScript(recordFrames, PAN);
        await run.goto();
        await restPlayed(run, REST, FIRST);
        const before3 = await pageStill(run.page);
        const from3 = (await frameRead(run.page)).scrollLeft;
        await markFrames(run.page);
        await focusDoor(run.page);
        await run.page.keyboard.press("Enter");
        await pause(600);
        for (let i = 0; i < faces.length; i++) {
          if ((await run.page.evaluate(() => location.hash)) === `#${m}`) break;
          await run.page.keyboard.press("ArrowLeft");
          await pause(400);
        }
        const walked = await cutTo(run.page, m, from3);
        for (const b of walked.out)
          broken.push(`${where}, ← from ${d} to ${m}: ${b}`);
        const whole3 = await faceWhole(run.page, m);
        if (whole3) broken.push(`${where}, ← to ${m}: ${whole3}`);
        await run.page.goBack();
        for (const b of await staysOn(
          run.page,
          m,
          walked.read,
          `${m} closed by Back`,
        ))
          broken.push(`${where}, ${b}`);
        const open = (await openRead(run.page)).faces.filter((f) => f.shown);
        if (open.length)
          broken.push(`${where}: Back left ${open.map((f) => f.n)} open`);
        for (const b of stillBreaks(
          before3,
          await pageStill(run.page),
          `${where}, after Back`,
        ))
          broken.push(b);
        if (run.errors.length)
          broken.push(`${where}: page errors ${JSON.stringify(run.errors)}`);
      } catch (error) {
        broken.push(`${where}: ${String(error)}`);
      } finally {
        await run?.close();
      }
    }
    // Without the chunk: the face opens and closes; the band's place recorded.
    for (const path of ["Off, WebGL refused", "scripts off"] as const) {
      const where = `${path} at ${at(width, height)}`;
      let run: ModelRun | null = null;
      try {
        run = await openOn(browser, path, width, height);
        const { m } = await outOfFrame(run.page);
        if (m === undefined) continue;
        await run.page.goto("about:blank");
        await run.page.goto(`/#${m}`);
        await pause(300);
        const whole = await faceWhole(run.page, m);
        if (whole) broken.push(`${where}, /#${m}: ${whole}`);
        const read = await frameRead(run.page);
        recorded.push(
          `${where}, /#${m} (seat ${SEAT_OF.get(m)}, "${frameOf(SEAT_OF.get(m))}"): ${bandAt(read)}`,
        );
        await run.page
          .locator(`${openOf(m)} a[href="#ship"]`)
          .click({ timeout: 5000 });
        await pause(300);
        const open = (await openRead(run.page)).faces.filter((f) => f.shown);
        if (open.length)
          broken.push(
            `${where}: Put it back left ${open.map((f) => f.n)} open`,
          );
      } catch (error) {
        broken.push(`${where}: ${String(error)}`);
      } finally {
        await run?.close();
      }
    }
  }
  note(testInfo, "PF5 without the chunk", recorded.join("; "));
  expect.soft(broken, "a face for an out-of-frame seat").toEqual([]);
});
