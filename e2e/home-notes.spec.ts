import AxeBuilder from "@axe-core/playwright";
import { type Browser, expect, type Page, test } from "@playwright/test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { profile } from "../content/profile";
import { type CaseStudy, caseStudies } from "../content/work";
import { type Box, insideViewport, PINNED } from "./first-screen";
import {
  COLOR_TOKENS,
  composite,
  contrast,
  horizontalOverflow,
  installRgba,
  type Rgb,
  SCHEMES,
  watchLayoutShift,
} from "./helpers";
import {
  FLAGSHIP,
  FLAGSHIP_ALONE,
  NOTES,
  noteHref,
  notesOf,
  placementAt,
  withDecisionsMoved,
  withLead,
  withoutLeads,
} from "./notes";
import { bioParts } from "./retros";

// Ja, his calls in the first window (.crew/sprint/95/first-contract.md, J1 to J8; plan.md, calls 1
// to 3; Forge's markup in .crew/sprint/96/decisions.md). Five of Ruslan's own Key decisions, one per
// system and each his lead verbatim, stand under his lead where the key plan stands in one column,
// as a "Note" line in each key-plan row where it stands in two, and above the contact links on
// phones; the flagship's alone where five don't fit. J9 is Iris's read, not a test. The hooks are
// the contract's: `a[data-note="<slug>"]`, one `[data-notes]` in `main > header`, the rows' notes in
// `li[data-system]`. Every read is by page.evaluate, so it holds with scripts off too.

const AXE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

type Size = readonly [number, number];
const at = ([w, h]: Size) => `${w} x ${h}`;

/** J3's windows: every pinned window and the suite's default, 1280 x 720. */
const WINDOWS: readonly Size[] = [...PINNED, [1280, 720]];

/** The notes the table shows at a window: the flagship's alone where five don't fit (J3). */
const notesAt = ([w, h]: Size) =>
  placementAt(w, h) === "none"
    ? []
    : FLAGSHIP_ALONE.some(([fw, fh]) => fw === w && fh === h)
      ? NOTES.filter((note) => note.slug === FLAGSHIP)
      : NOTES;

/** The lead the title block shows: the bio's first two sentences (B1.2). */
const LEAD = bioParts(profile.bio).slice(0, 2).join(" ");

/** `/` at a size, with the web fonts in. */
async function openHome(page: Page, [width, height]: Size) {
  await page.setViewportSize({ width, height });
  const response = await page.goto("/");
  expect(response?.status(), `status of / at ${at([width, height])}`).toBe(200);
  await page.evaluate(() => document.fonts.ready);
}

/** A context with scripts off, `/` loaded at a size. Read it by page.evaluate alone. */
async function openWithoutScripts(browser: Browser, [width, height]: Size) {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width, height },
  });
  const page = await context.newPage();
  const response = await page.goto("/");
  expect(
    response?.status(),
    `status of / without scripts at ${at([width, height])}`,
  ).toBe(200);
  return { context, page };
}

/**
 * Every note on the page: those shown (a box and visible) with their text, href, box and placement,
 * and for each hidden one whether it or an ancestor is `display: none`. Also the lead's box, the
 * first contact link's, each label ("Notes" or "Note" as an element's own text) in its placement,
 * and each shown note's short name (its `li`'s text past the note's, under the lead).
 */
function readNotes(page: Page) {
  return page.evaluate((lead) => {
    const squashed = (el: Element) =>
      (el.textContent ?? "").replace(/\s+/g, " ").trim();
    const box = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    };
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const ownText = (el: Element) =>
      [...el.childNodes]
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent ?? "")
        .join("")
        .replace(/\s+/g, " ")
        .trim();
    const header = document.querySelector("main > header");
    const placementOf = (a: Element) =>
      a.closest("li[data-system]")
        ? "rows"
        : a.closest("[data-notes]") && header?.contains(a)
          ? "lead"
          : "other";
    const all = [...document.querySelectorAll("main a[data-note]")];
    const notes = all.filter(shown).map((a) => ({
      slug: a.getAttribute("data-note") ?? "",
      text: squashed(a),
      href: a.getAttribute("href") ?? "",
      box: box(a),
      placement: placementOf(a) as "rows" | "lead" | "other",
      system: a.closest("li[data-system]")?.getAttribute("data-system") ?? null,
    }));
    const hidden = all
      .filter((a) => !shown(a))
      .map((a) => {
        let undisplayed = false;
        for (let el: Element | null = a; el; el = el.parentElement) {
          if (getComputedStyle(el).display === "none") undisplayed = true;
        }
        return {
          slug: a.getAttribute("data-note") ?? "",
          placement: placementOf(a),
          undisplayed,
        };
      });
    // The labels: shown elements whose own text is the label's word, in a placement.
    const labelsIn = (root: Element | null, word: string) =>
      root
        ? [root, ...root.querySelectorAll("*")]
            .filter((el) => shown(el) && ownText(el) === word)
            .map((el) => ({
              box: box(el),
              // It comes before every note in its placement, in the document.
              before: [...root.querySelectorAll("a[data-note]")].every(
                (a) =>
                  (el.compareDocumentPosition(a) &
                    Node.DOCUMENT_POSITION_FOLLOWING) !==
                  0,
              ),
            }))
        : [];
    const notesBlocks = [...document.querySelectorAll("[data-notes]")];
    const leadLabels = notesBlocks.flatMap((block) => labelsIn(block, "Notes"));
    const rowLabels = [...document.querySelectorAll("li[data-system]")]
      .filter((li) => [...li.querySelectorAll("a[data-note]")].some(shown))
      .map((li) => ({
        system: li.getAttribute("data-system") ?? "",
        labels: labelsIn(li, "Note"),
      }));
    // A shown note's short name, under the lead: its li's shown text past the note's.
    const shorts = all
      .filter((a) => shown(a) && placementOf(a) === "lead")
      .map((a) => {
        const li = a.closest("li");
        const rest = li
          ? [...li.querySelectorAll("*")]
              .filter((el) => el !== a && !a.contains(el) && shown(el))
              .filter((el) => ownText(el) !== "")
              .map((el) => ownText(el))
              .join(" ")
          : "";
        return { slug: a.getAttribute("data-note") ?? "", short: rest };
      });
    // The text a visitor sees in the notes' blocks outside the notes themselves: labels, short names.
    const blockWords = notesBlocks
      .flatMap((block) => [block, ...block.querySelectorAll("*")])
      .concat(
        [...document.querySelectorAll("li[data-system] a[data-note]")].flatMap(
          (a) => {
            const line = a.parentElement;
            return line && !line.matches("li[data-system]")
              ? [line, ...line.querySelectorAll("*")]
              : [];
          },
        ),
      )
      .filter((el) => shown(el) && !el.closest("a[data-note]"))
      .map(ownText)
      .filter(Boolean);
    const leadEl =
      [...(header?.querySelectorAll("*") ?? [])]
        .filter((el) => squashed(el).includes(lead))
        .at(-1) ?? null;
    const contact = [
      ...(header?.querySelectorAll("a[href]:not([data-note])") ?? []),
    ].filter(shown);
    return {
      viewport: {
        width: document.documentElement.clientWidth,
        height: innerHeight,
      },
      notes,
      hidden,
      leadLabels,
      rowLabels,
      shorts,
      blockWords,
      lead: leadEl ? box(leadEl) : null,
      firstContact: contact[0] ? box(contact[0]) : null,
      notesBlocks: notesBlocks.length,
      shownBlocks: notesBlocks.filter(shown).length,
    };
  }, LEAD);
}

