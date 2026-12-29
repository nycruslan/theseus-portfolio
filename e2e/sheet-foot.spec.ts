import AxeBuilder from "@axe-core/playwright";
import { type Browser, expect, type Page, test } from "@playwright/test";
import { profile } from "../content/profile";
import { caseStudies } from "../content/work";
import { crewOf } from "./crew-feed";
import {
  approvals,
  countLine,
  FOLDED,
  FOOT_RECORD,
  foldedLine,
  HEIGHTS,
  leadWords,
  PINNED,
} from "./first-screen";
import { ariaText, meets258, paintedText, type Target } from "./foot-record";
import {
  composite,
  contrast,
  horizontalOverflow,
  installRgba,
  type Rgb,
  resolveColors,
  SCHEMES,
  watchLayoutShift,
} from "./helpers";
import { type Layer, layerFor } from "./live-layer";
import { noteHref, notesOf } from "./notes";
import { MERGED } from "./retros";
import type { Last } from "./ship";
import { bandForm } from "./title";
import { planksRead, seatWashes } from "./wash";
import { refuseWebGl } from "./webgl";
import { at, FIXTURES, openHome, reachHome, shownOn } from "./window";

// Jb, the record on the same terms (.crew/sprint/97/contract.md, K1 to K9), written before the
// build. The foot of / says who governed the crew's work in plain words, "N sprints merged by AI
// agents Ruslan directs: G on the checks alone, O on his own call.", with counts that agree with
// /crew's keel line and /log's Approved column; its lead line names the newest sprint, who signed
// it and how it merged; /read carries his five notes. The words are e2e/first-screen.ts's oracle
// (countLine, foldedLine, leadWords), the reads e2e/foot-record.ts's. K4 is U13's caption words in
// W9 and K6 U15's weight in W11 (phone-window.spec.ts), each rewritten there by the contract; K7's
// heights are W11's record (HEIGHTS), which K2 reads from 1024 with the lead line as served.
// K1 and K3 read the feed's fixtures too, on B4.22's harness, except under PLAYWRIGHT_BASE_URL.

const SPEC = "foot-record";
const AXE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

type Size = readonly [number, number];
const sized = ([w, h]: Size) => at(w, h);

/** The pinned windows from 1024, where the foot is two lines (U4). */
const WIDE: readonly Size[] = PINNED.filter(([w]) => w >= 1024);

/** The count line with its link, as [data-foot-count] reads. */
const COUNT_TEXT = `${countLine(MERGED)} All in the Log`;
const FOLDED_TEXT = `${foldedLine(MERGED)} All in the Log`;

/** A state to read: where, the layer the oracle expects there, and the feed's `last` (E10). */
type State = { base: string; where: string; layer: Layer; last: Last };

/** The feed's `last` in an answer, as the key and the wash date a merge by it. */
const lastOf = (body: unknown): Last => {
  const last =
    typeof body === "object" && body !== null
      ? (body as { last?: unknown }).last
      : null;
  if (typeof last !== "object" || last === null) return null;
  const { sprint, mergedAt } = last as { sprint?: unknown; mergedAt?: unknown };
  return typeof sprint === "number" && typeof mergedAt === "string"
    ? { sprint, mergedAt }
    : null;
};

/** The default server (down), then the live, open and resting fixtures unless under a base URL. */
async function states(): Promise<State[]> {
  const found: State[] = [
    {
      base: "",
      where: "the default server",
      layer: layerFor(null, null),
      last: null,
    },
  ];
  if (process.env.PLAYWRIGHT_BASE_URL) {
    test.info().annotations.push({
      type: "fixtures",
      description:
        "PLAYWRIGHT_BASE_URL is set: the live, open and resting fixtures need this checkout's build (B4.22's harness), so only the default server is read",
    });
    return found;
  }
  const crew = await crewOf();
  for (const fixture of FIXTURES) {
    const shown = await shownOn(crew, fixture, SPEC);
    found.push({
      base: shown.base,
      where: shown.where,
      layer: layerFor(shown.body, crew.feed.origin),
      last: lastOf(shown.body),
    });
  }
  return found;
}

/** The lead line's words in a state, and the goal (whole, as the oracle sets it) it may clip. */
const leadOf = (layer: Layer) =>
  layer.home === "resting"
    ? { text: layer.rest ?? "(no rest line)", goal: null, names: [] }
    : leadWords(layer.home, layer.rows[0] ?? []);

const squashedText = (page: Page, selector: string) =>
  page.evaluate((s) => {
    const found = document.querySelectorAll(s);
    return {
      count: found.length,
      text: (found[0]?.textContent ?? "").replace(/\s+/g, " ").trim(),
    };
  }, selector);

/** The page's text between tags, entities read: enough for a sentence in one element. */
const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

