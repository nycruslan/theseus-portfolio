import { type Browser, expect, type Page } from "@playwright/test";
import { type Crew, crewTest as test, untilHome } from "./crew-feed";
import { FIXTURE_STUDIO, feedOf, toAnswer } from "./crew-live";
import { FIRST, note, pause, REST, restPlayed } from "./model";
import {
  aboardOf,
  hoverPick,
  moved,
  openOf,
  openRead,
  pickHolds,
  STRIP,
  stillBoxes,
} from "./open-face";
import { openPen, servedAsOf } from "./pen-live";
import {
  type FrameEnd,
  type FrameRead,
  focusDoor,
  frameOf,
  frameRead,
  framesSeen,
  markFrames,
  onDrawing,
  PAN,
  recordFrames,
  SEAT_WINDOWS,
  scrollBandTo,
} from "./phone-frame";
import { SEAT_OF } from "./retros";
import { recordsUpTo } from "./ship";
import { type ModelRun, openModel } from "./webgl";
import { at } from "./window";

// Sprint 127, Lb3: the walk on phones (.crew/sprint/127/contract.md, checks 1 to 6; Iris's
// direction.md, "What a check should hold", 1 to 12, for the detail and the timing), written before
// the build. Below 768, in Full, a press on the door when the newest plank's 2D plank isn't wholly
// in view walks the band to frameEnd of its seat, 400 ms on smoothstep, and the face opens on the
// frame it lands; everywhere else the band cuts unseen under an opaque face; the strip and the
// since line hand over to the face with no frame showing both and at most 40 ms showing neither;
// and every merged plank aboard keeps its face. The checks are WK ("walk"), WK1 to WK6, one a
// contract check. The frame rule and the band's reads are e2e/phone-frame.ts's (PF1 to PF5).
//
// Timing is read on Playwright's clock: the page rests in real time, then the clock is paused and
// stepped one 16 ms frame at a time, each frame read once its tasks and callbacks have run, and a
// clock-driven wait is bounded in clock steps, never wall time (STATE.md, sprint 125). The scroll
// timelines the 2D and the canvas follow are the browser's own and update on its real frames, so
// each step waits SNAP ms of real time before its read.

/** One frame of Playwright's clock (its requestAnimationFrame grid), ms. */
const FRAME = 16;
/** Real time a step waits for the browser's own frame (the scroll timeline's snapshot), ms. */
const SNAP = 40;
/** Iris's walk over the whole range: 400 ms, landing within 2 frames. */
const WALK_MS = 400;
/** The face wholly in by 600 ms of the press, plus 2 frames (Iris's check 5). */
const FACE_IN_MS = 600 + 2 * FRAME;
/** "Wholly in view": the seat's 2D plank 8 px or more inside each edge of the band's window. */
const WHOLLY = 8;
/** At 390 the band has moved 20 px or more by 100 ms (Iris's check 2). */
const BY_100_MS = 20;
/** The smoothstep fit: within 2 px at 100, 200 and 300 ms. */
const FIT_PX = 2;
/**
 * The fade's hole: Iris's "at most 40 ms with neither the strip's words nor the face's" (check 9),
 * read as at most 3 frames on the clock's 16 ms grid (her amendment, Atlas's message of sprint 127).
 */
const HOLE_FRAMES = 3;
/** How opaque "opaque" is: an opacity read to 3 places. */
const OPAQUE = 0.999;

/** Smoothstep, Iris's curve: 3u² − 2u³. */
const smooth = (u: number) => {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
};

/**
 * The records the walk is read on: up to sprint 127, whose plank on 3.1 is the newest there and is
 * out of view at the far end at 390 x 664 and 320 x 568, so its door walks. The door opens only the
 * newest plank, and a newest on a seat both ends hold (2.1, 4.1, and 6.0 at 320) has nothing to
 * walk: sprint 128's own retro seated it on 4.1 and reddened WK1, WK2 and WK4 on its branch, as
 * any such merge would on main (.crew/sprint/128/). Frozen records never rot; a deployed base
 * (PLAYWRIGHT_BASE_URL) is read as it stands, its newest whatever it is.
 */
const WALKS = 127;
let walksDir: string | undefined;

/**
 * Where WK1, WK2 and WK4 load `/`: a site reading the records up to WALKS (the feed resting, one
 * kept site a worker), once it serves them, or the deployed base as it stands. `pinned` is
 * false on the deployed base, where the newest isn't held to WALKS; `failed` says why a site never
 * served the records.
 */
async function walkBase(crew: Crew) {
  if (process.env.PLAYWRIGHT_BASE_URL)
    return { base: "", pinned: false, failed: null };
  walksDir ??= recordsUpTo(WALKS).dir;
  const site = await crew.site(
    "wk-walks",
    { fixture: "resting" },
    true,
    walksDir,
  );
  const home = await untilHome(site.baseURL, "resting");
  return {
    base: site.baseURL,
    pinned: true,
    failed:
      home.seen === "resting"
        ? null
        : `the site on the records up to ${WALKS} showed ${home.seen}, not resting`,
  };
}

/** The pinned site's door opens WALKS, or the read can't be the walk it claims. */
const notPinned = (pinned: boolean, d: number, where: string) =>
  pinned && d !== WALKS
    ? `${where}: the door on the records up to ${WALKS} opens ${d}, not ${WALKS}`
    : null;

/** Holds the page's clock a little ahead of its now (pen-live.ts pauseSoon's method). */
async function holdClock(page: Page) {
  for (let attempt = 1; ; attempt++) {
    const now = await page.evaluate(() => Date.now());
    try {
      await page.clock.pauseAt(now + 200 * attempt);
      return;
    } catch (error) {
      if (attempt >= 5 || !/past/i.test(String(error))) throw error;
    }
  }
}

/**
 * `/` at a phone window in Full (or Calm stored), with touch, the band's frames recorded from the
 * first script, Playwright's clock installed flowing; at rest with the replay played, then the
 * clock held. The mount's own frames are returned: a walk never runs at mount.
 */
async function openHeld(
  browser: Browser,
  width: number,
  height: number,
  stored?: "calm",
  base = "",
) {
  const run = await openModel(browser, {
    width,
    height,
    touch: true,
    ...(stored ? { stored } : {}),
  });
  await run.context.addInitScript(recordFrames, PAN);
  await run.page.clock.install();
  await run.goto(`${base}/`);
  await restPlayed(run, REST, FIRST);
  const mount = await framesSeen(run.page);
  await holdClock(run.page);
  return { run, mount };
}

/** The door's plank (its href's number), its seat and the end that frames it. */
async function doorOf(page: Page) {
  const href = await page.evaluate(
    () =>
      [...document.querySelectorAll("main a.face-door")]
        .find((a) => a.getClientRects().length > 0)
        ?.getAttribute("href") ?? "",
  );
  const d = Number(href.slice(1));
  const seat = SEAT_OF.get(d) ?? "";
  return { d, seat, end: frameOf(seat) };
}

/** Where the band's offset from the left stands when it frames `end` (0 at the stern, max at the bow). */
const endPos = (read: FrameRead, end: FrameEnd) =>
  end === "stern" ? 0 : read.max;

/** The seat's 2D plank wholly in the band's window: 8 px or more inside each edge. */
function whollyIn(read: FrameRead, seat: string) {
  const box = read.planks[seat];
  if (!box) return false;
  return (
    box[0] >= read.visible.left + WHOLLY &&
    box[1] <= read.visible.right - WHOLLY
  );
}

/** Scrolls the band to the end that doesn't frame `end`, and waits a real frame for its timeline. */
async function toFarEnd(page: Page, end: FrameEnd) {
  const read = await frameRead(page);
  const far = endPos(read, end === "stern" ? "bow" : "stern");
  await scrollBandTo(page, read.scrollLeft + (far - read.pos));
  await pause(SNAP * 2);
  return frameRead(page);
}

/**
 * One frame as a visitor meets it: the band's offset, the address, the faces shown and how opaque,
 * the strip's, the since line's and the door's cue's boxes and ink, the page's scroll, the 2D
 * outline's and the canvas's left edges, the door's focus and the band's ring, and the history
 * entry. Opacity is the product up the tree, so a layer's fade on the face's holder counts.
 */
