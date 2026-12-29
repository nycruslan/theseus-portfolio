import { type Browser, expect, type Page } from "@playwright/test";
import { type Crew, crewTest as test, untilHome } from "./crew-feed";
import { press } from "./ghost";
import { layerFor } from "./live-layer";
import { note, pause, REST } from "./model";
import {
  CLOCK_FRAME,
  canvasClip,
  catchNavigations,
  hooksNow,
  momentLog,
  pixelsOff,
  playedThisVisit,
  recordMoment,
  restMap,
  type SeatMap,
  seatRegions,
} from "./moment";
import {
  facedHere,
  hoverPick,
  openWords,
  pickHolds,
  scrollSeen,
  seatRead,
  watchScroll,
  wordsLeft,
} from "./open-face";
import { decodePng, type Image } from "./pixels";
import { LEVELS, TOO_SMALL } from "./replay";
import { MERGED, PLANK_IDS, SEATED } from "./retros";
import { recordsUpTo, retrosUpTo, seatsOf } from "./ship";
import { type ModelRun, openModel } from "./webgl";

// Sprint 121, Hc: the unloft (.crew/sprint/121/contract.md, checks 1 to 8, here Q1 to Q8; the hooks
// are .crew/sprint/121/interface.md's, approved by Atlas with decision 4). In Full from 1024 a
// pressed plank lifts from its seat, turns inside up and lays flat as its face in about 700 ms, and
// goes home in about 500. Calm, reduced motion and every width below 1024 fade the words in sequence
// over 200 ms, with the canvas cutting once at 100 ms (decisions 5 and 8). Off and a page without
// the chunk keep Hb1's cut. An open face's seat is drawn empty in the canvas, under Iris's film.
// Q4, the proud cue, is retired: decision 8 cut it for the chunk's budget.
//
// Every motion is read on Playwright's clock, one 16 ms frame at a time, so no read races a frame
// on a loaded SwiftShader: the canvas shot alone each frame (`canvasShot`, which also leaves out
// today's veil, `[data-model]::after`, and keeps focus where it is), the face's own opacity (the
// product of computed opacity from the face up to main, interface.md "The fade") and
// `[data-model]`'s data-unloft and data-unloft-n, logged with the clock's time by an init script.
// A Full page at rest with no replay to wait for is a tab whose replay played (`playedThisVisit`),
// which opens settled. Seat regions come from `restMap` (three Calm loads painted by data-wash).
//
// Q1, Q2 and Q7 are one test (the same Full pages); Q3 one; Q5 one (with Q4's stillness clause);
// Q6 and Q8 one. The count goes from 596 to 600 (150 × 4); the file sorts beside
// laid-open.spec.ts, in shard 2 (.crew/sprint/121/checks.md).

/** The motion hooks (interface.md). */
const HOOKS = ["data-unloft", "data-unloft-n", "data-proud"];
/** A frame "changed" when this many canvas pixels differ from the frame before by over LEVELS. */
const MOVED_PX = 20;
/** The suite's usual tolerance for "the same frame": 1% of the covered pixels past LEVELS. */
const SAME = 0.01;
/** Full's unloft: the face shown, focused and opaque by 900 ms; the put-back done by 700 ms. */
const OPEN_BY = 900;
const HOME_BY = 700;
/** Something visible within 100 ms of the press. */
const ANSWER_BY = 100;
/** A frame-to-frame motion is a move, not a cut: at least this many changed frames. */
const MOVING_FRAMES = 8;
/**
 * Calm's fade (Iris, direction.md 6, must 5; decision 8): 200 ms linear, the words going over 0 to
 * 80 ms and coming over 120 to 200, so two faces' words never stand together; the canvas cuts once,
 * at 100 ms, in the gap. Read on 16 ms frames, so each bound takes a frame of slack.
 */
const WORDS_OUT_BY = 80;
const WORDS_IN_FROM = 120;
const WORDS_IN_BY = 200;
const CANVAS_CUT_AT = 100;
const SLACK = CLOCK_FRAME;
/**
 * The walk is a cut (Iris, decision 5): its frame is drawn on the next frame or two, and none from
 * this long after the key (an unloft runs about 700).
 */
const WALK_BY = 100;

/**
 * An init script: every value the motion hooks take on [data-model], in order, with
 * performance.now() (the clock's time). A value set and replaced within one task is still
 * recorded, from the mutation records' old values; one removed is recorded as null.
 */
function recordUnloft(names: string[]) {
  const log: { name: string; value: string | null; t: number }[] = [];
  (window as Window & { __unloft?: typeof log }).__unloft = log;
  const last = (name: string) => {
    for (let i = log.length - 1; i >= 0; i--)
      if (log[i]?.name === name) return log[i]?.value ?? null;
    return null;
  };
  const push = (name: string, value: string | null) => {
    if (last(name) !== value) log.push({ name, value, t: performance.now() });
  };
  new MutationObserver((records) => {
    for (const record of records) {
      const name = record.attributeName ?? "";
      if (
        record.type === "attributes" &&
        record.target instanceof Element &&
        record.target.matches("[data-model]") &&
        names.includes(name)
      )
        push(name, record.oldValue);
    }
    const host = document.querySelector("[data-model]");
    if (host) for (const name of names) push(name, host.getAttribute(name));
  }).observe(document, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: names,
    attributeOldValue: true,
  });
}

type HookEntry = { name: string; value: string | null; t: number };

const unloftLog = (page: Page): Promise<HookEntry[]> =>
  page.evaluate(() =>
    ((window as Window & { __unloft?: HookEntry[] }).__unloft ?? []).map(
      (e) => ({ ...e }),
    ),
  );

/**
 * The canvas alone over nothing, in `clip`, with focus kept: moment.ts's `canvasAlone` hides
 * everything with `visibility: hidden`, which blurs the focused element (the face, the door), so a
 * focus read after it reads the body. Here every element neither the canvas nor holding it, and
 * every pseudo-element (the veil), is clipped away (`clip-path`, which moves no focus and which no
 * rule transitions, where opacity would start the face's own fade), and the canvas's holders lose
 * their paint.
 */
async function canvasShot(
  page: Page,
  clip: { x: number; y: number; width: number; height: number },
) {
  const handle = await page.addStyleTag({
    content: `body *:not(:has(canvas)):not(canvas), *::before, *::after { clip-path: inset(50%) !important; }
html, body, body *:has(canvas) { background: transparent !important; border-color: transparent !important; box-shadow: none !important; outline: none !important; }`,
  });
  const png = await page.screenshot({ clip, omitBackground: true });
  await handle.evaluate((style) => (style as Element).remove());
  return decodePng(png);
}

/**
 * The opacity animations and transitions on face `n` or a holder up to main, as declared (Q3): CSS
 * and Web Animations run on the document's timeline, which Playwright's clock doesn't hold, so a
 * fade the browser plays can end in real time between two clocked frames. Each one's delay, its
 * duration and its keyframes' opacity at their computed offsets.
 */
function fadesOn(page: Page, n: string) {
  return page.evaluate((n) => {
    const face = document.querySelector(`[data-open-face="${n}"]`);
    const out: {
      delay: number;
      duration: number;
      frames: { at: number; opacity: number }[];
    }[] = [];
    for (let a: Element | null = face; a; a = a.parentElement) {
      for (const animation of a.getAnimations()) {
        const effect = animation.effect as KeyframeEffect | null;
        const frames = (effect?.getKeyframes() ?? [])
          .filter((f) => f.opacity !== undefined && f.opacity !== null)
          .map((f) => ({
            at: Number(f.computedOffset),
            opacity: Number(f.opacity),
          }));
        if (frames.length < 2) continue;
        out.push({
          delay: Number(effect?.getTiming().delay ?? 0),
          duration: Number(effect?.getComputedTiming().duration ?? Number.NaN),
          frames,
        });
      }
      if (a.matches("main")) break;
    }
    return out;
  }, n);
}
type Declared = Awaited<ReturnType<typeof fadesOn>>[number];

/**
 * A declared fade's words, played forward: when it leaves its first opacity and when it reaches
 * its last, ms from its start.
 */
function wordsWindow(fade: Declared) {
  const first = fade.frames[0]?.opacity ?? Number.NaN;
  const last = fade.frames.at(-1)?.opacity ?? Number.NaN;
  let leave = 0;
  for (const f of fade.frames) {
    if (Math.abs(f.opacity - first) > 0.01) break;
    leave = f.at;
  }
  let reach = 1;
  for (const f of [...fade.frames].reverse()) {
    if (Math.abs(f.opacity - last) > 0.01) break;
    reach = f.at;
  }
  return {
    first,
    last,
    leave: fade.delay + leave * fade.duration,
    reach: fade.delay + reach * fade.duration,
  };
}

/**
 * Waits in real time (up to 3 s) until nothing animates the canvas or its holders: reduced
 * motion's 240 ms fade-in of the canvas (app/globals.css) runs on the document's timeline, which
 * Playwright's clock doesn't hold, so a shot taken during it reads the hull mid-fade (Pixel's read
 * on 4576cee: 18,726 pixels moving on Q3's first six frames at 1024 x 768).
 */
async function canvasStill(page: Page) {
  const end = Date.now() + 3000;
  while (Date.now() < end) {
    const running = await page.evaluate(() => {
      let n = 0;
      for (
        let a: Element | null = document.querySelector("[data-model] canvas");
        a;
        a = a.parentElement
      )
        n += a.getAnimations().filter((x) => x.playState === "running").length;
      return n;
    });
    if (!running) return;
    await pause(100);
  }
}

/** The clock's time in the page. */
const now = (page: Page) => page.evaluate(() => performance.now());

/**
 * One frame's state as a visitor meets it: each shown face with its opacity (its own and its
 * ancestors' up to main), where focus is, the address, the entry, scrollY and the motion hooks.
 */
function stateRead(page: Page) {
  return page.evaluate(() => {
    const opacity = (el: Element) => {
      let o = 1;
      for (let a: Element | null = el; a; a = a.parentElement) {
        o *= Number(getComputedStyle(a).opacity);
        if (a.matches("main")) break;
      }
      return o;
    };
    const faces = [...document.querySelectorAll("[data-open-face]")]
      .filter((f) => f.checkVisibility())
      .map((f) => ({
        n: f.getAttribute("data-open-face") ?? "",
        opacity: opacity(f),
        text: (f as HTMLElement).innerText,
        controls: [...f.querySelectorAll("a")].map((a) => a.textContent ?? ""),
      }));
    const at = document.activeElement;
    const host = document.querySelector("[data-model]");
    const nav = (
      window as Window & {
        navigation?: { currentEntry?: { index: number } };
      }
    ).navigation;
    return {
      t: performance.now(),
      faces,
      focus: at?.matches("[data-open-face]")
        ? `face ${at.getAttribute("data-open-face")}`
        : at?.matches("a.face-door")
          ? `door ${at.getAttribute("href")}`
          : (at?.tagName.toLowerCase() ?? "none"),
      hash: location.hash,
      index: nav?.currentEntry?.index ?? -1,
      scrollY,
      unloft: host?.getAttribute("data-unloft") ?? null,
      unloftN: host?.getAttribute("data-unloft-n") ?? null,
      proud: host?.getAttribute("data-proud") ?? null,
    };
  });
}
type StateRead = Awaited<ReturnType<typeof stateRead>>;

/** Pixels two shots differ at past LEVELS, with the covered count. */
const offOf = (a: Image, b: Image, mask?: (i: number) => boolean) =>
  pixelsOff(a, b, LEVELS, mask);

