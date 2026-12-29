import { expect, type Page } from "@playwright/test";
import { crewTest as test } from "./crew-feed";
import { DESK_WINDOWS } from "./face";

import { note, REST } from "./model";
import { CLOCK_FRAME, playedThisVisit } from "./moment";
import { moved, stillBoxes } from "./open-face";
import { decodePng, type Image } from "./pixels";
import { openModel } from "./webgl";
import { at } from "./window";

// Sprint 125, MK7 (.crew/sprint/125/contract.md, check 7; .crew/sprint/124/decisions.md 8): on a
// press the landed strake's number comes in with the note's words and leaves first on the put-back,
// out of the accessibility tree, moving nothing; proved by pixels on Playwright's clock.

// ---------------------------------------------------------------------------------------------
// MK7: the strake number's fade

/** The words come in over 540 to 700 ms, and leave over 0 to 114 on the put-back (Hc's table). */
const WORDS_FROM = 540;
const WORDS_BY = 700;
const OUT_BY = 114;
/** A frame of slack on each bound, as the Q-series reads them. */
const SLACK = CLOCK_FRAME;
/** "No number": at most this many pixels of the number's paint in a frame. */
const NONE_PX = 2;
/** Pixels a channel must move to count as the number's. */
const LEVELS = 8;

/**
 * The landed strake's number as painted in a frame: the band shot as it stands, then with that
 * number alone hidden (face `n`'s ::before or ::after where its text holds n, and any shown
 * element outside the drawing, the closed face, the door, the title (since Va) and the face's own
 * headline whose own text is n), the pixels apart. Its box from the last read that found it, for the report.
 */
async function numberPaint(page: Page, n: string) {
  const clip = await page.evaluate(() => {
    const r = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    if (!r) return null;
    const x = Math.max(0, Math.floor(r.left));
    const y = Math.max(0, Math.floor(r.top));
    return {
      x,
      y,
      width: Math.min(innerWidth, Math.ceil(r.right)) - x,
      height: Math.min(innerHeight, Math.ceil(r.bottom)) - y,
    };
  });
  if (!clip || clip.width <= 0 || clip.height <= 0) return -1;
  const hides = await page.evaluate((n) => {
    const face = document.querySelector(`[data-open-face="${n}"]`);
    const rules: string[] = [];
    if (face)
      for (const pseudo of ["::before", "::after"]) {
        const content = getComputedStyle(face, pseudo).content;
        if (content?.includes(n))
          rules.push(`[data-open-face="${n}"]${pseudo}`);
      }
    const band = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    const meets = (el: Element) => {
      const r = el.getBoundingClientRect();
      return Boolean(
        band &&
          r.right > band.left &&
          r.left < band.right &&
          r.bottom > band.top &&
          r.top < band.bottom,
      );
    };
    let k = 0;
    for (const el of document.querySelectorAll("main *")) {
      if (
        el.closest(
          // Sprint 132 (Va): the title's boxed N is the title's, not the strake's; it hides while
          // the face is open (FS5), so both never paint at once.
          "[data-plan], a.face-door, [data-plank-strip], [data-title], style, script",
        ) ||
        el.matches(`[data-open-face="${n}"] > span:first-child`)
      )
        continue;
      const own = [...el.childNodes]
        .filter((c) => c.nodeType === Node.TEXT_NODE)
        .map((c) => c.textContent ?? "")
        .join("")
        .trim();
      if (own !== n || el.getClientRects().length === 0 || !meets(el)) continue;
      el.setAttribute("data-mk-strake-n", String(k++));
      rules.push(`[data-mk-strake-n="${k - 1}"]`);
    }
    return rules;
  }, n);
  const a = decodePng(await page.screenshot({ clip }));
  if (hides.length === 0) return 0;
  const style = await page.addStyleTag({
    content: `${hides.join(", ")} { visibility: hidden !important; }`,
  });
  const b = decodePng(await page.screenshot({ clip }));
  await style.evaluate((node) => (node as Element).remove());
  return differing(a, b);
}

