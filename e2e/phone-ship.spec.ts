import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { profile } from "../content/profile";
import { STATE_WAIT, crewTest as test, untilHome } from "./crew-feed";
import { NEWEST, restFace, STRIP } from "./face";
import { type Box, firstScreen } from "./first-screen";
import {
  composite,
  contrast,
  measureLcp,
  motionReady,
  parseColor,
  watchLayoutShift,
} from "./helpers";
import { FIRST, modelCoverage, note, REST, restPlayed } from "./model";
import { frameOf, NEWEST_SEAT } from "./phone-frame";
import { coverage, decodePng, extent } from "./pixels";
import {
  CAPTION_WIDE,
  CREW_LINE,
  CREW_LINE_WORDS,
  KEY_HEAD,
  keyFoot,
  NEXT_SPRINT,
  RULE_ONE,
  recordsSince,
  SHIP_KEY,
  type Ship,
  shipKeyRead,
  shipOf,
} from "./ship";
import { bandForm } from "./title";
import { openModel, refuseWebGl } from "./webgl";
import { at, FIXTURES_NEED_BUILD, openHome } from "./window";

// Sprint 106, Fa (.crew/sprint/106/contract.md, F1 to F8): the ship in the phone's first window, and
// the dated sentence, written before the build. Below 768 the band stands between the lead (with the
// notes Ja's fit shows) and the crew line, full bleed, the contact links still in the first window
// under it; the crew line gains a second line, "Since 30 Nov his crew has replaced 19 of 22." (its
// "the" dropped by .crew/sprint/108/decisions.md 6), and from 1024 the key's caption says the same
// as its second sentence. The date and count come
// from the contract's rule in e2e/ship.ts (`sinceOf`, with the undated-newest amendment), never
// from the page's code. F9 is Iris's read. The kept checks the move rewrites are in their own specs
// (.crew/sprint/106/decisions.md, 1).

/** F1's windows, word for word: the phones where the ship is in the first window. */
const F1_WINDOWS = [
  [390, 664],
  [390, 844],
  [375, 548],
  [360, 560],
  [360, 640],
  [320, 568],
] as const;
/** W8's phone windows, which F2 holds besides F1's. */
const W8_PHONES = [
  [393, 659],
  [412, 780],
  [430, 746],
] as const;
/**
 * Short and landscape windows where the links-first first screen must hold (Lens's fix round 1 on
 * 618e79f: the full-bleed band pushed the links below the fold in 349 swept windows, 640 x 460 and
 * 752 x 460 among them, and by estimate 667 x 375 and 740 x 360), each with its margin above the
 * fold: F2's 8 px, but at 568 x 320 the window's edge, since main's own links end there at 312.8,
 * 0.8 px inside the 8 px (production, read by this check on 2026-12-11).
 */
const SHORT_WINDOWS = [
  [640, 460, 8],
  [752, 460, 8],
  [667, 375, 8],
  [740, 360, 8],
  [568, 320, 0],
] as const;
/** The contract's margin above the fold for the facts and links (W8 as written). */
const FOLD_MARGIN = 8;
/** The strip's first line on the default server: the newest plank's, by the oracle (e2e/face.ts). */
const STRIP_FIRST = NEWEST ? String(restFace(NEWEST).strip[0] ?? "") : "";
/** F1: the painted ship spans at least this share of the window's width. */
const SPAN = 0.8;
/** F4: each of the crew line's lines at most this many characters. */
const LINE_CHARS = 51;
/** F3: the windows where all five notes stand above the band, and where none shows. */
const FIVE_NOTES = [
  [390, 664],
  [390, 844],
] as const;
const NO_NOTES = [
  [320, 568],
  [375, 548],
  [360, 560],
] as const;
/** F5's windows, where the key's caption says it. */
const CAPTION_WINDOWS = [
  [1440, 900],
  [1366, 625],
  [1024, 768],
] as const;
/**
 * F5's "the caption keeping its line count": the caption's second paragraph's lines on the sprint's
 * base (520656c, the default server, WebGL refused, Playwright's headless shell 156), read by a
 * scratch run of this check's own read. Sprint 124 (La, .crew/sprint/124/contract.md, check 3): the
 * band's form places the caption, so its measure changes: one line across the sky in the wide form
 * (1440 x 900), the column beside the bow in the column form (1366 x 625), the 178 px column at the
 * right in the split form (1024 x 768); re-read by this check on the sprint branch at d60d093 (4, 3
 * and 4 until then).
 */
const CAPTION_LINES: Record<string, number> = {
  "1440 x 900": 1,
  // Sprint 132 (Va): the caption's first sentence leaves (VA8), so the column form's paragraph is
  // the since sentence alone, on one line, and the split form's 3 lines in its 182 px column (read
  // on 153c70c, the build: 1, 1 and 3).
  "1366 x 625": 1,
  "1024 x 768": 3,
};
/**
 * F7's pins, read on the sprint's base (520656c) as above: main's children in order (tag and data
 * attributes), which Fa's visual move leaves as they are, and `/`'s Tab stops less the notes (whose
 * number Ja's fit sets per window, and which F3 moves at 320 x 568) at two phones and 1440 x 900,
 * with the motion buttons in.
 * And first-screen.ts's sha256 at 05f0c98, its last edit: the contract keeps it unedited. Sprint 124
 * (La, .crew/sprint/124/contract.md, settlement 3) edits it by design, its HEIGHTS row for
 * 1440 x 900 re-read with the reason in its comment, so the pin is the file as La leaves it.
 */
const MAIN_CHILDREN = [
  "script",
  "div[data-plan]",
  "div[data-model]",
  "header",
  // Sprint 120 (Hb2, Forge's DOM, .crew/sprint/120/interface.md "Where the doors are"): the door of
  // F2's short windows and of 768 to 1023, main's child right after the header, so Tab meets it
  // after the last contact link. The phone's own door is the title block's, so it adds no child.
  "a",
  "div[data-foot]",
  "dl[data-particulars]",
  "div[data-key-plan]",
  // Sprint 119 (Hb1): the open faces' wrapper, .open-faces, outside aria-hidden (rule 5).
  "div",
  // Sprint 133 (Vb, Forge's 83008bf): the ship's key comes before the record, so rule 1, the
  // record's first line in the column and split forms, is read after the ship's caption (VB8).
  "div[data-ship-key]",
  "div[data-foot-record]",
  "section",
  "div",
];
/**
 * Sprint 119 (Hb1, X5; decisions.md 4): from 1024 the door to the shown plank's face is one more.
 * Sprint 120 (Hb2, rule 4): below 768 the phone's door is one more, the hull's one stop there.
 */