/** A Full page at rest with nothing to replay: a tab whose replay played opens settled. */
async function fullAtRest(
  browser: Browser,
  width: number,
  height: number,
  extra: Parameters<typeof openModel>[1] = {},
  played = true,
  base = "",
  path = "/",
) {
  const run = await openModel(browser, {
    width,
    height,
    clock: true,
    ...extra,
  });
  if (played) await run.context.addInitScript(playedThisVisit);
  await run.context.addInitScript(recordUnloft, HOOKS);
  await run.context.addInitScript(recordMoment);
  await run.goto(`${base}${path}`);
  return run;
}

/** Steps the clock to rest and 4 frames past it. */
async function toRest(run: ModelRun) {
  await run.until(REST, CLOCK_FRAME, 60_000);
  await run.step(4 * CLOCK_FRAME);
}

/** The shown door's href ("#N"), focused from script with its ring as a keyboard gives it. */
async function focusDoor(page: Page) {
  return page.evaluate(() => {
    const door = [
      ...document.querySelectorAll<HTMLElement>("a.face-door"),
    ].find((a) => a.checkVisibility());
    door?.focus({ focusVisible: true } as FocusOptions);
    return door?.getAttribute("href") ?? null;
  });
}

/**
 * A point in the band where the 3D picks a plank with a face (`data-pick`), hovering a 16 x 10 grid
 * over the band's part in the window (and `within`'s rows when given); the first such point inside
 * its plank (`pickHolds`: hover's coarse hull can name a plank at an edge that a press's drawn hull
 * doesn't, sprint 122), or null. The seat's sprint is SEATED's.
 */
async function aimAt(
  page: Page,
  faced: readonly number[],
  within?: { top: number; bottom: number },
) {
  const band = await page.evaluate(() => {
    const r = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    return r
      ? { left: r.left, right: r.right, top: r.top, bottom: r.bottom }
      : null;
  });
  if (!band) return null;
  const top = Math.max(band.top, within?.top ?? band.top);
  const bottom = Math.min(band.bottom, within?.bottom ?? band.bottom);
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < 16; i++) {
      const x = band.left + (band.right - band.left) * ((i + 0.5) / 16);
      const y = top + (bottom - top) * ((j + 0.5) / 10);
      const seat = await hoverPick(page, x, y);
      const n = seat ? SEATED[seat] : undefined;
      if (
        seat &&
        n !== undefined &&
        faced.includes(n) &&
        (await pickHolds(page, x, y, seat))
      )
        return { x, y, n, seat };
    }
  return null;
}

/** Focuses the open face's "Put it back" and presses Enter (Hb2's keyboard close; Off has no Escape). */
async function putBack(page: Page) {
  await page.evaluate(() => {
    const link = [
      ...document.querySelectorAll<HTMLElement>("[data-open-face] a"),
    ].find(
      (a) =>
        a.checkVisibility() &&
        /put it back/i.test(
          a.getAttribute("aria-label") ?? a.textContent ?? "",
        ),
    );
    link?.focus();
  });
  await page.keyboard.press("Enter");
}

/** A corner of the window clear of the hull, for the pointer to rest at. */
const away = (width: number, height: number) => ({
  x: width - 3,
  y: height - 3,
});

type Frames = {
  /** Each frame's state, from the first after the action. */
  states: StateRead[];
  /** Changed pixels against the shot before the action, per frame. */
  fromBefore: number[];
  /** Covered pixels, per frame (the larger of the pair). */
  covered: number[];
  /** Each frame's canvas, alone. */
  shots: Image[];
};

/**
 * Steps the clock one frame at a time for `ms` after an action already taken, each frame read
 * (stateRead) and, with a clip, its canvas shot alone and compared with `before`.
 */
async function framesAfter(
  run: ModelRun,
  ms: number,
  clip: { x: number; y: number; width: number; height: number } | null,
  before: Image | null,
): Promise<Frames> {
  const out: Frames = { states: [], fromBefore: [], covered: [], shots: [] };
  const t0 = await now(run.page);
  for (let t = 0; t < ms; t += CLOCK_FRAME) {
    await run.step(CLOCK_FRAME);
    const state = await stateRead(run.page);
    state.t -= t0;
    out.states.push(state);
    if (!clip || !before) continue;
    const shot = await canvasShot(run.page, clip);
    const b = offOf(shot, before);
    out.fromBefore.push(b.off);
    out.covered.push(b.covered);
    out.shots.push(shot);
  }
  return out;
}

/** A path read's tolerance, levels: twice LEVELS, for rounding on both ends of the blend. */
const PATH_LEVELS = 2 * LEVELS;

/**
 * How many of `shot`'s pixels lie off the straight blend from `from` to `to` (RGBA, past
 * PATH_LEVELS at the nearest point of the segment). A fade, a film, a cut or a seat emptying in
 * place only blends each pixel between its two ends; a plank that travels paints pixels that are
 * neither end's (Pixel's film mixes the whole hull toward the ground while a face is open, so
 * "changed against the frame before" can't tell a fade from a move).
 */
function offPath(shot: Image, from: Image, to: Image) {
  let off = 0;
  for (let i = 0; i < shot.width * shot.height; i++) {
    let dot = 0;
    let len = 0;
    for (let c = 0; c < 4; c++) {
      const d = (to.data[i * 4 + c] ?? 0) - (from.data[i * 4 + c] ?? 0);
      dot += ((shot.data[i * 4 + c] ?? 0) - (from.data[i * 4 + c] ?? 0)) * d;
      len += d * d;
    }
    const u = len > 0 ? Math.min(1, Math.max(0, dot / len)) : 0;
    let far = 0;
    for (let c = 0; c < 4; c++) {
      const a = from.data[i * 4 + c] ?? 0;
      const near = a + u * ((to.data[i * 4 + c] ?? 0) - a);
      far = Math.max(far, Math.abs((shot.data[i * 4 + c] ?? 0) - near));
    }
    if (far > PATH_LEVELS) off++;
  }
  return off;
}

/** Each frame's pixels off the blend from `from` to `to`. */
const offPaths = (frames: Frames, from: Image, to: Image) =>
  frames.shots.map((shot) => offPath(shot, from, to));

/** The first frame's time (ms after the action) at which `ok` holds, or NaN. */
const firstWhen = (frames: Frames, ok: (s: StateRead, i: number) => boolean) =>
  frames.states.find((s, i) => ok(s, i))?.t ?? Number.NaN;

/** Frames with a plank on its way: more than MOVED_PX pixels off the blend between the ends. */
const moving = (offs: readonly number[]) =>
  offs.filter((off) => off > MOVED_PX).length;

/** The hook values set after `t` (null for a removal), in order. */
const hookValuesAfter = (log: readonly HookEntry[], name: string, t: number) =>
  log.filter((e) => e.name === name && e.t >= t).map((e) => e.value);

/** A face's words, as rule 2 gives them: nothing left but separators, and each word there. */
function wordsProblem(n: number, face: StateRead["faces"][number] | undefined) {
  const words = openWords(n);
  if (!words) return `no record for ${n}`;
  if (!face) return `face ${n} not shown`;
  const left = wordsLeft(face.text, words, face.controls);
  const text = face.text.replace(/\s+/g, " ");
  const missing = [words.n, words.goal, ...words.cells, words.how]
    .concat(words.wrong ? [words.wrong] : [])
    .filter((w) => !text.includes(w));
  return left || missing.length
    ? `left "${left}", missing ${JSON.stringify(missing)}`
    : "";
}

// ---------------------------------------------------------------------------------------------
// Q1, Q2 and Q7: the unloft, the put-back and the walk (Full)

/**
 * Q1: an open (already pressed) read frame by frame for OPEN_BY ms against `before`: something
 * visible by ANSWER_BY, the canvas moving across frames, face `n` shown, focused and opaque by
 * OPEN_BY with its words the record's, data-unloft "out" for `n` set and gone, at most 8 draws a
 * frame (B3.6).
 */
async function unloftRead(
  run: ModelRun,
  where: string,
  n: number,
  clip: { x: number; y: number; width: number; height: number },
  before: Image,
  t0: number,
) {
  const drawn = (await run.frames()).length;
  const frames = await framesAfter(run, OPEN_BY, clip, before);
  const answered = firstWhen(
    frames,
    (s, i) =>
      (frames.fromBefore[i] ?? 0) > MOVED_PX ||
      s.faces.some((f) => f.opacity > 0.05),
  );
  expect
    .soft(
      answered,
      `Q1 something visible answers the press within ${ANSWER_BY} ms, ${where}`,
    )
    .toBeLessThanOrEqual(ANSWER_BY);
  const open = frames.shots.at(-1) ?? before;
  const offs = offPaths(frames, before, open);
  expect
    .soft(
      moving(offs),
      `Q1 the plank travels: frames with more than ${MOVED_PX} pixels off the blend from the closed frame to the open one, of ${frames.states.length}, ${where}`,
    )
    .toBeGreaterThanOrEqual(MOVING_FRAMES);
  const end = frames.states.at(-1);
  const face = end?.faces.find((f) => f.n === String(n));
  expect
    .soft(
      {
        shown: end?.faces.map((f) => f.n) ?? [],
        opaque: (face?.opacity ?? 0) >= 0.999,
        focus: end?.focus,
        hash: end?.hash,
      },
      `Q1 by ${OPEN_BY} ms face ${n} alone is shown, fully opaque and focused, at /#${n}, ${where}`,
    )
    .toEqual({
      shown: [String(n)],
      opaque: true,
      focus: `face ${n}`,
      hash: `#${n}`,
    });
  expect
    .soft(
      wordsProblem(n, face),
      `Q1 face ${n}'s words are /log/${n}'s, ${where}`,
    )
    .toBe("");
  const log = await unloftLog(run.page);
  expect
    .soft(
      {
        unloft: hookValuesAfter(log, "data-unloft", t0),
        n: hookValuesAfter(log, "data-unloft-n", t0),
      },
      `Q1 data-unloft is "out" for ${n}, then gone by ${OPEN_BY} ms (interface.md), ${where}`,
    )
    .toEqual({ unloft: ["out", null], n: [String(n), null] });
  const draws = (await run.frames()).slice(drawn).map((f) => f.draws);
  expect
    .soft(
      Math.max(0, ...draws),
      `Q1 at most 8 draws a frame during the unloft (B3.6), ${where}`,
    )
    .toBeLessThanOrEqual(8);
  note(
    test.info(),
    "Q1 unloft",
    `${where}: answered ${answered} ms; off the blend by frame ${offs.join(" ")}; opacity by frame ${frames.states.map((s) => (s.faces.find((f) => f.n === String(n))?.opacity ?? 0).toFixed(2)).join(" ")}; unloft ${JSON.stringify(log.filter((e) => e.t >= t0))}`,
  );
  return open;
}

/**
 * Q2: a close (already taken) read for HOME_BY ms: the face gone, the canvas back to `before`
 * within the suite's tolerance, focus on the door, the entry `index`, the canvas moving on the way
 * home and data-unloft "home" set and gone.
 */
