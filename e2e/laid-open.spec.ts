import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";
import { crewTest as test } from "./crew-feed";
import { PHONE_WINDOWS } from "./face";
import { composite, contrast, parseColor, type Rgb } from "./helpers";
import { FIRST, note, pause, REST } from "./model";
import { momentLog, PLAYED_MS, recordMoment, valuesOf } from "./moment";
import {
  aboardOf,
  CONTACT_LINKS,
  DOOR_FROM,
  FACE_FLOOR,
  FIVE,
  facedOf,
  logWords,
  moved,
  type OpenRead,
  openOf,
  openRead,
  openWords,
  STRIP,
  seatRead,
  shiftsSoFar,
  shownFaces,
  squash,
  stepsOf,
  stillBoxes,
  wordsLeft,
} from "./open-face";
import { decodePng } from "./pixels";
import { beatsDone } from "./plan";
import { MERGED } from "./retros";
import { openModel } from "./webgl";
import { at, shownOn } from "./window";

// Sprint 119, Hb1: any plank opens by its address (.crew/sprint/119/contract.md, X1 to X7, written
// before the build and red on its base, 9456c72). A visitor who loads /#107, or presses a merged
// plank, stays on / and reads that plank's face over the band: its number and goal, who drew,
// checked and tested it and how it merged, when it was laid, the first thing that went wrong, its
// record, the planks either side and "Put it back"; one Back closes it. It works with script off,
// without WebGL and on a phone. X1, X3, X4 and X5 are here; X2 is E22's rewrite
// (e2e/ship-moment.spec.ts), X6 is G7's (the chunk and /'s HTML) with its paint and type clauses in
// X3, X4 and X5, and X7 is V1's (e2e/pen-live.spec.ts). The oracle and the reads are
// e2e/open-face.ts; the hooks are .crew/sprint/119/interface.md's.
//
// Iris's direction (.crew/sprint/119/direction.md) and Atlas's rulings (decisions.md 4 to 6) as
// read here:
// - the controls read "Its record, Put it back, ‹ N−1, N+1 ›" in DOM and Tab order at every width
//   (direction 2), and "Went wrong" is the note's one label (e2e/open-face.ts LABELS);
// - with a face open the open plank's 2D link is hidden and its hull number is the one boxed
//   (direction 1 and 3), in X1 (scripts off and Off) and X4 (Full);
// - from 1024 the note takes the caption's column, so a face's place is the union of its shown
//   parts; below 1024 the face takes the band's, the strip's and the since line's place
//   (direction 2); the strip under the band from 768 to 1023 is Hb2's (decisions.md 5), so there X4
//   reads the band and the strip where they stand today;
// - a landing on /#N doesn't play the week's replay or advance theseus:seen (direction 3), in X3;
// - the door is its own link outside every aria-hidden ancestor, after the fifth note and before
//   the foot's /log (decisions.md 4), so the closed face stays inert (E22's last clause and S1);
// - open and close are a cut in Hb1 (decisions.md 6); the reads take a face as shown by its
//   visibility, not its opacity, either way;
// - the veiled hull lettering falls to 2.8:1 under an open face by design: X5's axe sets aside
//   colour-contrast on aria-hidden lettering in [data-plan] alone, the open plank's number not
//   among it (.crew/sprint/119/checks.md).

test.skip(
  Boolean(process.env.PLAYWRIGHT_BASE_URL),
  "PLAYWRIGHT_BASE_URL is set: these checks read the default server (the down state, 22 aboard) and the live fixture, which need this checkout's build",
);

const AXE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

/** H10's sweep: 1380 to 1440 wide at 900 tall, 1 px apart. */
const SWEEP = Array.from({ length: 61 }, (_, i) => [1380 + i, 900] as const);

const MODES = {
  "scripts off": { noScript: true },
  "Off, WebGL refused": { refuse: true, stored: "off" },
} as const;
type Mode = keyof typeof MODES;

/** A fresh document at `/#hash` (a same-document jump isn't a landing: memory, sprint 81). */
async function land(page: Page, hash: string, base = "") {
  await page.goto("about:blank");
  await page.goto(`${base}/#${hash}`);
  return openRead(page);
}

/**
 * The page after a fragment jump to `#hash` in the document shown (`/`): no frame is awaited, so it
 * works with scripts off, where a frame inside evaluate never comes.
 */
async function hashRead(page: Page, hash: string) {
  await page.evaluate((h) => {
    location.hash = h;
  }, hash);
  await pause(100);
  return openRead(page);
}

/** Opens face `n` in the shown document, as a step or a press would: a fragment jump, one frame on. */
async function jump(page: Page, n: number | string, framed = true) {
  await page.evaluate((hash) => {
    location.hash = hash;
  }, String(n));
  if (framed)
    await page.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        ),
    );
  else await pause(100);
}

/**
 * What is wrong with face `n` as `read` shows it, by rules 2, 3 and 5: shown, outside aria-hidden,
 * holding its address's target; the record's words whole and no others; its steps, "Its record" and
 * "Put it back" as rule 3 gives them, and no other link.
 */