// ---------------------------------------------------------------------------------------------

test("J1 his calls, verbatim: with scripts on and off at 1440 x 900, 1366 x 625, 390 x 664 and 320 x 568 the shown notes are the table's in its order (five, five, five, then the flagship's alone), each its lead read from content/work.ts, each href /work/<slug>#decisions, which answers 200 with the lead in its #decisions; the label reads Notes under the lead and on phones and Note in a row, and the short names carry no digit", async ({
  page,
  browser,
}) => {
  test.setTimeout(150_000);
  // The oracle reads the file: every table row is a lead in its study's Key decisions today.
  expect(
    notesOf(caseStudies).map((n) => n.slug),
    "the table's leads, each found in its study's Key decisions in content/work.ts",
  ).toEqual(NOTES.map((n) => n.slug));
  expect
    .soft(
      NOTES.filter((n) => /\d/.test(n.short)).map((n) => n.short),
      "short names with a digit",
    )
    .toEqual([]);

  for (const size of [
    [1440, 900],
    [1366, 625],
    [390, 664],
    [320, 568],
  ] as const) {
    const want = notesAt(size);
    await openHome(page, size);
    const on = await readNotes(page);
    const off = await openWithoutScripts(browser, size);
    const offRead = await readNotes(off.page);
    await off.context.close();
    for (const [mode, read] of [
      ["scripts on", on],
      ["scripts off", offRead],
    ] as const) {
      const where = `${at(size)}, ${mode}`;
      expect
        .soft(
          read.notes.map((n) => n.slug),
          `the shown notes at ${where}`,
        )
        .toEqual(want.map((n) => n.slug));
      expect
        .soft(
          read.notes.map((n) => n.text),
          `the shown notes' words at ${where}`,
        )
        .toEqual(want.map((n) => n.lead));
      expect
        .soft(
          read.notes.map((n) => n.href),
          `the shown notes' hrefs at ${where}`,
        )
        .toEqual(want.map((n) => noteHref(n.slug)));
      const rows = placementAt(size[0], size[1]) === "rows";
      if (rows) {
        for (const row of read.rowLabels) {
          expect
            .soft(
              row.labels.length,
              `"Note" labels shown in ${row.system}'s row at ${where}`,
            )
            .toBe(1);
        }
        expect
          .soft(read.rowLabels.length, `rows with a shown note at ${where}`)
          .toBe(want.length);
      } else {
        expect
          .soft(
            read.leadLabels.length,
            `"Notes" labels shown under the lead at ${where}`,
          )
          .toBe(1);
      }
      expect
        .soft(
          read.blockWords.filter((w) => /\d/.test(w)),
          `words with a digit beside the notes at ${where}`,
        )
        .toEqual([]);
    }
    if (size[0] === 1440) {
      // Under the lead from 1024, each note's short name, the crew's label for its system.
      expect
        .soft(on.shorts, "the short names beside the notes at 1440 x 900")
        .toEqual(NOTES.map((n) => ({ slug: n.slug, short: n.short })));
    }
  }

  // Each href answers 200, and its Key decisions hold the lead.
  for (const note of NOTES) {
    const response = await page.request.get(noteHref(note.slug));
    expect
      .soft(response.status(), `status of ${noteHref(note.slug)}`)
      .toBe(200);
    const html = await response.text();
    const from = html.indexOf('id="decisions"');
    const section =
      from < 0 ? "" : html.slice(from, html.indexOf("</section>", from));
    expect
      .soft(
        section.includes(note.lead),
        `${noteHref(note.slug)}'s Key decisions hold "${note.lead}"`,
      )
      .toBe(true);
  }
});

