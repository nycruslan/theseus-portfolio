import { type Browser, expect, type Page } from "@playwright/test";
import {
  type Answer,
  type Crew,
  crewOf,
  STATE_WAIT,
  crewTest as test,
  untilHome,
} from "./crew-feed";
import { NEWEST, type TitleWords, titleFor } from "./face";
import { composite, contrast, parseColor, type Rgb } from "./helpers";
import { layerFor } from "./live-layer";
import { note } from "./model";
import { NAMES } from "./pen";
import { MERGED } from "./retros";
import { recordsUpTo, recordsWithMerged } from "./ship";
import {
  boxedNumbers,
  CANVAS_WINDOWS,
  FORM_LINES,
  FORM_SIZE,
  formAt,
  inkTokens,
  PHONE_ROWS,
  TITLE_FROM,
  TITLE_ROWS,
  TITLE_WORDS,
  type TitleRead,
  titleRead,
} from "./title";
import { refuseWebGl } from "./webgl";
import { at } from "./window";

// Sprint 132, Va: the title (.crew/sprint/132/contract.md, VA1, VA3 to VA6 and VA8, written before
// the build). From 768 px wide, in the name's face after the name, "His AI crew laid plank N. The
// keel is his." (live: "is drawing plank N"), N from the record by the contract's rule (e2e/face.ts
// titleFor), boxed; phones unchanged. The swap (VA2) is pen-live.spec.ts's, the margins and what
// stays put (VA7, VA9, VA10) title-fit.spec.ts's.
//
// One sweep per worker reads every site the checks need, each once, and each check asserts its
// part: the default server (down, the checkout's newest N), the feed's resting, live, open and
// production-shaped sites, and the widest and a narrow N (888 and 111) at rest, live and down. The
// reads are the page's at each HEIGHTS row from 768 with WebGL refused (the chunk never asks the
// feed there, V4, so the title is the server's), resized in one page per site; VA1's words are read
// with scripts off too.

test.describe.configure({ mode: "default" });
test.skip(
  Boolean(process.env.PLAYWRIGHT_BASE_URL),
  "PLAYWRIGHT_BASE_URL is set: these checks need this checkout's build, served without a feed (the down state) and from copies pointed at the fixture server",
);

const WIDE_N = 888;
const NARROW_N = 111;
/** The newest retro at or under n: what a site reading the records up to n seats newest. */
const newestUpTo = (n: number) =>
  MERGED.filter((r) => r.sprint <= n).at(-1)?.sprint;

/** A live answer whose run is sprint n. */
const liveOn = (n: number): Partial<Answer> => ({
  fixture: "live",
  patch: { current: { sprint: n } },
});
/** An answer the server can't read: down. */
const DOWN: Partial<Answer> = { fixture: "live", status: 500 };

type SiteSpec = {
  name: string;
  answer: Partial<Answer> | null;
  /** The records the site reads: up to a sprint, or with a new retro for a sprint. */
  records?: () => { dir: string };
  /** The highest sprint with a retro the site reads. */
  newest: number | undefined;
  /** Read with the fonts answered 404, in their fallback (VA4). */
  fallback?: boolean;
  /** Read in dark and forced colours (VA5). */
  schemes?: boolean;
  /** Read at the phone rows (VA1, VA6). */
  phones?: boolean;
};

