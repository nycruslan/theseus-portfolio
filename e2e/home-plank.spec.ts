import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { type Browser, expect, type Page } from "@playwright/test";
import {
  type Answer,
  type Crew,
  crewOf,
  STATE_WAIT,
  crewTest as test,
  untilHome,
} from "./crew-feed";
import {
  clockHolds,
  DESK_WINDOWS,
  FACE,
  FACE_FROM,
  type FaceRead,
  type FaceWords,
  faceFor,
  faceRead,
  fullFormShows,
  goalSeen,
  NEWEST,
  PHONE_WINDOWS,
  restFace,
  STRIP,
  stripRead,
  stripSpeaks,
} from "./face";
import {
  composite,
  contrast,
  horizontalOverflow,
  installRgba,
  measureLcp,
  type Rgb,
  SCHEMES,
  watchLayoutShift,
} from "./helpers";
import { layerFor } from "./live-layer";
import { note, pause, REST, restPlayed } from "./model";
import { CAP_NARROW, CAP_WIDE, lineAtCap } from "./pen";
import { beatsDone } from "./plan";
import { TITLE_FROM, titleRead } from "./title";
import { type ModelRun, openModel } from "./webgl";
import { at } from "./window";

// Sprint 118, Ha: one plank laid out, still (.crew/sprint/118/contract.md, checks 1 to 6 as S1 to
// S6, written before the build; the hooks and word rules are .crew/sprint/118/interface.md's). A
// visitor who lands on / sees, without a press, the newest plank laid out in the band's sky and
// signed by the agents who built it; during a run the pencil plank carries "Drawing now"'s words;
// below 1024 a two-line strip takes the crew line's place. It replaces Ga's label (sprint 111's L1
// to L5, this file's checks until now): the label and its leader are gone, and their words, caps,
// fit and sweeps are the face's (.crew/sprint/118/checks.md).
//
// S4 (the face clear of the drawing at every seat) is e2e/newest-clear.spec.ts (at rest) and
// e2e/home-plank-pencil.spec.ts (in pencil), in CI's third and first shards. The oracle is e2e/face.ts:
// the records (e2e/retros.ts) at rest, the fixture server's answer live.
// Every live read is on the feed's harness (e2e/crew-feed.ts), a `next start` of the checkout's
// build per answer, read until / shows the state; the suite's webServer is the down state.

test.describe.configure({ mode: "default" });
test.skip(
  Boolean(process.env.PLAYWRIGHT_BASE_URL),
  "PLAYWRIGHT_BASE_URL is set: these checks need this checkout's build, served without a feed (the down state) and from copies pointed at the fixture server",
);
test.use({ timezoneId: "America/Los_Angeles" });

const AXE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

/** How old the production-shaped answer is when served: the clock tells the answer's, not now. */
const PRODUCTION_AGE = 5 * 60_000;

const productionRoles = [
  { role: "lead", state: "working", line: "Read the contract and the plan" },
  {
    role: "product-owner",
    state: "working",
    line: "List non-log sitemap URLs",
  },
  { role: "engineer", state: "done", line: "Built the label" },
  { role: "creative-engineer", state: "not-called", line: null },
  { role: "code-reviewer", state: "waiting", line: "Reviews the pull request" },
  { role: "qa-engineer", state: "working", line: "Run the unedited suite" },
  { role: "design-director", state: "working", line: "Crop the 1440 frame" },
];

/**
 * The answers the words are read on, each a site of its own (the kept fixtures' names are the
 * other feed specs', so a worker that ran them serves them at once):
 * - home-live: three at work, now naming nobody, so the first (Atlas, "Briefing Probe"); the goal.
 * - home-open: never copper, nobody drawing now; health's line.
 * - home-resting: the rest face, the newest merged plank's.
 * - face-production: production's shape, now naming Quill, her 25-character role form; four at
 *   work ("Atlas and 3 others"); answered 5 minutes old, so the clock is the answer's.
 * - face-long: open, a health line past both caps: the line drops, nothing falls back (since Va;
 *   until then a live role form past both caps).
 * - face-mid: open, a 60-character health line: shown from 1366, dropped at 1024 (since Va; until
 *   then a live role form of 60).
 * - face-null: live with a blank goal (B4.32) and one at work with no line.
 * - face-idle: live with no one at work.
 */
/** The open fixture's health, and a health line `n` characters long (lineAtCap less "Atlas: "). */
const openHealth = (
  JSON.parse(
    readFileSync(
      join(process.cwd(), "e2e", "fixtures", "crew", "open.json"),
      "utf8",
    ),
  ) as { current: { health: Record<string, unknown> } }
).current.health;
const healthOf = (n: number) => lineAtCap("Atlas", n + "Atlas: ".length);

const ANSWERS: Record<string, Partial<Answer>> = {
  "home-live": { fixture: "live" },
  "home-open": { fixture: "open" },
  "home-resting": { fixture: "resting" },
  "face-production": { fixture: "production", ageMs: PRODUCTION_AGE },
  // Since Va (sprint 132, gap 6) no live answer letters a line, so the caps are read on open's
  // health line, which still takes them (lib/pen-words.ts `capped`; Lens on e7b597b): one past both
  // caps, which drops, and one of 60 characters, shown and marked data-face-wide from 1366 and
  // dropped at 1024. A role form of `cap` less "Atlas: " is a line of `cap` characters.
  "face-long": {
    fixture: "open",
    patch: { current: { health: { ...openHealth, line: healthOf(80) } } },
  },
  "face-mid": {
    fixture: "open",
    patch: { current: { health: { ...openHealth, line: healthOf(60) } } },
  },
  "face-null": {
    fixture: "production",
    patch: {
      current: {
        goal: "   ",
        now: "Lens is reading the diff.",
        roles: [
          { role: "lead", state: "done", line: "Briefed the crew" },
          { role: "code-reviewer", state: "waiting", line: "Reads the diff" },
          { role: "design-director", state: "working", line: null },
        ],
      },
    },
  },
  "face-idle": {
    fixture: "production",
    patch: {
      current: {
        now: "Waiting on the owner.",
        roles: productionRoles.map((r) =>
          r.state === "working" ? { ...r, state: "waiting" } : r,
        ),
      },
    },
  },
};