// The rule's interface (Forge, .crew/sprint/96/decisions.md): lib/notes.ts exports `notes(studies)`,
// the table's rows in its order, each with slug, lead, short and href, a row only while its study's
// Key decisions hold its lead exactly; components/notes.tsx's Notes takes `studies` and renders
// nothing for an empty list. Both are loaded at run time, so a missing module fails here alone.

/** J2's fixtures: each a set of studies and the slugs the rule shows for it. */
function noteCases(): [string, CaseStudy[], string[]][] {
  const all = NOTES.map((n) => n.slug);
  return [
    ["the owner's studies", caseStudies, all],
    ...NOTES.map((note): [string, CaseStudy[], string[]] => [
      `${note.slug}'s lead changed`,
      withLead(caseStudies, note.slug, note.lead, `${note.lead} Changed.`),
      all.filter((slug) => slug !== note.slug),
    ]),
    [
      "a lead's first letter in the other case",
      withLead(
        caseStudies,
        "hybrid-rag",
        "The eval harness is the artifact.",
        "the eval harness is the artifact.",
      ),
      all.filter((slug) => slug !== "hybrid-rag"),
    ],
    [
      "a lead's full stop dropped",
      withLead(
        caseStudies,
        "ai-gateway",
        "Route on use case, not team preference.",
        "Route on use case, not team preference",
      ),
      all.filter((slug) => slug !== "ai-gateway"),
    ],
    [
      "a lead outside Key decisions",
      withDecisionsMoved(caseStudies, "mcp-servers"),
      all.filter((slug) => slug !== "mcp-servers"),
    ],
    [
      "two leads changed",
      withLead(
        withLead(
          caseStudies,
          FLAGSHIP,
          "Human checkpoint on irreversible writes, never on reads.",
          "Human checkpoint on every write.",
        ),
        "document-ai",
        "The human reviews the report, not the doc.",
        "The human reviews the doc.",
      ),
      ["hybrid-rag", "mcp-servers", "ai-gateway"],
    ],
    [
      "a study gone",
      caseStudies.filter((study) => study.slug !== "hybrid-rag"),
      all.filter((slug) => slug !== "hybrid-rag"),
    ],
    ["no leads", withoutLeads(caseStudies), []],
  ];
}

test("J2 a call that leaves its source leaves the page, on fixtures: the oracle and lib/notes.ts's notes give the table's rows in order for the owner's studies, each lead changed, recased, unstopped, moved out of Key decisions or its study gone drops that note alone and keeps the others' order, and no leads give none; components/notes.tsx's Notes renders the same notes in order, and nothing at all, no label and no [data-notes], with no leads", async () => {
  const cases = noteCases();
  for (const [name, studies, want] of cases) {
    expect
      .soft(
        notesOf(studies).map((n) => n.slug),
        `the oracle, ${name}`,
      )
      .toEqual(want);
  }

  let lib: { notes?: unknown } = {};
  try {
    lib = await import("../lib/notes");
  } catch (error) {
    expect.soft(String(error), "lib/notes.ts loads").toBe("");
  }
  expect(typeof lib.notes, "lib/notes.ts exports notes").toBe("function");
  const notes = lib.notes as (
    studies: readonly CaseStudy[],
  ) => { slug: string; lead: string; short: string; href: string }[];
  for (const [name, studies, want] of cases) {
    expect.soft(notes(studies), `lib/notes.ts's notes, ${name}`).toEqual(
      NOTES.filter((n) => want.includes(n.slug)).map((n) => ({
        slug: n.slug,
        lead: n.lead,
        short: n.short,
        href: noteHref(n.slug),
      })),
    );
  }

  let component: { Notes?: unknown } = {};
  try {
    component = await import("../components/notes");
  } catch (error) {
    expect.soft(String(error), "components/notes.tsx loads").toBe("");
  }
  expect(typeof component.Notes, "components/notes.tsx exports Notes").toBe(
    "function",
  );
  const Notes = component.Notes as (props: {
    studies?: readonly CaseStudy[];
  }) => null;
  for (const [name, studies, want] of cases) {
    const html = renderToStaticMarkup(createElement(Notes, { studies }));
    const slugs = [...html.matchAll(/data-note="([^"]+)"/g)].map((m) => m[1]);
    expect.soft(slugs, `Notes' a[data-note], ${name}`).toEqual(want);
    if (want.length === 0) {
      expect.soft(html, `Notes' markup with ${name}`).toBe("");
    } else {
      expect
        .soft(html.includes("data-notes"), `Notes' [data-notes], ${name}`)
        .toBe(true);
      expect
        .soft(/>\s*Notes\s*</.test(html), `Notes' label, ${name}`)
        .toBe(true);
    }
  }
});

test("J3 in the first window, where they fit: at every pinned window and 1280 x 720 the shown notes are wholly inside the viewport, five everywhere but the flagship's alone at 320 x 568 and 1180 x 740, and none at 375 x 548, 360 x 560, 792 x 575 and 1024 x 640, where no label or [data-notes] shows either (the notes keep W9's drawing in view below 1024 and W16's 240 px band from 1024 to 1279)", async ({
  page,
}) => {
  test.setTimeout(240_000);
  for (const size of WINDOWS) {
    await openHome(page, size);
    const read = await readNotes(page);
    expect
      .soft(
        read.notes.map((n) => n.slug),
        `the shown notes at ${at(size)}`,
      )
      .toEqual(notesAt(size).map((n) => n.slug));
    if (placementAt(...size) === "none") {
      expect
        .soft(
          [read.shownBlocks, read.leadLabels.length, read.rowLabels.length],
          `[data-notes], "Notes" and "Note" labels shown at ${at(size)}`,
        )
        .toEqual([0, 0, 0]);
    }
    for (const note of read.notes) {
      expect
        .soft(
          insideViewport(note.box, read.viewport),
          `${note.slug}'s note wholly inside ${at(size)}: ${JSON.stringify(note.box)}`,
        )
        .toBe(true);
    }
  }
});

