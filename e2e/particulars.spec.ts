import AxeBuilder from "@axe-core/playwright";
import { type Browser, expect, type Page } from "@playwright/test";
import { profile } from "../content/profile";
import { caseStudies } from "../content/work";
import { expected } from "./crew";
import {
  type Crew,
  crewOf,
  STATE_WAIT,
  crewTest as test,
  untilHome,
  untilState,
} from "./crew-feed";
import {
  countLine,
  FOOT_RECORD,
  firstScreen,
  footRecord,
  insideViewport,
} from "./first-screen";
import {
  horizontalOverflow,
  installRgba,
  MOTION,
  measureLcp,
  motionReady,
  SCHEMES,
  watchLayoutShift,
} from "./helpers";
import { layerFor } from "./live-layer";
import { FIRST, pause, REST, whole } from "./model";
import {
  calloutsOf,
  LEADS,
  otherCase,
  PARTICULARS,
  particularsOf,
  SOURCE_COMPANY,
  SOURCE_SUMMARY,
  showsPhrase,
} from "./particulars";
import { decodePng } from "./pixels";
import { bioParts, MERGED } from "./retros";
import { openModel, refuseWebGl } from "./webgl";

// Sprint 39, Pa: the table of principal particulars on `/`'s first screen (.crew/sprint/39/
// contract.md, P1 to P7), written before the build and before Iris's placement call, so no check
// depends on where the block sits: each reads `dl[data-particulars]` wherever it is. The oracle is
// e2e/particulars.ts, the contract's data rules in its own lines over content/profile.ts. The feed
// states come from B4.22's harness (e2e/crew-feed.ts), the first screen from B1.1's reads
// (e2e/first-screen.ts), the settle from B3's wait (e2e/model.ts) and LCP from B1.9's measurement
// (e2e/helpers.ts). The 2D reads refuse WebGL (sprint 25: the model's data-state restyles the
// drawing from 1024 px); P4's second half, P5's motion and P6 run the model.
//
// Sprint 88, Gb: the key plan of Ruslan's five systems (.crew/sprint/88/contract.md, G9 to G15). The
// suite holds at 496 tests, so each G lives in the P test it rewrites: P1 keeps the dl's verbatim
// rows (it stays in the HTML, shown only from 1024 to 1279 under 720 tall) and adds G9; P3 to P7
// move onto the key plan, P3's default pass adds G10 and G11, P5 and P7 G14, and P7 G12. The dl's
// "inert" clause stays in P7. The key plan's oracle is the contract's callouts table in
// e2e/particulars.ts over content/work.ts, and each silhouette's stages are read off its own
// /work/<slug> plate.

const BLOCK = "dl[data-particulars]";
/** The key plan (G9's markup) and its parts. */
const KEY_PLAN = "[data-key-plan]";
const SYSTEM_ROW = `${KEY_PLAN} li[data-system]`;
/** The sticky bar, as T41b reads it (e2e/bar-landing.spec.ts). */
const BAR = 'header:has(nav[aria-label="Main"])';
/** The contract's margin above the fold at the phone windows (W8's, G11). */
const FOLD_MARGIN = 8;
/** G10: the corner's windows, the laptops then the tablets and tall windows. */
const CORNER = [
  [1440, 900],
  [1280, 680],
  [1280, 720],
  [1280, 800],
  [1366, 625],
  [1440, 700],
  [1440, 790],
  [1470, 840],
  [1512, 865],
  [1536, 715],
  [1920, 950],
  [1024, 768],
  [1100, 900],
  [1180, 740],
  [1024, 1000],
] as const;
/** G11: the windows where it follows the contact links. */
const AFTER_LINKS = [
  [320, 568],
  [390, 844],
  [768, 900],
  [1024, 640],
  [1056, 630],
] as const;
/**
 * G11: the windows that held the particulars, which held the Leads row and the first row; since
 * sprint 96 his notes hold that place there ([data-notes], above the contact links).
 */
const FIRST_ROWS = [
  [390, 664],
  [393, 659],
  [412, 780],
  [430, 746],
  [390, 844],
] as const;
/**
 * G11: main's dl at 1024 x 640, where it still stands beside the drawing: [left, top, right,
 * bottom], read on the sprint branch's d3dca7e (main's product) with WebGL refused.
 */
// Sprint 92 (Ua): the dl stays beside the name at 1024 x 640 (.crew/sprint/92/decisions.md), its
// box re-read by G11 on forge/92 at 27a4401; main's was [689.125, 119.641, 979, 296.016].
const DL_1024_640 = [665, 84.766, 983, 297.75];
const REVISIONS = 'section[aria-labelledby="revisions"]';
/** The drawing's lettering, HTML spans over its SVG (.crew/sprint/39/decisions.md, 5). */
const LETTERING = "[data-plan] .plan-view > span";
const AXE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];
const SIZES = [
  [1440, 900],
  [390, 844],
] as const;
/** What the rule gives for the owner's summary: the rows P1 expects on the page. */
const WANT = particularsOf(SOURCE_SUMMARY ?? "");
const [BIO_1 = "", BIO_2 = ""] = bioParts(profile.bio);
const TITLE_BIO = `${BIO_1} ${BIO_2}`;

test.beforeEach(async ({ context }) => {
  await context.addInitScript(installRgba);
});

/** `/` (or `base`'s) at a size, WebGL refused unless `webgl`, with the web fonts in. */
async function openHome(page: Page, width: number, height: number, base = "") {
  await page.setViewportSize({ width, height });
  const response = await page.goto(`${base}/`);
  expect(response?.status(), `status of ${base}/ at ${width}`).toBe(200);
  await page.evaluate(() => document.fonts.ready);
}

/** A context with scripts off, at a size. */
async function bare(browser: Browser, width: number, height: number) {
  const context = await browser.newContext({
    baseURL: test.info().project.use.baseURL,
    javaScriptEnabled: false,
    viewport: { width, height },
  });
  return { context, page: await context.newPage() };
}

/**
 * The block as the DOM has it: how many, where it sits against the markup rule, its rows (each
 * dt's words, its dd's words and the dd's words as shown, text-transform applied), anything
 * focusable inside, and its outerHTML's bytes.
 */
function readBlock(page: Page) {
  return page.evaluate(
    ({ block, revisions }) => {
      const squash = (text: string) => text.replace(/\s+/g, " ").trim();
      const all = [...document.querySelectorAll(block)];
      const dl = all[0] ?? null;
      const h1 = document.querySelector("main h1");
      const rev = document.querySelector(revisions);
      const problems: string[] = [];
      const rows: { term: string; phrase: string; shown: string }[] = [];
      const row = (dt: Element, dd: Element) =>
        rows.push({
          term: squash(dt.textContent ?? ""),
          phrase: squash(dd.textContent ?? ""),
          shown: squash((dd as HTMLElement).innerText ?? ""),
        });
      const kids = [...(dl?.children ?? [])];
      for (let i = 0; i < kids.length; i++) {
        const kid = kids[i] as Element;
        if (kid.tagName === "DIV") {
          const inner = [...kid.children].map((c) => c.tagName);
          if (inner.join(" ") === "DT DD")
            row(kid.children[0] as Element, kid.children[1] as Element);
          else problems.push(`a div holding ${inner.join(" ") || "nothing"}`);
        } else if (kid.tagName === "DT" && kids[i + 1]?.tagName === "DD") {
          row(kid, kids[i + 1] as Element);
          i++;
        } else problems.push(`a ${kid.tagName.toLowerCase()} out of turn`);
      }
      const focusable = dl
        ? [
            dl,
            ...dl.querySelectorAll(
              "a, button, input, select, textarea, summary, iframe, [tabindex], [contenteditable]:not([contenteditable='false'])",
            ),
          ]
            .filter(
              (el) =>
                el !== dl ||
                dl.matches(
                  "[tabindex], [contenteditable]:not([contenteditable='false'])",
                ),
            )
            .map(
              (el) =>
                `<${el.tagName.toLowerCase()}> "${squash(el.textContent ?? "").slice(0, 30)}"`,
            )
        : [];
      return {
        count: all.length,
        inMain: all.filter((el) => el.closest("main")).length,
        afterH1: Boolean(
          dl &&
            h1 &&
            !h1.contains(dl) &&
            h1.compareDocumentPosition(dl) & Node.DOCUMENT_POSITION_FOLLOWING,
        ),
        beforeRevisions: Boolean(
          dl &&
            rev &&
            rev.compareDocumentPosition(dl) & Node.DOCUMENT_POSITION_PRECEDING,
        ),
        inPlan: Boolean(dl?.closest("[data-plan]")),
        hiddenBy:
          dl?.closest('[aria-hidden]:not([aria-hidden="false"])')?.tagName ??
          null,
        inSection: Boolean(dl?.closest("section")),
        problems,
        rows,
        focusable,
        bytes: dl ? new TextEncoder().encode(dl.outerHTML).length : 0,
      };
    },
    { block: BLOCK, revisions: REVISIONS },
  );
}

/** The key plan's box, from the viewport's top left; null without one. */
function blockBox(page: Page) {
  return page.evaluate((block) => {
    const el = document.querySelector(block);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  }, KEY_PLAN);
}