function differing(a: Image, b: Image) {
  let n = 0;
  for (let i = 0; i < a.width * a.height; i++)
    for (let c = 0; c < 3; c++)
      if (
        Math.abs((a.data[i * 4 + c] ?? 0) - (b.data[i * 4 + c] ?? 0)) > LEVELS
      ) {
        n++;
        break;
      }
  return n;
}

/** The note's opacity: face n's last div (its note and links), its own and its holders' up to main. */
function noteOpacity(page: Page, n: string) {
  return page.evaluate((n) => {
    const note =
      document.querySelector(`[data-open-face="${n}"] > div:last-of-type`) ??
      document.querySelector(`[data-open-face="${n}"]`);
    if (!note || note.getClientRects().length === 0) return 0;
    let o = 1;
    for (let a: Element | null = note; a; a = a.parentElement) {
      o *= Number(getComputedStyle(a).opacity);
      if (a.matches("main")) break;
    }
    return o;
  }, n);
}

/**
 * Whether the strake's number adds a node to the accessibility tree: Chromium's own tree (CDP) read
 * for StaticText named n, as the face stands and with every candidate for the number set
 * display: none. Equal counts: it adds none.
 */
async function treeCounts(page: Page, n: string) {
  const cdp = await page.context().newCDPSession(page);
  const count = async () => {
    const { nodes } = (await cdp.send("Accessibility.getFullAXTree")) as {
      nodes: {
        role?: { value?: string };
        name?: { value?: string };
        ignored?: boolean;
      }[];
    };
    return nodes.filter(
      (x) =>
        !x.ignored &&
        x.role?.value === "StaticText" &&
        (x.name?.value ?? "").trim() === n,
    ).length;
  };
  const shown = await count();
  const style = await page.addStyleTag({
    content: `[data-open-face="${n}"]::before, [data-open-face="${n}"]::after { content: none !important; } [data-mk-strake-n] { display: none !important; }`,
  });
  const hidden = await count();
  await style.evaluate((node) => (node as Element).remove());
  await cdp.detach();
  return { shown, hidden };
}