const SITES: SiteSpec[] = [
  {
    name: "",
    answer: null,
    newest: NEWEST?.sprint,
    fallback: true,
    schemes: true,
    phones: true,
  },
  {
    name: "home-resting",
    answer: { fixture: "resting" },
    newest: NEWEST?.sprint,
  },
  {
    name: "home-live",
    answer: { fixture: "live" },
    newest: NEWEST?.sprint,
    fallback: true,
    schemes: true,
    phones: true,
  },
  { name: "home-open", answer: { fixture: "open" }, newest: NEWEST?.sprint },
  {
    name: "face-production",
    answer: { fixture: "production", ageMs: 5 * 60_000 },
    newest: NEWEST?.sprint,
  },
  {
    name: "title-rest-888",
    answer: { fixture: "resting" },
    records: () => recordsWithMerged(WIDE_N),
    newest: WIDE_N,
    fallback: true,
  },
  {
    name: "title-live-888",
    answer: liveOn(WIDE_N),
    newest: NEWEST?.sprint,
    fallback: true,
  },
  {
    name: "title-down-888",
    answer: DOWN,
    records: () => recordsWithMerged(WIDE_N),
    newest: WIDE_N,
    fallback: true,
  },
  {
    name: "title-rest-111",
    answer: { fixture: "resting" },
    records: () => recordsUpTo(NARROW_N),
    newest: newestUpTo(NARROW_N),
  },
  {
    name: "title-live-111",
    answer: liveOn(NARROW_N),
    records: () => recordsUpTo(NARROW_N - 1),
    newest: newestUpTo(NARROW_N - 1),
  },
  {
    name: "title-down-111",
    answer: DOWN,
    records: () => recordsUpTo(NARROW_N),
    newest: newestUpTo(NARROW_N),
  },
];

type RowRead = {
  width: number;
  height: number;
  where: string;
  read: TitleRead;
  bandForm: string | null;
  /** How often main's accessible text holds the oracle's sentence. */
  spoken: number;
  /** The caption's shown words, and whether its since sentence shows. */
  caption: string | null;
  since: boolean;
  /** [data-face-line]s in the DOM, and the face's signed words. */
  faceLines: number;
  signed: string | null;
};

type SiteRead = {
  spec: SiteSpec;
  where: string;
  /** The state / showed, against the oracle's, and the oracle's title. */
  seen: string | null;
  want: string;
  expected: TitleWords | null;
  body: unknown;
  origin: string | null;
  noScript: { read: TitleRead; boxed: string[] } | null;
  rows: RowRead[];
  phones: RowRead[];
  fallback: { rows: RowRead[]; answered404: number; requested: number } | null;
  dark: { where: string; color: string; background: string }[];
  forced: { where: string; read: TitleRead }[];
  light: {
    where: string;
    color: string;
    background: string;
    foreground: string;
    muted: string;
  }[];
  error: string | null;
  /** A site on records of its own: the face's data-plank-n its / served last, and when. */
  records?: { seen: string | null; ms: number };
};

/** Polls `base`/ until its face lays out plank `n` (data-plank-n), up to STATE_WAIT. */
async function untilFace(base: string, n: string) {
  const started = Date.now();
  let seen: string | null = null;
  while (Date.now() - started < STATE_WAIT) {
    const html = await fetch(`${base}/`)
      .then((r) => r.text())
      .catch(() => "");
    seen = /data-plank-n="(\d+)"/.exec(html)?.[1] ?? null;
    if (seen === n) break;
    await new Promise((done) => setTimeout(done, 1000));
  }
  return { seen, ms: Date.now() - started };
}

const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/** Main's accessible text, as a screen reader's tree holds it. */
async function spokenCount(page: Page, sentence: string | undefined) {
  if (!sentence) return 0;
  const tree = squash(await page.locator("main").ariaSnapshot());
  return tree.split(sentence).length - 1;
}

/** The band's form as the page computes it (FS3's --band-form), or null below 1024. */
const bandFormOf = (page: Page) =>
  page.evaluate(() => {
    const wide = document.querySelector("main > [data-plan] > .plan-wide");
    return wide
      ? getComputedStyle(wide).getPropertyValue("--band-form").trim() || null
      : null;
  });