/** Asserts the markup rule and the rows on one read, `where` naming it. */
function expectBlock(
  read: Awaited<ReturnType<typeof readBlock>>,
  where: string,
) {
  expect(read.count, `${BLOCK} on / ${where}`).toBe(1);
  expect.soft(read.inMain, `${BLOCK} inside main ${where}`).toBe(1);
  expect.soft(read.afterH1, `after the h1 in DOM order ${where}`).toBe(true);
  expect
    .soft(read.beforeRevisions, `before ${REVISIONS} in DOM order ${where}`)
    .toBe(true);
  expect.soft(read.inPlan, `inside [data-plan] ${where}`).toBe(false);
  expect
    .soft(read.hiddenBy, `inside an aria-hidden subtree ${where}`)
    .toBeNull();
  expect.soft(read.inSection, `inside a section ${where}`).toBe(false);
  expect
    .soft(read.problems, `children that aren't a dt then its dd ${where}`)
    .toEqual([]);
  expect.soft(read.focusable, `focusable inside ${where}`).toEqual([]);
  expect
    .soft(
      read.rows.map((r) => r.term),
      `the terms, in order ${where}`,
    )
    .toEqual((WANT ?? []).map((r) => r.term));
  for (const [i, want] of (WANT ?? []).entries()) {
    const got = read.rows[i];
    expect
      .soft(
        Boolean(got && showsPhrase(got.phrase, want.phrase)),
        `${want.term}'s dd reads "${want.phrase}", only its first letter's case open: "${got?.phrase}" ${where}`,
      )
      .toBe(true);
    expect
      .soft(
        Boolean(got && showsPhrase(got.shown, want.phrase)),
        `${want.term}'s dd shows "${want.phrase}" as rendered (text-transform applied): "${got?.shown}" ${where}`,
      )
      .toBe(true);
  }
  expect
    .soft(read.bytes, `the block's outerHTML in bytes ${where}`)
    .toBeLessThanOrEqual(2_048);
}

/**
 * G9's read of the key plan, from the DOM alone (no boxes), so it reads the page with scripts on
 * or off and GET /'s HTML parsed (`html`) the same way: where it sits, what it holds, each system
 * row's links, silhouette stages and callouts, its exposed text and its outerHTML's bytes.
 */
function readKeyPlan(page: Page, html: string | null = null) {
  return page.evaluate(
    ({ html, keyPlan, revisions }) => {
      const doc = html
        ? new DOMParser().parseFromString(html, "text/html")
        : document;
      const squash = (text: string) => text.replace(/\s+/g, " ").trim();
      const all = [...doc.querySelectorAll(keyPlan)];
      const plan = all[0] ?? null;
      const header = doc.querySelector("main > header");
      const rev = doc.querySelector(revisions);
      const follows = (a: Element | null, b: Element | null) =>
        Boolean(
          a &&
            b &&
            !a.contains(b) &&
            a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING,
        );
      const leads = [...(plan?.querySelectorAll("[data-leads]") ?? [])];
      const ols = [...(plan?.querySelectorAll("ol") ?? [])];
      const ol = ols[0] ?? null;
      // Text a reader is given: not in an aria-hidden or hidden subtree.
      let exposed = "";
      if (plan) {
        const walker = doc.createTreeWalker(plan, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (
            n.parentElement?.closest(
              '[aria-hidden="true"], [hidden], template, script, style',
            )
          )
            continue;
          exposed += n.textContent ?? "";
        }
      }
      return {
        count: all.length,
        inMain: all.filter((el) => el.closest("main")).length,
        afterHeader: follows(header, plan),
        beforeRevisions: follows(plan, rev),
        inPlan: Boolean(plan?.closest("[data-plan]")),
        forbidden: [
          ...(plan?.querySelectorAll(
            'section, figure, nav, h1, h2, h3, h4, h5, h6, [role="heading"]',
          ) ?? []),
        ].map((el) => el.tagName.toLowerCase()),
        leads: leads.map((el) => squash(el.textContent ?? "")),
        leadsFirst: Boolean(leads[0] && follows(leads[0], ol)),
        ols: ols.length,
        items: [...(ol?.children ?? [])].map(
          (li) =>
            `<${li.tagName.toLowerCase()}${li.hasAttribute("data-system") ? ` data-system="${li.getAttribute("data-system")}"` : ""}>`,
        ),
        rows: [...(ol?.querySelectorAll(":scope > li[data-system]") ?? [])].map(
          (li) => ({
            slug: li.getAttribute("data-system") ?? "",
            // Sprint 96 (Ja, .crew/sprint/96/decisions.md): a row's note is J's, left out here.
            links: [...li.querySelectorAll("a:not([data-note])")].map((a) => ({
              href: a.getAttribute("href"),
              text: squash(a.textContent ?? ""),
            })),
            silhouettes: [...li.querySelectorAll("svg")]
              .filter((svg) => svg.closest('[aria-hidden="true"]'))
              .map((svg) =>
                [...svg.querySelectorAll("[data-stage]")].map(
                  (s) =>
                    `${s.getAttribute("data-kind")}${s.hasAttribute("data-valve") ? " valve" : ""}`,
                ),
              ),
            exposedSvgs: [...li.querySelectorAll("svg")].filter(
              (svg) => !svg.closest('[aria-hidden="true"]'),
            ).length,
            callouts: [...li.querySelectorAll("[data-callout]")].map((c) => ({
              index: c.getAttribute("data-callout"),
              text: squash(c.textContent ?? ""),
            })),
          }),
        ),
        exposed: squash(exposed),
        bytes: plan ? new TextEncoder().encode(plan.outerHTML).length : 0,
      };
    },
    { html, keyPlan: KEY_PLAN, revisions: REVISIONS },
  );
}

/** G9's oracle: each study's stages on its own /work/<slug> plate, "kind" or "kind valve". */
type Stages = Record<string, string[]>;

/** Asserts G9's rules on one read of the key plan, `where` naming it. */
function expectKeyPlan(
  read: Awaited<ReturnType<typeof readKeyPlan>>,
  stages: Stages,
  where: string,
) {
  const g9 = `G9 ${where}:`;
  // Soft, so P1's dl reads still run where the key plan is missing.
  expect.soft(read.count, `${g9} ${KEY_PLAN} on /`).toBe(1);
  if (read.count !== 1) return;
  expect.soft(read.inMain, `${g9} inside main`).toBe(1);
  expect
    .soft(read.afterHeader, `${g9} after main > header in DOM order`)
    .toBe(true);
  expect
    .soft(read.beforeRevisions, `${g9} before ${REVISIONS} in DOM order`)
    .toBe(true);
  expect.soft(read.inPlan, `${g9} inside [data-plan]`).toBe(false);
  expect
    .soft(read.forbidden, `${g9} a section, figure, nav or heading inside`)
    .toEqual([]);
  const leads = WANT?.find((row) => row.term === LEADS) ?? null;
  expect.soft(read.leads.length, `${g9} [data-leads] rows`).toBe(leads ? 1 : 0);
  if (leads) {
    const [text = ""] = read.leads;
    const rest = text.startsWith(LEADS) ? text.slice(LEADS.length) : null;
    const phrase = [leads.phrase, otherCase(leads.phrase)].find((p) =>
      rest?.endsWith(p),
    );
    expect
      .soft(
        Boolean(
          rest !== null &&
            phrase &&
            /^\W*$/.test(rest.slice(0, rest.length - phrase.length)),
        ),
        `${g9} the Leads row reads "${LEADS}", then "${leads.phrase}": "${text}"`,
      )
      .toBe(true);
    expect
      .soft(read.leadsFirst, `${g9} the Leads row before the ol`)
      .toBe(true);
  }
  expect.soft(read.ols, `${g9} ol in it`).toBe(1);
  expect
    .soft(read.items, `${g9} the ol's children, one li[data-system] a study`)
    .toEqual(caseStudies.map((s) => `<li data-system="${s.slug}">`));
  const residue = [leads?.phrase ?? "", leads ? otherCase(leads.phrase) : ""];
  for (const study of caseStudies) {
    const row = read.rows.find((r) => r.slug === study.slug);
    const at = `${g9} ${study.slug}'s row`;
    expect.soft(row, `${at} on the page`).toBeDefined();
    if (!row) continue;
    expect
      .soft(
        row.links,
        `${at}: exactly one link, to its study, its title verbatim`,
      )
      .toEqual([{ href: `/work/${study.slug}`, text: study.title }]);
    expect
      .soft(
        row.silhouettes,
        `${at}: one aria-hidden svg, its [data-stage]s the plate's`,
      )
      .toEqual([stages[study.slug] ?? ["(no plate read)"]]);
    expect.soft(row.exposedSvgs, `${at}: svgs not aria-hidden`).toBe(0);
    const want = calloutsOf(study);
    expect
      .soft(
        row.callouts.map((c) => c.index),
        `${at}: its callouts' data-callout, the table's in order`,
      )
      .toEqual(want.map((c) => String(c.index)));
    for (const [i, c] of want.entries()) {
      const got = row.callouts[i]?.text ?? "";
      expect
        .soft(
          got.includes(c.value) && got.includes(c.label),
          `${at}: callout ${c.index} shows "${c.value}" and "${c.label}" verbatim: "${got}"`,
        )
        .toBe(true);
      residue.push(c.value, c.label);
    }
    residue.push(study.title);
  }
  // The crew's words carry no digit: take away the owner's, and none is left.
  let left = read.exposed;
  for (const words of residue
    .filter(Boolean)
    .sort((a, b) => b.length - a.length))
    left = left.split(words).join(" ");
  expect
    .soft(
      left.match(/\d/g) ?? [],
      `${g9} digits in the exposed text less the titles, callouts and Leads phrase: "${left.replace(/\s+/g, " ").trim()}"`,
    )
    .toEqual([]);
  expect
    .soft(read.bytes, `${g9} the block's outerHTML in bytes`)
    .toBeLessThanOrEqual(8_192);
}

