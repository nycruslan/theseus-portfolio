import AxeBuilder from "@axe-core/playwright";
import {
  type Browser,
  expect,
  type Page,
  type TestInfo,
} from "@playwright/test";
import { crewTest as test } from "./crew-feed";
import { PHONE_WINDOWS } from "./face";
import { composite, contrast, parseColor, type Rgb } from "./helpers";
import {
  FIRST,
  note,
  pause,
  REST,
  restPlayed,
  TOUCH_SLOP,
  touchDrag,
} from "./model";
import {
  catchNavigations,
  momentLog,
  PLAYED_MS,
  recordMoment,
  valuesOf,
} from "./moment";
import {
  aboardOf,
  activeRead,
  CONTACT_LINKS,
  cueRead,
  DOOR_FROM,
  type DoorsRead,
  doorName,
  doorsRead,
  FACE_FLOOR,
  FIVE,
  facedHere,
  facedOf,
  faceShown,
  hitsAt,
  inside,
  logWords,
  moved,
  ninePoints,
  type OpenRead,
  openOf,
  openRead,
  openWords,
  overlaps,
  pickHolds,
  SHORT_PHONES,
  STRIP,
  scrollMoves,
  scrollSeen,
  seatRead,
  shiftsSoFar,
  shownDoors,
  shownFaces,
  squash,
  stepsOf,
  stillBoxes,
  TABLETS,
  watchFace,
  watchScroll,
  wordsLeft,
} from "./open-face";
import { decodePng } from "./pixels";
import { beatsDone } from "./plan";
import { MERGED, SEATED } from "./retros";
import { type ModelRun, openModel } from "./webgl";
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

/**
 * The planks with a face on `/` as served, by the closed page's count (rule 1's cut).
 *
 * Since sprint 127 (the faces rider, lib/open-faces.ts) every merged plank aboard keeps a face, so
 * on the default server the cut is empty and the `/log/N` branches here (X1's "a plank cut from
 * them keeps /log/N", X4's, Z2's) and E22's in ship-moment.spec.ts meet no plank. They stay as
 * guards: the contract's stop rule falls back to the newest 12 if /'s HTML passes the rider's
 * budget, and then they read again. WK6 (e2e/band-walk.spec.ts) holds the faces equal to the
 * planks aboard.
 */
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
        const aboardLive = aboardOf(pencil.seat, Number(pencil.n));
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

test(`X4 opening moves nothing else: in Off with WebGL refused, with each face open in turn at ${FIVE.map(([w, h]) => at(w, h)).join(", ")} and W8's windows below 1024, and with the newest, the oldest and the wordiest open at each of H10's 1380 to 1440 x 900, every contact link, every box above the band and [data-plan]'s box equal the closed page's to 0.5 px (page coordinates); below 1024 the open face lies inside the band and the strip's place, and at 320 x 568 its controls are 44 px and wholly in the window; in Full at 1440 x 900 and 390 x 664 the same with the newest open; at the five windows CLS stays 0 across an open and one Back (X6's paint); with WebGL refused and motion allowed (Full and Off stored), on / with the week's beats, 300 ms after one Back and after Put it back no 2D plank link has a running animation. / closed against Ha's is W2's, H10's, W8's, F2's and /trials' sweep, unedited. Since Hb2 (sprint 120) it hosts Z1 and Z2. Z1, the phone's door: at W8's windows below 768 and F2's short ones, on the default server and the live fixture, with scripts off and in Off with WebGL refused, exactly one shown door, to #D and named "Open D" (D the shown plank's, else the newest with a face; "Open sprint D" until decision 9), its shown cue an unbroken run of that name ("Open" at rest, "Open D" during a run, none in a short window), its box the band's top to the strip's foot the band's full width to 0.5 px (the band's box in a short window), at least 44 x 44, over no note, since line or link outside the drawing; at 390 x 664 and 320 x 568 with touch a tap at its centre opens D's face, and on the default server with scripts off a tap at its corners (4 px in) too (the contract's cut from nine points, and decision 6's: the touch set, these corner taps, the taps elsewhere, the drag and the face's links below, on the default server with scripts off and in Full) in place (/#D, one new entry, shown within 100 ms, no other face, no navigation away) and one Back closes it as X2 reads; a tap on the since line, each shown note and the first contact link opens no face; a 60 px touch drag from its centre scrolls as far as the same drag on the lead (2 px; Chromium's touch slop keeps about 15 px of either) and opens nothing; with D's face open each of its links does its own work when tapped, and a tap on its goal or what went wrong opens nothing else; in a short window, scrolled until its centre is in the window where it isn't, a tap at the centre of its part in the window opens D's face; with scripts off at 390 x 664 and 320 x 568 the door is the hull's one Tab stop, just before the first contact link, Enter opens D's face and the next Tab is its first link; and in Full at rest at 390 x 664 the same touch reads, the same taps from scrollY 120 keeping scrollY through every scroll event and never leaving /. Z2, 768 to 1023: at 768 x 1024, 792 x 575, 800 x 600, 820 x 1180, 834 x 1112, 900 x 700, 1000 x 700 and 1023 x 768, on both servers, scripts off and Off, the contact links stand above the band, the strip 6 px (0.5) under the band and the since line under the strip; every box above the contact links equals main's to 0.5 px; the contact links are wholly in the first window, and the strip too but at 792 x 575 and 800 x 600; one door to #D holds the strip's box, at least 44 px tall, over no plank and no other link, met by Tab after the last contact link and before the key plan's first link, and a click at its centre opens D's face inside the band's, the strip's and the since line's place with every other box as closed; CLS is 0 over the load and 2 s (in Off, decision 6); and at 768 x 1024 a click on the stern plank a visitor can press most of opens its own face, in Off at its painted point nearest its middle and in Full at the middle of the points where the 3D picks it; and (fix round 2, decision 11) in Full at 768 x 1024 with touch a tap on a plank, at a point where its opened face lays one of its links, opens that face at /#N with one entry and follows nothing else (or /log/N where rule 1 gives it none)`, async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(1_500_000);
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
  // Z1 and Z2 (sprint 120, Hb2): the phone's door, and the strip's door from 768 to 1023.
  const live = await shownOn(crew, "live", "laid-open");
  const sites = [{ base: "", where: "the default server" }, live];
  for (const site of sites)
    for (const mode of Object.keys(MODES) as Mode[]) {
      await z1(browser, site, mode, testInfo);
      await z2(browser, site, mode, testInfo);
    }
  await z1(browser, sites[0] ?? { base: "", where: "" }, "Full", testInfo);
  await z2Full(browser);
  await z2Touch(browser, testInfo);
});

// ---------------------------------------------------------------------------------------------
// Z1 and Z2 (sprint 120, Hb2), read inside X4

/** Z1's phone windows: W8's below 768, where the ship stands over the strip (Fa's order). */
const PHONES = PHONE_WINDOWS.filter(([w]) => w < 768);
/**
 * Which of Z1's nine points are tapped (e2e/open-face.ts ninePoints: the rows top, middle, foot,
 * each left, middle, right): the corners and the centre. The contract's cut ("If one does, Z1's
 * tap grid drops to its corners and centre before any check moves"), taken before the build: on
 * forge/120 at 8189a4d X4 took 952 s here, about 10 CI minutes, which puts shard 2 past 27
 * (checks.md, "The suite's count and the shards"). All nine are `[0, 1, 2, 3, 4, 5, 6, 7, 8]`.
 */
const TAP_GRID = [0, 2, 4, 6, 8];
/** Z1's touch windows. */
const TAPPED = [
  [390, 664],
  [320, 568],
] as const;
/** Z2's windows where the strip is wholly in the first window (Iris: 800 x 600 puts it 8 px under). */
const STRIP_SEEN = TABLETS.filter(
  ([w, h]) => !(w === 792 && h === 575) && !(w === 800 && h === 600),
);

/**
 * Main's boxes above the contact links at Z2's windows (page coordinates, [left, top, width,
 * height]): the h1, the role, the lead and each note shown above them, read on 6329696's product
 * code (main at dbd4715), scripts off and Off alike, by this spec's own `aboveLinks`. From 768 to
 * 1023 the strip and the since line leave this place for the band's foot, and nothing else above
 * the links may move (Z2).
 */
const ABOVE_768: Record<string, Record<string, number[]>> = {
  "768 x 1024": {
    h1: [16, 64, 736, 68.25],
    role: [16, 142.25, 736, 29.891],
    lead: [16, 180.141, 548, 71.156],
    "note 0": [62, 261.297, 690, 24],
    "note 1": [62, 285.297, 690, 24],
    "note 2": [62, 309.297, 690, 24],
    "note 3": [62, 333.297, 690, 24],
    "note 4": [62, 357.297, 690, 24],
  },
  "792 x 575": {
    h1: [16, 64, 760, 69.156],
    role: [16, 143.156, 760, 30.5],
    lead: [16, 181.656, 548, 71.203],
  },
  "800 x 600": {
    h1: [16, 64, 768, 69.469],
    role: [16, 143.469, 768, 30.5],
    lead: [16, 181.969, 548, 71.297],
  },
  "820 x 1180": {
    h1: [16, 64, 788, 70.203],
    role: [16, 144.203, 788, 30.5],
    lead: [16, 182.703, 548, 71.344],
    "note 0": [62, 264.047, 742, 24],
    "note 1": [62, 288.047, 742, 24],
    "note 2": [62, 312.047, 742, 24],
    "note 3": [62, 336.047, 742, 24],
    "note 4": [62, 360.047, 742, 24],
  },
  "834 x 1112": {
    h1: [16, 64, 802, 70.734],
    role: [16, 144.734, 802, 30.5],
    lead: [16, 183.234, 548, 71.391],
    "note 0": [62, 264.625, 756, 24],
    "note 1": [62, 288.625, 756, 24],
    "note 2": [62, 312.625, 756, 24],
    "note 3": [62, 336.625, 756, 24],
    "note 4": [62, 360.625, 756, 24],
  },
  "900 x 700": {
    h1: [16, 64, 868, 73.234],
    role: [16, 147.234, 868, 30.5],
    lead: [16, 185.734, 548, 71.672],
    "note 0": [62, 267.406, 822, 24],
  },
  "1000 x 700": {
    h1: [16, 64, 968, 77],
    role: [16, 151, 968, 30.688],
    lead: [16, 189.688, 548, 72.094],
    "note 0": [62, 271.781, 922, 24],
  },
  "1023 x 768": {
    h1: [16, 64, 991, 77.875],
    role: [16, 151.875, 991, 30.766],
    lead: [16, 190.641, 548, 72.234],
    "note 0": [62, 272.875, 945, 24],
  },
};

/** The h1, role, lead and shown notes whose boxes end above the first contact link (page coordinates). */
function aboveLinks(page: Page) {
  return page.evaluate((contact) => {
    const quad = (el: Element) => {
      const r = el.getBoundingClientRect();
      return [r.left, r.top + scrollY, r.width, r.height].map(
        (v) => Math.round(v * 1000) / 1000,
      );
    };
    const contacts = [...document.querySelectorAll(contact)].filter(
      (a) => a.getClientRects().length > 0,
    );
    const top = Math.min(
      ...contacts.map((a) => a.getBoundingClientRect().top + scrollY),
    );
    const header = document.querySelector("main > header");
    const out: Record<string, number[]> = {};
    for (const [key, el] of [
      ["h1", header?.querySelector("h1")],
      ["role", header?.querySelector(".title-role")],
      ["lead", header?.querySelector(".title-lead")],
      ...[...(header?.querySelectorAll("[data-notes] li") ?? [])].map(
        (li, i) => [`note ${i}`, li] as const,
      ),
    ] as const) {
      if (!el || el.getClientRects().length === 0) continue;
      const b = quad(el);
      if ((b[1] ?? 0) + (b[3] ?? 0) <= top + 0.5) out[key] = b;
    }
    return out;
  }, CONTACT_LINKS);
}

/**
 * What is wrong with the doors in `read` by rules 2 and 3 below 1024: exactly one shown, every door
 * to #D and named "Open D"; the shown one's box (below 768) the band's top to the strip's foot
 * the band's full width, or the band's box in a short window, or (768 to 1023) holding the strip's
 * box; at least 44 x 44; over no note, since line or link outside the drawing, and from 768 over no
 * plank.
 */
