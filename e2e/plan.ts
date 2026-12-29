import type { Page } from "@playwright/test";

// The 2D drawing as a browser has it, shared by plan.spec.ts (B1.4's seats and lettering) and
// live-layer.spec.ts (B4b's pencil plank and its number): moved here from plan.spec.ts unchanged.

export const PLAN = "[data-plan]";

type Rect = { left: number; top: number; right: number; bottom: number };

/** The drawing as a visitor's browser has it: its planks, its lettering and its rect. */
export async function readPlan(page: Page) {
  return page.evaluate((selector) => {
    const rgba = (
      window as Window & { __rgba?: (c: string) => number[] | null }
    ).__rgba;
    const box = (el: Element): Rect => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    };
    const plans = document.querySelectorAll(selector);
    const plan = plans[0];
    if (!plan) return null;
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const geometry = (el: Element) =>
      el instanceof SVGGeometryElement
        ? [el]
        : [
            ...el.querySelectorAll(
              "path, polygon, rect, polyline, ellipse, circle",
            ),
          ].filter(
            (g): g is SVGGeometryElement => g instanceof SVGGeometryElement,
          );
    const svgs = [...plan.querySelectorAll("svg")].filter(shown);
    const planks = [...plan.querySelectorAll("[data-plank]")]
      .filter(shown)
      .map((el) => {
        const svg = el.closest("svg");
        const geo = geometry(el)[0];
        const s = geo ? getComputedStyle(geo) : null;
        const fill = s && rgba ? rgba(s.fill) : null;
        const alpha = s ? Number(s.fillOpacity) * Number(s.opacity) : 1;
        return {
          id: el.getAttribute("data-plank") ?? "",
          sprint: el.getAttribute("data-sprint"),
          box: box(el),
          svg: svg ? box(svg) : null,
          fill: fill
            ? [fill[0] ?? 0, fill[1] ?? 0, fill[2] ?? 0, (fill[3] ?? 1) * alpha]
            : null,
          fillValue: s?.fill ?? "",
        };
      });
    // Whether a screen point is in a plank's painted fill: inside its geometry and inside every
    // clipPath an ancestor applies (the planks are boxes cut by the hull's outline).
    const inPlank = (plank: Element, x: number, y: number) =>
      geometry(plank).some((g) => {
        const m = g.getScreenCTM();
        if (
          !m ||
          !g.isPointInFill(new DOMPoint(x, y).matrixTransform(m.inverse()))
        ) {
          return false;
        }
        for (
          let el: Element | null = g;
          el && el !== plan;
          el = el.parentElement
        ) {
          const ref = getComputedStyle(el).clipPath.match(
            /url\(["']?#([^"')]+)["']?\)/,
          )?.[1];
          const clip = ref ? document.getElementById(ref) : null;
          if (!ref) continue;
          const owner =
            el instanceof SVGGraphicsElement ? el.getScreenCTM() : null;
          if (!clip || !owner) return false;
          const local = new DOMPoint(x, y).matrixTransform(owner.inverse());
          if (!geometry(clip).some((c) => c.isPointInFill(local))) return false;
        }
        return true;
      });
    const shownPlanks = [...plan.querySelectorAll("[data-plank]")].filter(
      shown,
    );
    // Leaders (fix round 1, decision 5): each absolute-M subpath of a rendered path.ln-leader, its
    // two ends on screen, and the plank whose fill holds its far end.
    const leaders = [...plan.querySelectorAll("path.ln-leader")]
      .filter(
        (el): el is SVGPathElement => el instanceof SVGPathElement && shown(el),
      )
      .flatMap((leader) => {
        const m = leader.getScreenCTM();
        const svg = leader.ownerSVGElement;
        if (!m || !svg) return [];
        return (leader.getAttribute("d") ?? "")
          .split(/(?=M)/)
          .filter((d) => d.trim() !== "")
          .map((d) => {
            const probe = document.createElementNS(
              "http://www.w3.org/2000/svg",
              "path",
            );
            probe.setAttribute("d", d);
            svg.append(probe);
            const length = probe.getTotalLength();
            const [a, b] = [
              probe.getPointAtLength(0),
              probe.getPointAtLength(length),
            ];
            probe.remove();
            const start = new DOMPoint(a.x, a.y).matrixTransform(m);
            const end = new DOMPoint(b.x, b.y).matrixTransform(m);
            const into = shownPlanks.find((p) => inPlank(p, end.x, end.y));
            return { start, into: into?.getAttribute("data-plank") ?? null };
          });
      });
    const LEADER_GAP = 6;
    // Lettering: anything in the drawing that holds text of its own.
    const texts = [...plan.querySelectorAll("*")]
      .filter(
        (el) =>
          shown(el) &&
          [...el.childNodes].some(
            (n) =>
              n.nodeType === Node.TEXT_NODE &&
              (n.textContent ?? "").trim() !== "",
          ),
      )
      .map((el) => {
        const s = getComputedStyle(el);
        const svg = el instanceof SVGGraphicsElement;
        const ctm = svg ? el.getScreenCTM() : null;
        const scale = ctm ? Math.hypot(ctm.a, ctm.b) : 1;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        // The plank whose fill holds the lettering's centre.
        const on = shownPlanks.find((p) => inPlank(p, cx, cy));
        // The planks a leader joins it to: one that starts within a few px of its box.
        const led = leaders
          .filter(
            ({ start }) =>
              Math.max(r.left - start.x, 0, start.x - r.right) ** 2 +
                Math.max(r.top - start.y, 0, start.y - r.bottom) ** 2 <=
              LEADER_GAP ** 2,
          )
          .flatMap(({ into }) => (into ? [into] : []));
        return {
          text: (el.textContent ?? "").replace(/\s+/g, " ").trim(),
          color: rgba ? rgba(svg ? s.fill : s.color) : null,
          opacity: Number(svg ? s.fillOpacity : 1) * Number(s.opacity),
          size: Number.parseFloat(s.fontSize) * scale,
          on: on?.getAttribute("data-plank") ?? null,
          led,
          /** Lettering of the plank's face (sprint 118), not of the hull. */
          face: el.closest("[data-plank-face]") !== null,
          /**
           * The lettering's own ground where it paints one (sprint 118's boxed number stands on a
           * chip of the page's ground), or null: the plank's fill is then what it stands on.
           */
          chip: (() => {
            if (svg || !rgba) return null;
            const c = rgba(s.backgroundColor);
            return c && (c[3] ?? 0) > 0 ? c : null;
          })(),
        };
      });
    // Ec's press in Off (sprint 103, .crew/sprint/103/decisions.md): an SVG link to /log/<n> with
    // tabindex -1 inside the aria-hidden drawing, wrapping the plank n seats. It is no Tab stop and
    // not in the accessibility tree, so it is counted apart from the focusable elements.
    const isPress = (el: Element) => {
      const n = el.getAttribute("href")?.match(/^(?:#|\/log\/)(\d+)$/)?.[1];
      return Boolean(
        n &&
          el.matches('a[tabindex="-1"]') &&
          el.closest('[aria-hidden="true"]') &&
          el.querySelector(`path[data-plank][data-sprint="${n}"]`),
      );
    };
    const candidates = [
      ...plan.querySelectorAll(
        'a[href], button, input, select, textarea, [tabindex], [contenteditable=""], [contenteditable="true"]',
      ),
    ];
    const press = candidates.filter(isPress).length;
    const focusable = candidates.length - press;
    return {
      count: plans.length,
      ariaHidden: plan.getAttribute("aria-hidden"),
      svgs: svgs.length,
      focusable,
      press,
      planks,
      texts,
      rect: box(plan),
      cw: document.documentElement.clientWidth,
    };
  }, PLAN);
}

/**
 * Fc's beats (.crew/sprint/108/contract.md): with WebGL refused (once the control turns refused,
 * Full and Calm disabled) or with no script (from first paint), `/`'s 2D drawing plays the week's
 * replay in CSS for up to 2.8 s. A read of the drawing there means the settled drawing, so it waits
 * here: up to `timeout` ms for the refusal or for the beats to be running (or for a sign none will
 * come: the model's data-state, print, forced colours), then, from the test (no
 * page timer runs with scripts off), for every animation on the document's timeline in
 * main > [data-plan] to pass its end, and a frame more. On a page with no beats (main before Fc,
 * Off, reduced motion, print) it returns once the refusal is seen or the wait runs out. Returns how
 * many animations it waited for. Asserts nothing.
 */
export async function beatsDone(page: Page, timeout = 5000) {
  const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
  const read = () =>
    page.evaluate(() => {
      const beats = document.getAnimations().filter((a) => {
        const target = (a.effect as KeyframeEffect | null)?.target;
        return (
          a.timeline === document.timeline &&
          Boolean(target?.closest("main > [data-plan]"))
        );
      });
      const left = beats
        .filter((a) => a.playState !== "finished" && a.playState !== "idle")
        .map(
          (a) =>
            Number(a.effect?.getComputedTiming().endTime ?? 0) -
            Number(a.currentTime ?? 0),
        );
      return {
        // Nothing more to wait for once the control is refused, or the page can't refuse: the
        // model came (a data-state), or the loader never probes (print, forced colours).
        decided:
          document.querySelector("[data-motion] button:disabled") !== null ||
          document.querySelector("[data-model][data-state]") !== null ||
          matchMedia("print").matches ||
          matchMedia("(forced-colors: active)").matches,
        count: beats.length,
        left: left.length ? Math.max(...left) : 0,
      };
    });
  const end = Date.now() + timeout;
  let now = await read();
  while (!now.decided && now.count === 0 && Date.now() < end) {
    await sleep(50);
    now = await read();
  }
  const count = now.count;
  for (let i = 0; i < 50 && now.left > 0; i++) {
    await sleep(Math.min(Math.max(now.left, 0) + 20, 1000));
    now = await read();
  }
  await sleep(50);
  return count;
}

/**
 * With script and WebGL refused, the page learns there's no 3D on idle after load (components/
 * model.tsx's probe). Held here, the refusal never comes, so the drawing stays the server's settled
 * one, unmarked and still (the contract, "Starts": "with script the drawing is the settled one until
 * the refusal"): the reference every read compares with (e2e/plan-replay.spec.ts), and the
 * page E22 maps the 2D's seats on (unrimmed, where Off is the marked still). An init script; call
 * `__release()` in the page to let the refusal come.
 */
export function holdRefusal() {
  const w = window as Window & {
    __idle?: IdleRequestCallback[];
    __release?: () => void;
  };
  w.__idle = [];
  Object.defineProperty(window, "requestIdleCallback", {
    configurable: true,
    value: (callback: IdleRequestCallback) => {
      w.__idle?.push(callback);
      return 0;
    },
  });
  w.__release = () => {
    for (const callback of w.__idle?.splice(0) ?? [])
      callback({ didTimeout: false, timeRemaining: () => 50 });
  };
}

/**
 * Sprint 129 (Ld, call 2; decision 13): the one motion a load of `/` that arrives settled (a tab
 * that loaded it before, Calm stored) may run, the settled frame's arrival. The canvas and its
 * leaders fade in while the 2D's planks, outline, erase marks, leaders, tips and marks fade out:
 * CSS transitions of opacity, fill, stroke and visibility only, 240 ms, linear, no delay, started
 * within `startMs` of the first data-state (MI6's start allowance), so none runs past 240 ms and a
 * frame of that. "Nothing moves" checks admit these on such a load and nothing else. Since sprint
 * 133 the keel's 2D timber fades with the hull's lines on the same transition (Atlas's decision 1,
 * .crew/sprint/133/contract.md VB2), so it is one of the targets, held to the same timing.
 */
export const ARRIVAL = {
  targets:
    "[data-model] > :is(canvas, .model-leaders), main > [data-plan] :is(path[data-plank], .ln-outline, .plank-erase, .ln-leader, .ln-dot, .plank-tip, .plank-marks, [data-keel-timber])",
  properties: ["opacity", "fill", "stroke", "visibility"],
  ms: 240,
  startMs: 100,
};