async function homeRead(
  run: ModelRun,
  where: string,
  n: number,
  door: string,
  index: number,
  clip: { x: number; y: number; width: number; height: number },
  before: Image,
  open: Image,
  t0: number,
) {
  const frames = await framesAfter(run, HOME_BY, clip, before);
  const offs = offPaths(frames, open, before);
  const end = frames.states.at(-1);
  const off = frames.fromBefore.at(-1) ?? Number.NaN;
  const covered = frames.covered.at(-1) ?? 1;
  expect
    .soft(
      {
        shown: end?.faces.map((f) => f.n) ?? [],
        focus: end?.focus,
        hash: end?.hash,
        index: end?.index,
      },
      `Q2 by ${HOME_BY} ms no face is shown, focus is on the door, / at the entry before the open, ${where}`,
    )
    .toEqual({ shown: [], focus: `door ${door}`, hash: "", index });
  expect
    .soft(
      off / covered,
      `Q2 by ${HOME_BY} ms the canvas is the frame from before the open (${off} of ${covered} pixels past ${LEVELS} levels), ${where}`,
    )
    .toBeLessThanOrEqual(SAME);
  expect
    .soft(
      moving(offs),
      `Q2 the plank travels home: frames with more than ${MOVED_PX} pixels off the blend from the open frame to the closed one, ${where}`,
    )
    .toBeGreaterThanOrEqual(MOVING_FRAMES / 2);
  const log = await unloftLog(run.page);
  expect
    .soft(
      {
        unloft: hookValuesAfter(log, "data-unloft", t0),
        n: hookValuesAfter(log, "data-unloft-n", t0),
      },
      `Q2 data-unloft is "home" for ${n}, then gone by ${HOME_BY} ms, ${where}`,
    )
    .toEqual({ unloft: ["home", null], n: [String(n), null] });
  note(
    test.info(),
    "Q2 put-back",
    `${where}: off the blend by frame ${offs.join(" ")}; end off ${off} of ${covered}; ${JSON.stringify({ shown: end?.faces.map((f) => f.n), focus: end?.focus, hash: end?.hash, index: end?.index })}`,
  );
}

/** Q7: a walk key read for OPEN_BY ms: a cut (no motion hook set, no frame late), the face walked to. */
async function walkRead(
  run: ModelRun,
  where: string,
  to: number,
  t0: number,
  drawnAt: number,
) {
  const frames = await framesAfter(run, OPEN_BY, null, null);
  const end = frames.states.at(-1);
  const face = end?.faces.find((f) => f.n === String(to));
  expect
    .soft(
      {
        shown: end?.faces.map((f) => f.n) ?? [],
        opaque: (face?.opacity ?? 0) >= 0.999,
        focus: end?.focus,
        hash: end?.hash,
      },
      `Q7 the walk shows face ${to} alone, opaque and focused, ${where}`,
    )
    .toEqual({
      shown: [String(to)],
      opaque: true,
      focus: `face ${to}`,
      hash: `#${to}`,
    });
  const log = await unloftLog(run.page);
  const values = hookValuesAfter(log, "data-unloft", t0);
  expect
    .soft(
      values,
      `Q7 a walk is a cut: it sets no data-unloft (decision 5), ${where}`,
    )
    .toEqual([]);
  const late = (await run.frames())
    .slice(drawnAt)
    .filter((f) => f.t - t0 > WALK_BY);
  expect
    .soft(
      late.length,
      `Q7 the walk is a cut: no frame drawn from ${WALK_BY} ms after the last key, ${where}`,
    )
    .toBe(0);
  const draws = (await run.frames()).slice(drawnAt).map((f) => f.draws);
  expect
    .soft(
      Math.max(0, ...draws),
      `Q7 never two animations stacked: at most 8 draws a frame (B3.6), ${where}`,
    )
    .toBeLessThanOrEqual(8);
  note(
    test.info(),
    "Q7 walk",
    `${where}: unloft ${JSON.stringify(values)}; late frames ${late.length}`,
  );
}

/**
 * Fix round 1 (Lens on ac96fa8, Important 1): with the model's WebGL context lost at rest, the
 * door's click still opens its face, at once and with no motion (the chunk has nothing to draw
 * it with), and Escape closes it. On ac96fa8 the press was held for ever and the link prevented.
 */
async function lostRead(run: ModelRun, where: string, door: string) {
  const n = door.slice(1);
  const lost = await run.lose();
  await run.step(6 * CLOCK_FRAME);
  const t0 = await now(run.page);
  await run.page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("a.face-door")]
      .find((a) => a.checkVisibility())
      ?.click(),
  );
  const opened = await framesAfter(run, 2 * CLOCK_FRAME, null, null);
  const first = opened.states[0];
  await run.page.keyboard.press("Escape");
  const closed = await framesAfter(run, 6 * CLOCK_FRAME, null, null);
  const end = closed.states.at(-1);
  expect
    .soft(
      {
        lost,
        shown: first?.faces.map((f) => f.n) ?? [],
        opaque: (first?.faces[0]?.opacity ?? 0) >= 0.999,
        hash: first?.hash,
        unloft: hookValuesAfter(await unloftLog(run.page), "data-unloft", t0),
        closed: end?.faces.map((f) => f.n) ?? [],
        closedHash: end?.hash,
      },
      `Q1 with the context lost (fix round 1, Lens's Important 1), the door's click opens face ${n} at once, as a cut, and Escape closes it, ${where}`,
    )
    .toEqual({
      lost: true,
      shown: [n],
      opaque: true,
      hash: `#${n}`,
      unloft: [],
      closed: [],
      closedHash: "",
    });
}

/**
 * Fix round 1 (Lens's nit 1): Forward to the face just put back reopens it as a cut, as Iris's
 * landings have it (direction.md 6): opaque at the first frame, no motion hook. Then Back puts it
 * home again, so the walk after starts from the same entry.
 */
async function forwardRead(run: ModelRun, where: string, n: number) {
  const t0 = await now(run.page);
  await run.page.evaluate(() => history.forward());
  const frames = await framesAfter(run, 2 * CLOCK_FRAME, null, null);
  const first = frames.states[0];
  expect
    .soft(
      {
        shown: first?.faces.map((f) => f.n) ?? [],
        opaque: (first?.faces[0]?.opacity ?? 0) >= 0.999,
        unloft: hookValuesAfter(await unloftLog(run.page), "data-unloft", t0),
      },
      `Q2 Forward after the put-back reopens face ${n} as a cut (fix round 1, Lens's nit 1), ${where}`,
    )
    .toEqual({ shown: [String(n)], opaque: true, unloft: [] });
  await run.page.evaluate(() => history.back());
  await run.step(HOME_BY + 100);
}

/** The page as painted in `clip` (canvas, veil and all), with focus kept. */
const pageShot = async (
  page: Page,
  clip: { x: number; y: number; width: number; height: number },
) => decodePng(await page.screenshot({ clip }));

/** A pixel's largest channel's distance from the ground. */
function farOf(image: Image, ground: readonly number[], i: number) {
  let far = 0;
  for (let c = 0; c < 3; c++)
    far = Math.max(
      far,
      Math.abs((image.data[i * 4 + c] ?? 0) - (ground[c] ?? 0)),
    );
  return far;
}

/** A hull pixel counts for its tone when it is at least this far from the ground unfilmed. */
const TONE_FROM = 48;

/**
 * How `a` stands to `b` in tone: over `mask`'s pixels at least TONE_FROM levels from the ground in
 * `by` (the hull unfilmed), the median of each one's distance from the ground in `a` over its
 * distance in `b`, with how many were read. The film mixes every pixel toward the ground, so one
 * film of 0.55 scales every distance by 0.45 and two by about 0.20. The median leaves out the few
 * pixels an open seat, a leader or a replayed plank changes outright.
 */
function toneOf(
  a: Image,
  b: Image,
  by: Image,
  ground: readonly number[],
  mask: (i: number) => boolean,
) {
  const ratios: number[] = [];
  for (let i = 0; i < a.width * a.height; i++) {
    if (!mask(i) || farOf(by, ground, i) < TONE_FROM) continue;
    const below = farOf(b, ground, i);
    if (below > 0) ratios.push(farOf(a, ground, i) / below);
  }
  ratios.sort((x, y) => x - y);
  return { tone: ratios[Math.floor(ratios.length / 2)] ?? 0, n: ratios.length };
}

/** One film's share of the hull's tone (Iris's 0.55 toward the ground). */
const ONE_FILM = 0.45;
/**
 * The hull's tone across a landing's settle, and the loft's film against the unfilmed hull: within
 * this share. On main the film was the CSS veil alone, a constant 0.55: the tone held across the
 * settle (1.000 at 1440 and 1024) and the loft read 0.456 of the hull at rest. Two films read 0.207.
 */
const LANDING_TONE = 0.15;

/** The rest page's reads a landing is held to: the key's swatches, the hull as painted and alone. */
type AtRest = {
  lit: string[];
  clip: { x: number; y: number; width: number; height: number };
  page: Image;
  alone: Image;
};

/**
 * Lens on 23d9e59 (decision 15): a cold load of /#N (a face with a seat) in Full at `width`.
 *
 * On a first visit it lofts with the face open, and the hull is filmed once throughout. Read on
 * the page as painted (the canvas under the veil), over the hull's pixels (the canvas alone opaque)
 * outside the face's box grown 8 px, by `toneOf`:
 * - the tone doesn't jump at the settle: the last 3 loft frames and the first 3 settled ones
 *   within LANDING_TONE of the last loft frame's (on 23d9e59 the canvas laid its own 0.55 under the
 *   loft's CSS veil, about 0.80, and dropped to 0.55 in one frame);
 * - the loft's last frame reads one film: ONE_FILM of the hull's tone at rest with no face open
 *   (`rest`, the same clip; the median leaves out the planks the replay rewinds), within
 *   LANDING_TONE.
 *
 * In a tab whose replay played the same load opens settled, and the key's swatches are `rest`'s
 * (Lens's nit: on 23d9e59 they were read from the filmed frame).
 */
async function landingRead(
  browser: Browser,
  width: number,
  height: number,
  n: number,
  rest: AtRest,
) {
  const where = `${width} x ${height}, a cold load of /#${n}`;
  const run = await fullAtRest(browser, width, height, {}, false, "", `/#${n}`);
  try {
    const lofting = await run.until(["lofting", ...REST], CLOCK_FRAME);
    expect.soft(lofting, `the landing lofts, ${where}`).toBe("lofting");
    const clip = await canvasClip(run.page);
    expect
      .soft(clip, `the canvas where it lies at rest, ${where}`)
      .toEqual(rest.clip);
    if (
      lofting !== "lofting" ||
      JSON.stringify(clip) !== JSON.stringify(rest.clip)
    )
      return;
    const ground = await groundRgb(run.page);
    const landed =
      (await run.states()).find((s) => s.state === "landed")?.t ?? 0;
    // Up to 200 ms before the loft's end (2.4 s), then every frame: its last frames and the first
    // settled ones, as painted and the canvas alone. A loft that ends sooner reads no edge, loudly.
    await run.step(Math.max(0, landed + 2200 - (await now(run.page))));
    const frames: { state: string | null; page: Image; alone: Image }[] = [];
    for (let t = 0; t < 1500; t += CLOCK_FRAME) {
      await run.step(CLOCK_FRAME);
      const state = await run.state();
      frames.push({
        state,
        page: await pageShot(run.page, rest.clip),
        alone: await canvasShot(run.page, rest.clip),
      });
      if (frames.filter((f) => f.state === "settled").length >= 3) break;
    }
    const at = frames.findIndex((f) => f.state === "settled");
    const edge = at > 0 ? frames.slice(Math.max(0, at - 3), at + 3) : [];
    const lastLoft = at > 0 ? frames[at - 1] : undefined;
    const face = await run.page.evaluate((n) => {
      const r = document
        .querySelector(`[data-open-face="${n}"]`)
        ?.getBoundingClientRect();
      return r
        ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
        : null;
    }, n);
    const alone = [rest.alone, ...edge.map((f) => f.alone)];
    const hull = (i: number) => {
      if (alone.some((a) => (a.data[i * 4 + 3] ?? 0) < 250)) return false;
      if (!face) return true;
      const x = rest.clip.x + (i % rest.clip.width);
      const y = rest.clip.y + Math.floor(i / rest.clip.width);
      return !(
        x >= face.left - 8 &&
        x <= face.right + 8 &&
        y >= face.top - 8 &&
        y <= face.bottom + 8
      );
    };
    const across = lastLoft
      ? edge.map((f) => toneOf(f.page, lastLoft.page, rest.page, ground, hull))
      : [];
    const tones = across.map((t) => t.tone);
    const jump =
      tones.length && Math.min(...tones) > 0
        ? Math.max(...tones) / Math.min(...tones)
        : Number.POSITIVE_INFINITY;
    const loft = lastLoft
      ? toneOf(lastLoft.page, rest.page, rest.page, ground, hull)
      : { tone: 0, n: 0 };
    const told = (v: number) => v.toFixed(3);
    note(
      test.info(),
      "Q1 landing",
      `${where}: settled at frame ${at} of ${frames.length} shot; the tone across the settle against the last loft frame ${tones.map(told).join(", ")} (max/min ${told(jump)}, ${across[0]?.n ?? 0} pixels); the loft's last frame against the hull at rest ${told(loft.tone)} (${loft.n} pixels)`,
    );
    expect
      .soft(
        {
          edge: edge.length,
          jump: jump <= 1 + LANDING_TONE,
          loft: Math.abs(loft.tone / ONE_FILM - 1) <= LANDING_TONE,
        },
        `Q1 a cold landing on /#${n} is filmed once (Lens on 23d9e59, decision 15), ${where}: the hull as painted holds its tone across the settle (the last 3 loft frames and the first 3 settled against the last loft frame: ${tones.map(told).join(", ")}, max/min ${told(jump)}, at most ${1 + LANDING_TONE}), and the loft's last frame reads one film, ${ONE_FILM} of the hull's tone at rest within ${LANDING_TONE * 100}% (${told(loft.tone)}; two films read about 0.21)`,
      )
      .toEqual({ edge: 6, jump: true, loft: true });
    expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
  } finally {
    await run.close();
  }

  // The same load in a tab whose replay played: settled at once, the face open, the key's swatches.
  const played = await fullAtRest(
    browser,
    width,
    height,
    {},
    true,
    "",
    `/#${n}`,
  );
  try {
    await toRest(played);
    const shown = (await stateRead(played.page)).faces.map((f) => f.n);
    const lit = await litWashes(played.page);
    expect
      .soft(
        { shown, read: rest.lit.length === 4, same: lit },
        `Q1 the ship key's lit washes once a landing on /#${n} settles, with its face open, are the rest's with no face open (Lens's nit on 23d9e59), ${where}: at rest ${rest.lit.join(" ")}, landed ${lit.join(" ")}`,
      )
      .toEqual({ shown: [String(n)], read: true, same: rest.lit });
    expect.soft(played.errors, `console errors, ${where}, played`).toEqual([]);
  } finally {
    await played.close();
  }
}