// J4's main: the contact links' bottom from 1280 wide, [data-plan]'s top at 1440 x 900 and its height
// at 1366, read on 691a563 (the sprint branch's base, main's first screen) in the suite's headless
// shell on the default server: this test's own "J4 ..." annotations, run there with
// `--reporter=json`. Owner copy that rewraps moves them, and a re-record is said in the PR.
const MAIN: {
  linksBottom: Record<string, number>;
  planTop1440: number;
  planHeight: Record<string, number>;
} = {
  linksBottom: {
    "1920 x 1080": 1048.17,
    "1920 x 950": 918.17,
    "1536 x 715": 686.56,
    "1512 x 865": 833.84,
    "1470 x 840": 809.3,
    "1440 x 900": 868.2,
    "1440 x 790": 760.2,
    "1440 x 700": 671.84,
    "1366 x 625": 598.11,
    "1366 x 595": 568.11,
    "1280 x 800": 769.89,
    "1280 x 680": 652.08,
    "1280 x 720": 691.34,
  },
  planTop1440: 511.52,
  planHeight: { "1366 x 625": 249.7, "1366 x 595": 224.02 },
};

/** The contact links' bottom, [data-plan]'s box, the wake's shown weeks and dates, the systems' boxes. */
function band(page: Page) {
  return page.evaluate(() => {
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const links = [
      ...document.querySelectorAll("main > header .title-contact a"),
    ].filter(shown);
    const plan = document.querySelector("[data-plan]")?.getBoundingClientRect();
    return {
      viewport: { width: innerWidth, height: innerHeight },
      linksBottom: Math.max(
        ...links.map((a) => a.getBoundingClientRect().bottom),
      ),
      planTop: plan?.top ?? Number.NaN,
      planHeight: plan?.height ?? Number.NaN,
      weeks: [...document.querySelectorAll("[data-wake] [data-week]")]
        .filter(shown)
        .map((el) => el.getAttribute("data-week")),
      dates: [...document.querySelectorAll("[data-wake] [data-wake-date]")]
        .filter(shown)
        .map(
          (el) =>
            `${el.getAttribute("data-wake-date")} ${(el.textContent ?? "").trim()}`,
        ),
      systems: [...document.querySelectorAll("li[data-system]")].map((li) => {
        const r = li.getBoundingClientRect();
        return {
          system: li.getAttribute("data-system"),
          box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
        };
      }),
    };
  });
}

/** Takes every note's placement off the page, as main draws it: the block and each row's line. */
const WITHOUT_NOTES = `main > header [data-notes], li[data-system] > :has(a[data-note]) { display: none !important; }`;

test("J4 nothing he had moves out: from 1280 wide the contact links' bottom is within 1 px of main's; at 1440 x 900 [data-plan]'s top moves at most 8 px from main's and the wake shows the same weeks and dates as without the notes; at 1366 x 625 and 1366 x 595 the band loses at most 30 px against main, the wake shows the same weeks and dates, and all five systems are wholly in view", async ({
  page,
}) => {
  test.setTimeout(180_000);
  expect(
    Object.keys(MAIN.linksBottom).length,
    "main's record of the links from 1280 wide",
  ).toBe(WINDOWS.filter(([w]) => w >= 1280).length);
  for (const size of WINDOWS.filter(([w]) => w >= 1280)) {
    await openHome(page, size);
    const read = await band(page);
    const was = MAIN.linksBottom[at(size)] ?? Number.NaN;
    test.info().annotations.push({
      type: "J4 links bottom",
      description: `${at(size)}: ${read.linksBottom}`,
    });
    expect
      .soft(
        Math.abs(read.linksBottom - was),
        `the contact links' bottom at ${at(size)}: ${read.linksBottom} against main's ${was}`,
      )
      .toBeLessThanOrEqual(1);
    if (size[0] === 1440 && size[1] === 900) {
      test.info().annotations.push({
        type: "J4 plan top",
        description: `${at(size)}: ${read.planTop}`,
      });
      expect
        .soft(
          Math.abs(read.planTop - MAIN.planTop1440),
          `[data-plan]'s top at 1440 x 900: ${read.planTop} against main's ${MAIN.planTop1440}`,
        )
        .toBeLessThanOrEqual(8);
    }
    if (size[0] === 1366) {
      const wasHeight = MAIN.planHeight[at(size)] ?? Number.NaN;
      test.info().annotations.push({
        type: "J4 plan height",
        description: `${at(size)}: ${read.planHeight}`,
      });
      expect
        .soft(
          wasHeight - read.planHeight,
          `the band's loss at ${at(size)}: ${read.planHeight} against main's ${wasHeight}`,
        )
        .toBeLessThanOrEqual(30);
      for (const system of read.systems) {
        expect
          .soft(
            insideViewport(system.box, read.viewport),
            `${system.system} wholly in view at ${at(size)}`,
          )
          .toBe(true);
      }
      expect.soft(read.systems.length, "the key plan's systems").toBe(5);
    }
    if ((size[0] === 1440 && size[1] === 900) || size[0] === 1366) {
      await page.addStyleTag({ content: WITHOUT_NOTES });
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(done)),
      );
      const without = await band(page);
      expect
        .soft(read.weeks, `the wake's weeks at ${at(size)}, against no notes`)
        .toEqual(without.weeks);
      expect
        .soft(read.dates, `the wake's dates at ${at(size)}, against no notes`)
        .toEqual(without.dates);
      expect
        .soft(read.weeks.length, `the wake's weeks shown at ${at(size)}`)
        .toBeGreaterThan(0);
    }
  }
});