/** The caption's shown words and since sentence, and the live face's line and signature. */
const restOfRead = (page: Page) =>
  page.evaluate(() => {
    const caption =
      document.querySelector("main [data-ship-key] .band-caption") ??
      document.querySelector("main [data-ship-key]");
    const shown = (el: Element | null) =>
      el !== null &&
      el.getClientRects().length > 0 &&
      el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const since = document.querySelector("main [data-ship-key] [data-since]");
    const signed = [
      ...document.querySelectorAll("main [data-face-signed]"),
    ].find(shown);
    return {
      caption: shown(caption)
        ? (caption as HTMLElement).innerText.replace(/\s+/g, " ").trim()
        : null,
      since: shown(since),
      faceLines: document.querySelectorAll("main [data-face-line]").length,
      signed: signed
        ? (signed.textContent ?? "").replace(/\s+/g, " ").trim()
        : null,
    };
  });

/** Waits two frames, so a resize's layout is the one read. */
const settled = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      ),
  );

async function rowRead(
  page: Page,
  width: number,
  height: number,
  where: string,
  sentence: string | undefined,
  scripts = true,
): Promise<RowRead> {
  await page.setViewportSize({ width, height });
  if (scripts) await settled(page);
  const rest = await restOfRead(page);
  return {
    width,
    height,
    where: `at ${at(width, height)} ${where}`,
    read: await titleRead(page),
    bandForm: await bandFormOf(page),
    spoken: await spokenCount(page, sentence),
    ...rest,
  };
}

/** A page on `base` with WebGL refused, the fonts in, at the first row. */
async function openRefused(
  browser: Browser,
  base: string,
  options: {
    scheme?: "light" | "dark";
    forced?: boolean;
    noFonts?: boolean;
  } = {},
) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    colorScheme: options.scheme ?? "light",
    forcedColors: options.forced ? "active" : "none",
  });
  await context.addInitScript(refuseWebGl);
  const fonts = { requested: 0, answered404: 0 };
  if (options.noFonts)
    await context.route(/\.woff2(\?|$)/, (route) => {
      fonts.requested++;
      fonts.answered404++;
      return route.fulfill({ status: 404, body: "" });
    });
  const page = await context.newPage();
  const response = await page.goto(`${base}/`);
  if (response?.status() !== 200)
    throw new Error(
      `status ${response?.status()} of ${base || "the default server"}/`,
    );
  await page.evaluate(() => document.fonts.ready);
  return { page, context, fonts };
}

/** Everything the checks read on one site. Asserts nothing. */
async function readSite(
  browser: Browser,
  base: string,
  spec: SiteSpec,
  expected: TitleWords | null,
) {
  const where = `on ${spec.name ? `the ${spec.name} site` : "the default server (down)"}`;
  const sentence = expected?.text;
  const out: Pick<
    SiteRead,
    "noScript" | "rows" | "phones" | "fallback" | "dark" | "forced" | "light"
  > = {
    noScript: null,
    rows: [],
    phones: [],
    fallback: null,
    dark: [],
    forced: [],
    light: [],
  };
  // VA1: the words with scripts off.
  {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1440, height: 900 },
    });
    try {
      const page = await context.newPage();
      await page.goto(`${base}/`);
      out.noScript = {
        read: await titleRead(page),
        boxed: await boxedNumbers(page),
      };
      if (spec.phones)
        for (const [w, h] of PHONE_ROWS)
          out.phones.push(
            await rowRead(page, w, h, `${where}, scripts off`, sentence, false),
          );
    } finally {
      await context.close();
    }
  }
  // The rows, WebGL refused, light.
  {
    const { page, context } = await openRefused(browser, base);
    try {
      for (const [w, h] of TITLE_ROWS)
        out.rows.push(await rowRead(page, w, h, where, sentence));
      if (spec.phones)
        for (const [w, h] of PHONE_ROWS)
          out.phones.push(
            await rowRead(page, w, h, `${where}, WebGL refused`, sentence),
          );
      for (const [w, h] of CANVAS_WINDOWS) {
        await page.setViewportSize({ width: w, height: h });
        await settled(page);
        const read = await titleRead(page);
        const tokens = await inkTokens(page);
        out.light.push({
          where: `at ${at(w, h)} ${where}, light`,
          color: read.title?.color ?? "",
          ...tokens,
        });
      }
    } finally {
      await context.close();
    }
  }
  if (spec.fallback) {
    const { page, context, fonts } = await openRefused(browser, base, {
      noFonts: true,
    });
    try {
      const rows: RowRead[] = [];
      for (const [w, h] of TITLE_ROWS)
        rows.push(
          await rowRead(
            page,
            w,
            h,
            `${where}, the fonts answered 404`,
            sentence,
          ),
        );
      out.fallback = { rows, ...fonts };
    } finally {
      await context.close();
    }
  }
  if (spec.schemes) {
    {
      const { page, context } = await openRefused(browser, base, {
        scheme: "dark",
      });
      try {
        for (const [w, h] of CANVAS_WINDOWS) {
          await page.setViewportSize({ width: w, height: h });
          await settled(page);
          const read = await titleRead(page);
          const tokens = await inkTokens(page);
          out.dark.push({
            where: `at ${at(w, h)} ${where}, dark`,
            color: read.title?.color ?? "",
            background: tokens.background,
          });
        }
      } finally {
        await context.close();
      }
    }
    const { page, context } = await openRefused(browser, base, {
      forced: true,
    });
    try {
      for (const [w, h] of CANVAS_WINDOWS) {
        await page.setViewportSize({ width: w, height: h });
        await settled(page);
        out.forced.push({
          where: `at ${at(w, h)} ${where}, forced colours`,
          read: await titleRead(page),
        });
      }
    } finally {
      await context.close();
    }
  }
  return out;
}

