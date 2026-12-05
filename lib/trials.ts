// The trials (.crew/sprint/63/contract.md, "The rules, word for word"): which windows the page
// draws, their addresses, which of the crew's checks hold the contact links in each, and the
// answer's kind. Probe's oracle (e2e/trials.ts) implements the same rules from the same words.
// No imports, so the sweep's script (.crew/sprint/63/trials-sweep.mjs) can read the windows too.

export type Win = readonly [width: number, height: number];

/** The grid: widths 320 to 1920 by 16, heights 460 to 1100 by 5 (13,029 windows). */
export const GRID = {
  width: { from: 320, to: 1920, step: 16 },
  height: { from: 460, to: 1100, step: 5 },
} as const;

type Axis = (typeof GRID)[keyof typeof GRID];

/** The window /trials shows. */
export const HOME: Win = [1440, 900];

/**
 * The chart's close calls off the grid: since the name came first (sprint 92) they lie where the
 * band's floor meets a short window, 505 to 530 tall from 1024 wide. Picked from a scan of the
 * stripe by the sweep's rule, the smallest freeboards three can take with their labels whole and
 * every crew pin clear at every window and font the chart checks, one floating and two sinking.
 * 1088 × 524, not the closer 1203 × 526, whose label covers 1366 × 595's pin at 320 wide with a
 * 28 px font (fix round 1). Since his calls stand in the key plan's rows (sprint 96), the band's
 * floor meets every window from 1400 wide between 521 and 522 tall, so the two wide soundings keep
 * their widths and move up to it: 1544 × 522 floats by 0.6 and 1900 × 521 sinks by 0.4
 * (.crew/sprint/96/decisions.md).
 */
export const NAMED: readonly Win[] = [
  [1088, 524],
  [1544, 522],
  [1900, 521],
];

/**
 * Close calls that were public and no longer are: before the name came first (until sprint 92),
 * and before his calls stood in the key plan's rows (until sprint 96). No longer swept, each answers
 * 308 to the window the page draws for it (proxy.ts), never a 404.
 */
export const RETIRED: readonly Win[] = [
  [456, 465],
  [1160, 635],
  [1544, 510],
  [1900, 509],
];

export const keyOf = ([w, h]: Win) => `${w}x${h}`;

/** The size as the page writes it: the width, a space, ×, a space, the height. */
export const sizeOf = ([w, h]: Win) => `${w} × ${h}`;

export const addressOf = (win: Win) =>
  keyOf(win) === keyOf(HOME) ? "/trials" : `/trials/${keyOf(win)}`;

const within = (v: number, axis: Axis) => v >= axis.from && v <= axis.to;
const onAxis = (v: number, axis: Axis) =>
  within(v, axis) && (v - axis.from) % axis.step === 0;
/** Halves round up: Math.round does for the non-negative offsets in the grid's range. */
const snapAxis = (v: number, axis: Axis) =>
  axis.from + axis.step * Math.round((v - axis.from) / axis.step);

const inRange = ([w, h]: Win) =>
  within(w, GRID.width) && within(h, GRID.height);
export const onGrid = ([w, h]: Win) =>
  onAxis(w, GRID.width) && onAxis(h, GRID.height);
/** The grid window a window in the grid's range answers to. */
const snap = ([w, h]: Win): Win => [
  snapAxis(w, GRID.width),
  snapAxis(h, GRID.height),
];

/** A window's address segment, `<w>x<h>` written plainly (no leading zero), or undefined. */
export function parseWindow(segment: string): Win | undefined {
  const match = /^([1-9]\d*)x([1-9]\d*)$/.exec(segment);
  return match ? [Number(match[1]), Number(match[2])] : undefined;
}

/**
 * One of the crew's checks that asserts the title block's contact links inside the window, keyed
 * by its code (never shown: plan.md, call 7). `title` is the start of its test's title, which
 * finds its line in `spec`; `sentence` is Iris's words for what it holds (words.md, 5).
 */
export type TrialCheck = {
  code: string;
  spec: string;
  title: string;
  sprint: number;
  sentence: string;
  windows: readonly Win[];
  /** A run of one-pixel steps, listed apart from the crew's other windows (words.md, 9). */
  run?: boolean;
};

const H10_RUN: Win[] = [];
for (let w = 1380; w <= 1440; w++) H10_RUN.push([w, 900]);