function doorProblems(
  read: DoorsRead,
  d: number,
  place: "phone" | "short" | "tablet",
) {
  const problems: string[] = [];
  const doors = shownDoors(read);
  if (doors.length !== 1)
    problems.push(
      `${doors.length} doors shown (${doors.map((x) => x.href).join(", ")})`,
    );
  const wrong = read.doors.filter(
    (x) => x.href !== `#${d}` || x.name !== doorName(d),
  );
  if (wrong.length)
    problems.push(
      `doors not to #${d} named "${doorName(d)}": ${wrong.map((x) => `${x.href} "${x.name}"`).join(", ")}`,
    );
  const door = doors[0];
  const { band, strip } = read;
  if (!door || !band || !strip)
    return [
      ...problems,
      `no ${!door ? "door" : !band ? "band" : "strip"} to measure`,
    ];
  const f = (v: number) => v.toFixed(1);
  if (place === "tablet") {
    if (!inside(strip, door.box))
      problems.push(
        `the door ${f(door.box.top)} to ${f(door.box.bottom)}, ${f(door.box.left)} to ${f(door.box.right)}, doesn't hold the strip's ${f(strip.top)} to ${f(strip.bottom)}, ${f(strip.left)} to ${f(strip.right)}`,
      );
    for (const plank of read.planks)
      if (overlaps(door.box, plank.box))
        problems.push(`the door meets plank ${plank.seat} (${plank.sprint})`);
  } else {
    if (place === "phone" && strip.top < band.bottom - 0.5)
      problems.push(
        `the strip (top ${f(strip.top)}) isn't under the ship (foot ${f(band.bottom)}): not Fa's order`,
      );
    const want =
      place === "short"
        ? band
        : {
            left: band.left,
            top: band.top,
            right: band.right,
            bottom: strip.bottom,
          };
    for (const k of ["left", "top", "right", "bottom"] as const)
      if (Math.abs(door.box[k] - want[k]) > 0.5)
        problems.push(
          `the door's ${k} ${f(door.box[k])}, not ${f(want[k])} (${place === "short" ? "the band's" : "the band's top to the strip's foot"})`,
        );
  }
  if (door.box.width < 44 || door.box.height < 44)
    problems.push(`the door ${f(door.box.width)} x ${f(door.box.height)}`);
  for (const [i, note] of read.notes.entries())
    if (overlaps(door.box, note)) problems.push(`the door covers note ${i}`);
  if (read.since && overlaps(door.box, read.since))
    problems.push("the door covers the since line");
  for (const other of read.others)
    if (overlaps(door.box, other.box))
      problems.push(`the door covers the link ${other.href}`);
  return problems;
}

/** A fresh `/` on `base`, its fonts in. */
async function freshHome(page: Page, base: string) {
  await page.goto("about:blank");
  await page.goto(`${base}/`);
  await page.evaluate(() => document.fonts.ready);
}

/** Polls (from the test, so it works with scripts off) until a face shows: the faces and the ms. */
async function untilShown(page: Page, timeout = 600) {
  const t = Date.now();
  let shown: string[] = [];
  while (Date.now() - t < timeout) {
    shown = shownFaces(await openRead(page));
    if (shown.length) return { shown, ms: Date.now() - t };
    await pause(10);
  }
  return { shown, ms: Number.NaN };
}

type Nav = Awaited<ReturnType<typeof catchNavigations>>;

/**
 * A tap at `point` that must open D's face in place: `/#D`, one new entry, D's face shown within
 * 100 ms and no other, no document navigation; and one Back that closes it with the boxes and
 * scrollY as before. With script, every scroll event in between reads the start's scrollY.
 */
async function tapOpens(
  page: Page,
  nav: Nav,
  point: { x: number; y: number },
  d: number,
  scripted: boolean,
  /** False from a scrolled page without the chunk: its jump to the face stays (call 5, out of scope). */
  keepsScroll = true,
) {
  const problems: string[] = [];
  const before = await doorsRead(page);
  const boxes = await stillBoxes(page);
  if (scripted) {
    await watchScroll(page);
    await watchFace(page, "pointerup", d);
  }
  nav.arm();
  await page.touchscreen.tap(point.x, point.y);
  const shown = await untilShown(page);
  await pause(250);
  nav.disarm();
  const after = await doorsRead(page);
  const faces = shownFaces(await openRead(page));
  if (nav.caught.length) problems.push(`left / for ${nav.caught.join(", ")}`);
  if (`${after.path}${after.hash}` !== `/#${d}`)
    problems.push(`the address is ${after.path}${after.hash}`);
  if (after.index - before.index !== 1)
    problems.push(`history moved ${after.index - before.index} entries`);
  if (faces.join() !== String(d))
    problems.push(`faces shown: ${faces.join() || "none"}`);
  const delay = scripted ? (await faceShown(page)).delay : shown.ms;
  if (!(delay <= 100))
    problems.push(`face ${d} shown ${delay.toFixed(0)} ms after the tap`);
  if (scripted) {
    const moves = scrollMoves(await scrollSeen(page));
    if (moves.length)
      problems.push(
        `scrollY moved from ${before.scrollY} through ${moves.join(", ")}`,
      );
  } else if (keepsScroll && Math.abs(after.scrollY - before.scrollY) > 0.5)
    problems.push(`scrollY ${before.scrollY} to ${after.scrollY}`);
  // Back only from D's face: a tap that pushed nothing would take Back off the page.
  if (nav.caught.length || after.hash !== `#${d}`)
    return { problems, fresh: true };
  await page.evaluate(() => history.back());
  for (let i = 0; i < 40; i++) {
    if ((await doorsRead(page)).hash !== `#${d}`) break;
    await pause(50);
  }
  await pause(150);
  const back = await doorsRead(page);
  const closedFaces = shownFaces(await openRead(page));
  if (`${back.path}${back.hash}` !== `${before.path}${before.hash}`)
    problems.push(`one Back gives ${back.path}${back.hash}`);
  if (closedFaces.length)
    problems.push(`faces shown after one Back: ${closedFaces.join()}`);
  if (Math.abs(back.scrollY - before.scrollY) > 0.5)
    problems.push(
      `scrollY after one Back ${back.scrollY}, not ${before.scrollY}`,
    );
  for (const m of moved(boxes, await stillBoxes(page)))
    problems.push(`after one Back, ${m}`);
  return { problems, fresh: false };
}

/** A tap at `point` that must open no face: what shows after it, and where the page went. */
async function tapNothing(
  page: Page,
  nav: Nav,
  point: { x: number; y: number },
) {
  nav.arm();
  await page.touchscreen.tap(point.x, point.y);
  await pause(500);
  nav.disarm();
  const read = await doorsRead(page);
  return {
    faces: shownFaces(await openRead(page)),
    caught: [...nav.caught],
    address: `${read.path}${read.hash}`,
  };
}

/** The centre of the first shown element in face `n` whose words include `words`, or null. */
function wordsAt(page: Page, n: number, words: string) {
  return page.evaluate(
    ({ face, words }) => {
      const root = document.querySelector(face);
      const el = root
        ? [root, ...root.querySelectorAll("*")]
            .filter(
              (e) =>
                e.getClientRects().length > 0 &&
                !e.closest("a") &&
                (e.textContent ?? "").replace(/\s+/g, " ").includes(words),
            )
            .at(-1)
        : undefined;
      const r = el?.getClientRects()[0];
      return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
    },
    { face: openOf(n), words },
  );
}

/** The centres of face `n`'s shown links, by href. */
function linksAt(page: Page, n: number) {
  return page.evaluate((face) => {
    return [...document.querySelectorAll(`${face} a[href]`)]
      .filter((a) => a.getClientRects().length > 0)
      .map((a) => {
        const r = a.getBoundingClientRect();
        return {
          href: a.getAttribute("href") ?? "",
          name: (a.getAttribute("aria-label") ?? a.textContent ?? "").trim(),
          x: r.left + r.width / 2,
          y: r.top + r.height / 2,
        };
      });
  }, openOf(n));
}

/**
 * Z1's touch reads at one tapped window: the nine taps (from scrollY 120 with script), the taps that
 * open nothing, the drag, and the open face's own links. Every problem is returned, prefixed.
 */
