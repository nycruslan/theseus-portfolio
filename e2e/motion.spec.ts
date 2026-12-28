import AxeBuilder from "@axe-core/playwright";
import { type Browser, expect, type Page, test } from "@playwright/test";
import { profile } from "../content/profile";
import {
  contrast,
  horizontalOverflow,
  MODES,
  MOTION,
  motionReady,
  SCHEMES,
} from "./helpers";
import {
  type Box,
  box,
  CANVAS,
  type Drawing,
  DURATION,
  drawing,
  drawingAt,
  FIRST,
  FRAME,
  profile as hull,
  MODEL,
  modelCoverage,
  note,
  outlineCoverage,
  pause,
  REST,
  restPlayed,
  runTo,
  SHOWN,
  whole,
} from "./model";
import { channelDelta, crop, decodePng, edges, hausdorff } from "./pixels";
import { beatsDone, PLAN } from "./plan";
import { bioParts, MERGED } from "./retros";
import {
  type Lettering,
  letteringBreaks,
  letteringRead,
  seatsOf,
} from "./ship";
import { type ModelOptions, type ModelRun, openModel } from "./webgl";

// Sprint 27, B3.16 to B3.23 (.crew/sprint/27/contract.md, with amendment 1): the Full, Calm and
// Off control, remembered on the device, with Calm's settled rest, Off's no-3D guarantee and the
// hints setting the default. Written before the build, against the contract's data rules and these
// hooks alone: two `[data-motion]` slots, the bar's nav's (shown from 768 px) and main's (shown
// below, before the title block), the shown one with `data-mode` and the group,
// a group named Motion (a `<fieldset aria-label="Motion">`, found by its role), with three `button[aria-pressed]` reading Full, Calm, Off;
// `localStorage["theseus:motion"]`; `[data-model]` and its `data-state`; the Off page's plank fills
// and numbers. A press is a real click at the shown button's centre (it works with Playwright's
// clock paused) or a key on the focused button; a mode is only ever set by script through
// localStorage before a load (`stored`). Sprint 31 (.crew/sprint/31/contract.md, B4a): the bar's
// nav holds five links, Crew after Work, at every width; below 768 Read as page is hidden in the
// bar (it is shown at the drawing's foot), so B3.23 reads the shown links.

const KEY = "theseus:motion";
/** The group named Motion: a fieldset, whose role is group (or an element with that role). */
const NAMED = ':is(fieldset, [role="group"])[aria-label="Motion"]';
const GROUP = `${MOTION} ${NAMED}`;
const SIZES = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
] as const;
const WIDTHS = [320, 390, 768, 1024, 1440] as const;
/** Past load, the idle callback's 2,000 ms timeout and a margin (B3.5's wait). */
const IDLE = 3500;
/** Two animation frames on the clock: "within 2 frames". */
const TWO_FRAMES = Math.ceil(2 * FRAME);
const AXE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];
type Label = (typeof MODES)[number];
const at = (size: { width: number; height: number }) =>
  `at ${size.width} x ${size.height}`;

/**
 * The control as the page shows it: the shown slot's mode and the buttons of its group, in DOM
 * order. The shown slot is the one with a box (amendment 1: the bar's from 768 px, main's below).
 */
function control(page: Page) {
  return page.evaluate(
    ({ slot, group }) => {
      const el = [...document.querySelectorAll(slot)].find(
        (s) => s.getClientRects().length > 0,
      );
      const buttons = [...(el?.querySelectorAll(`${group} button`) ?? [])];
      const text = (b: Element) =>
        (b.textContent ?? "").replace(/\s+/g, " ").trim();
      return {
        slot: el !== undefined,
        mode: el?.getAttribute("data-mode") ?? null,
        buttons: buttons.map((b) => ({
          text: text(b),
          type: b.getAttribute("type"),
          pressed: b.getAttribute("aria-pressed"),
          disabled: (b as HTMLButtonElement).disabled,
        })),
        pressed: buttons
          .filter((b) => b.getAttribute("aria-pressed") === "true")
          .map(text),
        disabled: buttons
          .filter((b) => (b as HTMLButtonElement).disabled)
          .map(text),
      };
    },
    { slot: MOTION, group: NAMED },
  );
}

/** `localStorage["theseus:motion"]`, or "(throws)". */
function stored(page: Page) {
  return page.evaluate((key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return "(throws)";
    }
  }, KEY);
}

/** A real click at the centre of the button `label`: it needs no animation frame to land. */
async function press(page: Page, label: Label) {
  const centre = await page.evaluate(
    ({ group, label }) => {
      const b = [...document.querySelectorAll(`${group} button`)].find(
        (el) =>
          (el.textContent ?? "").trim() === label &&
          el.getClientRects().length > 0,
      );
      if (!b) return null;
      const r = b.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    },
    { group: GROUP, label },
  );
  expect(centre, `the ${label} button to press`).not.toBeNull();
  if (centre) await page.mouse.click(centre.x, centre.y);
}

type Count = { state: string | null; frames: number | null };
type CountWindow = Window & { __count?: Count & { armed: boolean } };

/**
 * Arms a count for the next click inside the control, in real time: the state `[data-model]` had
 * when it came, and the animation frames from it until the model is `want` (gone: no data-state
 * and no canvas; settled), up to 10, else -1. Read it back with `counted`.
 */
function armCount(page: Page, want: "gone" | "settled") {
  return page.evaluate(
    ({ want, group }) => {
      const w = window as CountWindow;
      const count = { state: null, frames: null, armed: true } as NonNullable<
        CountWindow["__count"]
      >;
      w.__count = count;
      const met = () => {
        const model = document.querySelector("[data-model]");
        const state = model?.getAttribute("data-state") ?? null;
        return want === "gone"
          ? state === null && !model?.querySelector("canvas")
          : state === "settled";
      };
      window.addEventListener(
        "click",
        (event) => {
          if (!count.armed || !(event.target as Element).closest?.(group)) {
            return;
          }
          count.armed = false;
          count.state =
            document
              .querySelector("[data-model]")
              ?.getAttribute("data-state") ?? null;
          let frame = 0;
          const tick = () => {
            frame++;
            if (met()) count.frames = frame;
            else if (frame >= 10) count.frames = -1;
            else requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        },
        { capture: true },
      );
    },
    { want, group: GROUP },
  );
}

async function counted(page: Page): Promise<Count> {
  for (let i = 0; i < 40; i++) {
    const count = await page.evaluate(
      () => (window as CountWindow).__count ?? null,
    );
    if (count && count.frames !== null) return count;
    await pause(50);
  }
  return (
    (await page.evaluate(() => (window as CountWindow).__count ?? null)) ?? {
      state: "(no press reached the page)",
      frames: null,
    }
  );
}

/** What the model left: canvases in `[data-model]` and its data-state. */
function modelLeft(page: Page) {
  return page.evaluate(
    ({ model, canvas }) => ({
      canvases: document.querySelectorAll(canvas).length,
      state: document.querySelector(model)?.getAttribute("data-state") ?? null,
    }),
    { model: MODEL, canvas: CANVAS },
  );
}

/** States set since `from` (an index into the recorded states). */
async function statesSince(run: ModelRun, from: number) {
  return (await run.states()).slice(from).map((s) => s.state);
}

/** Frames drawn landed or lofting since `from` (an index into the recorded frames). */
async function movingSince(run: ModelRun, from: number) {
  return (await run.frames())
    .slice(from)
    .filter((f) => f.state === "landed" || f.state === "lofting").length;
}

/** Script paths fetched so far. */
async function scriptPaths(run: ModelRun) {
  return (await run.scripts()).list.map((s) => new URL(s.url).pathname);
}

/** The Off page's drawing at a size: the page with WebGL refused, what "whole" means there. */
async function offDrawing(browser: Browser, options: ModelOptions) {
  const off = await openModel(browser, { ...options, refuse: true });
  await off.goto();
  // Since Fc (sprint 108) the refused page plays the week's replay in CSS: the Off page's drawing
  // is the one after it (e2e/plan.ts beatsDone).
  await beatsDone(off.page);
  const seen = await drawing(off.page);
  await off.close();
  return seen;
}

/** The drawing against the Off page's: every plank filled as there, its numbers and leaders. */
function expectWhole(seen: Drawing, off: Drawing, when: string) {
  expect
    .soft(
      seen.planks.filter((p) => p.alpha === 0).map((p) => `${p.id} ${p.fill}`),
      `planks with a transparent fill ${when}`,
    )
    .toEqual([]);
  expect
    .soft(
      Object.fromEntries(seen.planks.map((p) => [p.id, p.fill])),
      `each plank's fill ${when}, against the Off page's`,
    )
    .toEqual(Object.fromEntries(off.planks.map((p) => [p.id, p.fill])));
  expect
    .soft(seen.numbers, `plank numbers shown ${when}, against the Off page's`)
    .toEqual(off.numbers);
  expect
    .soft(seen.leaders, `leaders shown ${when}, against the Off page's`)
    .toBe(off.leaders);
}

/** The loft played from frame 1 to rest: landed, lofting, then settled or still. */
function expectPlayed(states: string[], when: string) {
  expect
    .soft(
      states.slice(0, 2),
      `the first states ${when} (all: ${states.join(" > ")})`,
    )
    .toEqual(["landed", "lofting"]);
  expect.soft(states, `states ${when}`).toHaveLength(3);
  expect.soft(REST, `the last state ${when}`).toContain(states.at(-1));
}

/** Opens `/` on the clock and holds it at the first `lofting` frame (B3.3's method). */
async function atLofting(run: ModelRun, where: string) {
  await run.goto();
  await motionReady(run.page);
  const first = await run.until(SHOWN, 4, FIRST);
  expect(first, `the model shows first at landed, ${where}`).toBe("landed");
  await run.until(["lofting"], 4, 20_000);
}

/** Off's guarantees after a press (B3.19): checked once the count says the model went. */
async function expectOffAfterPress(
  run: ModelRun,
  off: Drawing,
  when: string,
  frames: number | null,
) {
  expect
    .soft(frames, `animation frames from the press of Off to no model, ${when}`)
    .not.toBeNull();
  expect
    .soft(frames ?? -1, `frames from the press of Off (-1: never), ${when}`)
    .toBeGreaterThanOrEqual(0);
  expect
    .soft(frames ?? 99, `frames from the press of Off to no model, ${when}`)
    .toBeLessThanOrEqual(2);
  const left = await modelLeft(run.page);
  expect.soft(left.state, `data-state after Off, ${when}`).toBeNull();
  expect
    .soft(left.canvases, `canvases in [data-model] after Off, ${when}`)
    .toBe(0);
  expect
    .soft(await run.live(), `live WebGL contexts after Off, ${when}`)
    .toBe(0);
  expect.soft(await stored(run.page), `${KEY} after Off, ${when}`).toBe("off");
  const shown = await control(run.page);
  expect
    .soft(shown.pressed, `the pressed button after Off, ${when}`)
    .toEqual(["Off"]);
  expect.soft(shown.mode, `data-mode after Off, ${when}`).toBe("off");
  // The fills come back as the Off page draws them (a fade may run first, as in B3.15).
  await pause(300);
  expectWhole(await drawing(run.page), off, `after Off, ${when}`);
}

/**
 * The sheet below the bar, the whole page's length, as device pixels (the runs are at DPR 1), with
 * the shown `[data-motion]` slot's box blanked: below 768 px it sits in the sheet, and its disabled
 * buttons on the WebGL-refused page are their own data rule (amendment 2, decision 10).
 */
async function belowTheBar(page: Page) {
  const { top, slot } = await page.evaluate((motion) => {
    const bar = document.querySelector("header:has(nav)");
    const shown = [...document.querySelectorAll(motion)].find(
      (el) => el.getClientRects().length > 0,
    );
    const r = shown?.getBoundingClientRect();
    return {
      top: Math.ceil(bar?.getBoundingClientRect().bottom ?? 0),
      slot: r
        ? {
            left: Math.floor(r.left + scrollX),
            top: Math.floor(r.top + scrollY),
            right: Math.ceil(r.right + scrollX),
            bottom: Math.ceil(r.bottom + scrollY),
          }
        : null,
    };
  }, MOTION);
  const image = decodePng(await page.screenshot({ fullPage: true }));
  const sheet = crop(image, 0, top, image.width, image.height - top);
  if (slot) {
    for (let y = Math.max(slot.top, top); y < slot.bottom; y++) {
      for (
        let x = Math.max(0, slot.left);
        x < Math.min(slot.right, sheet.width);
        x++
      ) {
        const i = ((y - top) * sheet.width + x) * 4;
        if (i >= 0 && i < sheet.data.length) sheet.data.fill(0, i, i + 4);
      }
    }
  }
  return sheet;
}

/** Layout shifts without recent input, each with its sources (`window.__shifts`). */
function recordShifts() {
  const w = window as Window & { __shifts?: string[] };
  w.__shifts = [];
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const shift = entry as PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
        sources?: { node?: Node | null }[];
      };
      if (shift.hadRecentInput) continue;
      w.__shifts?.push(
        `${shift.value.toFixed(5)} at ${shift.startTime.toFixed(0)} ms from ${(
          shift.sources ?? []
        )
          .map((s) =>
            s.node instanceof Element
              ? `<${s.node.tagName.toLowerCase()}${s.node.id ? `#${s.node.id}` : ""}>`
              : "a node",
          )
          .join(", ")}`,
      );
    }
  }).observe({ type: "layout-shift", buffered: true });
}