test.describe("on the default server and the feed's fixtures", () => {
  // One worker for both, so the fixtures' sites are reached once (crew.once).
  test.describe.configure({ mode: "default" });
  test.beforeAll(async () => {
    if (process.env.PLAYWRIGHT_BASE_URL) return;
    const crew = await crewOf();
    for (const fixture of FIXTURES) void reachHome(crew, fixture, SPEC);
  });

  test("K1 one record, one count: on the default server and the live, open and resting fixtures, [data-foot-count] reads N sprints merged by AI agents Ruslan directs: G on the checks alone, O on his own call. All in the Log, N the Log's count and G and O the retros' Gate and Owner (e2e/retros.ts's rule), equal to /crew's [data-keel-record] and /log's Approved cells there. E10, every plank carries its week, from the records (Eb, .crew/sprint/102/contract.md): in each state every path[data-plank] in both drawings seated by a merged sprint carries data-wash, the whole weeks from its merge's Monday (UTC, its merge.json's time, else the feed's last.mergedAt when last names it) to the newest merge's, capped at 3 (0 undated), and the pencil's and an original plank carry none", async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const want = approvals(MERGED);
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const state of await states()) {
      const where = state.where;
      const response = await page.goto(`${state.base}/`);
      expect(response?.status(), `status of / on ${where}`).toBe(200);
      const count = await squashedText(page, "[data-foot-count]");
      expect.soft(count.count, `[data-foot-count]s on ${where}`).toBe(1);
      // E10: each plank's data-wash in both drawings, by the merge records.
      {
        const want = seatWashes(
          state.layer.seats,
          state.layer.seat,
          state.last,
        );
        const planks = await planksRead(page);
        expect
          .soft(
            planks.map((p) => p.drawing).sort(),
            `E10: path[data-plank]s in the two drawings on ${where}`,
          )
          .toEqual(
            Object.keys(want)
              .flatMap(() => ["narrow", "wide"])
              .sort(),
          );
        expect
          .soft(
            planks.flatMap((p) => {
              const wash = want[p.seat];
              const expected =
                wash === null || wash === undefined ? null : String(wash);
              return p.wash === expected
                ? []
                : [
                    `${p.drawing} ${p.seat} (sprint ${p.sprint}): ${p.wash} for ${expected}`,
                  ];
            }),
            `E10: planks whose data-wash isn't the merge records' on ${where}`,
          )
          .toEqual([]);
      }
      expect.soft(count.text, `the count line on ${where}`).toBe(COUNT_TEXT);

      const crew = await page.request.get(`${state.base}/crew`);
      expect(crew.status(), `status of /crew on ${where}`).toBe(200);
      const keel = plain(
        /<p\b[^>]*data-keel-record[^>]*>([\s\S]*?)<\/p>/.exec(
          await crew.text(),
        )?.[1] ?? "",
      );
      const m =
        /(\d+) sprints merged: (\d+) on the checks alone, (\d+) on /.exec(keel);
      expect
        .soft(
          m
            ? {
                merged: Number(m[1]),
                checks: Number(m[2]),
                owner: Number(m[3]),
              }
            : keel,
          `/crew's [data-keel-record] on ${where} ("${keel}")`,
        )
        .toEqual(want);

      const log = await page.request.get(`${state.base}/log`);
      expect(log.status(), `status of /log on ${where}`).toBe(200);
      const cells = [
        ...(await log.text()).matchAll(
          /<td\b[^>]*data-label="Approved"[^>]*>([^<]*)<\/td>/g,
        ),
      ].map((cell) => (cell[1] ?? "").trim());
      expect
        .soft(
          {
            merged: cells.length,
            checks: cells.filter((c) => c === "Gate").length,
            owner: cells.filter((c) => c === "Owner").length,
          },
          `/log's Approved cells on ${where}`,
        )
        .toEqual(want);
    }
  });

  test("K3 the lead line in plain words: on the default server (down) and the live, open and resting fixtures, [data-foot-lead] reads the oracle's words from the table's first row (Newest, n: goal. By A, B and C; merged on the checks alone. / In progress, n: goal. By … so far; waiting for his call. / … drawing now / the rest line), with no Gate, Owner, — or · in it, each name in translate=no; copper only on drawing now and only while live; the same text with scripts off; from 1024 one line at every pinned window on the default server and at 1440 x 900 and 1024 x 768 on the fixtures, its head and names whole and only the goal clipped, where the band takes the wide form; since Vb (sprint 133, decision 5) in the column and split forms it shows nowhere, rule 1 the foot's first line", async ({
    page,
    browser,
  }) => {
    test.setTimeout(300_000);
    await page.addInitScript(installRgba);
    await page.addInitScript(refuseWebGl);
    for (const state of await states()) {
      const { where, layer } = state;
      const lead = leadOf(layer);
      await openHome(page, 1440, 900, state.base);
      const shown = await squashedText(page, "[data-foot-lead]");
      expect.soft(shown.count, `[data-foot-lead]s on ${where}`).toBe(1);
      expect
        .soft(shown.text, `the lead line on ${where} (${layer.home})`)
        .toBe(lead.text);
      for (const word of ["Gate", "Owner", "—", " · "])
        expect
          .soft(shown.text, `"${word}" in the lead line on ${where}`)
          .not.toContain(word);

      const read = await page.evaluate(
        ({ names }) => {
          const lead = document.querySelector("[data-foot-lead]");
          const all = lead ? [lead, ...lead.querySelectorAll("*")] : [];
          const own = (el: Element) =>
            [...el.childNodes]
              .filter((n) => n.nodeType === Node.TEXT_NODE)
              .map((n) => n.textContent ?? "")
              .join("")
              .trim();
          const rgba = (
            window as Window & { __rgba?: (c: string) => number[] | null }
          ).__rgba;
          const probe = document.createElement("span");
          probe.style.color = "var(--accent)";
          document.body.append(probe);
          const accent = rgba?.(getComputedStyle(probe).color) ?? null;
          probe.remove();
          const isAccent = (value: string) => {
            const c = rgba?.(value);
            return Boolean(
              c &&
                accent &&
                c
                  .slice(0, 3)
                  .every((v, i) => Math.abs(v - (accent[i] ?? -9)) <= 1),
            );
          };
          const record = document.querySelector("[data-foot-record]");
          const copper = (
            record ? [record, ...record.querySelectorAll("*")] : []
          )
            .filter((el) => el.getClientRects().length > 0 && own(el) !== "")
            .filter((el) => isAccent(getComputedStyle(el).color))
            .map((el) => ({
              text: own(el),
              inDrawing: Boolean(el.closest("[data-drawing]")),
            }));
          const drawing = lead?.querySelector("[data-drawing]") ?? null;
          return {
            names: names.map((name) => {
              const holders = all.filter((el) => own(el) === name);
              return {
                name,
                holders: holders.length,
                translateNo: holders.every(
                  (el) =>
                    el.closest("[translate]")?.getAttribute("translate") ===
                    "no",
                ),
              };
            }),
            copper,
            drawing: drawing
              ? {
                  text: (drawing.textContent ?? "").trim(),
                  copper: isAccent(getComputedStyle(drawing).color),
                }
              : null,
          };
        },
        { names: lead.names },
      );
      for (const name of read.names)
        expect
          .soft(
            name,
            `${name.name} in its own element with translate="no" on ${where}`,
          )
          .toEqual({ name: name.name, holders: 1, translateNo: true });
      if (layer.home === "live") {
        expect
          .soft(read.drawing, `[data-drawing] in the lead line on ${where}`)
          .toEqual({ text: "drawing now", copper: true });
        expect
          .soft(
            read.copper.filter((c) => !c.inDrawing),
            `copper outside "drawing now" on ${where}`,
          )
          .toEqual([]);
      } else {
        expect
          .soft(read.drawing, `[data-drawing] on ${where} (${layer.home})`)
          .toBeNull();
        expect
          .soft(read.copper, `copper in the foot on ${where} (${layer.home})`)
          .toEqual([]);
      }

      const off = await browser.newContext({
        javaScriptEnabled: false,
        viewport: { width: 1440, height: 900 },
        baseURL: test.info().project.use.baseURL,
      });
      try {
        const bare = await off.newPage();
        await bare.goto(`${state.base}/`);
        expect
          .soft(
            await squashedText(bare, "[data-foot-lead]"),
            `the lead line with scripts off on ${where}`,
          )
          .toEqual({ count: 1, text: shown.text });
      } finally {
        await off.close();
      }

      const windows =
        state.base === ""
          ? WIDE
          : ([
              [1440, 900],
              [1024, 768],
            ] as const);
      for (const size of windows) {
        await openHome(page, size[0], size[1], state.base);
        // The goal's words without the oracle's full stop: the element holding them may clip.
        const goal = lead.goal?.replace(/[.!?]$/, "") ?? "";
        const w = `${sized(size)} on ${where}`;
        // Sprint 133 (Vb, decision 5): in the column and split forms the lead line leaves the foot
        // in every state, the face carrying the plank's state there since Va, and rule 1 takes the
        // foot's first line (.crew/sprint/133/retired.md).
        const form = await bandForm(page);
        if (form === "column" || form === "split") {
          expect
            .soft(
              await page.evaluate(() =>
                [...document.querySelectorAll("[data-foot-lead]")].some(
                  (el) =>
                    el.getClientRects().length > 0 &&
                    el.checkVisibility({
                      visibilityProperty: true,
                      opacityProperty: true,
                    }),
                ),
              ),
              `the lead line shown in the ${form} form at ${w}`,
            )
            .toBe(false);
          continue;
        }
        const line = await paintedText(page, "[data-foot-lead]", goal);
        expect.soft(line.lines, `the lead line's lines at ${w}`).toBe(1);
        expect
          .soft(
            line.clipped,
            `the lead line's words clipped, the goal aside, at ${w}`,
          )
          .toEqual([]);
        if (goal)
          expect
            .soft(
              line.exempt,
              `the goal in an element of its own (the one that may clip) at ${w}`,
            )
            .toMatch(/^<[a-z]/);
      }
    }
  });
});