function faceProblems(read: OpenRead, n: number, faced: readonly number[]) {
  const face = read.faces.find((f) => f.n === String(n));
  if (!face) return [`no ${openOf(n)}`];
  const problems: string[] = [];
  if (!face.shown) problems.push("not shown");
  if (face.hidden) problems.push("inside an aria-hidden ancestor (rule 5)");
  if (!face.targets)
    problems.push(`#${n} targets no element in or of the face`);
  const words = openWords(n);
  if (!words) return [...problems, `no record for ${n}`];
  const text = squash(face.text);
  for (const piece of [
    words.n,
    words.goal,
    ...words.cells,
    words.how,
    ...(words.laid ? [words.laid] : []),
    ...(words.wrong ? [words.wrong] : []),
  ])
    if (!text.includes(piece)) problems.push(`missing "${piece}"`);
  if (!words.laid && /\bLaid\b/.test(text))
    problems.push("a Laid with no merge record");
  const shownLinks = face.links.filter((l) => l.shown);
  const left = wordsLeft(
    text,
    words,
    shownLinks.map((l) => l.text),
  );
  if (left) problems.push(`words not the record's: "${left}"`);
  const { before, after } = stepsOf(n, faced);
  const want: string[] = [];
  const step = (m: number | undefined, mark: string, side: string) => {
    if (m === undefined) return;
    want.push(`#${m}`);
    const link = shownLinks.find((l) => l.href === `#${m}`);
    if (!link) problems.push(`no ${side} step to #${m}`);
    else if (!link.text.includes(String(m)) || !link.text.includes(mark))
      problems.push(`the ${side} step reads "${squash(link.text)}"`);
  };
  step(before, "‹", "earlier");
  step(after, "›", "later");
  const record = shownLinks.find((l) => l.href === `/log/${n}`);
  if (!record) problems.push(`no Its record to /log/${n}`);
  else if (squash(record.text) !== "Its record")
    problems.push(`Its record reads "${squash(record.text)}"`);
  const back = shownLinks.find((l) => squash(l.name) === "Put it back");
  if (!back) problems.push("no Put it back");
  else if (back.scrolls)
    problems.push(`Put it back's ${back.href} would scroll the page`);
  // Direction 2: the actions first, then the walk, in DOM order (Tab's).
  const order = [
    record,
    back,
    ...want.map((h) => shownLinks.find((l) => l.href === h)),
  ]
    .filter((l) => l !== undefined)
    .map((l) => shownLinks.indexOf(l));
  if (order.some((k, i) => i > 0 && k < (order[i - 1] ?? 0)))
    problems.push(
      `controls out of order: ${shownLinks.map((l) => squash(l.text)).join(", ")}`,
    );
  const others = shownLinks.filter(
    (l) =>
      l !== record && l !== back && !want.includes(l.href) && l.href !== "",
  );
  if (others.length)
    problems.push(
      `other links: ${others.map((l) => `${l.href} "${squash(l.text)}"`).join(", ")}`,
    );
  return problems;
}

/** The planks with a face on `/` as served, by the closed page's count (rule 1's cut). */
function facedOn(read: OpenRead, aboard: readonly number[]) {
  return facedOf(aboard, read.faces.length);
}

// ---------------------------------------------------------------------------------------------
// X1

test(`X1 every address opens its face: with scripts off and in Off with WebGL refused, at ${FIVE.map(([w, h]) => at(w, h)).join(", ")}, on the default server: / closed shows no ${openOf("N")}, the faces are the newest of the planks aboard (all ${aboardOf().length}, or rule 1's cut to at least the newest ${FACE_FLOOR}), each one's 2D press link goes to #N and a plank cut from them keeps /log/N; a fresh load of /#N for each plank aboard shows exactly one open face, N's (none for a cut plank), outside every aria-hidden ancestor and holding #N's target, its words the record's (number, goal, Drawn, Checked and Tested with their names, how it merged, Laid only with a merge record, the first thing that went wrong) and no others, as /log/N gives them, with a ‹ step to the plank before in merge order and a › step to the one after (none at either end), Its record to /log/N and Put it back to no element, in that order with the steps last, and its seat open from 1024 (its plank in the shown drawing unpainted with a 1.5 px ink edge, its hull number the one painted boxed); /#abc and /#<the newest plank no longer aboard> show none; on the live fixture, at 1440 x 900 and 390 x 664, /#<the pencil> shows none and the pencil's seat has no face`, async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(600_000);
  const aboard = aboardOf();
  const gone = MERGED.map((r) => r.sprint)
    .filter((n) => !aboard.includes(n))
    .at(-1);
  const logged = new Set<number>();
  for (const [mode, options] of Object.entries(MODES) as [
    Mode,
    (typeof MODES)[Mode],
  ][]) {
    for (const [width, height] of FIVE) {
      const where = `${mode}, ${at(width, height)}`;
      const run = await openModel(browser, { width, height, ...options });
      try {
        await run.page.goto("/");
        const closed = await openRead(run.page);
        const faced = facedOn(closed, aboard);
        note(
          testInfo,
          "X1 faces",
          `${where}: ${closed.faces.length} faces of ${aboard.length} aboard (${faced.join(" ")})`,
        );
        expect
          .soft(
            closed.faces.length,
            `${openOf("N")} on / (rule 1: at least the newest ${FACE_FLOOR} of ${aboard.length} aboard), ${where}`,
          )
          .toBeGreaterThanOrEqual(Math.min(FACE_FLOOR, aboard.length));
        expect
          .soft(
            closed.faces.map((f) => Number(f.n)).sort((a, b) => a - b),
            `the planks with a face are the newest aboard, ${where}`,
          )
          .toEqual(faced);
        expect
          .soft(shownFaces(closed), `open faces on / closed, ${where}`)
          .toEqual([]);
        expect
          .soft(closed.presses.length, `the 2D press links, ${where}`)
          .toBeGreaterThan(0);
        expect
          .soft(
            closed.presses
              .filter(
                (p) =>
                  p.href !==
                  (faced.includes(Number(p.sprint))
                    ? `#${p.sprint}`
                    : `/log/${p.sprint}`),
              )
              .map((p) => `${p.sprint}: ${p.href}`),
            `2D press links not to #N (a plank with a face) or /log/N (one without), ${where}`,
          )
          .toEqual([]);
        for (const n of aboard) {
          const has = faced.includes(n);
          // A plank with a face lands fresh; one without (rule 1's cut) is read by a fragment jump
          // in the document already shown, which :target reads alike and costs a tenth of a load
          // (fix round 2, CI's 30-minute cap).
          const read = has
            ? await land(run.page, String(n))
            : await hashRead(run.page, String(n));
          expect
            .soft(shownFaces(read), `open faces on /#${n}, ${where}`)
            .toEqual(has ? [String(n)] : []);
          expect.soft(read.path, `/#${n} stays on /, ${where}`).toBe("/");
          if (!has) continue;
          expect
            .soft(faceProblems(read, n, faced), `/#${n}'s face, ${where}`)
            .toEqual([]);
          // Its seat stands open (direction 3; decisions.md 9): its plank unpainted with a 1.5 px
          // ink edge, and its hull number the one boxed as painted (an outline), since :target
          // can't move [data-boxed] without script. From 1024 only (decisions.md 11): below it the face
          // takes the ship's place (direction 2), so no seat shows.
          if (width < DOOR_FROM) continue;
          const seat = await seatRead(run.page, n);
          expect
            .soft(
              {
                planks: seat.planks.map(
                  (p) =>
                    p.fillOpacity === 0 &&
                    Math.abs(p.strokeWidth - 1.5) <= 0.05 &&
                    p.stroke === seat.ink,
                ),
                boxed: seat.boxed,
              },
              `/#${n}: its plank in the shown drawing unpainted with a 1.5 px ink edge, and the hull numbers boxed, ${where}: ${JSON.stringify(seat.planks)}`,
            )
            .toEqual({ planks: [true], boxed: [String(n)] });
          if (logged.has(n)) continue;
          // The words /log/N gives: the face's record words are there too (rule 2).
          logged.add(n);
          const words = openWords(n);
          const log = await logWords(run.page, n);
          expect.soft(log.status, `/log/${n}'s status`).toBe(200);
          expect
            .soft(
              [
                words?.goal ?? "(no record)",
                ...(words?.wrong ? [words.wrong] : []),
                ...(words?.cells.map((c) => c.replace(/^\w+ /, "")) ?? []),
              ].filter((piece) => !log.text.includes(piece)),
              `face ${n}'s words missing from /log/${n}`,
            )
            .toEqual([]);
        }
        for (const [hash, what] of [
          ["abc", "junk"],
          ...(gone === undefined
            ? []
            : [[String(gone), "a plank no longer aboard"]]),
        ] as const) {
          const read = await hashRead(run.page, hash);
          expect
            .soft(
              shownFaces(read),
              `open faces on /#${hash} (${what}), ${where}`,
            )
            .toEqual([]);
        }
        expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
      } finally {
        await run.close();
      }
    }
  }
  // The pencil: the live fixture holds a seat in pencil, so 21 aboard (rule 1).
  const live = await shownOn(crew, "live", "laid-open");
  for (const [mode, options] of Object.entries(MODES) as [
    Mode,
    (typeof MODES)[Mode],
  ][])
    for (const [width, height] of [
      [1440, 900],
      [390, 664],
    ] as const) {
      const where = `${mode}, ${at(width, height)}, ${live.where}`;
      const run = await openModel(browser, { width, height, ...options });
      try {
        await run.page.goto(`${live.base}/`);
        const pencil = await run.page.evaluate(() => {
          const path = document.querySelector(
            "main > [data-plan] path[data-pencil]",
          );
          return {
            seat: path?.getAttribute("data-plank") ?? null,
            n: path?.getAttribute("data-sprint") ?? null,
          };
        });
        expect(pencil.n, `the pencil's number, ${where}`).not.toBeNull();
        const closed = await openRead(run.page);
        const aboardLive = aboardOf(pencil.seat);
        expect
          .soft(
            closed.faces.map((f) => Number(f.n)).sort((a, b) => a - b),
            `the planks with a face, the pencil's seat (${pencil.seat}) none, ${where}`,
          )
          .toEqual(facedOn(closed, aboardLive));
        const read = await land(run.page, pencil.n ?? "", live.base);
        expect
          .soft(
            shownFaces(read),
            `open faces on /#${pencil.n} (the pencil), ${where}`,
          )
          .toEqual([]);
      } finally {
        await run.close();
      }
    }
});