function tickRead(page: Page) {
  return page.evaluate(
    ({ pan, strip }) => {
      const op = (el: Element | null) => {
        let o = 1;
        for (
          let e = el;
          e && e !== document.documentElement;
          e = e.parentElement
        )
          o *= Number(getComputedStyle(e).opacity);
        return o;
      };
      const shows = (el: Element | null) =>
        el !== null &&
        el.getClientRects().length > 0 &&
        el.checkVisibility({ visibilityProperty: true }) &&
        op(el) > 0;
      const box = (el: Element | null) => {
        if (!el || el.getClientRects().length === 0) return null;
        const r = el.getBoundingClientRect();
        return [r.left, r.top + scrollY, r.width, r.height].map(
          (v) => Math.round(v * 100) / 100,
        );
      };
      const ink = (el: Element | null) =>
        el
          ? {
              box: box(el),
              op: Math.round(op(el) * 1000) / 1000,
              shown: shows(el),
            }
          : null;
      const scroller = document.querySelector(pan);
      const cs = scroller ? getComputedStyle(scroller) : null;
      const max = scroller ? scroller.scrollWidth - scroller.clientWidth : 0;
      const left = scroller?.scrollLeft ?? Number.NaN;
      const door =
        [...document.querySelectorAll<HTMLElement>("main a.face-door")].find(
          (a) => a.getClientRects().length > 0,
        ) ?? null;
      const cue =
        door?.querySelector(":scope > span:not(.sr-only)") ?? door ?? null;
      const since =
        [...document.querySelectorAll("main > header [data-since]")].find(
          (el) => el.getClientRects().length > 0,
        ) ?? null;
      const sheet = document.querySelector("main.sheet, .sheet");
      const ring = sheet ? getComputedStyle(sheet, "::after") : null;
      const outline = document.querySelector(
        "main > [data-plan] .plan-narrow .ln-outline",
      );
      const canvas = document.querySelector("[data-model] canvas");
      return {
        t: performance.now(),
        left,
        pos: cs?.direction === "rtl" ? max + left : left,
        max,
        hash: location.hash,
        path: location.pathname,
        faces: [...document.querySelectorAll("[data-open-face]")]
          .filter((f) => shows(f))
          .map((f) => ({
            n: f.getAttribute("data-open-face") ?? "",
            op: Math.round(op(f) * 1000) / 1000,
          })),
        target: document.querySelector("[data-open-face]:target")?.id ?? null,
        strip: ink(document.querySelector(strip)),
        since: ink(since),
        cue: ink(cue),
        scrollX,
        scrollY,
        sideways:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
        outline:
          outline && outline.getClientRects().length > 0
            ? outline.getBoundingClientRect().left
            : null,
        canvas:
          canvas && canvas.getClientRects().length > 0
            ? canvas.getBoundingClientRect().left
            : null,
        focus: {
          door: door !== null && document.activeElement === door,
          visible: door?.matches(":focus-visible") ?? false,
          ring:
            ring && ring.content !== "none" && ring.content !== "normal"
              ? Number.parseFloat(ring.borderTopWidth)
              : 0,
        },
        entry:
          (
            window as Window & {
              navigation?: { currentEntry?: { index: number } };
            }
          ).navigation?.currentEntry?.index ?? Number.NaN,
      };
    },
    { pan: PAN, strip: STRIP },
  );
}
type Tick = Awaited<ReturnType<typeof tickRead>>;

/** Steps the held clock `count` frames, reading each; stops early once `done` holds. */
async function stepFrames(
  page: Page,
  count: number,
  done?: (ticks: Tick[]) => boolean,
) {
  const ticks: Tick[] = [];
  for (let i = 0; i < count; i++) {
    await page.clock.runFor(FRAME);
    await pause(SNAP);
    ticks.push(await tickRead(page));
    if (done?.(ticks)) break;
  }
  return ticks;
}

/** The face's words and the strip's: no frame with both, and no run with neither past HOLE_FRAMES. */
function fadeBreaks(ticks: readonly Tick[], how: string) {
  const out: string[] = [];
  let hole: Tick[] = [];
  const closeHole = () => {
    const first = hole[0];
    const last = hole.at(-1);
    if (first && last && hole.length > HOLE_FRAMES)
      out.push(
        `${how}: ${hole.length} frames (${Math.round(first.t - (ticks[0]?.t ?? 0))} to ${Math.round(last.t - (ticks[0]?.t ?? 0))} ms) show neither the strip's words nor a face's`,
      );
    hole = [];
  };
  for (const tick of ticks) {
    const words = Boolean(tick.strip?.shown || tick.since?.shown);
    const face = tick.faces.length > 0;
    if (words && face)
      out.push(
        `${how}: at ${Math.round(tick.t - (ticks[0]?.t ?? 0))} ms the strip's words (opacity ${tick.strip?.op}, the since line's ${tick.since?.op ?? "none"}) and face ${tick.faces.map((f) => `${f.n} at ${f.op}`).join(", ")} both show`,
      );
    if (!words && !face) hole.push(tick);
    else closeHole();
  }
  closeHole();
  return out;
}

/** The press's own task, read at once (the clock held): tick 0 of every series below. */
async function pressDoor(page: Page, how: "Enter" | "tap") {
  if (how === "Enter") {
    const href = await focusDoor(page);
    if (href === null) throw new Error("no shown door to focus");
    await page.keyboard.press("Enter");
  } else {
    const read = await frameRead(page);
    const { x, y } = onDrawing(read);
    await page.touchscreen.tap(x, y);
  }
}

// --- WK1 ---------------------------------------------------------------------------------------