type Shown = {
  base: string;
  where: string;
  face: FaceWords;
  ageMs: number;
};

/** The suite's webServer (down): the build's base URL. */
const down = (): Shown => ({
  base: test.info().project.use.baseURL ?? "",
  where: "the default server (down)",
  face: faceFor(null, null),
  ageMs: 0,
});

/** A site of its own on channel `name`, read until / shows the oracle's state; asserts nothing. */
function reach(crew: Crew, name: string, answer: Partial<Answer>) {
  return crew.once(`face ${name}`, async () => {
    const site = await crew.site(name, answer, true);
    const body = crew.feed.body(name);
    const origin = crew.feed.origin;
    // The state judged once, with the body: its asOf is stamped now, and a check that runs
    // minutes later would read the same body as stale (S6 read face-production as down on a
    // loaded machine, Forge's run on 669aec1), while the server stamps each answer afresh.
    const expected = layerFor(body, origin).home;
    const home = await untilHome(site.baseURL, expected, STATE_WAIT);
    return {
      base: site.baseURL,
      face: faceFor(body, origin),
      home,
      expected,
    };
  });
}

/** The site for `name`, asserted to show its state on /. */
async function shownOn(crew: Crew, name: string): Promise<Shown> {
  const answer = ANSWERS[name] ?? {};
  const reached = await reach(crew, name, answer);
  note(
    test.info(),
    "state-wait",
    `${name}: / ${reached.home.seen} after ${reached.home.ms} ms`,
  );
  expect(
    reached.home.seen,
    `the state / shows on the ${name} site within ${STATE_WAIT} ms`,
  ).toBe(reached.expected);
  return {
    base: reached.base,
    where: `the ${name} site`,
    face: reached.face,
    ageMs: answer.ageMs ?? 0,
  };
}

test.beforeAll(async () => {
  const crew = await crewOf();
  for (const [name, answer] of Object.entries(ANSWERS))
    void reach(crew, name, answer);
});

/** A page on `base`'s / at a window: WebGL refused (Off's 2D), Full, or scripts off. */
async function openFace(
  browser: Browser,
  base: string,
  width: number,
  height: number,
  mode: "off" | "full" | "noscript",
  scheme: "light" | "dark" = "light",
  /** Watch layout shift from the first paint (L3's CLS read, kept: firstWindow reads it). */
  watch = false,
): Promise<ModelRun> {
  const run = await openModel(browser, {
    width,
    height,
    scheme,
    refuse: mode === "off",
    noScript: mode === "noscript",
  });
  await run.context.addInitScript(installRgba);
  if (watch) await watchLayoutShift(run.page);
  await run.goto(`${base}/`);
  if (mode === "full") await restPlayed(run);
  return run;
}

/** Asks for / once and waits, so the read after it is a render of the last half-minute. */
async function fresh(base: string) {
  await fetch(`${base}/`).catch(() => undefined);
  await pause(2000);
}

const visibleText = (read: FaceRead, hook: string) =>
  read.shownForm === null ? undefined : read.forms[read.shownForm]?.seen[hook];

/**
 * The face's words against the oracle, in both forms' DOM and as the shown form lays them out:
 * one face inside [data-plan], its state and number hooks, the goal (absent when null), the
 * signature, how it merged (rest) or the agent's line (live) at the width, the copper span, no
 * link or Tab stop, and the old label and its leader gone.
 */