const STOPS_LESS_NOTES: Record<string, number> = {
  "390 x 664": 34,
  "320 x 568": 34,
  "1440 x 900": 35,
};
const FIRST_SCREEN_SHA256 =
  "d0e8576c79462b50b9d2485ae6d55aba682a6dbbdc20cb06a06b22e4c8ae50c9";
const AXE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

const BAND = "main > [data-plan]";
const BAR = "header:has(nav)";
/**
 * The dated sentence's element (.crew/sprint/106/decisions.md, 2, the interface Probe and Forge
 * share): one per printed sentence, carrying data-since, data-base (the base Monday, YYYY-MM-DD),
 * data-count and data-total.
 */
const SINCE = "[data-since]";

/** The oracle's hooks for one sentence, as decision 2 prints them. */
const hooksOf = (since: { base: number; count: number; total: number }) => ({
  base: new Date(since.base).toISOString().slice(0, 10),
  count: String(since.count),
  total: String(since.total),
});

/**
 * Every [data-since] in the document: its squashed words, whether it shows, its hooks, and where it
 * stands (the key's caption, main's header, or elsewhere). Decision 2: one element per printed
 * sentence, so at any window exactly one shows on / and /read.
 */
function sinceReads(page: Page) {
  return page.evaluate(
    ({ since, key }) => {
      const squashed = (t: string) => t.replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll(since)].map((el) => ({
        text: squashed(el.textContent ?? ""),
        shown:
          el.getClientRects().length > 0 &&
          el.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          }),
        base: el.getAttribute("data-base"),
        count: el.getAttribute("data-count"),
        total: el.getAttribute("data-total"),
        in: el.closest(key)
          ? "key"
          : el.closest("main header")
            ? "header"
            : "elsewhere",
      }));
    },
    { since: SINCE, key: SHIP_KEY },
  );
}

/** Decision 2's assertions: one shown sentence, in `place`, with the oracle's words and hooks. */
function oneSinceShown(
  reads: Awaited<ReturnType<typeof sinceReads>>,
  place: "key" | "header",
  words: string,
  hooks: ReturnType<typeof hooksOf>,
  where: string,
) {
  const shown = reads.filter((r) => r.shown);
  expect
    .soft(
      shown.map((r) => `${r.in}: ${r.text}`),
      `the [data-since] elements shown ${where}: exactly one, in ${place === "key" ? "the key's caption" : "main's header"}`,
    )
    .toEqual([`${place}: ${words}`]);
  const one = shown[0];
  if (!one) return;
  expect
    .soft(
      { base: one.base, count: one.count, total: one.total },
      `the shown sentence's data-base, data-count and data-total ${where}`,
    )
    .toEqual(hooks);
}

/** A box against the viewport less `margin` at its foot (B1.1's 0.5 px rounding). */
const inWindow = (b: Box | null, width: number, height: number, margin = 0) =>
  b !== null &&
  b.left >= -0.5 &&
  b.top >= -0.5 &&
  b.right <= width + 0.5 &&
  b.bottom <= height - margin + 0.5;

/**
 * The ship as painted, `keep` alone over a transparent page (S4's method, as model.ts's
 * modelCoverage shoots the canvas), at the viewport: the box of every pixel at alpha 0.5 or more,
 * in CSS px (DPR 1). A shot of the viewport can't see past its edges, so "wholly inside" is read as
 * no painted pixel on the shot's edge rows and columns, nor under the bar.
 */
async function paintedBox(page: Page, keep: readonly string[] | null) {
  const { width, height } = page.viewportSize() ?? { width: 0, height: 0 };
  const clip = { x: 0, y: 0, width, height };
  let alpha: Float32Array;
  if (keep === null) {
    alpha = (await modelCoverage(page, clip)).alpha;
  } else {
    const shown = keep.flatMap((s) => [s, `${s} *`]).join(", ");
    const style = await page.addStyleTag({
      content: `html, body, body * { visibility: hidden !important; background: transparent !important; box-shadow: none !important; text-shadow: none !important; }
${shown} { visibility: visible !important; }`,
    });
    const png = await page.screenshot({ clip, omitBackground: true });
    await style.evaluate((s) => (s as Element).remove());
    alpha = coverage(decodePng(png));
  }
  const painted = extent(alpha, width, height, 0.5);
  const bar = await page.evaluate(
    (css) => document.querySelector(css)?.getBoundingClientRect().bottom ?? 0,
    BAR,
  );
  // Sprint 126 (Lb2): the band's box, whose own clip may cut the hull's far end.
  const band = await page.evaluate(() => {
    const r = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    return r ? { left: r.left, right: r.right } : null;
  });
  return { painted, bar, vw: width, vh: height, band };
}

type Painted = Awaited<ReturnType<typeof paintedBox>>;

/** F1's assertions on one painted box. */
function shipInWindow(
  { painted: p, bar, vw, vh, band }: Painted,
  where: string,
) {
  // Sprint 126 (Lb2, .crew/sprint/126/contract.md; a red the contract mutant found, not on the
  // contract's list): below 768 the band crops the 1.5x hull by design, so the end the frame keeps
  // (the newest record's seat's, the oracle's frameOf) stays 1 px clear of the window's edge as both
  // did, and the far end may meet the window's edge only where [data-plan] reaches it, cut by the
  // band's own clip. Top, bottom and the bar hold as written.
  const stern = frameOf(NEWEST_SEAT) === "stern";
  const leftOk = stern
    ? p.left >= 1
    : p.left >= 1 || (band !== null && band.left <= 0.5);
  const rightOk = stern
    ? p.right <= vw - 2 || (band !== null && band.right >= vw - 0.5)
    : p.right <= vw - 2;
  const read = `${JSON.stringify({ left: p.left, top: p.top, right: p.right, bottom: p.bottom, bar })} in ${vw} x ${vh}`;
  expect
    .soft(p.height, `the ship's painted rows in the first window ${where}`)
    .toBeGreaterThan(0);
  if (p.height === 0) return;
  expect
    .soft(
      leftOk &&
        rightOk &&
        p.top >= Math.max(1, Math.ceil(bar)) &&
        p.bottom <= vh - 2,
      `the ship's painted box wholly inside the first window, below the bar ${where}: ${read}`,
    )
    .toBe(true);
  expect
    .soft(
      p.width,
      `the ship's painted width ${where}, at least ${SPAN * 100}% of ${vw} px: ${read}`,
    )
    .toBeGreaterThanOrEqual(SPAN * vw);
}