/**
 * The boxes B3.16 compares with scripts on and off, in document coordinates: the wordmark, every
 * bar link, the h1, the first fact heading and the slot. With page.evaluate alone, which works with
 * scripts off.
 */
function layoutBoxes(page: Page) {
  return page.evaluate((slot) => {
    const squashed = (el: Element) =>
      (el.textContent ?? "").replace(/\s+/g, " ").trim();
    const bar = document.querySelector("header:has(nav)");
    const wordmark = [...(bar?.querySelectorAll("*") ?? [])]
      .filter((el) => squashed(el) === "Theseus")
      .at(-1);
    const named: [string, Element | null | undefined][] = [
      ["the wordmark", wordmark],
      ...[...(bar?.querySelectorAll("nav a") ?? [])].map(
        (a) => [`the bar link ${squashed(a)}`, a] as [string, Element],
      ),
      ["the h1", document.querySelector("main h1")],
      ["the first fact heading", document.getElementById("work")],
      ...[...document.querySelectorAll(slot)].map(
        (el, i) => [`slot ${i + 1}`, el] as [string, Element],
      ),
    ];
    return Object.fromEntries(
      named.map(([name, el]) => {
        if (!el) return [name, null];
        // A hidden slot has no box: "none", the same with scripts on and off.
        if (el.getClientRects().length === 0) return [name, []];
        const r = el.getBoundingClientRect();
        return [
          name,
          [r.left + scrollX, r.top + scrollY, r.width, r.height].map(
            (v) => Math.round(v * 100) / 100,
          ),
        ];
      }),
    ) as Record<string, number[] | null>;
  }, MOTION);
}

// ---------------------------------------------------------------------------------------------

