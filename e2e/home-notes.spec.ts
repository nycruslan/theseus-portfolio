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
import { bioParts, MERGED } from "./retros";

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

test("J1 his calls, verbatim: with scripts on and off at 1440 x 900, 1366 x 625, 1024 x 768 (since sprint 124, La, the window where the notes still stand under the lead from 1024, read for their short names), 390 x 664, 360 x 640 and 320 x 568 the shown notes are the table's in its order (five, five, five, five, the flagship's alone, then none since Fa, sprint 106, with no label either), each its lead read from content/work.ts, each href /work/<slug>#decisions, which answers 200 with the lead in its #decisions; the label reads Notes under the lead and on phones and Note in a row, and the short names carry no digit", async ({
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

  // Sprint 106 (Fa, F3): the flagship's note gives way at 320 x 568, where the ship stands above
  // the contact links, so the phone with the flagship's alone is 360 x 640 (Ja's fit).
  // Sprint 124 (La, .crew/sprint/124/contract.md, check 7): fit 1 opens to every height from 1280,
  // so at 1440 x 900 the notes stand in the key plan's rows, as at 1366 x 625; the short names stand
  // beside the notes only under the lead, so they are read at 1024 x 768, the one window from 1024
  // where the notes still stand there (e2e/notes.ts placementAt), added for them.
  for (const size of [
    [1440, 900],
    [1366, 625],
    [1024, 768],
    [390, 664],
    [360, 640],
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
          .toBe(want.length === 0 ? 0 : 1);
      }
      expect
        .soft(
          read.blockWords.filter((w) => /\d/.test(w)),
          `words with a digit beside the notes at ${where}`,
        )
        .toEqual([]);
    }
    if (size[0] === 1024 && size[1] === 768) {
      // Under the lead from 1024, each note's short name, the crew's label for its system.
      expect
        .soft(on.shorts, "the short names beside the notes at 1024 x 768")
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

test("J3 in the first window, where they fit: at every pinned window and 1280 x 720 the shown notes are wholly inside the viewport, five everywhere but the flagship's alone at 1180 x 740, and none at 375 x 548, 360 x 560, 320 x 568 (since Fa, sprint 106, F3), 792 x 575 and 1024 x 640, where no label or [data-notes] shows either (the notes keep W9's drawing in view below 1024 and W16's 240 px band from 1024 to 1279)", async ({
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
  // Sprint 124 (La, .crew/sprint/124/contract.md, check 2): fit 1 opens to every height from 1280,
  // so at 1440 x 900 the title block takes production's compact form at 1440 x 899 and the band
  // rises 124.3 px by design; re-read on the sprint branch at d60d093 (main's 511.52 until then).
  planTop1440: 387.19,
  planHeight: { "1366 x 625": 249.7, "1366 x 595": 224.02 },
};

/** The contact links' bottom, [data-plan]'s box, the key's shown weeks and rows, the systems' boxes. */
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
      // Sprint 101 (Ea): the wake left /, and the key's rows carry its weeks, with counts.
      weeks: [...document.querySelectorAll("[data-ship-key] [data-week]")]
        .filter(shown)
        .map((el) => el.getAttribute("data-from")),
      dates: [...document.querySelectorAll("[data-ship-key] [data-week]")]
        .filter(shown)
        .map((el) => (el.textContent ?? "").replace(/\s+/g, " ").trim()),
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

test("J4 nothing he had moves out: from 1280 wide the contact links' bottom is within 1 px of main's; at 1440 x 900 [data-plan]'s top moves at most 8 px from main's and the key ([data-ship-key], since sprint 101's Ea; the wake's, before) shows the same weeks and counts as without the notes; at 1366 x 625 and 1366 x 595 the band loses at most 30 px against main, the key shows the same weeks and counts, and all five systems are wholly in view", async ({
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
        .soft(read.weeks, `the key's weeks at ${at(size)}, against no notes`)
        .toEqual(without.weeks);
      expect
        .soft(
          read.dates,
          `the key's rows (dates and counts) at ${at(size)}, against no notes`,
        )
        .toEqual(without.dates);
      expect
        .soft(read.weeks.length, `the key's weeks shown at ${at(size)}`)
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

test("J5 read in order: at every pinned window and 1280 x 720 exactly one placement is rendered, every other note display: none; under the lead and on phones each note is below the lead and above the first contact link, in the rows each is inside its system's li under its figures; by Tab at 1024 x 768, 390 x 664, 360 x 640 and 320 x 568 the notes (none at 320 x 568 since Fa) come before Case studies, and at 1440 x 900 (in the rows since sprint 124, La), 1366 x 625 and 1280 x 720 each note comes right after its system's link", async ({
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

  // By Tab, from main's own focus (the skip link's landing). Sprint 124 (La, .crew/sprint/124/
  // contract.md, check 7): at 1440 x 900 the notes stand in the key plan's rows since fit 1 opened
  // to every height from 1280, so it is read as 1366 x 625 and 1280 x 720 are, each note's stop
  // right after its system's, below.
  for (const size of [
    [1024, 768],
    [390, 664],
    [360, 640],
    [320, 568],
  ] as const) {
    await openHome(page, size);
    // Sprint 120 (Hb2, rule 4): below 768 the phone's door, to the newest plank with a face, is the
    // stop between the notes and the contact links.
    const door = size[0] < 768 ? [`#${MERGED.at(-1)?.sprint}`] : [];
    const stops = await tabStops(page, notesAt(size).length + 1 + door.length);
    expect
      .soft(stops, `the first Tab stops in main at ${at(size)}`)
      .toEqual([
        ...notesAt(size).map((n) => noteHref(n.slug)),
        ...door,
        "#case-studies",
      ]);
  }
  for (const size of [
    [1440, 900],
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

test("J6 set as drawing notes: at 1440 x 900, 1366 x 625, 1024 x 768 (since sprint 124, La, for the short names under the lead), 390 x 664 and 360 x 640 (320 x 568 until Fa, sprint 106, which shows no note there) in both schemes the label is 13 px, 600, in --muted; each note at least 13 px in --foreground, underlined 1 px at a 3 px offset; the short names in --muted; each note meets WCAG 2.5.8; on phones text-wrap: balance; no border or fill on the notes, no copper, and no font family / doesn't already use", async ({
  page,
}) => {
  test.setTimeout(150_000);
  await page.addInitScript(installRgba);
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    // Sprint 124 (La): the short names stand beside the notes only under the lead, which from 1024
    // is 1024 x 768 alone since fit 1 opened (e2e/notes.ts placementAt), so it is added for them.
    for (const size of [
      [1440, 900],
      [1366, 625],
      [1024, 768],
      [390, 664],
      [360, 640],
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
      if (size[0] === 1024 && size[1] === 768) {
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

test("J8 for every reader: axe with the strict tags is clean at 1440 x 900, 1366 x 625, 390 x 664 and 360 x 640 (320 x 568 until Fa, sprint 106, which shows no note there) in both schemes, with every note and label at 4.5:1; in forced colours each note draws as a link; nothing scrolls sideways at 320; print and scripts off show the same notes as the screen", async ({
  page,
  browser,
}) => {
  test.setTimeout(240_000);
  await page.addInitScript(installRgba);
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    // Sprint 124 (La): the short names stand beside the notes only under the lead, which from 1024
    // is 1024 x 768 alone since fit 1 opened (e2e/notes.ts placementAt), so it is added for them.
    for (const size of [
      [1440, 900],
      [1366, 625],
      [1024, 768],
      [390, 664],
      [360, 640],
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

// Sprint 98 (Jc, .crew/sprint/98/contract.md, checks 1 to 4 as J10 to J13; check 5 is the kept
// suite: J1, G17 to G21, the keyboard order). A pressed note's line is carried to its own lead in
// the study's Key decisions by a cross-document view transition in CSS (Iris's call,
// .crew/sprint/98/direction-iris.md). The pair is read in the page's own terms, never Pixel's
// names: on / the name the hovered or focused note carries, and on the study, at the move's
// `ready` (or at rest where no move runs), which elements carry it. "No move" is a cut as the
// visitor sees it: no transition, one skipped, or one in which nothing animates. Written before
// the build: J10 and J12's moves are red on the sprint branch, J11 and J13 hold there as guards.

/** The study's Key decisions and its leads, as app/work/[slug]/page.tsx renders them. */
const DECISIONS = 'section[aria-labelledby="decisions"]';
const LEAD_OF = "li.point > strong";
/** The sticky bar (e2e/bar-landing.spec.ts's). */
const BAR = 'header:has(nav[aria-label="Main"])';
/** Gc's silhouettes on /, which carry the plates' names. */
const SILHOUETTE = "[data-key-plan] li[data-system] > svg";
/** The outcome's move: 400 ms on Gc's curve. */
const NOTE_MOVE_MS = 400;

type Named = {
  name: string;
  at: string;
  /** A study's lead (`li.point > strong`), and whether it stands in Key decisions. */
  lead: boolean;
  decisions: boolean;
  /** A note on / (its `data-note`), or null. */
  note: string | null;
  text: string;
  /** Its box's width and its words' width, px. */
  width: number;
  words: number;
  /** Its top and bottom in the window, px, and the window's height, as read. */
  top: number;
  bottom: number;
  height: number;
};

type Landing = {
  url: string;
  hash: string;
  transition: boolean;
  skipped: boolean;
  ready: string;
  /** The `::view-transition*` pseudo-elements animating once the move is ready. */
  animated: string[];
  /** The move's longest animation, delay included, in ms. */
  end: number | null;
  /** The elements carrying a name once the move is ready (null where no move ran). */
  named: Named[] | null;
};

type JcWindow = Window & {
  __landing?: Landing[];
  __named?: () => Named[];
};

/**
 * The init script on every document: `__named()` reads each element's computed
 * view-transition-name (the root's default "root" left out), and each `pagereveal` is recorded
 * with what its move animates and names once ready. It runs before the page's own listeners, so a
 * skip the page makes (the study's STILL) is seen here.
 */
function recordLanding() {
  const win = window as JcWindow;
  const named = (): Named[] => {
    const out: Named[] = [];
    for (const el of document.querySelectorAll("*")) {
      const name = getComputedStyle(el).viewTransitionName;
      if (!name || name === "none") continue;
      if (el === document.documentElement && name === "root") continue;
      const words = document.createRange();
      words.selectNodeContents(el);
      out.push({
        name,
        at: `<${el.tagName.toLowerCase()} class="${el.getAttribute("class") ?? ""}">`,
        lead: el.matches("li.point > strong"),
        decisions: Boolean(el.closest('section[aria-labelledby="decisions"]')),
        note: el.getAttribute("data-note"),
        text: (el.textContent ?? "").replace(/\s+/g, " ").trim(),
        width: el.getBoundingClientRect().width,
        words: words.getBoundingClientRect().width,
        top: el.getBoundingClientRect().top,
        bottom: el.getBoundingClientRect().bottom,
        height: innerHeight,
      });
    }
    return out;
  };
  win.__named = named;
  win.__landing = [];
  const moving = () =>
    document
      .getAnimations()
      .filter((a) =>
        ((a.effect as KeyframeEffect | null)?.pseudoElement ?? "").startsWith(
          "::view-transition",
        ),
      );
  addEventListener("pagereveal", (event) => {
    const vt =
      (event as Event & { viewTransition?: ViewTransition | null })
        .viewTransition ?? null;
    const read: Landing = {
      url: location.pathname,
      hash: location.hash,
      transition: Boolean(vt),
      skipped: false,
      ready: vt ? "pending" : "none",
      animated: [],
      end: null,
      named: null,
    };
    win.__landing?.push(read);
    if (!vt) return;
    const skip = vt.skipTransition.bind(vt);
    vt.skipTransition = () => {
      read.skipped = true;
      return skip();
    };
    vt.ready.then(
      () => {
        const now = moving();
        read.animated = [
          ...new Set(
            now.map(
              (a) => (a.effect as KeyframeEffect | null)?.pseudoElement ?? "",
            ),
          ),
        ];
        const ends = now.map((a) =>
          Number(a.effect?.getComputedTiming().endTime),
        );
        read.end = ends.length ? Math.max(...ends) : 0;
        read.named = named();
        read.ready = "resolved";
      },
      (error: Error) => {
        read.ready = `rejected (${error.name})`;
      },
    );
  });
}

/** A context where the move may play: no reduced motion and WebGL allowed (a refusal means Off). */
async function fullContext(
  browser: Browser,
  baseURL: string | undefined,
  [width, height]: Size,
  extra: { touch?: boolean; reduce?: boolean; stored?: string } = {},
) {
  const context = await browser.newContext({
    baseURL,
    viewport: { width, height },
    reducedMotion: extra.reduce ? "reduce" : "no-preference",
    hasTouch: Boolean(extra.touch),
    isMobile: Boolean(extra.touch),
  });
  if (extra.stored)
    await context.addInitScript((stored) => {
      try {
        localStorage.setItem("theseus:motion", stored);
      } catch {
        // Storage refused: the precondition read says so.
      }
    }, extra.stored);
  await context.addInitScript(recordLanding);
  return { context, page: await context.newPage() };
}

/** The last landing this document recorded, once its move is ready or refused (5 s at most). */
async function landingOf(page: Page): Promise<Landing | null> {
  await page
    .waitForFunction(
      () => {
        const last = (window as JcWindow).__landing?.at(-1);
        return Boolean(last && last.ready !== "pending");
      },
      null,
      { timeout: 5000 },
    )
    .catch(() => null);
  return page.evaluate(() => (window as JcWindow).__landing?.at(-1) ?? null);
}

/** Until no view transition animates (or 3 s), so a read doesn't land mid-move. */
const moveDone = (page: Page) =>
  page
    .waitForFunction(
      () =>
        !document
          .getAnimations()
          .some((a) =>
            (
              (a.effect as KeyframeEffect | null)?.pseudoElement ?? ""
            ).startsWith("::view-transition"),
          ),
      null,
      { timeout: 3000 },
    )
    .catch(() => null);

/** The notes shown on /, in order. */
const shownNotes = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("main a[data-note]")]
      .filter((a) => a.getClientRects().length > 0)
      .map((a) => a.getAttribute("data-note") ?? ""),
  );

/** On /: every note's name (shown or not), every silhouette's, and every named element. */
function namesOnHome(page: Page) {
  return page.evaluate((SILHOUETTE) => {
    const name = (el: Element) => getComputedStyle(el).viewTransitionName;
    return {
      notes: [...document.querySelectorAll("main a[data-note]")].map((a) => ({
        slug: a.getAttribute("data-note") ?? "",
        shown: a.getClientRects().length > 0,
        name: name(a),
      })),
      silhouettes: [...document.querySelectorAll(SILHOUETTE)].map(name),
      named: (window as JcWindow).__named?.() ?? [],
      focus: (document.activeElement as HTMLElement | null)?.dataset.note,
    };
  }, SILHOUETTE);
}

const UNNAMED = /^(none|auto|match-element)$/;

/** A move the visitor doesn't see: no transition, one skipped, or one in which nothing animates. */
const isCut = (landing: Landing | null) =>
  Boolean(
    landing &&
      (!landing.transition ||
        /^rejected/.test(landing.ready) ||
        (landing.ready === "resolved" && landing.animated.length === 0)),
  );

/** A shown note pressed by mouse or tap: true once /work/<slug> has loaded. */
async function pressShownNote(page: Page, slug: string, tap = false) {
  const note = page.locator(`main a[data-note="${slug}"]:visible`);
  await (tap
    ? note.tap({ timeout: 10_000 })
    : note.click({ timeout: 10_000 })
  ).catch(() => null);
  return page
    .waitForURL((url) => url.pathname === `/work/${slug}`, {
      timeout: 15_000,
      waitUntil: "load",
    })
    .then(
      () => true,
      () => false,
    );
}

test("J10 the pair: where the move plays (on Full at 1440 x 900 under the lead, 1440 x 790 and 1920 x 1080 in the key plan's rows) no note on / carries a view-transition-name at rest; a hovered note, and a note focused by Tab, and only it, carries one no other element has, one per note, while no silhouette carries one; pressed by Enter it lands on its study, where that name is carried by one element alone, the li.point > strong in Key decisions whose words are its lead, no wider than its words, and by no other lead", async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  for (const size of [
    [1440, 900],
    [1440, 790],
    [1920, 1080],
  ] as const) {
    const [width, height] = size;
    const { context, page } = await fullContext(
      browser,
      testInfo.project.use.baseURL,
      size,
    );
    await page.goto("/");
    await page.mouse.move(width - 2, height - 2);
    const rest = await namesOnHome(page);
    expect
      .soft(
        rest.notes.filter((n) => n.name !== "none").map((n) => n.slug),
        `J10 ${at(size)}: notes named at rest`,
      )
      .toEqual([]);
    const shown = await shownNotes(page);
    expect
      .soft(shown, `J10 ${at(size)}: the notes shown`)
      .toEqual(NOTES.map((n) => n.slug));
    const names: string[] = [];
    for (const slug of shown) {
      const where = `J10 ${slug}'s note at ${at(size)}`;
      const lead = NOTES.find((n) => n.slug === slug)?.lead;
      const note = page.locator(`main a[data-note="${slug}"]:visible`);

      // Hovered.
      await note.hover({ timeout: 10_000 }).catch(() => null);
      const hovered = await namesOnHome(page);
      const name =
        hovered.notes.find((n) => n.slug === slug && n.shown)?.name ?? "none";
      testInfo.annotations.push({
        type: "J10 hovered",
        description: `${where} ${JSON.stringify({ name, silhouettes: hovered.silhouettes })}`,
      });
      expect
        .soft(name, `${where}: hovered, its name (${name})`)
        .not.toMatch(UNNAMED);
      expect
        .soft(
          hovered.notes
            .filter((n) => n.name !== "none")
            .map((n) => `${n.slug}${n.shown ? "" : " (hidden)"}`),
          `${where}: hovered, the notes named`,
        )
        .toEqual([slug]);
      expect
        .soft(
          hovered.named.filter((n) => n.name === name).map((n) => n.note),
          `${where}: hovered, the elements carrying ${name}`,
        )
        .toEqual([slug]);
      expect
        .soft(
          hovered.silhouettes.filter((n) => n !== "none"),
          `${where}: hovered, silhouettes named`,
        )
        .toEqual([]);
      names.push(name);

      // Focused by the keyboard, the pointer away.
      await page.mouse.move(width - 2, height - 2);
      await note.focus({ timeout: 10_000 }).catch(() => null);
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      const focused = await namesOnHome(page);
      expect.soft(focused.focus, `${where}: focused by Tab`).toBe(slug);
      expect
        .soft(
          focused.notes
            .filter((n) => n.name !== "none")
            .map((n) => [n.slug, n.name]),
          `${where}: focused, the notes named`,
        )
        .toEqual([[slug, name]]);
      expect
        .soft(
          focused.named.filter((n) => n.name === name).map((n) => n.note),
          `${where}: focused, the elements carrying ${name}`,
        )
        .toEqual([slug]);
      expect
        .soft(
          focused.silhouettes.filter((n) => n !== "none"),
          `${where}: focused, silhouettes named`,
        )
        .toEqual([]);

      // Pressed by Enter: the study's side of the pair, at the move's ready, else at rest.
      await page.keyboard.press("Enter");
      const landed = await page
        .waitForURL((url) => url.pathname === `/work/${slug}`, {
          timeout: 15_000,
          waitUntil: "load",
        })
        .then(
          () => true,
          () => false,
        );
      expect.soft(landed, `${where}: Enter lands on /work/${slug}`).toBe(true);
      if (landed) {
        const landing = await landingOf(page);
        await moveDone(page);
        const named =
          landing?.named ??
          (await page.evaluate(() => (window as JcWindow).__named?.() ?? []));
        testInfo.annotations.push({
          type: "J10 study",
          description: `${where} ${JSON.stringify({ ready: landing?.ready, named })}`,
        });
        const carriers = named.filter((n) => n.name === name);
        expect
          .soft(
            carriers.map((n) => [n.lead, n.decisions, n.text]),
            `${where}: on the study, the elements carrying ${name}`,
          )
          .toEqual([[true, true, lead]]);
        expect
          .soft(
            carriers
              .filter((n) => n.width - n.words > 1)
              .map((n) => `${n.at} ${n.width} px wide, its words ${n.words}`),
            `${where}: the lead's capture wider than its words (width: fit-content)`,
          )
          .toEqual([]);
        expect
          .soft(
            named
              .filter((n) => n.lead && n.name !== name)
              .map((n) => `${n.name} on "${n.text}"`),
            `${where}: other leads named on the study`,
          )
          .toEqual([]);
      }
      await page.goto("/");
      await page.mouse.move(width - 2, height - 2);
    }
    expect
      .soft(new Set(names).size, `J10 ${at(size)}: one name per note`)
      .toBe(shown.length);
    await context.close();
  }
});

/** J11: where a press lands, read once the move is done. */
function readLanding(page: Page, lead: string) {
  return page.evaluate(
    ({ lead, BAR, DECISIONS, LEAD_OF }) => {
      const box = (el: Element | null | undefined) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      };
      const strong = [
        ...document.querySelectorAll(`${DECISIONS} ${LEAD_OF}`),
      ].find(
        (el) => (el.textContent ?? "").replace(/\s+/g, " ").trim() === lead,
      );
      const r = box(strong);
      const hit = r
        ? document.elementFromPoint(
            (r.left + r.right) / 2,
            (r.top + r.bottom) / 2,
          )
        : null;
      return {
        hash: location.hash,
        scrollY,
        width: innerWidth,
        height: innerHeight,
        bar: Math.max(
          0,
          document.querySelector(BAR)?.getBoundingClientRect().bottom ?? 0,
        ),
        lead: r,
        heading: box(document.querySelector(`${DECISIONS} > h2`)),
        hit: hit
          ? `<${hit.tagName.toLowerCase()} class="${hit.getAttribute("class") ?? ""}">`
          : null,
        uncovered: Boolean(hit && strong?.contains(hit)),
      };
    },
    { lead, BAR, DECISIONS, LEAD_OF },
  );
}

test("J11 it lands in the first window: at 1366 x 625 and 1440 x 900 by mouse and 390 x 664 by tap, on Full, each shown note's href is /work/<slug>#decisions, and once its press has landed the study's lead with the note's words is wholly inside the window, below the sticky bar and uncovered, with the Key decisions heading wholly in view below the bar", async ({
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  for (const size of [
    [1366, 625],
    [1440, 900],
    [390, 664],
  ] as const) {
    const touch = size[0] < 768;
    const { context, page } = await fullContext(
      browser,
      testInfo.project.use.baseURL,
      size,
      { touch },
    );
    await page.goto("/");
    const shown = await shownNotes(page);
    expect
      .soft(shown, `J11 ${at(size)}: the notes shown`)
      .toEqual(notesAt(size).map((n) => n.slug));
    for (const slug of shown) {
      const where = `J11 ${slug}'s note at ${at(size)}${touch ? " (tap)" : ""}`;
      const lead = NOTES.find((n) => n.slug === slug)?.lead ?? "";
      expect
        .soft(
          await page
            .locator(`main a[data-note="${slug}"]:visible`)
            .getAttribute("href", { timeout: 10_000 })
            .catch(() => null),
          `${where}: its href`,
        )
        .toBe(noteHref(slug));
      const landed = await pressShownNote(page, slug, touch);
      expect.soft(landed, `${where}: lands on /work/${slug}`).toBe(true);
      if (landed) {
        // The move's animations exist only from its ready, and Chromium can fire the study's load
        // before that: moveDone alone can pass at once and the read hit the ::view-transition
        // overlay (sprint 129, .crew/sprint/129/). As J10 does, wait out the ready first.
        await landingOf(page);
        await moveDone(page);
        await page.evaluate(() => new Promise((done) => setTimeout(done, 300)));
        const read = await readLanding(page, lead);
        testInfo.annotations.push({
          type: "J11 landing",
          description: `${where} ${JSON.stringify(read)}`,
        });
        expect.soft(read.hash, `${where}: the fragment`).toBe("#decisions");
        expect
          .soft(read.lead, `${where}: the lead "${lead}" found`)
          .not.toBeNull();
        if (read.lead) {
          expect
            .soft(
              [
                read.lead.top >= read.bar - 0.5,
                read.lead.left >= 0,
                read.lead.right <= read.width + 0.5,
                read.lead.bottom <= read.height + 0.5,
              ],
              `${where}: the lead (top, left, right, bottom ${JSON.stringify(read.lead)}) inside the window below the bar's ${read.bar}`,
            )
            .toEqual([true, true, true, true]);
          expect
            .soft(
              read.uncovered,
              `${where}: nothing over the lead (hit ${read.hit})`,
            )
            .toBe(true);
        }
        expect
          .soft(
            read.heading &&
              read.heading.top >= read.bar - 0.5 &&
              read.heading.bottom <= read.height + 0.5,
            `${where}: Key decisions' heading (${JSON.stringify(read.heading)}) in view below the bar's ${read.bar}`,
          )
          .toBe(true);
      }
      await page.goto("/");
    }
    await context.close();
  }
});

test("J12 it plays where Gc's plays and nowhere else: on Full at 1440 x 900 each note's press starts an unskipped view transition on its study that animates the group of the name the hovered note carried, within 400 ms, its lead already inside the window when the move is ready; each key plan title's press there still animates its plate's group and no note's name; at 1366 x 625 (under 48rem tall), 1024 x 768 and 390 x 844 (the study's plate a riser), and at 1440 x 900 under reduced motion, Calm and Off, a note's press is a cut: no transition, a skipped one, or one that animates nothing", async ({
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  const baseURL = testInfo.project.use.baseURL;
  {
    const size = [1440, 900] as const;
    const { context, page } = await fullContext(browser, baseURL, size);
    await page.goto("/");
    const rest = await namesOnHome(page);
    const plates = Object.fromEntries(
      (
        await page.evaluate(
          (SILHOUETTE) =>
            [...document.querySelectorAll(SILHOUETTE)].map((svg) => [
              svg.closest("li")?.getAttribute("data-system") ?? "",
              getComputedStyle(svg).viewTransitionName,
            ]),
          SILHOUETTE,
        )
      ).map(([slug, name]) => [slug, name]),
    );
    expect
      .soft(rest.notes.length, "J12 1440 x 900: notes on /")
      .toBeGreaterThan(0);
    const shown = await shownNotes(page);
    const names: Record<string, string> = {};
    for (const slug of shown) {
      await page
        .locator(`main a[data-note="${slug}"]:visible`)
        .hover({ timeout: 10_000 })
        .catch(() => null);
      names[slug] =
        (await namesOnHome(page)).notes.find((n) => n.slug === slug && n.shown)
          ?.name ?? "none";
    }
    testInfo.annotations.push({
      type: "J12 names",
      description: JSON.stringify({ names, plates }),
    });
    for (const slug of shown) {
      const where = `J12 ${slug}'s note at 1440 x 900`;
      const name = names[slug] ?? "none";
      expect
        .soft(name, `${where}: the hovered note's name`)
        .not.toMatch(UNNAMED);
      const landed = await pressShownNote(page, slug);
      expect.soft(landed, `${where}: lands on /work/${slug}`).toBe(true);
      const landing = landed ? await landingOf(page) : null;
      testInfo.annotations.push({
        type: "J12 note",
        description: `${where} ${JSON.stringify({ ...landing, named: undefined })}`,
      });
      expect
        .soft(
          [landing?.transition, landing?.ready],
          `${where}: a view transition, unskipped`,
        )
        .toEqual([true, "resolved"]);
      expect
        .soft(landing?.animated ?? [], `${where}: the move animates its group`)
        .toContain(`::view-transition-group(${name})`);
      expect
        .soft(landing?.end ?? Number.NaN, `${where}: the move's ms`)
        .toBeLessThanOrEqual(NOTE_MOVE_MS);
      // The move ends where the lead lands: its new state taken after the scroll to #decisions
      // (Pixel's spike caught it captured at scroll 0, the group ending 1,400 px below the window).
      const lead = NOTES.find((n) => n.slug === slug)?.lead;
      const end = (landing?.named ?? []).filter(
        (n) => n.name === name && n.text === lead,
      );
      expect
        .soft(
          end.map(
            (n) => n.top >= 0 && n.bottom <= n.height && n.bottom > n.top,
          ),
          `${where}: at the move's ready, its lead inside the window (${JSON.stringify(end.map((n) => [n.top, n.bottom]))})`,
        )
        .toEqual([true]);
      await moveDone(page);
      await page.goto("/");
    }
    // A title's press: Gc's move, and no note's name in it.
    const noteNames = Object.values(names).filter((n) => !UNNAMED.test(n));
    for (const study of caseStudies) {
      const where = `J12 ${study.slug}'s title at 1440 x 900`;
      await page
        .locator(`[data-key-plan] li[data-system="${study.slug}"] > a`)
        .click({ timeout: 10_000 })
        .catch(() => null);
      const landed = await page
        .waitForURL((url) => url.pathname === `/work/${study.slug}`, {
          timeout: 15_000,
          waitUntil: "load",
        })
        .then(
          () => true,
          () => false,
        );
      expect.soft(landed, `${where}: lands on its study`).toBe(true);
      const landing = landed ? await landingOf(page) : null;
      testInfo.annotations.push({
        type: "J12 title",
        description: `${where} ${JSON.stringify({ ...landing, named: undefined })}`,
      });
      expect
        .soft(landing?.animated ?? [], `${where}: Gc's move, its plate's group`)
        .toContain(`::view-transition-group(${plates[study.slug]})`);
      expect
        .soft(
          (landing?.animated ?? []).filter((p) =>
            noteNames.some((n) => p.endsWith(`(${n})`)),
          ),
          `${where}: a note's name animated in its move`,
        )
        .toEqual([]);
      await moveDone(page);
      await page.goto("/");
    }
    await context.close();
  }

  // Where the move doesn't play: a cut, the flagship's note pressed (each window shows it).
  for (const nowhere of [
    { size: [1366, 625], label: "under 48rem tall" },
    { size: [1024, 768], label: "the plate a riser" },
    { size: [390, 844], label: "a phone, the plate a riser", touch: true },
    { size: [1440, 900], label: "reduced motion", reduce: true },
    { size: [1440, 900], label: "Calm", stored: "calm" },
    { size: [1440, 900], label: "Off", stored: "off" },
  ] as const) {
    const size = nowhere.size;
    const where = `J12 ${FLAGSHIP}'s note at ${at(size)}, ${nowhere.label}`;
    const { context, page } = await fullContext(browser, baseURL, size, {
      touch: "touch" in nowhere,
      reduce: "reduce" in nowhere,
      stored: "stored" in nowhere ? nowhere.stored : undefined,
    });
    await page.goto("/");
    expect
      .soft(
        await page.evaluate(() => ({
          reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
          stored: localStorage.getItem("theseus:motion"),
        })),
        `${where}: the mode set`,
      )
      .toEqual({
        reduce: "reduce" in nowhere,
        stored: "stored" in nowhere ? nowhere.stored : null,
      });
    const landed = await pressShownNote(page, FLAGSHIP, "touch" in nowhere);
    expect.soft(landed, `${where}: lands on /work/${FLAGSHIP}`).toBe(true);
    const landing = landed ? await landingOf(page) : null;
    testInfo.annotations.push({
      type: "J12 cut",
      description: `${where} ${JSON.stringify({ ...landing, named: undefined })}`,
    });
    expect
      .soft(
        isCut(landing),
        `${where}: a cut (${JSON.stringify({ ...landing, named: undefined })})`,
      )
      .toBe(true);
    await context.close();
  }
});

test("J13 no cost on /: on Full at 1440 x 900 and 1920 x 1080 nothing on / shifts (raw layout shift 0) from load through hovering each shown note and focusing it by Tab", async ({
  browser,
}, testInfo) => {
  test.setTimeout(120_000);
  for (const size of [
    [1440, 900],
    [1920, 1080],
  ] as const) {
    const [width, height] = size;
    const { context, page } = await fullContext(
      browser,
      testInfo.project.use.baseURL,
      size,
    );
    await context.addInitScript(() => {
      const win = window as Window & { __shifts?: number[] };
      win.__shifts = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries())
          win.__shifts?.push(
            (entry as PerformanceEntry & { value: number }).value,
          );
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => new Promise((done) => setTimeout(done, 2000)));
    const shown = await shownNotes(page);
    expect
      .soft(shown.length, `J13 ${at(size)}: notes shown`)
      .toBeGreaterThan(0);
    for (const slug of shown) {
      const note = page.locator(`main a[data-note="${slug}"]:visible`);
      await note.hover({ timeout: 10_000 }).catch(() => null);
      await page.evaluate(() => new Promise((done) => setTimeout(done, 200)));
      await page.mouse.move(width - 2, height - 2);
      await note.focus({ timeout: 10_000 }).catch(() => null);
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await page.evaluate(() => new Promise((done) => setTimeout(done, 200)));
    }
    const shifts = await page.evaluate(
      () => (window as Window & { __shifts?: number[] }).__shifts ?? [],
    );
    testInfo.annotations.push({
      type: "J13 shifts",
      description: `${at(size)} ${JSON.stringify(shifts)}`,
    });
    expect
      .soft(
        shifts.reduce((a, b) => a + b, 0),
        `J13 ${at(size)}: layout shift on / over load, hover and focus`,
      )
      .toBe(0);
    await context.close();
  }
});