/** What the walk must do, frame by frame, from `before` (the press's task) to the end of `ticks`. */
function walkBreaks(
  before: Tick,
  t0: number,
  ticks: readonly Tick[],
  end: FrameEnd,
  d: number,
  width: number,
  still: {
    before: Record<string, number[] | null>;
    during: Record<string, number[] | null>[];
  },
  drew: number,
  where: string,
) {
  const out: string[] = [];
  const target = end === "stern" ? 0 : before.max;
  const range = Math.abs(target - before.pos);
  const ms = (tick: Tick) => tick.t - t0;
  const along = (tick: Tick) => Math.abs(tick.pos - before.pos);
  const land = ticks.findIndex((tick) => Math.abs(tick.pos - target) <= 0.5);
  const landed = ticks[land];
  // Moved on the first frame after the press: 1 px or more (Chromium scrolls in whole px; Iris's
  // amendment, Atlas's message of sprint 127).
  const next = ticks[1];
  if (!next || along(next) < 1)
    out.push(
      `${where}: the band hadn't moved on the first frame after the press (${next ? `${along(next).toFixed(1)} px at ${ms(next).toFixed(0)} ms` : "no frame"})`,
    );
  // The curve is read against the walk's own clock (Iris's amendment): each frame's offset against
  // smoothstep at the time of the step that set it. The walk's clock starts at the press or at its
  // first frame, which the clock's grid puts up to a frame later, so one start, `lag` ms after the
  // press, is fitted to all three marks; every read on this clock is the step's own, never a frame
  // late.
  const walkAt = (tick: Tick, lag: number) => ms(tick) - lag;
  const nearest = (mark: number, lag: number) =>
    ticks.find((tick) => Math.abs(walkAt(tick, lag) - mark) <= FRAME / 2);
  const offBy = (mark: number, lag: number) => {
    const tick = nearest(mark, lag);
    return tick
      ? Math.abs(along(tick) - range * smooth(walkAt(tick, lag) / WALK_MS))
      : Number.POSITIVE_INFINITY;
  };
  const MARKS = [100, 200, 300];
  const lag = Array.from({ length: FRAME + 1 }, (_, k) => k).reduce(
    (best, k) =>
      Math.max(...MARKS.map((m) => offBy(m, k))) <
      Math.max(...MARKS.map((m) => offBy(m, best)))
        ? k
        : best,
  );
  if (width === 390) {
    const at100 = nearest(100, lag);
    if (!at100 || along(at100) < BY_100_MS)
      out.push(
        `${where}: ${at100 ? along(at100).toFixed(1) : "?"} px by the step at 100 ms (the walk's clock ${lag} ms after the press), under ${BY_100_MS}`,
      );
  }
  if (!landed)
    out.push(
      `${where}: the band never reached frameEnd's ${end} (offset ${ticks.at(-1)?.pos.toFixed(1)} of ${before.max}, wanted ${target})`,
    );
  else if (Math.abs(ms(landed) - WALK_MS) > 2 * FRAME)
    out.push(
      `${where}: landed at ${ms(landed).toFixed(0)} ms, not ${WALK_MS} ± ${2 * FRAME}`,
    );
  for (const mark of MARKS) {
    const tick = nearest(mark, lag);
    if (!tick) {
      out.push(`${where}: no frame near ${mark} ms`);
      continue;
    }
    if (offBy(mark, lag) > FIT_PX)
      out.push(
        `${where}: at ${walkAt(tick, lag).toFixed(0)} ms of the walk (its clock ${lag} ms after the press) ${along(tick).toFixed(1)} px along, smoothstep says ${(range * smooth(walkAt(tick, lag) / WALK_MS)).toFixed(1)}`,
      );
  }
  // Until it lands: the address, no face, the strip's, the since line's and the cue's boxes and
  // ink, every box above the band, and the page's scroll.
  const until = land < 0 ? ticks : ticks.slice(0, land);
  const holdsInk = (
    name: string,
    was: Tick["strip"],
    now: Tick["strip"],
    tick: Tick,
  ) => {
    if (!was) return;
    const moved =
      !now?.box ||
      !was.box ||
      was.box.some((v, i) => Math.abs(v - (now.box?.[i] ?? Number.NaN)) > 0.5);
    if (moved || !now?.shown || (now?.op ?? 0) < OPAQUE)
      out.push(
        `${where}: at ${ms(tick).toFixed(0)} ms the ${name} reads ${JSON.stringify(now)}, was ${JSON.stringify(was)}`,
      );
  };
  for (const [i, tick] of until.entries()) {
    if (tick.hash !== before.hash || tick.path !== before.path)
      out.push(
        `${where}: at ${ms(tick).toFixed(0)} ms, before the landing, the address is ${tick.path}${tick.hash}`,
      );
    if (tick.faces.length > 0)
      out.push(
        `${where}: at ${ms(tick).toFixed(0)} ms, before the landing, face ${tick.faces.map((f) => `${f.n} at ${f.op}`).join(", ")} shows`,
      );
    holdsInk("strip", before.strip, tick.strip, tick);
    holdsInk("since line", before.since, tick.since, tick);
    holdsInk("door's cue", before.cue, tick.cue, tick);
    if (
      Math.abs(tick.scrollY - before.scrollY) > 0.5 ||
      tick.scrollX !== 0 ||
      tick.sideways !== 0
    )
      out.push(
        `${where}: at ${ms(tick).toFixed(0)} ms scrollY ${tick.scrollY} (was ${before.scrollY}), scrollX ${tick.scrollX}, the page's sideways overflow ${tick.sideways}`,
      );
    const boxes = still.during[i];
    if (boxes)
      for (const m of moved(still.before, boxes))
        out.push(`${where}: at ${ms(tick).toFixed(0)} ms above the band, ${m}`);
  }
  // Registered: the 2D outline and the canvas share one translate on every frame (0.5 px). On the
  // stepped clock the scroll timeline updates only on frames the browser renders, so a frame's
  // translate can lag its scrollLeft by one: neither is read against the scroll mid-walk (Iris,
  // Atlas's message of sprint 127). Only the last frame, the band long still, is: the drawing
  // followed the walk the whole way, so the pair can't pass by both standing still.
  for (const tick of ticks) {
    if (
      tick.outline === null ||
      tick.canvas === null ||
      before.outline === null ||
      before.canvas === null
    ) {
      out.push(
        `${where}: no 2D outline or canvas to read at ${ms(tick).toFixed(0)} ms`,
      );
      break;
    }
    const twoD = tick.outline - before.outline;
    const threeD = tick.canvas - before.canvas;
    if (Math.abs(twoD - threeD) > 0.5)
      out.push(
        `${where}: at ${ms(tick).toFixed(0)} ms the 2D moved ${twoD.toFixed(2)} px and the canvas ${threeD.toFixed(2)}`,
      );
  }
  const rested = ticks.at(-1);
  if (rested?.outline != null && before.outline !== null) {
    const shift = -(rested.pos - before.pos);
    const twoD = rested.outline - before.outline;
    if (Math.abs(twoD - shift) > 0.5)
      out.push(
        `${where}: once still, the 2D moved ${twoD.toFixed(2)} px for the scroll's ${shift.toFixed(2)}`,
      );
  }
  if (drew > 0)
    out.push(`${where}: the model drew ${drew} frames during the walk`);
  // The landing: #d on the landing frame (or in the task right after it), the face wholly in by
  // 600 ms and 2 frames, the fade as the rider says, one face.
  if (landed) {
    const hashed = ticks.findIndex((tick) => tick.hash === `#${d}`);
    if (hashed < land || hashed > land + 1)
      out.push(
        `${where}: the address became #${d} at frame ${hashed} (${hashed >= 0 ? ms(ticks[hashed] as Tick).toFixed(0) : "never"} ms), the band landed at frame ${land} (${ms(landed).toFixed(0)} ms)`,
      );
    for (const b of fadeBreaks(
      ticks.slice(Math.max(0, land - 1)),
      `${where}, the landing's fade`,
    ))
      out.push(b);
  }
  const whole = ticks.find((tick) =>
    tick.faces.some((f) => f.n === String(d) && f.op >= OPAQUE),
  );
  if (!whole || ms(whole) > FACE_IN_MS)
    out.push(
      `${where}: face ${d} wholly in at ${whole ? `${ms(whole).toFixed(0)} ms` : "no frame"}, not by ${FACE_IN_MS}`,
    );
  const others = [
    ...new Set(ticks.flatMap((tick) => tick.faces.map((f) => f.n))),
  ].filter((n) => n !== String(d));
  if (others.length) out.push(`${where}: other faces showed: ${others}`);
  const last = ticks.at(-1);
  if (last && last.entry !== before.entry + 1)
    out.push(
      `${where}: the history entry went from ${before.entry} to ${last.entry}, not one push`,
    );
  return out;
}

/**
 * The walk's interrupts, every frame from the press (`ticks`, the interrupt's own task at `stop`):
 * a walk under way before it, then the band held where the interrupt found it, and on no frame an
 * address, a face or a new history entry.
 */
function heldBreaks(
  before: Tick,
  ticks: readonly Tick[],
  stop: number,
  where: string,
) {
  const out: string[] = [];
  const at = ticks[stop];
  if (!at || Math.abs(at.pos - before.pos) < 1)
    out.push(
      `${where}: no walk under way at the interrupt (offset ${at?.pos.toFixed(1)} from ${before.pos.toFixed(1)}), so it stopped nothing`,
    );
  const after = ticks.slice(stop);
  const movedOn = after.filter(
    (tick) => at && Math.abs(tick.pos - at.pos) > 0.5,
  );
  if (at && movedOn.length)
    out.push(
      `${where}: the band moved on from ${at.pos.toFixed(1)}, where the interrupt found it, on ${movedOn.length} frames, to ${movedOn.at(-1)?.pos.toFixed(1)}`,
    );
  const opened = ticks.filter(
    (tick) => tick.hash !== before.hash || tick.faces.length > 0,
  );
  if (opened.length)
    out.push(
      `${where}: on ${opened.length} frames an address or a face, the first ${opened[0]?.hash || "(none)"} with ${JSON.stringify(opened[0]?.faces)}`,
    );
  const last = ticks.at(-1);
  if (last && last.entry !== before.entry)
    out.push(
      `${where}: the history entry moved from ${before.entry} to ${last.entry}`,
    );
  return out;
}

/**
 * Back to `/` closed and at rest before the next scenario: any walk a red left running lands, a
 * face left open is closed by Escape (a Back, whose traversal lands in real time), and the close's
 * own fade runs out, stepped until no face shows and [data-model] has no data-unloft (Pixel on
 * 6f0d63b: a scenario started one frame into the close's 200 ms fade read that fade as its own).
 * Bounded in clock steps.
 */