test(`Q1 the unloft, Q2 the put-back and Q7 the walk: in Full on Playwright's clock at 1440 x 900 and 1024 x 768, a press on a plank with a face (where the 3D picks it) is answered within ${ANSWER_BY} ms, at least ${MOVING_FRAMES} frames paint the plank on its way (pixels off the blend from the closed frame to the open one, which a fade or Iris's film can't paint), and by ${OPEN_BY} ms that face alone is shown, fully opaque and focused at /#N with the record's words, data-unloft "out" set and gone, at most 8 draws a frame; Escape (1024), Back (1440) and Put it back (1440, after a walk) each leave no face, the canvas the frame from before the open (1%, ${LEVELS} levels) with at least ${MOVING_FRAMES / 2} frames off the blend on the way, by ${HOME_BY} ms, focus on the door and the entry before the open, data-unloft "home" set and gone; at 1024 with the context lost the door's click opens its face at once (a cut, no hook) and Escape closes it, and at 1440 Forward after the put-back reopens the face as a cut (fix round 1, Lens's Important 1 and nit 1); at 1440 ← from the door's face, and then ←, ← and → 3 frames apart, are cuts (decision 5): the face walked to alone, opaque and focused, no data-unloft set, no frame drawn from ${WALK_BY} ms after the last key, at most 8 draws a frame; and (decision 15, Lens on 23d9e59) a cold load of the door's /#N on a first visit is filmed once, the hull as painted holding its tone across the settle (${1 + LANDING_TONE}) and the loft's last frame reading ${ONE_FILM} of the hull's tone at rest (${LANDING_TONE * 100}%), and in a played tab its landing leaves the ship key's --wash-lit-n the rest's`, async ({
  browser,
}) => {
  test.setTimeout(600_000);
  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
  ] as const) {
    const where = `${width} x ${height}`;
    const run = await fullAtRest(browser, width, height);
    try {
      await toRest(run);
      const { faced, d } = await facedHere(run.page);
      const clip = await canvasClip(run.page);
      expect.soft(clip, `the canvas, ${where}`).not.toBeNull();
      if (!clip) continue;
      // Decision 15: a cold landing on the door's face (it has a seat), held to this rest.
      expect
        .soft(Object.values(SEATED), `the door's face ${d} has a seat`)
        .toContain(d);
      await canvasStill(run.page);
      await landingRead(browser, width, height, d, {
        lit: await litWashes(run.page),
        clip,
        page: await pageShot(run.page, clip),
        alone: await canvasShot(run.page, clip),
      });
      const aim = await aimAt(run.page, faced);
      expect
        .soft(
          aim,
          `Q1 a point where the 3D picks a plank with a face, ${where}`,
        )
        .not.toBeNull();
      if (!aim) continue;
      // The rest frame with focus on the door, as every close leaves it (decision 4: its plank proud).
      const door = await focusDoor(run.page);
      const corner = away(width, height);
      await run.page.mouse.move(corner.x, corner.y);
      await run.step(6 * CLOCK_FRAME);
      await canvasStill(run.page);
      const before = await canvasShot(run.page, clip);
      const index = (await stateRead(run.page)).index;

      // Q1: a press on the plank.
      let t0 = await now(run.page);
      await run.page.mouse.click(aim.x, aim.y);
      const opened = await unloftRead(
        run,
        `${where}, a press on ${aim.seat} (${aim.n})`,
        aim.n,
        clip,
        before,
        t0,
      );
      await run.page.mouse.move(corner.x, corner.y);
      await run.step(2 * CLOCK_FRAME);

      // Q2: Escape at 1024, Back at 1440.
      t0 = await now(run.page);
      if (width === 1024) await run.page.keyboard.press("Escape");
      else await run.page.evaluate(() => history.back());
      await homeRead(
        run,
        `${where}, ${width === 1024 ? "Escape" : "Back"}`,
        aim.n,
        door ?? "",
        index,
        clip,
        before,
        opened,
        t0,
      );
      if (!door) continue;
      if (width === 1024) {
        await lostRead(run, where, door);
        continue;
      }
      await forwardRead(run, where, aim.n);

      // Q1 by the door's Enter, then Q7's walk, then Q2's Put it back.
      const n = Number(door.slice(1));
      await focusDoor(run.page);
      await run.step(2 * CLOCK_FRAME);
      t0 = await now(run.page);
      await run.page.keyboard.press("Enter");
      await unloftRead(run, `${where}, the door's Enter`, n, clip, before, t0);
      const steps = faced.slice(0, faced.indexOf(n) + 1);
      const one = steps.at(-2);
      if (one === undefined) continue;
      t0 = await now(run.page);
      let drawn = (await run.frames()).length;
      await run.page.keyboard.press("ArrowLeft");
      await walkRead(run, `${where}, ← from ${n}`, one, t0, drawn);
      drawn = (await run.frames()).length;
      await run.page.keyboard.press("ArrowLeft");
      await run.step(3 * CLOCK_FRAME);
      await run.page.keyboard.press("ArrowLeft");
      await run.step(3 * CLOCK_FRAME);
      t0 = await now(run.page);
      await run.page.keyboard.press("ArrowRight");
      const to = steps.at(-3);
      if (to === undefined) continue;
      await walkRead(
        run,
        `${where}, ←, ← and → 3 frames apart from ${one}`,
        to,
        t0,
        drawn,
      );
      const walked = await canvasShot(run.page, clip);
      t0 = await now(run.page);
      await putBack(run.page);
      await homeRead(
        run,
        `${where}, Put it back after the walk`,
        to,
        door,
        index,
        clip,
        before,
        walked,
        t0,
      );
      expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
    } finally {
      await run.close();
    }
  }
});

// ---------------------------------------------------------------------------------------------
// Q3: Calm, reduced motion, Full below 1024, Off and no chunk

/** Frames whose canvas differs from the frame before (the first from `before`), with their times. */
function canvasChanges(frames: Frames, before: Image) {
  const out: number[] = [];
  frames.shots.forEach((shot, i) => {
    const last = i ? frames.shots[i - 1] : before;
    if (last && offOf(shot, last).off > MOVED_PX)
      out.push(frames.states[i]?.t ?? Number.NaN);
  });
  return out;
}

/**
 * The open's words by the clock: face `n` at most 0.05 opaque until WORDS_IN_FROM (less a frame),
 * between 0.05 and 0.95 on some frame, and wholly opaque from WORDS_IN_BY (plus a frame's slack
 * either way); or, played by the browser, a declared fade from at most 0.05 to 1 that leaves at
 * WORDS_IN_FROM and arrives at WORDS_IN_BY, each to 20 ms.
 */
function wordsIn(frames: Frames, n: string, declared: readonly Declared[]) {
  const o = frames.states.map(
    (s) => s.faces.find((f) => f.n === n)?.opacity ?? 0,
  );
  const t = frames.states.map((s) => s.t);
  const arrive = t[o.findIndex((v) => v >= 0.999)] ?? Number.NaN;
  const clocked =
    o.every((v, i) => (t[i] ?? 0) > WORDS_IN_FROM - SLACK / 2 || v <= 0.05) &&
    o.some((v) => v > 0.05 && v < 0.95) &&
    arrive >= WORDS_IN_BY - SLACK &&
    arrive <= WORDS_IN_BY + 2 * SLACK;
  const played = declared.some((fade) => {
    const w = wordsWindow(fade);
    return (
      w.first <= 0.05 &&
      w.last >= 0.999 &&
      Math.abs(w.leave - WORDS_IN_FROM) <= 20 &&
      Math.abs(w.reach - WORDS_IN_BY) <= 20
    );
  });
  return { ok: clocked || played, o, arrive };
}

/**
 * The close's words by the clock: face `n` still shown and opaque in the press's task, between 0.05
 * and 0.95 on some frame, and at most 0.05 (or gone) from WORDS_OUT_BY plus a frame; or a declared
 * fade from 1 to at most 0.05 that arrives at WORDS_OUT_BY, to 20 ms.
 */
function wordsOut(
  frames: Frames,
  n: string,
  atPress: StateRead,
  declared: readonly Declared[],
) {
  const o = frames.states.map(
    (s) => s.faces.find((f) => f.n === n)?.opacity ?? 0,
  );
  const t = frames.states.map((s) => s.t);
  const out = t[o.findIndex((v) => v <= 0.05)] ?? Number.NaN;
  const pressed = atPress.faces.find((f) => f.n === n)?.opacity ?? 0;
  const clocked =
    o.some((v) => v > 0.05 && v < 0.95) && out <= WORDS_OUT_BY + SLACK;
  const played = declared.some((fade) => {
    const w = wordsWindow(fade);
    return (
      w.first >= 0.95 &&
      w.last <= 0.05 &&
      w.leave <= 20 &&
      Math.abs(w.reach - WORDS_OUT_BY) <= 20
    );
  });
  return { ok: pressed >= 0.95 && (clocked || played), o, out };
}

/**
 * One open by the door's Enter and one close by Put it back's (Off has no Escape), read frame by
 * frame. With `fade` (Calm, reduced motion, Full below 1024): the words fade in sequence and the
 * canvas changes at most once, a single cut near 100 ms, so no plank travels; without it (Off, no
 * chunk), both are cuts, as today, and no hook is set.
 */
