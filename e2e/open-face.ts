import type { Page } from "@playwright/test";
import { restFace } from "./face";
import { pause } from "./model";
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
 * seat, its plank is no longer aboard: pass that seat. Since Hb2 (sprint 120, rule 1's change) a
 * merged plank on the pencil's seat stays aboard when the pencil is its own sprint, the feed still
 * pencilling a sprint that has merged: pass the pencil's number too.
 */
export function aboardOf(
  pencilSeat: string | null = null,
  pencilSprint: number | null = null,
) {
  return Object.entries(SEATED)
    .filter(
      ([seat, n]) =>
        n !== undefined && (seat !== pencilSeat || n === pencilSprint),
    )
    .map(([, n]) => n as number)
    .sort((a, b) => a - b);
}

/** Rule 1's cut: the planks with a face are the newest `count` aboard. */
const facedOf = (aboard: readonly number[], count: number) =>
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

// ---------------------------------------------------------------------------------------------
// Sprint 120, Hb2: the phone's door and the keyboard's walk (.crew/sprint/120/contract.md, Z1 to
// Z6; the hooks are .crew/sprint/120/interface.md's). A door is found as Hb1's is, by its href and
// its place: a link to a plank's number outside every face, the drawing, the model's layer and
// every aria-hidden ancestor. Assertion-free reads, as above.

/**
 * Rule 2's accessible name for a door to `n`: "Open N" since decision 9 (Lens on 1ec8411, WCAG
 * 2.5.3), so the shown cue, "Open" or "Open N", is an unbroken run of it. "Open sprint N" before.
 */
export const doorName = (n: number | string) => `Open ${n}`;

/**
 * Rule 2's D: the plank the closed face and the strip show where it has a face, else the newest
 * plank with one. The closed face shows the pencil while the crew works (`pencil`, the number the
 * drawing pencils), else the newest merged plank, the newest with a face. So D is the pencil where
 * rule 1 keeps its face (a merged sprint pencilled on its own seat, the merge-lag state), and the
 * newest plank with a face otherwise (the default server, and a run on an unmerged seat).
 */
const doorOf = (faced: readonly number[], pencil: number | null = null) =>
  pencil !== null && faced.includes(pencil) ? pencil : (faced.at(-1) ?? 0);

/** F2's short and landscape phone windows: the ship follows the links, and the door is the band. */
export const SHORT_PHONES = [
  [640, 460],
  [752, 460],
  [667, 375],
  [740, 360],
  [568, 320],
] as const;

/** Z2's windows from 768 to 1023. */
export const TABLETS = [
  [768, 1024],
  [792, 575],
  [800, 600],
  [820, 1180],
  [834, 1112],
  [900, 700],
  [1000, 700],
  [1023, 768],
] as const;

type Edges = { left: number; top: number; right: number; bottom: number };

/** Whether two boxes share more than `px` each way. */
export const overlaps = (a: Edges, b: Edges, px = 0.5) =>
  Math.min(a.right, b.right) - Math.max(a.left, b.left) > px &&
  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > px;

/** Whether `inner` lies inside `outer`, to `px`. */
export const inside = (inner: Edges, outer: Edges, px = 0.5) =>
  inner.left >= outer.left - px &&
  inner.top >= outer.top - px &&
  inner.right <= outer.right + px &&
  inner.bottom <= outer.bottom + px;

/** `[data-model]`'s data-pick with the mouse moved to a point: the seat the 3D's hover picks there. */
export async function hoverPick(page: Page, x: number, y: number) {
  await page.mouse.move(x, y);
  return page.evaluate(
    () =>
      document.querySelector("[data-model]")?.getAttribute("data-pick") ?? null,
  );
}

/**
 * Whether the hover picks `seat` 4 px out from a point on all four sides, so the point lies inside
 * that plank and not on its edge. Hover asks a coarse hull and a press the drawn one
 * (lib/model/stage.ts, pick), so at a plank's edge they can differ. On sprint 122's records, the
 * first grid point hover read as 0.1 at 1440 x 900, at (764, 656), opened nothing when pressed. The
 * one read as 4.0 at 1024 x 768, at (427, 603), opened 119 (CI job 156245807560). Every inside
 * point opened its own face. Ends with the mouse back on the point.
 */
export async function pickHolds(
  page: Page,
  x: number,
  y: number,
  seat: string,
) {
  for (const [dx, dy] of [
    [-4, 0],
    [4, 0],
    [0, -4],
    [0, 4],
  ] as const)
    if ((await hoverPick(page, x + dx, y + dy)) !== seat) {
      await page.mouse.move(x, y);
      return false;
    }
  await page.mouse.move(x, y);
  return true;
}

/** The nine points Z1 taps: the box's corners 4 px in, its edges' middles and its centre. */
export function ninePoints(box: Edges) {
  const xs = [box.left + 4, (box.left + box.right) / 2, box.right - 4];
  const ys = [box.top + 4, (box.top + box.bottom) / 2, box.bottom - 4];
  return ys.flatMap((y) => xs.map((x) => ({ x, y })));
}

/**
 * Every door on the page, and what Z1 and Z2 measure it against (viewport coordinates): the band,
 * the strip, the shown since line, the shown notes, the shown contact links, every other shown link
 * outside the drawing and the faces, and the shown planks' painted boxes; with the address, the
 * history's index (the Navigation API) and scrollY.
 */
export function doorsRead(page: Page) {
  return page.evaluate(
    ({ contact, strip }) => {
      const box = (el: Element) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left,
          top: r.top,
          right: r.right,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
        };
      };
      const shown = (el: Element) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({ visibilityProperty: true });
      const outside = (el: Element) =>
        !el.closest(
          '[data-open-face], [data-plan], [data-model], [aria-hidden="true"]',
        );
      const isDoor = (a: Element) =>
        /^#\d+$/.test(a.getAttribute("href") ?? "") && outside(a);
      const links = [...document.querySelectorAll("main a[href]")];
      const plan = document.querySelector("main > [data-plan]");
      const stripEl = document.querySelector(strip);
      const since = [
        ...document.querySelectorAll("main > header [data-since]"),
      ].find(shown);
      return {
        doors: links.filter(isDoor).map((a) => ({
          href: a.getAttribute("href") ?? "",
          // The name as aria-label gives it, else the link's words (its sr-only part included).
          name: (a.getAttribute("aria-label") ?? a.textContent ?? "")
            .replace(/\s+/g, " ")
            .trim(),
          shown: shown(a),
          box: box(a),
        })),
        others: links
          .filter((a) => !isDoor(a) && outside(a) && shown(a))
          .map((a) => ({ href: a.getAttribute("href") ?? "", box: box(a) })),
        band: plan && shown(plan) ? box(plan) : null,
        strip: stripEl && shown(stripEl) ? box(stripEl) : null,
        since: since ? box(since) : null,
        notes: [...document.querySelectorAll("main > header [data-notes] li")]
          .filter(shown)
          .map(box),
        contacts: [...document.querySelectorAll(contact)]
          .filter(shown)
          .map((a) => ({ href: a.getAttribute("href") ?? "", box: box(a) })),
        planks: [...(plan?.querySelectorAll("path[data-plank]") ?? [])]
          .filter((el) => el.getClientRects().length > 0)
          .map((el) => ({
            seat: el.getAttribute("data-plank") ?? "",
            sprint: el.getAttribute("data-sprint"),
            href: el.closest("a")?.getAttribute("href") ?? null,
            box: box(el),
          })),
        hash: location.hash,
        path: location.pathname,
        index:
          (
            window as Window & {
              navigation?: { currentEntry?: { index: number } };
            }
          ).navigation?.currentEntry?.index ?? Number.NaN,
        scrollY,
        width: innerWidth,
        height: innerHeight,
      };
    },
    { contact: CONTACT_LINKS, strip: STRIP },
  );
}
export type DoorsRead = Awaited<ReturnType<typeof doorsRead>>;