async function closed(page: Page) {
  // A walk a red left running lands first: 30 frames are past any walk's 400 ms.
  await stepFrames(page, 30);
  if ((await page.evaluate(() => location.hash)) !== "") {
    await page.keyboard.press("Escape");
    for (let i = 0; i < 30; i++) {
      await stepFrames(page, 1);
      if ((await page.evaluate(() => location.hash)) === "") break;
      await pause(60);
    }
  }
  for (let i = 0; i < 40; i++) {
    const [tick] = await stepFrames(page, 1);
    const fading = await page.evaluate(() =>
      document.querySelector("[data-model]")?.hasAttribute("data-unloft"),
    );
    if (!fading && tick && tick.faces.length === 0) return;
  }
}

test(`WK1 the walk (check 1; Iris's 1 to 6): in Full at 390 x 664 and 320 x 568, with touch: the band never moves from load to rest; a press on the door with D's plank wholly in view (${WHOLLY} px inside each edge of the band's window), at rest and with the band ${2} px off its end, moves no frame and opens D's face; from D's far end a press (Enter at 390, a tap at 320) walks the band: 1 px or more on the first frame after the press, ${BY_100_MS} px or more by the step at 100 ms at 390, landing on frameEnd of D's seat at ${WALK_MS} ms ± 2 frames, each step's offset within ${FIT_PX} px of smoothstep (3u² − 2u³) at the step's own time on the walk's clock (one start fitted, the press or up to a frame after it) at 100, 200 and 300 ms (Iris's amendment); until it lands the address holds, no face shows, the strip, the since line and the door's cue keep their boxes (0.5 px) and full ink, every box above the band holds (0.5 px), scrollY holds, scrollX and the page's sideways overflow stay 0; on every frame the 2D outline and the canvas share one translate (0.5 px), the scroll's once the band is still and the model draws no frame; #D is set on the landing frame (or the task right after), the face fades as the rider says (WK3's rule) and is wholly opaque by ${FACE_IN_MS} ms, no other face shows and one history entry is pushed; Escape 160 ms into a walk, or a touch on the band held 160 ms, stops it where it stands with no face, no address and no entry; a second Enter 96 ms in walks on to one face, one hashchange and one entry, the band never turning back. Read on Playwright's clock, one 16 ms frame a step; on a site reading the records up to sprint ${WALKS}, whose newest plank walks at both windows`, async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(600_000);
  const broken: string[] = [];
  const lines: string[] = [];
  const { base, pinned, failed } = await walkBase(crew);
  expect(failed, "the walk's records served").toBeNull();
  for (const [width, height] of SEAT_WINDOWS) {
    const where = `Full at ${at(width, height)}`;
    const how = width === 390 ? "Enter" : "tap";
    let run: ModelRun | null = null;
    try {
      const opened = await openHeld(browser, width, height, undefined, base);
      run = opened.run;
      const { page } = run;
      if (new Set(opened.mount).size > 1)
        broken.push(
          `${where}: the band moved between load and rest: ${JSON.stringify(opened.mount)}`,
        );
      const { d, seat, end } = await doorOf(page);
      const unpinned = notPinned(pinned, d, where);
      if (unpinned) {
        broken.push(unpinned);
        continue;
      }
      // Iris's "never while D's plank is wholly in view": at rest, and 2 px off the end.
      for (const off of [0, 2]) {
        const read = await frameRead(page);
        // Off its end toward the far one, in the offset from the left either origin reads alike.
        const want = endPos(read, end) + (end === "stern" ? off : -off);
        if (off) await scrollBandTo(page, read.scrollLeft + (want - read.pos));
        await pause(SNAP * 2);
        const now = await frameRead(page);
        if (!whollyIn(now, seat)) {
          broken.push(
            `${where}: D's plank ${seat} isn't wholly in view ${off} px off its end, so the no-walk read can't run`,
          );
          continue;
        }
        const before = await tickRead(page);
        await pressDoor(page, how);
        const ticks = [await tickRead(page), ...(await stepFrames(page, 20))];
        const shifted = ticks.filter((t) => Math.abs(t.pos - before.pos) > 0.5);
        if (shifted.length)
          broken.push(
            `${where}, D wholly in view ${off} px off its end: the band moved to ${shifted.map((t) => t.pos.toFixed(1)).join(", ")}`,
          );
        if (!ticks.some((t) => t.hash === `#${d}`))
          broken.push(
            `${where}, D wholly in view ${off} px off its end: #${d} never opened`,
          );
        await closed(page);
      }

      // The walk, from D's far end.
      const far = await toFarEnd(page, end);
      if (whollyIn(far, seat)) {
        broken.push(
          `${where}: D's plank ${seat} is wholly in view at the far end; nothing to walk`,
        );
        continue;
      }
      const before = await tickRead(page);
      const stillBefore = await stillBoxes(page);
      const framesBefore = (await run.frames()).length;
      const t0 = await page.evaluate(() => performance.now());
      await pressDoor(page, how);
      const ticks: Tick[] = [await tickRead(page)];
      const during: Record<string, number[] | null>[] = [
        await stillBoxes(page),
      ];
      for (let i = 0; i < 60; i++) {
        await page.clock.runFor(FRAME);
        await pause(SNAP);
        ticks.push(await tickRead(page));
        during.push(await stillBoxes(page));
      }
      const frames = await run.frames();
      const landAt =
        ticks.find((t) => t.hash !== before.hash)?.t ??
        Number.POSITIVE_INFINITY;
      const drew = frames
        .slice(framesBefore)
        .filter((f) => f.t >= t0 && f.t < landAt).length;
      lines.push(
        `${where}: D ${d} on ${seat} (${end}), from offset ${before.pos} of ${before.max}: ${ticks
          .map(
            (t) =>
              `${Math.round(t.t - t0)}:${t.pos}${t.hash ? t.hash : ""}${t.faces.length ? `@${t.faces[0]?.op}` : ""}`,
          )
          .join(" ")}`,
      );
      for (const b of walkBreaks(
        before,
        t0,
        ticks,
        end,
        d,
        width,
        { before: stillBefore, during },
        drew,
        `${where}, a ${how === "Enter" ? "press of Enter" : "tap"} from the far end`,
      ))
        broken.push(b);

      // Escape 160 ms in.
      await closed(page);
      await toFarEnd(page, end);
      const esc = await tickRead(page);
      await pressDoor(page, "Enter");
      const under = [await tickRead(page), ...(await stepFrames(page, 10))];
      await page.keyboard.press("Escape");
      const escaped = [...under, await tickRead(page)];
      for (const b of heldBreaks(
        esc,
        [...escaped, ...(await stepFrames(page, 40))],
        escaped.length - 1,
        `${where}, Escape 160 ms into the walk`,
      ))
        broken.push(b);

      // A touch on the band, held, 160 ms in, then cancelled (no tap, so no press).
      await closed(page);
      await toFarEnd(page, end);
      const touched = await tickRead(page);
      await pressDoor(page, "Enter");
      const under2 = [await tickRead(page), ...(await stepFrames(page, 10))];
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [onDrawing(await frameRead(page))],
      });
      const fingered = [...under2, await tickRead(page)];
      const holding = await stepFrames(page, 10);
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchCancel",
        touchPoints: [],
      });
      await cdp.detach();
      for (const b of heldBreaks(
        touched,
        [...fingered, ...holding, ...(await stepFrames(page, 40))],
        fingered.length - 1,
        `${where}, a touch on the band 160 ms into the walk`,
      ))
        broken.push(b);

      // Two presses: one walk on, one face, one hashchange, one entry.
      await closed(page);
      await toFarEnd(page, end);
      await page.evaluate(() => {
        const w = window as Window & { __wkHashes?: number };
        w.__wkHashes = 0;
        addEventListener("hashchange", () => {
          w.__wkHashes = (w.__wkHashes ?? 0) + 1;
        });
      });
      const twice = await tickRead(page);
      await pressDoor(page, "Enter");
      const first = await stepFrames(page, 6);
      await pressDoor(page, "Enter");
      const second = await stepFrames(page, 60);
      const all = [...first, ...second];
      const hashes = await page.evaluate(
        () => (window as Window & { __wkHashes?: number }).__wkHashes ?? 0,
      );
      const target = endPos(far, end);
      const toward = Math.sign(target - twice.pos);
      const back = all.filter(
        (t, i) =>
          i > 0 && Math.sign(t.pos - (all[i - 1]?.pos ?? t.pos)) === -toward,
      );
      const shown = [...new Set(all.flatMap((t) => t.faces.map((f) => f.n)))];
      if (
        hashes !== 1 ||
        (all.at(-1)?.entry ?? Number.NaN) !== twice.entry + 1 ||
        shown.join() !== String(d) ||
        back.length > 0 ||
        Math.abs((all.at(-1)?.pos ?? Number.NaN) - target) > 0.5
      )
        broken.push(
          `${where}, two presses 96 ms apart: ${hashes} hashchanges, entry ${twice.entry} to ${all.at(-1)?.entry}, faces shown ${JSON.stringify(shown)}, ${back.length} frames turning back, the band ending at ${all.at(-1)?.pos} (frameEnd's ${target})`,
        );
      if (run.errors.length)
        broken.push(`${where}: page errors ${JSON.stringify(run.errors)}`);
    } catch (error) {
      broken.push(`${where}: ${String(error)}`);
    } finally {
      await run?.close();
    }
  }
  note(testInfo, "WK1 the walk, ms:offset#address@opacity", lines.join(" || "));
  expect.soft(broken, "the walk").toEqual([]);
});