test("K2 one line, or the fold: at every pinned window from 1024 the count line is one line and [data-foot-record]'s height is W11's (HEIGHTS), its shown text the whole line with All in the Log except at 1024 x 768, where it reads N sprints merged by AI agents Ruslan directs: O on his own call. All in the Log while its accessible text and its print text hold the whole sentence; below 1024 (390 x 664, 768 x 1024) it shows the whole sentence", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.addInitScript(refuseWebGl);
  const heights = new Map(HEIGHTS.map(([w, h, , , foot]) => [at(w, h), foot]));
  for (const size of WIDE) {
    const k = sized(size);
    await openHome(page, size[0], size[1]);
    const folded = FOLDED.some(([w, h]) => w === size[0] && h === size[1]);
    const line = await paintedText(page, "[data-foot-count]");
    expect.soft(line.found, `[data-foot-count] at ${k}`).toBe(true);
    expect.soft(line.lines, `the count line's lines at ${k}`).toBe(1);
    expect
      .soft(line.text, `the count line's shown text at ${k}`)
      .toBe(folded ? FOLDED_TEXT : COUNT_TEXT);
    const height = await page.evaluate(
      (s) => document.querySelector(s)?.getBoundingClientRect().height ?? -1,
      FOOT_RECORD,
    );
    const want = heights.get(k) ?? Number.NaN;
    expect
      .soft(
        Math.abs(height - want),
        `${FOOT_RECORD}'s height at ${k}: ${height}, W11's ${want}`,
      )
      .toBeLessThanOrEqual(0.5);
    if (folded) {
      const aria = ariaText(
        await page.locator("[data-foot-count]").ariaSnapshot(),
      );
      expect
        .soft(aria, `the count line's accessible text at ${k}`)
        .toContain(countLine(MERGED));
      await page.emulateMedia({ media: "print" });
      const printed = await paintedText(page, "[data-foot-count]");
      expect
        .soft(printed.text, `the count line's print text at ${k}`)
        .toContain(countLine(MERGED));
      await page.emulateMedia({ media: "screen" });
    }
  }
  for (const size of [
    [390, 664],
    [768, 1024],
  ] as const) {
    await openHome(page, size[0], size[1]);
    expect
      .soft(
        (await paintedText(page, "[data-foot-count]")).text,
        `the count line's shown text at ${sized(size)}`,
      )
      .toBe(COUNT_TEXT);
  }
});