/** The shown doors in a read. */
export const shownDoors = (read: DoorsRead) =>
  read.doors.filter((door) => door.shown);

/** What the topmost element at each point is: the shown door's href when it is the door or in it. */
export function hitsAt(
  page: Page,
  points: readonly { x: number; y: number }[],
) {
  return page.evaluate((points) => {
    return points.map(({ x, y }) => {
      const el = document.elementFromPoint(x, y);
      const a = el?.closest("a[href]");
      return {
        x,
        y,
        href: a?.getAttribute("href") ?? null,
        what: el
          ? `<${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""} class="${el.getAttribute("class") ?? ""}">`
          : "(nothing)",
      };
    });
  }, points);
}

/**
 * Where focus is: the face it is on or in, whether it is a door (and its href), and its ring as B2.9
 * reads it (outline style and width, and any clipping ancestor that cuts it).
 */
export function activeRead(page: Page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body)
      return {
        tag: "body",
        on: null,
        in: null,
        door: null,
        href: null,
        ringed: false,
        ring: "",
        cutBy: [] as string[],
      };
    const face = el.closest("[data-open-face]");
    const href = el.getAttribute("href");
    const door =
      href !== null &&
      /^#\d+$/.test(href) &&
      !el.closest(
        '[data-open-face], [data-plan], [data-model], [aria-hidden="true"]',
      )
        ? href
        : null;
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
    // In the window, too: a ring past the viewport's edge isn't whole to the eye.
    if (
      ring.left < -0.5 ||
      ring.top < -0.5 ||
      ring.right > innerWidth + 0.5 ||
      ring.bottom > innerHeight + 0.5
    )
      cutBy.push("the window's edge");
    return {
      tag: el.tagName.toLowerCase(),
      on: el.matches("[data-open-face]")
        ? el.getAttribute("data-open-face")
        : null,
      in: face?.getAttribute("data-open-face") ?? null,
      door,
      href,
      ringed: style.outlineStyle !== "none" && width >= 2,
      ring: `${style.outlineStyle} ${width}px`,
      cutBy,
    };
  });
}