test.describe("on the feed's live fixture", () => {
  test.skip(
    Boolean(process.env.PLAYWRIGHT_BASE_URL),
    "the feed's sites need this checkout's build",
  );
  test("WK1 only a press walks (check 1; Iris's 1): on the live fixture in Full at rest at 390 x 664, the band scrolled to the far end from frameEnd of D's seat, a poll with the same answer, a feed change (to the open fixture) and a merge's rest (the resting fixture) each applied leave the band where it stands (1 px) on every frame, with no address and no face", async ({
    browser,
    crew,
  }) => {
    test.setTimeout(300_000);
    const site = await crew.site("wk-live", { fixture: "live" }, true);
    const home = await untilHome(site.baseURL, "live");
    expect(home.seen, "the live site's / shows live").toBe("live");
    const served = await servedAsOf(site.baseURL);
    const live = await openPen(browser, `${site.baseURL}/`, {
      width: 390,
      height: 664,
      touch: true,
      start: (served ?? Date.now()) + 1000,
      first: { json: toAnswer(feedOf("live"), FIXTURE_STUDIO) },
      wait: "rest",
      played: true,
    });
    try {
      const { page } = live;
      await page.addInitScript(recordFrames, PAN);
      await page.evaluate(recordFrames, PAN);
      const { end } = await doorOf(page);
      const far = await toFarEnd(page, end);
      expect
        .soft(far.max, "the band can scroll at 390 x 664")
        .toBeGreaterThan(1);
      await markFrames(page);
      const strip = () =>
        page.evaluate(
          (s) => document.querySelector(s)?.textContent ?? "",
          STRIP,
        );
      const words = [await strip()];
      for (const [what, answer] of [
        ["a poll", feedOf("live")],
        ["a feed change", feedOf("open")],
        ["a merge's rest", feedOf("resting")],
      ] as const) {
        live.answer({ json: toAnswer(answer, FIXTURE_STUDIO) });
        const asks = await live.tickToAsk();
        await page.clock.runFor(2000);
        await pause(500);
        words.push(await strip());
        expect.soft(asks, `the poll asked for ${what}`).toBeGreaterThan(0);
        const now = await frameRead(page);
        expect
          .soft(
            Math.abs(now.scrollLeft - far.scrollLeft),
            `the band after ${what} (scrollLeft ${now.scrollLeft}, was ${far.scrollLeft})`,
          )
          .toBeLessThanOrEqual(1);
        const read = await openRead(page);
        expect
          .soft(
            [read.hash, read.faces.filter((f) => f.shown).map((f) => f.n)],
            `the address and the faces after ${what}`,
          )
          .toEqual(["", []]);
      }
      expect
        .soft(
          new Set(words).size,
          `the strip's words changed with the feed (${JSON.stringify(words)})`,
        )
        .toBeGreaterThan(1);
      expect
        .soft(
          (await framesSeen(page)).filter(
            (left) => Math.abs(left - far.scrollLeft) > 1,
          ),
          "frames where the band stood elsewhere while the feed changed",
        )
        .toEqual([]);
    } finally {
      await live.close();
    }
  });
});

// --- WK2 ---------------------------------------------------------------------------------------

/**
 * Every frame from the first script (an init script): the band's scrollLeft, the face open by the
 * address and its opacity up the tree, and, on a frame where the scrollLeft changed, whether the
 * open face's 2D plank was wholly in the band's window (8 px) on the frame before.
 */
