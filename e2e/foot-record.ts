import type { Page } from "@playwright/test";

// Jb's reads (.crew/sprint/97/contract.md, K1 to K9), assertion-free. The words come from the oracle
// in e2e/first-screen.ts (countLine, foldedLine, leadWords); these read what the page shows of them.

/**
 * The text a visitor sees in `selector`, and how it lies: each text node's ranges cut by the box of
 * every ancestor that clips it (overflow other than visible, the `clip` property, an inset
 * clip-path), so a visually hidden span (the sr-only clip) shows nothing while it stays in the
 * accessibility tree, as innerText can't tell. Also the lines its shown text takes (rects grouped by
 * their middles, 4 px apart), and every text node outside an element holding `exempt` whose ranges
 * aren't wholly painted. Works with scripts off: only page.evaluate.
 */
export function paintedText(page: Page, selector: string, exempt = "") {
  return page.evaluate(
    ({ selector, exempt }) => {
      const root = document.querySelector(selector);
      if (!root)
        return { found: false, text: "", lines: 0, clipped: [], exempt: null };
      const squashed = (s: string) => s.replace(/\s+/g, " ").trim();
      type R = { left: number; top: number; right: number; bottom: number };
      const cut = (a: R, b: R): R => ({
        left: Math.max(a.left, b.left),
        top: Math.max(a.top, b.top),
        right: Math.min(a.right, b.right),
        bottom: Math.min(a.bottom, b.bottom),
      });
      const area = (r: R) =>
        Math.max(0, r.right - r.left) * Math.max(0, r.bottom - r.top);
      // The clip each ancestor lays on its descendants, in the viewport's coordinates.
      const clipOf = (el: Element): R | null => {
        const s = getComputedStyle(el);
        const b = el.getBoundingClientRect();
        let clip: R | null = null;
        if (s.overflowX !== "visible" || s.overflowY !== "visible") {
          const left = b.left + el.clientLeft;
          const top = b.top + el.clientTop;
          clip = {
            left: s.overflowX === "visible" ? -1e6 : left,
            top: s.overflowY === "visible" ? -1e6 : top,
            right: s.overflowX === "visible" ? 1e6 : left + el.clientWidth,
            bottom: s.overflowY === "visible" ? 1e6 : top + el.clientHeight,
          };
        }
        const rect = /rect\(([^)]*)\)/.exec(s.clip);
        if (rect && ["absolute", "fixed"].includes(s.position)) {
          const [t = 0, r = 0, bo = 0, l = 0] = (rect[1] ?? "")
            .split(/[\s,]+/)
            .map((v) => Number.parseFloat(v) || 0);
          const c = {
            left: b.left + l,
            top: b.top + t,
            right: b.left + r,
            bottom: b.top + bo,
          };
          clip = clip ? cut(clip, c) : c;
        }
        if (/inset\(\s*50%/.test(s.clipPath))
          clip = { left: 0, top: 0, right: 0, bottom: 0 };
        return clip;
      };
      const hiddenBy = (el: Element) => {
        const s = getComputedStyle(el);
        return s.visibility !== "visible" || Number(s.opacity) === 0;
      };
      const exemptEl = exempt
        ? ([root, ...root.querySelectorAll("*")]
            .filter((el) =>
              squashed(el.textContent ?? "").includes(squashed(exempt)),
            )
            .at(-1) ?? null)
        : null;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const parts: string[] = [];
      const mids: number[] = [];
      const clipped: string[] = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? "";
        const parent = node.parentElement;
        if (!parent || parent.closest("script, style, template")) continue;
        if (text.trim() === "") {
          parts.push(" ");
          continue;
        }
        const range = document.createRange();
        range.selectNodeContents(node);
        const rects = [...range.getClientRects()].filter(
          (r) => r.width > 0 && r.height > 0,
        );
        let clips: R[] = [];
        let hidden = hiddenBy(parent);
        // The page's own scroller scrolls, never clips: html and body are left out.
        for (
          let el: Element | null = parent;
          el && el !== document.body && el !== document.documentElement;
          el = el.parentElement
        ) {
          const c = clipOf(el);
          if (c) clips.push(c);
          if (el !== parent && Number(getComputedStyle(el).opacity) === 0)
            hidden = true;
        }
        if (hidden) clips = [{ left: 0, top: 0, right: 0, bottom: 0 }];
        let seen = 0;
        let whole = rects.length > 0;
        for (const r of rects) {
          const shown = clips.reduce<R>((acc, c) => cut(acc, c), r);
          const a = area(shown);
          seen += a;
          if (a < area(r) - 1) whole = false;
          if (shown.right - shown.left > 1 && shown.bottom - shown.top > 1)
            mids.push((r.top + r.bottom) / 2);
        }
        if (seen > 2) parts.push(text);
        if (
          !whole &&
          !(exemptEl && exemptEl !== root && exemptEl.contains(node))
        )
          clipped.push(squashed(text));
      }
      mids.sort((a, b) => a - b);
      const lines = mids.filter(
        (m, i) => i === 0 || m - (mids[i - 1] ?? m) > 4,
      ).length;
      return {
        found: true,
        text: squashed(parts.join("")),
        lines,
        clipped,
        // The element taken as the exempt part's own: never the root itself.
        exempt: exemptEl
          ? exemptEl === root
            ? "the root"
            : `<${exemptEl.tagName.toLowerCase()}>`
          : null,
      };
    },
    { selector, exempt },
  );
}

/** An ariaSnapshot's names and text as one squashed line, its /url lines left out. */
export const ariaText = (snapshot: string) =>
  snapshot
    .split("\n")
    .filter((line) => !/^\s*- \/url:/.test(line))
    .map((line) => {
      const m =
        /^\s*- [a-z]+(?: "((?:[^"\\]|\\.)*)")?(?: \[[^\]]*\])*:?\s*(.*)$/.exec(
          line,
        );
      if (!m) return line.trim();
      const text = (m[2] ?? "").replace(/^"(.*)"$/, "$1");
      return `${m[1] ?? ""} ${text}`;
    })
    .join(" ")
    .replace(/\\"/g, '"')
    .replace(/\s+/g, " ")
    .trim();

export type Target = {
  what: string;
  box: { left: number; top: number; right: number; bottom: number };
};

/** WCAG 2.5.8 for one target: 24 x 24, or its 24 px circle meets no other target nor its circle. */
export function meets258(target: Target, all: readonly Target[]) {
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
    const dx = Math.max(b.left - cx, 0, cx - b.right);
    const dy = Math.max(b.top - cy, 0, cy - b.bottom);
    if (Math.hypot(dx, dy) < 12 - 0.01) return false;
    if (!small(other)) return true;
    const ox = (b.left + b.right) / 2;
    const oy = (b.top + b.bottom) / 2;
    return Math.hypot(ox - cx, oy - cy) >= 24 - 0.01;
  });
}