async function phoneTouch(
  run: ModelRun,
  nav: Nav,
  d: number,
  scripted: boolean,
  reopen: () => Promise<void>,
) {
  const page = run.page;
  const problems: string[] = [];
  const from = scripted ? 120 : 0;
  const to = async (y: number) => {
    await page.evaluate((y) => scrollTo(0, y), y);
    await pause(100);
  };
  let door = shownDoors(await doorsRead(page))[0];
  if (!door) return ["no door shown to tap"];
  // The nine points, each from `/` closed; with script from scrollY 120 (today's misfire).
  for (const i of TAP_GRID) {
    await to(from);
    const box = shownDoors(await doorsRead(page))[0]?.box ?? door.box;
    const p = ninePoints(box)[i] ?? { x: 0, y: 0 };
    const [hit] = await hitsAt(page, [p]);
    if (hit?.href !== `#${d}`)
      problems.push(
        `the point ${p.x.toFixed(1)},${p.y.toFixed(1)} hits ${hit?.what} (${hit?.href}), not the door`,
      );
    const tap = await tapOpens(page, nav, p, d, scripted);
    problems.push(
      ...tap.problems.map(
        (m) =>
          `a tap at ${p.x.toFixed(1)},${p.y.toFixed(1)} from scrollY ${from}: ${m}`,
      ),
    );
    if (tap.fresh) await reopen();
  }
  await to(0);
  door = shownDoors(await doorsRead(page))[0] ?? door;
  // Taps that open nothing: the since line, each shown note, the first contact link.
  const read = await doorsRead(page);
  const elsewhere = [
    ...(read.since ? [["the since line", read.since] as const] : []),
    ...read.notes.map((n, i) => [`note ${i}`, n] as const),
    ...(read.contacts[0]
      ? [["the first contact link", read.contacts[0].box] as const]
      : []),
  ];
  for (const [what, b] of elsewhere) {
    const went = await tapNothing(page, nav, {
      x: (b.left + b.right) / 2,
      y: (b.top + b.bottom) / 2,
    });
    if (went.faces.length || /^\/#\d+$/.test(went.address))
      problems.push(
        `a tap on ${what} opened ${went.faces.join() || went.address}`,
      );
    if (went.caught.length || went.address !== "/") await reopen();
  }
  // A 60 px drag from the door's centre scrolls the page as far as the same drag on the lead's
  // words, 2 px allowed, and opens nothing. "By its distance" is read against that drag, since
  // Chromium's touch slop keeps about 15 px of any drag from the scroll (e2e/model.ts TOUCH_SLOP;
  // Pixel's run on pixel/120: 45 px for 60, with scripts off), wherever it starts.
  const lead = await page.evaluate(() => {
    const r = document
      .querySelector("main > header .title-lead")
      ?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
  });
  let onWords = Number.NaN;
  if (lead) {
    await touchDrag(page, lead.x, lead.y, 60);
    await pause(600);
    onWords = (await doorsRead(page)).scrollY;
    await to(0);
  }
  door = shownDoors(await doorsRead(page))[0] ?? door;
  const c = {
    x: (door.box.left + door.box.right) / 2,
    y: (door.box.top + door.box.bottom) / 2,
  };
  const y0 = (await doorsRead(page)).scrollY;
  nav.arm();
  await touchDrag(page, c.x, c.y, 60);
  await pause(600);
  nav.disarm();
  const dragged = await doorsRead(page);
  if (
    !(onWords >= 60 - TOUCH_SLOP - 2) ||
    Math.abs(dragged.scrollY - y0 - onWords) > 2
  )
    problems.push(
      `a 60 px drag from the door's centre scrolled ${(dragged.scrollY - y0).toFixed(1)} px, the same drag on the lead ${onWords.toFixed(1)}`,
    );
  if (
    `${dragged.path}${dragged.hash}` !== "/" ||
    nav.caught.length ||
    shownFaces(await openRead(page)).length
  )
    problems.push(
      `a drag from the door went to ${nav.caught.join() || `${dragged.path}${dragged.hash}`}, faces ${shownFaces(await openRead(page)).join() || "none"}`,
    );
  await to(0);
  // With D's face open, each of its links does its own work when tapped, and a tap on its goal or
  // its "went wrong" opens nothing else.
  const words = openWords(d);
  const open = async () => {
    await to(0);
    const b = shownDoors(await doorsRead(page))[0]?.box;
    if (!b) return false;
    await page.touchscreen.tap((b.left + b.right) / 2, (b.top + b.bottom) / 2);
    return (await untilShown(page)).shown.join() === String(d);
  };
  for (const piece of [words?.goal, words?.wrong]) {
    if (!piece) continue;
    if (!(await open())) {
      problems.push(`the door's centre didn't open face ${d}`);
      break;
    }
    const at = await wordsAt(page, d, piece.slice(0, 24));
    if (!at) {
      problems.push(`no shown words "${piece.slice(0, 24)}" in face ${d}`);
      continue;
    }
    const went = await tapNothing(page, nav, at);
    if (
      went.faces.join() !== String(d) ||
      went.address !== `/#${d}` ||
      went.caught.length
    )
      problems.push(
        `a tap on face ${d}'s "${piece.slice(0, 24)}" gave ${went.caught.join() || went.address}, faces ${went.faces.join() || "none"}`,
      );
    await reopen();
  }
  const { before, after } = stepsOf(d, (await facedHere(page)).faced);
  for (const want of [
    { href: `/log/${d}`, what: "Its record", ends: `/log/${d}` },
    { href: "", what: "Put it back", ends: "closed" },
    ...(before
      ? [{ href: `#${before}`, what: `‹ ${before}`, ends: `/#${before}` }]
      : []),
    ...(after
      ? [{ href: `#${after}`, what: `${after} ›`, ends: `/#${after}` }]
      : []),
  ]) {
    if (!(await open())) {
      problems.push(`the door's centre didn't open face ${d}`);
      break;
    }
    const link = (await linksAt(page, d)).find((l) =>
      want.href ? l.href === want.href : l.name === "Put it back",
    );
    if (!link) {
      problems.push(`no ${want.what} in face ${d}`);
      await reopen();
      continue;
    }
    const went = await tapNothing(page, nav, link);
    const got = went.caught[0]
      ? went.caught[0]
      : went.faces.length === 0 && /^\/(#\D.*)?$/.test(went.address)
        ? "closed"
        : went.address;
    if (got !== want.ends)
      problems.push(
        `${want.what} tapped in face ${d} gave ${got} (faces ${went.faces.join() || "none"}), not ${want.ends}`,
      );
    await reopen();
  }
  return problems;
}

/**
 * Runs one window's reads; an error thrown in them (a tap that left the page, say) is a soft failure
 * of that window, and the next window starts from a fresh `/`, so one broken read can't hide the rest.
 */
async function guarded(
  where: string,
  reopen: () => Promise<void>,
  body: () => Promise<void>,
) {
  try {
    await body();
  } catch (error) {
    expect
      .soft(String(error).split("\n")[0], `the reads threw, ${where}`)
      .toBe("");
    await reopen().catch(() => undefined);
  }
}

/**
 * Decision 9 (Lens on 1ec8411, WCAG 2.5.3): the shown cue is an unbroken run of the door's name,
 * "Open" at rest and "Open D" while the strip shows the pencil (a run), none in a short window
 * (Iris's direction D). What is wrong with the read, against those.
 */
async function cueProblems(page: Page, d: number, short: boolean) {
  const read = await cueRead(page);
  if (!read) return ["no shown door"];
  const live = await page.evaluate(
    (strip) =>
      document.querySelector(strip)?.getAttribute("data-plank-strip") ===
      "live",
    STRIP,
  );
  const want = short ? "" : live ? `Open ${d}` : "Open";
  const out: string[] = [];
  if (read.cue !== want)
    out.push(
      `the shown cue reads "${read.cue}", not "${want}" (${live ? "during a run" : "at rest"})`,
    );
  if (read.cue && !read.name.includes(read.cue))
    out.push(`the cue "${read.cue}" isn't a run of the name "${read.name}"`);
  return out;
}

/** Z1: the phone's door, on one site in one mode (scripts off, Off with WebGL refused, or Full). */
async function z1(
  browser: Browser,
  site: { base: string; where: string },
  mode: "scripts off" | "Off, WebGL refused" | "Full",
  testInfo: TestInfo,
) {
  const scripted = mode === "Full";
  const options = mode === "Full" ? {} : MODES[mode as Mode];
  const run = await openModel(browser, {
    width: 390,
    height: 664,
    touch: true,
    ...options,
  });
  const nav = await catchNavigations(run.page);
  const reopen = async () => {
    await freshHome(run.page, site.base);
    if (scripted) await run.waitFor(REST, FIRST);
  };
  try {
    await reopen();
    const { faced, d } = await facedHere(run.page);
    expect(
      faced.length,
      `faces on / on ${site.where}, ${mode}`,
    ).toBeGreaterThan(0);
    const windows = scripted
      ? ([[390, 664]] as const)
      : ([...PHONES, ...SHORT_PHONES] as const);
    for (const [w, h] of windows)
      await guarded(
        `Z1, ${mode}, ${at(w, h)}, ${site.where}`,
        reopen,
        async () => {
          const where = `Z1, ${mode}, ${at(w, h)}, ${site.where}`;
          const short = SHORT_PHONES.some(([sw, sh]) => sw === w && sh === h);
          await run.page.setViewportSize({ width: w, height: h });
          await reopen();
          const read = await doorsRead(run.page);
          const problems = doorProblems(read, d, short ? "short" : "phone");
          note(
            testInfo,
            "Z1 door",
            `${where}: D ${d}; doors ${JSON.stringify(read.doors.map((x) => [x.href, x.shown, Math.round(x.box.top * 10) / 10, Math.round(x.box.bottom * 10) / 10]))}; band ${read.band?.top.toFixed(1)} to ${read.band?.bottom.toFixed(1)}, strip ${read.strip?.top.toFixed(1)} to ${read.strip?.bottom.toFixed(1)}`,
          );
          expect
            .soft(problems, `the phone's door by rules 2 and 3, ${where}`)
            .toEqual([]);
          expect
            .soft(
              await run.page
                .getByRole("link", { name: doorName(d), exact: true })
                .filter({ visible: true })
                .count(),
              `shown links named "${doorName(d)}", ${where}`,
            )
            .toBe(1);
          expect
            .soft(
              await cueProblems(run.page, d, short),
              `the door's cue against its name, ${where}`,
            )
            .toEqual([]);
          if (short) {
            const b = shownDoors(read)[0]?.box;
            if (!b) return;
            // The door the visitor sees: the band can run past the window's foot there, or stand
            // wholly under it (568 x 320, 740 x 360; Iris's direction D), so the page is scrolled
            // until the door's centre is in the window, as a visitor would, and the tap lands at the
            // centre of its part inside the window. Without the chunk a fragment's jump from a
            // scrolled page stays (call 5), so scrollY is read only when the page didn't scroll.
            const scrolled = (b.top + b.bottom) / 2 > h;
            if (scrolled) {
              await run.page.evaluate(
                (y) => scrollTo(0, y),
                Math.max(0, (b.top + b.bottom) / 2 - h / 2),
              );
              await pause(150);
            }
            const c = shownDoors(await doorsRead(run.page))[0]?.box ?? b;
            const seen = {
              top: Math.max(0, c.top),
              bottom: Math.min(h, c.bottom),
            };
            const tap = await tapOpens(
              run.page,
              nav,
              { x: (c.left + c.right) / 2, y: (seen.top + seen.bottom) / 2 },
              d,
              scripted,
              !scrolled,
            );
            expect
              .soft(
                tap.problems,
                `a tap at the centre of the short window's door in the window, ${where}`,
              )
              .toEqual([]);
            return;
          }
          if (!TAPPED.some(([tw, th]) => tw === w && th === h)) return;
          // The whole touch set (the tap grid, taps elsewhere, the drag, the face's links) runs on
          // the default server with scripts off and in Full; the live fixture and Off read the
          // door's place and name above, a tap at its centre and one Back here, and the keyboard
          // below. Atlas's decision 6 (CI's 30-minute cap, Owner chores #204): the live fixture's
          // own risk is D, which the centre tap opens, and Off serves the same links and CSS below
          // 1024 as scripts off.
          if (site.base === "" && mode !== "Off, WebGL refused") {
            const touch = await phoneTouch(run, nav, d, scripted, reopen);
            expect
              .soft(
                touch,
                `the phone door's taps, drag and face links, ${where}`,
              )
              .toEqual([]);
          } else {
            const b = shownDoors(await doorsRead(run.page))[0]?.box;
            if (b) {
              const tap = await tapOpens(
                run.page,
                nav,
                { x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2 },
                d,
                scripted,
              );
              expect
                .soft(tap.problems, `a tap at the door's centre, ${where}`)
                .toEqual([]);
              if (tap.fresh) await reopen();
            }
          }
          if (mode !== "scripts off") return;
          // The keyboard without script: one hull stop, just before the first contact link; Enter
          // opens D's face, and the next Tab is its first link.
          await reopen();
          await run.page.evaluate(() =>
            (document.querySelector("main") as HTMLElement | null)?.focus(),
          );
          const stops: {
            href: string | null;
            door: string | null;
            contact: boolean;
          }[] = [];
          for (let i = 0; i < 120; i++) {
            await run.page.keyboard.press("Tab");
            const stop = await run.page.evaluate((contact) => {
              const el = document.activeElement;
              if (!el || el === document.body) return null;
              const href = el.getAttribute("href");
              return {
                href,
                door:
                  href !== null &&
                  /^#\d+$/.test(href) &&
                  !el.closest(
                    '[data-open-face], [data-plan], [data-model], [aria-hidden="true"]',
                  )
                    ? href
                    : null,
                contact: el.matches(contact),
              };
            }, CONTACT_LINKS);
            if (!stop) break;
            stops.push(stop);
          }
          const doorsMet = stops.filter((s) => s.door !== null);
          const firstContact = stops.findIndex((s) => s.contact);
          note(
            testInfo,
            "Z1 Tab",
            `${where}: ${stops.length} stops; doors at ${stops.flatMap((s, i) => (s.door ? [i] : [])).join(", ")}; first contact link at ${firstContact}`,
          );
          expect
            .soft(
              doorsMet.map((s) => s.door),
              `the hull's Tab stops in a walk of the page, ${where}`,
            )
            .toEqual([`#${d}`]);
          expect
            .soft(
              stops.findIndex((s) => s.door !== null),
              `the door's Tab stop, just before the first contact link (${firstContact}), ${where}`,
            )
            .toBe(firstContact - 1);
          await reopen();
          await run.page.evaluate(
            (contact) =>
              (document.querySelector(contact) as HTMLElement | null)?.focus(),
            CONTACT_LINKS,
          );
          await run.page.keyboard.press("Shift+Tab");
          const on = await activeRead(run.page);
          expect
            .soft(on.door, `Shift+Tab from the first contact link, ${where}`)
            .toBe(`#${d}`);
          if (on.door === `#${d}`) {
            await run.page.keyboard.press("Enter");
            const { shown } = await untilShown(run.page, 2000);
            expect
              .soft(shown, `the face Enter on the door opens, ${where}`)
              .toEqual([String(d)]);
            await run.page.keyboard.press("Tab");
            const next = await activeRead(run.page);
            const first = (await linksAt(run.page, d))[0]?.href;
            expect
              .soft(
                [next.in, next.href],
                `the Tab after the door's Enter lands on face ${d}'s first link, ${where}`,
              )
              .toEqual([String(d), first]);
          }
        },
      );
    expect
      .soft(run.errors, `console errors, Z1, ${mode}, ${site.where}`)
      .toEqual([]);
  } finally {
    await run.close();
  }
}

/** Z2: 768 to 1023, on one site in one mode (scripts off, or Off with WebGL refused). */
async function z2(
  browser: Browser,
  site: { base: string; where: string },
  mode: Mode,
  testInfo: TestInfo,
) {
  const run = await openModel(browser, {
    width: 768,
    height: 1024,
    ...MODES[mode],
  });
  const nav = await catchNavigations(run.page);
  try {
    await freshHome(run.page, site.base);
    const { d, faced } = await facedHere(run.page);
    for (const [w, h] of TABLETS)
      await guarded(
        `Z2, ${mode}, ${at(w, h)}, ${site.where}`,
        () => freshHome(run.page, site.base),
        async () => {
          const where = `Z2, ${mode}, ${at(w, h)}, ${site.where}`;
          await run.page.setViewportSize({ width: w, height: h });
          await freshHome(run.page, site.base);
          // Stillness: CLS over the load and 2 s, in Off (with script, where a late shift would come
          // from), on both servers. Scripts off has none to wait for: Atlas's decision 6 (CI's
          // 30-minute cap, Owner chores #204).
          if (mode === "Off, WebGL refused") {
            await pause(2000);
            const shifts = await shiftsSoFar(run.page);
            expect
              .soft(
                shifts.sum,
                `CLS over the load and 2 s, ${where}: ${shifts.where.join("; ")}`,
              )
              .toBe(0);
          }
          const read = await doorsRead(run.page);
          const f = (v: number | undefined) => (v ?? Number.NaN).toFixed(1);
          note(
            testInfo,
            "Z2 place",
            `${where}: contacts ${f(read.contacts[0]?.box.top)} to ${f(Math.max(...read.contacts.map((c) => c.box.bottom)))}; band ${f(read.band?.top)} to ${f(read.band?.bottom)}; strip ${f(read.strip?.top)} to ${f(read.strip?.bottom)}; since ${f(read.since?.top)} to ${f(read.since?.bottom)}; door ${JSON.stringify(shownDoors(read).map((x) => [x.href, f(x.box.top), f(x.box.bottom)]))}`,
          );
          // The order: the contact links, the band, the strip 6 px under it, the since line under that.
          const order: string[] = [];
          const { band, strip, since } = read;
          if (!band || !strip || !since)
            order.push(
              `missing: ${!band ? "band " : ""}${!strip ? "strip " : ""}${!since ? "since line" : ""}`,
            );
          else {
            for (const c of read.contacts)
              if (c.box.bottom > band.top + 0.5)
                order.push(
                  `the contact link ${c.href} (foot ${f(c.box.bottom)}) isn't above the band (${f(band.top)})`,
                );
            if (Math.abs(strip.top - band.bottom - 6) > 0.5)
              order.push(
                `the strip stands ${f(strip.top - band.bottom)} px under the band, not 6`,
              );
            if (since.top < strip.bottom - 0.5)
              order.push(
                `the since line (top ${f(since.top)}) isn't under the strip (foot ${f(strip.bottom)})`,
              );
          }
          expect.soft(order, `the order under the band, ${where}`).toEqual([]);
          const above = await aboveLinks(run.page);
          expect
            .soft(
              moved(ABOVE_768[at(w, h)] ?? {}, above),
              `boxes above the contact links against main's, ${where}`,
            )
            .toEqual([]);
          expect
            .soft(
              read.contacts
                .filter(
                  (c) =>
                    !inside(c.box, {
                      left: 0,
                      top: 0,
                      right: read.width,
                      bottom: read.height,
                    }),
                )
                .map((c) => `${c.href}: ${f(c.box.top)} to ${f(c.box.bottom)}`),
              `contact links outside the first window, ${where}`,
            )
            .toEqual([]);
          if (STRIP_SEEN.some(([sw, sh]) => sw === w && sh === h))
            expect
              .soft(
                strip &&
                  inside(strip, {
                    left: 0,
                    top: 0,
                    right: read.width,
                    bottom: read.height,
                  }),
                `the strip wholly in the first window, ${where}: ${f(strip?.top)} to ${f(strip?.bottom)}`,
              )
              .toBe(true);
          expect
            .soft(
              doorProblems(read, d, "tablet"),
              `the strip's door by rules 2 and 3, ${where}`,
            )
            .toEqual([]);
          expect
            .soft(
              await cueProblems(run.page, d, false),
              `the door's cue against its name, ${where}`,
            )
            .toEqual([]);
          // Tab: after the last contact link, before the key plan's first link.
          await run.page.evaluate((contact) => {
            const shown = [...document.querySelectorAll(contact)].filter(
              (a) => a.getClientRects().length > 0,
            );
            (shown.at(-1) as HTMLElement | undefined)?.focus();
          }, CONTACT_LINKS);
          await run.page.keyboard.press("Tab");
          const door = await activeRead(run.page);
          await run.page.keyboard.press("Tab");
          const key = await run.page.evaluate(() => {
            const first = [
              ...document.querySelectorAll("main > [data-key-plan] a[href]"),
            ].find((a) => a.getClientRects().length > 0);
            return first !== undefined && document.activeElement === first;
          });
          expect
            .soft(
              [door.door, key],
              `the Tab after the last contact link is the door, and the next the key plan's first link, ${where}`,
            )
            .toEqual([`#${d}`, true]);
          // A click at the door's centre opens D's face in the band's, the strip's and the since line's
          // place, and nothing else moves.
          const closed = await stillBoxes(run.page);
          const room = await placeRead(run.page, d);
          const box = shownDoors(read)[0]?.box;
          if (!box) return;
          await run.page.evaluate(() => scrollTo(0, 0));
          nav.arm();
          await run.page.mouse.click(
            (box.left + box.right) / 2,
            (box.top + box.bottom) / 2,
          );
          const shown = await untilShown(run.page);
          nav.disarm();
          expect
            .soft(
              [shown.shown, nav.caught, (await doorsRead(run.page)).hash],
              `a click at the door's centre, ${where}`,
            )
            .toEqual([[String(d)], [], `#${d}`]);
          if (shown.shown.join() !== String(d)) return;
          const place = await placeRead(run.page, d);
          const spots = [room.band, room.strip, room.since].filter(
            (b): b is NonNullable<typeof b> => b !== null,
          );
          const top = Math.min(...spots.map((b) => b.top));
          const bottom = Math.max(...spots.map((b) => b.bottom));
          expect
            .soft(
              Boolean(
                place.face &&
                  place.face.top >= top - 0.5 &&
                  place.face.bottom <= bottom + 0.5,
              ),
              `face ${d} inside the band's, the strip's and the since line's place (${top.toFixed(1)} to ${bottom.toFixed(1)}), ${where}: ${JSON.stringify(place.face)}`,
            )
            .toBe(true);
          expect
            .soft(
              moved(closed, await stillBoxes(run.page)),
              `boxes moved by face ${d}, ${where}`,
            )
            .toEqual([]);
        },
      );
    // The ship keeps its presses at 768 x 1024: the largest stern plank opens its own face, or
    // /log/N where rule 1 gives it none.
    if (mode === "Off, WebGL refused") {
      await run.page.setViewportSize({ width: 768, height: 1024 });
      await freshHome(run.page, site.base);
      const stern = await sternPress(run.page);
      expect
        .soft(
          stern,
          `a stern plank to press, a point on it as painted, Z2, ${mode}, 768 x 1024, ${site.where}`,
        )
        .not.toBeNull();
      if (stern) {
        const n = Number(stern.sprint);
        const point = { x: stern.x, y: stern.y };
        const [hit] = await hitsAt(run.page, [point]);
        nav.arm();
        await run.page.mouse.click(point.x, point.y);
        await pause(500);
        nav.disarm();
        const after = await doorsRead(run.page);
        const want = faced.includes(n) ? `/#${n}` : `/log/${n}`;
        expect
          .soft(
            nav.caught[0] ?? `${after.path}${after.hash}`,
            `a click on the stern plank a visitor can press most of (${stern.seat}, ${n}; the point hits ${hit?.what} ${hit?.href}), Z2, ${mode}, 768 x 1024, ${site.where}`,
          )
          .toBe(want);
      }
    }
    expect
      .soft(run.errors, `console errors, Z2, ${mode}, ${site.where}`)
      .toEqual([]);
  } finally {
    await run.close();
  }
}

/**
 * The stern plank a visitor can press most of, and a point on it: for each shown stern plank
 * (seat x.0), the points of a 21 x 21 grid over its box where `elementsFromPoint` has the path (SVG
 * hit-testing is its painted fill, inside the hull's clip), whatever lies over it, so a cover is
 * still seen as the topmost hit. The plank with the most such area wins, and its point nearest its
 * box's centre. A box centre or `isPointInFill` can land where the clip hides the plank (Forge on
 * 8189a4d: 0.0's and 5.0's points above the sheer hit MAIN on the base build too).
 */
function sternPress(page: Page) {
  return page.evaluate(() => {
    const plan = document.querySelector("main > [data-plan]");
    const paths = [
      ...(plan?.querySelectorAll("path[data-plank]") ?? []),
    ].filter(
      (el) =>
        el.getClientRects().length > 0 &&
        (el.getAttribute("data-plank") ?? "").endsWith(".0"),
    );
    let best: {
      seat: string;
      sprint: string | null;
      href: string | null;
      x: number;
      y: number;
      area: number;
    } | null = null;
    for (const path of paths) {
      const r = path.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      let hits = 0;
      let near: { x: number; y: number; d: number } | null = null;
      for (let i = 1; i < 20; i++)
        for (let j = 1; j < 20; j++) {
          const x = r.left + (r.width * i) / 20;
          const y = r.top + (r.height * j) / 20;
          if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
          if (!document.elementsFromPoint(x, y).includes(path)) continue;
          hits++;
          const d = Math.hypot(x - cx, y - cy);
          if (!near || d < near.d) near = { x, y, d };
        }
      const area = (hits * r.width * r.height) / 400;
      if (near && (!best || area > best.area))
        best = {
          seat: path.getAttribute("data-plank") ?? "",
          sprint: path.getAttribute("data-sprint"),
          href: path.closest("a")?.getAttribute("href") ?? null,
          x: near.x,
          y: near.y,
          area,
        };
    }
    return best;
  });
}

/**
 * Z2's touch press in Full at 768 x 1024 (fix round 2, decision 11; Lens's finding on dd0d55b): from
 * 768 up a plank's press opens its face on pointerup, and with a finger the click that follows used
 * to land on the opened face's own links ("Its record" left `/`). A touch context, a real tap
 * (`page.touchscreen.tap`), at a point inside the faces' row of links where the 3D picks a plank
 * whose own face, once open, lays one of its links there: the face opens at `/#N` with one entry pushed, nothing else is
 * followed (no document navigation, no other address, the face still shown) 800 ms on.
 */
async function z2Touch(browser: Browser, testInfo: TestInfo) {
  const where = "Z2, Full, 768 x 1024, a touch press";
  const full = await openModel(browser, {
    width: 768,
    height: 1024,
    touch: true,
  });
  const nav = await catchNavigations(full.page);
  const page = full.page;
  try {
    await full.goto("/");
    await full.waitFor(REST, FIRST);
    const { faced } = await facedHere(page);
    const band = (await doorsRead(page)).band;
    expect.soft(band, `the band, ${where}`).not.toBeNull();
    if (!band) return;
    /** Face `n` opened by address in this document: its shown links' boxes; then one Back. */
    const linkBoxes = async (n: number) => {
      await page.evaluate((h) => {
        location.hash = h;
      }, String(n));
      await pause(300);
      const boxes = await page.evaluate((face) => {
        return [...document.querySelectorAll(`${face} a[href]`)]
          .filter((a) => a.getClientRects().length > 0)
          .map((a) => {
            const r = a.getBoundingClientRect();
            return {
              href: a.getAttribute("href") ?? "",
              left: r.left,
              top: r.top,
              right: r.right,
              bottom: r.bottom,
            };
          });
      }, openOf(n));
      await page.evaluate(() => history.back());
      await pause(400);
      return boxes;
    };
    /** The seat the 3D picks under the mouse at a point, read by hover (a finger can't hover). */
    const pickAt = async (x: number, y: number) => {
      await page.mouse.move(x, y);
      return page.evaluate(
        () =>
          document.querySelector("[data-model]")?.getAttribute("data-pick") ??
          null,
      );
    };
    // Where the faces lay their links (the newest's: every face's controls share one row), then the
    // seats the 3D picks inside those boxes with the page closed; then, per seat with a face,
    // whether its own face lays a link at that point.
    const row = await linkBoxes(faced.at(-1) ?? 0);
    // Sprint 125 (Lb): at 16 px the 3D leads out seven numbers at this window, and their boxes and
    // leaders fill the space under the link row, so a 6 x 3 grid found no steady point on a plank's
    // own face (Forge's trace). The grid is 12 x 5, and a point within 4 px of a shown number's box
    // is passed over, since the pick there can read the number's plank, not the plank under it.
    const lettered = await page.evaluate(() =>
      [...document.querySelectorAll("main > [data-plan] .plan-view > span")]
        .filter(
          (el) =>
            el.getClientRects().length > 0 &&
            el.checkVisibility({ visibilityProperty: true }),
        )
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
        }),
    );
    const nearNumber = (x: number, y: number) =>
      lettered.some(
        (r) =>
          x > r.left - 4 &&
          x < r.right + 4 &&
          y > r.top - 4 &&
          y < r.bottom + 4,
      );
    const candidates: { seat: string; n: number; x: number; y: number }[] = [];
    for (const b of row)
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 12; i++) {
          const x = b.left + 3 + ((b.right - b.left - 6) * (i + 0.5)) / 12;
          const y = b.top + 3 + ((b.bottom - b.top - 6) * (j + 0.5)) / 5;
          if (nearNumber(x, y)) continue;
          const seat = await pickAt(x, y);
          const n = seat === null ? undefined : SEATED[seat];
          if (seat && n !== undefined && faced.includes(n))
            candidates.push({ seat, n, x, y });
        }
    await page.mouse.move(0, 0);
    let aim: {
      seat: string;
      n: number;
      x: number;
      y: number;
      link: string;
    } | null = null;
    const tried = new Set<string>();
    for (const c of candidates) {
      if (tried.has(c.seat)) continue;
      tried.add(c.seat);
      const boxes = await linkBoxes(c.n);
      // A point inside one of its own face's links, 2 px in, where the hover picks the same seat
      // 4 px to each side too: the hover's pick is the coarse hull and the press's the exact one,
      // which can differ at a plank's edge (Pixel on 13c06c8).
      for (const p of candidates.filter((o) => o.seat === c.seat)) {
        const b = boxes.find(
          (box) =>
            p.x > box.left + 2 &&
            p.x < box.right - 2 &&
            p.y > box.top + 2 &&
            p.y < box.bottom - 2,
        );
        if (!b) continue;
        let steady = true;
        for (const [dx, dy] of [
          [4, 0],
          [-4, 0],
          [0, 4],
          [0, -4],
        ] as const)
          if ((await pickAt(p.x + dx, p.y + dy)) !== c.seat) steady = false;
        if (!steady) continue;
        aim = { ...p, link: b.href };
        break;
      }
      if (aim) break;
    }
    await page.mouse.move(0, 0);
    note(
      testInfo,
      "Z2 touch aim",
      `${where}: ${row.length} links in the newest face's row, ${candidates.length} picked points in them (${[...new Set(candidates.map((c) => c.seat))].join(" ")}); aim ${aim ? `${aim.seat} (${aim.n}) at ${aim.x.toFixed(0)},${aim.y.toFixed(0)} under ${aim.link}` : "none"}`,
    );
    expect
      .soft(
        aim,
        `a plank whose opened face lays a link under the tap point, ${where}`,
      )
      .not.toBeNull();
    if (!aim) return;
    const before = await doorsRead(page);
    expect
      .soft(shownFaces(await openRead(page)), `faces before the tap, ${where}`)
      .toEqual([]);
    nav.arm();
    await page.touchscreen.tap(aim.x, aim.y);
    await pause(800);
    nav.disarm();
    const after = await doorsRead(page);
    expect
      .soft(
        {
          caught: [...nav.caught],
          address: `${after.path}${after.hash}`,
          entries: after.index - before.index,
          faces: shownFaces(await openRead(page)),
        },
        `a tap on ${aim.seat} (${aim.n}), where its face lays ${aim.link}: the face opens and nothing else is followed, ${where}`,
      )
      .toEqual({
        caught: [],
        address: `/#${aim.n}`,
        entries: 1,
        faces: [String(aim.n)],
      });
    expect.soft(full.errors, `console errors, ${where}`).toEqual([]);
  } finally {
    await full.close();
  }
}