function wordsHold(
  read: FaceRead,
  face: FaceWords,
  width: number,
  where: string,
  readAt: number,
  ageMs: number,
  /** Sprint 132 (Va): N as the title shows it, the face's number since (e2e/title.ts). */
  titleN: string | null | undefined,
) {
  expect.soft(read.count, `one ${FACE} ${where}`).toBe(1);
  expect
    .soft(read.inPlan, `the face inside main > [data-plan] ${where}`)
    .toBe(true);
  expect.soft(read.state, `data-plank-face ${where}`).toBe(face.state);
  expect.soft(read.n, `data-plank-n ${where}`).toBe(face.n);
  expect.soft(read.pen, `[data-pen] (the old label) on / ${where}`).toBe(0);
  expect
    .soft(read.leader, `[data-pen-leader] (its leader) on / ${where}`)
    .toBe(0);
  expect
    .soft(read.focusable, `links and Tab stops in the face ${where}`)
    .toBe(0);
  for (const name of ["full", "flat"]) {
    const form = read.forms[name];
    expect.soft(form?.count, `one [data-face-form="${name}"] ${where}`).toBe(1);
    if (!form) continue;
    const w = `in the ${name} form's HTML ${where}`;
    // Sprint 132 (Va): the face's number leaves both forms; the title carries N (VA8).
    expect
      .soft(form.dom.n, `[data-face-n] ${w} (none since Va: the title says N)`)
      .toBe(null);
    expect.soft(form.dom.goal, `[data-face-goal] ${w}`).toBe(face.goal);
    if (face.state === "rest") {
      expect.soft(form.dom.signed, `[data-face-signed] ${w}`).toBe(face.signed);
      expect.soft(form.dom.merged, `[data-face-merged] ${w}`).toBe(face.merged);
      expect.soft(form.dom.line, `no [data-face-line] at rest ${w}`).toBe(null);
    } else {
      expect
        .soft(
          clockHolds(form.dom.signed, face.signed, readAt, ageMs),
          `[data-face-signed] ${w} reads "${form.dom.signed}", the oracle's "${face.signed}" at the answer's clock`,
        )
        .toBe(true);
      expect
        .soft(form.dom.merged, `no [data-face-merged] live ${w}`)
        .toBe(null);
      expect.soft(form.dom.line, `[data-face-line] ${w}`).toBe(face.line);
      // Interface rule 9: a role line past the narrow cap is marked wide.
      expect
        .soft(
          form.wide,
          `[data-face-wide] ${w} (the line when it is past ${CAP_NARROW} characters)`,
        )
        .toEqual(
          face.line !== null && face.line.length > CAP_NARROW
            ? [face.line]
            : [],
        );
    }
    expect
      .soft(form.copperDom || null, `[data-face-copper]'s words ${w}`)
      .toBe(face.copper);
  }
  const w = `as laid out (${read.shownForm ?? "no form"} shown) ${where}`;
  expect
    .soft(
      read.shownForm === "full" || read.shownForm === "flat",
      `one form shown ${where} (${read.shownForm ?? "none"})`,
    )
    .toBe(true);
  // Sprint 132 (Va): the number as laid out is the title's (.crew/sprint/132/contract.md, S1 and S3).
  expect
    .soft(titleN, `the number, as the title lays it out, ${where}`)
    .toBe(face.n);
  expect
    .soft(
      goalSeen(visibleText(read, "goal"), face.goal),
      `the goal ${w} (as painted: "${visibleText(read, "goal")}")`,
    )
    .toBe(face.goal ?? "");
  if (face.state === "rest") {
    expect
      .soft(visibleText(read, "signed") || "", `the signature ${w}`)
      .toBe(face.signedAt(width, read.bandForm));
    expect
      .soft(visibleText(read, "merged"), `how it merged ${w}`)
      .toBe(face.mergedAt(width, read.bandForm));
  } else {
    expect
      .soft(
        clockHolds(visibleText(read, "signed"), face.signed, readAt, ageMs),
        `the signature ${w} reads "${visibleText(read, "signed")}"`,
      )
      .toBe(true);
    expect
      .soft(
        visibleText(read, "line"),
        `the agent's line ${w} (cap ${width >= 1366 ? CAP_WIDE : CAP_NARROW})`,
      )
      .toBe(face.lineAt(width) ?? "");
  }
  const copper = read.chars.filter((c) => c.copper);
  expect
    .soft(
      copper
        .map((c) => c.ch)
        .join("")
        .replace(/\s+/g, " ")
        .trim() || null,
      `the copper words ${w}`,
    )
    .toBe(face.copper);
  const accent = read.chars.find((c) => c.copper)?.color;
  if (accent)
    expect
      .soft(
        read.chars
          .filter((c) => !c.copper && c.color === accent)
          .map((c) => c.ch)
          .join(""),
        `characters in copper outside "Drawing now" ${w}`,
      )
      .toBe("");
  // Decision 13 (Important 2 on a558633): every glyph the shown form paints inside the plan's box.
  expect
    .soft(read.outside, `glyphs of the shown form outside [data-plan] ${where}`)
    .toEqual([]);
  if (read.shownBox && read.plan)
    expect
      .soft(
        read.shownBox.left >= read.plan.left - 0.5 &&
          read.shownBox.top >= read.plan.top - 0.5 &&
          read.shownBox.right <= read.plan.right + 0.5 &&
          read.shownBox.bottom <= read.plan.bottom + 0.5,
        `the shown form ${JSON.stringify(read.shownBox)} inside [data-plan] ${JSON.stringify(read.plan)} ${where}`,
      )
      .toBe(true);
}

/**
 * Decision 13 (Important 1 on a558633): from 1024 the face is inside aria-hidden [data-plan], so
 * the live strip, visually hidden, says the face's words to a screen reader (e2e/face.ts,
 * stripSpeaks), and the accessibility tree has them: every word of its text is in its aria
 * snapshot. At rest the strip stays display: none.
 */
async function stripSpeaksHolds(
  page: Page,
  read: FaceRead,
  face: FaceWords,
  where: string,
) {
  const strip = await stripRead(page);
  expect
    .soft(
      stripSpeaks(strip, read, face),
      `what the strip says to a screen reader ${where}`,
    )
    .toEqual([]);
  if (face.state !== "live") return;
  const aria = await page
    .locator(STRIP)
    .ariaSnapshot({ timeout: 5000 })
    .catch((error: unknown) => `(no snapshot: ${String(error).slice(0, 80)})`);
  const words = (t: string) =>
    new Set(t.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
  const heard = words(aria);
  expect
    .soft(
      [...words(strip.text)].filter((w) => !heard.has(w)),
      `the strip's words missing from its accessibility tree ${where} (${aria.slice(0, 200)})`,
    )
    .toEqual([]);
}

/** The hull's boxed number: every [data-boxed] is the shown plank's, and one shows. */
function boxedHolds(read: FaceRead, face: FaceWords, where: string) {
  expect
    .soft(
      [...new Set(read.boxed.map((b) => b.text))],
      `the numbers carrying data-boxed ${where}`,
    )
    .toEqual([face.n]);
  expect
    .soft(
      read.boxed.filter((b) => b.shown).length,
      `a shown hull number ${face.n} carrying data-boxed ${where}`,
    )
    .toBeGreaterThan(0);
}

/**
 * The shown 2D boxed number paints a box: its pixels differ with data-boxed taken off, the
 * number's area shot both ways with transitions off.
 */
async function boxPaints(page: Page) {
  const area = await page.evaluate(() => {
    const el = [
      ...document.querySelectorAll(
        "main > [data-plan] .plan-view [data-boxed]",
      ),
    ].find((b) => b.getClientRects().length > 0);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return {
      x: Math.max(0, r.left - 4),
      y: Math.max(0, r.top - 4),
      width: r.width + 8,
      height: r.height + 8,
    };
  });
  if (!area) return -1;
  const style = await page.addStyleTag({
    content: "* { transition: none !important; }",
  });
  const on = await page.screenshot({ clip: area });
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("main [data-boxed]")) {
      el.setAttribute("data-was-boxed", "");
      el.removeAttribute("data-boxed");
    }
  });
  const off = await page.screenshot({ clip: area });
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("main [data-was-boxed]")) {
      el.setAttribute("data-boxed", "");
      el.removeAttribute("data-was-boxed");
    }
  });
  await style.evaluate((node) => (node as Element).remove());
  return on.equals(off) ? 0 : 1;
}

