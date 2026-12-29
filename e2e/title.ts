import type { Page } from "@playwright/test";
import { HEIGHTS } from "./first-screen";

// Sprint 132, Va: the title (.crew/sprint/132/contract.md, VA1 to VA10). The words' oracle is
// e2e/face.ts's titleFor, from the contract's rule; this file holds the contract's table of forms
// and the page's reads, which assert nothing. Forge's hooks (Atlas, relayed): one
// `main > header p[data-title="rest"|"live"]`, class title-line, in .title-sky between the notes
// and the strip, holding `span[data-title-n].title-n` (N) and `span.title-close` ("The keel is
// his.").

export const TITLE = "main [data-title]";
/** The title shows from this width; below it, it is display: none and not read. */
export const TITLE_FROM = 768;

export type TitleForm = "wide" | "column" | "split" | "none";

/** The contract's table: each HEIGHTS row from 768 by the band's form. */
const FORM_ROWS: Record<TitleForm, readonly (readonly [number, number])[]> = {
  wide: [
    [1920, 1080],
    [1440, 900],
    [1280, 800],
  ],
  column: [
    [1536, 715],
    [1440, 700],
    [1366, 625],
    [1366, 595],
    [1280, 680],
  ],
  split: [
    [1920, 950],
    [1512, 865],
    [1470, 840],
    [1440, 790],
    [1180, 740],
    [1024, 768],
    [1024, 640],
  ],
  none: [
    [792, 575],
    [768, 1024],
  ],
};

/** The table's form for a window. */
export function formAt(width: number, height: number): TitleForm | null {
  for (const [form, rows] of Object.entries(FORM_ROWS))
    if (rows.some(([w, h]) => w === width && h === height))
      return form as TitleForm;
  return null;
}

/** The size by form (VA3), and the line count (VA4). */
export const FORM_SIZE: Record<TitleForm, number> = {
  wide: 48,
  column: 40,
  split: 40,
  none: 32,
};
export const FORM_LINES: Record<TitleForm, number> = {
  wide: 1,
  column: 2,
  split: 1,
  none: 1,
};

/** Every HEIGHTS row from 768 (17), and every phone row below it. */
export const TITLE_ROWS = HEIGHTS.filter(([w]) => w >= TITLE_FROM).map(
  ([w, h]) => [w, h] as const,
);
export const PHONE_ROWS = HEIGHTS.filter(([w]) => w < TITLE_FROM).map(
  ([w, h]) => [w, h] as const,
);

/** The canvas's four windows, one a form. */
export const CANVAS_WINDOWS = [
  [1440, 900],
  [1366, 625],
  [1024, 768],
  [768, 1024],
] as const;

/** The words the strip and the face must never carry (VA6). */
export const TITLE_WORDS = ["laid plank", "drawing plank", "The keel is his"];

/**
 * The title as served and laid out: how many in main and in the document, its tag, state, squashed
 * text and number; whether it shows; its place (in main > header, after [data-notes], before the
 * strip, under an aria-hidden ancestor, in or under a live region, any aria-* or role on it, any
 * link or Tab stop in it); its computed family, weight and size beside the h1's; its box; its laid
 * out lines (each character's box grouped by its line); the box round N (each side's border and
 * colour, the box, the digits' ink box); and the strip's and the face's words.
 */