/** Each study's stages as its /work/<slug> plate draws them, read with scripts off. */
async function plateStages(browser: Browser): Promise<Stages> {
  const off = await bare(browser, 1440, 900);
  const out: Stages = {};
  for (const study of caseStudies) {
    const response = await off.page.goto(`/work/${study.slug}`);
    expect
      .soft(response?.status(), `G9 /work/${study.slug}'s status`)
      .toBe(200);
    out[study.slug] = await off.page.evaluate(() =>
      [...document.querySelectorAll("main li.flow-stage[data-kind]")].map(
        (s) =>
          `${s.getAttribute("data-kind")}${s.hasAttribute("data-valve") ? " valve" : ""}`,
      ),
    );
    expect
      .soft(out[study.slug]?.length, `G9 /work/${study.slug}'s stages`)
      .toBeGreaterThan(0);
  }
  await off.context.close();
  return out;
}

test("P1 server-rendered, verbatim: with scripts on and off at 1440 and 390, / has one dl[data-particulars] in main after the h1 and before the revision block, outside [data-plan], aria-hidden and any section, each row a dt then its dd, nothing focusable; its rows the rule's four for the real profile, terms exact and phrases verbatim; the phrases inside it in GET /'s HTML; its outerHTML at most 2,048 B. G9: with scripts on and off and in GET /'s HTML, one [data-key-plan] after main > header and before the revisions, with no section, figure, nav or heading; the Leads row by the rule, then one ol of li[data-system] in content order, each with one link to /work/<slug> reading its title (its note, J's since sprint 96, left out), one aria-hidden svg whose [data-stage]s match its plate's stages in number, order, kind and valve, and the contract's callouts verbatim; no digit left in its exposed text but the owner's; its outerHTML at most 8,192 B", async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(150_000);
  const stages = await plateStages(browser);
  expect(
    SOURCE_SUMMARY,
    `the summary of the role at ${SOURCE_COMPANY}`,
  ).not.toBeNull();
  await page.context().addInitScript(refuseWebGl);
  for (const [width, height] of SIZES) {
    await openHome(page, width, height);
    const on = await readBlock(page);
    const keyOn = await readKeyPlan(page);
    const off = await bare(browser, width, height);
    const response = await off.page.goto("/");
    expect(response?.status(), `status of / with scripts off at ${width}`).toBe(
      200,
    );
    const read = await readBlock(off.page);
    const keyOff = await readKeyPlan(off.page);
    await off.context.close();
    expectKeyPlan(keyOn, stages, `with scripts on at ${width} x ${height}`);
    expectKeyPlan(keyOff, stages, `with scripts off at ${width} x ${height}`);
    if (WANT === null) {
      // The summary holds fewer than two phrases: no block at all.
      expect.soft(on.count, `${BLOCK} with fewer than two phrases`).toBe(0);
      expect
        .soft(read.count, `${BLOCK} with fewer than two phrases, scripts off`)
        .toBe(0);
      continue;
    }
    expectBlock(on, `with scripts on at ${width} x ${height}`);
    expectBlock(read, `with scripts off at ${width} x ${height}`);
  }
  const html = await (await request.get("/")).text();
  expectKeyPlan(await readKeyPlan(page, html), stages, "in GET /'s HTML");
  const open = html.match(/<dl\b[^>]*\sdata-particulars(?:=|\s|\/?>)[^>]*>/);
  const start = open?.index ?? -1;
  const blockHtml =
    start === -1 ? "" : html.slice(start, html.indexOf("</dl>", start));
  expect(blockHtml, `a <dl data-particulars> in GET /'s HTML`).not.toBe("");
  for (const { term, phrase } of WANT ?? []) {
    expect
      .soft(
        blockHtml.includes(phrase) || blockHtml.includes(otherCase(phrase)),
        `${term}'s "${phrase}" inside the dl in GET /'s HTML`,
      )
      .toBe(true);
  }
});

/** P2's fixtures, from the contract's words: each a summary and the terms the rule shows for it. */
function ruleCases(): [string, string, string[] | null][] {
  const real = SOURCE_SUMMARY ?? "";
  const without = (summary: string, ...terms: string[]) =>
    PARTICULARS.filter((r) => terms.includes(r.term)).reduce(
      (s, r) => s.replace(r.phrase, "something else"),
      summary,
    );
  const ALL = ["Leads", "Reach", "Gateway", "Impact"];
  return [
    ["the owner's summary", real, ALL],
    ...ALL.map((term): [string, string, string[]] => [
      `${term}'s phrase removed`,
      without(real, term),
      ALL.filter((t) => t !== term),
    ]),
    [
      '"Cut manual processing…" capitalised',
      real.replace("cut manual processing", "Cut manual processing"),
      ALL,
    ],
    [
      '"A team of 7…" capitalised',
      real.replace("a team of 7", "A team of 7"),
      ALL,
    ],
    [
      "a letter past the first in the other case",
      real.replace("around 8 product teams", "around 8 Product teams"),
      ["Leads", "Reach", "Impact"],
    ],
    [
      "two removed: two rows still make a block",
      without(real, "Reach", "Gateway"),
      ["Leads", "Impact"],
    ],
    ...ALL.map((kept): [string, string, null] => [
      `three removed, ${kept} kept`,
      without(real, ...ALL.filter((t) => t !== kept)),
      null,
    ]),
    ["an empty summary", "", null],
  ];
}

test("P2 the rule on fixtures: the real summary gives the four rows; each phrase removed gives the other three; Cut capitalised still shows Impact; three removed, or none held, gives no block; the oracle's terms hold no digit", () => {
  const real = SOURCE_SUMMARY ?? "";
  expect(real, `the summary of the role at ${SOURCE_COMPANY}`).not.toBe("");
  const rule = (summary: string) =>
    particularsOf(summary)?.map((r) => r.term) ?? null;
  const cases = ruleCases();
  for (const [name, summary, want] of cases) {
    expect.soft(rule(summary), name).toEqual(want);
  }
  expect(
    particularsOf(real),
    "the owner's summary, as terms and phrases",
  ).toEqual(PARTICULARS);
  expect
    .soft(
      PARTICULARS.filter((r) => /\d/.test(r.term)).map((r) => r.term),
      "terms with a digit",
    )
    .toEqual([]);
});

// The rule's interface (decisions.md 6): lib/particulars.ts exports `particulars(summary)`, the rows
// as term and the phrase the dd shows (lower case first, Iris's call in placement.md), or null with fewer
// than two. Loaded at run time, so a missing module fails here alone.
const PARTICULARS_MODULE = "../lib/particulars";

test("P2 the product's rule on the same fixtures: lib/particulars.ts's particulars gives the oracle's terms for each, in order, each phrase lower case first as placement.md picks, and null for no block", async () => {
  const loaded = (await import(PARTICULARS_MODULE)) as {
    particulars?: unknown;
  };
  expect(
    typeof loaded.particulars,
    "lib/particulars.ts exports particulars",
  ).toBe("function");
  const particulars = loaded.particulars as (
    summary: string,
  ) => { term: string; phrase: string }[] | null;
  for (const [name, summary, terms] of ruleCases()) {
    const want =
      terms === null
        ? null
        : PARTICULARS.filter((r) => terms.includes(r.term)).map((r) => ({
            term: r.term,
            phrase: r.phrase,
          }));
    expect.soft(particulars(summary), name).toEqual(want);
  }
});

// P3's feed states: live-layer.spec.ts's kept sites by name and answer, so a worker that ran B4b
// reuses them. Each is reached as B4.22 reaches it: /crew until it shows the oracle's state, then /
// until it shows the layer's hooks.
const FIXTURES = ["live", "open", "resting"] as const;

function reachHome(crew: Crew, fixture: (typeof FIXTURES)[number]) {
  return crew.once(`particulars ${fixture}`, async () => {
    const name = `home-${fixture}`;
    const site = await crew.site(name, { fixture }, true);
    const body = crew.feed.body(name);
    const want = layerFor(body, crew.feed.origin).home;
    const crewShown = await untilState(
      site.baseURL,
      expected(body, crew.feed.origin).state,
      STATE_WAIT,
    );
    const home = await untilHome(site.baseURL, want, STATE_WAIT);
    return { base: site.baseURL, want, crewShown, home };
  });
}