async function fadeRead(run: ModelRun, where: string, fade: boolean) {
  const clip = fade ? await canvasClip(run.page) : null;
  if (fade) expect.soft(clip, `Q3 the canvas, ${where}`).not.toBeNull();
  const door = await focusDoor(run.page);
  expect.soft(door, `Q3 a shown door, ${where}`).not.toBeNull();
  if (!door) return;
  const n = door.slice(1);
  await run.step(6 * CLOCK_FRAME);
  if (clip) await canvasStill(run.page);
  const before = clip ? await canvasShot(run.page, clip) : null;

  // The open.
  let t0 = await now(run.page);
  await run.page.keyboard.press("Enter");
  const pressed = await stateRead(run.page);
  const declaredIn = await fadesOn(run.page, n);
  const opening = await framesAfter(run, 400, clip, before);
  const open = opening.shots.at(-1) ?? null;
  const log = await unloftLog(run.page);
  const opens = before ? canvasChanges(opening, before) : [];
  const cut = (changes: readonly number[]) =>
    changes.length === 0 ||
    (changes.length === 1 &&
      Math.abs((changes[0] ?? 0) - CANVAS_CUT_AT) <= 2 * SLACK);
  if (fade) {
    const words = wordsIn(opening, n, declaredIn);
    expect
      .soft(
        {
          shownAtPress: pressed.faces.some((f) => f.n === n),
          wordsIn: words.ok,
          canvasCutsOnce: cut(opens),
          focus: opening.states.at(-1)?.focus,
        },
        `Q3 the open fades: face ${n} shown in the press's task, its words in over ${WORDS_IN_FROM} to ${WORDS_IN_BY} ms (by frame ${words.o.map((o) => o.toFixed(2)).join(" ")}, opaque at ${words.arrive} ms; declared ${JSON.stringify(declaredIn)}), the canvas changing at most once, at about ${CANVAS_CUT_AT} ms (changes at ${opens.join(", ")} ms), focus on the face, ${where}`,
      )
      .toEqual({
        shownAtPress: true,
        wordsIn: true,
        canvasCutsOnce: true,
        focus: `face ${n}`,
      });
    expect
      .soft(
        hookValuesAfter(log, "data-unloft", t0),
        `Q3 data-unloft is "fade" for the open, then gone, ${where}`,
      )
      .toEqual(["fade", null]);
  } else {
    expect
      .soft(
        {
          first: opening.states[0]?.faces.find((f) => f.n === n)?.opacity,
          hash: opening.states[0]?.hash,
        },
        `Q3 the open is a cut, as today: face ${n} wholly opaque at the first frame, ${where}`,
      )
      .toEqual({ first: 1, hash: `#${n}` });
    expect
      .soft(
        log.filter((e) => e.value !== null).length,
        `Q3 no motion hook is ever set, ${where}`,
      )
      .toBe(0);
  }

  // The close.
  t0 = await now(run.page);
  await putBack(run.page);
  const closed = await stateRead(run.page);
  const declaredOut = await fadesOn(run.page, n);
  const closing = await framesAfter(run, 400, clip, open);
  const closes = open ? canvasChanges(closing, open) : [];
  const goneAt = firstWhen(closing, (s) => !s.faces.some((f) => f.n === n));
  if (fade) {
    const words = wordsOut(closing, n, closed, declaredOut);
    const end = closing.states.at(-1);
    expect
      .soft(
        {
          wordsOut: words.ok,
          goneBy: goneAt <= WORDS_IN_BY + 2 * SLACK,
          canvasCutsOnce: cut(closes),
          sameAsBefore:
            !before ||
            !closing.shots.at(-1) ||
            offOf(closing.shots.at(-1) as Image, before).off <= MOVED_PX,
          focus: end?.focus,
          hash: end?.hash,
        },
        `Q3 the close fades: face ${n} opaque in the press's task, its words out by ${WORDS_OUT_BY} ms (by frame ${words.o.map((o) => o.toFixed(2)).join(" ")}, out at ${words.out} ms; declared ${JSON.stringify(declaredOut)}), gone by ${WORDS_IN_BY} ms (${goneAt}), the canvas changing at most once, at about ${CANVAS_CUT_AT} ms (changes at ${closes.join(", ")} ms), back to the frame before the open, focus on the door at /, ${where}`,
      )
      .toEqual({
        wordsOut: true,
        goneBy: true,
        canvasCutsOnce: true,
        sameAsBefore: true,
        focus: `door ${door}`,
        hash: "",
      });
  } else {
    expect
      .soft(
        goneAt,
        `Q3 the close is a cut, as today: the face gone at the first frame, ${where}`,
      )
      .toBeLessThanOrEqual(CLOCK_FRAME);
  }
  note(
    test.info(),
    "Q3",
    `${where}: canvas changes on the open at ${opens.join(", ")} ms, on the close at ${closes.join(", ")} ms; unloft ${JSON.stringify(log)}`,
  );
}

/**
 * Lens on 686cf26: a face opened in Full and landed, then Calm pressed, goes home as Calm does. In
 * Full at 1440 x 900, for each of Escape, Put it back and Back on a page of its own: the door's
 * Enter, the face landed by OPEN_BY, then Calm pressed and the page left still;
 * the close sets data-unloft "fade" then nothing (never "home"), paints no frame with a plank off
 * the blend from the open frame to the closed one (a fade, the film and the canvas's one cut are
 * blends; a plank flying home is not), and leaves no face by HOME_BY. On 686cf26 the record's
 * `fade` was frozen at its creation, in Full, so the plank flew home in Calm.
 */
async function calmHome(browser: Browser) {
  const [width, height] = [1440, 900];
  // A page each, in a tab whose replay played: pressing Full again would ask for the loft and its
  // replay, which holds the next press, and costs more than a load.
  for (const how of ["Escape", "Put it back", "Back"] as const) {
    const where = `${how} after Calm on a face opened in Full, ${width} x ${height}`;
    const run = await fullAtRest(browser, width, height);
    try {
      await toRest(run);
      const clip = await canvasClip(run.page);
      expect.soft(clip, `Q3 the canvas, ${where}`).not.toBeNull();
      if (!clip) continue;
      const door = await focusDoor(run.page);
      const n = door?.slice(1) ?? "";
      await run.step(2 * CLOCK_FRAME);
      await run.page.keyboard.press("Enter");
      await run.step(OPEN_BY + 100);
      const landed = (await stateRead(run.page)).faces.map((f) => f.n);
      await press(run.page, "Calm");
      await run.step(400);
      await canvasStill(run.page);
      await run.step(2 * CLOCK_FRAME);
      const open = await canvasShot(run.page, clip);
      const t0 = await now(run.page);
      if (how === "Escape") await run.page.keyboard.press("Escape");
      else if (how === "Put it back") await putBack(run.page);
      else await run.page.evaluate(() => history.back());
      const frames = await framesAfter(run, HOME_BY, clip, open);
      const end = frames.shots.at(-1) ?? open;
      const offs = offPaths(frames, open, end);
      const unloft = hookValuesAfter(
        await unloftLog(run.page),
        "data-unloft",
        t0,
      );
      note(
        test.info(),
        "Q3 Calm home",
        `${where}: face ${n}; data-unloft ${JSON.stringify(unloft)}; pixels off the blend per frame ${offs.join(" ")}`,
      );
      expect
        .soft(
          {
            landed,
            unloft,
            travelling: moving(offs),
            gone: frames.states.at(-1)?.faces.map((f) => f.n) ?? [],
          },
          `Q3 Calm pressed with face ${n} landed in Full, then ${how}: data-unloft "fade" then gone (not "home"), no frame with a plank on its way home (more than ${MOVED_PX} pixels off the blend from the open frame to the closed: most ${Math.max(0, ...offs)}), no face by ${HOME_BY} ms (Lens on 686cf26), ${where}`,
        )
        .toEqual({
          landed: [n],
          unloft: ["fade", null],
          travelling: 0,
          gone: [],
        });
      expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
    } finally {
      await run.close();
    }
  }
}

test(`Q3 Calm, reduced motion, Full below 1024 and Off: on Playwright's clock, with Calm stored at 1440 x 900, with reduced motion (nothing stored) at 1024 x 768 and in Full at 390 x 664 (decision 5: no column to land in below 1024), the door's Enter shows face N in the press's task and fades its words in over ${WORDS_IN_FROM} to ${WORDS_IN_BY} ms, and Put it back fades them out by ${WORDS_OUT_BY} ms with the face gone by ${WORDS_IN_BY} ms and focus on the door at / (Iris's must 5, decision 8: the words in sequence, by the clock's frames or a declared fade), data-unloft "fade" set and gone, and the canvas changes at most once each way, a single cut at about ${CANVAS_CUT_AT} ms, so no plank travels, and ends as before the open; with Off stored and with WebGL refused at 1440 x 900 both stay cuts (wholly opaque at the first frame, gone at the first frame) and no motion hook is set; and (Lens on 686cf26) in Full at 1440 x 900 a face landed, then Calm pressed, goes home as Calm does by Escape, Put it back and Back: data-unloft "fade" and gone, never "home", no frame with a plank on its way, no face by ${HOME_BY} ms`, async ({
  browser,
}) => {
  test.setTimeout(300_000);
  for (const [where, options, fade] of [
    ["Calm, 1440 x 900", { stored: "calm" }, true],
    [
      "reduced motion, 1024 x 768",
      { reducedMotion: "reduce", width: 1024, height: 768 },
      true,
    ],
    ["Full below 1024, 390 x 664", { width: 390, height: 664 }, true],
    ["Off, 1440 x 900", { stored: "off" }, false],
    ["WebGL refused, 1440 x 900", { refuse: true }, false],
  ] as const) {
    const width = "width" in options ? options.width : 1440;
    const height = "height" in options ? options.height : 900;
    const run = await fullAtRest(browser, width, height, options);
    try {
      if (fade) await toRest(run);
      else await run.step(1000);
      await fadeRead(run, where, fade);
      expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
    } finally {
      await run.close();
    }
  }
  await calmHome(browser);
});

// ---------------------------------------------------------------------------------------------
// Q5: the open seat (Q4, the proud cue, retired by decision 8)

/** The 3D's leaders (`[data-model] > .model-leaders`): their paths' box, 2 px out, in the window. */
function leadersBox(page: Page) {
  return page.evaluate(() => {
    const paths = [
      ...document.querySelectorAll("[data-model] > .model-leaders *"),
    ]
      .map((p) => p.getBoundingClientRect())
      .filter((r) => r.width > 0 || r.height > 0);
    if (!paths.length) return null;
    const x = Math.max(
      0,
      Math.floor(Math.min(...paths.map((r) => r.left)) - 2),
    );
    const y = Math.max(0, Math.floor(Math.min(...paths.map((r) => r.top)) - 2));
    const right = Math.min(
      innerWidth,
      Math.ceil(Math.max(...paths.map((r) => r.right)) + 2),
    );
    const bottom = Math.min(
      innerHeight,
      Math.ceil(Math.max(...paths.map((r) => r.bottom)) + 2),
    );
    return right > x && bottom > y
      ? { x, y, width: right - x, height: bottom - y }
      : null;
  });
}

/**
 * The leaders' ink in `clip`, shot alone (everything else clipped away, as `canvasShot` does): each
 * pixel composited over the ground and its largest channel's distance from it, summed. However the
 * film is drawn (opacity, or the stroke mixed toward the ground), a filmed leader's ink falls to
 * about 0.45 of its rest.
 */
