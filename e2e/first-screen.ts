import type { Page } from "@playwright/test";
import { profile } from "../content/profile";
import { bioParts } from "./retros";

// B1.1's reads (.crew/sprint/22/contract.md), moved here from sheet.spec.ts unchanged so B4.22
// (.crew/sprint/34/contract.md) holds the same first screen on the feed's fixtures.

const REVISIONS = 'section[aria-labelledby="revisions"]';
const [BIO_1 = "", BIO_2 = ""] = bioParts(profile.bio);
const TITLE_BIO = `${BIO_1} ${BIO_2}`;

export type Box = { left: number; top: number; right: number; bottom: number };

/** The title block's parts and the revision rows, each with its box. */
export function firstScreen(page: Page) {
  return page.evaluate(
    ({ texts, links, revisions }) => {
      const squashed = (el: Element) =>
        (el.textContent ?? "").replace(/\s+/g, " ").trim();
      const header = document.querySelector("main > header");
      // The deepest element in the title block that holds the whole phrase.
      const holding = (phrase: string) =>
        [...(header?.querySelectorAll("*") ?? [])]
          .filter((el) => squashed(el).includes(phrase))
          .at(-1) ?? null;
      const box = (el: Element | null) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      };
      return {
        viewport: {
          width: document.documentElement.clientWidth,
          height: innerHeight,
        },
        items: [
          { what: "the h1", box: box(header?.querySelector("h1") ?? null) },
          ...texts.map((text) => ({
            what: `"${text.slice(0, 40)}"`,
            box: box(holding(text)),
          })),
          ...links.map((href) => ({
            what: `the title block's link to ${href}`,
            box: box(header?.querySelector(`a[href="${href}"]`) ?? null),
          })),
        ],
        rows: [...document.querySelectorAll(`${revisions} table tbody tr`)].map(
          (tr, i) => ({ what: `revision row ${i + 1}`, box: box(tr) }),
        ),
      };
    },
    {
      texts: [profile.headline, TITLE_BIO],
      links: profile.links.map((link) => link.href),
      revisions: REVISIONS,
    },
  );
}

/** The h1's font size, and every other shown element's with text of its own. */
export function textSizes(page: Page) {
  return page.evaluate(() => {
    const h1 = document.querySelector("h1");
    const others = [...document.body.querySelectorAll("*")]
      .filter(
        (el) =>
          el !== h1 &&
          !h1?.contains(el) &&
          el.getClientRects().length > 0 &&
          [...el.childNodes].some(
            (node) =>
              node.nodeType === Node.TEXT_NODE &&
              (node.textContent ?? "").trim() !== "",
          ),
      )
      .map((el) => ({
        el: `<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 30)}"`,
        size: Number.parseFloat(getComputedStyle(el).fontSize),
      }));
    return {
      h1: h1 ? Number.parseFloat(getComputedStyle(h1).fontSize) : 0,
      others,
    };
  });
}

/** B1.1's rule: wholly inside the viewport, to half a pixel. */
export const insideViewport = (
  b: Box | null,
  viewport: { width: number; height: number },
) =>
  b !== null &&
  b.left >= -0.5 &&
  b.top >= -0.5 &&
  b.right <= viewport.width + 0.5 &&
  b.bottom <= viewport.height + 0.5;

// Sprint 92, Ua (.crew/sprint/91/first-contract.md, U1 to U4): the name first, the key plan beside
// it, the drawing a strip, and the crew's record one line at the foot. The reads above stay as they
// were; these read the new places for the kept checks Ua rewrites, assertion-free.

/** The foot's record (U4): one element, server-rendered. */
export const FOOT_RECORD = "[data-foot-record]";

/** U4's count line, word for word: N is the Log's count, the merged retros (MERGED.length). */
export const countLine = (n: number) =>
  `${n} sprints merged by AI agents Ruslan directs.`;

/**
 * U3's pinned windows: every window a first-window check or the trials pin (lib/trials.ts's PINS,
 * e2e/'s grep and Iris's list in .crew/sprint/91/direction-iris.md, "Windows"), from 1920 x 1080 to
 * 375 x 548, and 320 x 568. H10 holds its own run from 1380 to 1439 at 900 tall.
 */