/** /read's notes block as a visitor meets it, read with page.evaluate alone. */
function readNotesOnRead(page: Page) {
  return page.evaluate((bio) => {
    const squashed = (el: Element | null) =>
      (el?.textContent ?? "").replace(/\s+/g, " ").trim();
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const own = (el: Element) =>
      [...el.childNodes]
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent ?? "")
        .join("")
        .replace(/\s+/g, " ")
        .trim();
    const header = document.querySelector("main > header");
    const blocks = [...(header?.querySelectorAll("[data-notes]") ?? [])];
    const block = blocks[0] ?? null;
    const bioEl =
      [...(header?.querySelectorAll("*") ?? [])]
        .filter((el) => squashed(el) === bio)
        .at(-1) ?? null;
    const contact = header?.querySelector("#contact") ?? null;
    const follows = (a: Element | null, b: Element | null) =>
      Boolean(
        a &&
          b &&
          a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
    const label =
      (block ? [...block.querySelectorAll("*")] : []).find(
        (el) => own(el) === "Notes",
      ) ?? null;
    const anchors = [...(block?.querySelectorAll("a[data-note]") ?? [])];
    return {
      blocks: blocks.length,
      label: label
        ? { shown: shown(label), first: follows(label, anchors[0] ?? null) }
        : null,
      afterBio: follows(bioEl, block),
      // Right after #contact (Atlas's call, sprint 97): its next element.
      afterContact: Boolean(block && contact?.nextElementSibling === block),
      notes: anchors.map((a) => ({
        slug: a.getAttribute("data-note") ?? "",
        text: squashed(a),
        href: a.getAttribute("href") ?? "",
        shown: shown(a),
        item: squashed(a.closest("li")),
      })),
    };
  }, profile.bio);
}

/** The notes /read must carry: all five the oracle finds in content/work.ts, in its order. */
const READ_NOTES = notesOf(caseStudies).map((note) => ({
  slug: note.slug,
  text: note.lead,
  href: noteHref(note.slug),
  shown: true,
}));

/** /read's contact links' top and bottom on main's build (no notes), read at f326b74's product. */
const READ_CONTACT_MAIN: readonly (readonly [
  Size,
  readonly [number, number],
])[] = [
  [
    [375, 548],
    [336.171875, 380.171875],
  ],
  [
    [360, 560],
    [357.765625, 401.765625],
  ],
];