/** Every site, one at a time, its server stopped before the next (a variant's); once per worker. */
function sweep(browser: Browser, crew: Crew) {
  return crew.once("title sweep", async () => {
    const reads: SiteRead[] = [];
    for (const spec of SITES) {
      const where = spec.name
        ? `the ${spec.name} site`
        : "the default server (down)";
      const done: SiteRead = {
        spec,
        where,
        seen: null,
        want: "down",
        expected: titleFor(null, null, spec.newest),
        body: null,
        origin: null,
        noScript: null,
        rows: [],
        phones: [],
        fallback: null,
        dark: [],
        forced: [],
        light: [],
        error: null,
      };
      reads.push(done);
      try {
        let base = "";
        if (spec.answer !== null) {
          const kept =
            spec.name.startsWith("home-") || spec.name === "face-production";
          const site = await crew.site(
            spec.name,
            spec.answer,
            kept,
            spec.records?.().dir,
          );
          base = site.baseURL;
          done.body = crew.feed.body(spec.name);
          done.origin = crew.feed.origin;
          // An error answer is the down state: the server reads no feed (B4's rule).
          const told = (spec.answer.status ?? 200) === 200 ? done.body : null;
          done.want = layerFor(told, done.origin).home;
          done.expected = titleFor(told, done.origin, spec.newest);
          done.seen = (await untilHome(base, done.want, STATE_WAIT)).seen;
          // A site on records of its own serves the build's prerender until it regenerates, and a
          // down site's state already matches the build's (Forge's read on 4d9586d): wait until its
          // / lays out its newest record's face (the records, not the title, read).
          if (spec.records && done.expected?.state === "rest")
            done.records = await untilFace(base, done.expected.n);
        } else done.seen = "down";
        Object.assign(done, await readSite(browser, base, spec, done.expected));
      } catch (error) {
        done.error = String(error).slice(0, 400);
      }
    }
    return reads;
  });
}

test.beforeAll(async ({ browser }) => {
  void sweep(browser, await crewOf());
});

