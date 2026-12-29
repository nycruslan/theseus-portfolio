import type { Page } from "@playwright/test";
import { layerFor } from "./live-layer";
import { CAP_NARROW, CAP_WIDE, NAMES, namesForm, rolesOf } from "./pen";
import { decodePng } from "./pixels";
import { cellsOf, MERGED, type Retro, SEAT_OF } from "./retros";

// Sprint 118, Ha: one plank laid out, still (.crew/sprint/118/contract.md, checks S1 to S6; the
// hooks and word rules are .crew/sprint/118/interface.md's, word for word). The oracle states the
// face's words in this suite's own lines: at rest from the retros and merge records (e2e/retros.ts,
// the revision cells by the contract's rule), live from the feed's answer the fixture server sends
// (e2e/live-layer.ts's state, e2e/pen.ts's roles and names form). It imports nothing from the page.

/** The face: one element inside `main > [data-plan]`. */
export const FACE = "main > [data-plan] [data-plank-face]";
/** The phone strip, in the crew line's place below 1024. */
export const STRIP = "main p[data-plank-strip]";
/** The face lies in the band's sky from this width; the strip shows below it. */
export const FACE_FROM = 1024;
/**
 * The face's rest words by the band's form since Va (sprint 132; Iris's rulings, relayed by Atlas
 * with Forge's 5dff107): "· signed by his AI crew" shows nowhere (the title says whose it is, still
 * in the HTML); in the wide form how it merged and when it was laid; in the column and split forms
 * when it was laid alone; and the column form at rest shows no signature. Without a laid time, how
 * it merged in every form. Until Va "· signed by his AI crew" showed from 1366 outside the column
 * form (sprint 124).
 */
const laidAlone = (form = "") => form === "column" || form === "split";
/** The wide cap on a shown line (open's health line) holds from this width. */
const SIGNED_FROM = 1366;
/**
 * The closed face's form over a model at rest: the full form, but in the split band form the flat
 * form over both drawings (sprint 124, La: Iris's call, .crew/sprint/124/direction.md, "The rule";
 * interface.md, "The open face in each form").
 */
export const fullFormShows = (form = "") => form !== "split";
/** The windows the face is read at from 1024. */
export const DESK_WINDOWS = [
  [1440, 900],
  [1366, 625],
  [1024, 768],
] as const;
/** The pinned windows below 1024 (W8's phones, the tablet and its edge). */
export const PHONE_WINDOWS = [
  [1023, 768],
  [768, 1024],
  [390, 664],
  [393, 659],
  [412, 780],
  [430, 746],
  [375, 548],
  [360, 560],
  [360, 640],
  [390, 844],
  [320, 568],
] as const;
/** The live clock in a template: the answer's asOf as HH:MM. */
const CLOCK = "HH:MM";

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const dayOf = (iso: string) => {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};
const timeOf = (t: string | number) => new Date(t).toISOString().slice(11, 16);

export type FaceWords = {
  state: "rest" | "live";
  /** The plank's number, and its seat on the hull. */
  n: string;
  seat: string;
  /** [data-face-goal]'s words, or null where the element is absent. */
  goal: string | null;
  /** [data-face-signed]'s words; live, with CLOCK for the answer's HH:MM. */
  signed: string;
  /** The words in [data-face-copper], or null where there is none. */
  copper: string | null;
  /** [data-face-merged] in the DOM (rest), and as shown at a width. */
  merged: string | null;
  /** How it merged as laid out at a window, in its band form (since Va: laidAlone, above). */
  mergedAt: (width: number, form?: string) => string | null;
  /** [data-face-signed] as shown at a window, in its band form (rest; since Va none in column). */
  signedAt: (width: number, form?: string) => string;
  /** [data-face-line] as shown at a width (open's health line), null where it is absent or hidden; live, none since Va. */
  lineAt: (width: number) => string | null;
  /** The longest line in the DOM: the role form within the wide cap. */
  line: string | null;
  /** The strip's two lines (or one); a RegExp where the rule leaves the words open. */
  strip: (string | RegExp)[];
};

/** The Approved cell in words (interface.md, rule 1). */
const howOf = (retro: Retro) =>
  retro.ownersCall ? "Merged on his own call" : "Merged on the checks alone";