test("B3.16 the control: at 320, 390, 768, 1024 and 1440 exactly one of the two [data-motion] slots is shown, from 768 in the bar's nav after the five links and right of Read as page, below 768 in main between the title block and the particulars (since sprint 93), holding a group named Motion with Full, Calm and Off in order, Full alone pressed, each a target of the width's size inside the viewport, the hidden slot's buttons no Tab stops; with scripts off both slots are in the HTML, empty, and the wordmark, bar links, h1, first fact heading and slots sit as with scripts on; no layout shift over load + 2 s with the model loading; no overflow at 320; axe is clean on the bar and the control. E6, at hero scale (Ea, .crew/sprint/100/first-contract.md): WebGL refused, the shown drawing's scale (its svg's px a unit) is its band form's rule on [data-plan]'s width W and height H within 0.005 (since sprint 124, La: wide min((W - 290) / 746.3, (H - 127.25) / 190.6), split the least of (W - 225) / 811.2, (H - R - 25.5) / 206.5 with R = 20.93 + 7.86 (W - 225) / 811.2 - 0.007 innerHeight, the keel's room, and decision 9's five chords of the lens's rise in C = H - R - 11.5 and innerHeight, column min((H - 8) / 225.1, (W - 456) / 811.2); until then Iris's strip, min((H - 66.5) / 196, (right - 53 - 269) / 891)), 1.498 at 1440 x 900, 1.074 at 1366 x 625, 0.9339 at 1024 x 768, 1.9004 at 1920 x 950, 1.4285 at 1440 x 790 and 1.2018 at 1280 x 720 (until then 1.237, 0.935 and 0.770 at the first three), and below 768 the narrow drawing is 1.5 --narrow-w wide at 390 x 664 and 320 x 568, (the band's width - 48) x 1.875 since sprint 126 (Lb2's crop), x 1.25 since Fa (station 0 at x 20, station 10 at the width less 28, the band full bleed: .crew/sprint/106/contract.md, \"The geometry\"; 380 px or the band's width where that is less until then); in Full at rest the hull's painted box (the canvas's coverage at 0.5 or more) is at least 820 x 200 at 1440 x 900, 610 x 150 at 1366 x 625, 530 x 125 at 1024 x 768 and 290 x 68 at 390 x 664. E1 in Full: at rest at 1440 x 900, 1366 x 625 and 390 x 664 every number the 2D letters at that window is shown riding its plank: centred on the hull the canvas draws (coverage 0.5 or more), or off it at the foot of a leader drawn straight up to the hull (Atlas's ruling, .crew/sprint/101/decisions.md, 4), or below 768 on a leader from a dot on the painted hull ending within 1 px of the number's drawn box's border (its outline's outer edge), at most 80 px steep or 100 px flat, its pocket 4 px over the band's foot (since sprint 126, Iris's direction.md 3; until then inclined 45 to 75 degrees under the rule, decision 14); the numbers on the hull on one lift in the 2D's order along it, and no two meeting", async ({
  browser,
}, testInfo) => {
  test.setTimeout(480_000);
  for (const width of WIDTHS) {
    const where = `at ${width}`;
    const height = width === 390 ? 844 : 900;
    const run = await openModel(browser, { width, height });
    await run.context.addInitScript(recordShifts);
    await run.goto();
    await motionReady(run.page);
    const page = run.page;

    const inBar = width >= 768;
    const placed = await page.evaluate(
      ({ slot, group }) => {
        const slots = [...document.querySelectorAll(slot)];
        const shown = slots.filter((el) => el.getClientRects().length > 0);
        const el = shown[0];
        const nav = document.querySelector("header nav");
        const links = [...(nav?.querySelectorAll("a") ?? [])];
        const cw = document.documentElement.clientWidth;
        const ch = document.documentElement.clientHeight;
        const follows = (
          a: Element | null | undefined,
          b: Element | null | undefined,
        ) =>
          Boolean(
            a &&
              b &&
              a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING,
          );
        const read = links
          .find((a) => (a.textContent ?? "").trim() === "Read as page")
          ?.getBoundingClientRect();
        const g = el?.querySelector(group)?.getBoundingClientRect();
        // A hidden slot's buttons, if it has any, must not take focus: no Tab stop there.
        const focusable = slots
          .filter((s) => s !== el)
          .flatMap((s) => [...s.querySelectorAll("button")])
          .filter((b) => {
            b.focus();
            const took = document.activeElement === b;
            b.blur();
            return took;
          })
          .map((b) => (b.textContent ?? "").trim());
        return {
          slots: slots.length,
          shown: shown.length,
          inNav: Boolean(el && nav?.contains(el)),
          inMain: Boolean(el?.closest("main")),
          links: links.map((a) => (a.textContent ?? "").trim()),
          afterLinks: links.length > 0 && links.every((a) => follows(a, el)),
          afterTitle: follows(document.querySelector("main > header"), el),
          beforeParticulars: follows(
            el,
            document.querySelector("main > dl[data-particulars]"),
          ),
          groups: el?.querySelectorAll('fieldset, [role="group"]').length ?? 0,
          readRight: read?.right ?? null,
          groupLeft: g?.left ?? null,
          focusable,
          targets: [...(el?.querySelectorAll(`${group} button`) ?? [])].map(
            (b) => {
              const r = b.getBoundingClientRect();
              return {
                text: (b.textContent ?? "").trim(),
                width: +r.width.toFixed(2),
                height: +r.height.toFixed(2),
                inside:
                  r.left >= -0.5 &&
                  r.top >= -0.5 &&
                  r.right <= cw + 0.5 &&
                  r.bottom <= ch + 0.5,
              };
            },
          ),
        };
      },
      { slot: MOTION, group: NAMED },
    );
    expect
      .soft(
        [placed.slots, placed.shown],
        `[data-motion] slots in the page and shown ${where}`,
      )
      .toEqual([2, 1]);
    expect
      .soft(
        { inNav: placed.inNav, inMain: placed.inMain },
        `the shown slot in the bar's nav from 768 px, in main below ${where}`,
      )
      .toEqual({ inNav: inBar, inMain: !inBar });
    expect
      .soft(placed.links, `the bar's links ${where}`)
      .toEqual(["Work", "Crew", "Log", "Contact", "Read as page"]);
    if (inBar) {
      expect
        .soft(placed.afterLinks, `the shown slot after the five links ${where}`)
        .toBe(true);
      expect
        .soft(
          (placed.groupLeft ?? Number.NEGATIVE_INFINITY) -
            (placed.readRight ?? Number.POSITIVE_INFINITY),
          `the group's left (${placed.groupLeft}) past Read as page's right (${placed.readRight}) ${where}`,
        )
        .toBeGreaterThanOrEqual(-0.5);
    } else {
      expect
        .soft(
          {
            afterTitle: placed.afterTitle,
            beforeParticulars: placed.beforeParticulars,
          },
          `the shown slot between main > header and the particulars ${where}`,
        )
        .toEqual({ afterTitle: true, beforeParticulars: true });
    }
    expect
      .soft(
        placed.focusable,
        `buttons in the hidden slot that take focus ${where}`,
      )
      .toEqual([]);
    expect.soft(placed.groups, `groups in the shown slot ${where}`).toBe(1);
    await expect
      .soft(
        page.getByRole("group", { name: "Motion", exact: true }),
        `a group named Motion ${where}`,
      )
      .toHaveCount(1);
    const shown = await control(page);
    expect
      .soft(
        shown.buttons.map((b) => b.text),
        `the group's buttons, in order ${where}`,
      )
      .toEqual([...MODES]);
    expect
      .soft(
        shown.buttons.filter((b) => b.type !== "button").map((b) => b.text),
        `buttons without type="button" ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        shown.buttons
          .filter((b) => b.pressed !== "true" && b.pressed !== "false")
          .map((b) => `${b.text}: ${b.pressed}`),
        `buttons without aria-pressed true or false ${where}`,
      )
      .toEqual([]);
    expect
      .soft(shown.pressed, `the pressed button by default ${where}`)
      .toEqual(["Full"]);
    expect
      .soft(shown.mode, `the slot's data-mode by default ${where}`)
      .toBe("full");
    await expect
      .soft(
        page.getByRole("button", { name: "Full", exact: true, pressed: true }),
        `Full is a pressed button to assistive tech ${where}`,
      )
      .toHaveCount(1);

    const floor = width < 1024 ? 44 : 24;
    expect
      .soft(placed.targets, `the motion buttons' targets ${where}`)
      .toHaveLength(3);
    expect
      .soft(
        placed.targets.filter(
          (t) => t.width < floor - 0.05 || t.height < floor - 0.05,
        ),
        `motion buttons smaller than ${floor} x ${floor} px ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        placed.targets.filter((t) => !t.inside).map((t) => t.text),
        `motion buttons not wholly inside the viewport ${where}`,
      )
      .toEqual([]);
    if (width === 320) {
      expect
        .soft(await horizontalOverflow(page), "page overflow at 320")
        .toBe(0);
    }

    // No layout shift over load + 2 s, the control's arrival and the model's loading included.
    await pause(2000);
    const shifts = await page.evaluate(
      () => (window as Window & { __shifts?: string[] }).__shifts ?? [],
    );
    expect.soft(shifts, `layout shifts over load + 2 s ${where}`).toEqual([]);
    const on = await layoutBoxes(page);
    expect.soft(run.errors, `console errors ${where}`).toEqual([]);
    await run.close();

    // Scripts off: the slot in the server's HTML, empty, and nothing placed differently.
    const bare = await openModel(browser, { width, height, noScript: true });
    await bare.goto();
    for (
      let i = 0;
      i < 50 &&
      (await bare.page.evaluate(() => document.fonts.status)) !== "loaded";
      i++
    ) {
      await pause(100);
    }
    // Both slots, the bar's and main's (amendment 1), each empty.
    const empty = await bare.page.evaluate(
      (slot) =>
        [...document.querySelectorAll(slot)].map((el) => ({
          where: el.closest("header nav")
            ? "nav"
            : el.closest("main")
              ? "main"
              : "elsewhere",
          elements: el.children.length,
          text: (el.textContent ?? "").trim(),
        })),
      MOTION,
    );
    expect
      .soft(empty, `the slots and their content with scripts off ${where}`)
      .toEqual([
        { where: "nav", elements: 0, text: "" },
        { where: "main", elements: 0, text: "" },
      ]);
    const off = await layoutBoxes(bare.page);
    await bare.close();
    const moved = Object.keys(on).flatMap((name) => {
      const [a, b] = [on[name], off[name]];
      if (!a || !b || a.length !== b.length)
        return [`${name}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`];
      return a.some((v, i) => Math.abs(v - (b[i] ?? Number.NaN)) > 0.5)
        ? [`${name}: on ${a.join(" ")}, off ${b.join(" ")}`]
        : [];
    });
    expect
      .soft(
        moved,
        `boxes (x y width height) that differ without scripts ${where}`,
      )
      .toEqual([]);
  }

  // axe on the bar, Full pressed and then Calm, in both schemes at a phone's width and a desktop's.
  for (const scheme of SCHEMES) {
    for (const width of [390, 1440]) {
      const run = await openModel(browser, { width, height: 900, scheme });
      await run.goto();
      await motionReady(run.page);
      for (const pressed of ["Full", "Calm"] as const) {
        if (pressed === "Calm") await press(run.page, "Calm");
        await pause(300);
        const results = await new AxeBuilder({ page: run.page })
          .include("header")
          .include(MOTION)
          .withTags(AXE_TAGS)
          .analyze();
        expect
          .soft(
            results.violations.map((v) => ({
              rule: v.id,
              targets: v.nodes.map((n) => n.target.join(" ")),
            })),
            `axe on the bar with ${pressed} pressed, ${width} px, ${scheme}`,
          )
          .toEqual([]);
      }
      await run.close();
    }
  }
  note(
    testInfo,
    "B1.1",
    "B1.1's fold at 390 x 844 runs unedited in sheet.spec.ts",
  );

  // E6: the scale, WebGL refused.
  const seats = Object.fromEntries(seatsOf(MERGED)) as Record<string, number>;
  const off = new Map<string, Lettering>();
  {
    const run = await openModel(browser, { refuse: true });
    try {
      await run.goto();
      for (const [width, height, want] of SCALES) {
        await run.page.setViewportSize({ width, height });
        const where = `at ${width} x ${height}, WebGL refused`;
        const read = await scaleRead(run.page);
        note(testInfo, "E6 scale", `${where}: ${JSON.stringify(read)}`);
        expect
          .soft(read, `the shown drawing and ${PLAN} ${where}`)
          .not.toBeNull();
        if (!read) continue;
        // Below 768 the narrow drawing is --narrow-w wide, 390 units across: since Fa (sprint 106)
        // (width - 48) x 1.25 of the full-bleed band, so station 0 stands at x 20 and station 10 at
        // the width less 28 (.crew/sprint/106/contract.md, "The geometry"); min(380, the band's
        // width) until then.
        // Sprint 124 (La, .crew/sprint/124/contract.md, check 3): from 1024 the band's form sets
        // the scale (app/globals.css, "The band, from 1024": wide, split and column, each the
        // least of a width's and a height's fit on [data-plan]'s box), and from 768 to 1023 the
        // hull runs 16 px in from each side unless the old band's height binds; until then Iris's
        // strip rule, min((H - 66.5) / 196, (right - 53 - 269) / 891), at every width from 768.
        // Forge-2's round (decisions.md 7, his report): wide keeps 27.25 px under the lowest point
        // for the keel's words, and split keeps the room the strongest lens needs there, R, which
        // reads the band's width and the window's height (app/globals.css, --keel-room).
        // Decision 9 (5dd6710): split's 2D takes the lens's rise, so the drawing is also held under
        // five chords of the settled hull's curve in C = H - R - 11.5 and the window's height.
        const splitScale = (w: number, h: number, vh: number) => {
          const r = 20.93 + (7.86 * (w - 225)) / 811.2 - 0.007 * vh;
          const c = h - r - 11.5;
          return Math.min(
            (w - 225) / 811.2,
            (h - r - 25.5) / 206.5,
            0.004269 * c + 0.00014561 * vh,
            0.003699 * c + 0.0003051 * vh,
            0.003214 * c + 0.00048919 * vh,
            0.002796 * c + 0.00068999 * vh,
            0.002275 * c + 0.00099201 * vh,
          );
        };
        const [W, H] = [read.planWidth, read.h];
        // Sprint 126 (Lb2; a red the contract mutant found, not on the contract's list): below 768
        // the narrow drawing is drawn 1.5x, (W - 48) x 1.875 wide, its stern at x 20 in a stern frame
        // (.crew/sprint/126/interface.md); until then (W - 48) x 1.25.
        const expected =
          width < 768
            ? ((read.planWidth - 48) * 1.25 * 1.5) / 390
            : width < 1024
              ? Math.min(
                  (W - 32) / 811.2,
                  (0.219978 * (W - 44) + 64.5 - 24.25) / 219.6,
                )
              : read.form === "wide"
                ? Math.min((W - 290) / 746.3, (H - 127.25) / 190.6)
                : read.form === "split"
                  ? splitScale(W, H, read.vh)
                  : read.form === "column"
                    ? Math.min((H - 8) / 225.1, (W - 456) / 811.2)
                    : Number.NaN;
        expect
          .soft(
            Math.abs(read.scale - expected),
            `the drawing's scale ${read.scale.toFixed(4)} against the rule's ${expected.toFixed(4)} ${where}`,
          )
          .toBeLessThanOrEqual(0.005);
        if (want !== null)
          expect
            .soft(
              Math.abs(read.scale - want),
              `the drawing's scale ${read.scale.toFixed(4)} against ${want} ${where}`,
            )
            .toBeLessThanOrEqual(0.005);
        if (RIDERS.some(([w, h]) => w === width && h === height))
          off.set(`${width} x ${height}`, await letteringRead(run.page, seats));
      }
    } finally {
      await run.close();
    }
  }

  // E6's painted hull and E1's riders, in Full at rest: past the replay too (decision 5 of
  // .crew/sprint/107/decisions.md), whose new planks' numbers wait for ink while it plays.
  for (const [width, height, floor] of HULLS) {
    const where = `at ${width} x ${height}, Full at rest`;
    const run = await openModel(browser, { width, height });
    try {
      await run.goto();
      await restPlayed(run, REST, FIRST);
      await pause(300);
      const model = await modelCoverage(run.page, {
        x: 0,
        y: 0,
        width,
        height,
      });
      const painted = paintedBox(
        model.alpha,
        model.image.width,
        model.image.height,
      );
      note(
        testInfo,
        "E6 hull",
        `${where}: ${JSON.stringify(painted)}. SwiftShader.`,
      );
      expect
        .soft(
          painted !== null &&
            painted.width >= floor[0] &&
            painted.height >= floor[1],
          `the hull's painted box ${JSON.stringify(painted)} at least ${floor[0]} x ${floor[1]} ${where}`,
        )
        .toBe(true);
      const twoD = off.get(`${width} x ${height}`);
      if (twoD) {
        const full = await letteringRead(run.page, seats);
        const at = (x: number, y: number) =>
          model.alpha[Math.floor(y) * model.image.width + Math.floor(x)] ?? 0;
        expect
          .soft(
            full.numbers.map((n) => n.text).sort(),
            `the numbers shown in Full ${where}, the 2D's at that window`,
          )
          .toEqual(twoD.numbers.map((n) => n.text).sort());
        // Atlas's ruling (.crew/sprint/101/decisions.md, 4): each number is centred on the hull the
        // canvas draws, or stands off it at the foot of a leader drawn straight up to the hull, or
        // below 768 on the chunk's dotted leader (decisions.md, 14).
        const shot = decodePng(await run.page.screenshot());
        const base = await run.page.evaluate(() => {
          const view = [
            ...document.querySelectorAll("main > [data-plan] .plan-view"),
          ].find((v) => v.getClientRects().length > 0);
          const r = view?.querySelector(".ln-base")?.getBoundingClientRect();
          return r ? (r.top + r.bottom) / 2 : null;
        });
        const wrong: string[] = [];
        const onHull = new Set<string>();
        const ledOut: string[] = [];
        for (const n of full.numbers) {
          const c = at(
            (n.box.left + n.box.right) / 2,
            (n.box.top + n.box.bottom) / 2,
          );
          if (c >= 0.5) {
            onHull.add(n.text);
            continue;
          }
          ledOut.push(`${n.text} (${n.seat})`);
          const lead = leaderUp(shot, model.alpha, n.box);
          // Below 768 a number with no clear underside hangs on the chunk's dotted leader
          // (decision 14): inclined 45 to 75 degrees from a dot on the painted hull, the number
          // under the station figures' rule.
          const dotted =
            lead === null
              ? await dottedLeader(
                  run.page,
                  n.box,
                  model.alpha,
                  model.image.width,
                )
              : null;
          if (dotted !== null) {
            // Sprint 126 (Lb2, Iris's direction.md 3): a pocket's leader is capped by its kind, at
            // most 80 px steep or 100 px flat (within 15 degrees of horizontal), where until then it
            // stood at 45 to 75 degrees under the station figures' rule, which has left the band.
            const flat = dotted.deg <= 15;
            if (dotted.length > (flat ? 100 : 80) + 0.5)
              wrong.push(
                `${n.text} (${n.seat})'s ${flat ? "flat" : "steep"} leader ${dotted.length.toFixed(1)} px at ${dotted.deg.toFixed(1)} degrees`,
              );
            if (!dotted.dotOnHull)
              wrong.push(`${n.text} (${n.seat})'s dot off the painted hull`);
            if (dotted.length < 8)
              wrong.push(
                `${n.text} (${n.seat})'s leader is ${dotted.length.toFixed(1)} px, under 8`,
              );
            const foot = await run.page.evaluate(
              () =>
                document
                  .querySelector("main > [data-plan]")
                  ?.getBoundingClientRect().bottom ?? Number.NaN,
            );
            if (!(n.box.bottom <= foot - 4 + 0.5))
              wrong.push(
                `${n.text} (${n.seat})'s pocket ${(foot - n.box.bottom).toFixed(1)} px over the band's foot, under 4`,
              );
          } else if (lead === null)
            wrong.push(
              `${n.text} (${n.seat}) off the hull (${c.toFixed(2)}) with no leader up to it`,
            );
          else {
            // Decision 6 (Iris): a leader 8 px at least, and the number clear of the base rule:
            // 3 px under the hull and over the rule, or 4 px under the rule.
            if (lead.length < 8)
              wrong.push(
                `${n.text} (${n.seat})'s leader is ${lead.length} px, under 8`,
              );
            const mid = (n.box.top + n.box.bottom) / 2;
            const ink = { top: mid - 4.5, bottom: mid + 4.5 };
            const between =
              ink.top >= lead.hull + 3 - 0.1 &&
              (base === null || ink.bottom <= base - 3 + 0.1);
            const under = base !== null && ink.top >= base + 4 - 0.1;
            if (!between && !under)
              wrong.push(
                `${n.text} (${n.seat}) on the base rule: ink ${ink.top.toFixed(1)} to ${ink.bottom.toFixed(1)}, the hull's foot ${lead.hull}, the rule ${base?.toFixed(1)}`,
              );
          }
        }
        note(
          testInfo,
          "E1 led out in Full",
          `${where}: ${ledOut.join(", ") || "none"}`,
        );
        expect.soft(wrong, `riders off their place ${where}`).toEqual([]);
        expect
          .soft(
            liftOrder(
              {
                ...full,
                numbers: full.numbers.filter((n) => onHull.has(n.text)),
              },
              twoD,
            ),
            `numbers out of the 2D's order along a lift ${where}`,
          )
          .toEqual([]);
        expect
          .soft(
            letteringBreaks(full).filter((b) => b.includes(" meets ")),
            `numbers meeting ${where}`,
          )
          .toEqual([]);
      }
      expect.soft(run.errors, `console errors ${where}`).toEqual([]);
    } finally {
      await run.close();
    }
  }
});