/** Each element in the block with text of its own, and its font size; and the h1's. */
function blockSizes(page: Page) {
  return page.evaluate((block) => {
    const h1 = document.querySelector("h1");
    const dl = document.querySelector(block);
    return {
      h1: h1 ? Number.parseFloat(getComputedStyle(h1).fontSize) : 0,
      texts: [...(dl ? [dl, ...dl.querySelectorAll("*")] : [])]
        .filter((el) =>
          [...el.childNodes].some(
            (n) =>
              n.nodeType === Node.TEXT_NODE &&
              (n.textContent ?? "").trim() !== "",
          ),
        )
        .map((el) => ({
          el: `<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 30)}"`,
          size: Number.parseFloat(getComputedStyle(el).fontSize),
        })),
    };
  }, KEY_PLAN);
}

type Box = { left: number; top: number; right: number; bottom: number };
type Item = { what: string; box: Box | null };

/**
 * The key plan's boxes at the page's window: the whole block, its Leads row and its first system
 * row with that row's title link and callouts, [data-plan], the title block's contact links, the
 * dl, and whether the drawing shows "Body plan".
 */
function keyPlanBoxes(page: Page) {
  return page.evaluate(
    ({ keyPlan, links, lettering }) => {
      const edges = (el: Element | null | undefined) => {
        if (!el || el.getClientRects().length === 0) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      };
      const plan = document.querySelector(keyPlan);
      const first = plan?.querySelector("li[data-system]");
      const callouts = [...(first?.querySelectorAll("[data-callout]") ?? [])];
      const header = document.querySelector("main > header");
      return {
        viewport: {
          width: document.documentElement.clientWidth,
          height: innerHeight,
        },
        block: edges(plan),
        h1: edges(header?.querySelector("h1")),
        drawing: edges(document.querySelector("[data-plan]")),
        firstRows: [
          {
            what: "the Leads row",
            box: edges(plan?.querySelector("[data-leads]")),
          },
          { what: "the first system row", box: edges(first) },
          {
            what: "its title link",
            box: edges(first?.querySelector("a[href]")),
          },
          ...callouts.map((c) => ({
            what: `its callout ${c.getAttribute("data-callout")}`,
            box: edges(c),
          })),
        ],
        callouts: callouts.length,
        systems: plan?.querySelectorAll("li[data-system]").length ?? 0,
        contact: links.map((href) => ({
          what: `the title block's link to ${href}`,
          box: edges(header?.querySelector(`a[href="${href}"]`)),
        })),
        dl: edges(document.querySelector("dl[data-particulars]")),
        // Sprint 96 (Ja): his notes under the lead, above the contact links on a phone.
        notes: edges(header?.querySelector("[data-notes]")),
        bodyPlan: [...document.querySelectorAll(lettering)].some(
          (el) =>
            (el.textContent ?? "").trim() === "Body plan" &&
            el.getClientRects().length > 0 &&
            el.checkVisibility({
              opacityProperty: true,
              visibilityProperty: true,
            }),
        ),
      };
    },
    {
      keyPlan: KEY_PLAN,
      links: profile.links.map((link) => link.href),
      lettering: LETTERING,
    },
  );
}

/** The items not wholly inside the viewport less `margin` px at its foot. */
const notInside = (
  items: Item[],
  viewport: { width: number; height: number },
  margin = 0,
) =>
  items
    .filter(
      ({ box }) =>
        !insideViewport(box, {
          width: viewport.width,
          height: viewport.height - margin,
        }),
    )
    .map(({ what, box }) => `${what}: ${JSON.stringify(box)}`);

type State = { base: string; where: string };

const P3 =
  "P3 on the first screen in every state (U2, his platform beside his name): at 1440 x 900 and 390 x 844, light and dark, on the default server and the live, open and resting fixtures, the key plan wholly inside the viewport at 1440 with its five system rows, right of the h1's column, and its Leads row at 390, after the strip, with his notes ([data-notes]) where its first system row stood until sprint 96; every item B1.1 lists (and at 1440 the foot's record) inside it too, and no text in the key plan as large as the h1";

/** P3's read on each of `states`, at 1440 x 900 and 390 x 844, light and dark. */
async function p3(page: Page, states: State[]) {
  await page.context().addInitScript(refuseWebGl);
  for (const { base, where: site } of states) {
    for (const scheme of SCHEMES) {
      await page.emulateMedia({ colorScheme: scheme });
      for (const [width, height] of SIZES) {
        await openHome(page, width, height, base);
        const where = `on ${site} at ${width} x ${height}, ${scheme}`;
        const plan = await keyPlanBoxes(page);
        const found = await firstScreen(page);
        expect.soft(plan.block, `${KEY_PLAN} ${where}`).not.toBeNull();
        // At 1440 the whole block; at 390, where it follows the contact links, its Leads row. Sprint
        // 96 (Ja, .crew/sprint/96/decisions.md, Probe's bare run): the notes stand above the contact
        // links on a phone and take the first system row's place in the first window (Iris's trade,
        // "the one system that was in view goes"), so the notes are held where it was.
        const held: Item[] =
          width === 1440
            ? [{ what: KEY_PLAN, box: plan.block }]
            : [
                ...plan.firstRows.slice(0, 1),
                { what: "his notes ([data-notes])", box: plan.notes },
              ];
        expect
          .soft(
            notInside(held, found.viewport),
            `the key plan's parts not wholly inside the first viewport ${where}`,
          )
          .toEqual([]);
        // Sprint 92 (Ua, .crew/sprint/91/first-contract.md, U2): the five revision rows left the
        // first screen with the table, so at 1440 the foot's record holds their place.
        const withFoot = width === 1440;
        const foot = await footRecord(page, countLine(MERGED.length));
        if (withFoot)
          expect.soft(foot.records, `${FOOT_RECORD}s ${where}`).toBe(1);
        expect
          .soft(
            [
              ...found.items,
              ...(withFoot ? [{ what: FOOT_RECORD, box: foot.box }] : []),
            ]
              .filter(({ box }) => !insideViewport(box, found.viewport))
              .map(({ what, box }) => `${what}: ${JSON.stringify(box)}`),
            `B1.1's items not wholly inside the first viewport ${where}`,
          )
          .toEqual([]);
        // U2: beside the name from 1024 (at 1024 x 768 and up), after the strip below it.
        const h1 = found.items[0]?.box ?? null;
        if (withFoot) {
          expect
            .soft(plan.systems, `${KEY_PLAN}'s system rows ${where}`)
            .toBe(5);
          expect
            .soft(
              (plan.block?.left ?? Number.NaN) >=
                (h1?.right ?? Number.NaN) - 0.5,
              `${KEY_PLAN} (${JSON.stringify(plan.block)}) right of the h1's column (${JSON.stringify(h1)}) ${where}`,
            )
            .toBe(true);
        } else {
          expect
            .soft(
              (plan.block?.top ?? Number.NaN) >=
                (plan.drawing?.bottom ?? Number.NaN) - 0.5,
              `${KEY_PLAN}'s top (${plan.block?.top}) at or below [data-plan]'s bottom (${plan.drawing?.bottom}) ${where}`,
            )
            .toBe(true);
        }
        const sizes = await blockSizes(page);
        expect(sizes.h1, `the h1's font size ${where}`).toBeGreaterThan(0);
        expect
          .soft(
            sizes.texts.filter(({ size }) => size >= sizes.h1),
            `text in the key plan as large as the h1 (${sizes.h1} px) ${where}`,
          )
          .toEqual([]);
      }
    }
  }
}

// The default server's pass runs wherever the suite does, a deployment under PLAYWRIGHT_BASE_URL
// included; only the fixtures' pass needs this checkout's build (.crew/sprint/45/contract.md, W15).
const at = (width: number, height: number) => `${width} x ${height}`;

/**
 * G10 and G11 on the default server, light, WebGL refused: where the corner holds the key plan,
 * and where it follows the contact links.
 */