// ---------------------------------------------------------------------------------------------

test("S1 signed at rest, from 1024: on the default server (down) at 1440 x 900, 1366 x 625 and 1024 x 768, in Off (WebGL refused), in Full at rest (the full form; the flat form in the split band form since sprint 124) and with scripts off, one [data-plank-face=rest] inside main > [data-plan] lays out the newest merged plank (data-plank-n its sprint): in both forms' HTML and as the shown form lays them out its goal (its number the title's since Va: no [data-face-n], N in the title), Drawn <who> · Checked <who> · Tested <who or —> and Merged on the checks alone (or on his own call, the Approved cell in words), then · Laid <day>, <HH:MM> UTC only when the record has a merge.json, then · signed by his AI crew, shown from 1366 and hidden at 1024 and, since sprint 124 (La), in the column band form at 1366 x 625 (still in the HTML), each the records' own (e2e/retros.ts, the revision cells' rule); the shown form wholly inside [data-plan]; no link or Tab stop in it; [data-pen] and its leader gone; and the hull's number for that plank is the only one carrying data-boxed, shown in every mode and painting a box on the 2D sheet", async ({
  browser,
}) => {
  test.setTimeout(600_000);
  if (!NEWEST) throw new Error("no merged sprint on record");
  const shown = down();
  const face = restFace(NEWEST);
  note(
    test.info(),
    "oracle",
    `${face.n}: ${face.goal} | ${face.signed} | ${face.merged}`,
  );
  for (const [width, height] of DESK_WINDOWS)
    for (const mode of ["off", "full", "noscript"] as const) {
      const where = `at ${at(width, height)} in ${mode === "off" ? "Off (WebGL refused)" : mode === "full" ? "Full at rest" : "scripts off"} on ${shown.where}`;
      const run = await openFace(browser, shown.base, width, height, mode);
      try {
        const read = await faceRead(run.page);
        wordsHold(
          read,
          face,
          width,
          where,
          Date.now(),
          0,
          (await titleRead(run.page)).title?.n,
        );
        // Sprint 124 (La): in the split band form the closed face keeps its flat form over the
        // settled model too (Iris's call, .crew/sprint/124/direction.md).
        expect
          .soft(read.shownForm, `the shown form ${where} (${read.bandForm})`)
          .toBe(
            mode === "full" && fullFormShows(read.bandForm) ? "full" : "flat",
          );
        boxedHolds(read, face, where);
        if (mode === "off")
          expect
            .soft(
              await boxPaints(run.page),
              `the 2D boxed number paints a box (pixels differ without data-boxed) ${where}`,
            )
            .toBe(1);
      } finally {
        await run.close();
      }
    }
});

test("S2 signed while live: on the live and open fixtures and live answers shaped for the rule (production's, a role form past both caps, one of 60 characters, a blank goal with one at work and no line, nobody at work), at 1440 x 900, 1366 x 625 and 1024 x 768 in Off (WebGL refused) and at 1440 x 900 with scripts off, the face is the pencil plank's ([data-plank-face=live], data-plank-n the run's sprint, its seat's hull number the one boxed): the run's goal (absent when blank); [data-face-signed] Drawing now: <the at-work names form>, his AI crew · HH:MM UTC at the answer's clock (Drawing now: his AI crew · … with nobody at work; His AI crew · HH:MM UTC on open, never copper), only Drawing now in copper, in a [data-face-copper] span; live, no agent's line at all, on any answer shaped for the old caps (since Va, sprint 130's gap 6: no [data-face-line], none marked data-face-wide, none shown; .crew/sprint/132/retired.md), and open's health line shown within 72 characters from 1366 and 51 at 1024, one of 52 to 72 marked data-face-wide; no [data-pen] or [data-pen-leader] on /; on the resting fixture the face is the newest merged plank's at rest; and in Off at each of the three windows, on every one of these answers, every contact link, every shown box above the band (the bar, h1, role, lead, notes, key plan and motion control) and [data-plan]'s own box are the default server's to 0.5 px, and CLS over load plus 2 s is 0 (L3's, kept)", async ({
  browser,
  crew,
}) => {
  test.setTimeout(900_000);
  // L3, kept (Lens on df93e44): the default server's boxes at each window, which every state's match.
  const pinned: Record<string, Record<string, number[]>> = {};
  const base = down();
  for (const [width, height] of DESK_WINDOWS) {
    const loaded = Date.now();
    const run = await openFace(
      browser,
      base.base,
      width,
      height,
      "off",
      "light",
      true,
    );
    try {
      const read = await firstWindow(run.page, loaded);
      pinned[at(width, height)] = read.boxes;
      expect
        .soft(
          read.cls,
          `CLS over load plus 2 s at ${at(width, height)} in Off on ${base.where}`,
        )
        .toBe(0);
    } finally {
      await run.close();
    }
  }
  for (const name of Object.keys(ANSWERS)) {
    const shown = await shownOn(crew, name);
    note(
      test.info(),
      "oracle",
      `${name}: ${shown.face.state} ${shown.face.n} | ${shown.face.goal} | ${shown.face.signed} | line ${shown.face.line}`,
    );
    await fresh(shown.base);
    for (const [width, height] of DESK_WINDOWS) {
      const where = `at ${at(width, height)} in Off on ${shown.where}`;
      const loaded = Date.now();
      const run = await openFace(
        browser,
        shown.base,
        width,
        height,
        "off",
        "light",
        true,
      );
      try {
        const read = await faceRead(run.page);
        wordsHold(
          read,
          shown.face,
          width,
          where,
          Date.now(),
          shown.ageMs,
          (await titleRead(run.page)).title?.n,
        );
        boxedHolds(read, shown.face, where);
        if (width === 1440)
          await stripSpeaksHolds(run.page, read, shown.face, where);
        const first = await firstWindow(run.page, loaded);
        expect
          .soft(
            moved(first.boxes, pinned[at(width, height)] ?? {}),
            `the contact links, the boxes above the band and [data-plan]'s box moved from the default server's ${where}`,
          )
          .toEqual([]);
        expect.soft(first.cls, `CLS over load plus 2 s ${where}`).toBe(0);
      } finally {
        await run.close();
      }
    }
    const run = await openFace(browser, shown.base, 1440, 900, "noscript");
    try {
      const where = `at 1440 x 900 with scripts off on ${shown.where}`;
      wordsHold(
        await faceRead(run.page),
        shown.face,
        1440,
        where,
        Date.now(),
        shown.ageMs,
        (await titleRead(run.page)).title?.n,
      );
    } finally {
      await run.close();
    }
  }
});