/**
 * With script (the chunk's path): records every scroll event's scrollY from now, with the value it
 * started from, so a check can tell a page that never moved from one that jumped and came back.
 */
export function watchScroll(page: Page) {
  return page.evaluate(() => {
    const w = window as Window & {
      __zScroll?: { from: number; seen: number[] };
      __zScrollOn?: boolean;
    };
    w.__zScroll = { from: scrollY, seen: [] };
    if (!w.__zScrollOn) {
      addEventListener("scroll", () => w.__zScroll?.seen.push(scrollY), {
        passive: true,
      });
      w.__zScrollOn = true;
    }
  });
}

/** What watchScroll saw: the start, every scroll event's scrollY, and scrollY now. */
export function scrollSeen(page: Page) {
  return page.evaluate(() => {
    const w = window as Window & {
      __zScroll?: { from: number; seen: number[] };
    };
    return {
      from: w.__zScroll?.from ?? Number.NaN,
      seen: w.__zScroll?.seen ?? [],
      now: scrollY,
    };
  });
}

/** Scroll events that read other than the start, or an end that does, past 0.5 px. */
export const scrollMoves = (seen: Awaited<ReturnType<typeof scrollSeen>>) =>
  [...seen.seen, seen.now].filter((y) => Math.abs(y - seen.from) > 0.5);

/**
 * With script: times a face's showing from the next `type` event (captured on the window), every
 * frame for 2 s; `faceShown` reads the delay. Face `n` or, with none given, any face that wasn't
 * shown when the event came.
 */
export function watchFace(
  page: Page,
  type: "pointerup" | "keydown" | "click",
  n?: number,
) {
  return page.evaluate(
    ({ type, n }) => {
      const w = window as Window & {
        __zFace?: { at: number; shown: number; n: string | null };
      };
      w.__zFace = { at: Number.NaN, shown: Number.NaN, n: null };
      addEventListener(
        type,
        () => {
          const open = w.__zFace;
          if (!open) return;
          open.at = performance.now();
          const before = new Set(
            [...document.querySelectorAll("[data-open-face]")]
              .filter((f) => f.checkVisibility())
              .map((f) => f.getAttribute("data-open-face")),
          );
          const frame = () => {
            const face = [
              ...document.querySelectorAll("[data-open-face]"),
            ].find(
              (f) =>
                f.checkVisibility() &&
                (n === null
                  ? !before.has(f.getAttribute("data-open-face"))
                  : f.getAttribute("data-open-face") === String(n)),
            );
            if (face) {
              open.shown = performance.now();
              open.n = face.getAttribute("data-open-face");
            } else if (performance.now() - open.at < 2000)
              requestAnimationFrame(frame);
          };
          frame();
        },
        { capture: true, once: true },
      );
    },
    { type, n: n ?? null },
  );
}