/**
 * Z2's press in Full at 768 x 1024, read off the 3D itself: the settled model doesn't lie exactly on
 * the 2D sheet, so the 2D's painted point for a plank can fall off the 3D's (Forge on af2e4ed). A
 * mouse hovers a 12 x 8 grid over the band and reads `[data-model]`'s `data-pick` at each point; the
 * stern seat (x.0) picked at the most points is the plank a visitor can press most of, and a click
 * at the middle of its points must open its own face (or `/log/N` where rule 1 gives it none).
 */
async function z2Full(browser: Browser) {
  const full = await openModel(browser, { width: 768, height: 1024 });
  const nav = await catchNavigations(full.page);
  try {
    await full.goto("/");
    await full.waitFor(REST, FIRST);
    const { faced } = await facedHere(full.page);
    const band = (await doorsRead(full.page)).band;
    expect.soft(band, "the band, Z2, Full, 768 x 1024").not.toBeNull();
    if (!band) return;
    const picks = new Map<string, { x: number; y: number }[]>();
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 12; i++) {
        const x = band.left + (band.right - band.left) * ((i + 0.5) / 12);
        const y = band.top + (band.bottom - band.top) * ((j + 0.5) / 8);
        await full.page.mouse.move(x, y);
        const seat = await full.page.evaluate(
          () =>
            document.querySelector("[data-model]")?.getAttribute("data-pick") ??
            null,
        );
        if (!seat?.endsWith(".0")) continue;
        picks.set(seat, [...(picks.get(seat) ?? []), { x, y }]);
      }
    const [seat, points] = [...picks].sort(
      (a, b) => b[1].length - a[1].length,
    )[0] ?? ["", []];
    note(
      test.info(),
      "Z2 Full picks",
      `768 x 1024: ${[...picks].map(([k, v]) => `${k}:${v.length}`).join(" ")}`,
    );
    const point = points[Math.floor(points.length / 2)];
    expect
      .soft(
        point,
        "a stern seat the 3D picks in the band, Z2, Full, 768 x 1024",
      )
      .toBeDefined();
    if (!point) return;
    const n = SEATED[seat] ?? Number.NaN;
    await full.page.mouse.move(point.x, point.y);
    await pause(200);
    nav.arm();
    await full.page.mouse.click(point.x, point.y);
    await pause(800);
    nav.disarm();
    const after = await doorsRead(full.page);
    expect
      .soft(
        nav.caught[0] ?? `${after.path}${after.hash}`,
        `a click on the stern seat the 3D picks most (${seat}, ${n}, at ${point.x.toFixed(0)},${point.y.toFixed(0)}), Z2, Full, 768 x 1024`,
      )
      .toBe(faced.includes(n) ? `/#${n}` : `/log/${n}`);
    expect
      .soft(full.errors, "console errors, Z2, Full, 768 x 1024")
      .toEqual([]);
  } finally {
    await full.close();
  }
}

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