test("F1 the ship is in the phone's first window: at 390 x 664, 390 x 844, 375 x 548, 360 x 560, 360 x 640 and 320 x 568, on the default server, in Full at rest (the canvas alone, Ed's method: pixels at alpha 0.5 or more) and with WebGL refused (the 2D drawing's planks alone), the ship's painted box is wholly inside the first window (no painted pixel on the viewport's edges or under the bar; since sprint 126, Lb2, the band's crop cutting the far end at the window's edge where [data-plan] reaches it, the framed end kept off it) and spans at least 80% of the window's width", async ({
  browser,
}) => {
  test.setTimeout(360_000);
  const reads: string[] = [];
  for (const [width, height] of F1_WINDOWS) {
    const k = at(width, height);
    const refused = await browser.newContext({
      viewport: { width, height },
    });
    await refused.addInitScript(refuseWebGl);
    try {
      const page = await refused.newPage();
      await openHome(page, width, height);
      // The planks, and the hull's clip path they are drawn through: a hidden clip path's child
      // clips everything away.
      const p = await paintedBox(page, [
        `${BAND} [data-plank]`,
        `${BAND} clipPath`,
      ]);
      reads.push(
        `${k} 2D ${JSON.stringify(p.painted)} (bar ${p.bar.toFixed(1)})`,
      );
      shipInWindow(p, `at ${k}, WebGL refused (the planks)`);
    } finally {
      await refused.close();
    }
    const run = await openModel(browser, { width, height });
    try {
      await run.goto("/");
      // At rest with the week's replay played (sprint 107's restPlayed): on a first visit the replay
      // starts at settled, and its planks in flight crossed the frame's edge at a different window
      // each run (Pixel's read on bc1b345, sprint 126: 360 x 560 painting from x 0 mid-replay).
      const state = await restPlayed(run, REST, FIRST).catch((error) =>
        String(error),
      );
      expect
        .soft(REST.includes(state), `the model at rest at ${k}: ${state}`)
        .toBe(true);
      if (!REST.includes(state)) continue;
      const p = await paintedBox(run.page, null);
      reads.push(
        `${k} 3D ${JSON.stringify(p.painted)} (bar ${p.bar.toFixed(1)})`,
      );
      shipInWindow(p, `at ${k}, in Full at rest (the canvas)`);
    } finally {
      await run.close();
    }
  }
  note(test.info(), "painted", reads.join("; "));
});

/** The phone's order on screen, from the DOM's reads: the lead, the band, the caption, the links. */
function phoneOrder(page: Page) {
  return page.evaluate(
    ({ band, crew, hook }) => {
      const squashed = (t: string) => t.replace(/\s+/g, " ").trim();
      const shown = (el: Element) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      const box = (el: Element | null | undefined) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      };
      const header = document.querySelector("main > header");
      const line = header?.querySelector(crew) ?? null;
      const since = header?.querySelector(hook) ?? null;
      const last = since && shown(since) ? since : line;
      // The first link after the caption in the title block: the contact row's first. Since Hb2
      // (sprint 120, rule 3) the phone's door, a link to a plank's number, is the title block's last
      // sky child after the caption and lies over the ship: it is no contact link.
      const links = [...(header?.querySelectorAll("a[href]") ?? [])].filter(
        (a) =>
          !a.hasAttribute("data-note") &&
          !/^#\d+$/.test(a.getAttribute("href") ?? "") &&
          shown(a) &&
          last !== null &&
          Boolean(
            last.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING,
          ),
      );
      const lead = header?.querySelector(".title-lead") ?? null;
      const notes = header?.querySelector("[data-notes]") ?? null;
      return {
        band: box(document.querySelector(band)),
        lead: box(lead),
        notes: notes && shown(notes) ? box(notes) : null,
        line: line && shown(line) ? box(line) : null,
        since: since && shown(since) ? box(since) : null,
        link: box(links[0]),
        linkText: squashed(links[0]?.textContent ?? ""),
      };
    },
    // Since Ha (sprint 118) the plank's strip stands where the crew line stood on /.
    { band: BAND, crew: STRIP, hook: SINCE },
  );
}