async function readOpen(page: Page, [width, height]: Size) {
  await page.setViewportSize({ width, height });
  const response = await page.goto("/read");
  expect(
    response?.status(),
    `status of /read at ${sized([width, height])}`,
  ).toBe(200);
  await page.evaluate(() => document.fonts.ready);
}

async function readWithoutScripts(browser: Browser, [width, height]: Size) {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width, height },
    baseURL: test.info().project.use.baseURL,
  });
  const page = await context.newPage();
  const response = await page.goto("/read");
  expect(response?.status(), "status of /read without scripts").toBe(200);
  return { context, page };
}

test("K5 /read keeps his calls: at 390 x 844, 1440 x 900 and 320 x 568, with scripts on and off and in print, main > header holds one [data-notes] right after #contact (Atlas's call, sprint 97), its label Notes, then the five notes in the table's order, each a[data-note] reading its lead from content/work.ts, href /work/<slug>#decisions, its item holding the short name; by Tab at 390 and 1440 they come in order right after the contact links, each meeting WCAG 2.5.8; at 375 x 548 and 360 x 560 the contact links' top and bottom within 1 px of main's (production's); axe strict clean at 390 and 1440 in both schemes; in forced colours each draws as a link; no sideways scroll at 320; each lead at most twice in /read's HTML", async ({
  page,
  browser,
}) => {
  test.setTimeout(240_000);
  expect(READ_NOTES.length, "the notes content/work.ts holds").toBe(5);
  const shorts = notesOf(caseStudies).map((n) => n.short);
  const sizes: Size[] = [
    [390, 844],
    [1440, 900],
    [320, 568],
  ];
  const check = (
    read: Awaited<ReturnType<typeof readNotesOnRead>>,
    where: string,
  ) => {
    expect.soft(read.blocks, `[data-notes] in main > header ${where}`).toBe(1);
    expect
      .soft(read.label, `the label Notes, shown, before the notes ${where}`)
      .toEqual({ shown: true, first: true });
    expect.soft(read.afterBio, `the notes after the bio ${where}`).toBe(true);
    expect
      .soft(read.afterContact, `the notes right after #contact ${where}`)
      .toBe(true);
    expect
      .soft(
        read.notes.map(({ slug, text, href, shown }) => ({
          slug,
          text,
          href,
          shown,
        })),
        `the notes ${where}`,
      )
      .toEqual(READ_NOTES);
    read.notes.forEach((note, i) => {
      expect
        .soft(note.item, `${note.slug}'s item holds its short name ${where}`)
        .toContain(shorts[i] ?? "(none)");
    });
  };
  for (const size of sizes) {
    await readOpen(page, size);
    check(await readNotesOnRead(page), `at ${sized(size)}`);
    await page.emulateMedia({ media: "print" });
    check(await readNotesOnRead(page), `in print at ${sized(size)}`);
    await page.emulateMedia({ media: "screen" });
    const off = await readWithoutScripts(browser, size);
    try {
      check(
        await readNotesOnRead(off.page),
        `with scripts off at ${sized(size)}`,
      );
    } finally {
      await off.context.close();
    }
  }

  for (const size of [
    [390, 844],
    [1440, 900],
  ] as const) {
    const where = sized(size);
    await readOpen(page, size);
    // Tab from main's own focus to the last note.
    await page.evaluate(() =>
      (document.querySelector("main") as HTMLElement).focus(),
    );
    const contactHrefs = profile.links.map((link) => link.href);
    const noteHrefs = READ_NOTES.map((n) => n.href);
    const stops: string[] = [];
    for (let press = 0; press < 40; press++) {
      await page.keyboard.press("Tab");
      const href = await page.evaluate(
        () => document.activeElement?.getAttribute("href") ?? "",
      );
      stops.push(href);
      if (href === noteHrefs.at(-1)) break;
    }
    // The contact links, then the notes, with nothing between them.
    const from = stops.indexOf(contactHrefs[0] ?? "");
    expect
      .soft(
        from < 0 ? stops : stops.slice(from),
        `the contact links then the notes by Tab at ${where} (stops: ${stops.join(", ")})`,
      )
      .toEqual([...contactHrefs, ...noteHrefs]);
    const targets: Target[] = await page.evaluate(() =>
      [...document.querySelectorAll("main :is(a[href], button)")]
        .filter((el) => el.getClientRects().length > 0)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return {
            what: el.getAttribute("data-note") ?? "",
            box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
          };
        }),
    );
    for (const target of targets.filter((t) => t.what !== ""))
      expect
        .soft(
          meets258(target, targets),
          `${target.what}'s note meets WCAG 2.5.8 at ${where}: ${JSON.stringify(target.box)}`,
        )
        .toBe(true);
    for (const scheme of SCHEMES) {
      await page.emulateMedia({ colorScheme: scheme });
      await readOpen(page, size);
      const axe = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect
        .soft(
          axe.violations.map(
            (v) =>
              `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
          ),
          `axe on /read at ${where}, ${scheme}`,
        )
        .toEqual([]);
    }
    await page.emulateMedia({ colorScheme: "light", forcedColors: "active" });
    await readOpen(page, size);
    const forced = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.color = "LinkText";
      document.body.append(probe);
      const link = getComputedStyle(probe).color;
      probe.remove();
      return [...document.querySelectorAll("main > header a[data-note]")].map(
        (a) => ({
          slug: a.getAttribute("data-note"),
          link: getComputedStyle(a).color === link,
        }),
      );
    });
    expect
      .soft(forced, `the notes in forced colours at ${where}`)
      .toEqual(READ_NOTES.map((n) => ({ slug: n.slug, link: true })));
    await page.emulateMedia({ forcedColors: "none" });
  }

  await readOpen(page, [320, 568]);
  expect
    .soft(await horizontalOverflow(page), "/read's sideways scroll at 320")
    .toBe(0);

  // The contact row holds production's place on the short phones (Atlas's call: the notes pushed
  // it from 380 to 567 px at 375 x 548). Main's reads, f326b74's product, as K7's.
  for (const [size, was] of READ_CONTACT_MAIN) {
    await readOpen(page, size);
    const row = await page.evaluate(() => {
      const links = [...document.querySelectorAll("#contact a")].map((a) =>
        a.getBoundingClientRect(),
      );
      return [
        Math.min(...links.map((r) => r.top)),
        Math.max(...links.map((r) => r.bottom)),
      ];
    });
    expect
      .soft(
        row.every((v, i) => Math.abs(v - (was[i] ?? Number.NaN)) <= 1),
        `/read's contact links at ${sized(size)}: ${JSON.stringify(row)}, main's ${JSON.stringify(was)}`,
      )
      .toBe(true);
  }

  const html = await (await page.request.get("/read")).text();
  for (const note of READ_NOTES) {
    const times = html.split(note.text).length - 1;
    expect
      .soft(times, `"${note.text}" in /read's HTML`)
      .toBeGreaterThanOrEqual(1);
    expect
      .soft(times, `"${note.text}" in /read's HTML, at most twice`)
      .toBeLessThanOrEqual(2);
  }
});

/**
 * K7's record of main's contact links (the title block's links, profile.links): the top of the
 * highest and the bottom of the lowest shown one at each pinned window, WebGL refused. Read by this
 * check on main's build (82a70ef's product, the sprint's base f326b74) from its "K7 links"
 * annotations.
 */
const MAIN_LINKS: Record<string, readonly [number, number]> = {
  "1920 x 1080": [1021.828125, 1048.171875],
  "1920 x 950": [891.828125, 918.171875],
  "1536 x 715": [660.21875, 686.5625],
  "1512 x 865": [807.5, 833.84375],
  "1470 x 840": [782.953125, 809.296875],
  "1440 x 900": [841.859375, 868.203125],
  "1440 x 790": [733.859375, 760.203125],
  "1440 x 700": [645.5, 671.84375],
  "1366 x 625": [571.890625, 598.109375],
  "1366 x 595": [541.890625, 568.109375],
  "1280 x 800": [743.796875, 769.890625],
  "1280 x 680": [625.984375, 652.078125],
  "1180 x 740": [697.03125, 722.984375],
  "1024 x 768": [725.265625, 751],
  "1024 x 640": [597.265625, 623],
  "792 x 575": [261.859375, 305.859375],
  "768 x 1024": [390.296875, 434.296875],
  "430 x 746": [397.4375, 441.4375],
  "412 x 780": [397.375, 441.375],
  "393 x 659": [416.25, 460.25],
  "390 x 844": [416.25, 460.25],
  "390 x 664": [416.25, 460.25],
  "375 x 548": [290.4375, 334.4375],
  "360 x 560": [290.4375, 334.4375],
  "320 x 568": [406.03125, 450.03125],
};

/**
 * Fa's contact links below 768 (sprint 106): the ship stands between the notes and the crew line,
 * which gains its dated second line, so the links stand under both. Read by K7's own read ("K7
 * links") on forge/106 at d8a32b0, the default server, WebGL refused. From 768 to 1023 the band
 * stays where it was and the second line's 18 px adds to Ea's 24 (FA_TABLET_DROP).
 */
/*
 * Sprint 118 (Ha) re-records them, the plan's priced move (.crew/sprint/116/plan.md, Ha; Atlas's
 * ruling 5 on bceb33b): the plank's strip stands where the crew line stood, 9 px taller below 768
 * and 16 px from 768 to 1023 (HA_DROP). Read by K7's own read on the sprint head 644e230; Fa's tops
 * were 590.83, 585.05, 597.89, 596.94, 596.94, 466.36, 461.59 and 505.47.
 */
const FA_LINKS: Record<string, readonly [number, number]> = {
  "430 x 746": [599.828125, 643.828125],
  "412 x 780": [594.046875, 638.046875],
  "393 x 659": [606.890625, 650.890625],
  "390 x 844": [605.9375, 649.9375],
  "390 x 664": [605.9375, 649.9375],
  "375 x 548": [475.359375, 519.359375],
  "360 x 560": [470.59375, 514.59375],
  "320 x 568": [514.46875, 558.46875],
};
/** Ha's strip over the crew line it replaced, from 768 to 1023 (sprint 118). */
const HA_DROP = 16;
const FA_TABLET_DROP = 24 + 18 + HA_DROP;
/**
 * Sprint 120 (Hb2, rule 3; Iris's direction B): from 768 to 1023 the strip and the since line leave
 * their place above the links for the band's foot, so the links rise by all of it and stand at
 * main's places again (the contract: "the contact links only rise").
 */
const HB2_TABLET_RISE = FA_TABLET_DROP;

/** The contact links' extent, and the key's shown weeks and rows. */
function linksAndWake(page: Page) {
  return page.evaluate(
    (hrefs) => {
      const shown = (el: Element) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      const links = [...document.querySelectorAll("main > header a[href]")]
        .filter((a) => hrefs.includes(a.getAttribute("href") ?? ""))
        .filter(shown)
        .map((a) => a.getBoundingClientRect());
      return {
        links: links.length,
        top: Math.min(...links.map((r) => r.top)),
        bottom: Math.max(...links.map((r) => r.bottom)),
        // Sprint 101 (Ea): the wake left /, and the key's rows carry its weeks, with counts.
        weeks: [...document.querySelectorAll("[data-ship-key] [data-week]")]
          .filter(shown)
          .map((el) => el.getAttribute("data-from")),
        dates: [...document.querySelectorAll("[data-ship-key] [data-week]")]
          .filter(shown)
          .map((el) => (el.textContent ?? "").replace(/\s+/g, " ").trim()),
      };
    },
    profile.links.map((link) => link.href),
  );
}

test("K7 nothing on the first screen moves: at every pinned window from 1024 the contact links' top and bottom are within 1 px of main's, and from 768 to 1023 they are at main's places within 2 px (58 px lower from Ea to Ha, sprints 101 to 118: the crew line's 18 px line and 6 px gap, its second line's 18 px, the strip's 16 px more; since Hb2, sprint 120, the strip and the since line stand under the band, so the links rise by all of it), and below 768 within 2 px of their places under the ship and its caption (Ha's, sprint 118, 9 px under Fa's: their foot 650 at 390 x 664 and 390 x 844, 651 at 393 x 659, 638 at 412 x 780, 644 at 430 x 746, 519 at 375 x 548, 515 at 360 x 560, 558 at 320 x 568; until Fa 24 px under main's), and at 1440 x 900 and 1366 x 595 the key ([data-ship-key], since sprint 101's Ea; the wake's, before) shows the same weeks and counts as with main's foot (its count line N sprints merged by AI agents Ruslan directs., its lead one word); the sky, band and foot heights are W11's (HEIGHTS, phone-window.spec.ts) and K2's", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.addInitScript(refuseWebGl);
  const moved: string[] = [];
  for (const size of PINNED) {
    const k = sized(size);
    await openHome(page, size[0], size[1]);
    const read = await linksAndWake(page);
    test.info().annotations.push({
      type: "K7 links",
      description: `${k}: [${read.top}, ${read.bottom}]`,
    });
    // Sprint 101 (Ea, E5): below 1024 the crew line above the links moves them 24 px, 2 px allowed.
    // Sprint 106 (Fa): from 768 to 1023 its second line adds 18 px; below 768 the links stand
    // under the ship and its caption, at Fa's own reads (FA_LINKS).
    const was = FA_LINKS[k] ?? MAIN_LINKS[k];
    const drop = FA_LINKS[k]
      ? 0
      : size[0] < 1024
        ? FA_TABLET_DROP - HB2_TABLET_RISE
        : 0;
    const slack = size[0] < 1024 ? 2 : 1;
    if (
      !was ||
      Math.abs(read.top - was[0] - drop) > slack ||
      Math.abs(read.bottom - was[1] - drop) > slack
    )
      moved.push(
        `${k}: [${read.top}, ${read.bottom}], main's ${JSON.stringify(was ?? "unread")}`,
      );
    if (
      (size[0] === 1440 && size[1] === 900) ||
      (size[0] === 1366 && size[1] === 595)
    ) {
      await page.evaluate((n) => {
        const count = document.querySelector("[data-foot-count]");
        const link = count?.querySelector('a[href="/log"]');
        if (count) {
          const claim = document.createElement("span");
          claim.className = "foot-claim";
          claim.textContent = `${n} sprints merged by AI agents Ruslan directs.`;
          count.replaceChildren(claim, " ", ...(link ? [link] : []));
        }
        const lead = document.querySelector("[data-foot-lead]");
        if (lead) lead.textContent = "x";
      }, MERGED.length);
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(done)),
      );
      const main = await linksAndWake(page);
      expect
        .soft(read.weeks, `the key's weeks at ${k}, against main's foot`)
        .toEqual(main.weeks);
      expect
        .soft(
          read.dates,
          `the key's rows (dates and counts) at ${k}, against main's foot`,
        )
        .toEqual(main.dates);
      expect
        .soft(read.weeks.length, `the key's weeks shown at ${k}`)
        .toBeGreaterThan(0);
    }
  }
  expect
    .soft(
      Object.keys(MAIN_LINKS).length,
      "main's record of the links, a window each",
    )
    .toBe(PINNED.length);
  expect
    .soft(
      moved,
      "contact links moved against main's (at main's own from 768 to 1023 since Hb2, Ha's places below 768), 1 px allowed from 1024 and 2 px below",
    )
    .toEqual([]);
});