// ---------------------------------------------------------------------------------------------
// Z3 and Z6's doors (sprint 120, Hb2), read inside X5

/**
 * The focus ring as painted, wherever the build draws it (an outline, or a pseudo-element round the
 * band or the strip, Iris's direction A to D): the window shot with the focused element focused
 * from the keyboard, against the same shot with it blurred, then focused again with focusVisible.
 * The ring is the changed pixels' outer box; it is whole when each side, 2 px in from that box, is
 * changed along at least 90% of its length (the ink it crosses is the only gap allowed), and in the
 * window when the box is.
 */
async function ringRead(page: Page) {
  const shot = async () => decodePng(await page.screenshot());
  const on = await shot();
  await page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    (window as Window & { __zRing?: HTMLElement | null }).__zRing = el;
    el?.blur();
  });
  await pause(150);
  const off = await shot();
  await page.evaluate(() =>
    (window as Window & { __zRing?: HTMLElement | null }).__zRing?.focus({
      focusVisible: true,
    } as FocusOptions),
  );
  await pause(150);
  const changed = (x: number, y: number) => {
    const i = (y * on.width + x) * 4;
    return [0, 1, 2].some(
      (c) => Math.abs((on.data[i + c] ?? 0) - (off.data[i + c] ?? 0)) > 48,
    );
  };
  let left = on.width;
  let top = on.height;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < on.height; y++)
    for (let x = 0; x < on.width; x++)
      if (changed(x, y)) {
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x);
        bottom = Math.max(bottom, y);
      }
  if (right < 0) return { box: null, whole: false, sides: "no ring painted" };
  const share = (points: [number, number][]) =>
    points.filter(([x, y]) => changed(x, y)).length /
    Math.max(1, points.length);
  const span = (a: number, b: number) =>
    Array.from({ length: Math.max(0, b - a + 1) }, (_, k) => a + k);
  // Each side 2 px thick: both its rows (or columns) changed along the side's length.
  const sides = {
    top: Math.min(
      share(span(left + 4, right - 4).map((x) => [x, top])),
      share(span(left + 4, right - 4).map((x) => [x, top + 1])),
    ),
    bottom: Math.min(
      share(span(left + 4, right - 4).map((x) => [x, bottom])),
      share(span(left + 4, right - 4).map((x) => [x, bottom - 1])),
    ),
    left: Math.min(
      share(span(top + 4, bottom - 4).map((y) => [left, y])),
      share(span(top + 4, bottom - 4).map((y) => [left + 1, y])),
    ),
    right: Math.min(
      share(span(top + 4, bottom - 4).map((y) => [right, y])),
      share(span(top + 4, bottom - 4).map((y) => [right - 1, y])),
    ),
  };
  return {
    // The outer box in CSS px (the shots are at DPR 1): right and bottom are the last pixels' far edges.
    box: { left, top, right: right + 1, bottom: bottom + 1 },
    whole: Object.values(sides).every((v) => v >= 0.9),
    sides: Object.entries(sides)
      .map(([k, v]) => `${k} ${(v * 100).toFixed(0)}%`)
      .join(", "),
  };
}

/**
 * Where Iris puts the door's ring (direction A, B and D): below 768 round the band, 2 px out above
 * and below and 2 px in from the window's sides, its foot 2 px in on the short windows; from 768 to
 * 1023 round the strip's box, 2 px out. The outer box, so each is the box ± 4 (a 2 px ring 2 px out)
 * or ∓ 2 (2 px in).
 */
function ringWanted(read: DoorsRead, place: "phone" | "short" | "tablet") {
  const { band, strip } = read;
  if (place === "tablet")
    return strip
      ? {
          left: strip.left - 4,
          top: strip.top - 4,
          right: strip.right + 4,
          bottom: strip.bottom + 4,
        }
      : null;
  return band
    ? {
        left: 2,
        top: band.top - 4,
        right: read.width - 2,
        bottom: place === "short" ? band.bottom - 2 : band.bottom + 4,
      }
    : null;
}

/** What is wrong with a ring read against the window and, where given, Iris's place for it (1 px). */
function ringProblems(
  ring: Awaited<ReturnType<typeof ringRead>>,
  size: { width: number; height: number },
  wanted: Edges | null,
) {
  const out: string[] = [];
  if (!ring.box) return [ring.sides];
  if (!ring.whole) out.push(`not whole (${ring.sides})`);
  if (
    !inside(
      ring.box,
      { left: 0, top: 0, right: size.width, bottom: size.height },
      0,
    )
  )
    out.push(`outside the window: ${JSON.stringify(ring.box)}`);
  if (wanted)
    for (const k of ["left", "top", "right", "bottom"] as const)
      if (Math.abs(ring.box[k] - wanted[k]) > 1)
        out.push(`its outer ${k} ${ring.box[k]}, not ${wanted[k].toFixed(1)}`);
  return out;
}

type Edges = { left: number; top: number; right: number; bottom: number };

/** Focuses the door of this width from its neighbour, as Tab meets it (rule 4), and reads focus. */
async function tabToDoor(page: Page, width: number, short = false) {
  if (width >= DOOR_FROM) {
    // Hb1's place: the stop before the foot's link to /log.
    await page.evaluate(() =>
      (
        document.querySelector(
          '[data-foot-record] a[href="/log"]',
        ) as HTMLElement | null
      )?.focus(),
    );
    await page.keyboard.press("Shift+Tab");
  } else if (width >= 768 || short) {
    // After the last contact link (from 768, and in F2's short windows, where the ship follows them).
    await page.evaluate((contact) => {
      const shown = [...document.querySelectorAll(contact)].filter(
        (a) => a.getClientRects().length > 0,
      );
      (shown.at(-1) as HTMLElement | undefined)?.focus();
    }, CONTACT_LINKS);
    await page.keyboard.press("Tab");
  } else {
    // Just before the first contact link.
    await page.evaluate(
      (contact) =>
        (document.querySelector(contact) as HTMLElement | null)?.focus(),
      CONTACT_LINKS,
    );
    await page.keyboard.press("Shift+Tab");
  }
  return activeRead(page);
}

/** The words of face `n` missing from its accessibility tree (X5's read). */
async function treeMissing(page: Page, n: number) {
  const words = openWords(n);
  const tree = squash(
    await page
      .locator(openOf(n))
      .ariaSnapshot({ timeout: 3000 })
      .catch(() => ""),
  );
  return [
    words?.n ?? "(no record)",
    words?.goal ?? "",
    ...(words?.cells ?? []),
    ...(words?.wrong ? [words.wrong] : []),
  ].filter((piece) => !tree.includes(piece));
}