test("F2 the links stay: at F1's windows and every phone window W8 pins (390 x 664, 393 x 659, 412 x 780, 430 x 746, 375 x 548, 360 x 560, 360 x 640, 390 x 844 and 320 x 568), on the default server, WebGL refused, the h1, the headline, the bio's lead and the three contact links are wholly inside the first window less 8 px (W8 as written), and on screen the band's box starts under the lead (and the shown notes) and ends above the caption (the plank's strip, in the crew line's place since sprint 118, and the since line), which ends above the first contact link. And in short and landscape windows (Lens's fix round 1: 640 x 460, 752 x 460, 667 x 375, 740 x 360 and 568 x 320), in Full at rest and with WebGL refused, the h1, the headline, the lead and the three contact links are wholly inside the first window less 8 px (at 568 x 320 inside the window, where main's links end 0.8 px inside the 8), wherever the band stands", async ({
  page,
  browser,
}) => {
  test.setTimeout(300_000);
  await page.context().addInitScript(refuseWebGl);
  const reads: string[] = [];
  for (const [width, height] of [...F1_WINDOWS, ...W8_PHONES]) {
    const k = at(width, height);
    const where = `at ${k}, WebGL refused`;
    await openHome(page, width, height);
    const found = await firstScreen(page);
    expect
      .soft(
        found.items
          .filter(({ box }) => !inWindow(box, width, height, FOLD_MARGIN))
          .map(({ what, box }) => `${what}: ${JSON.stringify(box)}`),
        `the facts and contact links not wholly inside the first window less ${FOLD_MARGIN} px ${where}`,
      )
      .toEqual([]);
    const o = await phoneOrder(page);
    reads.push(
      `${k}: band ${o.band?.top.toFixed(1)} to ${o.band?.bottom.toFixed(1)}, caption ${o.line?.top.toFixed(1)} to ${(o.since ?? o.line)?.bottom.toFixed(1)}, ${o.linkText} ${o.link?.top.toFixed(1)}`,
    );
    expect.soft(o.band, `${BAND}'s box ${where}`).not.toBeNull();
    expect.soft(o.line, `${STRIP} shown ${where}`).not.toBeNull();
    expect
      .soft(o.since, `the since line under the strip (${SINCE}) shown ${where}`)
      .not.toBeNull();
    expect
      .soft(o.link, `a contact link after the caption ${where}`)
      .not.toBeNull();
    if (!o.band || !o.line || !o.link) continue;
    const above = o.notes ?? o.lead;
    expect
      .soft(
        above !== null && o.band.top >= above.bottom - 0.5,
        `the band starts under the lead and the shown notes ${where}: band top ${o.band.top}, above it ${JSON.stringify(above)}`,
      )
      .toBe(true);
    expect
      .soft(
        o.band.bottom <= o.line.top + 0.5,
        `the band's box ends above the caption ${where}: band ${o.band.bottom}, strip ${o.line.top}`,
      )
      .toBe(true);
    const caption = o.since ?? o.line;
    expect
      .soft(
        caption.bottom <= o.link.top + 0.5,
        `the caption ends above the first contact link (${o.linkText}) ${where}: caption ${caption.bottom}, link ${o.link.top}`,
      )
      .toBe(true);
  }
  note(test.info(), "order", reads.join("; "));

  // Lens's fix round 1 (sprint 106): a short or landscape window must keep the links-first first
  // screen; where the band stands there is the build's call, so only the facts and links are read.
  for (const [width, height, margin] of SHORT_WINDOWS) {
    const k = at(width, height);
    const facts = (found: Awaited<ReturnType<typeof firstScreen>>) =>
      found.items
        .filter(({ box }) => !inWindow(box, width, height, margin))
        .map(({ what, box }) => `${what}: ${JSON.stringify(box)}`);
    await openHome(page, width, height);
    expect
      .soft(
        facts(await firstScreen(page)),
        `the facts and contact links not wholly inside the first window less ${margin} px at ${k}, WebGL refused`,
      )
      .toEqual([]);
    const run = await openModel(browser, { width, height });
    try {
      await run.goto("/");
      const state = await run.waitFor(REST).catch((error) => String(error));
      expect
        .soft(REST.includes(state), `the model at rest at ${k}: ${state}`)
        .toBe(true);
      expect
        .soft(
          facts(await firstScreen(run.page)),
          `the facts and contact links not wholly inside the first window less ${margin} px at ${k}, in Full at rest`,
        )
        .toEqual([]);
    } finally {
      await run.close();
    }
  }
});

test("F3 the notes, where the canvas puts them: at 390 x 664 and 390 x 844 all five notes ([data-note] in main > header) show, each wholly above the band's top; at 320 x 568, 375 x 548 and 360 x 560 none shows (default server, WebGL refused)", async ({
  page,
}) => {
  await page.context().addInitScript(refuseWebGl);
  const read = () =>
    page.evaluate((band) => {
      const shown = (el: Element) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      const notes = [
        ...document.querySelectorAll("main > header [data-note]"),
      ].filter(shown);
      return {
        band: document.querySelector(band)?.getBoundingClientRect().top ?? null,
        notes: notes.map((n) => ({
          note: n.getAttribute("data-note"),
          bottom: n.getBoundingClientRect().bottom,
        })),
      };
    }, BAND);
  for (const [width, height] of FIVE_NOTES) {
    const where = `at ${at(width, height)}, WebGL refused`;
    await openHome(page, width, height);
    const r = await read();
    expect.soft(r.notes.length, `notes shown ${where}`).toBe(5);
    expect
      .soft(
        r.notes.filter((n) => r.band === null || n.bottom > r.band + 0.5),
        `notes not wholly above the band's top (${r.band}) ${where}`,
      )
      .toEqual([]);
  }
  for (const [width, height] of NO_NOTES) {
    const where = `at ${at(width, height)}, WebGL refused`;
    await openHome(page, width, height);
    const r = await read();
    expect.soft(r.notes, `notes shown ${where}`).toEqual([]);
  }
});

/**
 * The line before the since sentence in `scope` (`first`: p[data-crew-line] on /read, Ha's strip on
 * /) and the sentence's
 * element (decision 2's [data-since]), each with its words, lines, size, box, colour and the
 * background it is read against, the second's hooks; and, for the message, the words of whatever
 * follows the line.
 */
function sinceLineRead(page: Page, scope: string, first = CREW_LINE) {
  return page.evaluate(
    ({ scope, crew, hook }) => {
      const squashed = (t: string) => t.replace(/\s+/g, " ").trim();
      const shown = (el: Element) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      const root = document.querySelector(scope);
      const line = root?.querySelector(crew) ?? null;
      const since = root?.querySelector(hook) ?? null;
      const probe = document.createElement("div");
      probe.style.backgroundColor = "var(--background)";
      document.body.append(probe);
      const ground = getComputedStyle(probe).backgroundColor;
      probe.remove();
      const read = (el: Element | null) => {
        if (!el) return null;
        const range = document.createRange();
        range.selectNodeContents(el);
        const tops = new Set(
          [...range.getClientRects()]
            .filter((x) => x.width > 0)
            .map((x) => Math.round(x.top)),
        );
        const r = range.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return {
          text: squashed(el.textContent ?? ""),
          shown: shown(el),
          lines: tops.size,
          fontSize: Number.parseFloat(cs.fontSize),
          color: cs.color,
          box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
        };
      };
      return {
        line: read(line),
        since: read(since),
        inLine: Boolean(since && line?.contains(since)),
        afterLine: Boolean(
          since &&
            line &&
            line.compareDocumentPosition(since) &
              Node.DOCUMENT_POSITION_FOLLOWING,
        ),
        hooks: since
          ? {
              base: since.getAttribute("data-base"),
              count: since.getAttribute("data-count"),
              total: since.getAttribute("data-total"),
            }
          : null,
        next: squashed(line?.nextElementSibling?.textContent ?? ""),
        ground,
      };
    },
    { scope, crew: first, hook: SINCE },
  );
}