export function titleRead(page: Page) {
  return page.evaluate((selector) => {
    const squash = (s: string | null | undefined) =>
      (s ?? "").replace(/\s+/g, " ").trim();
    const box = (r: DOMRect) => ({
      left: r.left,
      top: r.top,
      right: r.right,
      bottom: r.bottom,
    });
    const all = [...document.querySelectorAll(selector)];
    const inMain = all.filter((el) => el.closest("main"));
    const el = inMain[0] ?? null;
    if (!el)
      return {
        count: 0,
        documentCount: all.length,
        title: null,
      };
    const style = getComputedStyle(el);
    const h1 = document.querySelector("main h1");
    const shown =
      el.getClientRects().length > 0 &&
      el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    // Each character's box, in document order, grouped by its line: a character starts a new line
    // when its box's top lies half the font size or more below the line's first character's. The
    // display face's box (ascent and descent, 1.19 em) is taller than the line's pitch, so two
    // lines' boxes overlap and a "wholly below" rule never splits them (Forge's read on 4d9586d).
    const half = Number.parseFloat(style.fontSize) / 2;
    const lines: { text: string; top: number; bottom: number }[] = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent ?? "";
      for (let i = 0; i < text.length; i++) {
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = [...range.getClientRects()].find((c) => c.width > 0);
        const last = lines.at(-1);
        if (!r) {
          if (last) last.text += text[i];
          continue;
        }
        if (!last || r.top >= last.top + half)
          lines.push({ text: text[i] ?? "", top: r.top, bottom: r.bottom });
        else {
          last.text += text[i];
          last.bottom = Math.max(last.bottom, r.bottom);
        }
      }
    }
    const nEl = el.querySelector("[data-title-n]");
    const nStyle = nEl ? getComputedStyle(nEl) : null;
    const side = (s: CSSStyleDeclaration, k: string) => ({
      style: s.getPropertyValue(`border-${k}-style`),
      width: Number.parseFloat(s.getPropertyValue(`border-${k}-width`)),
      color: s.getPropertyValue(`border-${k}-color`),
    });
    // The digits' ink, not their font box (which stands past a box drawn 0.08 em round the
    // figures): the text's run measured in its own font (actualBoundingBox*), set on its baseline,
    // which is the range's top plus the font's ascent (Forge's read on 4d9586d).
    let digits: ReturnType<typeof box> | null = null;
    if (nEl && nStyle) {
      const range = document.createRange();
      range.selectNodeContents(nEl);
      const r = [...range.getClientRects()].filter((c) => c.width > 0);
      const ctx = document.createElement("canvas").getContext("2d");
      const first = r[0];
      if (ctx && first) {
        // From the longhands: the shorthand reads "" where a longhand (font-variant-numeric) can't
        // serialize into it, and canvas then measures in 10px sans-serif (Forge's read).
        ctx.font = `${nStyle.fontStyle} ${nStyle.fontWeight} ${nStyle.fontSize} ${nStyle.fontFamily}`;
        const m = ctx.measureText((nEl.textContent ?? "").trim());
        const baseline = first.top + m.fontBoundingBoxAscent;
        digits = {
          left: first.left - m.actualBoundingBoxLeft,
          top: baseline - m.actualBoundingBoxAscent,
          right: first.left + m.actualBoundingBoxRight,
          bottom: baseline + m.actualBoundingBoxDescent,
        };
      }
    }
    // N's box's inner edge: its border box less each side's border.
    const inner = (() => {
      if (!nEl || !nStyle) return null;
      const b = nEl.getBoundingClientRect();
      const w = (k: string) =>
        Number.parseFloat(nStyle.getPropertyValue(`border-${k}-width`)) || 0;
      return {
        left: b.left + w("left"),
        top: b.top + w("top"),
        right: b.right - w("right"),
        bottom: b.bottom - w("bottom"),
      };
    })();
    const header = document.querySelector("main > header");
    const notes = document.querySelector("main > header [data-notes]");
    const strip = document.querySelector("main [data-plank-strip]");
    const follows = (a: Element | null, b: Element | null) =>
      a && b
        ? Boolean(
            a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING,
          )
        : null;
    const ariaOn = [...el.attributes]
      .map((a) => a.name)
      .filter((n) => n.startsWith("aria-") || n === "role");
    const live = el.closest(
      "[aria-live], [role=status], [role=alert], [role=log], [role=marquee], [role=timer]",
    );
    const face = document.querySelector("main > [data-plan] [data-plank-face]");
    return {
      count: inMain.length,
      documentCount: all.length,
      title: {
        tag: el.tagName.toLowerCase(),
        state: el.getAttribute("data-title"),
        text: squash(el.textContent),
        n: nEl ? squash(nEl.textContent) : null,
        nCount: el.querySelectorAll("[data-title-n]").length,
        display: style.display,
        shown,
        inHeader: header?.contains(el) ?? false,
        afterNotes: follows(notes, el),
        beforeStrip: follows(el, strip),
        hiddenAncestor: el.closest('[aria-hidden="true"]') !== null,
        liveRegion: live === null ? null : live.outerHTML.slice(0, 120),
        ariaOn,
        stops: el.querySelectorAll(
          "a, button, input, select, textarea, [tabindex]",
        ).length,
        family: style.fontFamily,
        h1Family: h1 ? getComputedStyle(h1).fontFamily : null,
        weight: style.fontWeight,
        size: Number.parseFloat(style.fontSize),
        color: style.color,
        box: box(el.getBoundingClientRect()),
        lines: lines.map((l) => ({ ...l, text: squash(l.text) })),
        numberBox: nEl
          ? {
              box: box(nEl.getBoundingClientRect()),
              inner,
              digits,
              sides: nStyle
                ? ["top", "right", "bottom", "left"].map((k) => side(nStyle, k))
                : [],
              hull: nEl.matches("[data-n], .plan-plank"),
            }
          : null,
        faceN: face?.getAttribute("data-plank-n") ?? null,
        faceNumbers: document.querySelectorAll("[data-face-n]").length,
        stripText: squash(strip?.textContent),
        faceText: squash(face?.textContent),
      },
    };
  }, TITLE);
}