/** E6's windows, with the contract's scale where it names one. */
// Sprint 124 (La): the hull at full size in each form, read on the sprint branch at d60d093 (until
// then 1.237, 0.935 and 0.77, Iris's strip); split's at 1024 x 768 re-read on 558c121, where its
// height term keeps the keel's room (forge-2's round: 0.934, from the width's 0.946), and since
// decision 9 (0becd0d) split's other pinned windows, where the lens's chords bind: 1.9004 at
// 1920 x 950, 1.4285 at 1440 x 790 and 1.2018 at 1280 x 720 (Forge's figures, Atlas's pins).
const SCALES = [
  [1440, 900, 1.498],
  [1366, 625, 1.074],
  [1024, 768, 0.9339],
  [1920, 950, 1.9004],
  [1440, 790, 1.4285],
  [1280, 720, 1.2018],
  [390, 664, null],
  [320, 568, null],
] as const;

/** E1's rider windows. */
const RIDERS = [
  [1440, 900],
  [1366, 625],
  [390, 664],
] as const;

/** E6's painted floors, Iris's measures less about 2%. */
const HULLS = [
  [1440, 900, [820, 200]],
  [1366, 625, [610, 150]],
  [1024, 768, [530, 125]],
  [390, 664, [290, 68]],
] as const;

/** The shown drawing's px a unit (its svg's screen CTM), and [data-plan]'s height, right and width. */
function scaleRead(page: Page) {
  return page.evaluate((plan) => {
    const host = document.querySelector(`main > ${plan}`);
    const svg = [
      ...(host?.querySelectorAll(".plan-view > svg:not(.plan-pen)") ?? []),
    ].find((el) => el.getClientRects().length > 0) as SVGSVGElement | undefined;
    const m = svg?.getScreenCTM();
    if (!host || !m) return null;
    const r = host.getBoundingClientRect();
    const wide = host.querySelector(":scope > .plan-wide");
    return {
      scale: m.a,
      h: r.height,
      right: r.right,
      planWidth: r.width,
      vh: innerHeight,
      form: wide
        ? getComputedStyle(wide).getPropertyValue("--band-form").trim()
        : "",
    };
  }, PLAN);
}