/** Each Tab stop's href (or tag) from main's own focus, `presses` times. */
async function tabStops(page: Page, presses: number) {
  await page.evaluate(() =>
    (document.querySelector("main") as HTMLElement).focus(),
  );
  const stops: string[] = [];
  for (let press = 0; press < presses; press++) {
    await page.keyboard.press("Tab");
    stops.push(
      await page.evaluate(() => {
        const el = document.activeElement;
        return el?.getAttribute("href") ?? `<${el?.tagName.toLowerCase()}>`;
      }),
    );
  }
  return stops;
}

test("J5 read in order: at every pinned window and 1280 x 720 exactly one placement is rendered, every other note display: none; under the lead and on phones each note is below the lead and above the first contact link, in the rows each is inside its system's li under its figures; by Tab at 1440 x 900, 1024 x 768, 390 x 664 and 320 x 568 the notes come before Case studies, and at 1366 x 625 and 1280 x 720 each note comes right after its system's link", async ({
  page,
}) => {
  test.setTimeout(240_000);
  for (const size of WINDOWS) {
    await openHome(page, size);
    const read = await readNotes(page);
    const where = at(size);
    const placements = [...new Set(read.notes.map((n) => n.placement))];
    expect
      .soft(placements, `the rendered placement at ${where}`)
      .toEqual(placementAt(...size) === "none" ? [] : [placementAt(...size)]);
    expect
      .soft(
        read.hidden.filter((h) => !h.undisplayed).map((h) => h.slug),
        `notes hidden other than by display: none at ${where}`,
      )
      .toEqual([]);
    expect
      .soft(
        new Set(read.notes.map((n) => n.slug)).size,
        `each shown note once at ${where}`,
      )
      .toBe(read.notes.length);
    for (const note of read.notes) {
      if (note.placement === "lead") {
        expect
          .soft(
            note.box.top >=
              (read.lead?.bottom ?? Number.POSITIVE_INFINITY) - 0.5,
            `${note.slug}'s top ${note.box.top} under the lead's bottom ${read.lead?.bottom} at ${where}`,
          )
          .toBe(true);
        expect
          .soft(
            note.box.bottom <=
              (read.firstContact?.top ?? Number.NEGATIVE_INFINITY) + 0.5,
            `${note.slug}'s bottom ${note.box.bottom} above the first contact link's top ${read.firstContact?.top} at ${where}`,
          )
          .toBe(true);
      } else if (note.placement === "rows") {
        expect
          .soft(
            note.system,
            `${note.slug}'s note in its own system at ${where}`,
          )
          .toBe(note.slug);
      }
    }
    if (placements[0] === "rows") {
      const rows = await page.evaluate(() =>
        [...document.querySelectorAll("li[data-system]")].map((li) => {
          const note = li.querySelector("a[data-note]");
          const figures = [...li.querySelectorAll("[data-callout], svg")];
          const r = li.getBoundingClientRect();
          const n = note?.getBoundingClientRect();
          return {
            system: li.getAttribute("data-system"),
            noteTop: n?.top ?? Number.NaN,
            noteBottom: n?.bottom ?? Number.NaN,
            figuresBottom: Math.max(
              ...figures.map((f) => f.getBoundingClientRect().bottom),
            ),
            liTop: r.top,
            liBottom: r.bottom,
          };
        }),
      );
      for (const row of rows) {
        expect
          .soft(
            row.noteTop >= row.figuresBottom - 0.5 &&
              row.noteBottom <= row.liBottom + 0.5,
            `${row.system}'s note (${row.noteTop} to ${row.noteBottom}) under its figures (${row.figuresBottom}) inside its row (to ${row.liBottom}) at ${where}`,
          )
          .toBe(true);
      }
    }
  }

  // By Tab, from main's own focus (the skip link's landing).
  for (const size of [
    [1440, 900],
    [1024, 768],
    [390, 664],
    [320, 568],
  ] as const) {
    await openHome(page, size);
    const stops = await tabStops(page, notesAt(size).length + 1);
    expect
      .soft(stops, `the first Tab stops in main at ${at(size)}`)
      .toEqual([
        ...notesAt(size).map((n) => noteHref(n.slug)),
        "#case-studies",
      ]);
  }
  for (const size of [
    [1366, 625],
    [1280, 720],
  ] as const) {
    await openHome(page, size);
    const stops = await tabStops(page, 30);
    const pairs = caseStudies.map((study) => {
      const i = stops.indexOf(`/work/${study.slug}`);
      return [study.slug, i < 0 ? "(not reached)" : stops[i + 1]];
    });
    expect
      .soft(pairs, `the stop after each system's link at ${at(size)}`)
      .toEqual(caseStudies.map((study) => [study.slug, noteHref(study.slug)]));
    expect
      .soft(
        stops.filter((s) => s.endsWith("#decisions")).length,
        `note stops in the first 30 at ${at(size)}: each once`,
      )
      .toBe(NOTES.length);
  }
});

/**
 * Each shown note's and label's computed style, the short names' colour, and every target's box for
 * WCAG 2.5.8; the tokens they're set against; the font families main uses outside the notes.
 */