/** The sweep, with each site's state and the run's own failure asserted first. */
async function sites(browser: Browser, crew: Crew) {
  test.setTimeout(1_200_000);
  const reads = await sweep(browser, crew);
  for (const site of reads) {
    expect.soft(site.error, `the sweep's reads on ${site.where}`).toBeNull();
    expect
      .soft(site.seen, `the state / shows on ${site.where}`)
      .toBe(site.want);
    if (site.records)
      expect
        .soft(
          site.records.seen,
          `the newest record's face / lays out on ${site.where} within ${STATE_WAIT} ms (${site.records.ms} ms)`,
        )
        .toBe(site.expected?.n);
  }
  return reads;
}

// ---------------------------------------------------------------------------------------------

test("VA1 the words come from the record: with scripts off at 1440 x 900, on the default server (down), the resting, live, open and production-shaped sites and at N = 888 and 111 at rest, live and down, main holds exactly one title (one in the document), a p whose data-title is the rule's state and whose text is the rule's sentence exactly (His AI crew laid plank N. / is drawing plank N. The keel is his., N from e2e/face.ts's titleFor: the run's sprint while told live or open, else the highest sprint with a retro), N alone in its [data-title-n] box, equal to the face's data-plank-n and to the hull's one [data-boxed] number (X7's rule); and below 768 (every phone row, scripts off and on) the title is display: none", async ({
  browser,
  crew,
}) => {
  const reads = await sites(browser, crew);
  for (const site of reads) {
    const want = site.expected;
    expect.soft(want, `the oracle's title on ${site.where}`).not.toBeNull();
    if (!want) continue;
    const where = `with scripts off at 1440 x 900 on ${site.where}`;
    const read = site.noScript?.read;
    expect.soft(read?.count, `titles in main ${where}`).toBe(1);
    expect
      .soft(read?.documentCount, `[data-title]s in the document ${where}`)
      .toBe(1);
    const t = read?.title;
    expect.soft(t?.tag, `the title's element ${where}`).toBe("p");
    expect.soft(t?.state, `data-title ${where}`).toBe(want.state);
    expect.soft(t?.text, `the title's words ${where}`).toBe(want.text);
    expect.soft(t?.nCount, `[data-title-n]s in the title ${where}`).toBe(1);
    expect.soft(t?.n, `N in its box ${where}`).toBe(want.n);
    expect
      .soft(t?.faceN, `the face's data-plank-n against N ${where}`)
      .toBe(want.n);
    expect
      .soft(site.noScript?.boxed, `the hull's boxed numbers against N ${where}`)
      .toEqual([want.n]);
    for (const row of site.phones)
      expect
        .soft(
          { display: row.read.title?.display, shown: row.read.title?.shown },
          `the title below ${TITLE_FROM} ${row.where}`,
        )
        .toEqual({ display: "none", shown: false });
  }
});