/** A merged plank's face from its records (contract check 1; interface.md, rules 1 and 2). */
export function restFace(retro: Retro): FaceWords {
  const cells = cellsOf(retro);
  const how = howOf(retro);
  const at = retro.merge?.mergedAt;
  const laid = at ? `Laid ${dayOf(at)}, ${timeOf(at)} UTC` : null;
  const clauses = [how, ...(laid ? [laid] : [])];
  const signed = "signed by his AI crew";
  return {
    state: "rest",
    n: String(retro.sprint),
    seat: SEAT_OF.get(retro.sprint) ?? "",
    goal: retro.goal || null,
    signed: `Drawn ${cells.drawn} · Checked ${cells.checked} · Tested ${cells.tested}`,
    copper: null,
    merged: [...clauses, signed].join(" · "),
    mergedAt: (_width, form = "") =>
      laid === null ? how : laidAlone(form) ? laid : clauses.join(" · "),
    signedAt: (_width, form = "") =>
      form === "column"
        ? ""
        : `Drawn ${cells.drawn} · Checked ${cells.checked} · Tested ${cells.tested}`,
    lineAt: () => null,
    line: null,
    strip: [
      `Drawn ${cells.drawn} · Checked ${cells.checked}`,
      `${how}${at ? `, ${dayOf(at)}` : ""}`,
    ],
  };
}

/** The newest merged plank: what / lays out at rest and in down. */
export const NEWEST = MERGED.at(-1);

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * What / lays out for the feed answer `feed` from `origin`: the pencil plank's face on the live and
 * open answers (contract check 2; interface.md, rules 3 to 9), else the newest merged plank's.
 */
export function faceFor(feed: unknown, origin: string | null): FaceWords {
  const layer = layerFor(feed, origin);
  const run = isObject(feed) && isObject(feed.current) ? feed.current : null;
  if (
    (layer.home !== "live" && layer.home !== "open") ||
    layer.n === null ||
    !run ||
    !NEWEST
  ) {
    if (!NEWEST) throw new Error("no merged sprint on record");
    return restFace(NEWEST);
  }
  // A blank goal is no goal (B4.32).
  const goal =
    typeof run.goal === "string" && run.goal.trim() !== "" ? run.goal : null;
  const roles = rolesOf(run);
  const atWork = roles.filter((r) => r.state === "working");
  const names =
    atWork.length > 0
      ? namesForm(atWork.map((r) => NAMES[r.role] ?? ""))
      : null;
  let line: string | null;
  let signed: string;
  let copper: string | null;
  let strip: (string | RegExp)[];
  if (layer.home === "open") {
    const health = isObject(run.health) ? run.health : {};
    line = typeof health.line === "string" ? health.line : null;
    signed = `His AI crew · ${CLOCK} UTC`;
    copper = null;
    const parts = [goal, line].filter((p): p is string => p !== null);
    strip = parts.length > 0 ? parts : ["His AI crew"];
  } else {
    // Sprint 132 (Va, sprint 130's gap 6): the crew's command line leaves /, so live the face
    // letters no agent's line; who is at work and when stay (.crew/sprint/132/contract.md, VA8).
    line = null;
    signed =
      names === null
        ? `Drawing now: his AI crew · ${CLOCK} UTC`
        : `Drawing now: ${names}, his AI crew · ${CLOCK} UTC`;
    copper = "Drawing now";
    // With nobody at work the strip's names line is left open by the rule (interface.md, 5).
    const drawing = names === null ? /^Drawing now\b/ : `Drawing now: ${names}`;
    strip = goal === null ? [drawing] : [goal, drawing];
  }
  const capped = line !== null && line.length <= CAP_WIDE ? line : null;
  return {
    state: "live",
    n: String(layer.n),
    seat: layer.seat ?? "",
    goal,
    signed,
    copper,
    merged: null,
    mergedAt: () => null,
    signedAt: () => signed,
    lineAt: (width) =>
      capped !== null &&
      capped.length <= (width >= SIGNED_FROM ? CAP_WIDE : CAP_NARROW)
        ? capped
        : null,
    line: capped,
    strip,
  };
}

/** A live template at the answer's clock `t`. */
export const clockAt = (template: string, t: number) =>
  template.replace(CLOCK, timeOf(t));

/** A live template with any HH:MM: the served render's, whose clock a check doesn't date. */
export const clockless = (template: string) =>
  new RegExp(
    `^${template.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(CLOCK, "\\d\\d:\\d\\d")}$`,
  );

/** A read of the live clock against the answer's: HH:MM within the read's window. */
export function clockHolds(
  text: string | null | undefined,
  template: string,
  readAt: number,
  ageMs: number,
) {
  for (
    let t = readAt - ageMs - 120_000;
    t <= readAt - ageMs + 30_000;
    t += 30_000
  )
    if (text === template.replace(CLOCK, timeOf(t))) return true;
  return false;
}

// ---------------------------------------------------------------------------------------------
// The page's reads: assertion-free.

const HOOKS = ["n", "goal", "signed", "merged", "line"] as const;

/** A character as laid out: what the visitor sees, its size, weight and colour. */
type Char = { ch: string; size: number; color: string; copper: boolean };