function noteStyles(page: Page) {
  return page.evaluate(
    (tokens) => {
      const shown = (el: Element) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      const ownText = (el: Element) =>
        [...el.childNodes]
          .filter((node) => node.nodeType === Node.TEXT_NODE)
          .map((node) => node.textContent ?? "")
          .join("")
          .trim();
      const rgba = (
        window as Window & { __rgba?: (c: string) => number[] | null }
      ).__rgba;
      const probe = document.createElement("div");
      document.body.append(probe);
      const token = (name: string) => {
        probe.style.color = `var(${name})`;
        return rgba?.(getComputedStyle(probe).color) ?? null;
      };
      const resolved = Object.fromEntries(tokens.map((t) => [t, token(t)]));
      probe.remove();
      const notes = [...document.querySelectorAll("main a[data-note]")].filter(
        shown,
      );
      // The notes' lines: the block under the lead, and each row note's parent line.
      const blocks = [
        ...[...document.querySelectorAll("[data-notes]")].filter(shown),
        ...notes
          .map((a) => a.parentElement)
          .filter(
            (el): el is HTMLElement =>
              el !== null &&
              !el.matches("li[data-system]") &&
              !el.closest("[data-notes]"),
          ),
      ];
      const inBlocks = blocks.flatMap((b) => [b, ...b.querySelectorAll("*")]);
      const labels = inBlocks.filter(
        (el) => shown(el) && ["Notes", "Note"].includes(ownText(el)),
      );
      const shorts = notes.flatMap((a) => {
        const li = a.closest("[data-notes] li");
        return li
          ? [...li.querySelectorAll("*")].filter(
              (el) =>
                el !== a && !a.contains(el) && shown(el) && ownText(el) !== "",
            )
          : [];
      });
      const style = (el: Element) => {
        const s = getComputedStyle(el);
        return {
          what: `<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 30)}"`,
          size: Number.parseFloat(s.fontSize),
          weight: Number(s.fontWeight),
          color: rgba?.(s.color) ?? null,
          decoration: s.textDecorationLine,
          thickness: s.textDecorationThickness,
          offset: s.textUnderlineOffset,
          wrap: s.textWrapStyle,
          family: s.fontFamily,
        };
      };
      // Nothing added in style: each element in the notes' lines, its borders, fills and colours.
      const added = inBlocks.filter(shown).map((el) => {
        const s = getComputedStyle(el);
        return {
          what: `<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 30)}"`,
          border: ["Top", "Right", "Bottom", "Left"]
            .map((side) =>
              s.getPropertyValue(`border-${side.toLowerCase()}-style`) ===
              "none"
                ? 0
                : Number.parseFloat(
                    s.getPropertyValue(`border-${side.toLowerCase()}-width`),
                  ),
            )
            .reduce((a, b) => a + b, 0),
          fill: rgba?.(s.backgroundColor) ?? null,
          image: s.backgroundImage,
          colors: [
            s.color,
            s.textDecorationColor,
            s.borderTopColor,
            s.outlineColor,
          ].map((c) => rgba?.(c) ?? null),
          family: s.fontFamily,
        };
      });
      const families = [
        ...new Set(
          [...document.querySelectorAll("main *")]
            .filter((el) => shown(el) && !inBlocks.includes(el))
            .map((el) => getComputedStyle(el).fontFamily),
        ),
      ];
      // WCAG 2.5.8: every shown target in main, and which are notes.
      const targets = [
        ...document.querySelectorAll("main :is(a[href], button)"),
      ]
        .filter(shown)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return {
            note: el.matches("a[data-note]")
              ? el.getAttribute("data-note")
              : null,
            box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
          };
        });
      return {
        tokens: resolved,
        notes: notes.map(style),
        labels: labels.map(style),
        shorts: shorts.map(style),
        added,
        families,
        targets,
      };
    },
    COLOR_TOKENS as unknown as string[],
  );
}

type Target = { note: string | null; box: Box };

/** WCAG 2.5.8 for one target: 24 x 24, or its 24 px circle meets no other target nor its circle. */
function meets258(target: Target, all: readonly Target[]) {
  const { box } = target;
  const w = box.right - box.left;
  const h = box.bottom - box.top;
  if (w >= 24 && h >= 24) return true;
  const cx = (box.left + box.right) / 2;
  const cy = (box.top + box.bottom) / 2;
  const small = (t: Target) =>
    t.box.right - t.box.left < 24 || t.box.bottom - t.box.top < 24;
  return all.every((other) => {
    if (other === target) return true;
    const b = other.box;
    // The circle against the other's box.
    const dx = Math.max(b.left - cx, 0, cx - b.right);
    const dy = Math.max(b.top - cy, 0, cy - b.bottom);
    if (Math.hypot(dx, dy) < 12 - 0.01) return false;
    if (!small(other)) return true;
    const ox = (b.left + b.right) / 2;
    const oy = (b.top + b.bottom) / 2;
    return Math.hypot(ox - cx, oy - cy) >= 24 - 0.01;
  });
}

const same = (a: number[] | null, b: number[] | null | undefined) =>
  a !== null &&
  b !== null &&
  b !== undefined &&
  a.slice(0, 3).every((v, i) => Math.abs(v - (b[i] ?? -99)) <= 1) &&
  Math.abs((a[3] ?? 1) - (b[3] ?? 1)) <= 0.01;