test("S3 two forms, one held box: on the default server at 1440 x 900, the face's flat form shows and its full form (with [data-face-strake], an inline svg path) is hidden while [data-model] has no data-state or one before settled (landed, lofting), and the full form shows and the flat is hidden from the first settled or still, read at every change of data-state through load in Full; the face's own box never changes across the switch and CLS over load to rest with the replay played is 0; in Off (WebGL refused), with WebGL refused in Full, and with scripts off the flat form shows; and the switch is the existing attribute alone: on an Off page, setting [data-model]'s data-state to settled or still shows the full form, and landed, lofting or none the flat, with no script of the page's", async ({
  browser,
}) => {
  test.setTimeout(300_000);
  const base = down().base;
  const where = "at 1440 x 900 on the default server";
  // Full: every data-state change and what shows then.
  const run = await openModel(browser, { width: 1440, height: 900 });
  try {
    await run.context.addInitScript((face) => {
      const w = window as Window & {
        __forms?: {
          state: string | null;
          full: boolean;
          flat: boolean;
          box: number[];
        }[];
      };
      w.__forms = [];
      const read = () => {
        const el = document.querySelector(face);
        const vis = (sel: string) => {
          const f = el?.querySelector(sel);
          return Boolean(
            f &&
              f.getClientRects().length > 0 &&
              f.checkVisibility({
                visibilityProperty: true,
                opacityProperty: true,
              }),
          );
        };
        const r = el?.getBoundingClientRect();
        w.__forms?.push({
          state:
            document
              .querySelector("[data-model]")
              ?.getAttribute("data-state") ?? null,
          full: vis('[data-face-form="full"]'),
          flat: vis('[data-face-form="flat"]'),
          box: r ? [r.left, r.top, r.width, r.height] : [],
        });
      };
      document.addEventListener("DOMContentLoaded", () => {
        read();
        const model = document.querySelector("[data-model]");
        if (model)
          new MutationObserver(read).observe(model, {
            attributes: true,
            attributeFilter: ["data-state"],
          });
      });
    }, FACE);
    await run.goto(`${base}/`);
    await restPlayed(run);
    await pause(500);
    const forms = await run.page.evaluate(
      () =>
        (
          window as Window & {
            __forms?: {
              state: string | null;
              full: boolean;
              flat: boolean;
              box: number[];
            }[];
          }
        ).__forms ?? [],
    );
    note(test.info(), "forms", JSON.stringify(forms));
    expect
      .soft(forms.length, `reads of the face through load ${where}`)
      .toBeGreaterThan(1);
    for (const f of forms) {
      const settled = f.state !== null && REST.includes(f.state);
      expect
        .soft(
          [f.full, f.flat],
          `[full, flat] shown with data-state ${f.state ?? "(none)"} ${where}`,
        )
        .toEqual(settled ? [true, false] : [false, true]);
    }
    expect
      .soft(
        forms.some((f) => f.state !== null && REST.includes(f.state)),
        `a settled read ${where}`,
      )
      .toBe(true);
    expect
      .soft(
        [
          ...new Set(
            forms.map((f) =>
              JSON.stringify(f.box.map((v) => Math.round(v * 10) / 10)),
            ),
          ),
        ],
        `the face's box through every read ${where}`,
      )
      .toHaveLength(1);
    const strake = await run.page.evaluate((face) => {
      const el = document.querySelector(
        `${face} [data-face-form="full"] [data-face-strake]`,
      );
      return Boolean(
        el?.closest("svg") &&
          (el.localName === "path" || el.querySelector("path")),
      );
    }, FACE);
    expect
      .soft(
        strake,
        `[data-face-strake] in the full form, an inline svg ${where}`,
      )
      .toBe(true);
    expect
      .soft(
        await run.page.evaluate(
          () => (window as Window & { __cls?: number }).__cls ?? -1,
        ),
        `CLS over load to rest in Full ${where}`,
      )
      .toBe(0);
  } finally {
    await run.close();
  }
  // Off, WebGL refused in Full, scripts off: the flat form.
  for (const [mode, label] of [
    ["off", "Off (WebGL refused)"],
    ["noscript", "scripts off"],
  ] as const) {
    const page = await openFace(browser, base, 1440, 900, mode);
    try {
      const read = await faceRead(page.page);
      expect
        .soft(read.shownForm, `the shown form in ${label} ${where}`)
        .toBe("flat");
      if (mode === "off") {
        // The attribute alone switches it, by the stylesheet: no script of the page's.
        for (const [state, want] of [
          ["settled", "full"],
          ["still", "full"],
          ["lofting", "flat"],
          ["landed", "flat"],
          [null, "flat"],
        ] as const) {
          await page.page.evaluate((s) => {
            const m = document.querySelector("[data-model]");
            if (s === null) m?.removeAttribute("data-state");
            else m?.setAttribute("data-state", s);
          }, state);
          expect
            .soft(
              (await faceRead(page.page)).shownForm,
              `the shown form with [data-model]'s data-state set to ${state ?? "(none)"} on an Off page ${where}`,
            )
            .toBe(want);
        }
      }
    } finally {
      await page.close();
    }
  }
});