function recordCuts(wholly: number) {
  type Cut = {
    t: number;
    from: number;
    to: number;
    n: string | null;
    op: number;
    wasIn: boolean | null;
  };
  const w = window as Window & { __wkCuts?: Cut[]; __wkLast?: number };
  w.__wkCuts = [];
  let rects = new Map<string, [number, number]>();
  let vis: [number, number] = [0, 0];
  const tick = () => {
    const pan = document.querySelector("main > header [data-pan]");
    const target = document.querySelector("[data-open-face]:target");
    if (pan) {
      const left = pan.scrollLeft;
      const last = w.__wkLast;
      if (last !== undefined && Math.abs(left - last) > 0.5) {
        let op = 1;
        for (
          let e: Element | null = target;
          e && e !== document.documentElement;
          e = e.parentElement
        )
          op *= Number(getComputedStyle(e).opacity);
        const n = target?.getAttribute("data-open-face") ?? null;
        const box = n === null ? undefined : rects.get(n);
        w.__wkCuts?.push({
          t: performance.now(),
          from: last,
          to: left,
          n,
          op: target ? Math.round(op * 1000) / 1000 : 0,
          wasIn: box
            ? box[0] >= vis[0] + wholly && box[1] <= vis[1] - wholly
            : null,
        });
      }
      w.__wkLast = left;
    }
    const plan = document.querySelector("main > [data-plan]");
    const p = plan?.getBoundingClientRect();
    if (p)
      vis = [
        Math.max(0, p.left),
        Math.min(document.documentElement.clientWidth, p.right),
      ];
    rects = new Map();
    for (const path of plan?.querySelectorAll(
      ".plan-narrow path[data-plank][data-sprint]",
    ) ?? []) {
      if (path.getClientRects().length === 0) continue;
      const r = path.getBoundingClientRect();
      rects.set(path.getAttribute("data-sprint") ?? "", [r.left, r.right]);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

type Cut = {
  t: number;
  from: number;
  to: number;
  n: string | null;
  op: number;
  wasIn: boolean | null;
};
const cutsSeen = (page: Page) =>
  page.evaluate(
    () => (window as Window & { __wkCuts?: Cut[] }).__wkCuts?.splice(0) ?? [],
  );

/** Iris's 7: the band moves only on frames where the open face is opaque, and never for a seat in view. */
function unseenBreaks(cuts: readonly Cut[], how: string) {
  return cuts
    .filter((c) => c.n === null || c.op < OPAQUE || c.wasIn === true)
    .map(
      (c) =>
        `${how}: the band moved ${c.from} to ${c.to} with ${c.n === null ? "no face open" : `face ${c.n} at opacity ${c.op}${c.wasIn ? ", its plank wholly in view" : ""}`}`,
    );
}

/** Iris's 8: from the close to 1 s after, the band doesn't move, and the plank lies wholly in view. */
async function closeBreaks(page: Page, n: number, how: string) {
  await cutsSeen(page);
  await pause(1000);
  const cuts = await cutsSeen(page);
  const out = cuts.map(
    (c) => `${how}: the band moved ${c.from} to ${c.to} after the close`,
  );
  const read = await frameRead(page);
  const seat = SEAT_OF.get(n) ?? "";
  if (!whollyIn(read, seat)) {
    const box = read.planks[seat];
    out.push(
      `${how}: ${n}'s plank ${seat} at ${box ? box.map((v) => v.toFixed(1)).join(" to ") : "none"}, not wholly in the band's ${read.visible.left.toFixed(1)} to ${read.visible.right.toFixed(1)} (${WHOLLY} px in)`,
    );
  }
  return out;
}

/**
 * From the open face, the ‹ step (its link to the face before in merge order) until face `m` is
 * open, as PF5 steps; `each` runs after every step.
 */
async function stepBackTo(page: Page, m: number, each?: () => Promise<void>) {
  const faces = (await openRead(page)).faces.map((f) => Number(f.n));
  for (let i = 0; i < faces.length; i++) {
    const hash = await page.evaluate(() => location.hash);
    if (hash === `#${m}`) return;
    const now = Number(hash.slice(1));
    const prev = faces[faces.indexOf(now) - 1];
    if (prev === undefined) return;
    await page
      .locator(`${openOf(now)} a[href="#${prev}"]`)
      .click({ timeout: 5000 });
    await pause(400);
    await each?.();
  }
}

/** The newest face of a seat framed from the other end than D's, the first a step back reaches. */
async function otherFace(page: Page, end: FrameEnd) {
  const faces = (await openRead(page)).faces.map((f) => Number(f.n));
  return [...faces].reverse().find((n) => frameOf(SEAT_OF.get(n)) !== end);
}

/**
 * WK2's face out of frame: the newest face whose 2D plank isn't wholly in view (8 px) with the band
 * at D's end, read on the page, so a seat both ends hold (2.1, 4.1, and 6.0 at 320; Iris's "How
 * often it's seen") is passed over: no cut may bring it in (her 7). PF5's outOfFrame takes the
 * first by frameEnd alone, 125 on 2.1 today, which this sprint's rule leaves where it is (the
 * report's "Needs decision").
 */
async function outOfView(page: Page) {
  const read = await frameRead(page);
  const faces = (await openRead(page)).faces.map((f) => Number(f.n));
  return [...faces]
    .reverse()
    .find(
      (n) =>
        read.planks[SEAT_OF.get(n) ?? ""] &&
        !whollyIn(read, SEAT_OF.get(n) ?? ""),
    );
}

test(`WK2 unseen elsewhere (check 2; Iris's 7 and 8): at 390 x 664 and 320 x 568, in Full and in Calm, with the band's every frame recorded from the first script: for every Calm press (the band at D's far end), a step back (‹) from D's face through each face to the newest whose plank isn't wholly in view at D's end (passing the seats both ends hold), → and ← from there, Forward onto that face with the band put back at D's end, and a landing on /#<that face> in a fresh document, the band's offset changes only on frames where the open face's opacity is 1, and never for a face whose plank lay wholly in view (8 px) the frame before; and after Escape, Put it back and Back the offset doesn't change from the close to 1 s after, and the plank lies wholly in view; on a site reading the records up to sprint ${WALKS}, whose newest plank walks at both windows`, async ({
  browser,
  crew,
}) => {
  test.setTimeout(900_000);
  const broken: string[] = [];
  const { base, pinned, failed } = await walkBase(crew);
  expect(failed, "the walk's records served").toBeNull();
  for (const [width, height] of SEAT_WINDOWS) {
    for (const mode of ["full", "calm"] as const) {
      const where = `${mode === "full" ? "Full" : "Calm"} at ${at(width, height)}`;
      let run: ModelRun | null = null;
      try {
        run = await openModel(browser, {
          width,
          height,
          touch: true,
          stored: mode,
        });
        await run.context.addInitScript(recordCuts, WHOLLY);
        await run.goto(`${base}/`);
        await restPlayed(run, REST, FIRST);
        const { page } = run;
        const { d, seat, end } = await doorOf(page);
        const unpinned = notPinned(pinned, d, where);
        if (unpinned) {
          broken.push(unpinned);
          continue;
        }
        const m = await outOfView(page);
        if (m === undefined) {
          broken.push(
            `${where}: no face whose plank is out of view at ${d}'s end`,
          );
          continue;
        }
        if (mode === "calm") {
          // A Calm press from D's far end: the cut waits for the face to be opaque.
          await toFarEnd(page, end);
          await cutsSeen(page);
          await pressDoor(page, "Enter");
          await pause(800);
          const cuts = await cutsSeen(page);
          if (cuts.length === 0)
            broken.push(
              `${where}: a Calm press from the far end never brought D's plank ${seat} into frame`,
            );
          for (const b of unseenBreaks(
            cuts,
            `${where}, a Calm press from the far end`,
          ))
            broken.push(b);
          await page.keyboard.press("Escape");
          for (const b of await closeBreaks(
            page,
            d,
            `${where}, ${d} closed by Escape`,
          ))
            broken.push(b);
        }
        // D's face (D wholly in view: nothing moves), then ‹ back to m, then → and ←.
        await cutsSeen(page);
        await pressDoor(page, "Enter");
        await pause(600);
        await stepBackTo(page, m);
        const stepped = await cutsSeen(page);
        if ((await page.evaluate(() => location.hash)) !== `#${m}`)
          broken.push(`${where}: the steps back never reached ${m}`);
        if (stepped.length === 0)
          broken.push(
            `${where}: stepping from ${d} to ${m} never cut the band to ${m}'s end`,
          );
        for (const b of unseenBreaks(stepped, `${where}, ‹ from ${d} to ${m}`))
          broken.push(b);
        await page.keyboard.press("ArrowRight");
        await pause(400);
        await page.keyboard.press("ArrowLeft");
        await pause(400);
        for (const b of unseenBreaks(
          await cutsSeen(page),
          `${where}, → and ← from ${m}`,
        ))
          broken.push(b);
        await page
          .locator(`${openOf(m)} a[href="#ship"]`)
          .click({ timeout: 5000 });
        for (const b of await closeBreaks(
          page,
          m,
          `${where}, ${m} closed by Put it back`,
        ))
          broken.push(b);
        // Forward onto m with the band back at D's end, then Back.
        await toFarEnd(page, frameOf(SEAT_OF.get(m)));
        await cutsSeen(page);
        await page.goForward();
        await pause(800);
        if ((await page.evaluate(() => location.hash)) !== `#${m}`)
          broken.push(`${where}: Forward didn't reopen ${m}`);
        const forward = await cutsSeen(page);
        if (forward.length === 0)
          broken.push(
            `${where}: Forward onto ${m} never cut the band to its end`,
          );
        for (const b of unseenBreaks(forward, `${where}, Forward onto ${m}`))
          broken.push(b);
        await page.goBack();
        for (const b of await closeBreaks(
          page,
          m,
          `${where}, ${m} closed by Back`,
        ))
          broken.push(b);
        // A landing on /#m, from the first frame.
        await page.goto("about:blank");
        await run.goto(`${base}/#${m}`);
        await run.waitFor(REST, FIRST).catch(() => null);
        await pause(1500);
        for (const b of unseenBreaks(
          await cutsSeen(page),
          `${where}, a landing on /#${m}`,
        ))
          broken.push(b);
        await page.keyboard.press("Escape");
        for (const b of await closeBreaks(
          page,
          m,
          `${where}, /#${m} closed by Escape`,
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
  }
  expect.soft(broken, "the band moves only under an opaque face").toEqual([]);
});

// --- WK3 ---------------------------------------------------------------------------------------

test(`WK3 the phone's fade (check 3; Iris's 9): at 390 x 664 and 320 x 568, in Full and in Calm, on Playwright's clock one 16 ms frame a step from the press's own task, a press of Enter on the door opening D's face (D wholly in view, so no walk) and Enter on its Put it back closing it: no frame shows both the strip's or the since line's words and a face's (each shown: a box, visible, opacity above 0 up the tree), and no run of frames showing neither is longer than ${HOLE_FRAMES} frames (Iris's 40 ms, as amended)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(600_000);
  const broken: string[] = [];
  const lines: string[] = [];
  for (const [width, height] of SEAT_WINDOWS) {
    for (const mode of ["full", "calm"] as const) {
      const where = `${mode === "full" ? "Full" : "Calm"} at ${at(width, height)}`;
      let run: ModelRun | null = null;
      try {
        const opened = await openHeld(
          browser,
          width,
          height,
          mode === "calm" ? "calm" : undefined,
        );
        run = opened.run;
        const { page } = run;
        const { d, seat } = await doorOf(page);
        if (!whollyIn(await frameRead(page), seat))
          broken.push(
            `${where}: D's plank ${seat} isn't wholly in view at rest`,
          );
        const before = await tickRead(page);
        await pressDoor(page, "Enter");
        const opening = [
          before,
          await tickRead(page),
          ...(await stepFrames(page, 40)),
        ];
        if (
          !opening.some((t) =>
            t.faces.some((f) => f.n === String(d) && f.op >= OPAQUE),
          )
        )
          broken.push(`${where}: face ${d} never opened wholly`);
        for (const b of fadeBreaks(opening, `${where}, opening ${d}`))
          broken.push(b);
        const back = await page.evaluate((face) => {
          const a = document.querySelector<HTMLElement>(
            `${face} a[href="#ship"]`,
          );
          a?.focus();
          return a !== null && document.activeElement === a;
        }, openOf(d));
        if (!back) {
          broken.push(`${where}: no Put it back to focus in ${d}'s face`);
          continue;
        }
        const shut = await tickRead(page);
        await page.keyboard.press("Enter");
        const closing = [
          shut,
          await tickRead(page),
          ...(await stepFrames(page, 40)),
        ];
        if (closing.at(-1)?.faces.length || !closing.at(-1)?.strip?.shown)
          broken.push(
            `${where}: after Put it back the strip isn't back alone: ${JSON.stringify(closing.at(-1))}`,
          );
        for (const b of fadeBreaks(closing, `${where}, closing ${d}`))
          broken.push(b);
        const t0 = opening[0]?.t ?? 0;
        const c0 = closing[0]?.t ?? 0;
        const series = (ticks: Tick[], from: number) =>
          ticks
            .map(
              (t) =>
                `${Math.round(t.t - from)}:${t.strip?.shown ? `s${t.strip.op}` : "-"}${t.since?.shown ? `l${t.since.op}` : ""}${t.faces.map((f) => `f${f.op}`).join("")}`,
            )
            .join(" ");
        lines.push(
          `${where} open ${series(opening, t0)} | close ${series(closing, c0)}`,
        );
      } catch (error) {
        broken.push(`${where}: ${String(error)}`);
      } finally {
        await run?.close();
      }
    }
  }
  note(
    testInfo,
    "WK3 the fade, ms:strip/since/face opacity",
    lines.join(" || "),
  );
  expect.soft(broken, "the phone's fade").toEqual([]);
});

// --- WK4 ---------------------------------------------------------------------------------------

test(`WK4 no new Tab stop, and the door keeps focus through the walk (check 4; Iris's 10): PF3's Tab order, unedited, equals main's; at 390 x 664 and 320 x 568 in Full, from D's far end, the door reached by Tab from the stop before it and Enter pressed, on every frame until the address changes the door holds focus, matches :focus-visible and the band's ring (the sheet's ::after) is drawn 2 px or more; read on Playwright's clock; on a site reading the records up to sprint ${WALKS}, whose newest plank walks at both windows`, async ({
  browser,
  crew,
}) => {
  test.setTimeout(300_000);
  const broken: string[] = [];
  const { base, pinned, failed } = await walkBase(crew);
  expect(failed, "the walk's records served").toBeNull();
  for (const [width, height] of SEAT_WINDOWS) {
    const where = `Full at ${at(width, height)}`;
    let run: ModelRun | null = null;
    try {
      const opened = await openHeld(browser, width, height, undefined, base);
      run = opened.run;
      const { page } = run;
      const { d, end } = await doorOf(page);
      const unpinned = notPinned(pinned, d, where);
      if (unpinned) {
        broken.push(unpinned);
        continue;
      }
      await toFarEnd(page, end);
      // The stop before the door: Tab from it lands on the door, as a visitor's keyboard does.
      const reached = await page.evaluate(() => {
        const door = [
          ...document.querySelectorAll<HTMLElement>("main a.face-door"),
        ].find((a) => a.getClientRects().length > 0);
        const stops = [
          ...document.querySelectorAll<HTMLElement>("a[href], button"),
        ].filter((el) => el.getClientRects().length > 0 && el.tabIndex >= 0);
        const before = door ? stops[stops.indexOf(door) - 1] : undefined;
        before?.focus();
        return before ? document.activeElement === before : false;
      });
      if (!reached) {
        broken.push(`${where}: no stop before the door to Tab from`);
        continue;
      }
      await page.keyboard.press("Tab");
      const start = await tickRead(page);
      if (!start.focus.door || !start.focus.visible)
        broken.push(
          `${where}: Tab didn't bring the door focus with its ring: ${JSON.stringify(start.focus)}`,
        );
      await page.keyboard.press("Enter");
      const ticks = [
        await tickRead(page),
        ...(await stepFrames(page, 40, (t) => (t.at(-1)?.hash ?? "") !== "")),
      ];
      const walking = ticks.filter((t) => t.hash === start.hash);
      if (walking.length < 10)
        broken.push(
          `${where}: the address changed ${walking.length} frames after Enter, so there was no walk to hold focus through`,
        );
      const lost = walking.filter(
        (t) => !t.focus.door || !t.focus.visible || t.focus.ring < 2,
      );
      if (lost.length)
        broken.push(
          `${where}: on ${lost.length} of ${walking.length} frames of the walk the door's focus or ring read ${JSON.stringify(lost[0]?.focus)}`,
        );
    } catch (error) {
      broken.push(`${where}: ${String(error)}`);
    } finally {
      await run?.close();
    }
  }
  expect.soft(broken, "the door's focus through the walk").toEqual([]);
});

// --- WK5 ---------------------------------------------------------------------------------------

/**
 * A browser without scroll timelines (Safari before 26), as the page can tell: every stylesheet's
 * scroll-timeline, timeline-scope and animation-timeline renamed to an unknown property (so their
 * @supports tests fail and their declarations drop), CSS.supports false for them, and no
 * ScrollTimeline or ViewTimeline. Chromium has no switch for it (a launch flag left them on).
 */
function noTimelines() {
  const supports = CSS.supports.bind(CSS);
  const missing = /timeline/i;
  CSS.supports = ((a: string, b?: string) =>
    missing.test(a)
      ? false
      : b === undefined
        ? supports(a)
        : supports(a, b)) as typeof CSS.supports;
  for (const name of ["ScrollTimeline", "ViewTimeline"])
    delete (window as unknown as Record<string, unknown>)[name];
}

test(`WK5 without the chunk or scroll timelines (check 5; Iris's 11): at 390 x 664 and 320 x 568, with touch, (a) in Full where the browser has no scroll timelines (each stylesheet's timeline properties renamed, CSS.supports false for them, no ScrollTimeline), (b) in Off with WebGL refused, the band put at the far end from D's seat by a scroll, and (c) with scripts off, the same: a press on the door opens D's face at once (the address #D and the face shown within 100 ms of the press, by the next read with scripts off), and nothing scrolls the band by script through the open, ‹ to the newest face framed from the other end, and Put it back (every recorded frame at one scrollLeft; with scripts off, before and after each); where the band stands is recorded, not failed, as PF5 does`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(600_000);
  const broken: string[] = [];
  const recorded: string[] = [];
  for (const [width, height] of SEAT_WINDOWS) {
    for (const path of [
      "Full, no scroll timelines",
      "Off, WebGL refused",
      "scripts off",
    ] as const) {
      const where = `${path} at ${at(width, height)}`;
      const scripts = path !== "scripts off";
      let run: ModelRun | null = null;
      try {
        run = await openModel(browser, {
          width,
          height,
          touch: true,
          ...(path === "scripts off" ? { noScript: true } : {}),
          ...(path === "Off, WebGL refused" ? { refuse: true } : {}),
        });
        if (path === "Full, no scroll timelines") {
          await run.context.addInitScript(noTimelines);
          await run.context.route("**/*.css", async (route) => {
            const response = await route.fetch();
            const css = (await response.text()).replace(
              /(scroll-timeline|timeline-scope|animation-timeline)/g,
              "x-probe-$1",
            );
            await route.fulfill({ response, body: css });
          });
        }
        if (scripts) await run.context.addInitScript(recordFrames, PAN);
        await run.goto();
        if (path === "Full, no scroll timelines")
          await restPlayed(run, REST, FIRST);
        const { page } = run;
        const { d, end } = await doorOf(page);
        const m = await otherFace(page, end);
        // Off and scripts off: the visitor's scroll to the far end (the scroller holds still
        // without timelines, so there the band stays where it was served).
        if (path !== "Full, no scroll timelines") await toFarEnd(page, end);
        const before = await frameRead(page);
        if (scripts) await markFrames(page);
        const t0 = Date.now();
        await pressDoor(page, "tap");
        const opened = await page.evaluate(
          ({ face, n }) => ({
            hash: location.hash,
            shown: document.querySelector(face)?.checkVisibility() ?? false,
            n,
          }),
          { face: openOf(d), n: d },
        );
        const late = Date.now() - t0;
        let shownIn = opened.shown ? 0 : Number.NaN;
        for (
          let waited = 0;
          !opened.shown && waited < 100 && scripts;
          waited += 10
        ) {
          await pause(10);
          if (
            await page.evaluate(
              (face) =>
                document.querySelector(face)?.checkVisibility() ?? false,
              openOf(d),
            )
          ) {
            shownIn = Date.now() - t0;
            break;
          }
        }
        if (opened.hash !== `#${d}` || !(shownIn <= 100))
          broken.push(
            `${where}: the press left the address ${opened.hash || "(none)"} and face ${d} ${Number.isNaN(shownIn) ? "not shown" : `shown at ${shownIn} ms`} (the tap took ${late} ms)`,
          );
        const reads: number[] = [before.scrollLeft];
        await pause(600);
        reads.push((await frameRead(page)).scrollLeft);
        if (m !== undefined) {
          await stepBackTo(page, m, async () => {
            reads.push((await frameRead(page)).scrollLeft);
          });
          await page
            .locator(`${openOf(m)} a[href="#ship"]`)
            .click({ timeout: 5000 });
          await pause(600);
          reads.push((await frameRead(page)).scrollLeft);
        }
        const seen = scripts ? [...(await framesSeen(page)), ...reads] : reads;
        const elsewhere = seen.filter(
          (left) => Math.abs(left - before.scrollLeft) > 0.5,
        );
        if (elsewhere.length)
          broken.push(
            `${where}: the band was scrolled by script from ${before.scrollLeft} through ${JSON.stringify([...new Set(elsewhere)])}`,
          );
        const after = await frameRead(page);
        recorded.push(
          `${where}: D ${d} (${end}), the band from scrollLeft ${before.scrollLeft} (offset ${before.pos} of ${before.max}) to ${after.scrollLeft}, the 2D hull's stern at ${after.hull?.stern.toFixed(1)} and bow at ${after.hull?.bow.toFixed(1)}, overflow-x ${await page.evaluate((pan) => (document.querySelector(pan) ? getComputedStyle(document.querySelector(pan) as Element).overflowX : "none"), PAN)}`,
        );
        if (run.errors.length)
          broken.push(`${where}: page errors ${JSON.stringify(run.errors)}`);
      } catch (error) {
        broken.push(`${where}: ${String(error)}`);
      } finally {
        await run?.close();
      }
    }
  }
  note(testInfo, "WK5 where the band stands", recorded.join("; "));
  expect.soft(broken, "without the chunk or scroll timelines").toEqual([]);
});

// --- WK6 ---------------------------------------------------------------------------------------

/** The faces in `/`'s HTML as served (data-open-face's numbers) and the pencil it draws, if any. */
async function servedFaces(base: string) {
  const html = await fetch(`${base}/`).then((r) => r.text());
  const faces = [
    ...new Set(
      [...html.matchAll(/data-open-face="(\d+)"/g)].map((m) => Number(m[1])),
    ),
  ].sort((a, b) => a - b);
  const tag = html.match(/<path\b[^>]*\sdata-pencil\b[^>]*>/)?.[0] ?? "";
  const seat = tag.match(/\sdata-plank="([^"]+)"/)?.[1] ?? null;
  const sprint = tag.match(/\sdata-sprint="(\d+)"/)?.[1];
  return {
    faces,
    pencil:
      seat === null
        ? null
        : { seat, sprint: sprint === undefined ? null : Number(sprint) },
  };
}