// Read from each check's body (e2e/trials.ts names why each other W, B and H check claims no
// window): every window at which a kept check asserts the links inside the viewport. 320 × 568,
// which W8 only reported until the name came first, is held like the rest since sprint 92
// (.crew/sprint/91/first-contract.md, U3).
const CHECKS: readonly TrialCheck[] = [
  {
    code: "B1.1",
    spec: "sheet.spec.ts",
    title: "B1.1 the first screen says who and what",
    sprint: 22,
    sentence:
      "The first screen says who and what: his name, role, summary and contact links are all in view, and his name is the largest text on the page.",
    windows: [
      [1440, 900],
      [390, 844],
    ],
  },
  {
    code: "W1",
    spec: "window.spec.ts",
    title: "W1 the first window holds the facts",
    sprint: 43,
    sentence:
      "On each laptop window the crew checks, in light and dark and whatever the crew is doing, his name, role, summary, systems and contact links fit the first screen.",
    windows: [
      [1280, 680],
      [1280, 800],
      [1366, 625],
      [1440, 790],
      [1470, 840],
      [1512, 865],
      [1536, 715],
      [1920, 950],
    ],
  },
  {
    code: "W5",
    spec: "window.spec.ts",
    title: "W5 a resize refits it",
    sprint: 43,
    sentence:
      "Shrink a 1440-wide window to 700 tall and back: at 700 his name, role, summary, facts and contact links still fit the first screen; at 900 all return to place.",
    windows: [[1440, 700]],
  },
  {
    code: "W8",
    spec: "phone-window.spec.ts",
    title: "W8 the phone window holds the facts",
    sprint: 44,
    sentence:
      "On each phone window the crew checks, in light and dark and whatever the crew is doing, his name, role, summary and contact links fit the first screen with 8 px to spare; at every window the crew pins, his contact links are in view.",
    // Since sprint 92 W8 also holds the contact links at every window the crew pins (U3): the four
    // no other check here names follow its phones.
    windows: [
      [390, 664],
      [393, 659],
      [412, 780],
      [430, 746],
      [375, 548],
      [360, 560],
      [390, 844],
      [320, 568],
      [1920, 1080],
      [1366, 595],
      [792, 575],
      [768, 1024],
    ],
  },
  {
    code: "W13",
    spec: "tablet-window.spec.ts",
    title: "W13 the tablet window holds the facts",
    sprint: 45,
    sentence:
      "On each tablet window the crew checks, in light and dark and whatever the crew is doing, his name, role, summary, figures and contact links fit the first screen.",
    windows: [
      [1024, 640],
      [1024, 768],
      [1180, 740],
    ],
  },
  {
    code: "W14",
    spec: "tablet-window.spec.ts",
    title: "W14 the key shows",
    sprint: 45,
    sentence:
      "The key that says every name is an AI agent he directs shows whole from 1024 to 1439 wide, and at three windows the crew names the line that counts their merged sprints fits the first screen with his name, facts and contact links.",
    windows: [
      [1280, 680],
      [1366, 625],
      [1024, 768],
    ],
  },
  {
    code: "P3",
    spec: "particulars.spec.ts",
    title: "P3 on the first screen in every state",
    sprint: 39,
    sentence:
      "Whatever the crew is doing, in light and dark, his name, role, summary and contact links fit the first screen with every one of his systems on a laptop and his own decisions on a phone, none as large as his name.",
    windows: [
      [1440, 900],
      [390, 844],
    ],
  },
  {
    // G10 runs in P3's default-server pass; its windows the others here don't name.
    code: "G10",
    spec: "particulars.spec.ts",
    title: "(the default server's pass; G10 and G11)",
    sprint: 88,
    sentence:
      "From 1024 wide, at each window the crew names, his systems stand whole beside his name, clear of the drawing, with his contact links in view.",
    windows: [
      [1280, 720],
      [1100, 900],
      [1024, 1000],
    ],
  },
  {
    code: "P8",
    spec: "plain-words.spec.ts",
    title: "P8 the key in the first screen",
    sprint: 40,
    sentence:
      "The line that counts the sprints merged by AI agents he directs fits the first screen with his name, role and contact links, whatever the crew is doing.",
    windows: [[1440, 900]],
  },
  {
    code: "B4.22",
    spec: "live-layer.spec.ts",
    title: "B4.22 the first screen in every state",
    sprint: 34,
    sentence:
      "While the crew works, waits or rests, the first screen keeps his name, role, summary and contact links, and at 1440 × 900 the line for what the crew is doing now.",
    windows: [
      [1440, 900],
      [390, 844],
      [1024, 768],
    ],
  },
  {
    code: "H10",
    spec: "home-door.spec.ts",
    title: "H10 /'s first screen",
    sprint: 60,
    sentence:
      "From 1380 to 1440 wide at 900 tall, in every state and font, the contact links sit no lower than the crew recorded them, in view.",
    windows: H10_RUN,
    run: true,
  },
];