async function leadersInk(
  page: Page,
  clip: { x: number; y: number; width: number; height: number },
  ground: readonly number[],
) {
  const handle = await page.addStyleTag({
    content: `body *:not(:has(.model-leaders)):not(.model-leaders):not(.model-leaders *), *::before, *::after { clip-path: inset(50%) !important; }
html, body, body *:has(.model-leaders) { background: transparent !important; border-color: transparent !important; box-shadow: none !important; outline: none !important; }`,
  });
  const image = decodePng(
    await page.screenshot({ clip, omitBackground: true }),
  );
  await handle.evaluate((style) => (style as Element).remove());
  let ink = 0;
  for (let i = 0; i < image.width * image.height; i++) {
    const a = (image.data[i * 4 + 3] ?? 0) / 255;
    let far = 0;
    for (let c = 0; c < 3; c++)
      far = Math.max(
        far,
        Math.abs(a * ((image.data[i * 4 + c] ?? 0) - (ground[c] ?? 0))),
      );
    ink += far;
  }
  return Math.round(ink);
}

/** The ship key's lit washes, `--wash-lit-0` to `-3` as the chunk writes them; [] with no key. */
function litWashes(page: Page) {
  return page.evaluate(() => {
    const key = document.querySelector<HTMLElement>("[style*='--wash-lit-0']");
    return key
      ? [0, 1, 2, 3].map((n) =>
          key.style.getPropertyValue(`--wash-lit-${n}`).trim(),
        )
      : [];
  });
}

/** The page's --background as painted, RGB. */
function groundRgb(page: Page) {
  return page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--background)";
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return [255, 255, 255];
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)];
  });
}

/** Iris's film, by hand: each opaque pixel's colour mixed 0.55 toward the ground. */
function filmOf(image: Image, ground: readonly number[]): Image {
  const data = new Uint8Array(image.data);
  for (let i = 0; i < image.width * image.height; i++)
    for (let c = 0; c < 3; c++) {
      const v = image.data[i * 4 + c] ?? 0;
      data[i * 4 + c] = Math.round(v + 0.55 * ((ground[c] ?? 0) - v));
    }
  return { width: image.width, height: image.height, data };
}

/** Pixels opaque in both (alpha 250 or more) where `mask` holds, and those off by PATH_LEVELS. */
function filmOff(a: Image, b: Image, mask: (i: number) => boolean) {
  let compared = 0;
  let off = 0;
  for (let i = 0; i < a.width * a.height; i++) {
    if (!mask(i)) continue;
    if ((a.data[i * 4 + 3] ?? 0) < 250 || (b.data[i * 4 + 3] ?? 0) < 250)
      continue;
    compared++;
    let far = 0;
    for (let c = 0; c < 3; c++)
      far = Math.max(
        far,
        Math.abs((a.data[i * 4 + c] ?? 0) - (b.data[i * 4 + c] ?? 0)),
      );
    if (far > PATH_LEVELS) off++;
  }
  return { compared, off };
}

/** The seat's own mapped pixels, and those neither the closed frame's nor the filmed one's. */
function emptied(
  map: SeatMap,
  own: number,
  open: Image,
  before: Image,
  filmed: Image,
) {
  const differs = (a: Image, b: Image, i: number) => {
    for (let c = 0; c < 4; c++)
      if (
        Math.abs((a.data[i * 4 + c] ?? 0) - (b.data[i * 4 + c] ?? 0)) >
        PATH_LEVELS
      )
        return true;
    return false;
  };
  let all = 0;
  let off = 0;
  for (let i = 0; i < map.index.length; i++) {
    if (map.index[i] !== own) continue;
    all++;
    if (differs(open, before, i) && differs(open, filmed, i)) off++;
  }
  return { all, off };
}

/** A point inside `seat`'s mapped pixels where the 3D picks it, from its centre outward. */
async function pointOn(page: Page, map: SeatMap, seat: string) {
  const own = PLANK_IDS.indexOf(seat);
  const spot = map.seats[seat];
  if (!spot || own < 0) return null;
  const { clip, index } = map;
  const tries: { x: number; y: number }[] = [];
  for (let r = 0; r < 40 && tries.length < 30; r += 3)
    for (const [dx, dy] of [
      [0, 0],
      [r, 0],
      [-r, 0],
      [0, r],
      [0, -r],
    ]) {
      const x = Math.round(spot.centre.x + (dx ?? 0) - clip.x);
      const y = Math.round(spot.centre.y + (dy ?? 0) - clip.y);
      if (x < 0 || y < 0 || x >= clip.width || y >= clip.height) continue;
      if (index[y * clip.width + x] === own)
        tries.push({ x: x + clip.x + 0.5, y: y + clip.y + 0.5 });
    }
  for (const p of tries) {
    await page.mouse.move(p.x, p.y);
    const pick = await page.evaluate(
      () =>
        document.querySelector("[data-model]")?.getAttribute("data-pick") ??
        null,
    );
    if (pick === seat) return p;
  }
  return null;
}

/** The merge-lag state (sprint 120's Z5): the live fixture with the newest merged sprint as its run. */
const LAG_N = MERGED.at(-1)?.sprint ?? 0;

/** pen-live.spec.ts's `pen-live-lag` site, once per worker, showing its state on / (Z5's reach). */
function lagSite(crew: Crew) {
  return crew.once("laid-open-motion pen-live-lag", async () => {
    const name = "pen-live-lag";
    const site = await crew.site(
      name,
      { fixture: "live", patch: { current: { sprint: LAG_N } } },
      true,
    );
    const want = layerFor(crew.feed.body(name), crew.feed.origin).home;
    const home = await untilHome(site.baseURL, want);
    return { base: site.baseURL, want, seen: home.seen };
  });
}

/**
 * Decision 14 (Lens on eef0204): in the merge-lag state the door's plank, pencilled, has no seat
 * in the chunk, so its face opens as a cut with the film. At 1440 x 900 on the pen-live-lag site,
 * in Full at rest: Q5's film, the door's Enter leaves the canvas the closed frame filmed (all but
 * 1% of the opaque pixels outside the face's box, where nothing lands); and Q7's walk, ← to the
 * face before and → back onto the door's, is a cut (no data-unloft, only the door's face shown
 * from the first frame, opaque, and no frame drawn from WALK_BY after the key). On eef0204 the hull
 * stayed unfilmed and the walk played the previous face's put-back.
 */
async function lagRead(browser: Browser, crew: Crew) {
  const lag = await lagSite(crew);
  expect(lag.seen, `the pen-live-lag site shows ${lag.want} on /`).toBe(
    lag.want,
  );
  const run = await fullAtRest(browser, 1440, 900, {}, true, lag.base);
  try {
    await toRest(run);
    const { faced, d } = await facedHere(run.page);
    const clip = await canvasClip(run.page);
    expect.soft(clip, "the canvas, the merge-lag site").not.toBeNull();
    if (!clip) return;
    const corner = away(1440, 900);
    await run.page.mouse.move(corner.x, corner.y);
    await run.step(6 * CLOCK_FRAME);
    await canvasStill(run.page);
    const before = await canvasShot(run.page, clip);
    const ground = await groundRgb(run.page);
    const litAtRest = await litWashes(run.page);

    // Q5 on the lag site: the door's face opens as a cut with the film.
    await focusDoor(run.page);
    await run.page.keyboard.press("Enter");
    await run.step(1200);
    const open = await canvasShot(run.page, clip);
    const litOpen = await litWashes(run.page);
    const faceBox = await run.page.evaluate((d) => {
      const r = document
        .querySelector(`[data-open-face="${d}"]`)
        ?.getBoundingClientRect();
      return r
        ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
        : null;
    }, d);
    const outsideFace = (i: number) => {
      if (!faceBox) return true;
      const x = clip.x + (i % clip.width);
      const y = clip.y + Math.floor(i / clip.width);
      return !(
        x >= faceBox.left - 8 &&
        x <= faceBox.right + 8 &&
        y >= faceBox.top - 8 &&
        y <= faceBox.bottom + 8
      );
    };
    const film = filmOff(open, filmOf(before, ground), outsideFace);
    const shown = (await stateRead(run.page)).faces.map((f) => f.n);
    expect
      .soft(
        {
          shown,
          pencil: d === LAG_N,
          filmed: film.off / Math.max(1, film.compared) <= SAME,
        },
        `Q5 on the merge-lag site (decision 14): the pencilled door's face ${d} opens, and the canvas outside its box is the closed frame filmed (${film.off} of ${film.compared} off by more than ${PATH_LEVELS} levels)`,
      )
      .toEqual({ shown: [String(d)], pencil: true, filmed: true });
    expect
      .soft(
        { read: litAtRest.length === 4, same: litOpen },
        `Q5 on the merge-lag site, the ship key's lit washes hold while the seatless face ${d} is open (Lens's nit on 23d9e59, decision 15): at rest ${litAtRest.join(" ")}, open ${litOpen.join(" ")}`,
      )
      .toEqual({ read: true, same: litAtRest });

    // Q7 on the lag site: → onto the pencilled door's face is a cut.
    const before7 = faced.at(faced.indexOf(d) - 1);
    await run.page.keyboard.press("ArrowLeft");
    await run.step(OPEN_BY);
    const t0 = await now(run.page);
    const drawn = (await run.frames()).length;
    await run.page.keyboard.press("ArrowRight");
    const frames = await framesAfter(run, OPEN_BY, null, null);
    const first = frames.states[0];
    const end = frames.states.at(-1);
    const late = (await run.frames())
      .slice(drawn)
      .filter((f) => f.t - t0 > WALK_BY).length;
    expect
      .soft(
        {
          unloft: hookValuesAfter(await unloftLog(run.page), "data-unloft", t0),
          first: first?.faces.map((f) => `${f.n} ${f.opacity >= 0.999}`) ?? [],
          end: end?.faces.map((f) => f.n) ?? [],
          focus: end?.focus,
          late,
        },
        `Q7 on the merge-lag site (decision 14): → from ${before7} onto the pencilled door's face ${d} is a cut: no data-unloft, only ${d} shown and opaque from the first frame, focus on it, no frame drawn from ${WALK_BY} ms`,
      )
      .toEqual({
        unloft: [],
        first: [`${d} true`],
        end: [String(d)],
        focus: `face ${d}`,
        late: 0,
      });
    expect.soft(run.errors, "console errors, the merge-lag site").toEqual([]);
  } finally {
    await run.close();
  }
}

/**
 * The records Q5's open seat is read on. The door opens only the newest plank, and Q5 reads that
 * plank's own pixels in the 3D: 130's retro seated the newest on 5.0, the counter's edge-on strake,
 * which maps no pixel and which the 3D never picks (sprint 107's fix round, e2e/replay.ts
 * TOO_SMALL), so Q5 read "a point where the 3D picks 5.0" null and the seat "0 of 0" (.crew/sprint/
 * 130/, fix round 1). Up to 129 the newest is 129 on 2.2, mapped and picked. Frozen records never
 * rot; a deployed base (PLAYWRIGHT_BASE_URL) is read as it stands.
 */
const OPENS = 129;
let opensDir: string | undefined;

/** Where Q5 opens its seat: a kept site on the records up to OPENS, the feed resting, or the deployed base. */
function opensSite(crew: Crew) {
  return crew.once("laid-open-motion q5-opens", async () => {
    if (process.env.PLAYWRIGHT_BASE_URL)
      return { base: "", pinned: false, failed: null };
    opensDir ??= recordsUpTo(OPENS).dir;
    const site = await crew.site(
      "q5-opens",
      { fixture: "resting" },
      true,
      opensDir,
    );
    const home = await untilHome(site.baseURL, "resting");
    return {
      base: site.baseURL,
      pinned: true,
      failed:
        home.seen === "resting"
          ? null
          : `the site on the records up to ${OPENS} showed ${home.seen}, not resting`,
    };
  });
}