/**
 * F4's assertions on one read. `line` is the first element's words, the crew line's on /read; null
 * on /, where Ha's strip takes the crew line's place and S5 (home-plank.spec.ts) reads its words,
 * lines and size, so only the second line's place under it is read here.
 */
function phoneCaptionTrue(
  r: Awaited<ReturnType<typeof sinceLineRead>>,
  sentence: string,
  hooks: ReturnType<typeof hooksOf> | null,
  where: string,
  line: string | null = CREW_LINE_WORDS,
) {
  if (line !== null)
    expect.soft(r.line?.text, `${CREW_LINE}'s words ${where}`).toBe(line);
  else expect.soft(r.line?.shown, `${STRIP} shown ${where}`).toBe(true);
  expect
    .soft(
      r.since?.text,
      `the crew line's second line ${where} (the element after ${CREW_LINE} reads "${r.next}")`,
    )
    .toBe(sentence);
  if (!r.line || !r.since) return;
  expect
    .soft(
      r.hooks,
      `the second line's data-base, data-count and data-total ${where}`,
    )
    .toEqual(hooks);
  expect.soft(r.since.shown, `the second line shown ${where}`).toBe(true);
  expect
    .soft(r.inLine, `the second line outside ${CREW_LINE} ${where}`)
    .toBe(false);
  expect
    .soft(r.afterLine, `the second line after ${CREW_LINE} in the DOM ${where}`)
    .toBe(true);
  expect
    .soft(
      r.since.box.top >= r.line.box.bottom - 0.5,
      `the second line under the first ${where}: ${r.since.box.top} against ${r.line.box.bottom}`,
    )
    .toBe(true);
  const ground = parseColor(r.ground);
  for (const [name, part] of [
    ...(line === null ? [] : [["the crew line", r.line] as const]),
    ["its second line", r.since] as const,
  ]) {
    expect.soft(part.lines, `${name}'s lines ${where}`).toBe(1);
    expect
      .soft(part.text.length, `${name}'s characters ${where}`)
      .toBeLessThanOrEqual(LINE_CHARS);
    expect.soft(part.fontSize, `${name}'s size ${where}`).toBe(13);
    const ink = parseColor(part.color);
    if (!ink || !ground) continue;
    const bg = composite(ground, [255, 255, 255]);
    expect
      .soft(
        +contrast(composite(ink, bg), bg).toFixed(2),
        `${name}'s contrast ${where} (${part.color} on ${r.ground})`,
      )
      .toBeGreaterThanOrEqual(4.5);
  }
}

test("F4 the phone caption: below 1024 on / (320 x 568, 390 x 664 and 768 x 1024, scripts on and off) under Ha's strip (p[data-plank-strip], in the crew line's place since sprint 118) and on /read (320 x 568, 390 x 844, 1440 x 900, 568 x 320 and 740 x 300, scripts on and off, and in print) under p[data-crew-line], which reads Rebuilt in public by his AI crew, a plank a sprint., a second line of its own after it and under it, decision 2's [data-since], reads Since <date> his AI crew replaced <count> of <total>. (Ha's words, sprint 116's decision 10) (or all <total>) with the oracle's date and count in its words and in data-base, data-count and data-total, the only [data-since] shown; each line one line and at most 51 characters, 13 px, at 4.5:1 or better on the page's ground", async ({
  browser,
}) => {
  test.setTimeout(150_000);
  const since = shipOf().since;
  const sentence = since?.phone ?? "(no sentence by the oracle)";
  const hooks = since ? hooksOf(since) : null;
  for (const scripts of [true, false]) {
    const context = await browser.newContext({
      javaScriptEnabled: scripts,
    });
    if (scripts) await context.addInitScript(refuseWebGl);
    const page = await context.newPage();
    try {
      for (const [width, height] of [
        [320, 568],
        [390, 664],
        [768, 1024],
      ] as const) {
        await page.setViewportSize({ width, height });
        await page.goto("/");
        const where = `on / at ${at(width, height)}, scripts ${scripts ? "on" : "off"}`;
        phoneCaptionTrue(
          await sinceLineRead(page, "main > header", STRIP),
          sentence,
          hooks,
          where,
          null,
        );
        if (hooks)
          oneSinceShown(
            await sinceReads(page),
            "header",
            sentence,
            hooks,
            where,
          );
      }
      // Lens's fix round 2 (sprint 106): the short windows where / hides the line keep it on /read,
      // a document with no first window to save, 568 x 320 and 740 x 300 among them.
      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [1440, 900],
        [568, 320],
        [740, 300],
      ] as const) {
        await page.setViewportSize({ width, height });
        await page.goto("/read");
        for (const media of ["screen", "print"] as const) {
          await page.emulateMedia({ media });
          const where = `on /read at ${at(width, height)}, scripts ${scripts ? "on" : "off"}, ${media}`;
          phoneCaptionTrue(
            await sinceLineRead(page, "main header"),
            sentence,
            hooks,
            where,
          );
          if (hooks)
            oneSinceShown(
              await sinceReads(page),
              "header",
              sentence,
              hooks,
              where,
            );
        }
        await page.emulateMedia({ media: "screen" });
      }
    } finally {
      await context.close();
    }
  }
});