// ---------------------------------------------------------------------------------------------
// X3

test(`X3 a shared address lands still: a cold load of /#N for the newest and the oldest plank with a face, at ${FIVE.map(([w, h]) => at(w, h)).join(", ")}, in Full and with scripts off: 2 s after load scrollY is 0, the h1 and every contact link are wholly in the first window and so is the open face, CLS is 0 over the load and the 2 s, and the LCP is text in main outside the drawing (X6's paint)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(420_000);
  const aboard = aboardOf();
  const probe = await openModel(browser, { noScript: true });
  await probe.page.goto("/");
  const faced = facedOn(await openRead(probe.page), aboard);
  await probe.close();
  const ends = [...new Set([faced.at(-1), faced[0]])].filter(
    (n): n is number => n !== undefined,
  );
  expect(ends.length, "planks with a face on /").toBeGreaterThan(0);
  for (const [mode, options] of [
    ["Full", {}],
    ["scripts off", { noScript: true }],
  ] as const)
    for (const [width, height] of FIVE) {
      const run = await openModel(browser, { width, height, ...options });
      try {
        for (const n of ends) {
          const where = `/#${n}, ${mode}, ${at(width, height)}`;
          await run.page.goto("about:blank");
          await run.page.goto(`/#${n}`);
          await pause(2000);
          const read = await run.page.evaluate(
            ({ contact }) => {
              const inWindow = (el: Element | null) => {
                if (!el) return "missing";
                const r = el.getBoundingClientRect();
                return r.width > 0 &&
                  r.left >= -0.5 &&
                  r.top >= -0.5 &&
                  r.right <= innerWidth + 0.5 &&
                  r.bottom <= innerHeight + 0.5
                  ? "in"
                  : `${r.left.toFixed(1)},${r.top.toFixed(1)} to ${r.right.toFixed(1)},${r.bottom.toFixed(1)}`;
              };
              const observer = new PerformanceObserver(() => {});
              observer.observe({
                type: "largest-contentful-paint",
                buffered: true,
              });
              const lcp = observer.takeRecords().at(-1) as
                | (PerformanceEntry & { element: Element | null; url: string })
                | undefined;
              observer.disconnect();
              const el = lcp?.element ?? null;
              return {
                scrollY,
                h1: inWindow(document.querySelector("main h1")),
                // The shown ones: Live Studio's link is display: none on a phone.
                contacts: [...document.querySelectorAll(contact)]
                  .filter((a) => a.getClientRects().length > 0)
                  .map((a) => `${a.getAttribute("href")}: ${inWindow(a)}`),
                lcp: lcp
                  ? {
                      tag: el?.tagName.toLowerCase() ?? "(removed)",
                      url: lcp.url,
                      inMain: Boolean(el?.closest("main")),
                      inPlan: Boolean(el?.closest("[data-plan], [data-model]")),
                      text: (el?.textContent ?? "").trim().slice(0, 30),
                    }
                  : null,
              };
            },
            { contact: CONTACT_LINKS },
          );
          const shifts = await shiftsSoFar(run.page);
          const cls = shifts.sum;
          note(
            testInfo,
            "X3",
            `${where}: ${JSON.stringify(read)}; CLS ${cls}${shifts.where.length ? ` (${shifts.where.join("; ")})` : ""}`,
          );
          expect.soft(read.scrollY, `scrollY, ${where}`).toBe(0);
          expect
            .soft(read.h1, `the h1 in the first window, ${where}`)
            .toBe("in");
          expect
            .soft(
              read.contacts.filter((c) => !c.endsWith(": in")),
              `contact links outside the first window, ${where}`,
            )
            .toEqual([]);
          expect
            .soft(read.contacts.length, `contact links, ${where}`)
            .toBeGreaterThan(0);
          // The face's painted extent, its words and its note together.
          const area = (await openRead(run.page)).faces.find(
            (f) => f.n === String(n),
          )?.area;
          const viewport = run.page.viewportSize();
          expect
            .soft(
              Boolean(
                area &&
                  viewport &&
                  area.left >= -0.5 &&
                  area.top >= -0.5 &&
                  area.right <= viewport.width + 0.5 &&
                  area.bottom <= viewport.height + 0.5,
              ),
              `the open face wholly in the first window, ${where}: ${JSON.stringify(area)}`,
            )
            .toBe(true);
          expect.soft(cls, `CLS over the load and 2 s, ${where}`).toBe(0);
          expect
            .soft(
              read.lcp &&
                read.lcp.url === "" &&
                read.lcp.inMain &&
                !read.lcp.inPlan &&
                !["img", "image", "svg", "canvas", "video"].includes(
                  read.lcp.tag,
                ),
              `the LCP is text in main outside the drawing, ${where}: ${JSON.stringify(read.lcp)}`,
            )
            .toBe(true);
        }
        expect
          .soft(run.errors, `console errors, ${mode}, ${at(width, height)}`)
          .toEqual([]);
      } finally {
        await run.close();
      }
    }
  // A landing skips the week's replay (direction 3): in Full at 1440 x 900 on a first visit, the
  // model rests and data-moment never plays, and theseus:seen stays as it was (unset).
  const newest = ends[0] ?? 0;
  const full = await openModel(browser, { width: 1440, height: 900 });
  try {
    await full.context.addInitScript(recordMoment);
    await full.goto(`/#${newest}`);
    await full.waitFor(REST, FIRST);
    await pause(PLAYED_MS + 1000);
    const log = await momentLog(full.page);
    const seen = await full.page.evaluate(() =>
      localStorage.getItem("theseus:seen"),
    );
    note(
      testInfo,
      "X3 replay",
      `/#${newest}, Full, 1440 x 900: data-moment ${valuesOf(log, "data-moment").join(" > ") || "(none)"}; theseus:seen ${seen}`,
    );
    expect
      .soft(
        [valuesOf(log, "data-moment").includes("playing"), seen],
        `a landing on /#${newest} plays the replay, or advances theseus:seen, Full, 1440 x 900`,
      )
      .toEqual([false, null]);
    expect
      .soft(shownFaces(await openRead(full.page)), "the face after the rest")
      .toEqual([String(newest)]);
  } finally {
    await full.close();
  }
});