export type TitleRead = Awaited<ReturnType<typeof titleRead>>;

/** The page's --foreground and --muted as the title computes them, and the page's background. */
export function inkTokens(page: Page) {
  return page.evaluate((selector) => {
    const host = document.querySelector(selector) ?? document.body;
    const probe = document.createElement("span");
    host.append(probe);
    const of = (v: string) => {
      probe.style.color = `var(${v})`;
      return getComputedStyle(probe).color;
    };
    const tokens = { foreground: of("--foreground"), muted: of("--muted") };
    probe.style.color = "";
    probe.style.backgroundColor = "var(--background)";
    const background = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return { ...tokens, background };
  }, TITLE);
}

/** The hull's distinct boxed numbers (X7's read). */
export function boxedNumbers(page: Page) {
  return page.evaluate(() => [
    ...new Set(
      [...document.querySelectorAll("main > [data-plan] [data-boxed]")].map(
        (el) => (el.textContent ?? "").trim(),
      ),
    ),
  ]);
}

/**
 * The title's markup as a visitor's browser holds it, comments aside (React's text separators): its
 * elements with their attributes in name order and its text as written, so the server's render and
 * the chunk's swap compare as markup, whatever wrote them. Null without a title.
 */
export function titleMarkup(page: Page) {
  return page.evaluate((selector) => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const write = (node: Node): string => {
      if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
      if (!(node instanceof Element)) return "";
      const attrs = [...node.attributes]
        .map((a) => `${a.name}="${a.value}"`)
        .sort()
        .join(" ");
      const tag = node.tagName.toLowerCase();
      return `<${tag}${attrs ? ` ${attrs}` : ""}>${[...node.childNodes].map(write).join("")}</${tag}>`;
    };
    return write(el);
  }, TITLE);
}

type ShiftEntry = PerformanceEntry & { value: number; hadRecentInput: boolean };

/**
 * Starts counting layout shifts on the page from now: the buffer drained, then each shift without
 * recent input summed in the observer's callback, as e2e/webgl.ts's __cls is. A shift is delivered
 * to the callback a task after it happens, which empties the observer's buffer, so a sum read only
 * by `takeRecords()` later is always 0 (Lens on e7b597b).
 */
export const shiftsFrom = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as {
      __vaShifts?: PerformanceObserver;
      __vaShift?: number;
    };
    w.__vaShifts?.disconnect();
    w.__vaShift = 0;
    const observer = new PerformanceObserver((list) => {
      for (const e of list.getEntries() as ShiftEntry[])
        if (!e.hadRecentInput) w.__vaShift = (w.__vaShift ?? 0) + e.value;
    });
    observer.observe({ type: "layout-shift", buffered: true });
    observer.takeRecords();
    w.__vaShifts = observer;
  });

/** The layout shift since `shiftsFrom` (or the last read): the callback's sum and any still pending, reset. */
export const shiftsSince = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as {
      __vaShifts?: PerformanceObserver;
      __vaShift?: number;
    };
    let sum = w.__vaShift ?? 0;
    for (const e of (w.__vaShifts?.takeRecords() ?? []) as ShiftEntry[])
      if (!e.hadRecentInput) sum += e.value;
    w.__vaShift = 0;
    return sum;
  });

/** The band's form as the page computes it (FS3's --band-form on .plan-wide), or null below 1024. */
export const bandForm = (page: Page) =>
  page.evaluate(() => {
    const wide = document.querySelector("main > [data-plan] > .plan-wide");
    return wide
      ? getComputedStyle(wide).getPropertyValue("--band-form").trim() || null
      : null;
  });