/** The delay watchFace measured, ms (NaN if the face never showed), and the face it saw. */
export function faceShown(page: Page) {
  return page.evaluate(() => {
    const w = window as Window & {
      __zFace?: { at: number; shown: number; n: string | null };
    };
    return {
      delay: (w.__zFace?.shown ?? Number.NaN) - (w.__zFace?.at ?? Number.NaN),
      n: w.__zFace?.n ?? null,
    };
  });
}

/** The pencil the page draws (its seat and number), and rule 1's planks with a face by the oracle. */
export async function facedHere(page: Page) {
  const pencil = await page.evaluate(() => {
    const path = document.querySelector("main > [data-plan] path[data-pencil]");
    return {
      seat: path?.getAttribute("data-plank") ?? null,
      n: path?.getAttribute("data-sprint") ?? null,
    };
  });
  const aboard = aboardOf(
    pencil.seat,
    pencil.n === null ? null : Number(pencil.n),
  );
  const faced = facedOf(aboard, (await openRead(page)).faces.length);
  return {
    faced,
    d: doorOf(faced, pencil.n === null ? null : Number(pencil.n)),
  };
}

/**
 * The shown door's cue as a visitor sees it (decision 9): the words of its text nodes whose element
 * is painted (opacity above 0 up the tree, a box over 1 px, visible), then the quoted strings of a
 * shown ::before or ::after's `content` before its alt text (forge/120 draws "Open D" during a run
 * as the door's ::after); with the door's name as `doorsRead` reads it.
 */
export function cueRead(page: Page) {
  return page.evaluate(() => {
    const door = [...document.querySelectorAll("main a[href]")].find(
      (a) =>
        /^#\d+$/.test(a.getAttribute("href") ?? "") &&
        a.getClientRects().length > 0 &&
        !a.closest(
          '[data-open-face], [data-plan], [data-model], [aria-hidden="true"]',
        ),
    );
    if (!door) return null;
    const opacity = (el: Element | null) => {
      let o = 1;
      for (let a = el; a; a = a.parentElement)
        o *= Number(getComputedStyle(a).opacity);
      return o;
    };
    let text = "";
    const walker = document.createTreeWalker(door, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (
        r.width > 1 &&
        r.height > 1 &&
        opacity(el) > 0.01 &&
        el.checkVisibility({ visibilityProperty: true })
      )
        text += node.textContent ?? "";
    }
    for (const pseudo of ["::before", "::after"]) {
      const cs = getComputedStyle(door, pseudo);
      if (cs.content === "none" || cs.content === "normal") continue;
      if (Number(cs.opacity) * opacity(door) <= 0.01) continue;
      const own = cs.content.split(" / ")[0] ?? "";
      text += [...own.matchAll(/"((?:[^"\\]|\\.)*)"/g)]
        .map((m) => m[1] ?? "")
        .join("");
    }
    return {
      cue: text.replace(/\s+/g, " ").trim(),
      name: (door.getAttribute("aria-label") ?? door.textContent ?? "")
        .replace(/\s+/g, " ")
        .trim(),
    };
  });
}

// ---------------------------------------------------------------------------------------------
// X1's and X4's shared reads (moved from e2e/laid-open.spec.ts in sprint 127, with every-face.spec.ts)

/** A fresh document at `/#hash` (a same-document jump isn't a landing: memory, sprint 81). */
export async function land(page: Page, hash: string, base = "") {
  await page.goto("about:blank");
  await page.goto(`${base}/#${hash}`);
  return openRead(page);
}

/**
 * The page after a fragment jump to `#hash` in the document shown (`/`): no frame is awaited, so it
 * works with scripts off, where a frame inside evaluate never comes.
 */
export async function hashRead(page: Page, hash: string) {
  await page.evaluate((h) => {
    location.hash = h;
  }, hash);
  await pause(100);
  return openRead(page);
}

/** Opens face `n` in the shown document, as a step or a press would: a fragment jump, one frame on. */
export async function jump(page: Page, n: number | string, framed = true) {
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
export function faceProblems(
  read: OpenRead,
  n: number,
  faced: readonly number[],
) {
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
export function facedOn(read: OpenRead, aboard: readonly number[]) {
  return facedOf(aboard, read.faces.length);
}

/** The face's box, the band's and the strip's (page coordinates), and its controls (viewport). */
export function placeRead(page: Page, n: number) {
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