// ---------------------------------------------------------------------------------------------
// X4

/** The face's box, the band's and the strip's (page coordinates), and its controls (viewport). */
function placeRead(page: Page, n: number) {
  return page.evaluate(
    ({ face, strip }) => {
      const page = (el: Element | null) => {
        if (!el || el.getClientRects().length === 0) return null;
        const r = el.getBoundingClientRect();
        return {
          left: r.left,
          top: r.top + scrollY,
          right: r.right,
          bottom: r.bottom + scrollY,
        };
      };
      const open = document.querySelector(face);
      // The face's painted extent: the union of its shown parts.
      const parts = open
        ? [open, ...open.querySelectorAll("*")]
            .map(page)
            .filter((b) => b !== null)
        : [];
      const since = [...document.querySelectorAll("main > header [data-since]")]
        .map(page)
        .filter((b) => b !== null);
      return {
        face: parts.length
          ? {
              left: Math.min(...parts.map((b) => b.left)),
              top: Math.min(...parts.map((b) => b.top)),
              right: Math.max(...parts.map((b) => b.right)),
              bottom: Math.max(...parts.map((b) => b.bottom)),
            }
          : null,
        since: since[0] ?? null,
        band: page(document.querySelector("main > [data-plan]")),
        strip: page(document.querySelector(strip)),
        width: document.documentElement.clientWidth,
        controls: [...(open?.querySelectorAll("a") ?? [])]
          .filter((a) => a.getClientRects().length > 0)
          .map((a) => {
            const r = a.getBoundingClientRect();
            return {
              href: a.getAttribute("href") ?? "",
              width: r.width,
              height: r.height,
              inWindow:
                r.left >= -0.5 &&
                r.top >= -0.5 &&
                r.right <= innerWidth + 0.5 &&
                r.bottom <= innerHeight + 0.5,
            };
          }),
      };
    },
    { face: openOf(n), strip: STRIP },
  );
}