test("K8 still, light, for every reader: CLS 0 over load plus 2 s on cold contexts on / at 1440 x 900, 1024 x 768 and 390 x 664 and on /read at 390 x 844 and 1440 x 900; axe strict clean on / at 1440 x 900 and 1024 x 768 in both schemes; the lead line in --muted at 4.5:1 on its ground in both schemes", async ({
  browser,
  page,
}) => {
  test.setTimeout(180_000);
  for (const [path, width, height] of [
    ["/", 1440, 900],
    ["/", 1024, 768],
    ["/", 390, 664],
    ["/read", 390, 844],
    ["/read", 1440, 900],
  ] as const) {
    const context = await browser.newContext({
      viewport: { width, height },
      baseURL: test.info().project.use.baseURL,
    });
    try {
      const cold = await context.newPage();
      await watchLayoutShift(cold);
      const response = await cold.goto(path);
      expect(
        response?.status(),
        `status of ${path} at ${at(width, height)}`,
      ).toBe(200);
      await cold.evaluate(() => document.fonts.ready);
      await cold.evaluate(() => new Promise((done) => setTimeout(done, 2000)));
      const cls = await cold.evaluate(
        () => (window as Window & { __cls?: number }).__cls ?? Number.NaN,
      );
      expect.soft(cls, `CLS on ${path} at ${at(width, height)}`).toBe(0);
    } finally {
      await context.close();
    }
  }

  await page.addInitScript(installRgba);
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const [width, height] of [
      [1440, 900],
      [1024, 768],
    ] as const) {
      const where = `${at(width, height)}, ${scheme}`;
      await openHome(page, width, height);
      const axe = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect
        .soft(
          axe.violations.map(
            (v) =>
              `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
          ),
          `axe on / at ${where}`,
        )
        .toEqual([]);
      if (width !== 1440) continue;
      const tokens = await resolveColors(page);
      const lead = await page.evaluate(() => {
        const rgba = (
          window as Window & { __rgba?: (c: string) => number[] | null }
        ).__rgba;
        const el = document.querySelector("[data-foot-lead]");
        if (!el) return null;
        let bg: number[] | null = null;
        for (let at: Element | null = el; at && !bg; at = at.parentElement) {
          const fill = rgba?.(getComputedStyle(at).backgroundColor);
          if (fill && (fill[3] ?? 0) > 0) bg = fill;
        }
        return {
          color: rgba?.(getComputedStyle(el).color) ?? null,
          bg:
            bg ??
            rgba?.(getComputedStyle(document.body).backgroundColor) ??
            null,
        };
      });
      const muted = tokens["--muted"]?.rgba ?? null;
      expect
        .soft(
          lead?.color
            ?.slice(0, 3)
            .every((v, i) => Math.abs(v - (muted?.[i] ?? -9)) <= 1),
          `the lead line's colour is --muted at ${where}: ${JSON.stringify(lead?.color)} against ${JSON.stringify(muted)}`,
        )
        .toBe(true);
      const ground = composite(
        (lead?.bg ?? [255, 255, 255, 1]) as [number, number, number, number],
        [255, 255, 255],
      );
      const ink: Rgb = composite(
        (lead?.color ?? [255, 255, 255, 1]) as [number, number, number, number],
        ground,
      );
      expect
        .soft(contrast(ink, ground), `the lead line's contrast at ${where}`)
        .toBeGreaterThanOrEqual(4.5);
    }
  }
});

test("K9 the short names stay read: at 390 x 664 each shown [data-notes] item's accessible text holds its note's lead and its short name (visually hidden on phones, never display: none)", async ({
  page,
}) => {
  await page.addInitScript(refuseWebGl);
  await openHome(page, 390, 664);
  const notes = notesOf(caseStudies);
  const items = page.locator("main > header [data-notes] li");
  const n = await items.count();
  expect(n, "[data-notes] items at 390 x 664").toBe(notes.length);
  for (let i = 0; i < n; i++) {
    const note = notes[i];
    const text = ariaText(await items.nth(i).ariaSnapshot());
    expect
      .soft(text, `item ${i + 1}'s accessible text at 390 x 664`)
      .toContain(note?.lead ?? "(none)");
    expect
      .soft(text, `item ${i + 1}'s accessible text at 390 x 664`)
      .toContain(note?.short ?? "(none)");
  }
});