// ---------------------------------------------------------------------------------------------

test("S5 the phone strip: at every pinned window below 1024 (1023 x 768, 768 x 1024, 390 x 664, 393 x 659, 412 x 780, 430 x 746, 375 x 548, 360 x 560, 360 x 640, 390 x 844 and 320 x 568), WebGL refused, on the default server (rest) and the live, open, production-shaped and blank-goal fixtures, one p[data-plank-strip] shows in main > header where p[data-crew-line] stood (after the notes, the title between them from 768 since Va, before the since line; no p[data-crew-line] on /): its [data-strip-n] the face's number in 24 px in a 1 px box, and its [data-strip-line]s the oracle's (rest: Drawn <who> · Checked <who>, then Merged on the checks alone[, <day>]; live: the goal, then Drawing now: <names> with only Drawing now in copper, painted --accent; open: the goal and health's line, no copper; the labels painted --muted, Drawn and Checked among them at rest), each 13 px on a 17 px line and laid out on one line (since Va, sprint 132, from 768 to 1023 both on one row, the title carrying the number); no link or Tab stop in it; the since line under it is one line; every contact link is wholly inside the window; at each of those windows and 792 x 575, on every state but the default server, every contact link, every shown box above the band (the bar, h1, role, lead, notes, key plan and motion control) and [data-plan]'s own box are the default server's to 0.5 px,, and on every state CLS over load plus 2 s is 0 (L3's, kept); and from 1024 the strip does not show", async ({
  browser,
  crew,
}) => {
  test.setTimeout(900_000);
  const states: Shown[] = [down()];
  for (const name of ["home-live", "home-open", "face-production", "face-null"])
    states.push(await shownOn(crew, name));
  // L3, kept (Lens on df93e44): the default server's boxes per window, read first, which every
  // other state's match to 0.5 px; and 792 x 575, L3's window the pinned phones leave out.
  const pinned: Record<string, Record<string, number[]>> = {};
  for (const shown of states) {
    for (const [width, height] of [...PHONE_WINDOWS, [792, 575] as const]) {
      const where = `at ${at(width, height)} on ${shown.where}`;
      const loaded = Date.now();
      const run = await openFace(
        browser,
        shown.base,
        width,
        height,
        "off",
        "light",
        true,
      );
      try {
        const strip = await stripRead(run.page);
        expect.soft(strip.count, `one ${STRIP} ${where}`).toBe(1);
        expect.soft(strip.crewLine, `p[data-crew-line] on / ${where}`).toBe(0);
        expect.soft(strip.shown, `the strip shows ${where}`).toBe(true);
        expect
          .soft(strip.place, `the strip's place in main > header ${where}`)
          .toEqual({ inHeader: true, after: true, before: true });
        expect
          .soft(strip.n?.text, `[data-strip-n] ${where}`)
          .toBe(shown.face.n);
        // Decision 13 (Lens's nit on a558633): the number is said as "Sprint <n>. ", the words
        // outside [data-strip-n] and visually hidden, so the strip looks as it did.
        expect
          .soft(strip.number, `the words around [data-strip-n] ${where}`)
          .toEqual({
            before: "Sprint ",
            after: ". ",
            beforeHidden: true,
            afterHidden: true,
          });
        expect
          .soft(strip.n?.fontSize, `[data-strip-n]'s size ${where}`)
          .toBe(24);
        expect
          .soft(strip.n?.borders, `[data-strip-n]'s box ${where}`)
          .toEqual([1, 1, 1, 1]);
        const want = shown.face.strip;
        expect
          .soft(strip.lines.length, `[data-strip-line]s ${where}`)
          .toBe(want.length);
        for (const [k, w] of want.entries()) {
          const got = strip.lines[k] ?? "";
          if (typeof w === "string")
            expect.soft(got, `strip line ${k + 1} ${where}`).toBe(w);
          else expect.soft(got, `strip line ${k + 1} ${where}`).toMatch(w);
        }
        // Sprint 132 (Va, the contract's S5): from 768 to 1023 the title carries the strip's boxed
        // number, so the strip's lines run on in one row, a dot drawn between them (153c70c);
        // below 768 one laid-out line per [data-strip-line], as before.
        expect
          .soft(
            strip.laid.map((l) => l.text),
            `the strip's laid-out lines, one per [data-strip-line] (one row from ${TITLE_FROM}) ${where}`,
          )
          .toEqual(width >= TITLE_FROM ? [strip.lines.join("")] : strip.lines);
        expect
          .soft(strip.lineStyle, `the lines' size and line height ${where}`)
          .toEqual(want.map(() => ({ size: 13, height: 17 })));
        expect
          .soft(strip.copperWords || null, `copper words in the strip ${where}`)
          .toBe(shown.face.copper);
        // Painted, not only marked (Iris's review of bceb33b, where below 1024 the strip's copper
        // and graphite spans set as ink): "Drawing now" in --accent, the labels in --muted, and at
        // rest "Drawn" and "Checked" among the labels, as the face from 1024 sets them.
        expect
          .soft(
            [
              ...new Set(
                strip.chars.filter((c) => c.copper).map((c) => c.color),
              ),
            ],
            `the copper words' colour in the strip ${where}`,
          )
          .toEqual(shown.face.copper ? [strip.tokens.accent] : []);
        expect
          .soft(
            [
              ...new Set(
                strip.chars.filter((c) => c.label).map((c) => c.color),
              ),
            ].filter((c) => c !== strip.tokens.muted),
            `the strip's graphite labels painted other than --muted ${where}`,
          )
          .toEqual([]);
        if (shown.face.state === "rest")
          expect
            .soft(
              ["Drawn", "Checked"].filter((w) => !strip.labelWords.includes(w)),
              `the strip's labels missing from its graphite words ${where}`,
            )
            .toEqual([]);
        expect
          .soft(strip.focusable, `links and Tab stops in the strip ${where}`)
          .toBe(0);
        const page = run.page;
        const reads = await page.evaluate(() => {
          const since = document.querySelector("main > header p[data-since]");
          const tops = new Set<number>();
          if (since) {
            const range = document.createRange();
            range.selectNodeContents(since);
            for (const r of range.getClientRects())
              if (r.width > 0) tops.add(Math.round(r.top));
          }
          return {
            sinceLines: tops.size,
            links: [
              ...document.querySelectorAll("main > header .title-contact a"),
            ]
              .filter((a) => a.getClientRects().length > 0)
              .map((a) => {
                const r = a.getBoundingClientRect();
                return {
                  href: a.getAttribute("href"),
                  inside:
                    r.top >= 0 &&
                    r.left >= 0 &&
                    r.bottom <= innerHeight &&
                    r.right <= innerWidth,
                  bottom: Math.round(r.bottom * 10) / 10,
                };
              }),
          };
        });
        expect
          .soft(reads.sinceLines, `the since line's lines ${where}`)
          .toBe(1);
        expect
          .soft(reads.links.length, `contact links shown ${where}`)
          .toBeGreaterThan(0);
        expect
          .soft(
            reads.links
              .filter((l) => !l.inside)
              .map((l) => `${l.href} to ${l.bottom}`),
            `contact links outside the window ${where}`,
          )
          .toEqual([]);
        const first = await firstWindow(run.page, loaded);
        const k = at(width, height);
        if (shown === states[0]) pinned[k] = first.boxes;
        else
          expect
            .soft(
              moved(first.boxes, pinned[k] ?? {}),
              `the contact links, the boxes above the band and [data-plan]'s box moved from the default server's ${where}`,
            )
            .toEqual([]);
        expect.soft(first.cls, `CLS over load plus 2 s ${where}`).toBe(0);
      } finally {
        await run.close();
      }
    }
    const wide = await openFace(browser, shown.base, 1440, 900, "off");
    try {
      const strip = await stripRead(wide.page);
      expect
        .soft(strip.shown, `the strip at 1440 x 900 on ${shown.where}`)
        .toBe(false);
    } finally {
      await wide.close();
    }
  }
});

