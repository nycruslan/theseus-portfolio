import type { Page } from "@playwright/test";
import { restFace } from "./face";
import { cellsOf, MERGED, type Retro, SEATED } from "./retros";

// Sprint 119, Hb1: any plank opens by its address (.crew/sprint/119/contract.md, X1 to X7; the
// hooks are .crew/sprint/119/interface.md's, word for word). The oracle states the contract's rules
// 1 to 3 in this suite's own lines, from the records alone (e2e/retros.ts), and imports nothing from
// the page. The reads are assertion-free, so a spec's own expects stay in its patch.

/** Each open face: one element per plank with a face, shown only when open (interface.md). */
const OPEN = "[data-open-face]";
export const openOf = (n: number | string) => `[data-open-face="${n}"]`;
/** The title block's contact links, every window's first-screen read. */
export const CONTACT_LINKS = "main > header .title-contact a[href]";
/** The phone strip (Ha's hook, unique to the closed face, rule 4). */
export const STRIP = "main p[data-plank-strip]";

/** X1's, X3's and X5's five windows. */
export const FIVE = [
  [1440, 900],
  [1366, 625],
  [1024, 768],
  [390, 664],
  [320, 568],
] as const;
/** The door and the face's 24 px links from this width; 44 px below it. */
export const DOOR_FROM = 1024;
/** Rule 1: at least the newest 8 keep their faces, whatever the HTML budget. */
export const FACE_FLOOR = 8;

/**
 * Rule 1 on the default server (no pencil): every merged plank aboard, in merge order (data-merged's,
 * the sprints ascending; the undated newest is the highest number, so last). With a pencil on a
 * seat, its plank is no longer aboard: pass that seat.
 */
export function aboardOf(pencilSeat: string | null = null) {
  return Object.entries(SEATED)
    .filter(([seat, n]) => n !== undefined && seat !== pencilSeat)
    .map(([, n]) => n as number)
    .sort((a, b) => a - b);
}

/** Rule 1's cut: the planks with a face are the newest `count` aboard. */
export const facedOf = (aboard: readonly number[], count: number) =>
  aboard.slice(Math.max(0, aboard.length - count));

/** Rule 3: the faces either side in merge order, none past either end. */
export function stepsOf(n: number, faced: readonly number[]) {
  const i = faced.indexOf(n);
  return {
    before: i > 0 ? faced[i - 1] : undefined,
    after: i >= 0 && i < faced.length - 1 ? faced[i + 1] : undefined,
  };
}

const retroOf = (n: number): Retro | undefined =>
  MERGED.find((retro) => retro.sprint === n);

/**
 * Rule 2: the words a face shows, each one whole, from the records as Ha's face reads them
 * (e2e/face.ts restFace, the revision cells): the number, the goal, Drawn, Checked and Tested with
 * their names, how it merged, "Laid <d Mon>, HH:MM UTC" only with a merge.json, and the retro's
 * first wentWrong.what, none when there is none.
 */
export function openWords(n: number) {
  const retro = retroOf(n);
  if (!retro) return null;
  const face = restFace(retro);
  const cells = cellsOf(retro);
  const how = retro.ownersCall
    ? "Merged on his own call"
    : "Merged on the checks alone";
  const laid =
    face.merged?.split(" · ").find((clause) => clause.startsWith("Laid ")) ??
    null;
  return {
    n: String(n),
    goal: retro.goal,
    cells: [
      `Drawn ${cells.drawn}`,
      `Checked ${cells.checked}`,
      `Tested ${cells.tested}`,
    ],
    how,
    laid,
    wrong: retro.wentWrong[0] ?? null,
  };
}
export type OpenWords = NonNullable<ReturnType<typeof openWords>>;

/**
 * The words a face may carry beyond the record's (rule 2, "no word is the crew's own"): Ha's clause,
 * the number's read word, and Iris's lead for the first thing that went wrong
 * (.crew/sprint/119/direction.md, 1 and 2: "Went wrong").
 */
const LABELS = ["signed by his AI crew", "Went wrong", "Sprint"];

export const squash = (text: string) => text.replace(/\s+/g, " ").trim();

/**
 * What is left of a face's shown words once the record's words, its controls' words and the
 * allowed labels are taken out: only separators may remain.
 */
export function wordsLeft(
  text: string,
  words: OpenWords,
  controls: readonly string[],
) {
  let left = ` ${squash(text)} `;
  const take = (piece: string) => {
    if (piece) left = left.split(piece).join(" ");
  };
  for (const piece of [...controls].sort((a, b) => b.length - a.length))
    take(squash(piece));
  for (const piece of [
    words.wrong ?? "",
    words.goal,
    words.laid ?? "",
    words.how,
    ...words.cells,
    ...LABELS,
  ].sort((a, b) => b.length - a.length))
    take(piece);
  take(words.n);
  return squash(left.replace(/[·,.:;—–|/\-‹›]/g, " "));
}