test("VA3 the name's face, at size: with WebGL refused at every HEIGHTS row from 768, on every site of VA1, the title's computed family list starts with the h1's, at weight 700; its size is the form's (48 px wide, 40 column and split, 32 from 768 to 1023) within 0.5 px, which is 48 at 1440 x 900, 40 at 1366 x 625 and 1024 x 768, and 32 at 768 x 1024 and 792 x 575; and 39 px or more at every row from 1024 (decision 4's margin: 40 against rule 1's 39 at 1366 x 625 and 1024 x 768; a miss reverts the sprint). B1.10 keeps the two woff2 files", async ({
  browser,
  crew,
}) => {
  const reads = await sites(browser, crew);
  const sizes: string[] = [];
  for (const site of reads)
    for (const row of site.rows) {
      const form = formAt(row.width, row.height);
      const t = row.read.title;
      expect.soft(form, `the contract's form ${row.where}`).not.toBeNull();
      expect.soft(t?.shown, `the title shows ${row.where}`).toBe(true);
      const first = (family: string | null | undefined) =>
        (family ?? "")
          .split(",")[0]
          ?.trim()
          .replace(/^["']|["']$/g, "");
      expect
        .soft(
          first(t?.family),
          `the title's first family, against the h1's (${t?.h1Family}) ${row.where}`,
        )
        .toBe(first(t?.h1Family));
      expect.soft(t?.weight, `the title's weight ${row.where}`).toBe("700");
      if (form && t) {
        expect
          .soft(
            Math.abs(t.size - FORM_SIZE[form]),
            `the title's size ${t.size} px against ${FORM_SIZE[form]} (${form}) ${row.where}`,
          )
          .toBeLessThanOrEqual(0.5);
        if (row.width >= 1024)
          expect
            .soft(
              t.size,
              `the title's size from 1024 ${row.where} (rule 1's 39)`,
            )
            .toBeGreaterThanOrEqual(39);
      }
      if (site.spec.name === "")
        sizes.push(`${at(row.width, row.height)} ${t?.size}`);
    }
  note(test.info(), "VA3 sizes", sizes.join("; "));
});

test("VA4 one line count per state per form, at the widest digits: with WebGL refused at every HEIGHTS row from 768, at N = the newest, 888 and 111, rest, live and down, the title holds the form's line count (1 wide, 2 column, 1 split, 1 from 768 to 1023), and in the column form line 2 reads exactly The keel is his.; and the same with both woff2 files answered 404 (the fallback face) on the default server, the live site and at 888 rest, live and down", async ({
  browser,
  crew,
}) => {
  const reads = await sites(browser, crew);
  const counts: string[] = [];
  const holds = (rows: RowRead[], why: string) => {
    for (const row of rows) {
      const form = formAt(row.width, row.height);
      const lines = row.read.title?.lines.map((l) => l.text) ?? [];
      if (!form) continue;
      expect
        .soft(
          lines.length,
          `the title's lines ${row.where}${why} (${JSON.stringify(lines)})`,
        )
        .toBe(FORM_LINES[form]);
      if (form === "column")
        expect
          .soft(lines[1], `the column form's line 2 ${row.where}${why}`)
          .toBe("The keel is his.");
      if (row.width === 1366 || row.width === 1024)
        counts.push(`${row.where}${why}: ${lines.length}`);
    }
  };
  for (const site of reads) {
    holds(site.rows, "");
    if (site.spec.fallback) {
      expect
        .soft(site.fallback, `the fallback's reads on ${site.where}`)
        .not.toBeNull();
      expect
        .soft(
          site.fallback?.answered404,
          `woff2 requests answered 404 on ${site.where} (the fallback's precondition)`,
        )
        .toBeGreaterThanOrEqual(1);
      holds(site.fallback?.rows ?? [], ", in the fallback face");
    }
  }
  note(test.info(), "VA4 lines", counts.join("; "));
});

test("VA5 the box: with WebGL refused, N's [data-title-n] box at rest is a 1 px solid --foreground border on all four sides, live a 1 px dashed --muted one; the digits' ink box lies inside it; in forced colours (default server and live site, at 1440 x 900, 1366 x 625, 1024 x 768 and 768 x 1024) every side is still drawn; the title's ink meets 4.5:1 on the page's background in light and dark; at each HEIGHTS row from 768 the title's box height is the same in every state and N (a held box); and the number is no hull number (no data-n, no plan-plank)", async ({
  browser,
  crew,
}) => {
  const reads = await sites(browser, crew);
  const heights = new Map<string, Map<number, string[]>>();
  for (const site of reads) {
    const tokens = site.light[0];
    for (const row of site.rows) {
      const t = row.read.title;
      const nb = t?.numberBox;
      expect.soft(nb, `N's box ${row.where}`).not.toBeNull();
      if (!t || !nb) continue;
      const live = site.expected?.state === "live";
      for (const [k, s] of nb.sides.entries())
        expect
          .soft(
            { style: s.style, width: s.width, color: s.color },
            `side ${k + 1} of N's box ${row.where}`,
          )
          .toEqual({
            style: live ? "dashed" : "solid",
            width: 1,
            color: (live ? tokens?.muted : tokens?.foreground) ?? "",
          });
      const d = nb.digits;
      expect.soft(d, `the digits' ink in N's box ${row.where}`).not.toBeNull();
      const box = nb.inner;
      if (d && box)
        expect
          .soft(
            d.left >= box.left - 0.5 &&
              d.right <= box.right + 0.5 &&
              d.top >= box.top - 0.5 &&
              d.bottom <= box.bottom + 0.5,
            `the digits' ink ${JSON.stringify(d)} inside N's box, within its border ${JSON.stringify(box)} ${row.where}`,
          )
          .toBe(true);
      expect
        .soft(nb.hull, `N's box carries data-n or plan-plank ${row.where}`)
        .toBe(false);
      const key = at(row.width, row.height);
      const h = Math.round((t.box.bottom - t.box.top) * 2) / 2;
      const byRow = heights.get(key) ?? new Map<number, string[]>();
      byRow.set(h, [...(byRow.get(h) ?? []), site.where]);
      heights.set(key, byRow);
    }
    for (const f of site.forced)
      for (const [k, s] of (f.read.title?.numberBox?.sides ?? []).entries())
        expect
          .soft(
            s.style !== "none" && s.style !== "hidden" && s.width >= 1,
            `side ${k + 1} of N's box ${f.where}: ${JSON.stringify(s)}`,
          )
          .toBe(true);
    if (site.spec.schemes)
      expect
        .soft(site.forced.length, `forced-colour reads on ${site.where}`)
        .toBe(CANVAS_WINDOWS.length);
    for (const scheme of [site.light, site.dark])
      for (const r of scheme) {
        const fg = parseColor(r.color);
        const bg = parseColor(r.background);
        if (!fg || !bg) {
          expect
            .soft(
              `${r.color} on ${r.background}`,
              `the title's colours ${r.where}`,
            )
            .toBe("parsable");
          continue;
        }
        const back: Rgb = [bg[0], bg[1], bg[2]];
        expect
          .soft(
            contrast(composite(fg, back), back),
            `the title's contrast ${r.where}`,
          )
          .toBeGreaterThanOrEqual(4.5);
      }
  }
  for (const [key, byRow] of heights)
    expect
      .soft(
        [...byRow.keys()].length,
        `the title's box heights at ${key} across the states (${[...byRow.entries()].map(([h, w]) => `${h} px on ${w.join(", ")}`).join("; ")})`,
      )
      .toBe(1);
});

test("VA6 screen readers hear it once, in reading order: the title is a p with no role, no aria-* and no aria-hidden ancestor, in main > header after [data-notes] and before the strip ([data-plank-strip]), in no live region (aria-live, status, alert, log); from 768 main's accessibility tree holds its sentence exactly once at every HEIGHTS row and below 768 none; the strip and the face carry none of its words (laid plank, drawing plank, The keel is his); and it holds no link and no Tab stop", async ({
  browser,
  crew,
}) => {
  const reads = await sites(browser, crew);
  for (const site of reads) {
    for (const row of site.rows) {
      const t = row.read.title;
      if (!t) {
        expect.soft(t, `the title ${row.where}`).not.toBeNull();
        continue;
      }
      expect
        .soft(
          {
            tag: t.tag,
            ariaOn: t.ariaOn,
            hiddenAncestor: t.hiddenAncestor,
            inHeader: t.inHeader,
            afterNotes: t.afterNotes,
            beforeStrip: t.beforeStrip,
            liveRegion: t.liveRegion,
            stops: t.stops,
          },
          `the title's element and place ${row.where}`,
        )
        .toEqual({
          tag: "p",
          ariaOn: [],
          hiddenAncestor: false,
          inHeader: true,
          afterNotes: true,
          beforeStrip: true,
          liveRegion: null,
          stops: 0,
        });
      expect
        .soft(
          row.spoken,
          `main's accessible text holds the sentence ${row.where}`,
        )
        .toBe(1);
      for (const words of TITLE_WORDS) {
        expect
          .soft(
            t.stripText.includes(words),
            `the strip says "${words}" ${row.where}`,
          )
          .toBe(false);
        expect
          .soft(
            t.faceText.includes(words),
            `the face says "${words}" ${row.where}`,
          )
          .toBe(false);
      }
    }
    for (const row of site.phones)
      if (!row.where.includes("scripts off"))
        expect
          .soft(
            row.spoken,
            `main's accessible text holds the sentence ${row.where}`,
          )
          .toBe(0);
  }
});

test("VA8 what leaves: on every site of VA1 at every HEIGHTS row from 768, no [data-face-n] in either face form; the caption says no His AI crew rebuilds it, keeps The Theseus is this site and its since sentence, worded per form as Iris's frames have them (wide: The Theseus is this site, each plank numbered for its sprint.; column and split: The Theseus is this site.); while live, no [data-face-line] and no agent's line (the role form or the line alone) in the strip or the face, at any width, while who is at work and when stay ([data-face-signed]: Drawing now, the names, HH:MM UTC); open keeps its health line", async ({
  browser,
  crew,
}) => {
  const reads = await sites(browser, crew);
  for (const site of reads) {
    const body = site.body as {
      current?: {
        roles?: { role?: string; line?: string }[];
        health?: { line?: string };
      };
    } | null;
    const lines = (body?.current?.roles ?? [])
      .filter((r) => typeof r.line === "string" && r.line.trim() !== "")
      .flatMap((r) => [
        `${NAMES[r.role ?? ""] ?? r.role}: ${r.line}`,
        r.line ?? "",
      ]);
    for (const row of [...site.rows, ...site.phones]) {
      const t = row.read.title;
      if (!t) continue;
      expect
        .soft(t.faceNumbers, `[data-face-n]s in the document ${row.where}`)
        .toBe(0);
      expect
        .soft(
          t.faceText.includes("rebuilds it") ||
            (row.caption ?? "").includes("rebuilds it"),
          `"rebuilds it" on the face or the caption ${row.where}`,
        )
        .toBe(false);
      const form = row.width >= 1024 ? formAt(row.width, row.height) : null;
      if (form) {
        const caption = row.caption ?? "";
        if (form === "wide")
          expect
            .soft(
              caption.startsWith(
                "The Theseus is this site, each plank numbered for its sprint.",
              ),
              `the caption ${row.where}: "${caption}"`,
            )
            .toBe(true);
        else
          expect
            .soft(
              caption.startsWith("The Theseus is this site.") &&
                !caption.includes("each plank numbered"),
              `the caption ${row.where}: "${caption}"`,
            )
            .toBe(true);
        expect
          .soft(row.since, `the caption's since sentence shows ${row.where}`)
          .toBe(true);
      }
      if (site.want === "live") {
        expect
          .soft(row.faceLines, `[data-face-line]s live ${row.where}`)
          .toBe(0);
        for (const line of lines) {
          expect
            .soft(
              t.stripText.includes(line),
              `the strip holds the agent's line "${line}" ${row.where}`,
            )
            .toBe(false);
          expect
            .soft(
              t.faceText.includes(line),
              `the face holds the agent's line "${line}" ${row.where}`,
            )
            .toBe(false);
        }
        if (row.width >= 1024)
          expect
            .soft(
              row.signed ?? "",
              `who is at work and when, live ${row.where}`,
            )
            .toMatch(/^Drawing now: .+ · \d\d:\d\d UTC$/);
      }
      if (site.want === "open" && row.width >= 1366) {
        const health = body?.current?.health?.line;
        if (health)
          expect
            .soft(
              t.faceText.includes(health),
              `open's health line "${health}" on the face ${row.where}`,
            )
            .toBe(true);
      }
    }
  }
});