test(`Q5 the open seat (Q4, the proud cue, retired by decision 8; its stillness clause kept): in Full on Playwright's clock at 1440 x 900 on a site reading the records up to ${OPENS} (the newest's seat mapped and picked: 5.0, newest since 130, is edge-on in the 3D), with the seats mapped from three Calm loads, the pointer over the door's plank (where the 3D picks it) and away leaves the rest frame (1%) and draws no frame for 2 s; with that face open by the door's Enter, the canvas shot alone (no veil) is neither the closed frame nor the closed frame filmed (0.55 toward the ground, Iris's film) on at least half of the seat's own pixels, and is the closed frame filmed on all but 1% of the opaque pixels more than 6 px from the seat and outside the face's box (where the plank lies flat), data-proud is unset, the hull's boxed number is that plank's alone (X1's read), and the ship key's --wash-lit-0 to -3 are the rest's (fix round 1, Lens's Important 2), and the 3D's leaders (.model-leaders) are filmed, their ink at most 0.6 of the rest's (fix round 2); and on the merge-lag site (pen-live-lag, decision 14) the pencilled door's face opens with the canvas the closed frame filmed outside its box (Q5), and → onto it from the face before is a cut, no data-unloft, only it shown and opaque from the first frame, no frame drawn from ${WALK_BY} ms (Q7), and the ship key's --wash-lit-n hold while that seatless face is open (decision 15)`, async ({
  browser,
  crew,
}) => {
  test.setTimeout(400_000);
  const [width, height] = [1440, 900];
  const opens = await opensSite(crew);
  expect(opens.failed, `Q5's site on the records up to ${OPENS}`).toBeNull();
  const map = await restMap(browser, opens.base, { width, height });
  expect(map, "Q5 the seat map at 1440 x 900").not.toBeNull();
  if (!map) return;
  const run = await fullAtRest(browser, width, height, {}, true, opens.base);
  try {
    await toRest(run);
    // facedHere's oracle reads today's records; on the pinned site the door's own href says
    // which plank it opens, and it must be OPENS.
    const href = await run.page.evaluate(
      () =>
        [...document.querySelectorAll("a.face-door")]
          .find((a) => a.checkVisibility())
          ?.getAttribute("href") ?? null,
    );
    const d = opens.pinned
      ? Number(href?.replace(/^#/, ""))
      : (await facedHere(run.page)).d;
    if (opens.pinned)
      expect(
        d,
        `Q5's door on the records up to ${OPENS} (href ${href}) opens ${OPENS}`,
      ).toBe(OPENS);
    // The pinned site's seats are its own records' (sprint 128's WK lesson): today's SEATED reseats
    // 2.2 within 22 merges, and 129 would leave it (Lens on fc86fcf).
    const seats = opens.pinned
      ? [...seatsOf(retrosUpTo(OPENS))]
      : Object.entries(SEATED);
    const seat = seats.find(([, n]) => n === d)?.[0] ?? "";
    // A deployed base can't be pinned: where its door's plank maps too few pixels to read (5.0,
    // edge-on in the 3D, newest since 130), Q5's seat reads have nothing to read, which is said.
    test.skip(
      !opens.pinned && (map.seats[seat]?.pixels ?? 0) < TOO_SMALL,
      `Q5 on the deployed base: the door opens ${d}, whose seat ${seat} maps ${map.seats[seat]?.pixels ?? 0} pixels in the 3D (under ${TOO_SMALL}: 5.0 is edge-on), so its open seat can't be read; the records up to ${OPENS} are read wherever the suite serves the site`,
    );
    const clip = map.clip;
    const close6 = seatRegions(map, [seat], 6).get(seat);
    const own = PLANK_IDS.indexOf(seat);
    expect(
      close6,
      `Q5 the door's plank ${d} has a seat (${seat}) in the map`,
    ).toBeDefined();
    if (!close6) return;
    const corner = away(width, height);
    await run.page.mouse.move(corner.x, corner.y);
    await run.step(6 * CLOCK_FRAME);
    await canvasStill(run.page);
    const before = await canvasShot(run.page, clip);

    // Q4 is retired: the proud cue was cut for the chunk's budget (decision 8; a follow-up). Its
    // stillness clause stays, since no kept read on / hovers the hull and then counts frames: with
    // today's hover ink (Iris, direction.md 6), the pointer over a plank and away leaves the rest
    // frame and draws nothing for 2 s.
    const point = await pointOn(run.page, map, seat);
    expect.soft(point, `a point where the 3D picks ${seat}`).not.toBeNull();
    if (point) {
      await run.step(4 * CLOCK_FRAME);
      await run.page.mouse.move(corner.x, corner.y);
      await run.step(4 * CLOCK_FRAME);
      const back = offOf(await canvasShot(run.page, clip), before);
      const drawn = (await run.frames()).length;
      await run.step(2000);
      expect
        .soft(
          {
            same: back.off / back.covered <= SAME,
            frames: (await run.frames()).length - drawn,
          },
          `Q4's stillness, kept: the pointer over ${seat} (${d}) and away, the rest frame again (${back.off} of ${back.covered}) and no frame for 2 s`,
        )
        .toEqual({ same: true, frames: 0 });
    }

    // Fix round 1 (Lens's Important 2): the ship key's lit washes are the hull's at rest, never the
    // filmed canvas's, so they hold while a face is open.
    const litAtRest = await litWashes(run.page);
    // Fix round 2 (Lens on acdb572): the 3D's leaders take the film with the hull while a face is
    // open; on acdb572 they stood at full ink over the filmed hull.
    const ground0 = await groundRgb(run.page);
    const leaders = await leadersBox(run.page);
    const leadersAtRest = leaders
      ? await leadersInk(run.page, leaders, ground0)
      : 0;

    // Q5, the open seat. While a face is open the chunk films the hull itself (Pixel, Iris's
    // direction on iris/121): every hull pixel mixed 0.55 toward --background, the landed plank flat
    // in the strake column (inside the face's box from 1024), the seat unfilmed, Fc's inside.
    await focusDoor(run.page);
    await run.page.keyboard.press("Enter");
    await run.step(1200);
    const open = await canvasShot(run.page, clip);
    const ground = await groundRgb(run.page);
    const faceBox = await run.page.evaluate((d) => {
      const r = document
        .querySelector(`[data-open-face="${d}"]`)
        ?.getBoundingClientRect();
      return r
        ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom }
        : null;
    }, d);
    const inFace = (i: number) => {
      if (!faceBox) return false;
      const x = clip.x + (i % clip.width);
      const y = clip.y + Math.floor(i / clip.width);
      return (
        x >= faceBox.left - 8 &&
        x <= faceBox.right + 8 &&
        y >= faceBox.top - 8 &&
        y <= faceBox.bottom + 8
      );
    };
    const filmed = filmOf(before, ground);
    const seatRead5 = emptied(map, own, open, before, filmed);
    const rest = filmOff(open, filmed, (i) => !close6[i] && !inFace(i));
    const seatNow = await seatRead(run.page, d);
    const state = await stateRead(run.page);
    const litOpen = await litWashes(run.page);
    const leadersOpen = leaders
      ? await leadersInk(run.page, leaders, ground0)
      : 0;
    expect
      .soft(
        {
          drawn: leadersAtRest > 0,
          filmed: leadersOpen <= 0.6 * leadersAtRest,
        },
        `Q5 the 3D's leaders take the film while face ${d} is open (fix round 2, Lens on acdb572): their ink ${leadersOpen} open against ${leadersAtRest} at rest (the film leaves about 0.45; at most 0.6), in ${JSON.stringify(leaders)}`,
      )
      .toEqual({ drawn: true, filmed: true });
    expect
      .soft(
        { read: litAtRest.length === 4, same: litOpen },
        `Q5 the ship key's lit washes hold while face ${d} is open (fix round 1, Lens's Important 2): at rest ${litAtRest.join(" ")}, open ${litOpen.join(" ")}`,
      )
      .toEqual({ read: true, same: litAtRest });
    expect
      .soft(
        {
          open: state.faces.map((f) => f.n),
          emptied: seatRead5.off / Math.max(1, seatRead5.all) >= 0.5,
          elsewhere: rest.off / Math.max(1, rest.compared) <= SAME,
          proud: state.proud,
          boxed: seatNow.boxed,
        },
        `Q5 with face ${d} open its seat ${seat} is drawn empty in the canvas (${seatRead5.off} of its ${seatRead5.all} pixels neither the closed frame's nor filmed), and the hull elsewhere (outside the seat and the face's box) is the closed frame filmed 0.55 toward the ground (${rest.off} of ${rest.compared} off by more than ${PATH_LEVELS} levels), nothing proud, the boxed number its own`,
      )
      .toEqual({
        open: [String(d)],
        emptied: true,
        elsewhere: true,
        proud: null,
        boxed: [String(d)],
      });
    note(
      test.info(),
      "Q5",
      `seat ${seat} (${d}): own pixels ${seatRead5.all}, emptied ${seatRead5.off}; elsewhere off the film ${rest.off}/${rest.compared}; ground ${ground.join(",")}; face box ${JSON.stringify(faceBox)}`,
    );
    expect.soft(run.errors, "console errors, Q5").toEqual([]);
  } finally {
    await run.close();
  }
  await lagRead(browser, crew);
});

// ---------------------------------------------------------------------------------------------
// Q6 and Q8: the moment first, and a face above the window

/**
 * Fix round 1 (Lens on ac96fa8, Important 3), at 1024 x 768 on a first visit: a face opened by the
 * address during the loft and closed by Back during it leaves nothing behind. Once the loft has
 * settled and the replay plays, no face is shown, inert or fading and data-unloft is unset (on
 * ac96fa8 the face stayed inert and opaque with data-unloft "home" stuck).
 *
 * Fix round 2 (Lens on acdb572), on the same page: from Q8's scroll (the band's top 60 px above the
 * window), a 3D plank pressed at Q8's aim during the replay is held, and once the replay is done
 * its face comes wholly into the window under the bar, the page going only up (on acdb572 nothing
 * scrolled). Q8's played page found the aim, since the settled hull is the same.
 *
 * Then the door opens its face (opaque and focused within OPEN_BY) and Escape closes it (within
 * HOME_BY, focus on the door).
 */
async function backInTheLoft(
  browser: Browser,
  held: { x: number; y: number; scroll: number } | null,
) {
  const run = await fullAtRest(browser, 1024, 768, {}, false);
  try {
    const state = await run.until(["lofting", ...REST], CLOCK_FRAME, 60_000);
    expect.soft(state, "Q6 fix round 1: the loft is running").toBe("lofting");
    const { faced, d } = await facedHere(run.page);
    const m = faced.at(-4) ?? faced[0];
    await run.page.evaluate((m) => {
      location.hash = `#${m}`;
    }, m);
    await run.step(CLOCK_FRAME);
    await run.page.evaluate(() => history.back());
    await run.step(3 * CLOCK_FRAME);
    const playing = await untilMoment(run, "playing");
    expect
      .soft(playing, "Q6 fix rounds 1 and 2: the replay plays after the loft")
      .toBe(true);
    await run.step(6 * CLOCK_FRAME);
    const left = await run.page.evaluate(() => ({
      stuck: [...document.querySelectorAll<HTMLElement>("[data-open-face]")]
        .filter((f) => f.inert || f.hasAttribute("data-fading"))
        .map((f) => f.id),
      unloft:
        document.querySelector("[data-model]")?.getAttribute("data-unloft") ??
        null,
    }));
    const rest = await stateRead(run.page);

    // Fix round 2: a plank pressed during the replay from a scrolled page.
    let placed: { top: number; bottom: number; vh: number } | null = null;
    let seen: Awaited<ReturnType<typeof scrollSeen>> | null = null;
    if (held) {
      await run.page.evaluate((y) => scrollTo(0, y), held.scroll);
      await run.step(2 * CLOCK_FRAME);
      await watchScroll(run.page);
      await run.page.mouse.click(held.x, held.y);
      await untilMoment(run, "done");
      await framesAfter(run, OPEN_BY + 600, null, null);
      seen = await scrollSeen(run.page);
      placed = await run.page.evaluate(() => {
        const face = [...document.querySelectorAll("[data-open-face]")].find(
          (f) => f.checkVisibility(),
        );
        const r = face?.getBoundingClientRect();
        return r ? { top: r.top, bottom: r.bottom, vh: innerHeight } : null;
      });
      await run.page.keyboard.press("Escape");
      await framesAfter(run, HOME_BY, null, null);
    } else await untilMoment(run, "done");
    expect
      .soft(
        {
          aim: held !== null,
          inView:
            placed !== null &&
            placed.top >= 52 - 0.5 &&
            placed.bottom <= placed.vh + 0.5,
          onlyUp:
            seen !== null &&
            [...seen.seen, seen.now].every((y) => y <= seen.from + 0.5),
        },
        `Q8 a 3D plank pressed during the replay from a scrolled page brings its face wholly into view under the bar once the replay is done (${JSON.stringify(placed)}, scrollY ${seen?.from} to ${seen?.now}), only up (fix round 2, Lens on acdb572)`,
      )
      .toEqual({ aim: true, inView: true, onlyUp: true });

    await run.page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("a.face-door")]
        .find((a) => a.checkVisibility())
        ?.click(),
    );
    const opened = (await framesAfter(run, OPEN_BY, null, null)).states.at(-1);
    await run.page.keyboard.press("Escape");
    const closed = (await framesAfter(run, HOME_BY, null, null)).states.at(-1);
    expect
      .soft(
        {
          shown: rest.faces.map((f) => f.n),
          stuck: left.stuck,
          unloft: left.unloft,
          opened:
            opened?.faces.map((f) => `${f.n} ${f.opacity >= 0.999}`) ?? [],
          focus: opened?.focus,
          closed: closed?.faces.map((f) => f.n) ?? [],
          closedFocus: closed?.focus,
        },
        `Q6 a face opened by the address in the loft and closed by Back in it (#${m}) leaves nothing behind once the replay plays, and the door then opens ${d} and Escape closes it (fix round 1, Lens's Important 3)`,
      )
      .toEqual({
        shown: [],
        stuck: [],
        unloft: null,
        opened: [`${d} true`],
        focus: `face ${d}`,
        closed: [],
        closedFocus: `door #${d}`,
      });
    expect
      .soft(run.errors, "console errors, Q6's first visit at 1024")
      .toEqual([]);
  } finally {
    await run.close();
  }
}