/**
 * Every open face as the page has it: shown or not, its words as shown, its links, whether it is
 * outside every aria-hidden ancestor and holds the element its address targets; the address and
 * scroll; and every 2D press link in the drawing (an `a[tabindex="-1"]` wrapping a numbered plank).
 */
export function openRead(page: Page) {
  return page.evaluate((open) => {
    const box = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    };
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    const faces = [...document.querySelectorAll(open)].map((face) => {
      const n = face.getAttribute("data-open-face") ?? "";
      const target = document.getElementById(n);
      // Its painted extent: the union of its shown parts, since its words and its note may be laid
      // out apart (direction.md 1: the note takes the caption's column from 1024).
      const parts = [face, ...face.querySelectorAll("*")].filter(
        (el) => el.getClientRects().length > 0,
      );
      const rects = parts.map((el) => el.getBoundingClientRect());
      const area = rects.length
        ? {
            left: Math.min(...rects.map((r) => r.left)),
            top: Math.min(...rects.map((r) => r.top)),
            right: Math.max(...rects.map((r) => r.right)),
            bottom: Math.max(...rects.map((r) => r.bottom)),
          }
        : null;
      return {
        n,
        shown: shown(face),
        box: box(face),
        area,
        text: (face as HTMLElement).innerText ?? "",
        hidden: face.closest('[aria-hidden="true"]') !== null,
        targets: target !== null && (target === face || face.contains(target)),
        links: [...face.querySelectorAll("a")].map((a) => {
          const href = a.getAttribute("href") ?? "";
          const fragment = href.startsWith("#") ? href.slice(1) : null;
          return {
            href,
            text: (a as HTMLElement).innerText ?? "",
            name: a.getAttribute("aria-label") ?? a.textContent ?? "",
            shown: shown(a),
            box: box(a),
            // A fragment that would scroll: an element by id or name, or the top ("" and "top").
            scrolls:
              fragment !== null &&
              (fragment === "" ||
                fragment.toLowerCase() === "top" ||
                document.getElementById(fragment) !== null ||
                document.getElementsByName(fragment).length > 0),
          };
        }),
      };
    });
    const presses = [
      ...document.querySelectorAll('main > [data-plan] a[tabindex="-1"]'),
    ].map((a) => ({
      href: a.getAttribute("href") ?? "",
      shown: shown(a),
      sprint:
        a
          .querySelector("path[data-plank][data-sprint]")
          ?.getAttribute("data-sprint") ?? "",
    }));
    // The hull numbers boxed (Ha's box; direction.md 1: moved to the open plank's).
    const boxed = [
      ...new Set(
        [...document.querySelectorAll("main > [data-plan] [data-boxed]")].map(
          (el) => (el.textContent ?? "").trim(),
        ),
      ),
    ];
    return {
      hash: location.hash,
      boxed,
      path: location.pathname,
      scrollY,
      faces,
      presses,
    };
  }, OPEN);
}
export type OpenRead = Awaited<ReturnType<typeof openRead>>;

/**
 * Plank `n`'s seat as painted in the shown drawing (decisions.md 9): each shown
 * `path[data-plank][data-sprint=n]`'s fill-opacity, stroke width and stroke colour; the page's ink
 * (--foreground, resolved); and the hull numbers boxed as painted, the shown numbers in
 * `[data-plan]` with an outline wider than 0.
 */
export function seatRead(page: Page, n: number) {
  return page.evaluate((n) => {
    const plan = document.querySelector("main > [data-plan]");
    const probe = document.createElement("span");
    probe.style.color = "var(--foreground)";
    document.body.append(probe);
    // Colours as painted (rgb() and color(srgb …) serialise differently): one pixel each.
    const canvas = document.createElement("canvas").getContext("2d");
    const rgbOf = (color: string) => {
      if (!canvas) return color;
      canvas.clearRect(0, 0, 1, 1);
      canvas.fillStyle = color;
      canvas.fillRect(0, 0, 1, 1);
      return [...canvas.getImageData(0, 0, 1, 1).data.slice(0, 3)].join(",");
    };
    const ink = rgbOf(getComputedStyle(probe).color);
    probe.remove();
    const planks = [
      ...(plan?.querySelectorAll(`path[data-plank][data-sprint="${n}"]`) ?? []),
    ]
      .filter((el) => el.getClientRects().length > 0)
      .map((el) => {
        const s = getComputedStyle(el);
        return {
          fillOpacity: Number.parseFloat(s.fillOpacity),
          fill: s.fill,
          strokeWidth: Number.parseFloat(s.strokeWidth),
          stroke: rgbOf(s.stroke),
        };
      });
    const boxed = [
      ...new Set(
        [...(plan?.querySelectorAll("*") ?? [])]
          .filter((el) => {
            if (el.getClientRects().length === 0) return false;
            if (!/^\d+$/.test((el.textContent ?? "").trim())) return false;
            const s = getComputedStyle(el);
            return (
              s.outlineStyle !== "none" && Number.parseFloat(s.outlineWidth) > 0
            );
          })
          .map((el) => (el.textContent ?? "").trim()),
      ),
    ];
    return { ink, planks, boxed };
  }, n);
}