test(`MK7 the strake number's fade (check 7; La's decision 8): in Full on Playwright's clock at 1440 x 900 (wide), 1366 x 625 (column) and 1024 x 768 (split), in a tab at rest, the door's Enter opens its face: in every frame while the note's words are at opacity 0, and in every frame before ${WORDS_FROM} ms, the landed strake's number paints nothing (${NONE_PX} px or fewer apart from the same frame with it hidden); from ${WORDS_BY + SLACK} ms it paints at least 90% of what it paints once open; it adds no node to the accessibility tree (Chromium's tree, StaticText N, with and without it); and its coming moves nothing (the title block, the band, the notes, the key plan's rows, the contact links and the face's parts, 0.5 px, before ${WORDS_FROM} ms and once open). Put it back's Enter leaves it painting nothing from ${OUT_BY + SLACK} ms. Proved by pixels, since computed style reads 1 while the clock is paused`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(600_000);
  const lines: string[] = [];
  for (const [width, height] of DESK_WINDOWS) {
    const where = at(width, height);
    const run = await openModel(browser, { width, height, clock: true });
    try {
      await run.context.addInitScript(playedThisVisit);
      await run.goto("/");
      await run.until(REST, CLOCK_FRAME, 60_000);
      await run.step(4 * CLOCK_FRAME);
      const href = await run.page.evaluate(() => {
        const door = [
          ...document.querySelectorAll<HTMLElement>("a.face-door"),
        ].find((a) => a.checkVisibility());
        door?.focus({ focusVisible: true } as FocusOptions);
        return door?.getAttribute("href") ?? null;
      });
      expect.soft(href, `a door to press ${where}`).toMatch(/^#\d+$/);
      if (!href) continue;
      const n = href.slice(1);
      await run.page.keyboard.press("Enter");
      const frames: { t: number; words: number; px: number }[] = [];
      let boxesBefore: Record<string, number[] | null> | null = null;
      for (let t = CLOCK_FRAME; t <= 1000; t += CLOCK_FRAME) {
        await run.step(CLOCK_FRAME);
        const words = await noteOpacity(run.page, n);
        const px = await numberPaint(run.page, n);
        frames.push({ t, words, px });
        if (t <= WORDS_FROM - SLACK && t + CLOCK_FRAME > WORDS_FROM - SLACK)
          boxesBefore = await boxesWithFace(run.page, n);
      }
      const open = frames.at(-1)?.px ?? 0;
      const early = frames.filter(
        (f) => f.px > NONE_PX && (f.words <= 0.01 || f.t < WORDS_FROM),
      );
      lines.push(
        `${where}, face ${n}: ${frames.map((f) => `${f.t}:${f.words.toFixed(2)}/${f.px}`).join(" ")}`,
      );
      expect
        .soft(open, `MK7 the landed strake's number paints once open ${where}`)
        .toBeGreaterThan(20);
      expect
        .soft(
          early.map(
            (f) => `${f.t} ms: ${f.px} px, the note at ${f.words.toFixed(2)}`,
          ),
          `MK7 no number while the note is at 0 or before ${WORDS_FROM} ms ${where}`,
        )
        .toEqual([]);
      const late = frames.filter(
        (f) => f.t >= WORDS_BY + SLACK && f.px < 0.9 * open,
      );
      expect
        .soft(
          late.map((f) => `${f.t} ms: ${f.px} of ${open} px`),
          `MK7 the number in by ${WORDS_BY + SLACK} ms ${where}`,
        )
        .toEqual([]);
      const tree = await treeCounts(run.page, n);
      expect
        .soft(
          tree.shown,
          `MK7 the number adds no node to the accessibility tree ${where} (StaticText ${n}: ${tree.shown} shown, ${tree.hidden} without it)`,
        )
        .toBe(tree.hidden);
      if (boxesBefore)
        expect
          .soft(
            moved(boxesBefore, await boxesWithFace(run.page, n)),
            `MK7 the number's coming moves nothing ${where}`,
          )
          .toEqual([]);
      // The put-back.
      await run.page.evaluate(() => {
        const link = [
          ...document.querySelectorAll<HTMLElement>("[data-open-face] a"),
        ].find(
          (a) =>
            a.checkVisibility() && /put it back/i.test(a.textContent ?? ""),
        );
        link?.focus();
      });
      await run.page.keyboard.press("Enter");
      const back: { t: number; px: number }[] = [];
      for (let t = CLOCK_FRAME; t <= 500; t += CLOCK_FRAME) {
        await run.step(CLOCK_FRAME);
        back.push({ t, px: await numberPaint(run.page, n) });
      }
      lines.push(
        `${where}, put back: ${back.map((f) => `${f.t}:${f.px}`).join(" ")}`,
      );
      expect
        .soft(
          back
            .filter((f) => f.t >= OUT_BY + SLACK && f.px > NONE_PX)
            .map((f) => `${f.t} ms: ${f.px} px`),
          `MK7 the number gone by ${OUT_BY + SLACK} ms of the put-back ${where}`,
        )
        .toEqual([]);
      expect.soft(run.errors, `page errors ${where}`).toEqual([]);
    } finally {
      await run.close();
    }
  }
  note(testInfo, "MK7 frames", lines.join("; "));
});

/** stillBoxes, and the open face's own parts. */
async function boxesWithFace(page: Page, n: string) {
  const still = await stillBoxes(page);
  const face = await page.evaluate((n) => {
    const out: Record<string, number[]> = {};
    const f = document.querySelector(`[data-open-face="${n}"]`);
    for (const [i, el] of [...(f?.querySelectorAll("*") ?? [])].entries()) {
      const r = el.getBoundingClientRect();
      out[`face ${i} <${el.tagName.toLowerCase()}>`] = [
        r.left,
        r.top + scrollY,
        r.width,
        r.height,
      ].map((v) => Math.round(v * 1000) / 1000);
    }
    return out;
  }, n);
  return { ...still, ...face };
}