test("J6 set as drawing notes: at 1440 x 900, 1366 x 625, 390 x 664 and 320 x 568 in both schemes the label is 13 px, 600, in --muted; each note at least 13 px in --foreground, underlined 1 px at a 3 px offset; the short names in --muted; each note meets WCAG 2.5.8; on phones text-wrap: balance; no border or fill on the notes, no copper, and no font family / doesn't already use", async ({
  page,
}) => {
  test.setTimeout(150_000);
  await page.addInitScript(installRgba);
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const size of [
      [1440, 900],
      [1366, 625],
      [390, 664],
      [320, 568],
    ] as const) {
      const where = `${at(size)}, ${scheme}`;
      await openHome(page, size);
      const read = await noteStyles(page);
      const { tokens } = read;
      expect
        .soft(read.notes.length, `shown notes at ${where}`)
        .toBe(notesAt(size).length);
      expect
        .soft(read.labels.length, `shown labels at ${where}`)
        .toBeGreaterThan(0);
      for (const label of read.labels) {
        expect.soft(label.size, `${label.what}'s size at ${where}`).toBe(13);
        expect
          .soft(label.weight, `${label.what}'s weight at ${where}`)
          .toBe(600);
        expect
          .soft(
            same(label.color, tokens["--muted"]),
            `${label.what} in --muted at ${where}: ${label.color} against ${tokens["--muted"]}`,
          )
          .toBe(true);
      }
      for (const note of read.notes) {
        expect
          .soft(note.size, `${note.what}'s size at ${where}`)
          .toBeGreaterThanOrEqual(13);
        expect
          .soft(
            same(note.color, tokens["--foreground"]),
            `${note.what} in --foreground at ${where}: ${note.color} against ${tokens["--foreground"]}`,
          )
          .toBe(true);
        expect
          .soft(
            [note.decoration, note.thickness, note.offset],
            `${note.what}'s underline at ${where}`,
          )
          .toEqual(["underline", "1px", "3px"]);
        if (size[0] < 768) {
          expect
            .soft(note.wrap, `${note.what}'s text-wrap at ${where}`)
            .toBe("balance");
        }
      }
      for (const short of read.shorts) {
        expect
          .soft(
            same(short.color, tokens["--muted"]),
            `${short.what} in --muted at ${where}: ${short.color}`,
          )
          .toBe(true);
      }
      if (size[0] === 1440) {
        expect
          .soft(read.shorts.length, `short names shown at ${where}`)
          .toBe(NOTES.length);
      }
      for (const target of read.targets.filter((t) => t.note)) {
        expect
          .soft(
            meets258(target, read.targets),
            `${target.note}'s note meets WCAG 2.5.8 at ${where}: ${JSON.stringify(target.box)}`,
          )
          .toBe(true);
      }
      for (const el of read.added) {
        expect.soft(el.border, `${el.what}'s border at ${where}`).toBe(0);
        expect
          .soft(
            el.fill === null && el.image === "none",
            `${el.what}'s fill at ${where}: ${el.fill} ${el.image}`,
          )
          .toBe(true);
        expect
          .soft(
            el.colors.some((c) => same(c, tokens["--accent"])),
            `${el.what} in copper (--accent) at ${where}`,
          )
          .toBe(false);
        expect
          .soft(
            read.families.includes(el.family),
            `${el.what}'s face ${el.family} among /'s ${read.families.join(" | ")} at ${where}`,
          )
          .toBe(true);
      }
    }
  }
});

test("J7 still, fast, light: CLS 0 over load plus 2 s on cold contexts at 1440 x 900, 1366 x 625, 390 x 664 and 320 x 568; in GET /'s HTML each lead appears at least once and at most 4 times, and the notes' markup, [data-notes] and each row's note line, comes to at most 2,048 B", async ({
  page,
  browser,
}) => {
  test.setTimeout(120_000);
  for (const size of [
    [1440, 900],
    [1366, 625],
    [390, 664],
    [320, 568],
  ] as const) {
    const context = await browser.newContext({
      viewport: { width: size[0], height: size[1] },
    });
    const fresh = await context.newPage();
    await watchLayoutShift(fresh);
    await fresh.goto("/");
    await fresh.evaluate(() => document.fonts.ready);
    await fresh.evaluate(() => new Promise((done) => setTimeout(done, 2000)));
    const cls = await fresh.evaluate(
      () => (window as Window & { __cls?: number }).__cls,
    );
    expect.soft(cls, `layout shift over load plus 2 s at ${at(size)}`).toBe(0);
    await context.close();
  }

  const html = await (await page.request.get("/")).text();
  for (const note of NOTES) {
    const count = html.split(note.lead).length - 1;
    expect
      .soft(count, `"${note.lead}" in GET /'s HTML`)
      .toBeGreaterThanOrEqual(1);
    expect.soft(count, `"${note.lead}" in GET /'s HTML`).toBeLessThanOrEqual(4);
  }
  const off = await openWithoutScripts(browser, [1280, 720]);
  const bytes = await off.page.evaluate(() => {
    const size = (el: Element) => new Blob([el.outerHTML]).size;
    const blocks = [...document.querySelectorAll("[data-notes]")];
    // A row's note line: the note's parent, or the note itself where it sits in the li bare.
    const lines = [
      ...document.querySelectorAll("li[data-system] a[data-note]"),
    ].map((a) =>
      a.parentElement && !a.parentElement.matches("li[data-system]")
        ? a.parentElement
        : a,
    );
    return {
      blocks: blocks.length,
      rowNotes: lines.length,
      total: [...blocks, ...lines].reduce((sum, el) => sum + size(el), 0),
    };
  });
  await off.context.close();
  expect.soft(bytes.blocks, "[data-notes] in /'s HTML").toBe(1);
  expect.soft(bytes.rowNotes, "row notes in /'s HTML").toBe(NOTES.length);
  expect(bytes.total, "the notes' markup, bytes").toBeLessThanOrEqual(2048);
});