test(`X4 opening moves nothing else: in Off with WebGL refused, with each face open in turn at ${FIVE.map(([w, h]) => at(w, h)).join(", ")} and W8's windows below 1024, and with the newest, the oldest and the wordiest open at each of H10's 1380 to 1440 x 900, every contact link, every box above the band and [data-plan]'s box equal the closed page's to 0.5 px (page coordinates); below 1024 the open face lies inside the band and the strip's place, and at 320 x 568 its controls are 44 px and wholly in the window; in Full at 1440 x 900 and 390 x 664 the same with the newest open; at the five windows CLS stays 0 across an open and one Back (X6's paint); with WebGL refused and motion allowed (Full and Off stored), on / with the week's beats, 300 ms after one Back and after Put it back no 2D plank link has a running animation. / closed against Ha's is W2's, H10's, W8's, F2's and /trials' sweep, unedited`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(600_000);
  const aboard = aboardOf();
  const run = await openModel(browser, { refuse: true, stored: "off" });
  const windows = [
    ...FIVE.map(([w, h]) => ({ w, h, every: true })),
    ...PHONE_WINDOWS.filter(
      ([w, h]) => !FIVE.some(([fw, fh]) => fw === w && fh === h),
    ).map(([w, h]) => ({ w, h, every: true })),
    ...SWEEP.map(([w, h]) => ({ w, h, every: false })),
  ];
  try {
    let faced: number[] = [];
    let wordiest = 0;
    let swept = false;
    for (const { w, h, every } of windows) {
      const where = `Off, WebGL refused, ${at(w, h)}`;
      await run.page.setViewportSize({ width: w, height: h });
      // H10's sweep reads one document resized 1 px at a time, closed again (a jump to an address
      // no element carries) before each width's closed read; every other window loads afresh
      // (fix round 2, CI's 30-minute cap).
      if (every || !swept) {
        await run.page.goto("about:blank");
        await run.page.goto("/");
        await run.page.evaluate(() => document.fonts.ready);
      } else {
        await run.page.evaluate(() => {
          location.hash = "closed";
        });
        await pause(100);
      }
      swept = !every;
      if (faced.length === 0) {
        faced = facedOn(await openRead(run.page), aboard);
        wordiest =
          [...faced].sort(
            (a, b) =>
              (openWords(b)?.goal.length ?? 0) +
              (openWords(b)?.wrong?.length ?? 0) -
              (openWords(a)?.goal.length ?? 0) -
              (openWords(a)?.wrong?.length ?? 0),
          )[0] ?? 0;
        expect(faced.length, "planks with a face on /").toBeGreaterThan(0);
      }
      const closed = await stillBoxes(run.page);
      const closedPlace = await placeRead(run.page, faced.at(-1) ?? 0);
      const list = every
        ? faced
        : [...new Set([faced.at(-1), faced[0], wordiest])].filter(
            (n): n is number => n !== undefined,
          );
      const off: string[] = [];
      const outside: string[] = [];
      const small: string[] = [];
      for (const n of list) {
        await jump(run.page, n);
        const shown = shownFaces(await openRead(run.page));
        if (shown.join() !== String(n))
          off.push(`#${n}: shown ${shown.join() || "none"}`);
        for (const m of moved(closed, await stillBoxes(run.page)))
          off.push(`#${n}: ${m}`);
        if (w >= DOOR_FROM && !(w === 320 && h === 568)) continue;
        const place = await placeRead(run.page, n);
        const room = [
          closedPlace.band,
          closedPlace.strip,
          closedPlace.since,
        ].filter((b): b is NonNullable<typeof b> => b !== null);
        const top = Math.min(...room.map((b) => b.top));
        const bottom = Math.max(...room.map((b) => b.bottom));
        if (
          !place.face ||
          room.length === 0 ||
          place.face.top < top - 0.5 ||
          place.face.bottom > bottom + 0.5 ||
          place.face.left < -0.5 ||
          place.face.right > place.width + 0.5
        )
          outside.push(
            `#${n}: ${JSON.stringify(place.face)} against the band and strip's ${top.toFixed(1)} to ${bottom.toFixed(1)}`,
          );
        if (w === 320 && h === 568)
          for (const c of place.controls)
            if (c.width < 44 || c.height < 44 || !c.inWindow)
              small.push(
                `#${n} ${c.href}: ${c.width.toFixed(1)} x ${c.height.toFixed(1)}${c.inWindow ? "" : ", outside the window"}`,
              );
      }
      expect
        .soft(
          off,
          `boxes moved by an open face, or the wrong face shown, ${where}`,
        )
        .toEqual([]);
      if (w < DOOR_FROM)
        expect
          .soft(
            outside,
            `open faces outside the band and strip's place, ${where}`,
          )
          .toEqual([]);
      if (w === 320 && h === 568)
        expect
          .soft(small, `controls under 44 px or outside the window, ${where}`)
          .toEqual([]);
      if (FIVE.some(([fw, fh]) => fw === w && fh === h)) {
        // X6's paint: open one face, then one Back, and nothing has shifted.
        await run.page.goto("about:blank");
        await run.page.goto("/");
        await jump(run.page, faced.at(-1) ?? 0);
        await run.page.evaluate(() => history.back());
        await pause(300);
        const shifts = await shiftsSoFar(run.page);
        const cls = shifts.sum;
        note(testInfo, "X4 CLS", `${where}: ${cls} ${shifts.where.join("; ")}`);
        expect.soft(cls, `CLS across an open and one Back, ${where}`).toBe(0);
      }
    }
    expect.soft(run.errors, "console errors, Off").toEqual([]);
  } finally {
    await run.close();
  }
  for (const [width, height] of [
    [1440, 900],
    [390, 664],
  ] as const) {
    const where = `Full, ${at(width, height)}`;
    const full = await openModel(browser, {
      width,
      height,
      touch: width < 768,
    });
    try {
      await full.goto("/");
      await full.waitFor(REST, FIRST);
      const closed = await stillBoxes(full.page);
      const newest = aboardOf().at(-1) ?? 0;
      await jump(full.page, newest);
      expect
        .soft(shownFaces(await openRead(full.page)), `open faces, ${where}`)
        .toEqual([String(newest)]);
      expect
        .soft(
          moved(closed, await stillBoxes(full.page)),
          `boxes moved by face ${newest}, ${where}`,
        )
        .toEqual([]);
      expect.soft(full.errors, `console errors, ${where}`).toEqual([]);
    } finally {
      await full.close();
    }
  }
  // Closing replays nothing (Lens's Important, fix round 2): with WebGL refused (the 2D sheet) and
  // motion allowed, in Full stored and in Off, on / with the week's beats (data-out), 300 ms after
  // one Back and after Put it back, no 2D plank link has a running animation. The refusal is held
  // without finishing the beats (beats: true), so a beat that restarts is seen.
  for (const stored of [undefined, "off"] as const) {
    const where = `WebGL refused, ${stored ?? "Full"} stored, motion allowed, 1440 x 900`;
    const run = await openModel(browser, {
      refuse: true,
      beats: true,
      reducedMotion: "no-preference",
      ...(stored ? { stored } : {}),
    });
    try {
      await run.goto("/");
      await beatsDone(run.page, 10_000);
      expect(
        await run.page.evaluate(
          () => document.querySelector("main > [data-plan][data-out]") !== null,
        ),
        `/ draws the week's beats (data-out), ${where}`,
      ).toBe(true);
      const newest = aboardOf().at(-1) ?? 0;
      const running = () =>
        run.page.evaluate(() =>
          [
            ...document.querySelectorAll('main > [data-plan] a[tabindex="-1"]'),
          ].flatMap((a) =>
            a
              .getAnimations({ subtree: true })
              .filter((x) => x.playState === "running")
              .map(
                (x) =>
                  `${a.getAttribute("href")} ${(x as CSSAnimation).animationName ?? x.id}`,
              ),
          ),
        );
      await jump(run.page, newest);
      await run.page.evaluate(() => history.back());
      await pause(300);
      const back = await running();
      expect
        .soft(back, `2D plank links animating 300 ms after one Back, ${where}`)
        .toEqual([]);
      await beatsDone(run.page, 10_000);
      await jump(run.page, newest);
      await run.page
        .locator(`${openOf(newest)} a`, { hasText: "Put it back" })
        .first()
        .click({ timeout: 3000 })
        .catch(() => undefined);
      await pause(300);
      expect
        .soft(
          [shownFaces(await openRead(run.page)), await running()],
          `faces shown and 2D plank links animating 300 ms after Put it back, ${where}`,
        )
        .toEqual([[], []]);
    } finally {
      await run.close();
    }
  }
});