/** A check as it stands at one window. */
export type Rule = Pick<TrialCheck, "code" | "spec" | "title" | "sprint"> & {
  sentence: string;
};

type Pin = { win: Win; rules: Rule[] };

/** PINS: each window once, its rules by sprint, oldest first, then by code (words.md, 4). */
const PINS: ReadonlyMap<string, Pin> = (() => {
  const pins = new Map<string, Pin>();
  for (const check of CHECKS)
    for (const win of check.windows) {
      const pin = pins.get(keyOf(win)) ?? { win, rules: [] };
      pin.rules.push(check);
      pins.set(keyOf(win), pin);
    }
  for (const pin of pins.values())
    pin.rules.sort(
      (a, b) => a.sprint - b.sprint || a.code.localeCompare(b.code),
    );
  return pins;
})();

export const PIN_WINDOWS: readonly Win[] = [...PINS.values()].map(
  (pin) => pin.win,
);

/** The rules that hold a window, none when no check claims it. */
export const rulesAt = (win: Win): readonly Rule[] =>
  PINS.get(keyOf(win))?.rules ?? [];

/** How many windows the crew's checks hold: every pinned one (words.md's `{held}`). */
export const HELD_WINDOWS = PINS.size;

/** The windows the sweep measures besides the grid: PINS and the named windows. */
export const OFF_GRID: readonly Win[] = [...PIN_WINDOWS, ...NAMED].filter(
  (win) => !onGrid(win),
);

/**
 * The windows whose pages and cards are built ahead under /trials/<w>x<h>: the crew's and the named
 * ones, less 1440 × 900, whose address is /trials. Any other swept window renders on its first
 * request.
 */
export const PRERENDERED: readonly Win[] = [...PIN_WINDOWS, ...NAMED].filter(
  (win) => keyOf(win) !== keyOf(HOME),
);

export const isSwept = (win: Win) =>
  onGrid(win) || OFF_GRID.some((other) => keyOf(other) === keyOf(win));

/**
 * The window the page draws for a window someone asks for: a swept window itself, any other in
 * the grid's range its grid window, and none for the rest, whose address is the site's 404.
 */
export const drawnFor = (win: Win): Win | undefined =>
  isSwept(win) ? win : inRange(win) ? snap(win) : undefined;

/**
 * Where the form's GET lands (`/trials/go?w=&h=`): the address of the window drawn for the one
 * typed, /trials when either side is missing or not a number, and the typed window's own address,
 * the 404, when it is outside the grid's range.
 */
export function goTo(width: string | null, height: string | null) {
  const number = (text: string | null) =>
    text !== null && text.trim() !== "" && Number.isFinite(Number(text))
      ? Math.round(Number(text))
      : undefined;
  const [w, h] = [number(width), number(height)];
  if (w === undefined || h === undefined) return "/trials";
  const drawn = drawnFor([w, h]);
  return drawn ? addressOf(drawn) : `/trials/${w}x${h}`;
}

/** The windows a run lists apart, by checks whose windows are a run: H10's 1380 to 1439. */
export const RUN_WINDOWS: readonly Win[] = PIN_WINDOWS.filter((win) =>
  rulesAt(win).every((rule) => CHECKS.find((c) => c.code === rule.code)?.run),
);

export type Kind = "held" | "near" | "under" | "afloat";

/**
 * The answer's kind, the first that applies, from the freeboard (the rules, word for word). A pinned
 * window is held: one that sank would fail the build first (lib/trials-answer.ts, sweptTrial).
 */
export function kindOf(win: Win, freeboard: number): Kind {
  if (PINS.has(keyOf(win))) return "held";
  if (freeboard >= 0 && freeboard < 1) return "near";
  if (freeboard < 0) return "under";
  return "afloat";
}