/**
 * What a key or press in Full promises (sprint 121's contract, checks 1 to 3 and 7), and by when
 * after its event: from 1024 an open shows the face, focused, by 900 ms and a close leaves no face,
 * focus on the door, by 700; below 1024 Calm's fade does either in 200; a walk is a cut, read at
 * 150 ms as before; and a key that changes nothing is read at 150 ms.
 */
type Promised = "open" | "walk" | "close" | "still";
/**
 * Since sprint 127 (Lb3, the walk; .crew/sprint/127/contract.md): below 768 in Full the door's
 * press walks the band to D's plank first when that plank isn't wholly in view, and the face is
 * wholly in by 600 ms and 2 frames (WK1, e2e/band-walk.spec.ts). Lens's sequence meets it: after a
 * landing, ← and Escape leave the band at another plank's end, so the door's Enter walks, and read
 * at 200 ms it found no face yet, so its Escape stopped the walk instead of closing (the contract
 * mutant). An open there is waited for up to that bound. `settled` returns as soon as the promise
 * holds, and Z3's first open still reads its face within 100 ms (D in view, no walk), so only a
 * walking open is given the time.
 */
const WALK_OPEN_MS = 600 + 2 * 16;
const PHONE_TO = 768;
const promisedBy = (kind: Promised, width: number) =>
  kind === "walk" || kind === "still"
    ? 150
    : kind === "open" && width < PHONE_TO
      ? WALK_OPEN_MS
      : width < DOOR_FROM
        ? 200
        : kind === "open"
          ? 900
          : 700;

/**
 * Marks the page's time at the next `type` event (or now, with no type), for `settled` to count
 * from.
 */
function markAt(page: Page, type?: "keydown" | "click") {
  return page.evaluate((type) => {
    const w = window as Window & { __zAt?: number };
    w.__zAt = type ? Number.NaN : performance.now();
    if (type)
      addEventListener(
        type,
        () => {
          if (Number.isNaN(w.__zAt)) w.__zAt = performance.now();
        },
        { capture: true, once: true },
      );
  }, type);
}

/**
 * Waits for what `kind` promises, polling in the page until it holds or `bound` ms have passed
 * since the marked event (sprint 121: an unloft and its put-back take that long, so a fixed pause
 * reads them mid-motion): face `n` alone shown with focus in it and no motion hook (open), or no
 * face shown, focus on a door and no motion hook (close); a walk or a no-change key waits out its
 * 150 ms. It never fails itself: the caller's
 * reads judge the page as it stands, so a key that does nothing is still red at the bound.
 */
async function settled(
  page: Page,
  kind: Promised,
  n: number | null,
  bound: number,
) {
  // A walk is a cut and a no-change key changes nothing: both are read at the fixed 150 ms, as
  // before, never at the first poll (Lens on 686cf26).
  if (kind === "still" || kind === "walk") {
    await pause(bound);
    return;
  }
  await page.waitForFunction(
    ({ kind, n, bound }) => {
      const w = window as Window & { __zAt?: number; __zFrom?: number };
      w.__zFrom ??= performance.now();
      const from = Number.isNaN(w.__zAt ?? Number.NaN) ? w.__zFrom : w.__zAt;
      const past = performance.now() - (from ?? 0) >= bound;
      const shown = [...document.querySelectorAll("[data-open-face]")]
        .filter(
          (f) =>
            f.getClientRects().length > 0 &&
            f.checkVisibility({
              visibilityProperty: true,
              opacityProperty: true,
            }),
        )
        .map((f) => f.getAttribute("data-open-face"));
      const calm = !document
        .querySelector("[data-model]")
        ?.hasAttribute("data-unloft");
      const at = document.activeElement;
      const done =
        kind === "close"
          ? shown.length === 0 && calm && at?.matches("a.face-door") === true
          : shown.length === 1 &&
            shown[0] === String(n) &&
            calm &&
            at?.closest(`[data-open-face="${n}"]`) !== null &&
            at !== null;
      if (done || past) w.__zFrom = undefined;
      return done || past;
    },
    { kind, n, bound },
    { polling: 16, timeout: bound + 10_000 },
  );
}

/**
 * Z3 at one window in Full at rest on the default server: open from the door with Enter, walk with
 * the arrows, the ends, ↑ and ↓, a step followed with Enter, one Back, Escape, Put it back, a
 * landing's Escape and a pointer's open; each key's address, entry index, focus and scrollY logged.
 */
async function z3(
  browser: Browser,
  width: number,
  height: number,
  testInfo: TestInfo,
) {
  const where = `Z3, Full, ${at(width, height)}`;
  const run = await openModel(browser, { width, height, touch: width < 768 });
  const page = run.page;
  const log: string[] = [];
  const read = async (what: string) => {
    const r = await doorsRead(page);
    const a = await activeRead(page);
    const faces = shownFaces(await openRead(page));
    log.push(
      `${what}: ${r.path}${r.hash} entry ${r.index}, focus ${a.on ? `on face ${a.on}` : a.door ? `on the door ${a.door}` : a.in ? `in face ${a.in} (${a.href})` : (a.href ?? a.tag)}, scrollY ${r.scrollY}, faces ${faces.join() || "none"}`,
    );
    return { r, a, faces };
  };
  /**
   * One key with the face it should show (or none): its reads, timed and scroll-watched, once what
   * it promises holds or by the contract's bound (`settled`).
   */
  const key = async (
    press: string,
    n: number | null,
    kind: Promised = n === null ? "close" : "walk",
  ) => {
    await watchScroll(page);
    if (n !== null) await watchFace(page, "keydown", n);
    await markAt(page, "keydown");
    await page.keyboard.press(press);
    await settled(page, kind, n, promisedBy(kind, width));
    const got = await read(press);
    return {
      ...got,
      delay: n === null ? 0 : (await faceShown(page)).delay,
      moves: scrollMoves(await scrollSeen(page)),
    };
  };
  try {
    await run.goto("/");
    // A first visit's replay plays from the settled frame, and from 1024 it holds every press
    // until it is done (sprint 121, check 6): wait it out, or the first key is read held.
    await restPlayed(run, REST, FIRST);
    const { faced, d } = await facedHere(page);
    const i = faced.indexOf(d);
    const start = await read("at rest");
    // Open: Tab to the door, then Enter.
    const door = await tabToDoor(page, width);
    expect.soft(door.door, `Tab reaches the door, ${where}`).toBe(`#${d}`);
    const open = await key("Enter", d, "open");
    expect
      .soft(
        {
          address: `${open.r.path}${open.r.hash}`,
          entries: open.r.index - start.r.index,
          faces: open.faces,
          focus: open.a.on,
          moves: open.moves,
        },
        `Enter on the door, ${where}`,
      )
      .toEqual({
        address: `/#${d}`,
        entries: 1,
        faces: [String(d)],
        focus: String(d),
        moves: [],
      });
    expect
      .soft(open.delay, `ms from Enter to face ${d} shown, ${where}`)
      .toBeLessThanOrEqual(100);
    // Walk: ← three times, → once, each replacing the entry, focus on the face, scrollY still.
    const walk = [
      ["ArrowLeft", faced[i - 1]],
      ["ArrowLeft", faced[i - 2]],
      ["ArrowLeft", faced[i - 3]],
      ["ArrowRight", faced[i - 2]],
    ] as const;
    for (const [press, m] of walk) {
      if (m === undefined) continue;
      const got = await key(press, m);
      expect
        .soft(
          {
            address: `${got.r.path}${got.r.hash}`,
            entry: got.r.index,
            faces: got.faces,
            focus: got.a.on,
            moves: got.moves,
          },
          `${press} toward face ${m}, ${where}`,
        )
        .toEqual({
          address: `/#${m}`,
          entry: open.r.index,
          faces: [String(m)],
          focus: String(m),
          moves: [],
        });
      expect
        .soft(got.delay, `ms from ${press} to face ${m} shown, ${where}`)
        .toBeLessThanOrEqual(100);
      expect
        .soft(
          await treeMissing(page, m),
          `face ${m}'s words missing from the accessibility tree after ${press}, ${where}`,
        )
        .toEqual([]);
    }
    // The ends: ← at the oldest and → at the newest change nothing.
    for (const [press, end] of [
      ["ArrowLeft", faced[0]],
      ["ArrowRight", faced.at(-1)],
    ] as const) {
      for (let k = 0; k < faced.length; k++) {
        if ((await doorsRead(page)).hash === `#${end}`) break;
        await page.keyboard.press(press);
        await pause(60);
      }
      const at0 = await read(`walked to ${end}`);
      const got = await key(press, null, "still");
      expect
        .soft(
          [`${got.r.path}${got.r.hash}`, got.r.index, got.faces, got.a.on],
          `${press} at the end (face ${end}), ${where}`,
        )
        .toEqual([`/#${end}`, at0.r.index, [String(end)], String(end)]);
    }
    // ↑ and ↓ open nothing.
    const still = await read("before ↓ and ↑");
    for (const press of ["ArrowDown", "ArrowUp"]) {
      await page.keyboard.press(press);
      await pause(150);
      const got = await read(press);
      expect
        .soft(
          [`${got.r.path}${got.r.hash}`, got.faces],
          `${press} with face ${still.faces.join()} open, ${where}`,
        )
        .toEqual([`${still.r.path}${still.r.hash}`, still.faces]);
    }
    await page.evaluate((y) => scrollTo(0, y), start.r.scrollY);
    await pause(150);
    // A step link followed with Enter replaces the entry too.
    const shownNow = (await read("before the step")).faces[0] ?? "";
    const stepTo = await page.evaluate((face) => {
      const a = [...document.querySelectorAll(`${face} a[href^="#"]`)].find(
        (l) =>
          l.getClientRects().length > 0 &&
          /^#\d+$/.test(l.getAttribute("href") ?? ""),
      ) as HTMLElement | undefined;
      a?.focus({ focusVisible: true } as FocusOptions);
      return a?.getAttribute("href") ?? null;
    }, openOf(shownNow));
    const stepped = await key("Enter", stepTo ? Number(stepTo.slice(1)) : null);
    expect
      .soft(
        [`${stepped.r.path}${stepped.r.hash}`, stepped.r.index, stepped.moves],
        `Enter on face ${shownNow}'s step ${stepTo}, ${where}`,
      )
      .toEqual([`/${stepTo}`, open.r.index, []]);
    // Back: one Back from any step gives / closed, the entry before the open, focus on the door.
    await watchScroll(page);
    await markAt(page);
    await page.evaluate(() => history.back());
    await settled(page, "close", null, promisedBy("close", width));
    const back = await read("one Back");
    expect
      .soft(
        {
          address: `${back.r.path}${back.r.hash}`,
          entry: back.r.index,
          faces: back.faces,
          focus: back.a.door,
          moves: scrollMoves(await scrollSeen(page)),
        },
        `one Back from the walk, ${where}`,
      )
      .toEqual({
        address: "/",
        entry: start.r.index,
        faces: [],
        focus: `#${d}`,
        moves: [],
      });
    // Escape: Enter, ←, Escape closes in one, focus on the door, its ring whole.
    await tabToDoor(page, width);
    await key("Enter", d, "open");
    await key("ArrowLeft", faced[i - 1] ?? null);
    const escaped = await key("Escape", null);
    const ring = ringProblems(
      await ringRead(page),
      { width, height },
      width < DOOR_FROM
        ? ringWanted(await doorsRead(page), width < 768 ? "phone" : "tablet")
        : null,
    );
    expect
      .soft(
        {
          address: `${escaped.r.path}${escaped.r.hash}`,
          entry: escaped.r.index,
          faces: escaped.faces,
          focus: escaped.a.door,
          ring,
          moves: escaped.moves,
        },
        `Escape after Enter and ←, ${where}`,
      )
      .toEqual({
        address: "/",
        entry: start.r.index,
        faces: [],
        focus: `#${d}`,
        ring: [],
        moves: [],
      });
    // Put it back, followed with Enter, closes the same way.
    await tabToDoor(page, width);
    await key("Enter", d, "open");
    const put = await page.evaluate((face) => {
      const a = [...document.querySelectorAll(`${face} a`)].find(
        (l) =>
          (l.getAttribute("aria-label") ?? l.textContent ?? "").trim() ===
          "Put it back",
      ) as HTMLElement | undefined;
      a?.focus({ focusVisible: true } as FocusOptions);
      return a !== undefined;
    }, openOf(d));
    const putBack = await key("Enter", null);
    expect
      .soft(
        {
          found: put,
          address: `${putBack.r.path}${putBack.r.hash}`,
          entry: putBack.r.index,
          faces: putBack.faces,
          focus: putBack.a.door,
          moves: putBack.moves,
        },
        `Put it back followed with Enter, ${where}`,
      )
      .toEqual({
        found: true,
        address: "/",
        entry: start.r.index,
        faces: [],
        focus: `#${d}`,
        moves: [],
      });
    // A pointer press opens with focus on the face, and Escape returns it to the door.
    if (width >= DOOR_FROM) {
      // Where the 3D picks a plank with a face, read by hover: first over D's own 2D box (20 px out),
      // then over the whole band. The 2D's centre of D's plank isn't where the 3D picks it: on the
      // close-out head (58cbb4b) at 1024 x 768 it picked 2.2 (107), which the close-out's merge had
      // taken out of the newest 12, so the press opened nothing (CI job 155839876955).
      const pickAt = async (x: number, y: number) => {
        await page.mouse.move(x, y);
        return page.evaluate(
          () =>
            document.querySelector("[data-model]")?.getAttribute("data-pick") ??
            null,
        );
      };
      const read0 = await doorsRead(page);
      const own = read0.planks.find((p) => p.sprint === String(d))?.box;
      const grids = [
        ...(own
          ? [
              {
                left: own.left - 20,
                top: own.top - 20,
                right: own.right + 20,
                bottom: own.bottom + 20,
                cols: 12,
                rows: 8,
                only: d,
              },
            ]
          : []),
        ...(read0.band
          ? [{ ...read0.band, cols: 16, rows: 10, only: null as number | null }]
          : []),
      ];
      let point: { x: number; y: number; seat: string; n: number } | null =
        null;
      for (const g of grids) {
        for (let j = 0; j < g.rows && !point; j++)
          for (let i = 0; i < g.cols && !point; i++) {
            const x = g.left + ((g.right - g.left) * (i + 0.5)) / g.cols;
            const y = g.top + ((g.bottom - g.top) * (j + 0.5)) / g.rows;
            if (x < 0 || y < 0 || x > width || y > height) continue;
            const seat = await pickAt(x, y);
            const n = seat === null ? undefined : SEATED[seat];
            // Inside its plank, not on an edge where hover's coarse hull and a press's drawn one
            // differ (pickHolds; sprint 122's 0.1 at 1440 opened nothing, its 4.0 at 1024 opened 119).
            if (
              seat !== null &&
              n !== undefined &&
              faced.includes(n) &&
              (g.only === null || n === g.only) &&
              (await pickHolds(page, x, y, seat))
            )
              point = { x, y, seat, n };
          }
        if (point) break;
      }
      // Loud, so the press can't be skipped: no point where the 3D picks a plank with a face.
      expect(
        point,
        `a point where the 3D picks a plank with a face (D, ${d}, first), ${where}`,
      ).not.toBeNull();
      if (point) {
        const { seat, n } = point;
        await page.mouse.move(point.x, point.y);
        await pause(200);
        await markAt(page, "click");
        await page.mouse.click(point.x, point.y);
        await settled(page, "open", n, promisedBy("open", width));
        const pressed = await read(`a press on ${seat}`);
        expect
          .soft(
            [pressed.faces, pressed.a.on],
            `a press on plank ${seat} (${n}), ${where}`,
          )
          .toEqual([[String(n)], String(n)]);
        const esc = await key("Escape", null);
        expect
          .soft([esc.faces, esc.a.door], `Escape after a press, ${where}`)
          .toEqual([[], `#${d}`]);
      }
    } else {
      const b = shownDoors(await doorsRead(page))[0]?.box;
      if (b) {
        await markAt(page, "click");
        await page.touchscreen.tap(
          (b.left + b.right) / 2,
          (b.top + b.bottom) / 2,
        );
        await settled(page, "open", d, promisedBy("open", width));
        const tapped = await read("a tap on the door");
        expect
          .soft([tapped.faces, tapped.a.on], `a tap on the door, ${where}`)
          .toEqual([[String(d)], String(d)]);
        const esc = await key("Escape", null);
        expect
          .soft([esc.faces, esc.a.door], `Escape after a tap, ${where}`)
          .toEqual([[], `#${d}`]);
      } else expect.soft(b, `the door to tap, ${where}`).toBeDefined();
    }
    // Z6's paint: CLS across the open, the walk and the closes.
    const shifts = await shiftsSoFar(page);
    note(
      testInfo,
      "Z6 CLS",
      `${where}: ${shifts.sum} ${shifts.where.join("; ")}`,
    );
    expect
      .soft(shifts.sum, `CLS across open, walk and close, ${where}`)
      .toBe(0);
    // A landing: Escape replaces the entry with / closed, and focus goes to the door.
    const m = faced[Math.floor(faced.length / 2)] ?? d;
    await page.goto("about:blank");
    await run.goto(`/#${m}`);
    await run.waitFor(REST, FIRST);
    const landed = await read(`a landing on /#${m}`);
    expect
      .soft(
        [landed.faces, landed.a.on, landed.a.in],
        `a landing on /#${m} moves no focus, ${where}`,
      )
      .toEqual([[String(m)], null, null]);
    const left = await key("Escape", null);
    expect
      .soft(
        {
          address: `${left.r.path}${left.r.hash}`,
          entry: left.r.index,
          faces: left.faces,
          focus: left.a.door,
        },
        `Escape after a landing on /#${m}, ${where}`,
      )
      .toEqual({
        address: "/",
        entry: landed.r.index,
        faces: [],
        focus: `#${d}`,
      });
    // Lens's sequence on 1ec8411 (decision 9): land on /#M, ←, Escape, open again by the door, then
    // Escape, and again ending with Back. The document is never replaced (a marker set on the
    // window right after the landing survives), the face closes, scrollY and the entry hold, and
    // focus is on the door. On 1ec8411 the close after a landing wrote a null state, so a later
    // Back loaded / afresh.
    for (const last of ["Escape", "Back"] as const) {
      const what = `land on /#${m}, ←, Escape, the door's Enter, then ${last}`;
      await page.goto("about:blank");
      await run.goto(`/#${m}`);
      await run.waitFor(REST, FIRST);
      const at0 = await read(`${what}: landed`);
      await page.evaluate(() => {
        (window as Window & { __zMarker?: number }).__zMarker = 1;
      });
      // Every document the page loads from here (a reload or a soft navigation that rebuilds /).
      let loads = 0;
      const counted = (frame: { parentFrame(): unknown }) => {
        if (!frame.parentFrame()) loads++;
      };
      page.on("framenavigated", counted);
      await key("ArrowLeft", faced[faced.indexOf(m) - 1] ?? null);
      await key("Escape", null);
      await tabToDoor(page, width);
      await key("Enter", d, "open");
      if (last === "Escape") await key("Escape", null);
      else await page.evaluate(() => history.back());
      // A reload comes a beat after the popstate that asks for it: wait it out before reading.
      await pause(2000);
      page.off("framenavigated", counted);
      const end = await read(`${what}: end (${loads} navigations)`);
      const marker = await page
        .evaluate(
          () => (window as Window & { __zMarker?: number }).__zMarker ?? "gone",
        )
        .catch(() => "gone");
      expect
        .soft(
          {
            marker,
            address: `${end.r.path}${end.r.hash}`,
            entry: end.r.index,
            faces: end.faces,
            focus: end.a.door,
            scrollY: end.r.scrollY,
          },
          `${what}: the same document, / closed at the landing's entry, focus on the door, scrollY as landed, ${where}`,
        )
        .toEqual({
          marker: 1,
          address: "/",
          entry: at0.r.index,
          faces: [],
          focus: `#${d}`,
          scrollY: at0.r.scrollY,
        });
    }
    expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
  } finally {
    note(testInfo, "Z3 keys", `${where}: ${log.join(" | ")}`);
    await run.close();
  }
}