/**
 * At 1440 x 900 in Full at rest: a mouse press where the 3D picks the oldest's seat (hover's
 * data-pick holding 4 px out on every side), found by hovering the canvas on a 16 x 8 px grid:
 * at 1440 the 3D's 3.1 lies some 60 px below the 2D sheet's (its picks at y 688 to 704 against the
 * 2D plank's 626 to 655, read on main), so the 2D box can't aim it. Then where the press went.
 */
async function pressOldest(browser: Browser, base: string, n: number) {
  const run = await openModel(browser, { width: 1440, height: 900 });
  try {
    await run.goto(`${base}/`);
    await restPlayed(run, REST, FIRST);
    const seat = SEAT_OF.get(n) ?? "";
    const canvas = await run.page.evaluate(() => {
      const r = document
        .querySelector("[data-model] canvas")
        ?.getBoundingClientRect();
      return r
        ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
        : null;
    });
    if (!canvas) return "no canvas";
    let point: { x: number; y: number } | null = null;
    for (let y = canvas.top + 4; y < canvas.bottom && !point; y += 8)
      for (let x = canvas.left + 4; x < canvas.right && !point; x += 16)
        if (
          (await hoverPick(run.page, x, y)) === seat &&
          (await pickHolds(run.page, x, y, seat))
        )
          point = { x, y };
    if (!point) return `no point where the 3D picks ${seat}`;
    await run.page.mouse.click(point.x, point.y);
    await pause(1500);
    const read = await openRead(run.page);
    return `${read.path}${read.hash} ${
      read.faces
        .filter((f) => f.shown)
        .map((f) => f.n)
        .join(",") || "no face"
    }`;
  } finally {
    await run.close();
  }
}