test("J8 for every reader: axe with the strict tags is clean at 1440 x 900, 1366 x 625, 390 x 664 and 320 x 568 in both schemes, with every note and label at 4.5:1; in forced colours each note draws as a link; nothing scrolls sideways at 320; print and scripts off show the same notes as the screen", async ({
  page,
  browser,
}) => {
  test.setTimeout(240_000);
  await page.addInitScript(installRgba);
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const size of [
      [1440, 900],
      [1366, 625],
      [390, 664],
      [320, 568],
    ] as const) {
      const where = `${at(size)}, ${scheme}`;
      await openHome(page, size);
      const read = await readNotes(page);
      expect
        .soft(read.notes.length, `shown notes at ${where}`)
        .toBeGreaterThan(0);
      const axe = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect
        .soft(
          axe.violations.map(
            (v) =>
              `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
          ),
          `axe at ${where}`,
        )
        .toEqual([]);
      const pairs = await page.evaluate(() => {
        const rgba = (
          window as Window & { __rgba?: (c: string) => number[] | null }
        ).__rgba;
        const shown = (el: Element) =>
          el.getClientRects().length > 0 &&
          el.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          });
        const own = (el: Element) =>
          [...el.childNodes].some(
            (n) =>
              n.nodeType === Node.TEXT_NODE &&
              (n.textContent ?? "").trim() !== "",
          );
        const notes = [
          ...document.querySelectorAll("main a[data-note]"),
        ].filter(shown);
        const roots = [
          ...document.querySelectorAll("[data-notes]"),
          ...notes
            .map((a) => a.parentElement)
            .filter((el): el is HTMLElement => el !== null),
        ];
        const texts = [
          ...new Set(roots.flatMap((r) => [r, ...r.querySelectorAll("*")])),
        ].filter((el) => shown(el) && own(el));
        const backdrop = (el: Element) => {
          for (let at: Element | null = el; at; at = at.parentElement) {
            const fill = rgba?.(getComputedStyle(at).backgroundColor);
            if (fill && (fill[3] ?? 0) > 0) return fill;
          }
          return (
            rgba?.(getComputedStyle(document.body).backgroundColor) ??
            rgba?.(
              getComputedStyle(document.documentElement).backgroundColor,
            ) ?? [255, 255, 255, 1]
          );
        };
        return texts.map((el) => ({
          what: `<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 30)}"`,
          color: rgba?.(getComputedStyle(el).color) ?? null,
          bg: backdrop(el),
        }));
      });
      expect
        .soft(pairs.length, `texts in the notes at ${where}`)
        .toBeGreaterThan(0);
      for (const pair of pairs) {
        const bg = pair.bg as [number, number, number, number];
        const base: Rgb = composite(bg, [255, 255, 255]);
        const fg = pair.color
          ? composite(pair.color as [number, number, number, number], base)
          : base;
        expect
          .soft(contrast(fg, base), `${pair.what}'s contrast at ${where}`)
          .toBeGreaterThanOrEqual(4.5);
      }
    }
  }
  await page.emulateMedia({ colorScheme: "light" });

  // Forced colours: each shown note is coloured LinkText and underlined, as a link draws.
  await page.emulateMedia({ forcedColors: "active" });
  for (const size of [
    [1440, 900],
    [1366, 625],
    [390, 664],
  ] as const) {
    await openHome(page, size);
    const forced = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.color = "LinkText";
      document.body.append(probe);
      const link = getComputedStyle(probe).color;
      probe.remove();
      return {
        link,
        notes: [...document.querySelectorAll("main a[data-note]")]
          .filter((a) => a.getClientRects().length > 0)
          .map((a) => ({
            slug: a.getAttribute("data-note"),
            color: getComputedStyle(a).color,
            line: getComputedStyle(a).textDecorationLine,
          })),
      };
    });
    expect
      .soft(forced.notes.length, `notes in forced colours at ${at(size)}`)
      .toBeGreaterThan(0);
    for (const note of forced.notes) {
      expect
        .soft(
          [note.color, note.line],
          `${note.slug}'s note in forced colours at ${at(size)}`,
        )
        .toEqual([forced.link, "underline"]);
    }
  }
  await page.emulateMedia({ forcedColors: "none" });

  // Reflow at 320.
  await openHome(page, [320, 568]);
  expect(
    await horizontalOverflow(page),
    "sideways scroll at 320",
  ).toBeLessThanOrEqual(0);

  // Print and scripts off show the screen's notes.
  for (const size of [
    [1440, 900],
    [1366, 625],
    [390, 664],
  ] as const) {
    await openHome(page, size);
    const screen = (await readNotes(page)).notes.map((n) => [n.slug, n.text]);
    await page.emulateMedia({ media: "print" });
    const print = (await readNotes(page)).notes.map((n) => [n.slug, n.text]);
    await page.emulateMedia({ media: "screen" });
    expect
      .soft(screen.length, `notes on screen at ${at(size)}`)
      .toBeGreaterThan(0);
    expect.soft(print, `the notes in print at ${at(size)}`).toEqual(screen);
    const off = await openWithoutScripts(browser, size);
    const offRead = (await readNotes(off.page)).notes.map((n) => [
      n.slug,
      n.text,
    ]);
    await off.context.close();
    expect
      .soft(offRead, `the notes without scripts at ${at(size)}`)
      .toEqual(screen);
  }
});