/**
 * Rule 5's scrolled open (fix round 1, Iris on 1ec8411): with the chunk, a door's click or Enter
 * from a page scrolled past the band opens the face with its number in the window, the page
 * scrolling up just enough to put the number's top at 72 px, and never down. In Full at rest at
 * 768 x 1024 from scrollY 520 (where the face's number stood at −61): a click on the strip's door,
 * then Escape, then Enter on the door. The number is the face's own `> span` (Iris's call C rings
 * it). A plank press keeps scrollY (Z4, E22).
 */
async function zScrolledOpen(browser: Browser, testInfo: TestInfo) {
  const where = "fix round 1, Full, 768 x 1024, from scrollY 520";
  const run = await openModel(browser, { width: 768, height: 1024 });
  const page = run.page;
  const notes: string[] = [];
  try {
    await run.goto("/");
    await run.waitFor(REST, FIRST);
    const { d } = await facedHere(page);
    const numberTop = () =>
      page.evaluate(
        (face) =>
          document.querySelector(`${face} > span`)?.getBoundingClientRect()
            .top ?? null,
        openOf(d),
      );
    for (const how of ["a click on the strip's door", "Enter on the door"]) {
      await page.evaluate(() => scrollTo(0, 520));
      await pause(200);
      await watchScroll(page);
      const box = shownDoors(await doorsRead(page))[0]?.box;
      if (!box) {
        expect.soft(box, `the strip's door, ${where}`).toBeDefined();
        break;
      }
      if (how.startsWith("a click"))
        await page.mouse.click(
          (box.left + box.right) / 2,
          (box.top + box.bottom) / 2,
        );
      else {
        await page.evaluate(() => {
          const door = [...document.querySelectorAll("main a[href]")].find(
            (a) =>
              /^#\d+$/.test(a.getAttribute("href") ?? "") &&
              a.getClientRects().length > 0 &&
              !a.closest(
                '[data-open-face], [data-plan], [data-model], [aria-hidden="true"]',
              ),
          ) as HTMLElement | undefined;
          door?.focus({
            preventScroll: true,
            focusVisible: true,
          } as FocusOptions);
        });
        await page.keyboard.press("Enter");
      }
      await pause(500);
      const seen = await scrollSeen(page);
      const top = await numberTop();
      const faces = shownFaces(await openRead(page));
      notes.push(
        `${how}: face ${faces.join() || "none"}, number top ${top?.toFixed(1)}, scrollY ${seen.from} > ${seen.seen.join(" ") || "(no scroll event)"} > ${seen.now}`,
      );
      expect
        .soft(
          {
            faces,
            top: top !== null && Math.abs(top - 72) <= 1,
            down: [...seen.seen, seen.now].filter((y) => y > seen.from + 0.5),
          },
          `${how}: face ${d} with its number's top at 72 px (1 px; read ${top?.toFixed(1)}), the page scrolled only up, ${where}`,
        )
        .toEqual({ faces: [String(d)], top: true, down: [] });
      await page.keyboard.press("Escape");
      await pause(300);
    }
    expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
  } finally {
    note(testInfo, "fix round 1 scrolled open", notes.join(" | "));
    await run.close();
  }
}

/** Z3 without the chunk: ←, → and Escape change nothing on an open face. */
async function z3Without(browser: Browser, width: number, height: number) {
  for (const [mode, options] of Object.entries(MODES) as [
    Mode,
    (typeof MODES)[Mode],
  ][]) {
    const where = `Z3, ${mode}, ${at(width, height)}`;
    const run = await openModel(browser, { width, height, ...options });
    try {
      await run.page.goto("/");
      const { d } = await facedHere(run.page);
      await run.page.goto("about:blank");
      await run.page.goto(`/#${d}`);
      const before = await doorsRead(run.page);
      for (const press of ["ArrowLeft", "ArrowRight", "Escape"]) {
        await run.page.keyboard.press(press);
        await pause(200);
        const r = await doorsRead(run.page);
        expect
          .soft(
            [
              `${r.path}${r.hash}`,
              r.index,
              shownFaces(await openRead(run.page)),
            ],
            `${press} on face ${d} without the chunk, ${where}`,
          )
          .toEqual([`/#${d}`, before.index, [String(d)]]);
      }
    } finally {
      await run.close();
    }
  }
}