export const PINNED = [
  [1920, 1080],
  [1920, 950],
  [1536, 715],
  [1512, 865],
  [1470, 840],
  [1440, 900],
  [1440, 790],
  [1440, 700],
  [1366, 625],
  [1366, 595],
  [1280, 800],
  [1280, 680],
  [1180, 740],
  [1024, 768],
  [1024, 640],
  [792, 575],
  [768, 1024],
  [430, 746],
  [412, 780],
  [393, 659],
  [390, 844],
  [390, 664],
  [375, 548],
  [360, 560],
  [320, 568],
] as const;

/**
 * The foot's record as the page stands: how many there are, its box and text, the deepest element in
 * it holding `count` (its count line), its links to /log and all its links, and the deepest element
 * in it holding every part of `lead` in that order (its lead revision line), each with its box.
 */
export function footRecord(
  page: Page,
  count: string,
  lead: readonly string[] = [],
) {
  return page.evaluate(
    ({ selector, count, lead }) => {
      const squashed = (el: Element) =>
        (el.textContent ?? "").replace(/\s+/g, " ").trim();
      const box = (el: Element | null | undefined) => {
        if (!el || el.getClientRects().length === 0) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      };
      const record = document.querySelector(selector);
      const all = record ? [record, ...record.querySelectorAll("*")] : [];
      // Document order puts a descendant after its ancestor, so the last match is the deepest.
      const deepest = (holds: (text: string) => boolean) =>
        all.filter((el) => holds(squashed(el))).at(-1) ?? null;
      const inOrder = (text: string) => {
        let from = 0;
        for (const part of lead) {
          const at = text.indexOf(part, from);
          if (at < 0) return false;
          from = at + part.length;
        }
        return true;
      };
      const countEl = deepest((text) => text.includes(count));
      const leadEl = lead.length > 0 ? deepest(inOrder) : null;
      return {
        viewport: {
          width: document.documentElement.clientWidth,
          height: innerHeight,
        },
        records: document.querySelectorAll(selector).length,
        box: box(record),
        text: record ? squashed(record) : "",
        count: countEl ? { box: box(countEl), text: squashed(countEl) } : null,
        logLinks: [...(record?.querySelectorAll('a[href="/log"]') ?? [])].map(
          (a) => ({ text: squashed(a), box: box(a) }),
        ),
        links: [...(record?.querySelectorAll("a[href]") ?? [])].map((a) =>
          a.getAttribute("href"),
        ),
        lead: leadEl ? { box: box(leadEl), text: squashed(leadEl) } : null,
      };
    },
    { selector: FOOT_RECORD, count, lead },
  );
}

/**
 * U1's read: the h1's box and font size, [data-key-plan]'s and [data-plan]'s boxes, and every shown
 * text in main (an element with text of its own, outside the h1) with its box and whether it comes
 * before the h1 in the document.
 */
export function nameFirst(page: Page) {
  return page.evaluate(() => {
    const box = (el: Element | null) => {
      if (!el || el.getClientRects().length === 0) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    };
    const h1 = document.querySelector("main > header h1");
    // Text a visitor meets: rendered, visible, and read aloud. The drawing is aria-hidden and stays
    // main's first child (the 3D layer mounts on it as its next sibling), so its lettering comes
    // before the h1 in the document but is never read before it; on screen it sits below the sky,
    // which the box clause holds.
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
      !el.closest('script, style, template, .sr-only, [aria-hidden="true"]');
    const texts = [...document.querySelectorAll("main *")]
      .filter(
        (el) =>
          el !== h1 &&
          !h1?.contains(el) &&
          shown(el) &&
          [...el.childNodes].some(
            (node) =>
              node.nodeType === Node.TEXT_NODE &&
              (node.textContent ?? "").trim() !== "",
          ),
      )
      .map((el) => ({
        what: `<${el.tagName.toLowerCase()}> "${(el.textContent ?? "").trim().slice(0, 30)}"`,
        box: box(el),
        // The h1 follows it: it comes first in the document.
        beforeH1: Boolean(
          h1 &&
            el.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      }));
    return {
      viewport: { width: innerWidth, height: innerHeight },
      h1: box(h1),
      size: h1 ? Number.parseFloat(getComputedStyle(h1).fontSize) : 0,
      keyPlan: box(document.querySelector("[data-key-plan]")),
      plan: box(document.querySelector("[data-plan]")),
      texts,
    };
  });
}
