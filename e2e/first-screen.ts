import type { Page } from "@playwright/test";
import { profile } from "../content/profile";
import { bioParts, type Retro } from "./retros";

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

/**
 * How the merged sprints were approved, by e2e/retros.ts's rule (the Log's Approved column): N the
 * merged retros, G those on the checks alone (Gate), O those on his own call (Owner).
 */
export const approvals = (retros: readonly Pick<Retro, "ownersCall">[]) => {
  const owner = retros.filter((retro) => retro.ownersCall).length;
  return { merged: retros.length, checks: retros.length - owner, owner };
};

/**
 * U4's count line, word for word, in the keel's terms since Jb (.crew/sprint/97/contract.md, call
 * 1): "N sprints merged by AI agents Ruslan directs: G on the checks alone, O on his own call."
 */
export const countLine = (retros: readonly Pick<Retro, "ownersCall">[]) => {
  const { merged, checks, owner } = approvals(retros);
  return `${merged} sprints merged by AI agents Ruslan directs: ${checks} on the checks alone, ${owner} on his own call.`;
};

/** The count line where the foot's column can't hold it whole, from 1024 (call 1, "The fold"). */
export const foldedLine = (retros: readonly Pick<Retro, "ownersCall">[]) => {
  const { merged, owner } = approvals(retros);
  return `${merged} sprints merged by AI agents Ruslan directs: ${owner} on his own call.`;
};

/** The pinned windows from 1024 where the count line folds (the contract's measure: 478 px). */
export const FOLDED = [[1024, 768]] as const;

const NONE = "—";

/** "A", "A and B", "A, B and C". */
const joined = (names: readonly string[]) =>
  names.length < 2
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/** A goal as the lead line sets it: its own words, with a full stop unless it ends in one. */
const stopped = (goal: string) => (/[.!?]$/.test(goal) ? goal : `${goal}.`);

/**
 * K3's lead line in plain words (.crew/sprint/97/contract.md, call 2), built from the revision
 * table's first row as e2e/live-layer.ts's layerFor gives it (rev, description, drawn, checked,
 * tested, approved): the newest merged row when down, the pencil row in live and open. The names
 * are Drawn's, then Lens, then Probe, "—" dropped; a pencil row with no goal reads "In progress".
 */