async function cornerAndAfter(page: Page) {
  // G10: beside the name (in the corner until sprint 92), whole, clear of the drawing, the links
  // kept, no body plan.
  for (const [width, height] of CORNER) {
    await openHome(page, width, height);
    const where = `G10 at ${at(width, height)}, WebGL refused`;
    const plan = await keyPlanBoxes(page);
    const clear = await clearance(page, 24);
    expect.soft(plan.block, `${where}: ${KEY_PLAN}`).not.toBeNull();
    expect
      .soft(
        notInside(
          [{ what: KEY_PLAN, box: plan.block }, ...plan.contact],
          plan.viewport,
        ),
        `${where}: the key plan and the three contact links not wholly inside the viewport`,
      )
      .toEqual([]);
    // Sprint 92 (Ua, .crew/sprint/92/decisions.md): the key plan left the drawing's corner for the
    // sky beside the name (sprint 91's decision 1), so "inside [data-plan]'s box" is retired here
    // and U2's place holds at the same windows: right of the h1's column.
    const b = plan.block;
    const h1 = plan.h1;
    expect
      .soft(
        Boolean(b && h1 && b.left >= h1.right - 0.5),
        `${where}: the key plan ${JSON.stringify(b)} right of the h1's column ${JSON.stringify(h1)}`,
      )
      .toBe(true);
    // Without planks or lettering on the page, "meets none" would be true of anything.
    expect.soft(clear.planks, `${where}: shown planks`).toBeGreaterThan(0);
    expect.soft(clear.texts, `${where}: shown lettering`).toBeGreaterThan(0);
    expect
      .soft(clear.met, `${where}: what the key plan's box meets`)
      .toEqual([]);
    expect.soft(plan.bodyPlan, `${where}: "Body plan" shown`).toBe(false);
  }

  // G11: after the links, where the corner can't hold it.
  for (const [width, height] of AFTER_LINKS) {
    await openHome(page, width, height);
    const where = `G11 at ${at(width, height)}`;
    const plan = await keyPlanBoxes(page);
    const foot = Math.max(
      ...plan.contact.map(({ box }) => box?.bottom ?? Infinity),
    );
    expect
      .soft(
        plan.block?.top ?? Number.NaN,
        `${where}: the key plan's top below the contact links' foot (${foot.toFixed(1)})`,
      )
      .toBeGreaterThanOrEqual(foot);
    if (width === 1024 && height === 640) {
      const dl = plan.dl
        ? [plan.dl.left, plan.dl.top, plan.dl.right, plan.dl.bottom]
        : [];
      expect
        .soft(
          DL_1024_640.every(
            (v, i) => Math.abs((dl[i] ?? Number.NaN) - v) <= 0.5,
          ),
          `${where}: the dl at ${JSON.stringify(dl)}, main's ${JSON.stringify(DL_1024_640)} within 0.5 px`,
        )
        .toBe(true);
    }
  }
  for (const [width, height] of FIRST_ROWS) {
    await openHome(page, width, height);
    const where = `G11 at ${at(width, height)}`;
    const plan = await keyPlanBoxes(page);
    expect.soft(plan.callouts, `${where}: the first row's callouts`).toBe(2);
    expect
      .soft(
        // Sprint 96 (Ja): his notes hold the place the Leads row and first system row held in the
        // phone's first window (Iris's trade, .crew/sprint/96/decisions.md, Probe's bare run).
        notInside(
          [{ what: "his notes ([data-notes])", box: plan.notes }],
          plan.viewport,
          FOLD_MARGIN,
        ),
        `${where}: his notes, where the Leads row and the first system row stood, not wholly inside the viewport less ${FOLD_MARGIN} px`,
      )
      .toEqual([]);
  }
}

test(`${P3} (the default server's pass; G10 and G11)`, async ({ page }) => {
  test.setTimeout(240_000);
  await p3(page, [{ base: "", where: "the default server" }]);
  await cornerAndAfter(page);
});

test.describe("on the feed's fixtures", () => {
  test.skip(
    Boolean(process.env.PLAYWRIGHT_BASE_URL),
    "PLAYWRIGHT_BASE_URL is set: the live, open and resting states need this checkout's build served from copies pointed at the fixture server (B4.22's harness)",
  );
  // The three sites start together, once per worker (STATE.md: servers in a per-worker beforeAll).
  test.beforeAll(async () => {
    const crew = await crewOf();
    for (const fixture of FIXTURES) void reachHome(crew, fixture);
  });

  test(`${P3} (the fixtures' pass)`, async ({ page, crew }) => {
    test.setTimeout(240_000);
    const states: State[] = [];
    for (const fixture of FIXTURES) {
      const reached = await reachHome(crew, fixture);
      test.info().annotations.push({
        type: "state-wait",
        description: `${fixture}: /crew ${reached.crewShown.seen} after ${reached.crewShown.ms} ms, then / ${reached.home.seen} after ${reached.home.ms} ms`,
      });
      expect(
        reached.home.seen,
        `the state / shows on the home-${fixture} site within ${STATE_WAIT} ms`,
      ).toBe(reached.want);
      states.push({ base: reached.base, where: `the ${fixture} fixture` });
    }
    await p3(page, states);
  });
});

/**
 * The shown drawing's planks, grown by `grow` px, and its lettering's boxes (HTML spans over the SVG,
 * `LETTERING`), against the block's box.
 */
function clearance(page: Page, grow: number, block = KEY_PLAN) {
  return page.evaluate(
    ({ block, grow, lettering }) => {
      const shown = (el: Element) => {
        const r = el.getBoundingClientRect();
        return el.getClientRects().length > 0 && (r.width > 0 || r.height > 0);
      };
      const boxOf = (el: Element, by = 0) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left - by,
          top: r.top - by,
          right: r.right + by,
          bottom: r.bottom + by,
        };
      };
      type B = ReturnType<typeof boxOf>;
      const meets = (a: B, b: B) =>
        a.left < b.right &&
        b.left < a.right &&
        a.top < b.bottom &&
        b.top < a.bottom;
      const dl = document.querySelector(block);
      const planks = [
        ...document.querySelectorAll("[data-plan] [data-plank]"),
      ].filter(shown);
      const texts = [...document.querySelectorAll(lettering)].filter(shown);
      if (!dl)
        return {
          dl: null,
          planks: planks.length,
          texts: texts.length,
          met: [],
        };
      const box = boxOf(dl);
      return {
        dl: box,
        planks: planks.length,
        texts: texts.length,
        met: [
          ...planks
            .filter((p) => meets(box, boxOf(p, grow)))
            .map((p) => `plank ${p.getAttribute("data-plank")} (+${grow} px)`),
          ...texts
            .filter((t) => meets(box, boxOf(t)))
            .map((t) => `lettering "${(t.textContent ?? "").trim()}"`),
        ],
      };
    },
    { block, grow, lettering: LETTERING },
  );
}

test("P4 clear of the hull: with WebGL refused at 768, 1024, 1280 and 1440 x 900 the key plan's box meets no [data-plan] [data-plank] box grown by 24 px and no box of the drawing's lettering ([data-plan] .plan-view > span), which matches at every width; on Full at 1440 x 900 at rest, with the key plan hidden, its box's pixels with and without [data-model] canvas match (99.5% within 8 a channel)", async ({
  page,
  browser,
}) => {
  test.setTimeout(150_000);
  await page.context().addInitScript(refuseWebGl);
  for (const width of [768, 1024, 1280, 1440]) {
    await openHome(page, width, 900);
    const where = `at ${width} x 900, WebGL refused`;
    const read = await clearance(page, 24);
    expect.soft(read.dl, `${KEY_PLAN} ${where}`).not.toBeNull();
    // Without planks on the page, "meets none" would be true of any block.
    expect
      .soft(read.planks, `shown planks in the drawing ${where}`)
      .toBeGreaterThan(0);
    // The contract's first selector, [data-plan] text, matched nothing (decisions.md 5): this one
    // must match, or the clause is vacuous again.
    expect
      .soft(read.texts, `shown ${LETTERING} in the drawing ${where}`)
      .toBeGreaterThan(0);
    expect.soft(read.met, `what the key plan's box meets ${where}`).toEqual([]);
  }

  const run = await openModel(browser, { width: 1440, height: 900 });
  try {
    await run.goto();
    const state = await run.waitFor([...REST], FIRST);
    await pause(300);
    const dl = await blockBox(run.page);
    expect(
      dl,
      `${KEY_PLAN} on Full at 1440 x 900, the model ${state}`,
    ).not.toBeNull();
    if (!dl) return;
    const clip = whole({
      x: dl.left,
      y: dl.top,
      width: dl.right - dl.left,
      height: dl.bottom - dl.top,
    });
    await run.page.addStyleTag({
      content: `${KEY_PLAN} { visibility: hidden !important; }`,
    });
    const withHull = decodePng(await run.page.screenshot({ clip }));
    await run.page.addStyleTag({
      content: "[data-model] canvas { visibility: hidden !important; }",
    });
    const without = decodePng(await run.page.screenshot({ clip }));
    let same = 0;
    const pixels = withHull.width * withHull.height;
    for (let i = 0; i < pixels; i++) {
      let close = true;
      for (let c = 0; c < 3; c++) {
        const a = withHull.data[i * 4 + c] ?? 0;
        const b = without.data[i * 4 + c] ?? 0;
        if (Math.abs(a - b) > 8) close = false;
      }
      if (close) same++;
    }
    const share = pixels > 0 ? same / pixels : 0;
    test.info().annotations.push({
      type: "hull",
      description: `${(share * 100).toFixed(2)}% of ${pixels} px in the key plan's box ${JSON.stringify(clip)} match with and without the canvas, the model ${state}`,
    });
    expect
      .soft(
        share,
        `share of the key plan's box unchanged by the canvas at 1440 x 900, ${state}`,
      )
      .toBeGreaterThanOrEqual(0.995);
  } finally {
    await run.close();
  }
});

/**
 * The key plan's parts a reader sees: the Leads row, each system row, its link, its silhouette, its
 * callouts. Sprint 96 (Ja, .crew/sprint/96/decisions.md): a row's note shows only where the notes
 * stand in the rows, so it is J1's and J8's to read, not a part here.
 */