test("F5 the desktop caption: at 1440 x 900, 1366 x 625 and 1024 x 768 (WebGL refused) the key's caption reads, as shown, The Theseus is this site, each plank numbered for its sprint. Since <date> it has replaced <count> of the <total>. (or all <total>) in the wide form and The Theseus is this site. Since … in the column and split forms (since Va, sprint 132: the first sentence His AI crew rebuilds it… leaves), with the oracle's date and count, the second sentence decision 2's [data-since] with the oracle's data-base, data-count and data-total and the only one shown, the wide form's clause in --muted and the since sentence in ink, the paragraph keeping its line count (1, 1 and 3 in the wide, column and split forms since Va; 1, 2 and 5 from sprint 124; 4, 3 and 4 before), the key's last row ending above the band's foot, and the phone's sentence shown nowhere; CLS 0 over load plus 2 s with the model loading by B1.8's read. E5's boxes above the band hold in window.spec.ts as written", async ({
  page,
  browser,
}) => {
  test.setTimeout(120_000);
  await page.context().addInitScript(refuseWebGl);
  const ship = shipOf();
  const desk = ship.since?.desk ?? "(no sentence by the oracle)";
  const phone = ship.since?.phone ?? "(no sentence by the oracle)";
  for (const [width, height] of CAPTION_WINDOWS) {
    const k = at(width, height);
    const where = `at ${k}, WebGL refused`;
    await openHome(page, width, height);
    // Sprint 132 (Va): the caption's words by the band's form (VA8), read as shown.
    const form = await bandForm(page);
    const caption = ship.captionAt(form);
    const key = await shipKeyRead(page, {
      title: caption[0],
      body: caption[1],
      head: KEY_HEAD,
      keel: RULE_ONE,
    });
    const parts = await page.evaluate(
      ({ selector, first, phone, hook }) => {
        const squashed = (t: string) => t.replace(/\s+/g, " ").trim();
        const shown = (el: Element) =>
          el.getClientRects().length > 0 &&
          el.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          });
        const key = document.querySelector(selector);
        // Its words as shown: a clause set display: none for another form drops out (Va).
        const said = (el: Element) => {
          let text = "";
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode())
            if ((node.parentElement?.getClientRects().length ?? 1) > 0)
              text += node.textContent ?? "";
          return squashed(text);
        };
        const deepest = (text: string) =>
          [...(key?.querySelectorAll("*") ?? [])]
            .filter((el) => said(el) === text)
            .at(-1) ?? null;
        const paragraph = [...(key?.querySelectorAll("p") ?? [])][1] ?? null;
        const colour = (el: Element | null) =>
          el ? getComputedStyle(el).color : null;
        // The first sentence's colour: its own element's, or the paragraph's where it is bare text.
        const firstEl = deepest(first) ?? paragraph;
        const range = document.createRange();
        if (paragraph) range.selectNodeContents(paragraph);
        return {
          second: paragraph ? said(paragraph) : null,
          lines: paragraph
            ? new Set(
                [...range.getClientRects()]
                  .filter((x) => x.width > 0)
                  .map((x) => Math.round(x.top)),
              ).size
            : 0,
          firstColour: colour(firstEl),
          // The second sentence's colour: decision 2's element for it, in the key.
          deskColour: colour(key?.querySelector(hook) ?? null),
          phoneShown: [...document.querySelectorAll("body *")]
            .filter((el) => squashed(el.textContent ?? "") === phone)
            .filter(shown).length,
        };
      },
      // Since Va the muted words before the since sentence are the wide form's clause alone.
      { selector: SHIP_KEY, first: CAPTION_WIDE, phone, hook: SINCE },
    );
    if (ship.since)
      oneSinceShown(
        await sinceReads(page),
        "key",
        desk,
        hooksOf(ship.since),
        where,
      );
    expect
      .soft(key.title?.text, `the caption's title ${where} (${form})`)
      .toBe(caption[0]);
    expect
      .soft(parts.second, `the caption's second paragraph ${where} (${form})`)
      .toBe(caption[1]);
    // Sprint 132 (Va): only the wide form keeps muted words before the since sentence.
    if (form === "wide")
      expect
        .soft(parts.firstColour, `the wide form's clause in --muted ${where}`)
        .toBe(key.tokens.muted);
    expect
      .soft(parts.deskColour, `"${desk}" in ink ${where}`)
      .toBe(key.tokens.ink);
    expect
      .soft(parts.lines, `the caption's second paragraph's lines ${where}`)
      .toBe(CAPTION_LINES[k]);
    expect
      .soft(parts.phoneShown, `the phone's sentence shown ${where}`)
      .toBe(0);
    const foot = await keyFoot(page);
    expect
      .soft(
        foot.week !== null &&
          foot.band !== null &&
          foot.week <= foot.band + 0.5,
        `the key's last row ends above the band's foot ${where}: ${JSON.stringify(foot)}`,
      )
      .toBe(true);
  }
  for (const [width, height] of CAPTION_WINDOWS) {
    const context = await browser.newContext({ viewport: { width, height } });
    const cold = await context.newPage();
    try {
      await watchLayoutShift(cold);
      await cold.goto("/");
      await cold.evaluate(() => new Promise((done) => setTimeout(done, 2000)));
      const cls = await cold.evaluate(
        () => (window as Window & { __cls?: number }).__cls ?? -1,
      );
      expect
        .soft(
          cls,
          `CLS over load plus 2 s at ${at(width, height)}, the model loading`,
        )
        .toBe(0);
    } finally {
      await context.close();
    }
  }
});

/** F6's fixtures: merges since the base, and whether the newest of them is undated. */
const SINCE_FIXTURES = [
  { n: 1, undated: false, pencil: false },
  { n: 18, undated: false, pencil: false },
  { n: 22, undated: false, pencil: false },
  { n: 30, undated: false, pencil: false },
  { n: 18, undated: true, pencil: false },
  // Decision 3 (.crew/sprint/106/decisions.md): live, with the next sprint in pencil on a seat the
  // base's week holds, the count leaves that plank out and the total stays the hull's 22, so it
  // reads "21 of the 22", where the contract's caption aboard would have read "all 21".
  { n: 22, undated: false, pencil: true },
] as const;

