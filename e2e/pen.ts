import type { Page } from "@playwright/test";
import { decodePng } from "./pixels";

// Sprint 111, Ga: the pen's words (.crew/sprint/111/contract.md, "The rule", briefed word for word
// to Forge and Probe), and the band's reads. Sprint 118 retired the pen label and its leader
// (.crew/sprint/118/contract.md): what stays is what the face's oracle (face.ts) and the band's
// checks still read: the names, the caps, the roles by B4a's rule (a roster key and a known state,
// the first entry per key, in the feed's order), the hull, the dot and the numbers.

/** The crew's names by role (the contract's "Names"). */
export const NAMES: Readonly<Record<string, string>> = {
  lead: "Atlas",
  "product-owner": "Quill",
  engineer: "Forge",
  "creative-engineer": "Pixel",
  "code-reviewer": "Lens",
  "qa-engineer": "Probe",
  "design-director": "Iris",
};

const AGENT_STATES = ["working", "waiting", "done", "not-called"];

/**
 * The character caps on line 1's role form (the contract's "The character cap", Atlas's amendment
 * on forge/111's measure): up to CAP_WIDE characters from 1366 px wide, up to CAP_NARROW from
 * 1024 to 1365. A role form between the two is in the server's HTML in both forms, the one
 * not used at the width display: none, so the oracle picks by width. Named constants: if Forge's
 * measure in .crew/sprint/111/decisions.md settles other numbers, these take them.
 */
export const CAP_WIDE = 72;
export const CAP_NARROW = 51;

/** The words the label is measured with at the cap: plain English, as a role's line reads. */
const CAP_WORDS =
  "Read the live layer and the feed exports, then measure the label at every seat and window";

/**
 * A role's line that makes line 1 exactly `cap` characters for `name` ("Atlas: " and the rest), cut
 * from CAP_WORDS at a letter, so the fit checks read the longest line 1 the rule lets through.
 */
export function lineAtCap(name: string, cap: number) {
  const room = cap - `${name}: `.length;
  return CAP_WORDS.slice(0, room).replace(/ $/, "s");
}

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** The run's roles by B4a's rule, in the feed's order: a roster key and state, first per key. */
export function rolesOf(run: Json) {
  const roles: { role: string; state: string; line: string | null }[] = [];
  for (const entry of Array.isArray(run.roles) ? run.roles : []) {
    if (!isObject(entry)) continue;
    const { role, state } = entry;
    if (typeof role !== "string" || typeof state !== "string") continue;
    if (!(role in NAMES) || !AGENT_STATES.includes(state)) continue;
    if (roles.some((r) => r.role === role)) continue;
    roles.push({
      role,
      state,
      line: typeof entry.line === "string" ? entry.line : null,
    });
  }
  return roles;
}

/** The names form: one, two, three, then the first and the count of the rest. */
export function namesForm(names: readonly string[]) {
  const [first = "", second = "", third = ""] = names;
  if (names.length === 1) return first;
  if (names.length === 2) return `${first} and ${second}`;
  if (names.length === 3) return `${first}, ${second} and ${third}`;
  return `${first} and ${names.length - 1} others`;
}

/**
 * The retired label's leader (sprint 111 to 117): the numbers' read still hides its pseudo-elements,
 * so a build that kept one draws no glyph ink.
 */
const LEADER = "[data-pen-leader]";

/** What the hull read shows: Off's 2D hull and the numbers' leaders, or Full's canvas. */
export const HULL_2D = `main > [data-plan] .plan-view path[data-plank],
      main > [data-plan] .plan-view .ln-outline,
      main > [data-plan] .plan-view .ln-leader`;
export const HULL_3D = "main > [data-model], main > [data-model] *";

/** The shown drawing's copper dot (its tip's widest-stroked path): centre, radius and top, page px. */
export function dotRead(page: Page) {
  return page.evaluate(() => {
    const tip = [
      ...document.querySelectorAll("main > [data-plan] [data-tip]"),
    ].find((el) => el.getClientRects().length > 0);
    if (!tip) return null;
    const widest = ([...tip.querySelectorAll("path")] as SVGPathElement[]).sort(
      (a, b) =>
        Number.parseFloat(getComputedStyle(b).strokeWidth) -
        Number.parseFloat(getComputedStyle(a).strokeWidth),
    )[0];
    const m = widest?.getScreenCTM();
    if (!widest || !m) return null;
    const b = widest.getBBox();
    const x = b.x + b.width / 2;
    const y = b.y + b.height / 2;
    const cx = m.a * x + m.c * y + m.e;
    const cy = m.b * x + m.d * y + m.f;
    const scale = Math.hypot(m.a, m.b);
    const r =
      (Number.parseFloat(getComputedStyle(widest).strokeWidth) / 2 +
        Math.max(b.width, b.height) / 2) *
      scale;
    return { cx, cy, r, top: cy - r };
  });
}

/**
 * Whether the pixel at `i` is a glyph's ink: the mean of its channels more than GLYPH_INK levels
 * off the ground's. Under CI's LCD text (rgba=rgb) any one channel past 24 grew every digit 1 px a
 * side (Forge's measure on e6501e4, decisions.md 17), and on its own the mean still read a fringe
 * column (109 at 4.2, 1024 in Full: (145, 207, 231) on (234, 241, 238), mean 43). So the shots that
 * read glyphs also set the text at opacity 0.99, which Chromium draws with grayscale smoothing in
 * either setting: 109's box read 768 to 790 in both, where LCD alone read 791. The mean is the
 * single channel's rule for that grayscale ink.
 */