/** The box of the coverage at 0.5 or more, or null. */
function paintedBox(
  alpha: Float32Array | number[],
  width: number,
  height: number,
) {
  let [x0, y0, x1, y1] = [width, height, -1, -1];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if ((alpha[y * width + x] ?? 0) >= 0.5) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
  return x1 < 0
    ? null
    : { x: x0, y: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
}

/**
 * The leader over a number, if ink runs straight up from its box to the hull the canvas draws: up the
 * box's centre column, within a px each side, every row from just above the box differs by more than
 * 24 levels of luminance from the page 8 px to its left, until the canvas covers 0.5 or more, with
 * the first 6 rows (the number's own air) and single-row gaps (anti-aliasing) allowed; 300 px at most.
 * Its length is from its lowest ink to the hull, and `hull` the row where the hull starts above it.
 */
/** A phone number's outline, px out from its span a side: 2 px offset and its 1 px width (app/globals.css, "The phone's numbers"). */
const PHONE_OUTLINE = 3;
/** How near the drawn box's border a leader's end must lie, px. */
const ON_BORDER = 1;

/**
 * The chunk's dotted leader to a number (decision 14, `.model-leaders`: its first path the leaders,
 * its second the dots), when one end meets the number's drawn box (its span and the 1 px outline
 * 2 px out, PHONE_OUTLINE a side), on its border within ON_BORDER px, and a dot sits on its other end: its lean from
 * the horizontal, its length, and whether the dot lies on the painted hull (`alpha`, a row `width`
 * px), viewport px. Null without one. Until sprint 130 the foot had to be the box's top centre
 * (2 px), a steep leader's; a flat one, 5.0's to the counter's pocket at 0.12 (sprint 126,
 * direction.md 3), meets the box's outer edge at its side, which no newest on the default server
 * had shown in Full before 130's retro seated it on 5.0 (.crew/sprint/130/, fix round 1).
 */
async function dottedLeader(
  page: Page,
  box: { left: number; top: number; right: number; bottom: number },
  alpha: Float32Array | number[],
  width: number,
) {
  const read = await page.evaluate(() => {
    const [lp, dp] = [
      ...(document.querySelector(".model-leaders")?.querySelectorAll("path") ??
        []),
    ];
    const lm = lp?.getScreenCTM() ?? undefined;
    const segments = [
      ...(lp
        ?.getAttribute("d")
        ?.matchAll(
          /M\s*(-?[\d.]+)[ ,](-?[\d.]+)\s*L\s*(-?[\d.]+)[ ,](-?[\d.]+)/g,
        ) ?? []),
    ].map((g) => {
      const a = new DOMPoint(Number(g[1]), Number(g[2])).matrixTransform(lm);
      const b = new DOMPoint(Number(g[3]), Number(g[4])).matrixTransform(lm);
      return [a.x, a.y, b.x, b.y];
    });
    const dm = dp?.getScreenCTM() ?? undefined;
    const host = dp?.ownerSVGElement;
    const dots = (dp?.getAttribute("d") ?? "")
      .split(/(?=M)/)
      .filter((part) => part.trim() !== "")
      .map((part) => {
        const tmp = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        tmp.setAttribute("d", part);
        host?.append(tmp);
        const b = tmp.getBBox();
        tmp.remove();
        const c = new DOMPoint(
          b.x + b.width / 2,
          b.y + b.height / 2,
        ).matrixTransform(dm);
        return [c.x, c.y, (b.width / 2) * (dm?.a ?? 1)];
      });
    return { segments, dots };
  });
  // The drawn box's border (span plus outline); an end "meets" it within ON_BORDER px either side.
  const [l, t, r, b] = [
    box.left - PHONE_OUTLINE,
    box.top - PHONE_OUTLINE,
    box.right + PHONE_OUTLINE,
    box.bottom + PHONE_OUTLINE,
  ];
  const atBox = (x: number, y: number) =>
    x >= l - ON_BORDER &&
    x <= r + ON_BORDER &&
    y >= t - ON_BORDER &&
    y <= b + ON_BORDER &&
    Math.min(
      Math.abs(x - l),
      Math.abs(x - r),
      Math.abs(y - t),
      Math.abs(y - b),
    ) <= ON_BORDER;
  for (const [x1 = 0, y1 = 0, x2 = 0, y2 = 0] of read.segments) {
    // The end at the box and the dot's end: neither both nor neither at the box.
    if (atBox(x1, y1) === atBox(x2, y2)) continue;
    const [ux, uy, lx, ly] = atBox(x2, y2)
      ? [x1, y1, x2, y2]
      : [x2, y2, x1, y1];
    const dot = read.dots.find(
      ([x = 0, y = 0, r = 0]) => Math.hypot(x - ux, y - uy) <= r + 0.5,
    );
    if (!dot) continue;
    const [dx = 0, dy = 0] = dot;
    return {
      deg: (Math.atan2(Math.abs(ly - uy), Math.abs(lx - ux)) * 180) / Math.PI,
      length: Math.hypot(lx - ux, ly - uy),
      dotOnHull: (alpha[Math.floor(dy) * width + Math.floor(dx)] ?? 0) >= 0.5,
    };
  }
  return null;
}

function leaderUp(
  shot: { width: number; height: number; data: Uint8Array },
  alpha: Float32Array | number[],
  box: { left: number; top: number; right: number; bottom: number },
): { length: number; hull: number } | null {
  const lum = (x: number, y: number) => {
    const k = (y * shot.width + x) * 4;
    return (
      0.2126 * (shot.data[k] ?? 0) +
      0.7152 * (shot.data[k + 1] ?? 0) +
      0.0722 * (shot.data[k + 2] ?? 0)
    );
  };
  const cx = Math.round((box.left + box.right) / 2);
  let started: number | null = null;
  let gap = 0;
  for (let y = Math.floor(box.top) - 1, k = 0; y >= 0 && k < 300; y--, k++) {
    const xs = [cx - 1, cx, cx + 1].filter((x) => x >= 0 && x < shot.width);
    if (xs.some((x) => (alpha[y * shot.width + x] ?? 0) >= 0.5))
      return { length: started === null ? 0 : started - y, hull: y };
    const ground = lum(Math.max(0, cx - 8), y);
    const ink = xs.some((x) => Math.abs(lum(x, y) - ground) > 24);
    if (ink) {
      started ??= y;
      gap = 0;
    } else if (started !== null) {
      gap++;
      if (gap > 1) return null;
    } else if (k >= 6) return null;
  }
  return null;
}

/** Numbers set inside their planks on one lift whose left-to-right order in Full isn't the 2D's. */
function liftOrder(full: Lettering, flat: Lettering) {
  const out: string[] = [];
  const lifts = new Map<
    string,
    { text: string; flat: number; full: number }[]
  >();
  for (const n of full.numbers) {
    const f = flat.numbers.find((m) => m.text === n.text);
    if (!n.seat || !f?.fits) continue;
    const lift = n.seat.split(".")[0] ?? "";
    const list = lifts.get(lift) ?? [];
    list.push({
      text: n.text,
      flat: (f.box.left + f.box.right) / 2,
      full: (n.box.left + n.box.right) / 2,
    });
    lifts.set(lift, list);
  }
  for (const [lift, list] of lifts) {
    const byFlat = [...list].sort((a, b) => a.flat - b.flat).map((n) => n.text);
    const byFull = [...list].sort((a, b) => a.full - b.full).map((n) => n.text);
    if (byFlat.join() !== byFull.join())
      out.push(
        `lift ${lift}: ${byFull.join(", ")}, the 2D's ${byFlat.join(", ")}`,
      );
  }
  return out;
}

test("B3.17 Full: at 1440 and 390 x 844, Calm pressed at rest then Full stores full and replays the loft from frame 1, landed registered on the drawing within B3.1's bound at DPR 1, then lofting, then settled after the duration; Off then Full plays the loft again; Full pressed while Full sets no new landed state", async ({
  browser,
}, testInfo) => {
  test.setTimeout(600_000);
  for (const size of SIZES) {
    const where = at(size);
    const shown = drawingAt(size.width);

    // On the clock: Calm at rest, then Full.
    const run = await openModel(browser, { ...size, clock: true });
    await run.goto();
    await motionReady(run.page);
    await run.until([...REST], 50, FIRST + 30_000);
    await press(run.page, "Calm");
    await pause(150);
    await run.step(200);
    expect
      .soft(await run.state(), `data-state after Calm at rest, ${where}`)
      .toBe("settled");
    const fromStates = (await run.states()).length;
    const fromFrames = (await run.frames()).length;
    await press(run.page, "Full");
    await pause(150);
    const first = await run.until(
      SHOWN.filter((s) => s !== "settled"),
      4,
      20_000,
    );
    expect.soft(first, `the first state after Full, ${where}`).toBe("landed");
    expect
      .soft(await stored(run.page), `${KEY} after Full, ${where}`)
      .toBe("full");
    expect
      .soft(
        (await control(run.page)).pressed,
        `the pressed button after Full, ${where}`,
      )
      .toEqual(["Full"]);
    const firstFrame = (await run.frames())[fromFrames];
    expect
      .soft(firstFrame?.state, `the first frame drawn after Full, ${where}`)
      .toBe("landed");

    // Frame 1 on the drawing: the canvas's silhouette against `.ln-outline` filled (B3.1's measure).
    const planBox = await box(run.page, shown);
    expect(planBox, `${shown}'s box, ${where}`).not.toBeNull();
    const clip = whole(planBox as Box);
    const geometry = await hull(run.page, shown);
    expect(geometry, `the profile's geometry, ${where}`).not.toBeNull();
    const svg = await outlineCoverage(run.page, clip, shown);
    const model = await modelCoverage(run.page, clip);
    const [w, h] = [model.image.width, model.image.height];
    const cut = Math.round((geometry?.limit ?? clip.x + w) - clip.x);
    const distance = hausdorff(
      edges(svg.alpha, w, h),
      edges(model.alpha, w, h),
      w,
      h,
      cut,
    );
    note(
      testInfo,
      "registration",
      `${where}, frame 1 after Full: Hausdorff ${distance.max.toFixed(2)} CSS px (p99 ${distance.p99.toFixed(2)}), bound 1.5 at DPR 1. SwiftShader.`,
    );
    expect
      .soft(
        distance.b,
        `the model's silhouette edge has pixels after Full, ${where}`,
      )
      .toBeGreaterThan(0);
    expect
      .soft(
        distance.max,
        `frame 1 after Full on .ln-outline (Hausdorff, CSS px), ${where}`,
      )
      .toBeLessThanOrEqual(1.5);

    await run.until(["lofting"], 4, 20_000);
    const t0 =
      (await run.states()).slice(fromStates).find((s) => s.state === "lofting")
        ?.t ?? Number.NaN;
    await runTo(run, t0 + DURATION - FRAME);
    await run.until([...REST], 4, 10_000);
    const after = (await run.states()).slice(fromStates);
    const settledAt = after.find((s) => s.state === "settled")?.t ?? Number.NaN;
    expect
      .soft(
        after.map((s) => s.state),
        `states after Full from Calm, ${where}`,
      )
      .toEqual(["landed", "lofting", "settled"]);
    expect
      .soft(
        Math.abs(settledAt - t0 - DURATION),
        `ms from the first lofting frame to settled after Full, against ${DURATION} +/- one frame, ${where}`,
      )
      .toBeLessThanOrEqual(FRAME + 0.5);
    expect
      .soft(run.errors, `console errors, Calm then Full, ${where}`)
      .toEqual([]);
    await run.close();

    // In real time: Off, then Full, then Full again.
    const visit = await openModel(browser, size);
    await visit.goto();
    await motionReady(visit.page);
    await visit.waitFor([...REST], FIRST);
    await armCount(visit.page, "gone");
    await press(visit.page, "Off");
    const went = await counted(visit.page);
    expect
      .soft(went.frames, `frames from Off to no model, ${where}`)
      .not.toBeNull();
    const scripts = (await scriptPaths(visit)).length;
    const since = (await visit.states()).length;
    await press(visit.page, "Full");
    await visit.waitFor(["lofting", ...REST], 20_000);
    await visit.waitFor([...REST], 30_000);
    const replay = await statesSince(visit, since);
    // In real time the move may end still rather than settled (sprint 26's stepping rule on a slow
    // frame): either is the loft played to rest.
    expectPlayed(replay, `after Off then Full, ${where}`);
    expect
      .soft(
        (await modelLeft(visit.page)).canvases,
        `canvases after Off then Full, ${where}`,
      )
      .toBe(1);
    note(
      testInfo,
      "chunk",
      `${where}: ${(await scriptPaths(visit)).length - scripts} script responses after Full from Off (0 when the module is reused from memory, which the contract allows as "served from cache").`,
    );

    const again = (await visit.states()).length;
    const framesAgain = (await visit.frames()).length;
    await press(visit.page, "Full");
    await pause(1000);
    expect
      .soft(
        await statesSince(visit, again),
        `states after Full pressed while Full, ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        await movingSince(visit, framesAgain),
        `frames drawn landed or lofting after Full pressed while Full, ${where}`,
      )
      .toBe(0);
    expect
      .soft(
        (await control(visit.page)).pressed,
        `pressed after Full while Full, ${where}`,
      )
      .toEqual(["Full"]);
    expect
      .soft(visit.errors, `console errors, Off then Full, ${where}`)
      .toEqual([]);
    await visit.close();
  }
});

test("B3.18 Calm: at 1440 and 390 x 844, Calm pressed mid-loft settles within 2 frames and stores calm; a reload and a new tab open settled with no landed or lofting state and Calm pressed; at rest 0 frames over 2 s and 1 on a scheme switch; from Off, Calm requests the chunk and opens settled", async ({
  browser,
}) => {
  test.setTimeout(600_000);
  for (const size of SIZES) {
    const where = at(size);

    const run = await openModel(browser, { ...size, clock: true });
    await atLofting(run, `before Calm, ${where}`);
    await press(run.page, "Calm");
    await pause(150);
    await run.step(TWO_FRAMES);
    expect
      .soft(
        await run.state(),
        `Calm mid-loft sets settled within 2 frames, ${where}`,
      )
      .toBe("settled");
    expect
      .soft(await stored(run.page), `${KEY} after Calm, ${where}`)
      .toBe("calm");
    expect
      .soft((await control(run.page)).pressed, `pressed after Calm, ${where}`)
      .toEqual(["Calm"]);
    expect
      .soft(run.errors, `console errors, Calm mid-loft, ${where}`)
      .toEqual([]);
    await run.close();

    // In real time: Calm pressed, then a reload and a new tab, each with its own document.
    const visit = await openModel(browser, size);
    await visit.goto();
    await motionReady(visit.page);
    await visit.waitFor(["lofting", ...REST], FIRST);
    await press(visit.page, "Calm");
    await visit.waitFor([...REST], 10_000);
    const opens = async (page: Page, label: string) => {
      await motionReady(page);
      const end = Date.now() + FIRST;
      let states: string[] = [];
      while (Date.now() < end && !states.includes("settled")) {
        states = await page.evaluate(
          () =>
            (
              window as Window & { __states?: { state: string }[] }
            ).__states?.map((s) => s.state) ?? [],
        );
        await pause(100);
      }
      // Past the 240 ms fade, and a beat more for any late state.
      await pause(1000);
      const final = await page.evaluate(() => ({
        states:
          (window as Window & { __states?: { state: string }[] }).__states?.map(
            (s) => s.state,
          ) ?? [],
        moving:
          (
            window as Window & { __gl?: { frames: { state: string | null }[] } }
          ).__gl?.frames.filter(
            (f) => f.state === "landed" || f.state === "lofting",
          ).length ?? 0,
      }));
      expect
        .soft(final.states, `states after ${label} in Calm, ${where}`)
        .toEqual(["settled"]);
      expect
        .soft(
          final.moving,
          `frames drawn landed or lofting after ${label} in Calm, ${where}`,
        )
        .toBe(0);
      expect
        .soft((await control(page)).pressed, `pressed after ${label}, ${where}`)
        .toEqual(["Calm"]);
    };
    await visit.page.reload();
    await visit.page.evaluate(() => document.fonts.ready);
    await opens(visit.page, "a reload");

    // At rest: nothing drawn, then one frame for a scheme switch.
    await pause(300);
    const f0 = (await visit.frames()).length;
    await pause(2000);
    const f1 = (await visit.frames()).length;
    await visit.page.emulateMedia({ colorScheme: "dark" });
    await pause(800);
    const f2 = (await visit.frames()).length;
    expect
      .soft(f1 - f0, `frames drawn in Calm at rest over 2 s, ${where}`)
      .toBe(0);
    expect
      .soft(f2 - f1, `frames drawn in Calm on a scheme switch, ${where}`)
      .toBe(1);

    const tab = await visit.context.newPage();
    await tab.goto("/");
    await opens(tab, "a new tab");
    await tab.close();
    expect
      .soft(visit.errors, `console errors over the Calm visit, ${where}`)
      .toEqual([]);
    await visit.close();

    // From Off at load: Calm imports the chunk and opens settled.
    const off = await openModel(browser, { ...size, stored: "off" });
    await off.goto();
    await motionReady(off.page);
    await pause(IDLE);
    const before = await scriptPaths(off);
    const since = (await off.states()).length;
    const framesSince = (await off.frames()).length;
    await press(off.page, "Calm");
    await off.waitFor(["settled"], FIRST);
    await pause(1000);
    expect
      .soft(
        await statesSince(off, since),
        `states after Calm from Off, ${where}`,
      )
      .toEqual(["settled"]);
    expect
      .soft(
        await movingSince(off, framesSince),
        `moving frames after Calm from Off, ${where}`,
      )
      .toBe(0);
    const after = await scriptPaths(off);
    expect
      .soft(
        after.filter((s) => !before.includes(s)),
        `scripts requested after Calm from Off, ${where}`,
      )
      .not.toEqual([]);
    expect
      .soft(await stored(off.page), `${KEY} after Calm from Off, ${where}`)
      .toBe("calm");
    expect
      .soft(off.errors, `console errors, Calm from Off, ${where}`)
      .toEqual([]);
    await off.close();
  }
});

test("B3.19 Off: at 1440 and 390 x 844, Off pressed at rest or mid-loft leaves within 2 frames no data-state, no canvas, the Off page's fills and numbers, 0 live contexts and off stored, and requests nothing more; with off stored before load no WebGL context is requested, no script beyond the WebGL-refused page's, Off is pressed and the sheet below the bar is the refused page's with reduced motion (both the marked still since Fc, sprint 108) to the pixel in both schemes; with WebGL refused and nothing stored Off is pressed, Full and Calm disabled, nothing stored", async ({
  browser,
}, testInfo) => {
  test.setTimeout(600_000);
  for (const size of SIZES) {
    const where = at(size);
    const offPage = await offDrawing(browser, size);
    expect(offPage.planks.length, `planks on the Off page, ${where}`).toBe(22);

    // At rest, in real time.
    const rest = await openModel(browser, size);
    await rest.goto();
    await motionReady(rest.page);
    await rest.waitFor([...REST], FIRST);
    await pause(300);
    await armCount(rest.page, "gone");
    await press(rest.page, "Off");
    const count = await counted(rest.page);
    note(
      testInfo,
      "Off at rest",
      `${where}: pressed at ${count.state}, gone ${count.frames} frames later`,
    );
    await expectOffAfterPress(rest, offPage, `at rest ${where}`, count.frames);
    const scripts = (await scriptPaths(rest)).length;
    const requests = (await rest.requests()).length;
    await pause(IDLE);
    expect
      .soft(
        (await scriptPaths(rest)).length - scripts,
        `scripts requested after Off, ${where}`,
      )
      .toBe(0);
    expect
      .soft(
        (await rest.requests()).length - requests,
        `contexts requested after Off, ${where}`,
      )
      .toBe(0);
    expect
      .soft(rest.errors, `console errors, Off at rest, ${where}`)
      .toEqual([]);
    await rest.close();

    // Mid-loft, on the clock.
    const loft = await openModel(browser, { ...size, clock: true });
    await atLofting(loft, `before Off, ${where}`);
    await press(loft.page, "Off");
    await pause(150);
    await loft.step(TWO_FRAMES);
    const left = await modelLeft(loft.page);
    await expectOffAfterPress(
      loft,
      offPage,
      `mid-loft ${where}`,
      left.state === null && left.canvases === 0 ? 2 : -1,
    );
    expect
      .soft(loft.errors, `console errors, Off mid-loft, ${where}`)
      .toEqual([]);
    await loft.close();

    // `off` stored before load, against the WebGL-refused page, in both schemes.
    for (const scheme of SCHEMES) {
      // Since Fc (sprint 108) Off is the marked still, the laid planks rimmed in pencil, and so is
      // WebGL refused with reduced motion; WebGL refused alone plays the replay and ends unrimmed.
      // So Off is held to the page that sees it the same way: no WebGL, no motion.
      const refused = await openModel(browser, {
        ...size,
        scheme,
        refuse: true,
        reducedMotion: "reduce",
      });
      await refused.goto();
      await motionReady(refused.page);
      await pause(IDLE);
      const base = new Set(await scriptPaths(refused));
      const baseView = await belowTheBar(refused.page);
      await refused.close();

      const off = await openModel(browser, { ...size, scheme, stored: "off" });
      await off.goto();
      await motionReady(off.page);
      await pause(IDLE);
      const shown = await control(off.page);
      expect
        .soft(
          (await off.requests()).map((r) => r.type),
          `WebGL or WebGPU context requests with off stored, ${scheme}, ${where}`,
        )
        .toEqual([]);
      expect
        .soft(
          (await scriptPaths(off)).filter((s) => !base.has(s)),
          `scripts beyond the WebGL-refused page's with off stored, ${scheme}, ${where}`,
        )
        .toEqual([]);
      expect
        .soft(shown.pressed, `pressed with off stored, ${scheme}, ${where}`)
        .toEqual(["Off"]);
      expect
        .soft(shown.mode, `data-mode with off stored, ${scheme}, ${where}`)
        .toBe("off");
      expect
        .soft(
          (await modelLeft(off.page)).canvases,
          `canvases with off stored, ${scheme}, ${where}`,
        )
        .toBe(0);
      const view = await belowTheBar(off.page);
      expect
        .soft(
          [view.width, view.height],
          `the sheet below the bar's size with off stored, against the refused page's, ${scheme}, ${where}`,
        )
        .toEqual([baseView.width, baseView.height]);
      if (view.width === baseView.width && view.height === baseView.height) {
        expect
          .soft(
            channelDelta(view, baseView).filter((d) => d > 0).length,
            `pixels below the bar, the control's slot masked, that differ from the refused page's with off stored, ${scheme}, ${where}`,
          )
          .toBe(0);
      }
      expect
        .soft(off.errors, `console errors with off stored, ${scheme}, ${where}`)
        .toEqual([]);
      await off.close();
    }

    // WebGL refused, nothing stored: Off shown, the others disabled, nothing stored.
    const none = await openModel(browser, { ...size, refuse: true });
    await none.goto();
    await motionReady(none.page);
    await pause(IDLE);
    const refusedControl = await control(none.page);
    expect
      .soft(refusedControl.pressed, `pressed with WebGL refused, ${where}`)
      .toEqual(["Off"]);
    expect
      .soft(refusedControl.disabled, `disabled with WebGL refused, ${where}`)
      .toEqual(["Full", "Calm"]);
    expect
      .soft(await stored(none.page), `${KEY} with WebGL refused, ${where}`)
      .toBeNull();
    expect
      .soft(none.errors, `console errors with WebGL refused, ${where}`)
      .toEqual([]);
    await none.close();
  }
});