test.describe("on records shaped for the base", () => {
  test.skip(Boolean(process.env.PLAYWRIGHT_BASE_URL), FIXTURES_NEED_BUILD);

  test("F6 the oracle holds over fixtures: on sites in the feed's down state whose records put 1, 18, 22 and 30 merges in the base's week (the key's newest row, the older merges two and three weeks back, so it folds to Since, none merged and Before), and 18 with the newest undated, and 22 live with the next sprint in pencil (decision 3: the total the hull's 22 seats, so 21 of the 22), at 1440 x 900 the caption's second sentence and at 390 x 664 the crew line's second line read the oracle's date and count (1 of the 22, 18 of the 22, all 22, all 22, 18 of the 22 counting the undated merge by Fa's amendment, and 21 of the 22 under the pencil); the rows' data-aboard from the newest to the base's row (the oldest neither Before nor none merged) sum to the sentence's count, and the rows are the oracle's", async ({
    browser,
    crew,
  }) => {
    test.setTimeout(420_000);
    for (const { n, undated, pencil } of SINCE_FIXTURES) {
      const name = `since-${n}${undated ? "-undated" : ""}${pencil ? "-pencil" : ""}`;
      const { dir, retros } = recordsSince(n, undated);
      const where = `on the ${n}-since records${undated ? ", the newest undated" : ""}${pencil ? `, live with ${NEXT_SPRINT} in pencil` : ""}`;
      const site = await crew.site(
        name,
        pencil
          ? { fixture: "live", patch: { current: { sprint: NEXT_SPRINT } } }
          : { status: 500 },
        false,
        dir,
      );
      if (pencil) {
        const live = await untilHome(site.baseURL, "live", STATE_WAIT);
        expect(live.seen, `/'s state ${where}`).toBe("live");
      }
      const last = pencil
        ? (crew.feed.body(name).last as Record<string, unknown> | null)
        : null;
      const ship: Ship = pencil
        ? shipOf(
            retros,
            last &&
              typeof last.sprint === "number" &&
              typeof last.mergedAt === "string"
              ? { sprint: last.sprint, mergedAt: last.mergedAt }
              : null,
            { sprint: NEXT_SPRINT, live: true },
          )
        : shipOf(retros);
      const since = ship.since;
      expect(since, `the oracle's sentence ${where}`).not.toBeNull();
      if (!since) continue;
      if (pencil)
        expect
          .soft(since.tally, `the oracle's tally ${where} (decision 3)`)
          .toBe(`${since.count} of the 22`);
      // Down is the build's own state too, so wait for the records' change: the rows the oracle draws.
      const want = ship.rows
        .map((r) => new Date(r.from).toISOString().slice(0, 10))
        .join(",");
      const t = Date.now();
      let seen = "";
      while (Date.now() - t < STATE_WAIT) {
        const html = await fetch(`${site.baseURL}/`)
          .then((r) => r.text())
          .catch(() => "");
        seen = [...html.matchAll(/data-from="([\d-]+)"/g)]
          .map((m) => m[1])
          .join(",");
        if (seen === want) break;
        await new Promise((done) => setTimeout(done, 1000));
      }
      note(test.info(), name, `rows ${seen} after ${Date.now() - t} ms`);
      expect(seen, `the rows' Mondays served ${where}`).toBe(want);
      const context = await browser.newContext();
      await context.addInitScript(refuseWebGl);
      const page = await context.newPage();
      try {
        await openHome(page, 1440, 900, site.baseURL);
        // Sprint 132 (Va): the caption's words by the band's form (VA8).
        const caption = ship.captionAt(await bandForm(page));
        const key = await shipKeyRead(page, {
          title: caption[0],
          body: caption[1],
          head: KEY_HEAD,
          keel: RULE_ONE,
        });
        const second = await page.evaluate((selector) => {
          const p = [
            ...(document.querySelector(selector)?.querySelectorAll("p") ?? []),
          ][1];
          return (p?.textContent ?? "").replace(/\s+/g, " ").trim();
        }, SHIP_KEY);
        expect
          .soft(second, `the caption's second paragraph ${where} at 1440 x 900`)
          .toBe(caption[1]);
        expect
          .soft(
            key.rows.map((r) => r.text),
            `the key's rows ${where}, by the oracle`,
          )
          .toEqual(ship.rows.map((r) => r.text));
        // The rule in the page's own terms: its rows' A from the newest to its base's row.
        let base = -1;
        for (const [i, row] of key.rows.entries())
          if (!(row.text ?? "").startsWith("Before ") && Number(row.merged) > 0)
            base = i;
        const sum = key.rows
          .slice(0, base + 1)
          .reduce((s, r) => s + Number(r.aboard), 0);
        const said = /replaced (?:all (\d+)|(\d+) of the \d+)\./.exec(second);
        expect
          .soft(
            Number(said?.[1] ?? said?.[2] ?? Number.NaN),
            `the sentence's count ${where} against the page's rows' A to its base's row (${sum})`,
          )
          .toBe(sum);
        expect
          .soft(sum, `the page's rows' A to its base's row ${where}`)
          .toBe(since.count);
        if (since.count === since.total)
          expect
            .soft(
              second.includes(`all ${since.total}`),
              `"all ${since.total}" ${where}`,
            )
            .toBe(true);
        // Decision 2's hooks say the same: the base Monday, the count and the total.
        oneSinceShown(
          await sinceReads(page),
          "key",
          since.desk,
          hooksOf(since),
          `${where} at 1440 x 900`,
        );
        await openHome(page, 390, 664, site.baseURL);
        const line = await sinceLineRead(page, "main > header", STRIP);
        expect
          .soft(
            line.since?.text,
            `the strip's second line ${where} at 390 x 664 (after the strip: "${line.next}")`,
          )
          .toBe(since.phone);
        oneSinceShown(
          await sinceReads(page),
          "header",
          since.phone,
          hooksOf(since),
          `${where} at 390 x 664`,
        );
      } finally {
        await context.close();
      }
    }
  });
});