export function leadWords(
  home: "down" | "live" | "open",
  row: readonly string[],
) {
  const [rev = "", description = "", drawn = NONE, checked = NONE] = row;
  const [, , , , tested = NONE, approved = NONE] = row;
  const names = [drawn, checked, tested].flatMap((cell) =>
    cell === NONE ? [] : cell.split(", "),
  );
  const down = home === "down";
  const goal =
    down || description !== "In progress" ? stopped(description) : null;
  const head = `${down ? "Newest" : "In progress"}, ${rev}`;
  const approval = down
    ? approved === "Owner"
      ? "merged on his own call."
      : "merged on the checks alone."
    : home === "open" && approved === "Waiting for owner"
      ? "waiting for his call."
      : "";
  const by =
    names.length > 0 ? `By ${joined(names)}${down ? "" : " so far"}` : "";
  const clause = by
    ? `${by}${approval ? `; ${approval}` : "."}`
    : approval
      ? `${approval.charAt(0).toUpperCase()}${approval.slice(1)}`
      : "";
  const text = [
    goal ? `${head}: ${goal}` : `${head}.`,
    clause,
    home === "live" ? "drawing now" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return { text, head, goal, names, by, approval, clause };
}

/**
 * B4.22's lead parts in order since Jb: the head, the goal, the names clause and the approval
 * words, from the same first row; the rest line alone while resting.
 */
export const leadParts = (home: string, row: readonly string[], rest = "") => {
  if (home === "resting") return [rest || "(no rest line)"];
  const words = leadWords(home as "down" | "live" | "open", row);
  // With no names the approval opens the clause, capitalised: the clause stands for both.
  const said = words.by ? [words.by, words.approval] : [words.clause];
  return [words.head, words.goal ?? "", ...said].filter(Boolean);
};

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
 * U15's heights, recorded on the sprint's base (ffb230b, the default server, WebGL refused, the
 * foot's lead line set to one word so a merge's goal moves nothing): each pinned window's sky
 * (main > header), band ([data-plan]) and foot ([data-foot-record]) heights, px. Sprint 96 (Ja,
 * .crew/sprint/96/decisions.md, Probe's bare run): the notes under the lead and on phones grow the
 * sky, and from 1024 to 1279 and at 1440 x 900 and 1366 x 595 take from the band, so those rows
 * are re-read by W11 (phone-window.spec.ts) on forge/96 at 0d7c4e1; every other row is main's.
 * Sprint 97 (Jb, .crew/sprint/97/decisions.md, Probe's bare run): the count line's new clauses wrap
 * it one line more on seven phones, so their foot is re-read on forge/97 at 247b842 (430 x 746,
 * 412 x 780, 393 x 659, 390 x 844, 390 x 664 and 375 x 548 from 39 to 58.5, 320 x 568 from 58.5
 * to 78); sky and band hold at every window, and the foot from 1024 (K2 reads it as served).
 * Sprint 101 (Ea, .crew/sprint/100/first-contract.md, E5 and E6): below 1024 the crew line grows the
 * sky 24 px and the strip is the profile alone, --narrow-w up to 380 px, so every row below 1024 is
 * re-read by W11 on forge/101 at a3b98df with pixel/101's 768347b (.crew/sprint/101/decisions.md);
 * from 1024 every row is main's. The phones' band is re-read on forge/101-fix at 05a8899: since
 * afeda7f (C9's grid clears the control row) [data-plan]'s box starts 0.105128 --narrow-w - 2 px
 * lower and the drawing's top margin pulls it back as much, so the box is that much shorter (37.95
 * px at 380, 37.4 at 375, 35.8 at 360, 31.6 at 320) while the drawing and the foot stay within
 * 0.02 px (Probe's read with the old margins put back gives 146.1, 144.5 and 139.4 again). Since
 * Iris's M4 (ac4c775) the phone's led-out number hangs under the station figures at every phone
 * width (plan-deep: .crew/sprint/101/interface.md; decisions.md, 6), and the strip grows at
 * its foot to hold it, so the band is re-read on the sprint branch at b0bb1df: 6.4 px taller from
 * 390 to 430, 6.3 at 375 and 5.9 at 360, and at 320 x 568 11.0 shorter than where 660d163 sank it
 * alone. The band's foot stays in the window at 390 x 664 (659.9). Sky and foot hold at every
 * window.
 * Sprint 124 (La, .crew/sprint/124/contract.md, settlement 3): fit 1 opens to every height from
 * 1280, so at 1440 x 900 the title block takes the compact form production already shows at
 * 1440 x 899 and the band takes the sky's 129.9 px: that row is re-read by W11 on the sprint
 * branch at d60d093 (Forge's last product commit, ee52bf6's tree), sky 315.2 and band 438.9, the
 * foot holding at 57.9; every other row holds to 0.5 px.
 */
export const HEIGHTS = [
  [1920, 1080, 315.4, 618.6, 58],
  [1920, 950, 315.4, 488.6, 58],
  [1536, 715, 264.9, 310.9, 51.2],
  [1512, 865, 306, 414.3, 56.7],
  [1470, 840, 299.2, 397.1, 55.8],
  [1440, 900, 315.2, 438.9, 57.9],
  [1440, 790, 285.5, 362.6, 53.9],
  [1440, 700, 260.8, 300.6, 50.7],
  [1366, 625, 239.3, 249.7, 48],
  [1366, 595, 235.6, 223.4, 48],
  [1280, 800, 286.3, 371.4, 54.3],
  [1280, 680, 273.7, 268.4, 49.9],
  [1180, 740, 315.3, 282.8, 53.9],
  [1024, 768, 385.2, 241.3, 53.5],
  [1024, 640, 240.5, 258, 53.5],
  [792, 575, 290.9, 229, 39],
  [768, 1024, 419.3, 223.8, 39],
  [430, 746, 426.4, 114.6, 58.5],
  [412, 780, 426.4, 114.6, 58.5],
  [393, 659, 445.3, 114.6, 58.5],
  [390, 844, 445.3, 114.6, 58.5],
  [390, 664, 445.3, 114.6, 58.5],
  [375, 548, 319.4, 113.3, 58.5],
  [360, 560, 319.4, 109.5, 58.5],
  [320, 568, 435, 99.3, 78],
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