/**
 * Boxes that must not move: above the band the bar, the h1, role, lead, notes and key plan, and
 * the contact links wherever they stand (L3's, Ga's, kept).
 */
function aboveBand(page: Page) {
  return page.evaluate(() => {
    const plan = document.querySelector("main > [data-plan]");
    const top = plan?.getBoundingClientRect().top ?? 0;
    const out: Record<string, number[]> = {};
    for (const [name, selector] of [
      ["bar", "body > header"],
      ["h1", "main > header h1"],
      ["role", "main > header .title-role"],
      ["lead", "main > header .title-lead"],
      ["notes", "main > header [data-notes]"],
      ["key plan", "main > [data-key-plan]"],
    ] as const)
      for (const [i, el] of [
        ...document.querySelectorAll(selector),
      ].entries()) {
        const r = el.getBoundingClientRect();
        if (el.getClientRects().length > 0 && r.bottom <= top + 0.5)
          out[`${name} ${i}`] = [r.left, r.top, r.width, r.height].map(
            (v) => Math.round(v * 10) / 10,
          );
      }
    for (const a of document.querySelectorAll("main > header .title-contact a"))
      if (a.getClientRects().length > 0) {
        const r = a.getBoundingClientRect();
        out[`link ${a.getAttribute("href")}`] = [
          r.left,
          r.top,
          r.width,
          r.height,
        ].map((v) => Math.round(v * 10) / 10);
      }
    return out;
  });
}

/**
 * L3's read, kept from sprint 111 (Lens on df93e44): the boxes above the band with the motion
 * control and [data-plan]'s own box added to aboveBand's, and CLS over load plus 2 s, the page's
 * clock counted from `loaded` so the reads before it count toward the 2 s.
 */
async function firstWindow(page: Page, loaded: number) {
  await pause(Math.max(0, 2000 - (Date.now() - loaded)));
  const boxes = await aboveBand(page);
  const more = await page.evaluate(() => {
    const quad = (el: Element) => {
      const r = el.getBoundingClientRect();
      return [r.left, r.top, r.width, r.height].map(
        (v) => Math.round(v * 10) / 10,
      );
    };
    const out: Record<string, number[]> = {};
    const plan = document.querySelector("main > [data-plan]");
    const top = plan?.getBoundingClientRect().top ?? 0;
    for (const [i, el] of [
      ...document.querySelectorAll("main [data-motion]"),
    ].entries())
      if (
        el.getClientRects().length > 0 &&
        el.getBoundingClientRect().bottom <= top + 0.5
      )
        out[`motion ${i}`] = quad(el);
    if (plan) out.plan = quad(plan);
    return out;
  });
  const cls = await page.evaluate(
    () => (window as Window & { __cls?: number }).__cls ?? -1,
  );
  return { boxes: { ...boxes, ...more }, cls };
}

/** Boxes in `a` that differ from `b`'s by more than 0.5 px, or are in one and not the other (L3's). */
function moved(a: Record<string, number[]>, b: Record<string, number[]>) {
  return [...new Set([...Object.keys(a), ...Object.keys(b)])]
    .filter((k) => {
      const [p, q] = [a[k], b[k]];
      if (!p || !q) return p !== q;
      return p.some((v, i) => Math.abs(v - (q[i] ?? Number.NaN)) > 0.5);
    })
    .map(
      (k) => `${k}: ${JSON.stringify(a[k])} against ${JSON.stringify(b[k])}`,
    );
}