/** At 390 x 664 in Full at rest: the door's Enter, then ← until the oldest's face; where it ends. */
async function walkToOldest(browser: Browser, base: string, n: number) {
  const run = await openModel(browser, {
    width: 390,
    height: 664,
    touch: true,
  });
  try {
    await run.goto(`${base}/`);
    await restPlayed(run, REST, FIRST);
    await focusDoor(run.page);
    await run.page.keyboard.press("Enter");
    await pause(1200);
    for (let i = 0; i < 25; i++) {
      if ((await run.page.evaluate(() => location.hash)) === `#${n}`) break;
      await run.page.keyboard.press("ArrowLeft");
      await pause(300);
    }
    const read = await openRead(run.page);
    return `${read.path}${read.hash} ${
      read.faces
        .filter((f) => f.shown)
        .map((f) => f.n)
        .join(",") || "no face"
    }`;
  } finally {
    await run.close();
  }
}

test("WK6 every plank aboard has a face (check 6, the faces rider): on the default server and on the live fixture, the faces in /'s HTML as served are exactly the merged planks aboard (the pencil's seat excepted unless the pencil is its own sprint, as facedOf says), and a press on the oldest of them opens its face on /: at 1440 x 900 in Full a mouse press where the 3D picks its seat, at 390 x 664 in Full the door's Enter and ← to it", async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(600_000);
  const base = testInfo.project.use.baseURL ?? "";
  const servers: { where: string; base: string }[] = [
    { where: "the default server", base },
  ];
  if (!process.env.PLAYWRIGHT_BASE_URL) {
    const site = await crew.site("wk-live", { fixture: "live" }, true);
    const home = await untilHome(site.baseURL, "live");
    expect.soft(home.seen, "the live site's / shows live").toBe("live");
    servers.push({ where: "the live fixture", base: site.baseURL });
  }
  for (const { where, base: server } of servers) {
    const { faces, pencil } = await servedFaces(server);
    const aboard = aboardOf(pencil?.seat ?? null, pencil?.sprint ?? null);
    note(
      testInfo,
      "WK6 faces",
      `${where}: ${faces.length} faces (${faces.join(" ")}), ${aboard.length} aboard${pencil ? `, the pencil ${pencil.sprint} on ${pencil.seat}` : ""}`,
    );
    expect
      .soft(
        faces,
        `the faces in /'s HTML on ${where}: every merged plank aboard`,
      )
      .toEqual(aboard);
    const oldest = aboard[0];
    if (oldest === undefined) continue;
    expect
      .soft(
        await pressOldest(browser, server, oldest),
        `a press on the oldest aboard, ${oldest}, at 1440 x 900 in Full on ${where}`,
      )
      .toBe(`/#${oldest} ${oldest}`);
    expect
      .soft(
        await walkToOldest(browser, server, oldest),
        `the door's Enter and ← to the oldest aboard, ${oldest}, at 390 x 664 in Full on ${where}`,
      )
      .toBe(`/#${oldest} ${oldest}`);
  }
});