// ---------------------------------------------------------------------------------------------
// X5

/** The focused element: its href, whether it sits in an open face, and its ring as B2.9 reads it. */
function focusRead(page: Page) {
  return page.evaluate((open) => {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    const face = el.closest(open);
    const r = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const width = Number.parseFloat(style.outlineWidth) || 0;
    const offset = Number.parseFloat(style.outlineOffset) || 0;
    const reach = width + Math.max(0, offset);
    const ring = {
      left: r.left - reach,
      top: r.top - reach,
      right: r.right + reach,
      bottom: r.bottom + reach,
    };
    // A ring is whole when no clipping ancestor cuts it.
    const cutBy: string[] = [];
    for (
      let a = el.parentElement;
      a && a !== document.body;
      a = a.parentElement
    ) {
      const s = getComputedStyle(a);
      if (
        s.overflowX === "visible" &&
        s.overflowY === "visible" &&
        s.clipPath === "none"
      )
        continue;
      const b = a.getBoundingClientRect();
      if (
        ring.left < b.left - 0.5 ||
        ring.top < b.top - 0.5 ||
        ring.right > b.right + 0.5 ||
        ring.bottom > b.bottom + 0.5
      )
        cutBy.push(`<${a.tagName.toLowerCase()} class="${a.className}">`);
    }
    return {
      href: el.getAttribute("href") ?? `<${el.tagName.toLowerCase()}>`,
      face: face?.getAttribute("data-open-face") ?? null,
      shown: el.getClientRects().length > 0 && r.width > 1 && r.height > 1,
      ring: `${style.outlineStyle} ${width}px`,
      ringed: style.outlineStyle !== "none" && width >= 2,
      cutBy,
    };
  }, "[data-open-face]");
}

/** Each text run in face `n` with its size and contrast on the face's own ground. */
function typeRead(page: Page, n: number) {
  return page.evaluate((face) => {
    const root = document.querySelector(face);
    if (!root) return [];
    const out: {
      text: string;
      size: number;
      color: string;
      ground: string[];
    }[] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = (node.textContent ?? "").trim();
      const el = node.parentElement;
      if (!text || !el || el.getClientRects().length === 0) continue;
      if (
        !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })
      )
        continue;
      const style = getComputedStyle(el);
      // Words set at 0 px are not shown (the phone face keeps "Laid …, HH:MM UTC" in its text for
      // screen readers and X1, and shows the day alone; direction 2): only painted words are read.
      if (Number.parseFloat(style.fontSize) === 0) continue;
      // The ground: every background from the text up to the page, nearest first.
      const ground: string[] = [];
      for (let a: Element | null = el; a; a = a.parentElement)
        ground.push(getComputedStyle(a).backgroundColor);
      out.push({
        text: text.slice(0, 40),
        size: Number.parseFloat(style.fontSize),
        color: style.color,
        ground,
      });
    }
    return out;
  }, openOf(n));
}

/** A colour over its grounds, nearest first, down to the first opaque one (white past them all). */
function groundOf(layers: readonly string[]): Rgb {
  const stack = layers.map(parseColor).filter((c) => c !== null);
  let base: Rgb = [255, 255, 255];
  const opaque = stack.findIndex((c) => (c?.[3] ?? 0) >= 1);
  const upTo = opaque < 0 ? stack.length : opaque + 1;
  for (const c of stack.slice(0, upTo).reverse())
    if (c) base = composite(c, base);
  return base;
}