/** The shown faces' numbers. */
export const shownFaces = (read: OpenRead) =>
  read.faces.filter((face) => face.shown).map((face) => face.n);

/**
 * The page's boxes X2 and X4 hold still, page coordinates (top + scrollY) to the thousandth: every
 * shown box above the band and [data-plan]'s (e2e/ship.ts boxesAbove's set) and every contact link.
 */
export function stillBoxes(page: Page) {
  return page.evaluate(
    ({ contact }) => {
      const shown = (el: Element) => el.getClientRects().length > 0;
      const quad = (el: Element | null | undefined) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return [r.left, r.top + scrollY, r.width, r.height].map(
          (v) => Math.round(v * 1000) / 1000,
        );
      };
      const header = document.querySelector("main > header");
      const out: Record<string, number[] | null> = {
        h1: quad(header?.querySelector("h1")),
        role: quad(header?.querySelector(".title-role")),
        lead: quad(header?.querySelector(".title-lead")),
        plan: quad(document.querySelector("main > [data-plan]")),
      };
      for (const li of [
        ...(header?.querySelectorAll("[data-notes] li") ?? []),
      ].filter(shown))
        out[
          `note ${li.querySelector("[data-note]")?.getAttribute("data-note") ?? ""}`
        ] = quad(li);
      for (const li of [
        ...document.querySelectorAll("main > [data-key-plan] li[data-system]"),
      ].filter(shown))
        out[`row ${li.getAttribute("data-system")}`] = quad(li);
      for (const [i, a] of [...document.querySelectorAll(contact)].entries())
        out[`contact ${i} ${a.getAttribute("href")}`] = quad(a);
      return out;
    },
    { contact: CONTACT_LINKS },
  );
}

/** Keys whose boxes differ by more than `px` between two stillBoxes reads. */
export function moved(
  before: Record<string, number[] | null>,
  after: Record<string, number[] | null>,
  px = 0.5,
) {
  const out: string[] = [];
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const a = before[key];
    const b = after[key];
    if (!a || !b) {
      if (a !== b)
        out.push(`${key}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
      continue;
    }
    if (a.some((v, i) => Math.abs(v - (b[i] ?? Number.NaN)) > px))
      out.push(`${key}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
  }
  return out;
}

/**
 * The layout shifts the document has had, summed, read through a buffered observer in the page, so
 * it works with scripts off too (init scripts don't run there; memory, K11's method).
 */
export function shiftsSoFar(page: Page) {
  return page.evaluate(() => {
    let sum = 0;
    const where: string[] = [];
    const observer = new PerformanceObserver(() => {});
    observer.observe({ type: "layout-shift", buffered: true });
    for (const entry of observer.takeRecords()) {
      const shift = entry as PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
        sources?: {
          node?: Node;
          previousRect: DOMRect;
          currentRect: DOMRect;
        }[];
      };
      if (shift.hadRecentInput) continue;
      sum += shift.value;
      for (const s of shift.sources ?? []) {
        const el = s.node instanceof Element ? s.node : s.node?.parentElement;
        where.push(
          `${shift.value.toFixed(5)} at ${Math.round(shift.startTime)} ms: <${el?.tagName.toLowerCase() ?? "?"} class="${el?.getAttribute("class") ?? ""}"> y ${s.previousRect.y.toFixed(1)} to ${s.currentRect.y.toFixed(1)}`,
        );
      }
    }
    observer.disconnect();
    return { sum, where };
  });
}

/** /log/n's words as served, tags out and entities decoded, squashed. */
export async function logWords(page: Page, n: number) {
  const response = await page.request.get(`/log/${n}`);
  const html = await response.text();
  return {
    status: response.status(),
    text: squash(
      html
        .replace(/<script[\s\S]*?<\/script>/g, " ")
        .replace(/<style[\s\S]*?<\/style>/g, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&#x27;|&#39;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&nbsp;|&#160;/g, " ")
        .replace(/&amp;/g, "&"),
    ),
  };
}