/** The shown door's text runs (its own words and any [data-cue]'s), size and ground, as typeRead. */
function doorTypeRead(page: Page) {
  return page.evaluate(() => {
    const isDoor = (a: Element) =>
      /^#\d+$/.test(a.getAttribute("href") ?? "") &&
      !a.closest(
        '[data-open-face], [data-plan], [data-model], [aria-hidden="true"]',
      );
    const roots = [
      ...[...document.querySelectorAll("main a[href]")].filter(
        (a) => isDoor(a) && a.getClientRects().length > 0,
      ),
      ...[...document.querySelectorAll("[data-cue]")].filter(
        (el) => el.getClientRects().length > 0,
      ),
    ];
    const out: {
      text: string;
      size: number;
      color: string;
      ground: string[];
    }[] = [];
    for (const root of roots) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = (node.textContent ?? "").trim();
        const el = node.parentElement;
        if (!text || !el || el.getClientRects().length === 0) continue;
        if (
          !el.checkVisibility({
            visibilityProperty: true,
            opacityProperty: true,
          })
        )
          continue;
        // Visually hidden words (the sr-only part of the name) are read, not shown.
        const r = el.getBoundingClientRect();
        if (r.width <= 1 || r.height <= 1) continue;
        const style = getComputedStyle(el);
        if (Number.parseFloat(style.fontSize) === 0) continue;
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
    }
    return out;
  });
}

/**
 * Z6's doors below 1024, in Off with WebGL refused: each focused from the keyboard shows a whole ring
 * of 2 px or more in the window (light and dark); its shown words are at least 13 px and 4.5:1; axe
 * is clean with it focused and with D's face open; and in forced colours it paints nothing over the
 * strip or the ship outside its cue's own words.
 */
async function z6Doors(browser: Browser, testInfo: TestInfo) {
  for (const scheme of ["light", "dark"] as const)
    for (const [width, height] of [
      [390, 664],
      [320, 568],
      [640, 460],
      [768, 1024],
    ] as const) {
      const where = `Z6, Off, WebGL refused, ${scheme}, ${at(width, height)}`;
      const place = width >= 768 ? "tablet" : width === 640 ? "short" : "phone";
      const run = await openModel(browser, {
        width,
        height,
        scheme,
        refuse: true,
        stored: "off",
      });
      try {
        await run.goto("/");
        const { d } = await facedHere(run.page);
        const focused = await tabToDoor(run.page, width, place === "short");
        const ring = await ringRead(run.page);
        note(
          testInfo,
          "Z6 ring",
          `${where}: ${JSON.stringify(ring.box)}, ${ring.sides}`,
        );
        expect
          .soft(
            {
              door: focused.door,
              ring: ringProblems(
                ring,
                { width, height },
                ringWanted(await doorsRead(run.page), place),
              ),
            },
            `the door focused from the keyboard, and its ring (Iris's place, whole, in the window), ${where}`,
          )
          .toEqual({ door: `#${d}`, ring: [] });
        const runs = await doorTypeRead(run.page);
        const weak = runs.flatMap((r) => {
          const fg = parseColor(r.color);
          const ground = groundOf(r.ground);
          const ratio = fg ? contrast(composite(fg, ground), ground) : 0;
          return r.size < 13 || ratio < 4.5
            ? [`"${r.text}": ${r.size} px, ${ratio.toFixed(2)}:1`]
            : [];
        });
        note(
          testInfo,
          "Z6 type",
          `${where}: ${runs.length} shown runs in the door or its cue, ${weak.length} weak`,
        );
        expect
          .soft(weak, `the door's words under 13 px or 4.5:1, ${where}`)
          .toEqual([]);
        if (width === 320 || place === "short") continue;
        const focusedAxe = await new AxeBuilder({ page: run.page })
          .withTags(AXE_TAGS)
          .analyze();
        expect
          .soft(
            focusedAxe.violations.map(
              (v) =>
                `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
            ),
            `axe with the door focused, ${where}`,
          )
          .toEqual([]);
        await run.page.goto("about:blank");
        await run.goto(`/#${d}`);
        const found = await new AxeBuilder({ page: run.page })
          .withTags(AXE_TAGS)
          .analyze();
        // X5's one exception, as there: colour contrast on the veiled hull lettering only.
        const left: string[] = [];
        for (const v of found.violations)
          for (const node of v.nodes) {
            const target = node.target.join(" ");
            const veiled =
              v.id === "color-contrast" &&
              (await run.page.evaluate(
                ({ target, n }) => {
                  const el = document.querySelector(target);
                  return Boolean(
                    el?.closest('main > [data-plan][aria-hidden="true"]') &&
                      !el.closest("[data-boxed]") &&
                      !el.matches("[data-boxed]") &&
                      (el.textContent ?? "").trim() !== n,
                  );
                },
                { target, n: String(d) },
              ));
            if (!veiled) left.push(`${v.id}: ${target}`);
          }
        expect.soft(left, `axe with face ${d} open, ${where}`).toEqual([]);
      } finally {
        await run.close();
      }
    }
  // Forced colours: the phone's door at 390 x 664 and the strip's at 768 x 1024 paint nothing over
  // the strip or the ship (X5's pixel read on the door's box), outside the boxes of the cue's words.
  for (const [width, height] of [
    [390, 664],
    [768, 1024],
  ] as const) {
    const where = `Z6, forced colours, Off, WebGL refused, ${at(width, height)}`;
    const run = await openModel(browser, {
      width,
      height,
      refuse: true,
      stored: "off",
      forcedColors: "active",
    });
    try {
      await run.goto("/");
      const area = await run.page.evaluate(() => {
        const isDoor = (a: Element) =>
          /^#\d+$/.test(a.getAttribute("href") ?? "") &&
          !a.closest(
            '[data-open-face], [data-plan], [data-model], [aria-hidden="true"]',
          );
        const door = [...document.querySelectorAll("main a[href]")].find(
          (a) => isDoor(a) && a.getClientRects().length > 0,
        );
        if (!door) return null;
        door.setAttribute("data-z-door", "");
        // The door's box, 4 px out (a ring's reach), which below 1024 holds all it lies over: the
        // band and the strip on a phone, the strip from 768. Outside it the door paints nothing,
        // and Chrome re-rasters the hull's sheer a hair differently when the door's visibility
        // flips (Forge on 8189a4d: 9 px on the curve 80 px above the strip's door, 0 with a no-op
        // style), so the shot is the door's box alone, as X5's Hb1 read is.
        const d = door.getBoundingClientRect();
        const left = Math.max(0, d.left - 4);
        const top = Math.max(0, d.top - 4);
        const right = Math.min(innerWidth, d.right + 4);
        const bottom = Math.min(innerHeight, d.bottom + 4);
        // The cue's own words, set aside: a range over the door's text and every [data-cue].
        const words: {
          left: number;
          top: number;
          right: number;
          bottom: number;
        }[] = [];
        const range = document.createRange();
        const walker = document.createTreeWalker(door, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          range.selectNodeContents(node);
          for (const r of range.getClientRects())
            if (r.width > 1 && r.height > 1) words.push(r);
        }
        for (const el of document.querySelectorAll("[data-cue]"))
          for (const r of el.getClientRects()) words.push(r);
        return {
          clip: { x: left, y: top, width: right - left, height: bottom - top },
          // Each word's box, 1 px out, and 5 px under it for the cue's underline (1 px, 3 px offset:
          // Iris's direction A sets "Open" underlined as the site's links are).
          words: words.map((r) => ({
            left: r.left - left - 1,
            top: r.top - top - 1,
            right: r.right - left + 1,
            bottom: r.bottom - top + 5,
          })),
        };
      });
      expect.soft(area, `the shown door, ${where}`).not.toBeNull();
      if (!area) continue;
      const shown = decodePng(await run.page.screenshot({ clip: area.clip }));
      await run.page.addStyleTag({
        content: "[data-z-door] { visibility: hidden !important; }",
      });
      await pause(200);
      const hidden = decodePng(await run.page.screenshot({ clip: area.clip }));
      let painted = 0;
      const where2: string[] = [];
      for (let y = 0; y < shown.height; y++)
        for (let x = 0; x < shown.width; x++) {
          if (
            area.words.some(
              (w) => x >= w.left && x <= w.right && y >= w.top && y <= w.bottom,
            )
          )
            continue;
          const i = (y * shown.width + x) * 4;
          if (
            [0, 1, 2].some(
              (c) =>
                Math.abs((shown.data[i + c] ?? 0) - (hidden.data[i + c] ?? 0)) >
                16,
            )
          ) {
            painted++;
            if (where2.length < 12)
              where2.push(`${x + area.clip.x},${y + area.clip.y}`);
          }
        }
      note(
        testInfo,
        "Z6 forced",
        `${where}: ${painted} px painted by the door outside its words (${where2.join(" ")})`,
      );
      expect
        .soft(
          painted,
          `px the door paints over the strip or the ship, ${where}`,
        )
        .toBe(0);
    } finally {
      await run.close();
    }
  }
}

test(`X5 the keyboard and screen readers, without script, and with the chunk: at 1440 x 900, 1366 x 625 and 1024 x 768, the Tab stop just before the foot's link to /log is the door, a link to #<the newest plank with a face> outside every face (B2.3 places it at 1280 x 720); Enter on it opens that face, and the next Tab lands on the face's first link; the open face's number, goal, signatures and first thing that went wrong are in the accessibility tree; no link of a hidden face takes focus; with a face open at the five windows every link in it is at least 24 px from 1024 and 44 px below, and shows a whole ring of 2 px or more when focused; axe (WCAG 2.2 AA and best practice) is clean with a face open at 1440 x 900 and 390 x 664 in light and dark; and every word in an open face is at least 13 px and 4.5:1 on its ground in both schemes (X6's type), and the text axe can't settle there, read by hand with its opacity, holds the same; in forced colours, in Off with WebGL refused at 1440 x 900 and 1024 x 768, at rest and on the live fixture (a run), the door paints nothing over the closed face (its box shot with it and without it is the same). Since Hb2 (sprint 120): Z3 in Full at rest at 1440 x 900, 1024 x 768 and 390 x 664 on the default server, Tab to the door and Enter opens D's face (/#D, one entry pushed, shown within 100 ms, focus on the face, no scroll event moving scrollY); ← three times opens the three faces before it in merge order and → one after, each replacing the entry with focus on the new face, its words in the accessibility tree and scrollY still; ← at the oldest and → at the newest change nothing, and ↓ and ↑ open nothing; a step followed with Enter replaces the entry; one Back then gives / closed at the entry before the open with focus on the door; Enter, ← and Escape close in one with focus on the door and its ring whole, in the window and, below 1024, where Iris puts it; Put it back followed with Enter closes the same way; a press on a plank (1024 and up) or a tap on the door (390) focuses the face and Escape returns focus to the door; a cold load of /#M moves no focus and Escape replaces the entry with / closed, focus on the door; Lens's sequence (decision 9), a landing on /#M, ←, Escape, the door's Enter, then Escape or Back, keeps one document (a window marker survives), closes to / at the landing's entry with focus on the door and scrollY as landed; CLS stays 0; and in Off with WebGL refused and with scripts off ←, → and Escape change nothing; and (fix round 1, rule 5) in Full at 768 x 1024 from scrollY 520, a click on the strip's door and Enter on it each open D's face with its number's top at 72 px (1 px), every scroll event's scrollY at most the start's (the page goes only up). Z6's doors, in Off with WebGL refused at 390 x 664, 320 x 568, 640 x 460 and 768 x 1024 in light and dark: focused from the keyboard each shows a whole ring of 2 px or more in the window where Iris puts it (round the band below 768, 2 px out above and below and 2 px in at the sides, its foot 2 px in on a short window; round the strip's box, 2 px out, from 768), its shown words are at least 13 px and 4.5:1, and axe is clean with it focused and with D's face open (but 320 and 640); in forced colours the phone's door at 390 x 664 and the strip's at 768 x 1024 paint nothing over the strip or the ship outside the cue's words`, async ({
  browser,
  crew,
}, testInfo) => {
  test.setTimeout(1_200_000);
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
        // The shown door (Hb2 adds two more a.face-door, hidden from 1024, before it in the DOM).
        const box = await run.page.evaluate(() => {
          const r = [...document.querySelectorAll("a.face-door")]
            .find((a) => a.getClientRects().length > 0)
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
  // Z3 and Z6's doors (sprint 120, Hb2).
  for (const [width, height] of [
    [1440, 900],
    [1024, 768],
    [390, 664],
  ] as const)
    await z3(browser, width, height, testInfo);
  await z3Without(browser, 1440, 900);
  await z3Without(browser, 390, 664);
  await z6Doors(browser, testInfo);
  await zScrolledOpen(browser, testInfo);
});