test("B3.20 storage: at 1440 each mode survives a reload and a new tab; with localStorage throwing on getItem and setItem the default is Full (Calm under reduce) with no error, and a press still switches the mode for the visit, Off tearing down and Full playing", async ({
  browser,
}) => {
  test.setTimeout(600_000);
  const size = SIZES[0];
  // A press of the mode already pressed does nothing, so Full is reached from Calm.
  const routes: Record<string, Label[]> = {
    full: ["Calm", "Full"],
    calm: ["Calm"],
    off: ["Off"],
  };
  for (const [mode, presses] of Object.entries(routes)) {
    const run = await openModel(browser, size);
    await run.goto();
    await motionReady(run.page);
    await run.waitFor(["lofting", ...REST], FIRST);
    for (const label of presses) {
      await press(run.page, label);
      await pause(300);
    }
    const label = presses.at(-1) ?? "Full";
    expect
      .soft(await stored(run.page), `${KEY} after pressing ${label}`)
      .toBe(mode);
    await run.page.reload();
    await motionReady(run.page);
    const reloaded = await control(run.page);
    expect
      .soft(reloaded.pressed, `pressed after a reload in ${mode}`)
      .toEqual([label]);
    expect
      .soft(reloaded.mode, `data-mode after a reload in ${mode}`)
      .toBe(mode);
    const tab = await run.context.newPage();
    await tab.goto("/");
    await motionReady(tab);
    const tabbed = await control(tab);
    expect
      .soft(tabbed.pressed, `pressed in a new tab in ${mode}`)
      .toEqual([label]);
    expect.soft(tabbed.mode, `data-mode in a new tab in ${mode}`).toBe(mode);
    await tab.close();
    expect.soft(run.errors, `console errors, ${mode} stored`).toEqual([]);
    await run.close();
  }

  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    const where = `with localStorage throwing, ${reducedMotion}`;
    const run = await openModel(browser, {
      ...size,
      reducedMotion,
      throwingLocalStorage: true,
    });
    await run.goto();
    await motionReady(run.page);
    expect(
      await stored(run.page),
      `localStorage throws (the harness), ${where}`,
    ).toBe("(throws)");
    const first = await control(run.page);
    expect
      .soft(first.pressed, `the default ${where}`)
      .toEqual([reducedMotion === "reduce" ? "Calm" : "Full"]);
    await run.waitFor([...REST], FIRST);
    await armCount(run.page, "gone");
    await press(run.page, "Off");
    const went = await counted(run.page);
    expect
      .soft(went.frames, `frames from Off to no model, ${where}`)
      .not.toBeNull();
    expect
      .soft(
        (await modelLeft(run.page)).canvases,
        `canvases after Off, ${where}`,
      )
      .toBe(0);
    expect
      .soft((await control(run.page)).pressed, `pressed after Off, ${where}`)
      .toEqual(["Off"]);
    const since = (await run.states()).length;
    await press(run.page, "Full");
    await run.waitFor(["lofting", ...REST], 20_000);
    await run.waitFor([...REST], 30_000);
    expectPlayed(await statesSince(run, since), `after Full, ${where}`);
    expect
      .soft((await control(run.page)).pressed, `pressed after Full, ${where}`)
      .toEqual(["Full"]);
    expect.soft(run.errors, `console and page errors, ${where}`).toEqual([]);
    await run.close();
  }
});