test(`X5 the keyboard and screen readers, without script: at 1440 x 900, 1366 x 625 and 1024 x 768, the Tab stop just before the foot's link to /log is the door, a link to #<the newest plank with a face> outside every face (B2.3 places it at 1280 x 720); Enter on it opens that face, and the next Tab lands on the face's first link; the open face's number, goal, signatures and first thing that went wrong are in the accessibility tree; no link of a hidden face takes focus; with a face open at the five windows every link in it is at least 24 px from 1024 and 44 px below, and shows a whole ring of 2 px or more when focused; axe (WCAG 2.2 AA and best practice) is clean with a face open at 1440 x 900 and 390 x 664 in light and dark; and every word in an open face is at least 13 px and 4.5:1 on its ground in both schemes (X6's type), and the text axe can't settle there, read by hand with its opacity, holds the same; in forced colours, in Off with WebGL refused at 1440 x 900 and 1024 x 768, at rest and on the live fixture (a run), the door paints nothing over the closed face (its box shot with it and without it is the same)`, async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(420_000);
  const aboard = aboardOf();
  const probe = await openModel(browser, { noScript: true });
  await probe.page.goto("/");
  const faced = facedOn(await openRead(probe.page), aboard);
  await probe.close();
  // The shown plank at rest is the newest merged, which always keeps its face (rule 1).
  const newest = aboard.at(-1) ?? 0;
  expect
    .soft(faced.at(-1), "the newest plank aboard has a face on /")
    .toBe(newest);
  const middle = faced[Math.floor(faced.length / 2)] ?? newest;
  for (const [width, height] of FIVE) {
    const run = await openModel(browser, { width, height, noScript: true });
    try {
      const where = `scripts off, ${at(width, height)}`;
      await run.page.goto("/");
      if (width >= DOOR_FROM) {
        // The door: the stop before the foot's link to /log.
        await run.page.evaluate(() =>
          (
            document.querySelector(
              '[data-foot-record] a[href="/log"]',
            ) as HTMLElement | null
          )?.focus(),
        );
        await run.page.keyboard.press("Shift+Tab");
        const door = await focusRead(run.page);
        expect
          .soft(door?.href, `the stop before the foot's /log link, ${where}`)
          .toBe(`#${newest}`);
        expect
          .soft(door?.face, `the door sits outside every face, ${where}`)
          .toBeNull();
        expect
          .soft(door?.shown, `the door seen when focused, ${where}`)
          .toBe(true);
        expect
          .soft(door?.ringed, `the door's ring, ${where}: ${door?.ring}`)
          .toBe(true);
        // Only a door is pressed: Enter on another link would leave the page.
        if (door?.href === `#${newest}`) {
          await run.page.keyboard.press("Enter");
          let shown: string[] = [];
          for (let i = 0; i < 20 && shown.length === 0; i++) {
            shown = shownFaces(await openRead(run.page));
            if (shown.length === 0) await pause(100);
          }
          expect
            .soft(shown, `the face Enter on the door opens, ${where}`)
            .toEqual([String(newest)]);
          await run.page.keyboard.press("Tab");
          const next = await focusRead(run.page);
          const first = (await openRead(run.page)).faces
            .find((f) => f.n === String(newest))
            ?.links.find((l) => l.shown)?.href;
          expect
            .soft(
              [next?.face, next?.href],
              `the Tab after the door's Enter lands on the open face's first link, ${where}`,
            )
            .toEqual([String(newest), first]);
        }
      }
      // With each of two faces open: its links' targets and rings; hidden faces' links take no focus.
      for (const n of [...new Set([newest, middle])]) {
        await run.page.goto("about:blank");
        await run.page.goto(`/#${n}`);
        const hrefs = await run.page.evaluate((face) => {
          const out: { href: string; width: number; height: number }[] = [];
          for (const a of document.querySelectorAll(`${face} a`)) {
            if (a.getClientRects().length === 0) continue;
            const r = a.getBoundingClientRect();
            out.push({
              href: a.getAttribute("href") ?? "",
              width: r.width,
              height: r.height,
            });
          }
          return out;
        }, openOf(n));
        const floor = width >= DOOR_FROM ? 24 : 44;
        expect
          .soft(hrefs.length, `links in face ${n}, ${where}`)
          .toBeGreaterThan(0);
        expect
          .soft(
            hrefs
              .filter((l) => l.width < floor || l.height < floor)
              .map(
                (l) =>
                  `${l.href}: ${l.width.toFixed(1)} x ${l.height.toFixed(1)}`,
              ),
            `links in face ${n} under ${floor} px, ${where}`,
          )
          .toEqual([]);
        const rings: string[] = [];
        for (const [i] of hrefs.entries()) {
          await run.page.evaluate(
            ({ face, i }) =>
              (
                [...document.querySelectorAll(`${face} a`)].filter(
                  (a) => a.getClientRects().length > 0,
                )[i] as HTMLElement | undefined
              )?.focus({ focusVisible: true } as FocusOptions),
            { face: openOf(n), i },
          );
          const f = await focusRead(run.page);
          if (!f?.ringed || (f?.cutBy.length ?? 0) > 0 || !f?.shown)
            rings.push(
              `${f?.href}: ${f?.ring}${f?.cutBy.length ? `, cut by ${f.cutBy.join(" ")}` : ""}`,
            );
        }
        expect
          .soft(rings, `rings in face ${n} not whole, ${where}`)
          .toEqual([]);
        const taken = await run.page.evaluate((open) => {
          const out: string[] = [];
          for (const face of document.querySelectorAll(open)) {
            if (face.getClientRects().length > 0) continue;
            for (const a of face.querySelectorAll("a")) {
              (a as HTMLElement).focus();
              if (document.activeElement === a)
                out.push(
                  `${face.getAttribute("data-open-face")}: ${a.getAttribute("href")}`,
                );
            }
          }
          return out;
        }, "[data-open-face]");
        expect
          .soft(
            taken,
            `hidden faces' links that take focus, face ${n} open, ${where}`,
          )
          .toEqual([]);
      }
      // The screen reader's read of the newest face, open.
      await run.page.goto("about:blank");
      await run.page.goto(`/#${newest}`);
      const words = openWords(newest);
      const tree = squash(
        await run.page
          .locator(openOf(newest))
          .ariaSnapshot({ timeout: 3000 })
          .catch(() => ""),
      );
      expect
        .soft(
          [
            words?.n ?? "",
            words?.goal ?? "",
            ...(words?.cells ?? []),
            ...(words?.wrong ? [words.wrong] : []),
          ].filter((piece) => !tree.includes(piece)),
          `face ${newest}'s words missing from the accessibility tree, ${where}`,
        )
        .toEqual([]);
    } finally {
      await run.close();
    }
  }
  // Axe and the type, with a face open, in both schemes (scripts on: axe needs the page's timers).
  for (const scheme of ["light", "dark"] as const)
    for (const [width, height] of [
      [1440, 900],
      [390, 664],
    ] as const) {
      const where = `Off, WebGL refused, ${scheme}, ${at(width, height)}`;
      const run = await openModel(browser, {
        width,
        height,
        scheme,
        refuse: true,
        stored: "off",
      });
      try {
        await run.page.goto(`/#${newest}`);
        await run.page.evaluate(() => document.fonts.ready);
        expect
          .soft(shownFaces(await openRead(run.page)), `open faces, ${where}`)
          .toEqual([String(newest)]);
        const found = await new AxeBuilder({ page: run.page })
          .withTags(AXE_TAGS)
          .analyze();
        // The one exception (direction 5, Atlas's to put to Lens): colour contrast on the drawing's
        // aria-hidden lettering under the veil, never on the open plank's own boxed number.
        const veiled = new Set<string>();
        for (const v of found.violations.filter(
          (v) => v.id === "color-contrast",
        ))
          for (const node of v.nodes) {
            const target = node.target.join(" ");
            const under = await run.page.evaluate(
              ({ target, n }) => {
                const el = document.querySelector(target);
                return Boolean(
                  el?.closest('main > [data-plan][aria-hidden="true"]') &&
                    !el.closest("[data-boxed]") &&
                    !el.matches("[data-boxed]") &&
                    (el.textContent ?? "").trim() !== n,
                );
              },
              { target, n: String(newest) },
            );
            if (under) veiled.add(target);
          }
        note(
          testInfo,
          "X5 veiled",
          `${where}: colour contrast set aside on ${veiled.size} veiled numbers (${[...veiled].join(", ")})`,
        );
        const axe = {
          violations: found.violations
            .map((v) => ({
              ...v,
              nodes: v.nodes.filter(
                (node) => !veiled.has(node.target.join(" ")),
              ),
            }))
            .filter((v) => v.nodes.length > 0),
        };
        expect
          .soft(
            axe.violations.map(
              (v) =>
                `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
            ),
            `axe with face ${newest} open, ${where}`,
          )
          .toEqual([]);
        // What axe leaves "incomplete" (it can't settle a ground, as over the band), read by hand
        // with every ancestor's opacity: Lens's nit, the band key's "Keel: his rules" faded to 0.45
        // under an open face (fix round 3). Outside aria-hidden only; the veiled lettering is above.
        const unsettled = found.incomplete
          .filter((v) => v.id === "color-contrast")
          .flatMap((v) => v.nodes.map((node) => node.target.join(" ")));
        const read = await run.page.evaluate((targets) => {
          const out: {
            target: string;
            color: string;
            alpha: number;
            ground: string[];
            size: number;
            weight: number;
          }[] = [];
          for (const target of targets) {
            const el = document.querySelector(target);
            if (!el || el.closest('[aria-hidden="true"]')) continue;
            let alpha = 1;
            const ground: string[] = [];
            for (let a: Element | null = el; a; a = a.parentElement) {
              const s = getComputedStyle(a);
              alpha *= Number(s.opacity);
              ground.push(s.backgroundColor);
            }
            const s = getComputedStyle(el);
            out.push({
              target,
              color: s.color,
              alpha,
              ground,
              size: Number.parseFloat(s.fontSize),
              weight: Number.parseFloat(s.fontWeight),
            });
          }
          return out;
        }, unsettled);
        const faint = read.flatMap((r) => {
          const fg = parseColor(r.color);
          const ground = groundOf(r.ground);
          const ratio = fg
            ? contrast(
                composite(
                  [fg[0], fg[1], fg[2], (fg[3] ?? 1) * r.alpha],
                  ground,
                ),
                ground,
              )
            : 0;
          const large = r.size >= 24 || (r.size >= 18.66 && r.weight >= 700);
          return ratio < (large ? 3 : 4.5)
            ? [
                `${r.target}: ${ratio.toFixed(2)}:1 at opacity ${r.alpha.toFixed(2)}`,
              ]
            : [];
        });
        note(
          testInfo,
          "X5 unsettled",
          `${where}: axe left ${unsettled.length} colour-contrast nodes incomplete, read by hand: ${read.map((r) => r.target).join(", ")}`,
        );
        expect
          .soft(
            faint,
            `text under 4.5:1 (3:1 large) axe couldn't settle, with a face open, ${where}`,
          )
          .toEqual([]);
        const runs = await typeRead(run.page, newest);
        expect
          .soft(runs.length, `words in face ${newest}, ${where}`)
          .toBeGreaterThan(0);
        const weak = runs.flatMap((r) => {
          const fg = parseColor(r.color);
          const ground = groundOf(r.ground);
          const ratio = fg ? contrast(composite(fg, ground), ground) : 0;
          return r.size < 13 || ratio < 4.5
            ? [`"${r.text}": ${r.size} px, ${ratio.toFixed(2)}:1 (${r.color})`]
            : [];
        });
        note(
          testInfo,
          "X5 type",
          `${where}: ${runs.length} runs, ${weak.length} weak`,
        );
        expect.soft(weak, `words under 13 px or 4.5:1, ${where}`).toEqual([]);
      } finally {
        await run.close();
      }
    }
  // The door paints nothing of its own in forced colours (Lens's Important, fix round 3): its
  // number is unfilled over the closed face's, and forced colours must not fill it, at rest or
  // while the crew works and the closed face is the pencil's. Its box, 2 px out, shot with the door
  // and with it hidden, is the same.
  const live = await shownOn(crew, "live", "laid-open");
  for (const site of [{ base: "", where: "the default server" }, live])
    for (const [width, height] of [
      [1440, 900],
      [1024, 768],
    ] as const) {
      const where = `forced colours, Off, WebGL refused, ${at(width, height)}, ${site.where}`;
      const run = await openModel(browser, {
        width,
        height,
        refuse: true,
        stored: "off",
        forcedColors: "active",
      });
      try {
        await run.goto(`${site.base}/`);
        const box = await run.page.evaluate(() => {
          const r = document
            .querySelector("a.face-door")
            ?.getBoundingClientRect();
          return r && r.width > 0
            ? {
                x: Math.max(0, r.x - 2),
                y: Math.max(0, r.y - 2),
                width: r.width + 4,
                height: r.height + 4,
              }
            : null;
        });
        expect.soft(box, `the door's box, ${where}`).not.toBeNull();
        if (!box) continue;
        const shown = decodePng(await run.page.screenshot({ clip: box }));
        await run.page.addStyleTag({
          content: "a.face-door { visibility: hidden !important; }",
        });
        await pause(200);
        const hidden = decodePng(await run.page.screenshot({ clip: box }));
        let painted = 0;
        for (let i = 0; i < shown.data.length; i += 4)
          if (
            [0, 1, 2].some(
              (c) =>
                Math.abs((shown.data[i + c] ?? 0) - (hidden.data[i + c] ?? 0)) >
                16,
            )
          )
            painted++;
        note(
          testInfo,
          "X5 door",
          `${where}: ${painted} px painted by the door`,
        );
        expect
          .soft(painted, `px the door paints over the closed face, ${where}`)
          .toBe(0);
      } finally {
        await run.close();
      }
    }
});