const GLYPH_INK = 24;
function glyphInk(data: Uint8Array, i: number, ground: readonly number[]) {
  const mean =
    (Math.abs((data[i] ?? 0) - (ground[0] ?? 0)) +
      Math.abs((data[i + 1] ?? 0) - (ground[1] ?? 0)) +
      Math.abs((data[i + 2] ?? 0) - (ground[2] ?? 0))) /
    3;
  return mean > GLYPH_INK;
}

/**
 * The shown drawing's plank numbers: their words, their chip (the film around the digits, as
 * drawn) and their glyphs' box, page px. The glyphs are read as painted: the band shot with only
 * the numbers shown (their chips the ground's colour), each number's glyphs the box of the pixels
 * in its chip off the ground, since a text box's line height reaches past the digits' ink.
 */
export async function numbersRead(page: Page) {
  const found = await page.evaluate(() => {
    const view = [
      ...document.querySelectorAll("main > [data-plan] .plan-view"),
    ].find((v) => v.getClientRects().length > 0);
    const plan = document
      .querySelector("main > [data-plan]")
      ?.getBoundingClientRect();
    const probe = document.createElement("div");
    probe.style.backgroundColor = "var(--background)";
    document.body.append(probe);
    const ground = getComputedStyle(probe).backgroundColor;
    probe.remove();
    const numbers = [
      ...(view?.querySelectorAll(":scope > span.plan-plank") ?? []),
    ]
      .filter(
        (n) =>
          n.getClientRects().length > 0 &&
          n.checkVisibility({
            opacityProperty: true,
            visibilityProperty: true,
          }),
      )
      .map((n) => {
        // The chip as drawn: the text's range rect grown 2 px on every side (Atlas's ruling on
        // Forge's drawing; Sofia Sans' range rect stands 2 px above and 1 px below the span's box).
        const range = document.createRange();
        range.selectNodeContents(n);
        const rects = [...range.getClientRects()].filter((r) => r.width > 0);
        const c = rects.length ? rects : [n.getBoundingClientRect()];
        return {
          text: (n.textContent ?? "").trim(),
          chip: {
            left: Math.min(...c.map((r) => r.left)) - 2,
            top: Math.min(...c.map((r) => r.top)) - 2,
            right: Math.max(...c.map((r) => r.right)) + 2,
            bottom: Math.max(...c.map((r) => r.bottom)) + 2,
          },
        };
      });
    return {
      numbers,
      ground,
      clip: plan
        ? {
            x: Math.max(0, Math.floor(plan.left)),
            y: Math.max(0, Math.floor(plan.top)),
            right: Math.min(innerWidth, Math.ceil(plan.right)),
            bottom: Math.min(innerHeight, Math.ceil(plan.bottom)),
          }
        : null,
    };
  });
  const { clip } = found;
  if (!clip || clip.right <= clip.x || clip.bottom <= clip.y) return [];
  const style = await page.addStyleTag({
    content: `body * { visibility: hidden !important; transition: none !important; }
      main > [data-plan] .plan-view > span.plan-plank,
      main > [data-plan] .plan-view > span.plan-plank * { visibility: visible !important; }
      main > [data-plan] .plan-view > span.plan-plank { opacity: 0.99 !important; }
      ${LEADER}::before, ${LEADER}::after { visibility: hidden !important; }`,
  });
  const area = {
    x: clip.x,
    y: clip.y,
    width: clip.right - clip.x,
    height: clip.bottom - clip.y,
  };
  const shot = decodePng(await page.screenshot({ clip: area }));
  await style.evaluate((node) => (node as Element).remove());
  const ground = (await page.evaluate((c) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return [0, 0, 0];
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }, found.ground)) as number[];
  const sx = shot.width / area.width;
  const sy = shot.height / area.height;
  return found.numbers.map((n) => {
    const { chip } = n;
    let left = Number.POSITIVE_INFINITY;
    let top = Number.POSITIVE_INFINITY;
    let right = Number.NEGATIVE_INFINITY;
    let bottom = Number.NEGATIVE_INFINITY;
    const x0 = Math.max(0, Math.floor((chip.left - area.x) * sx));
    const x1 = Math.min(shot.width, Math.ceil((chip.right - area.x) * sx));
    const y0 = Math.max(0, Math.floor((chip.top - area.y) * sy));
    const y1 = Math.min(shot.height, Math.ceil((chip.bottom - area.y) * sy));
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * shot.width + x) * 4;
        if (!glyphInk(shot.data, i, ground)) continue;
        left = Math.min(left, area.x + x / sx);
        right = Math.max(right, area.x + (x + 1) / sx);
        top = Math.min(top, area.y + y / sy);
        bottom = Math.max(bottom, area.y + (y + 1) / sy);
      }
    // No ink read (a number off the band's shot): its chip stands for its glyphs.
    return Number.isFinite(left)
      ? { ...n, left, top, right, bottom }
      : {
          ...n,
          left: chip.left,
          top: chip.top,
          right: chip.right,
          bottom: chip.bottom,
        };
  });
}