const PARTS =
  "[data-leads], li[data-system], li[data-system] a:not([data-note]), li[data-system] svg, [data-callout]";

/**
 * Whether the key plan and each of its parts show: rendered, visible and opaque, with a box; and
 * the parts that lie outside the block's box or the page's width (whole, as print must keep it).
 */
function blockShows(page: Page) {
  return page.evaluate(
    ({ block, parts }) => {
      const dl = document.querySelector(block);
      const seen = (el: Element) =>
        el.checkVisibility({
          opacityProperty: true,
          visibilityProperty: true,
        }) &&
        el.getBoundingClientRect().width > 0 &&
        el.getBoundingClientRect().height > 0;
      const label = (el: Element) =>
        `<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 30)}"`;
      const all = [...(dl?.querySelectorAll(parts) ?? [])];
      const outer = dl?.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      return {
        dl: dl ? seen(dl) : null,
        hidden: all.filter((el) => !seen(el)).map(label),
        cells: all.length,
        cut: outer
          ? [
              ...(outer.left < -0.5 || outer.right > width + 0.5
                ? [
                    `the block ${outer.left.toFixed(1)} to ${outer.right.toFixed(1)} of ${width}`,
                  ]
                : []),
              ...all
                .filter((el) => {
                  const r = el.getBoundingClientRect();
                  return (
                    r.left < outer.left - 0.5 ||
                    r.right > outer.right + 0.5 ||
                    r.top < outer.top - 0.5 ||
                    r.bottom > outer.bottom + 0.5
                  );
                })
                .map(label),
            ]
          : [],
      };
    },
    { block: KEY_PLAN, parts: PARTS },
  );
}

/**
 * Each link's colour in the key plan against its own background's (the first painted one up the
 * tree), and each silhouette's box in page coordinates and the page's background, for its pixels.
 */
function forcedInk(page: Page) {
  return page.evaluate((block) => {
    const rgba = (
      window as Window & { __rgba?: (c: string) => number[] | null }
    ).__rgba;
    const groundOf = (el: Element) => {
      for (let a: Element | null = el; a; a = a.parentElement) {
        const c = rgba?.(getComputedStyle(a).backgroundColor);
        if (c && (c[3] ?? 0) > 0) return c;
      }
      const probe = document.createElement("div");
      probe.style.backgroundColor = "Canvas";
      document.body.append(probe);
      const canvas = rgba?.(getComputedStyle(probe).backgroundColor) ?? null;
      probe.remove();
      return canvas;
    };
    return {
      active: matchMedia("(forced-colors: active)").matches,
      cells: [
        ...(document
          .querySelector(block)
          ?.querySelectorAll("a[href]:not([data-note])") ?? []),
      ].map((el) => ({
        el: `<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 30)}"`,
        ink: rgba?.(getComputedStyle(el).color)?.slice(0, 3) ?? null,
        ground: groundOf(el)?.slice(0, 3) ?? null,
      })),
      background:
        rgba?.(getComputedStyle(document.body).backgroundColor) ?? null,
      canvasText: (() => {
        const probe = document.createElement("div");
        probe.style.color = "CanvasText";
        document.body.append(probe);
        const text = getComputedStyle(probe).color;
        probe.remove();
        return text;
      })(),
      strokes: [
        ...(document
          .querySelector(block)
          ?.querySelectorAll("li[data-system] svg path") ?? []),
      ].map((path) => ({
        system: path.closest("li")?.getAttribute("data-system") ?? "",
        line:
          path.getAttribute("data-kind") ??
          path.getAttribute("class") ??
          "path",
        stroke: getComputedStyle(path).stroke,
      })),
      silhouettes: [
        ...(document
          .querySelector(block)
          ?.querySelectorAll("li[data-system] svg") ?? []),
      ].map((svg) => {
        const r = svg.getBoundingClientRect();
        return {
          system: svg.closest("li")?.getAttribute("data-system") ?? "",
          left: r.left + scrollX,
          top: r.top + scrollY,
          right: r.right + scrollX,
          bottom: r.bottom + scrollY,
        };
      }),
    };
  }, KEY_PLAN);
}

/** Whether any pixel in a box of a full-page shot differs from `ground` (G6's ink read). */
function inkIn(
  shot: ReturnType<typeof decodePng>,
  ground: number[],
  box: { left: number; top: number; right: number; bottom: number },
) {
  for (
    let y = Math.max(0, Math.floor(box.top));
    y <= Math.min(shot.height - 1, Math.ceil(box.bottom));
    y++
  )
    for (
      let x = Math.max(0, Math.floor(box.left));
      x <= Math.min(shot.width - 1, Math.ceil(box.right));
      x++
    ) {
      const at = (y * shot.width + x) * 4;
      const d =
        Math.abs((shot.data[at] ?? 0) - (ground[0] ?? 0)) +
        Math.abs((shot.data[at + 1] ?? 0) - (ground[1] ?? 0)) +
        Math.abs((shot.data[at + 2] ?? 0) - (ground[2] ?? 0));
      if (d > 96) return true;
    }
  return false;
}

type Still = {
  /** The block's box in page coordinates each frame from 100 ms after load to 3 s. */
  samples: { t: number; x: number; y: number; w: number; h: number }[];
  /** The block's animations at the load event and 2 s after it; null before then, or no block. */
  atLoad: string[] | null;
  atTwo: string[] | null;
  done: boolean;
};

/**
 * An init script: from the load event, the block's animations then and 2 s later, and its box
 * every frame from 100 ms to 3 s. Read in the page, since a loaded runner delays the test's own
 * reads by seconds while the model builds (its first read landed 3 to 5 s after load).
 */
function watchStill(block: string) {
  const still: Still = { samples: [], atLoad: null, atTwo: null, done: false };
  (window as Window & { __still?: Still }).__still = still;
  const animations = () => {
    const dl = document.querySelector(block);
    return dl
      ? dl
          .getAnimations({ subtree: true })
          .map(
            (a) =>
              `${a.constructor.name} ${(a as CSSAnimation).animationName ?? ""}`,
          )
      : null;
  };
  addEventListener("load", () => {
    const load = performance.now();
    still.atLoad = animations() ?? ["(no block)"];
    setTimeout(() => {
      still.atTwo = animations() ?? ["(no block)"];
    }, 2000);
    const frame = () => {
      const t = performance.now() - load;
      const r = document.querySelector(block)?.getBoundingClientRect();
      if (t >= 100 && r)
        still.samples.push({
          t,
          x: r.left + scrollX,
          y: r.top + scrollY,
          w: r.width,
          h: r.height,
        });
      if (t < 3000) requestAnimationFrame(frame);
      else still.done = true;
    };
    requestAnimationFrame(frame);
  });
}