/** The moment's times on a first visit: landed's, and data-moment's playing and done after it. */
async function momentTimes(run: ModelRun) {
  const states = await run.states();
  const landed = states.find((s) => s.state === "landed")?.t ?? Number.NaN;
  const log = await momentLog(run.page);
  const at = (value: string) =>
    (log.find((e) => e.name === "data-moment" && e.value === value)?.t ??
      Number.NaN) - landed;
  return { playing: at("playing"), done: at("done"), landed };
}

/** Steps a first visit's clock until data-moment is `value`, at most `limit` ms of clock. */
async function untilMoment(run: ModelRun, value: string, limit = 30_000) {
  await run.until(["landed", ...REST], CLOCK_FRAME, 60_000);
  for (let t = 0; t < limit; t += CLOCK_FRAME) {
    if ((await hooksNow(run.page)).moment === value) return true;
    await run.step(CLOCK_FRAME);
  }
  return false;
}

test(`Q6 the moment first and Q8 a face above the window: in Full on Playwright's clock at 1440 x 900 on a first visit, a press 10 frames into the week's replay (since Va, sprint 132, the mouse on a plank with a face where the 3D picks it and Enter on the focused door, each its own visit; the door took the mouse until then) opens no face before data-moment is done, data-unloft is first set at or after done, and face N is shown, opaque and focused within ${OPEN_BY} ms of done; the replay's playing and done fall on the same frames as on an unpressed first visit (one frame); and at 1024 x 768 scrolled so the band's top is above the window, a press on a plank with a face (where the 3D picks it) brings that face wholly into the window below the 52 px bar after the open, the page going only up, with no layout shift; and on a first visit at 1024 x 768, (fix round 1, Lens's Important 3) a face opened by the address during the loft and closed by Back in it leaves no face shown, inert or fading and no data-unloft once the replay plays, (fix round 2) a plank pressed at Q8's aim from Q8's scroll during the replay brings its face wholly into view under the bar once the replay is done, the page going only up, after which the door opens its face and Escape closes it`, async ({
  browser,
}) => {
  test.setTimeout(400_000);
  // Q6: the unpressed reference, then the pressed visit.
  const plain = await fullAtRest(browser, 1440, 900, {}, false);
  let reference: Awaited<ReturnType<typeof momentTimes>> | null = null;
  try {
    expect
      .soft(
        await untilMoment(plain, "playing"),
        "Q6 the replay plays, unpressed",
      )
      .toBe(true);
    await untilMoment(plain, "done");
    reference = await momentTimes(plain);
  } finally {
    await plain.close();
  }
  // Sprint 132 (Va): from 1024 the door takes no pointer (Iris's call: the keyboard's), so the press
  // during the replay is made the two ways a visitor has: the mouse on a plank with a face where the
  // 3D picks it (aimed on a tab at rest, as Q8's press is), and Enter on the focused door. Until Va,
  // a mouse click on the door.
  const aimed = await fullAtRest(browser, 1440, 900);
  let point: { x: number; y: number; n: number } | null = null;
  try {
    await toRest(aimed);
    const { faced } = await facedHere(aimed.page);
    point = await aimAt(aimed.page, faced);
  } finally {
    await aimed.close();
  }
  expect
    .soft(
      point,
      "Q6 a point where the 3D picks a plank with a face, 1440 x 900",
    )
    .not.toBeNull();
  for (const how of ["the mouse on a plank", "Enter on the door"] as const) {
    const run = await fullAtRest(browser, 1440, 900, {}, false);
    try {
      expect
        .soft(
          await untilMoment(run, "playing"),
          `Q6 the replay plays, pressed by ${how}`,
        )
        .toBe(true);
      await run.step(10 * CLOCK_FRAME);
      const door =
        how === "Enter on the door"
          ? await focusDoor(run.page).then((href) => (href ? { href } : null))
          : point
            ? { href: `#${point.n}` }
            : null;
      expect
        .soft(door, `Q6 a press to make, ${how}, at 1440 x 900`)
        .not.toBeNull();
      if (door) {
        const n = door.href.slice(1);
        if (how === "Enter on the door") await run.page.keyboard.press("Enter");
        else if (point) await run.page.mouse.click(point.x, point.y);
        const early: string[] = [];
        let doneSeen = false;
        for (let t = 0; t < 8000 && !doneSeen; t += CLOCK_FRAME) {
          await run.step(CLOCK_FRAME);
          const hooks = await hooksNow(run.page);
          doneSeen = hooks.moment === "done";
          if (!doneSeen) {
            const s = await stateRead(run.page);
            if (s.faces.length)
              early.push(`${hooks.moment} ${s.faces.map((f) => f.n)}`);
          }
        }
        const after = await framesAfter(run, OPEN_BY, null, null);
        const end = after.states.at(-1);
        const times = await momentTimes(run);
        const log = await unloftLog(run.page);
        const firstSet = log.find(
          (e) => e.name === "data-unloft" && e.value !== null,
        );
        expect
          .soft(
            {
              early: early.slice(0, 3),
              unloftAfterDone:
                (firstSet?.t ?? Number.NaN) - times.landed >= times.done,
              shown: end?.faces.map((f) => f.n) ?? [],
              opaque: (end?.faces[0]?.opacity ?? 0) >= 0.999,
              focus: end?.focus,
            },
            `Q6 a press during the replay (${how}) is held: no face before done, the unloft from done, face ${n} shown, opaque and focused within ${OPEN_BY} ms of it`,
          )
          .toEqual({
            early: [],
            unloftAfterDone: true,
            shown: [n],
            opaque: true,
            focus: `face ${n}`,
          });
        if (reference)
          expect
            .soft(
              {
                playing:
                  Math.abs(times.playing - reference.playing) <= CLOCK_FRAME,
                done: Math.abs(times.done - reference.done) <= CLOCK_FRAME,
              },
              `Q6 the replay starts and ends on the same frames pressed by ${how} (${times.playing.toFixed(0)}, ${times.done.toFixed(0)} ms after landed) as unpressed (${reference.playing.toFixed(0)}, ${reference.done.toFixed(0)})`,
            )
            .toEqual({ playing: true, done: true });
        note(
          test.info(),
          "Q6",
          `pressed by ${how} ${JSON.stringify(times)}; unpressed ${JSON.stringify(reference)}; early ${JSON.stringify(early.slice(0, 5))}; unloft ${JSON.stringify(log)}`,
        );
      }
      expect.soft(run.errors, `console errors, Q6, ${how}`).toEqual([]);
    } finally {
      await run.close();
    }
  }
  // Q8: a press that opens a face above the window; its aim and scroll serve fix round 2's press
  // during the replay on a first visit (backInTheLoft).
  let held: { x: number; y: number; scroll: number } | null = null;
  const [width, height] = [1024, 768];
  const above = await fullAtRest(browser, width, height);
  const nav = await catchNavigations(above.page);
  try {
    await toRest(above);
    const { faced } = await facedHere(above.page);
    const bandTop = await above.page.evaluate(
      () =>
        (document.querySelector("main > [data-plan]")?.getBoundingClientRect()
          .top ?? 0) + scrollY,
    );
    // The band's top (where the faces lie from 1024) 60 px above the window's top.
    const scroll = Math.round(bandTop + 60);
    await above.page.evaluate((y) => scrollTo(0, y), scroll);
    await above.step(4 * CLOCK_FRAME);
    const aim = await aimAt(above.page, faced, { top: 70, bottom: height });
    expect
      .soft(
        aim,
        "Q8 a point where the 3D picks a plank with a face, scrolled, 1024 x 768",
      )
      .not.toBeNull();
    if (aim) {
      held = { x: aim.x, y: aim.y, scroll };
      await watchScroll(above.page);
      const shiftsBefore = await rawShifts(above.page);
      nav.arm();
      await above.page.mouse.click(aim.x, aim.y);
      await above.step(1500);
      nav.disarm();
      const seen = await scrollSeen(above.page);
      const placed = await above.page.evaluate((n) => {
        const face = document.querySelector(`[data-open-face="${n}"]`);
        const r = face?.getBoundingClientRect();
        return r && face?.checkVisibility()
          ? { top: r.top, bottom: r.bottom, vh: innerHeight }
          : null;
      }, aim.n);
      const shifts = (await rawShifts(above.page)) - shiftsBefore;
      expect
        .soft(
          {
            navigations: nav.caught,
            inView:
              placed !== null &&
              placed.top >= 52 - 0.5 &&
              placed.bottom <= placed.vh + 0.5,
            onlyUp: [...seen.seen, seen.now].every((y) => y <= seen.from + 0.5),
            shifts,
          },
          `Q8 a press on ${aim.seat} (${aim.n}) with its face above the window brings the face wholly into view under the bar (${JSON.stringify(placed)}, scrollY ${seen.from} to ${seen.now}), only up, no layout shift`,
        )
        .toEqual({ navigations: [], inView: true, onlyUp: true, shifts: 0 });
    }
    expect.soft(above.errors, "console errors, Q8").toEqual([]);
  } finally {
    await above.close();
  }
  await backInTheLoft(browser, held);
});

/** Every layout shift's value so far, those after input too (a press must move no box at all). */
function rawShifts(page: Page) {
  return page.evaluate(() => {
    const observer = new PerformanceObserver(() => {});
    observer.observe({ type: "layout-shift", buffered: true });
    let sum = 0;
    for (const entry of observer.takeRecords())
      sum += (entry as PerformanceEntry & { value: number }).value;
    return sum;
  });
}