test("S6 costs: at 1440 x 900 and 390 x 664, light and dark, WebGL refused, on the default server and the live, open and production-shaped live fixtures, axe (WCAG 2.2 AA and best practice) is clean, nothing overflows sideways, every shown character of the face and the strip is 13 px or more and meets 4.5:1 against the ground it is set on; every box above the band (the bar, the h1, role, lead, notes and key plan) and every contact link is where the default server has it, live, open and production-shaped; and the LCP element at 4x CPU is text in main > header, not in [data-plan], at both windows on the default server (0 B of new script and no new Tab stop are B2.10's and B2.3's, unedited)", async ({
  browser,
  crew,
}) => {
  test.setTimeout(900_000);
  const base = down();
  // L5, kept (Lens on df93e44): the production-shaped live fixture too.
  const states = [
    base,
    await shownOn(crew, "home-live"),
    await shownOn(crew, "home-open"),
    await shownOn(crew, "face-production"),
  ];
  const pinned: Record<string, Record<string, number[]>> = {};
  for (const shown of states)
    for (const scheme of SCHEMES)
      for (const [width, height] of [
        [1440, 900],
        [390, 664],
      ] as const) {
        const where = `at ${at(width, height)}, ${scheme}, on ${shown.where}`;
        const run = await openFace(
          browser,
          shown.base,
          width,
          height,
          "off",
          scheme,
        );
        const page = run.page;
        try {
          await beatsDone(page);
          const axe = await new AxeBuilder({ page })
            .withTags(AXE_TAGS)
            .analyze();
          expect
            .soft(
              axe.violations.map(
                (v) =>
                  `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
              ),
              `axe ${where}`,
            )
            .toEqual([]);
          expect
            .soft(await horizontalOverflow(page), `sideways overflow ${where}`)
            .toBeLessThanOrEqual(0);
          const reads = await page.evaluate(
            ({ face, strip }) => {
              const rgba = (
                window as Window & { __rgba?: (c: string) => number[] | null }
              ).__rgba;
              const groundOf = (el: Element) => {
                const layers: number[][] = [];
                for (let e: Element | null = el; e; e = e.parentElement) {
                  const c = rgba?.(getComputedStyle(e).backgroundColor);
                  if (c && c[3] !== undefined && c[3] > 0) {
                    layers.push(c);
                    if (c[3] >= 1) break;
                  }
                }
                const root = rgba?.(
                  getComputedStyle(document.documentElement).backgroundColor,
                ) ?? [255, 255, 255, 1];
                return { layers, root };
              };
              const out: {
                what: string;
                size: number;
                color: number[] | null;
                ground: ReturnType<typeof groundOf>;
              }[] = [];
              for (const [what, selector] of [
                ["the face", face],
                ["the strip", strip],
              ] as const) {
                const root = document.querySelector(selector);
                if (!root) continue;
                const walker = document.createTreeWalker(
                  root,
                  NodeFilter.SHOW_TEXT,
                );
                for (
                  let node = walker.nextNode();
                  node;
                  node = walker.nextNode()
                ) {
                  const parent = node.parentElement;
                  if (!parent || !(node.textContent ?? "").trim()) continue;
                  if (parent.getClientRects().length === 0) continue;
                  const style = getComputedStyle(parent);
                  if (
                    style.visibility !== "visible" ||
                    !parent.checkVisibility({ opacityProperty: true })
                  )
                    continue;
                  out.push({
                    what: `${what}: "${(node.textContent ?? "").trim().slice(0, 30)}"`,
                    size: Number.parseFloat(style.fontSize),
                    color: rgba?.(style.color) ?? null,
                    ground: groundOf(parent),
                  });
                }
              }
              return out;
            },
            { face: FACE, strip: STRIP },
          );
          expect
            .soft(
              reads.length,
              `shown texts of the face (from ${FACE_FROM}) or the strip (below) ${where}`,
            )
            .toBeGreaterThan(0);
          for (const r of reads) {
            expect
              .soft(r.size, `${r.what}'s size ${where}`)
              .toBeGreaterThanOrEqual(13);
            let ground: Rgb = [
              r.ground.root[0] ?? 255,
              r.ground.root[1] ?? 255,
              r.ground.root[2] ?? 255,
            ];
            for (const layer of [...r.ground.layers].reverse())
              ground = composite(
                layer as [number, number, number, number],
                ground,
              );
            const color = r.color
              ? composite(r.color as [number, number, number, number], ground)
              : null;
            const ratio = color ? contrast(color, ground) : 0;
            expect
              .soft(
                ratio,
                `${r.what}'s contrast ${where} (${JSON.stringify(color?.map(Math.round))} on ${JSON.stringify(ground.map(Math.round))})`,
              )
              .toBeGreaterThanOrEqual(4.5);
          }
          const boxes = await aboveBand(page);
          const key = `${scheme} ${width}`;
          if (shown === base) pinned[key] = boxes;
          else
            expect
              .soft(
                boxes,
                `the boxes above the band and the contact links ${where}, as the default server has them`,
              )
              .toEqual(pinned[key]);
        } finally {
          await run.close();
        }
      }
  for (const [width, height] of [
    [1440, 900],
    [390, 664],
  ] as const) {
    const context = await browser.newContext({ viewport: { width, height } });
    try {
      const page = await context.newPage();
      const lcp = await measureLcp(page, `${base.base}/`);
      expect
        .soft(
          lcp &&
            lcp.tag !== "canvas" &&
            !lcp.inPlan &&
            lcp.inHeader &&
            lcp.text !== "",
          `the LCP element at ${at(width, height)} on the default server is text in main > header: ${JSON.stringify(lcp)}`,
        )
        .toBe(true);
    } finally {
      await context.close();
    }
  }
});