test("B3.21 reduced motion and the default: at 1440 and 390 x 844, reduce with nothing stored opens Calm, settled; full stored plays the loft under reduce; reduce switched on mid-loft with nothing stored settles within 2 frames and presses Calm, and switched off again presses Full with no loft; Save-Data with nothing stored presses Off and downloads nothing; Save-Data with full stored plays the loft", async ({
  browser,
}) => {
  test.setTimeout(600_000);
  for (const size of SIZES) {
    const where = at(size);

    const calm = await openModel(browser, { ...size, reducedMotion: "reduce" });
    await calm.goto();
    await motionReady(calm.page);
    await calm.waitFor(["settled"], FIRST);
    await pause(1000);
    expect
      .soft(
        (await control(calm.page)).pressed,
        `pressed under reduce, nothing stored, ${where}`,
      )
      .toEqual(["Calm"]);
    expect
      .soft(
        await statesSince(calm, 0),
        `states under reduce, nothing stored, ${where}`,
      )
      .toEqual(["settled"]);
    expect
      .soft(await stored(calm.page), `${KEY} under reduce, ${where}`)
      .toBeNull();
    await calm.close();

    const full = await openModel(browser, {
      ...size,
      reducedMotion: "reduce",
      stored: "full",
    });
    await full.goto();
    await motionReady(full.page);
    await full.waitFor([...REST], FIRST);
    expect
      .soft(
        (await control(full.page)).pressed,
        `pressed under reduce, full stored, ${where}`,
      )
      .toEqual(["Full"]);
    expect
      .soft(
        await statesSince(full, 0),
        `states under reduce, full stored, ${where}`,
      )
      .toContain("lofting");
    await full.close();

    // The hint switched on and off mid-visit, nothing stored, on the clock.
    const live = await openModel(browser, { ...size, clock: true });
    await atLofting(live, `before reduce, ${where}`);
    await live.page.emulateMedia({ reducedMotion: "reduce" });
    await pause(150);
    await live.step(TWO_FRAMES);
    expect
      .soft(
        await live.state(),
        `reduce switched on mid-loft settles within 2 frames, ${where}`,
      )
      .toBe("settled");
    expect
      .soft(
        (await control(live.page)).pressed,
        `pressed after reduce switched on, ${where}`,
      )
      .toEqual(["Calm"]);
    expect
      .soft(await stored(live.page), `${KEY} after the hint, ${where}`)
      .toBeNull();
    const since = (await live.states()).length;
    const framesSince = (await live.frames()).length;
    await live.page.emulateMedia({ reducedMotion: "no-preference" });
    await pause(150);
    await live.step(1000);
    expect
      .soft(
        (await control(live.page)).pressed,
        `pressed after reduce switched off, ${where}`,
      )
      .toEqual(["Full"]);
    expect
      .soft(
        await live.state(),
        `data-state after reduce switched off, ${where}`,
      )
      .toBe("settled");
    expect
      .soft(
        (await statesSince(live, since)).filter(
          (s) => s === "landed" || s === "lofting",
        ),
        `landed or lofting after reduce switched off, ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        await movingSince(live, framesSince),
        `moving frames after reduce switched off, ${where}`,
      )
      .toBe(0);
    expect
      .soft(live.errors, `console errors over the hint's switches, ${where}`)
      .toEqual([]);
    await live.close();

    // Save-Data, against the WebGL-refused page's scripts.
    const refused = await openModel(browser, { ...size, refuse: true });
    await refused.goto();
    await pause(IDLE);
    const base = new Set(await scriptPaths(refused));
    await refused.close();
    const saving = await openModel(browser, { ...size, saveData: true });
    await saving.goto();
    await motionReady(saving.page);
    await pause(IDLE);
    expect
      .soft(
        (await control(saving.page)).pressed,
        `pressed with Save-Data, nothing stored, ${where}`,
      )
      .toEqual(["Off"]);
    expect
      .soft(
        (await saving.requests()).map((r) => r.type),
        `context requests with Save-Data, ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        (await scriptPaths(saving)).filter((s) => !base.has(s)),
        `scripts beyond the refused page's with Save-Data, ${where}`,
      )
      .toEqual([]);
    await saving.close();

    const asked = await openModel(browser, {
      ...size,
      saveData: true,
      stored: "full",
    });
    await asked.goto();
    await motionReady(asked.page);
    await asked.waitFor([...REST], FIRST);
    expect
      .soft(
        (await control(asked.page)).pressed,
        `pressed with Save-Data, full stored, ${where}`,
      )
      .toEqual(["Full"]);
    expect
      .soft(
        await statesSince(asked, 0),
        `states with Save-Data, full stored, ${where}`,
      )
      .toContain("lofting");
    expect
      .soft(
        asked.errors,
        `console errors with Save-Data, full stored, ${where}`,
      )
      .toEqual([]);
    await asked.close();
  }
});

test("B3.22 forced colours and the keyboard: at 1440 and 390 in forced colours, Tab reaches Full, Calm and Off in order after Read as page, each focused button shows exactly one ring, the pressed button's border or outline differs from the others', and Space and Enter press", async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(180_000);
  const origin = new URL(baseURL ?? "http://localhost").origin;
  for (const size of SIZES) {
    const where = at(size);
    const run = await openModel(browser, { ...size, forcedColors: "active" });
    // A key that lands on a link instead of a button fails here rather than leaving the site.
    await run.page.route(
      (url) => url.origin !== origin,
      (route) => route.abort(),
    );
    await run.goto();
    await motionReady(run.page);
    const page = run.page;
    expect(
      await page.evaluate(() => matchMedia("(forced-colors: active)").matches),
      "forced colours are on",
    ).toBe(true);

    // At rest, nothing focused: the pressed button's edges against each other button's.
    const edgesOf = () =>
      page.evaluate((group) => {
        (document.activeElement as HTMLElement | null)?.blur?.();
        return [...document.querySelectorAll(`${group} button`)]
          .filter((b) => b.getClientRects().length > 0)
          .map((b) => {
            const s = getComputedStyle(b);
            return {
              text: (b.textContent ?? "").trim(),
              pressed: b.getAttribute("aria-pressed") === "true",
              look: [
                ...["Top", "Right", "Bottom", "Left"].map(
                  (side) =>
                    `${s.getPropertyValue(`border-${side.toLowerCase()}-style`)} ${s.getPropertyValue(`border-${side.toLowerCase()}-width`)} ${s.getPropertyValue(`border-${side.toLowerCase()}-color`)}`,
                ),
                `outline ${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor} ${s.outlineOffset}`,
              ].join(" | "),
            };
          });
      }, GROUP);
    const looks = await edgesOf();
    const pressedLook = looks.find((l) => l.pressed);
    expect
      .soft(pressedLook?.text, `the pressed button in forced colours, ${where}`)
      .toBe("Full");
    expect
      .soft(
        looks
          .filter((l) => !l.pressed && l.look === pressedLook?.look)
          .map((l) => `${l.text}: ${l.look}`),
        `unpressed buttons whose border and outline match the pressed one's (${pressedLook?.look}), ${where}`,
      )
      .toEqual([]);
    expect
      .soft(looks, `the motion buttons in forced colours, ${where}`)
      .toHaveLength(3);

    // Each label reads (Iris, sprint 27): Chromium can paint a Canvas backplate behind the pressed
    // button's HighlightText, a solid block that keeps every ring and border rule. Inside each
    // label's text box the darkest and lightest pixels must differ, as ink on a ground does; and
    // the pressed button's computed colour isn't its background's.
    const labels = await page.evaluate((group) => {
      const range = document.createRange();
      return [...document.querySelectorAll(`${group} button`)]
        .filter((b) => b.getClientRects().length > 0)
        .map((b) => {
          range.selectNodeContents(b);
          const r = range.getBoundingClientRect();
          const s = getComputedStyle(b);
          return {
            text: (b.textContent ?? "").trim(),
            pressed: b.getAttribute("aria-pressed") === "true",
            color: s.color,
            background: s.backgroundColor,
            box: { x: r.left, y: r.top, width: r.width, height: r.height },
          };
        });
    }, GROUP);
    const pressedLabel = labels.find((l) => l.pressed);
    expect
      .soft(
        pressedLabel?.color,
        `the pressed button's colour against its background (${pressedLabel?.background}), ${where}`,
      )
      .not.toBe(pressedLabel?.background);
    const unread: string[] = [];
    for (const label of labels) {
      const clip = whole(label.box);
      if (clip.width < 1 || clip.height < 1) {
        unread.push(`${label.text}: no text box`);
        continue;
      }
      const image = decodePng(await page.screenshot({ clip }));
      let dark: [number, number, number] = [255, 255, 255];
      let light: [number, number, number] = [0, 0, 0];
      const luma = ([r, g, b]: [number, number, number]) =>
        0.2126 * r + 0.7152 * g + 0.0722 * b;
      for (let i = 0; i < image.data.length; i += 4) {
        const rgb: [number, number, number] = [
          image.data[i] ?? 0,
          image.data[i + 1] ?? 0,
          image.data[i + 2] ?? 0,
        ];
        if (luma(rgb) < luma(dark)) dark = rgb;
        if (luma(rgb) > luma(light)) light = rgb;
      }
      const ratio = contrast(dark, light);
      if (ratio < 3) {
        unread.push(
          `${label.text}${label.pressed ? " (pressed)" : ""}: darkest ${dark.join(",")} against lightest ${light.join(",")}, ${ratio.toFixed(2)}:1`,
        );
      }
    }
    expect
      .soft(unread, `labels with no readable ink in their text box, ${where}`)
      .toEqual([]);

    // The Tab order after Read as page, one ring at each button.
    const stops: string[] = [];
    const problems: string[] = [];
    let reached = false;
    // Below 768 Read as page follows the contact links since sprint 93 (U14 moves the controls
    // between the links and the particulars), so the walk starts at its neighbour, the last one.
    if (size.width < 768)
      await page.evaluate(() => {
        const links = [
          ...document.querySelectorAll("main > header .title-contact a[href]"),
        ].filter((a) => a.getClientRects().length > 0);
        (links.at(-1) as HTMLElement | undefined)?.focus();
      });
    for (let presses = 0; presses < 8 && !reached; presses++) {
      await page.keyboard.press("Tab");
      reached = await page.evaluate(
        () => document.activeElement?.getAttribute("href") === "/read",
      );
    }
    expect.soft(reached, `Tab reaches Read as page, ${where}`).toBe(true);
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press("Tab");
      await pause(250);
      const stop = await page.evaluate((group) => {
        const el = document.activeElement;
        if (!el?.matches(`${group} button`)) {
          return {
            name: el?.getAttribute("href") ?? `<${el?.tagName.toLowerCase()}>`,
            rings: [] as string[],
          };
        }
        const chain: Element[] = [...el.querySelectorAll("*")];
        for (
          let a: Element | null = el;
          a && a !== document.body;
          a = a.parentElement
        ) {
          chain.push(a);
        }
        return {
          name: (el.textContent ?? "").trim(),
          rings: chain
            .filter((c) => {
              const s = getComputedStyle(c);
              return (
                s.outlineStyle !== "none" &&
                Number.parseFloat(s.outlineWidth) > 0
              );
            })
            .map((c) => c.tagName.toLowerCase()),
        };
      }, GROUP);
      stops.push(stop.name);
      if (stop.rings.length !== 1) {
        problems.push(
          `${stop.name}: ${stop.rings.length} rings (${stop.rings.join(", ")})`,
        );
      }
    }
    expect
      .soft(stops, `the three Tab stops after Read as page, ${where}`)
      .toEqual([...MODES]);
    expect
      .soft(problems, `focused buttons without exactly one ring, ${where}`)
      .toEqual([]);

    // Space on Calm, then Enter on Off.
    await page.keyboard.press("Shift+Tab");
    const calmFocused = await page.evaluate(() =>
      (document.activeElement?.textContent ?? "").trim(),
    );
    expect
      .soft(calmFocused, `Shift+Tab from Off focuses, ${where}`)
      .toBe("Calm");
    await page.keyboard.press("Space");
    await pause(300);
    expect
      .soft(
        (await control(page)).pressed,
        `pressed after Space on Calm, ${where}`,
      )
      .toEqual(["Calm"]);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await pause(300);
    expect
      .soft(
        (await control(page)).pressed,
        `pressed after Enter on Off, ${where}`,
      )
      .toEqual(["Off"]);
    expect
      .soft(await stored(page), `${KEY} after Enter on Off, ${where}`)
      .toBe("off");
    expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
    await run.close();
  }
});