test("P5 readable in every mode, still: the key plan (its own parts and links, the notes left out since sprint 96) shows with scripts off, whole in print, and in forced colours (each link's colour unlike its background's, each silhouette's lines unlike the page's, and G22: every line stroked in CanvasText); on Full with no reduced motion and under reduced motion, no animation in its subtree at load or 2 s later, and its box doesn't move between 100 ms and 3 s after load. G14: CLS 0 over load plus 2 s at 1440 x 900, 1024 x 768 and 390 x 664, and [data-plan]'s height the same within 0.5 px with the web fonts refused at 1024 x 768, 1180 x 740 and 1280 x 720", async ({
  page,
  browser,
}) => {
  test.setTimeout(300_000);
  for (const [width, height] of SIZES) {
    const off = await bare(browser, width, height);
    await off.page.goto("/");
    const shows = await blockShows(off.page);
    await off.context.close();
    expect
      .soft(shows.dl, `the key plan shows with scripts off at ${width}`)
      .toBe(true);
    expect
      .soft(shows.cells, `its parts with scripts off at ${width}`)
      .toBeGreaterThan(0);
    expect
      .soft(shows.hidden, `its parts hidden with scripts off at ${width}`)
      .toEqual([]);
  }

  await page.context().addInitScript(refuseWebGl);
  for (const [width, height] of SIZES) {
    await openHome(page, width, height);
    await page.emulateMedia({ media: "print" });
    const printed = await blockShows(page);
    await page.emulateMedia({ media: "screen" });
    expect
      .soft(printed.dl, `the key plan shows in print at ${width}`)
      .toBe(true);
    expect
      .soft(printed.cells, `its parts in print at ${width}`)
      .toBeGreaterThan(0);
    expect
      .soft(printed.hidden, `its parts hidden in print at ${width}`)
      .toEqual([]);
    expect
      .soft(printed.cut, `the key plan not whole in print at ${width}`)
      .toEqual([]);
  }

  await page.emulateMedia({ forcedColors: "active" });
  for (const [width, height] of SIZES) {
    await openHome(page, width, height);
    const shows = await blockShows(page);
    const forced = await forcedInk(page);
    const where = `in forced colours at ${width}`;
    expect(forced.active, "forced colours are on").toBe(true);
    expect.soft(shows.dl, `the key plan shows ${where}`).toBe(true);
    expect
      .soft(forced.cells.length, `the key plan's links ${where}`)
      .toBe(caseStudies.length);
    expect
      .soft(
        forced.cells
          .filter(
            (c) =>
              !c.ink || !c.ground || c.ink.every((v, i) => v === c.ground?.[i]),
          )
          .map((c) => `${c.el}: ink ${c.ink} on ${c.ground}`),
        `a link painted in its background's colour ${where}`,
      )
      .toEqual([]);
    // The silhouettes' lines, read from the pixels: in forced colours Chromium can paint a stroke
    // the page's Canvas.
    expect
      .soft(forced.silhouettes.length, `the silhouettes ${where}`)
      .toBe(caseStudies.length);
    const shot = decodePng(await page.screenshot({ fullPage: true }));
    expect
      .soft(
        forced.silhouettes
          .filter((s) => !inkIn(shot, forced.background ?? [], s))
          .map((s) => `${s.system}'s ${JSON.stringify(s)}`),
        `silhouettes with no line unlike the page's background ${forced.background} ${where}`,
      )
      .toEqual([]);
    // G22 (sprint 89, Lens's nit from sprint 88): every line, the hatched and outlined parts and the
    // hatch too, in the system's text colour, the forced rule outranking the kind rules.
    expect
      .soft(forced.strokes.length, `G22 the silhouettes' lines read ${where}`)
      .toBeGreaterThan(caseStudies.length);
    expect
      .soft(
        forced.strokes
          .filter((s) => s.stroke !== forced.canvasText)
          .map((s) => `${s.system}'s ${s.line}: ${s.stroke}`),
        `G22 silhouette lines not stroked in CanvasText (${forced.canvasText}) ${where}`,
      )
      .toEqual([]);
  }
  await page.emulateMedia({ forcedColors: "none" });

  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    for (const [width, height] of SIZES) {
      const run = await openModel(browser, { width, height, reducedMotion });
      try {
        await run.context.addInitScript(watchStill, KEY_PLAN);
        await run.goto();
        const where = `at ${width} x ${height}, reduced motion ${reducedMotion}`;
        await motionReady(run.page);
        const mode = await run.page.evaluate(
          (slot) =>
            [...document.querySelectorAll(slot)]
              .find((el) => el.getClientRects().length > 0)
              ?.querySelector('button[aria-pressed="true"]')
              ?.textContent?.trim() ?? null,
          MOTION,
        );
        if (reducedMotion === "no-preference")
          expect
            .soft(mode, `the motion control's pressed mode ${where}`)
            .toBe("Full");
        const end = Date.now() + 20_000;
        let still: Still | null = null;
        for (;;) {
          still = await run.page.evaluate(
            () => (window as Window & { __still?: Still }).__still ?? null,
          );
          if ((still?.done && still.atTwo !== null) || Date.now() > end) break;
          await pause(250);
        }
        const samples = still?.samples ?? [];
        const [first] = samples;
        const last = samples.at(-1);
        test.info().annotations.push({
          type: "still",
          description: `${where}, mode ${mode}: ${samples.length} frames read from ${first?.t.toFixed(0)} to ${last?.t.toFixed(0)} ms after load, the model ${await run.state()}`,
        });
        expect(
          still?.done,
          `the frames to 3 s after load were read ${where}`,
        ).toBe(true);
        expect(
          first,
          `${KEY_PLAN}'s box from 100 ms after load ${where}`,
        ).toBeDefined();
        expect
          .soft(still?.atLoad, `animations in the key plan at load ${where}`)
          .toEqual([]);
        expect
          .soft(
            still?.atTwo,
            `animations in the key plan 2 s after load ${where}`,
          )
          .toEqual([]);
        const moved = samples.filter((s) =>
          (["x", "y", "w", "h"] as const).some(
            (k) => Math.abs(s[k] - (first?.[k] ?? 0)) > 0.5,
          ),
        );
        expect
          .soft(
            moved
              .slice(0, 3)
              .map((s) => `at ${s.t.toFixed(0)} ms: ${JSON.stringify(s)}`),
            `frames where the key plan's box differs from ${JSON.stringify(first)} between 100 ms and 3 s after load ${where}`,
          )
          .toEqual([]);
      } finally {
        await run.close();
      }
    }
  }

  // G14: no layout shift over load plus 2 s, WebGL refused (B1.8's read, as G7's).
  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
    [390, 664],
  ] as const) {
    const context = await browser.newContext({ viewport: { width, height } });
    await context.addInitScript(refuseWebGl);
    const fresh = await context.newPage();
    await watchLayoutShift(fresh);
    await fresh.goto("/", { waitUntil: "load" });
    await pause(2000);
    const read = await fresh.evaluate(
      (block) => ({
        cls: (window as Window & { __cls?: number }).__cls ?? Number.NaN,
        block: document.querySelectorAll(block).length,
      }),
      KEY_PLAN,
    );
    await context.close();
    expect.soft(read.block, `G14 ${KEY_PLAN} at ${width} x ${height}`).toBe(1);
    expect
      .soft(read.cls, `G14 CLS over load and 2 s at ${width} x ${height}`)
      .toBe(0);
  }

  // G14: a cold load's fallback face moves no band: [data-plan]'s height with the web fonts in,
  // and with every .woff2 refused (counted, so the refusal is known to have bitten).
  for (const [width, height] of [
    [1024, 768],
    [1180, 740],
    [1280, 720],
  ] as const) {
    const heights: number[] = [];
    let refused = 0;
    for (const blocked of [false, true]) {
      const context = await browser.newContext({ viewport: { width, height } });
      await context.addInitScript(refuseWebGl);
      if (blocked)
        await context.route(/\.woff2(\?|$)/, (route) => {
          refused += 1;
          return route.abort();
        });
      const fresh = await context.newPage();
      await fresh.goto("/");
      await fresh.evaluate(() => document.fonts.ready);
      heights.push(
        await fresh.evaluate(
          ({ block }) =>
            document.querySelectorAll(block).length === 1
              ? (document.querySelector("[data-plan]")?.getBoundingClientRect()
                  .height ?? Number.NaN)
              : Number.NaN,
          { block: KEY_PLAN },
        ),
      );
      await context.close();
    }
    const where = `G14 at ${width} x ${height}`;
    expect.soft(refused, `${where}: web fonts refused`).toBeGreaterThan(0);
    const [loaded = Number.NaN, fallback = Number.NaN] = heights;
    expect
      .soft(
        Math.abs(loaded - fallback),
        `${where}: [data-plan]'s height with the web fonts ${loaded.toFixed(2)} and refused ${fallback.toFixed(2)} (the key plan on the page)`,
      )
      .toBeLessThanOrEqual(0.5);
  }
});

test("P6 LCP stays the name: by B1.9's measurement at 4x CPU, with the key plan on the page, the LCP element is the h1 at 1440 x 900, and the h1 or the bio's paragraph at 390 x 844", async ({
  page,
}) => {
  test.setTimeout(90_000);
  for (const [width, height] of SIZES) {
    const fresh = await page.context().newPage();
    await fresh.setViewportSize({ width, height });
    const lcp = await measureLcp(fresh, "/");
    const where = `at ${width} x ${height}`;
    // Without the block, "LCP stays the name" would be true of today's page.
    await expect(
      fresh.locator(KEY_PLAN),
      `${KEY_PLAN} on the page ${where}`,
    ).toHaveCount(1);
    expect(lcp, `an LCP candidate ${where}`).not.toBeNull();
    await fresh.close();
    if (!lcp) continue;
    test.info().annotations.push({
      type: "lcp",
      description: `${where}: <${lcp.tag}> "${lcp.text}" (${lcp.size} px²) at ${lcp.time.toFixed(0)} ms`,
    });
    const isName = lcp.tag === "h1" && lcp.inHeader;
    const isBio =
      lcp.tag === "p" &&
      lcp.inHeader &&
      lcp.text.length >= 30 &&
      TITLE_BIO.startsWith(lcp.text);
    expect
      .soft(
        width === 1440 ? isName : isName || isBio,
        `LCP <${lcp.tag}> "${lcp.text}" is ${width === 1440 ? "the h1" : "the h1 or the bio's paragraph"} ${where}`,
      )
      .toBe(true);
  }
});