test("F7 same order, same tree: at 390 x 664 and 320 x 568 (and 1440 x 900 for the Tab stops), main's children are main's, in its order; the h1, headline, lead and three contact links are descendants of main > header (e2e/first-screen.ts's read, the file as sprint 124 leaves it, its HEIGHTS row for 1440 x 900 re-read); in the accessibility tree the name, the headline, the plank's strip (the crew line's place since sprint 118) and the since line, the phone's door (since sprint 120), the contact links, then Read as page and the Motion group, in that order, with nothing from the band (every text in [data-plan] and [data-model] under aria-hidden); and `/` has as many Tab stops besides the notes as on the base", async ({
  page,
}) => {
  test.setTimeout(120_000);
  expect
    .soft(
      createHash("sha256")
        .update(readFileSync(join(process.cwd(), "e2e", "first-screen.ts")))
        .digest("hex"),
      "e2e/first-screen.ts's sha256, as sprint 124 leaves it",
    )
    .toBe(FIRST_SCREEN_SHA256);
  const sentence = shipOf().since?.phone ?? "(no sentence by the oracle)";
  for (const [width, height] of [
    [390, 664],
    [320, 568],
    [1440, 900],
  ] as const) {
    const k = at(width, height);
    await openHome(page, width, height);
    // The motion buttons arrive with scripts, and are Tab stops once they have.
    await motionReady(page);
    const read = await page.evaluate(() => {
      const sig = (el: Element) =>
        el.tagName.toLowerCase() +
        [...el.attributes]
          .filter(
            (a) =>
              a.name.startsWith("data-plan") ||
              a.name === "data-model" ||
              a.name === "data-foot" ||
              a.name === "data-particulars" ||
              a.name === "data-key-plan" ||
              a.name === "data-foot-record" ||
              a.name === "data-ship-key",
          )
          .map((a) => `[${a.name}]`)
          .join("");
      const main = document.querySelector("main");
      const stops = [
        ...document.querySelectorAll(
          "a[href], button, input, select, textarea, [tabindex]",
        ),
      ].filter(
        (el) =>
          (el as HTMLElement).tabIndex >= 0 &&
          !(el as HTMLButtonElement).disabled &&
          !el.hasAttribute("data-note") &&
          el.getClientRects().length > 0 &&
          el.checkVisibility({ visibilityProperty: true }),
      );
      const exposed = [
        ...document.querySelectorAll(
          "main > [data-plan] *, main > [data-model] *",
        ),
      ].filter(
        (el) =>
          [...el.childNodes].some(
            (n) =>
              n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim(),
          ) && !el.closest('[aria-hidden="true"]'),
      );
      return {
        main: [...(main?.children ?? [])].map(sig),
        stops: stops.length,
        exposed: exposed.map((el) => (el.textContent ?? "").trim()).slice(0, 5),
      };
    });
    expect
      .soft(
        read.stops,
        `Tab stops on / besides the notes at ${k}, as on the base`,
      )
      .toBe(STOPS_LESS_NOTES[k]);
    if (width >= 768) continue;
    expect
      .soft(read.main, `main's children in order at ${k}`)
      .toEqual(MAIN_CHILDREN);
    expect
      .soft(
        read.exposed,
        `text in the band not hidden from assistive tech at ${k}`,
      )
      .toEqual([]);
    const found = await firstScreen(page);
    expect
      .soft(
        found.items.filter(({ box }) => box === null).map(({ what }) => what),
        `the facts and contact links not found in main > header at ${k}`,
      )
      .toEqual([]);
    const tree = await page.locator("main").ariaSnapshot();
    const lines = tree.split("\n");
    const index = (what: string, test: (line: string) => boolean) => ({
      what,
      at: lines.findIndex(test),
    });
    const email = profile.links.find((l) => l.href.startsWith("mailto:"));
    const order = [
      index("the h1", (l) => l.includes(`heading "${profile.name}"`)),
      index("the headline", (l) => l.includes(profile.headline)),
      // Since Ha (sprint 118) the plank's strip in the crew line's place: its first line's words.
      index("the plank's strip", (l) => l.includes(STRIP_FIRST)),
      index("its second line", (l) => l.includes(sentence)),
      // Sprint 120 (Hb2): the phone's door, after the strip and before the contact links (rule 4).
      index("the door", (l) => /link "Open \d+"/.test(l)),
      index("Case studies", (l) => l.includes('link "Case studies"')),
      index(`${email?.label}`, (l) => l.includes(`link "${email?.label}"`)),
      index("Read as page", (l) => l.includes('link "Read as page"')),
      index("the Motion group", (l) => /group "Motion"/.test(l)),
    ];
    expect
      .soft(
        order.filter((o) => o.at < 0).map((o) => o.what),
        `parts missing from main's accessibility tree at ${k}`,
      )
      .toEqual([]);
    expect
      .soft(
        order.filter((o) => o.at >= 0).map((o) => o.what),
        `main's accessibility tree in reading order at ${k}`,
      )
      .toEqual(
        order
          .filter((o) => o.at >= 0)
          .sort((a, b) => a.at - b.at)
          .map((o) => o.what),
      );
  }
});

test("F8 it costs nothing new: at every window F1 names, the default server, axe is clean (WCAG 2.2 AA and best practice) in Full with the model at rest; at 390 x 664 and 320 x 568, CLS 0 over load plus 2 s with the model loading (B1.8's read), and the LCP element is text in main > header, not the drawing or the canvas (4x CPU). B2.10's script bytes, E23's markup weight, B3.6's draws and the chunk's cap hold in their own specs as written", async ({
  browser,
}) => {
  test.setTimeout(360_000);
  for (const [width, height] of F1_WINDOWS) {
    const k = at(width, height);
    const run = await openModel(browser, { width, height });
    try {
      await run.goto("/");
      await run.waitFor(REST).catch(() => undefined);
      const results = await new AxeBuilder({ page: run.page })
        .withTags(AXE_TAGS)
        .analyze();
      expect
        .soft(
          results.violations.map(
            (v) =>
              `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
          ),
          `axe violations on / at ${k}, Full at rest`,
        )
        .toEqual([]);
    } finally {
      await run.close();
    }
  }
  for (const [width, height] of [
    [390, 664],
    [320, 568],
  ] as const) {
    const k = at(width, height);
    const shifts = await browser.newContext({ viewport: { width, height } });
    try {
      const page = await shifts.newPage();
      await watchLayoutShift(page);
      await page.goto("/");
      await page.evaluate(() => new Promise((done) => setTimeout(done, 2000)));
      expect
        .soft(
          await page.evaluate(
            () => (window as Window & { __cls?: number }).__cls ?? -1,
          ),
          `CLS over load plus 2 s at ${k}, the model loading`,
        )
        .toBe(0);
    } finally {
      await shifts.close();
    }
    const paint = await browser.newContext({ viewport: { width, height } });
    try {
      const page = await paint.newPage();
      const lcp = await measureLcp(page, "/");
      expect.soft(lcp, `an LCP entry at ${k}`).not.toBeNull();
      expect
        .soft(
          lcp?.inHeader === true &&
            !lcp.inPlan &&
            lcp.url === "" &&
            !["canvas", "svg", "img"].includes(lcp.tag) &&
            lcp.text.length > 0,
          `the LCP element text in main > header at ${k}: ${JSON.stringify(lcp)}`,
        )
        .toBe(true);
    } finally {
      await paint.close();
    }
  }
});