test("B3.23 the fallback face: with every .woff2 request aborted, at 320 and 390 in both schemes, the bar's four shown links, Work, Crew, Log and Contact, share one row, each label on one line, the page doesn't scroll sideways, and at 390 x 844 B1.1's items are in the first viewport", async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const [bio1 = "", bio2 = ""] = bioParts(profile.bio);
  for (const scheme of SCHEMES) {
    for (const [width, height] of [
      [320, 568],
      [390, 844],
    ] as const) {
      const where = `at ${width} x ${height}, ${scheme}, fonts refused`;
      const run = await openModel(browser, { width, height, scheme });
      const refused: string[] = [];
      await run.page.route(/\.woff2(\?|$)/, (route) => {
        refused.push(route.request().url());
        return route.abort();
      });
      await run.goto();
      await motionReady(run.page);
      expect(
        refused.length,
        `woff2 requests aborted, ${where}`,
      ).toBeGreaterThan(0);
      const bar = await run.page.evaluate(() => {
        // The shown ones: a hidden link's box is all zeros (Read as page below 768, sprint 31).
        const links = [...document.querySelectorAll("header nav a")].filter(
          (a) => a.getClientRects().length > 0,
        );
        const range = document.createRange();
        return links.map((a) => {
          range.selectNodeContents(a);
          const lines = new Set(
            [...range.getClientRects()]
              .filter((r) => r.width > 0)
              .map((r) => Math.round(r.top)),
          );
          return {
            text: (a.textContent ?? "").trim(),
            top: a.getBoundingClientRect().top,
            lines: lines.size,
          };
        });
      });
      expect
        .soft(
          bar.map((l) => l.text),
          `the bar's shown links, ${where}`,
        )
        .toEqual(["Work", "Crew", "Log", "Contact"]);
      const tops = bar.map((l) => l.top);
      expect
        .soft(
          Math.max(...tops) - Math.min(...tops),
          `the spread of the bar links' tops (${tops.join(", ")}), ${where}`,
        )
        .toBeLessThanOrEqual(0.5);
      expect
        .soft(
          bar
            .filter((l) => l.lines !== 1)
            .map((l) => `${l.text}: ${l.lines} lines`),
          `bar labels not on one line, ${where}`,
        )
        .toEqual([]);
      expect
        .soft(
          await run.page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          ),
          `scrollWidth past clientWidth, ${where}`,
        )
        .toBe(0);

      if (width === 390) {
        const outside = await run.page.evaluate(
          ({ texts, links }) => {
            const squashed = (el: Element) =>
              (el.textContent ?? "").replace(/\s+/g, " ").trim();
            const header = document.querySelector("main > header");
            const holding = (phrase: string) =>
              [...(header?.querySelectorAll("*") ?? [])]
                .filter((el) => squashed(el).includes(phrase))
                .at(-1) ?? null;
            const items: [string, Element | null][] = [
              ["the h1", header?.querySelector("h1") ?? null],
              ...texts.map(
                (t) =>
                  [`"${t.slice(0, 40)}"`, holding(t)] as [
                    string,
                    Element | null,
                  ],
              ),
              ...links.map(
                (href) =>
                  [
                    `the title block's link to ${href}`,
                    header?.querySelector(`a[href="${href}"]`) ?? null,
                  ] as [string, Element | null],
              ),
            ];
            const vw = document.documentElement.clientWidth;
            return items
              .filter(([, el]) => {
                if (!el) return true;
                const r = el.getBoundingClientRect();
                return !(
                  r.left >= -0.5 &&
                  r.top >= -0.5 &&
                  r.right <= vw + 0.5 &&
                  r.bottom <= innerHeight + 0.5
                );
              })
              .map(
                ([what, el]) =>
                  `${what}: ${JSON.stringify(el?.getBoundingClientRect() ?? null)}`,
              );
          },
          {
            texts: [profile.headline, `${bio1} ${bio2}`],
            links: profile.links.map((link) => link.href),
          },
        );
        expect
          .soft(outside, `B1.1's items outside the first viewport, ${where}`)
          .toEqual([]);
      }
      expect
        .soft(
          run.errors.filter(
            (e) => !/woff2|net::ERR_FAILED|Failed to load resource/.test(e),
          ),
          `console errors but the refused fonts, ${where}`,
        )
        .toEqual([]);
      await run.close();
    }
  }
});