/** Each dt and dd, and each element inside them with text of its own, and its text contrast. */
function blockContrast(page: Page) {
  return page.evaluate((block) => {
    const rgba = (
      window as Window & { __rgba?: (c: string) => number[] | null }
    ).__rgba;
    if (!rgba) return [{ text: "no __rgba", ratio: 0 }];
    const lum = (c: number[]) => {
      const ch = (v: number) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      return (
        0.2126 * ch(c[0] ?? 0) + 0.7152 * ch(c[1] ?? 0) + 0.0722 * ch(c[2] ?? 0)
      );
    };
    const over = (top: number[], bottom: number[]) => {
      const a = top[3] ?? 1;
      return [0, 1, 2].map(
        (i) => (top[i] ?? 0) * a + (bottom[i] ?? 0) * (1 - a),
      );
    };
    const root = rgba(getComputedStyle(document.body).backgroundColor) ??
      rgba(getComputedStyle(document.documentElement).backgroundColor) ?? [
        255, 255, 255, 1,
      ];
    const groundOf = (el: Element) => {
      const layers: number[][] = [];
      for (let a: Element | null = el; a; a = a.parentElement) {
        const c = rgba(getComputedStyle(a).backgroundColor);
        if (c) layers.push(c);
        if (c && (c[3] ?? 0) >= 0.99) break;
      }
      let ground = [...root.slice(0, 3)];
      for (const layer of layers.reverse()) ground = over(layer, ground);
      return ground;
    };
    const dl = document.querySelector(block);
    // Every element in the block with text of its own.
    return [...(dl ? [dl, ...dl.querySelectorAll("*")] : [])]
      .filter(
        (el) =>
          el.getClientRects().length > 0 &&
          [...el.childNodes].some(
            (n) =>
              n.nodeType === Node.TEXT_NODE &&
              (n.textContent ?? "").trim() !== "",
          ),
      )
      .map((el) => {
        const ground = groundOf(el);
        const ink = over(
          rgba(getComputedStyle(el).color) ?? [0, 0, 0, 1],
          ground,
        );
        const [hi, lo] = [lum(ink), lum(ground)].sort((x, y) => y - x);
        return {
          text: `<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 30)}"`,
          ratio: ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05),
        };
      });
  }, KEY_PLAN);
}

/** The block's elements past the viewport's left or right edge, or cut by their own overflow. */
function blockOverflow(page: Page) {
  return page.evaluate((block) => {
    const cw = document.documentElement.clientWidth;
    const dl = document.querySelector(block);
    return [...(dl ? [dl, ...dl.querySelectorAll("*")] : [])]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        const cut =
          getComputedStyle(el).overflowX !== "visible" &&
          el.scrollWidth > el.clientWidth + 1;
        return r.width > 0 && (r.left < -0.5 || r.right > cw + 0.5 || cut);
      })
      .map(
        (el) =>
          `<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 30)}"`,
      );
  }, KEY_PLAN);
}

/**
 * G12's ring: from the title block's last contact link, Tab once per system and read what has
 * focus: its href, its outline, and its ring's top (the box less offset and width) against the
 * bar's bottom.
 */
async function systemRings(page: Page) {
  const last = profile.links.at(-1)?.href ?? "";
  // Below 768 the row's Read as page and motion control follow the contact links since sprint 93
  // (U14 moves the controls between the links and the particulars), so the walk starts at Off,
  // the row's last stop and the key plan's neighbour.
  const phone = await page.evaluate(() => innerWidth < 768);
  await (phone
    ? page
        .locator("main > .foot [data-motion]")
        .getByRole("button", { name: "Off", exact: true })
    : page.locator(`main > header a[href="${last}"]`)
  ).focus({ timeout: 5000 });
  const out: {
    href: string | null;
    style: string;
    width: number;
    ringTop: number;
    bar: number;
  }[] = [];
  for (const _ of caseStudies) {
    await page.keyboard.press("Tab");
    // Sprint 96 (Ja, .crew/sprint/95/first-contract.md, G12): where the notes stand in the rows,
    // each system's note follows its link, so the walk passes it on its way to the next system.
    if (
      await page.evaluate(
        () =>
          document.activeElement?.matches("li[data-system] a[data-note]") ??
          false,
      )
    ) {
      await page.keyboard.press("Tab");
    }
    await page.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        ),
    );
    out.push(
      await page.evaluate((bar) => {
        const el = document.activeElement;
        const s = el ? getComputedStyle(el) : null;
        const r = el?.getBoundingClientRect();
        const width = s ? Number.parseFloat(s.outlineWidth) : 0;
        const offset = s ? Number.parseFloat(s.outlineOffset) : 0;
        return {
          href: el?.getAttribute("href") ?? null,
          style: s?.outlineStyle ?? "none",
          width,
          ringTop: (r?.top ?? Number.NaN) - Math.max(0, offset) - width,
          bar: document.querySelector(bar)?.getBoundingClientRect().bottom ?? 0,
        };
      }, BAR),
    );
  }
  return out;
}

test("P7 inert, and in the sweeps: no a, button or [tabindex] in the dl; G14: at 1440 x 900, 1024 x 768 and 390 x 844 in both schemes axe with the strict tags is clean on / with the key plan present and every text in it has 4.5:1 contrast; nothing overflows at 320. G12: each key plan link answers 200 at /work/<slug>, whose h1 is its title; at 390 each is at least 24 x 24; and at 1440 x 900, 1024 x 768 and 390 x 844 Tab from the last contact link (below 768 from Off, the row's last stop, since sprint 93) reaches the five in order, past each one's note where the notes stand in the rows (sprint 96), each with a ring that clears the bar; the key plan's links are its system links, the notes left out", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await page.context().addInitScript(refuseWebGl);
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const [width, height] of [
      [1440, 900],
      [1024, 768],
      [390, 844],
    ] as const) {
      await openHome(page, width, height);
      const where = `at ${width} x ${height}, ${scheme}`;
      await expect(page.locator(BLOCK), `${BLOCK} ${where}`).toHaveCount(1);
      expect
        .soft(await page.locator(KEY_PLAN).count(), `${KEY_PLAN} ${where}`)
        .toBe(1);
      expect
        .soft(
          await page
            .locator(`${BLOCK} :is(a, button, [tabindex]), ${BLOCK}[tabindex]`)
            .count(),
          `a, button or [tabindex] in the dl ${where}`,
        )
        .toBe(0);
      const results = await new AxeBuilder({ page })
        .withTags(AXE_TAGS)
        .analyze();
      expect
        .soft(
          results.violations.map((v) => ({
            rule: v.id,
            targets: v.nodes.map((n) => n.target.join(" ")),
          })),
          `axe on / ${where}`,
        )
        .toEqual([]);
      const contrast = await blockContrast(page);
      expect
        .soft(contrast.length, `the key plan's text ${where}`)
        .toBeGreaterThan(0);
      expect
        .soft(
          contrast
            .filter((t) => t.ratio < 4.5 - 0.005)
            .map((t) => `${t.text}: ${t.ratio.toFixed(2)}:1`),
          `the key plan's text under 4.5:1 ${where}`,
        )
        .toEqual([]);
      if (scheme !== "light") continue;
      // G12: the ring, one Tab a system from the contact links.
      const rings = await systemRings(page);
      expect
        .soft(
          rings.map((r) => r.href),
          `G12 ${where}: Tab from the last contact link (from Off below 768)`,
        )
        .toEqual(caseStudies.map((s) => `/work/${s.slug}`));
      expect
        .soft(
          rings
            .filter(
              (r) =>
                ["none", "hidden"].includes(r.style) ||
                !(r.width > 0) ||
                r.ringTop < r.bar - 0.5,
            )
            .map(
              (r) =>
                `${r.href}: ${r.style} ${r.width} px, ring top ${r.ringTop.toFixed(1)} against the bar's ${r.bar.toFixed(1)}`,
            ),
          `G12 ${where}: links without a ring clear of the bar`,
        )
        .toEqual([]);
      if (width === 390) {
        const small = await page.evaluate(
          (row) =>
            [...document.querySelectorAll(`${row} a[href]:not([data-note])`)]
              .map((a) => {
                const r = a.getBoundingClientRect();
                return {
                  href: a.getAttribute("href"),
                  w: r.width,
                  h: r.height,
                };
              })
              .filter((a) => a.w < 24 - 0.01 || a.h < 24 - 0.01),
          SYSTEM_ROW,
        );
        expect
          .soft(
            await page
              .locator(`${SYSTEM_ROW} a[href]:not([data-note])`)
              .count(),
            `G12 ${where}: the key plan's links`,
          )
          .toBe(caseStudies.length);
        expect.soft(small, `G12 ${where}: links under 24 x 24`).toEqual([]);
      }
    }
    await openHome(page, 320, 844);
    expect
      .soft(await horizontalOverflow(page), `page overflow at 320, ${scheme}`)
      .toBe(0);
    expect
      .soft(
        await blockOverflow(page),
        `the key plan's overflow at 320, ${scheme}`,
      )
      .toEqual([]);
  }

  // G12: one press to each system: its page answers, under its title.
  const hrefs = await page.evaluate(
    (row) =>
      [...document.querySelectorAll(`${row} a[href]:not([data-note])`)].map(
        (a) => a.getAttribute("href"),
      ),
    SYSTEM_ROW,
  );
  expect
    .soft(hrefs, "G12 the key plan's links")
    .toEqual(caseStudies.map((s) => `/work/${s.slug}`));
  for (const study of caseStudies) {
    const response = await page.goto(`/work/${study.slug}`);
    expect
      .soft(response?.status(), `G12 /work/${study.slug}'s status`)
      .toBe(200);
    expect
      .soft(
        await page.evaluate(() =>
          (document.querySelector("h1")?.textContent ?? "")
            .replace(/\s+/g, " ")
            .trim(),
        ),
        `G12 /work/${study.slug}'s h1`,
      )
      .toBe(study.title);
  }
});