/**
 * The face as served and as laid out: how many, its hooks, each form's words in the DOM (squashed
 * textContent of each hook) and as shown (the characters with a laid-out box, so CSS-hidden
 * clauses drop out), which form shows, the shown form's box and text rects, [data-plan]'s box, its
 * Tab stops and links, the boxed hull numbers, and whether the old label or leader is still there.
 */
export function faceRead(page: Page) {
  return page.evaluate(
    ({ face, hooks }) => {
      const squash = (s: string | null | undefined) =>
        (s ?? "").replace(/\s+/g, " ").trim();
      const visible = (el: Element) =>
        el.getClientRects().length > 0 &&
        el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
      const box = (r: DOMRect) => ({
        left: r.left,
        top: r.top,
        right: r.right,
        bottom: r.bottom,
      });
      const planEl = document.querySelector("main > [data-plan]");
      type Box = ReturnType<typeof box>;
      // The box an ancestor clips its descendants to (overflow, an absolute clip, an inset
      // clip-path), in the viewport's coordinates; null where it clips nothing. The page's own
      // scroller scrolls, never clips: html and body are left out (e2e/foot-record.ts's rule).
      const clipOf = (anc: Element): Box | null => {
        const s = getComputedStyle(anc);
        const b = anc.getBoundingClientRect();
        let clip: Box | null = null;
        const cut = (a: Box, c: Box): Box => ({
          left: Math.max(a.left, c.left),
          top: Math.max(a.top, c.top),
          right: Math.min(a.right, c.right),
          bottom: Math.min(a.bottom, c.bottom),
        });
        if (s.overflowX !== "visible" || s.overflowY !== "visible") {
          const left = b.left + anc.clientLeft;
          const top = b.top + anc.clientTop;
          clip = {
            left: s.overflowX === "visible" ? -1e6 : left,
            top: s.overflowY === "visible" ? -1e6 : top,
            right: s.overflowX === "visible" ? 1e6 : left + anc.clientWidth,
            bottom: s.overflowY === "visible" ? 1e6 : top + anc.clientHeight,
          };
        }
        if (/rect\(/.test(s.clip) && ["absolute", "fixed"].includes(s.position))
          clip = clip ? cut(clip, box(b)) : box(b);
        if (/inset\(\s*50%/.test(s.clipPath))
          clip = { left: 0, top: 0, right: 0, bottom: 0 };
        return clip;
      };
      // A glyph inside a box: wholly across (a line runs out sideways), and its middle half down,
      // since a Range rect is the font's box, whose ascent and descent stand past the ink: the full
      // form's number, at line-height 1, overhangs [data-plan]'s top by 1.1 px at 1024 with its
      // digits wholly painted (round 7).
      const inside = (r: Box, c: Box) => {
        const quarter = (r.bottom - r.top) / 4;
        return (
          r.left >= c.left - 0.5 &&
          r.right <= c.right + 0.5 &&
          r.top + quarter >= c.top - 0.5 &&
          r.bottom - quarter <= c.bottom + 0.5
        );
      };
      /**
       * Each character with a laid-out box, and how it is cut (round 7, Lens on a558633: a
       * character [data-plan]'s overflow cuts is not seen): `inner` where an ancestor inside the
       * face clips it (a line's own ellipsis, `ellipsis` saying so), `outer` where [data-plan] or
       * an ancestor of it does, else null, the glyph wholly painted.
       */
      const shownChars = (el: Element) => {
        const chars: {
          ch: string;
          size: number;
          color: string;
          copper: boolean;
          rect: Box;
          cut: "inner" | "outer" | null;
          ellipsis: boolean;
        }[] = [];
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const parent = node.parentElement;
          if (!parent || !visible(parent)) continue;
          const style = getComputedStyle(parent);
          if (style.visibility !== "visible") continue;
          const clips: { clip: Box; inner: boolean; ellipsis: boolean }[] = [];
          for (
            let anc: Element | null = parent;
            anc && anc !== document.body && anc !== document.documentElement;
            anc = anc.parentElement
          ) {
            const clip = clipOf(anc);
            if (clip)
              clips.push({
                clip,
                inner: Boolean(planEl?.contains(anc) && anc !== planEl),
                ellipsis: getComputedStyle(anc).textOverflow === "ellipsis",
              });
          }
          const text = node.textContent ?? "";
          for (let i = 0; i < text.length; i++) {
            const range = document.createRange();
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const rect = [...range.getClientRects()].find(
              (b) => b.width > 0 || b.height > 0,
            );
            if (!rect) continue;
            const r = box(rect);
            const cutBy = clips.filter((c) => !inside(r, c.clip));
            const innerCut = cutBy.find((c) => c.inner);
            chars.push({
              ch: text[i] ?? "",
              size: Number.parseFloat(style.fontSize),
              color: style.color,
              copper: Boolean(parent.closest("[data-face-copper]")),
              rect: r,
              cut: innerCut ? "inner" : cutBy.length > 0 ? "outer" : null,
              ellipsis: Boolean(innerCut?.ellipsis),
            });
          }
        }
        return chars;
      };
      /** The words as painted: cut characters dropped, an ellipsis where a line's own cut them. */
      const seenOf = (chars: ReturnType<typeof shownChars>) => {
        const kept = squash(
          chars
            .filter((c) => c.cut === null)
            .map((c) => c.ch)
            .join(""),
        );
        return chars.some((c) => c.ellipsis) ? `${kept}…` : kept;
      };
      const all = [...document.querySelectorAll(face)];
      const plan = document.querySelector("main > [data-plan]");
      const el = all[0];
      const forms: Record<
        string,
        {
          count: number;
          shown: boolean;
          dom: Record<string, string | null>;
          seen: Record<string, string>;
          copperDom: string | null;
          wide: string[];
        }
      > = {};
      let shownForm: string | null = null;
      let shownBox: ReturnType<typeof box> | null = null;
      let chars: Char[] = [];
      let rects: ReturnType<typeof box>[] = [];
      let outside: string[] = [];
      const planBox = planEl ? box(planEl.getBoundingClientRect()) : null;
      for (const name of ["full", "flat"]) {
        const found = el
          ? [...el.querySelectorAll(`[data-face-form="${name}"]`)]
          : [];
        const form = found[0];
        if (!form) continue;
        const shown = visible(form);
        const dom: Record<string, string | null> = {};
        const seen: Record<string, string> = {};
        for (const hook of hooks) {
          const h = form.querySelector(`[data-face-${hook}]`);
          dom[hook] = h ? squash(h.textContent) : null;
          seen[hook] = h ? seenOf(shownChars(h)) : "";
        }
        forms[name] = {
          count: found.length,
          shown,
          dom,
          seen,
          copperDom: squash(
            form.querySelector("[data-face-copper]")?.textContent,
          ),
          wide: [...form.querySelectorAll("[data-face-wide]")].map((w) =>
            squash(w.textContent),
          ),
        };
        if (shown) {
          shownForm = shownForm === null ? name : `${shownForm}+${name}`;
          shownBox = box(form.getBoundingClientRect());
          const c = shownChars(form);
          chars = c.map(({ ch, size, color, copper }) => ({
            ch,
            size,
            color,
            copper,
          }));
          // The painted glyphs only (sprint 124, Atlas's call on S4): characters a line's own
          // ellipsis hides aren't painted, and a visitor sees only what is, so each hidden run keeps
          // just its first character's box, where the ellipsis is painted in their place.
          rects = c
            .filter(
              (x, i) =>
                x.cut !== "inner" ||
                (x.ellipsis && (i === 0 || c[i - 1]?.cut !== "inner")),
            )
            .map((x) => x.rect);
          // Every glyph the shown form paints (none its own line's ellipsis hides) lies inside
          // [data-plan]'s box (decision 13, Important 2 on a558633).
          outside = planBox
            ? c
                .filter((x) => x.cut !== "inner" && !inside(x.rect, planBox))
                .map(
                  (x) =>
                    `"${x.ch}" at ${[x.rect.left, x.rect.top, x.rect.right, x.rect.bottom].map((v) => v.toFixed(1)).join(",")}`,
                )
            : ["no [data-plan]"];
          const strake = form.querySelector("[data-face-strake]");
          if (strake && visible(strake))
            rects.push(box(strake.getBoundingClientRect()));
        }
      }
      const boxed = [...document.querySelectorAll("main [data-boxed]")].map(
        (b) => ({
          text: squash(b.textContent),
          shown: visible(b),
          inModel: Boolean(b.closest("[data-model]")),
        }),
      );
      return {
        count: all.length,
        state: el?.getAttribute("data-plank-face") ?? null,
        n: el?.getAttribute("data-plank-n") ?? null,
        inPlan: Boolean(el?.parentElement?.closest("main > [data-plan]")),
        forms,
        shownForm,
        // The band's form from 1024 (sprint 124, La), "" below it.
        bandForm: (() => {
          const wide = planEl?.querySelector(":scope > .plan-wide");
          return wide
            ? getComputedStyle(wide).getPropertyValue("--band-form").trim()
            : "";
        })(),
        box: el ? box(el.getBoundingClientRect()) : null,
        shownBox,
        rects,
        outside,
        chars,
        plan: plan ? box(plan.getBoundingClientRect()) : null,
        focusable: el
          ? el.querySelectorAll(
              "a, button, input, select, textarea, [tabindex]",
            ).length
          : 0,
        pen: document.querySelectorAll("main [data-pen]").length,
        leader: document.querySelectorAll("main [data-pen-leader]").length,
        boxed,
      };
    },
    { face: FACE, hooks: [...HOOKS] as string[] },
  );
}

export type FaceRead = Awaited<ReturnType<typeof faceRead>>;

/**
 * The goal as painted, read against the oracle's: the goal's own ellipsis is the one cut decision
 * 13 allows (a measured goal), so a painted prefix of it ending in "…" reads as the goal; any other
 * cut, or a cut by [data-plan], reads as what is painted.
 */
export function goalSeen(seen: string | undefined, goal: string | null) {
  if (seen === undefined || goal === null || !seen.endsWith("…")) return seen;
  const prefix = seen.slice(0, -1).trimEnd();
  return prefix !== "" && goal.startsWith(prefix) ? goal : seen;
}

/**
 * The strip as served and laid out: how many, whether it shows, its number's words and box (its
 * size, border and font size), its lines' words in the DOM and as laid-out lines (each character's
 * box grouped by top), every character's size and colour and whether it is copper ([data-face-copper])
 * or a graphite label (.face-g, the face's own class for its labels), --accent and --muted as the
 * strip computes them, whether the crew line is still on /, and the strip's place among the title
 * block's children (after the notes, before the since line); and what it says to a screen reader:
 * its whole text, display, any aria-hidden ancestor, and the words around its number.
 */
export function stripRead(page: Page) {
  return page.evaluate((strip) => {
    const squash = (s: string | null | undefined) =>
      (s ?? "").replace(/\s+/g, " ").trim();
    const all = [...document.querySelectorAll(strip)];
    const el = all[0];
    const crewLine = document.querySelectorAll("main p[data-crew-line]").length;
    if (!el)
      return {
        count: 0,
        crewLine,
        shown: false,
        n: null,
        lines: [] as string[],
        laid: [] as { text: string; top: number }[],
        chars: [] as {
          size: number;
          color: string;
          copper: boolean;
          label: boolean;
        }[],
        lineStyle: [] as { size: number; height: number }[],
        copperWords: "",
        labelWords: "",
        tokens: { accent: "", muted: "" },
        box: null,
        place: null,
        focusable: 0,
        state: null,
        display: "",
        ariaHidden: false,
        text: "",
        number: null,
      };
    // A token's colour as computed in the strip, so the scheme is the strip's own.
    const tokenColor = (name: string) => {
      const probe = document.createElement("span");
      probe.style.color = `var(${name})`;
      el.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    };
    const n = el.querySelector("[data-strip-n]");
    const nr = n?.getBoundingClientRect();
    const ns = n ? getComputedStyle(n) : null;
    const chars: {
      ch: string;
      top: number;
      size: number;
      color: string;
      copper: boolean;
      label: boolean;
    }[] = [];
    const lines = [...el.querySelectorAll("[data-strip-line]")];
    for (const line of lines) {
      const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const parent = node.parentElement;
        if (!parent) continue;
        const style = getComputedStyle(parent);
        const text = node.textContent ?? "";
        for (let i = 0; i < text.length; i++) {
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const rect = [...range.getClientRects()].find(
            (b) => b.width > 0 || b.height > 0,
          );
          if (!rect) continue;
          chars.push({
            ch: text[i] ?? "",
            top: rect.top,
            size: Number.parseFloat(style.fontSize),
            color: style.color,
            copper: Boolean(parent.closest("[data-face-copper]")),
            label: Boolean(parent.closest(".face-g")),
          });
        }
      }
    }
    const laid: { text: string; top: number }[] = [];
    for (const c of chars) {
      const l = laid.find((x) => Math.abs(x.top - c.top) <= 2);
      if (l) l.text += c.ch;
      else laid.push({ text: c.ch, top: c.top });
    }
    for (const l of laid) l.text = squash(l.text);
    const r = el.getBoundingClientRect();
    // Visually hidden: a box of 1 px or less, or an inset clip-path of 50% (the sr-only clip).
    const srOnly = (node: Node) => {
      const e = node instanceof Element ? node : node.parentElement;
      if (!e) return false;
      const b = e.getBoundingClientRect();
      return (
        (b.width <= 1 && b.height <= 1) ||
        /inset\(\s*50%/.test(getComputedStyle(e).clipPath)
      );
    };
    // The words around the number (decision 13, Lens's nit on a558633): the nodes before
    // [data-strip-n] and those after it up to the first line, each said only to a screen reader.
    const kids = [...el.childNodes];
    const at = n ? kids.indexOf(n) : -1;
    const firstLine = kids.findIndex(
      (k) => k instanceof Element && k.matches("[data-strip-line]"),
    );
    const before = at < 0 ? [] : kids.slice(0, at);
    const after =
      at < 0 ? [] : kids.slice(at + 1, firstLine < 0 ? undefined : firstLine);
    const said = (nodes: Node[]) =>
      nodes.map((k) => k.textContent ?? "").join("");
    const header = el.closest("main > header");
    // Sprint 132 (Va, VA6): the title (in a box of its own on 153c70c) stands between the notes and
    // the strip; the strip's place is read past it.
    const beside = el.previousElementSibling;
    const prev =
      beside?.matches("[data-title]") || beside?.querySelector("[data-title]")
        ? beside.previousElementSibling
        : beside;
    const next = el.nextElementSibling;
    return {
      count: all.length,
      crewLine,
      // Shown to the eye: laid out and more than the sr-only clip's 1 px (from 1024 the live
      // strip is visually hidden, decision 13).
      shown:
        el.getClientRects().length > 0 &&
        r.height > 1 &&
        r.width > 1 &&
        !/inset\(\s*50%/.test(getComputedStyle(el).clipPath),
      state: el.getAttribute("data-plank-strip"),
      display: getComputedStyle(el).display,
      ariaHidden: el.closest('[aria-hidden="true"]') !== null,
      text: squash(el.textContent),
      number: n
        ? {
            before: said(before),
            after: said(after),
            beforeHidden: before.every(
              (k) => !(k.textContent ?? "").trim() || srOnly(k),
            ),
            afterHidden: after.every(
              (k) => !(k.textContent ?? "").trim() || srOnly(k),
            ),
          }
        : null,
      n: n
        ? {
            text: squash(n.textContent),
            width: nr?.width ?? 0,
            height: nr?.height ?? 0,
            fontSize: Number.parseFloat(ns?.fontSize ?? "0"),
            borders: ns
              ? [
                  ns.borderTopWidth,
                  ns.borderRightWidth,
                  ns.borderBottomWidth,
                  ns.borderLeftWidth,
                ].map(Number.parseFloat)
              : [],
            borderStyle: ns?.borderTopStyle ?? "",
          }
        : null,
      lines: lines.map((l) => squash(l.textContent)),
      lineStyle: lines.map((l) => {
        const s = getComputedStyle(l);
        return {
          size: Number.parseFloat(s.fontSize),
          height: Number.parseFloat(s.lineHeight),
        };
      }),
      laid,
      chars: chars.map(({ size, color, copper, label }) => ({
        size,
        color,
        copper,
        label,
      })),
      copperWords: squash(
        chars
          .filter((c) => c.copper)
          .map((c) => c.ch)
          .join(""),
      ),
      labelWords: squash(
        chars
          .filter((c) => c.label)
          .map((c) => c.ch)
          .join(""),
      ),
      tokens: { accent: tokenColor("--accent"), muted: tokenColor("--muted") },
      box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
      place: {
        inHeader: Boolean(header),
        after: prev?.matches("[data-notes]") ?? false,
        before: next?.matches("[data-since]") ?? false,
      },
      focusable: el.querySelectorAll(
        "a, button, input, select, textarea, [tabindex]",
      ).length,
    };
  }, STRIP);
}

export type StripRead = Awaited<ReturnType<typeof stripRead>>;

/** How often `needle` stands in `hay`, not overlapping. */
const times = (hay: string, needle: string) =>
  needle === "" ? 0 : hay.split(needle).length - 1;

/** A text's words, for "every word the face says": letters and digits, case kept apart. */
const wordsOf = (text: string) =>
  text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/**
 * What the strip says to a screen reader where the face shows from 1024 (decision 13, Important 1
 * on a558633: the face is inside aria-hidden [data-plan], so the live strip speaks for it). Live
 * and open: the strip is laid out (not display: none), visually hidden, under no aria-hidden
 * ancestor; its text opens "Sprint <n>. " and carries every word the face's shown form says, the
 * goal, the names, the clock "HH:MM UTC" (the face's own) and [data-face-line]'s shown text each
 * once, and "his AI crew" once. At rest the strip stays display: none (the foot says the same).
 * Returns what is wrong, empty when it holds.
 */
export function stripSpeaks(strip: StripRead, read: FaceRead, face: FaceWords) {
  const wrong: string[] = [];
  if (strip.count !== 1) return [`${strip.count} strips`];
  if (face.state === "rest") {
    if (strip.display !== "none")
      wrong.push(`the rest strip's display is ${strip.display}, not none`);
    return wrong;
  }
  if (strip.state !== "live") wrong.push(`data-plank-strip="${strip.state}"`);
  if (strip.display === "none") wrong.push("the live strip is display: none");
  if (strip.ariaHidden)
    wrong.push("the live strip has an aria-hidden ancestor");
  if (strip.shown) wrong.push("the live strip shows to the eye from 1024");
  const t = strip.text;
  const seen =
    read.shownForm === null ? undefined : read.forms[read.shownForm]?.seen;
  if (!seen) return [...wrong, "no shown face form to compare"];
  if (!t.startsWith(`Sprint ${face.n}. `))
    wrong.push(`the strip opens "${t.slice(0, 20)}", not "Sprint ${face.n}. "`);
  const clock = /\d\d:\d\d UTC/.exec(seen.signed ?? "")?.[0];
  if (!clock) wrong.push(`no clock on the face's signature "${seen.signed}"`);
  const clocks = t.match(/\d\d:\d\d UTC/g) ?? [];
  if (clocks.length !== 1 || clocks[0] !== clock)
    wrong.push(
      `the clocks ${JSON.stringify(clocks)}, not the face's ${clock} once`,
    );
  const names = /^Drawing now: (.+), his AI crew · /.exec(face.signed)?.[1];
  const once: [string, string | null | undefined][] = [
    ["the goal", face.goal],
    ["the names", names],
    ["the agent's line", seen.line || null],
  ];
  for (const [what, words] of once)
    if (words && times(t, words) !== 1)
      wrong.push(`${what} "${words}" ${times(t, words)} times`);
  const crew = (t.match(/his AI crew/gi) ?? []).length;
  if (crew !== 1) wrong.push(`"his AI crew" ${crew} times`);
  const said = new Set(wordsOf(t));
  const shown = [seen.n, face.goal ?? "", seen.signed, seen.line]
    .filter(Boolean)
    .join(" ");
  const missing = [...new Set(wordsOf(shown))].filter((w) => !said.has(w));
  if (missing.length > 0)
    wrong.push(`the face's words not in the strip: ${missing.join(", ")}`);
  return wrong;
}

type Rect = { left: number; top: number; right: number; bottom: number };

/**
 * Pixels of `shows` (the hull, as e2e/pen.ts's HULL_2D or HULL_3D) within `clear` px of any of
 * `rects` (the face's laid-out ink): everything else on the page hidden, the rects' union grown by
 * `clear` shot against the page's ground. Returns the count and the first, in page px.
 */
export async function inkNear(
  page: Page,
  rects: readonly Rect[],
  clear: number,
  shows: string,
) {
  if (rects.length === 0) return { pixels: -1, first: null };
  const area = await page.evaluate(
    ({ rects, clear }) => {
      const probe = document.createElement("div");
      probe.style.backgroundColor = "var(--background)";
      document.body.append(probe);
      const ground = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return {
        x: Math.max(
          0,
          Math.floor(Math.min(...rects.map((r) => r.left)) - clear),
        ),
        y: Math.max(
          0,
          Math.floor(Math.min(...rects.map((r) => r.top)) - clear),
        ),
        right: Math.min(
          innerWidth,
          Math.ceil(Math.max(...rects.map((r) => r.right)) + clear),
        ),
        bottom: Math.min(
          innerHeight,
          Math.ceil(Math.max(...rects.map((r) => r.bottom)) + clear),
        ),
        ground,
      };
    },
    { rects: [...rects], clear },
  );
  if (area.right <= area.x || area.bottom <= area.y)
    return { pixels: -1, first: null };
  const style = await page.addStyleTag({
    content: `body * { visibility: hidden !important; transition: none !important; }
      ${shows} { visibility: visible !important; }`,
  });
  const ground = (await page.evaluate((c) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext("2d");
    if (!ctx) return [0, 0, 0];
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }, area.ground)) as number[];
  const width = area.right - area.x;
  const height = area.bottom - area.y;
  const shot = decodePng(
    await page.screenshot({ clip: { x: area.x, y: area.y, width, height } }),
  );
  await style.evaluate((node) => (node as Element).remove());
  const sx = width / shot.width;
  const sy = height / shot.height;
  let pixels = 0;
  let first: [number, number] | null = null;
  for (let y = 0; y < shot.height; y++)
    for (let x = 0; x < shot.width; x++) {
      const i = (y * shot.width + x) * 4;
      const off = [0, 1, 2].some(
        (c) => Math.abs((shot.data[i + c] ?? 0) - (ground[c] ?? 0)) > 6,
      );
      if (!off) continue;
      const px = area.x + (x + 0.5) * sx;
      const py = area.y + (y + 0.5) * sy;
      const near = rects.some(
        (r) =>
          Math.hypot(
            Math.max(0, r.left - px, px - r.right),
            Math.max(0, r.top - py, py - r.bottom),
          ) < clear,
      );
      if (!near) continue;
      pixels++;
      first ??= [px, py];
    }
  return { pixels, first };
}

// --- Iris's painted-area metric (FS1's, sprint 124) ------------------------------------------

export type Ink = {
  /** The ink's box in page px, inclusive of both edge pixels: [x, y, width, height]. */
  box: [number, number, number, number];
  area: number;
  pixels: number;
};

/**
 * Moved here from e2e/full-size.spec.ts at sprint 126, so PF1 (e2e/phone-frame.spec.ts) reads the
 * same metric. Iris's metric (.crew/sprint/123/direction-iris.md, "Size"; the contract's "Today"): the canvas's
 * ink, pixels darker than luminance 110 and at least 30 levels (any channel) from the same frame
 * shot without the canvas, with a shown strake's box left out; its bounding box, read over the
 * whole viewport so ink the band cuts would show at its edge.
 */
export async function paintedInk(page: Page): Promise<Ink> {
  const out = await page.evaluate(() =>
    [...document.querySelectorAll("[data-face-strake]")]
      .filter(
        (s) =>
          s.getClientRects().length > 0 &&
          s.checkVisibility({
            visibilityProperty: true,
            opacityProperty: true,
          }),
      )
      .map((s) => {
        const r = s.getBoundingClientRect();
        return [r.left, r.top, r.right, r.bottom];
      }),
  );
  const a = decodePng(await page.screenshot());
  const hide = await page.addStyleTag({
    content: "[data-model] canvas { visibility: hidden !important; }",
  });
  const b = decodePng(await page.screenshot());
  await hide.evaluate((node) => (node as Element).remove());
  let [x0, y0, x1, y1, pixels] = [
    Number.POSITIVE_INFINITY,
    Number.POSITIVE_INFINITY,
    -1,
    -1,
    0,
  ];
  for (let y = 0; y < a.height; y++)
    for (let x = 0; x < a.width; x++) {
      if (
        out.some(
          ([l = 0, t = 0, r = 0, btm = 0]) =>
            x + 0.5 >= l && x + 0.5 <= r && y + 0.5 >= t && y + 0.5 <= btm,
        )
      )
        continue;
      const i = (y * a.width + x) * 4;
      const [r, g, bl] = [
        a.data[i] ?? 0,
        a.data[i + 1] ?? 0,
        a.data[i + 2] ?? 0,
      ];
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * bl;
      const d = Math.max(
        Math.abs(r - (b.data[i] ?? 0)),
        Math.abs(g - (b.data[i + 1] ?? 0)),
        Math.abs(bl - (b.data[i + 2] ?? 0)),
      );
      if (lum >= 110 || d < 30) continue;
      pixels++;
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
  if (pixels === 0) return { box: [0, 0, 0, 0], area: 0, pixels };
  const [w, h] = [x1 - x0 + 1, y1 - y0 + 1];
  return { box: [x0, y0, w, h], area: w * h, pixels };
}

// ---------------------------------------------------------------------------------------------
// Sprint 132, Va: the title (.crew/sprint/132/contract.md, "The title's rule", word for word). It
// names the plank the face lays out, so the title, the face's data-plank-n, the strip's number and
// the hull's one boxed number never disagree. This oracle reads the feed's answer and the records
// as this suite does (e2e/live-layer.ts's layerFor, e2e/retros.ts's MERGED), never the page.

export type TitleWords = {
  /** data-title's value: "live" while the crew is told at work on a numbered run, else "rest". */
  state: "rest" | "live";
  /** N, its digits alone, in the box. */
  n: string;
  /** The sentence, exactly, with single spaces. */
  text: string;
};

/** The title's sentence for a state and N (rule 4: the full stop follows the box). */
export const titleText = (state: "rest" | "live", n: number | string) =>
  state === "live"
    ? `His AI crew is drawing plank ${n}. The keel is his.`
    : `His AI crew laid plank ${n}. The keel is his.`;

/**
 * The title / shows for the feed answer `feed` from `origin`, with `newest` the highest sprint with
 * a retro.json in the build (rule 2; the checkout's by default): live while the answer tells a
 * live or open run with a whole sprint over 0 (rule 1), else rest; none without a retro (rule 3).
 */
export function titleFor(
  feed: unknown,
  origin: string | null,
  newest: number | undefined = NEWEST?.sprint,
): TitleWords | null {
  const layer = layerFor(feed, origin);
  if (
    (layer.home === "live" || layer.home === "open") &&
    layer.n !== null &&
    Number.isInteger(layer.n) &&
    layer.n > 0
  )
    return {
      state: "live",
      n: String(layer.n),
      text: titleText("live", layer.n),
    };
  if (newest === undefined) return null;
  return { state: "rest", n: String(newest), text: titleText("rest", newest) };
}
