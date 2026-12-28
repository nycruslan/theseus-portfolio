import { type Browser, expect, type Page, test } from "@playwright/test";
import { profile as keelAt, LENGTH, sheer } from "../lib/half-model";
import { MOTION } from "./helpers";
import {
  arrived,
  attach,
  BAR,
  type Box,
  bandedBreaks,
  bandedRead,
  box,
  CANVAS,
  canvasFit,
  capAt,
  drawingAt,
  FIRST,
  layoutOf,
  MODEL,
  modelCoverage,
  note,
  outlineCoverage,
  pause,
  phoneBandedRead,
  phoneCanvasBreaks,
  profile,
  REST,
  REVISIONS,
  restPlayed,
  SHOWN,
  stats,
  TITLE,
  textBoxes,
  untilRestPlayed,
  view,
  whole,
} from "./model";
import {
  channelDelta,
  crop,
  deltaE,
  edgeOffsets,
  edges,
  hausdorff,
  type Image,
  pixel,
} from "./pixels";
import { holdRefusal } from "./plan";
import { openModel } from "./webgl";

// Sprint 25, B3 (.crew/sprint/25/contract.md): the white card model's first frame lands on the
// inked profile. B3.1 is the registration, the whole-pixel canvas and the hand-off; B3.7 the
// model's colours. Hooks, and nothing else: `[data-model]` as `[data-plan]`'s next sibling, its
// `data-state` and its one canvas, and the drawing's `.plan-wide`, `.ln-outline`, `[data-plank]`
// and plank numbers. Headless Chromium draws WebGL with SwiftShader: every GPU-dependent number
// here is a floor, and its note says so.
//
// The registration is S4's method (.crew/sprint/24/spike/measure/s4-register.mjs) on what the
// page exposes. The page has no switch to draw the model's outline lines alone, so the check
// compares silhouettes, S4's second measure, which read the same as its outline at every size
// (spike.md, S4's table): the canvas's coverage at `landed` against `.ln-outline` filled, each the
// hull plus the outline's outer half-stroke, at a 50% threshold, edge to edge.
//
// Sprint 27 (.crew/sprint/27/contract.md, amendment 3, decision 11): the hand-off views leave out
// the shown motion slot's box, whose buttons differ between the refused page and the model's by
// the control's own rules; the assertions are the same.

/** Layout's precision: Chromium keeps lengths in 1/64 CSS px (LayoutUnit). */
const LAYOUT = 1 / 64;

const SWIFTSHADER =
  "SwiftShader, headless Chromium's software WebGL: a floor, not a GPU's number";

type Shot = {
  width: number;
  height: number;
  dpr: number;
  scheme: "light" | "dark";
};

/** The shown `[data-motion]` slot's box (the one with client rects), CSS px, or null. */
function shownSlot(page: Page) {
  return page.evaluate((slot) => {
    const el = [...document.querySelectorAll(slot)].find(
      (s) => s.getClientRects().length > 0,
    );
    const r = el?.getBoundingClientRect();
    return r ? { x: r.left, y: r.top, width: r.width, height: r.height } : null;
  }, MOTION);
}

/**
 * One registration: the refused page's outline against the model's frame 1, held on the clock,
 * on the drawing shown at that width (`.plan-wide` from 768 px, `.plan-narrow` below; sprint 26).
 */
async function register(browser: Browser, shot: Shot) {
  const { width, height, dpr, scheme } = shot;
  const name = `${width} x ${height} at DPR ${dpr}, ${scheme}`;
  const drawing = drawingAt(width);
  const layout = layoutOf(drawing);

  // Since Fc (sprint 108) the refused page plays the week's replay in CSS and ends on its last
  // frame held, which redraws the seams' and outline's edges; the drawing the model lands on is the
  // server's, as Full shows it before the chunk. So the reference holds the refusal: the same 2D,
  // no model, no beats (e2e/plan.ts holdRefusal), the control showing Full as the model's page does.
  const off = await openModel(browser, {
    width,
    height,
    dpr,
    scheme,
    refuse: true,
    beats: true,
  });
  await off.context.addInitScript(holdRefusal);
  await off.goto();
  const planBox = await box(off.page, drawing);
  expect(planBox, `${drawing} with WebGL refused, ${name}`).not.toBeNull();
  const clip = whole(planBox as Box);
  // Sprint 126 (Lb2; a red the contract mutant found): below 768 the 1.5x drawing's box runs past
  // the band, which clips it, over the title block's strip, links and control, whose own pixels
  // change between the refused page and the model's; the drawing as seen is its box cut to
  // [data-plan]'s, so "outside the profile's box" is read there.
  const bandBox = await box(off.page, "main > [data-plan]");
  const seen =
    width < 768 && bandBox
      ? (() => {
          const b = whole(bandBox);
          const x = Math.max(clip.x, b.x);
          const y = Math.max(clip.y, b.y);
          return {
            x,
            y,
            width: Math.min(clip.x + clip.width, b.x + b.width) - x,
            height: Math.min(clip.y + clip.height, b.y + b.height) - y,
          };
        })()
      : clip;
  const where = await profile(off.page, drawing);
  expect(where, `the profile's geometry, ${name}`).not.toBeNull();
  const svg = await outlineCoverage(off.page, clip, drawing);
  const offView = await view(off.page);
  const offText = await textBoxes(off.page);
  const numbers = await off.page.evaluate(
    (shown) =>
      [...document.querySelectorAll(`${shown} .plan-plank`)].map((el) => {
        const r = el.getBoundingClientRect();
        return {
          text: (el.textContent ?? "").trim(),
          x: r.left,
          y: r.top,
          width: r.width,
          height: r.height,
        };
      }),
    drawing,
  );
  // The ink and the paper, for B3.1's ink count in the number boxes.
  const tokens = await off.page.evaluate(() => {
    const probe = document.createElement("div");
    document.body.append(probe);
    const read = (name: string) => {
      probe.style.color = `var(${name})`;
      const [r, g, b] = getComputedStyle(probe).color.match(/[\d.]+/g) ?? [];
      return [Number(r), Number(g), Number(b)] as const;
    };
    const out = { ink: read("--foreground"), paper: read("--background") };
    probe.remove();
    return out;
  });
  const regions = {
    title: await box(off.page, TITLE),
    revisions: await box(off.page, REVISIONS),
    bar: await box(off.page, BAR),
  };
  // Sprint 106 (Fa): below 768 main's header is a subgrid spanning the band's row, so its box holds
  // the ship and the model's layer on it; the title region's read sets that layer's box aside there.
  const layer = await box(off.page, `main > ${MODEL}`);
  // The shown motion slot (sprint 27, amendment 3): Off pressed with Full and Calm disabled on the
  // refused page, Full pressed with the model, by the control's own rules; below 768 px its top
  // 12 px lie inside the drawing's box. The hand-off views leave its box out.
  const slot = await shownSlot(off.page);
  await off.close();

  const on = await openModel(browser, {
    width,
    height,
    dpr,
    scheme,
    clock: true,
  });
  await on.goto();
  const state = await on.until(SHOWN, 4, FIRST);
  expect(state, `[data-model] is held at landed on the clock, ${name}`).toBe(
    "landed",
  );
  expect(
    await box(on.page, drawing),
    `${drawing} with the model, ${name}`,
  ).toEqual(planBox);
  const model = await modelCoverage(on.page, clip);
  const onView = await view(on.page);
  const onText = await textBoxes(on.page);
  const motion = await on.page.evaluate(
    () => (window as Window & { __motion?: string[] }).__motion ?? [],
  );
  const errors = [...on.errors];
  await on.close();

  const { limit, hull, ctm } = where as NonNullable<typeof where>;
  const [w, h] = [model.image.width, model.image.height];
  const cut = Math.round((limit - clip.x) * dpr);
  const [svgEdge, glEdge] = [edges(svg.alpha, w, h), edges(model.alpha, w, h)];
  const distance = hausdorff(svgEdge, glEdge, w, h, cut);

  // The sub-pixel offsets, model minus drawing: columns across the sheer (scanning down) and the
  // keel (scanning up), rows across the transom (scanning right). CSS px, + is down or right.
  const device = (x: number, y: number) => ({
    x: Math.round((ctm.a * x + ctm.e - clip.x) * dpr),
    y: Math.round((ctm.d * y + ctm.f - clip.y) * dpr),
  });
  const columns: number[] = [];
  for (let x = 0.15 * LENGTH; x < 0.85 * LENGTH; x += 3 / (layout.s * dpr)) {
    columns.push(device(layout.ox + x * layout.s, 0).x);
  }
  const down = columns.map((x) =>
    Array.from({ length: h }, (_, y) => ({ x, y })),
  );
  const up = columns.map((x) =>
    Array.from({ length: h }, (_, i) => ({ x, y: h - 1 - i })),
  );
  const top = layout.oy + sheer(0) * layout.s;
  const bottom = layout.oy + keelAt(0) * layout.s;
  const rows: { x: number; y: number }[][] = [];
  const from = device(layout.ox - 12, 0).x;
  for (
    let y = top + 0.3 * (bottom - top);
    y < top + 0.7 * (bottom - top);
    y += 1 / dpr
  ) {
    const row = device(0, y).y;
    rows.push(
      Array.from({ length: Math.round(24 * dpr) }, (_, i) => ({
        x: from + i,
        y: row,
      })),
    );
  }
  const offset = (lines: { x: number; y: number }[][]) =>
    stats(edgeOffsets(svg.alpha, model.alpha, w, lines).map((d) => d / dpr));

  // The registration image: magenta where only the drawing's edge is, cyan only the model's.
  const diff: Image = { width: w, height: h, data: new Uint8Array(w * h * 4) };
  for (let i = 0; i < w * h; i++) {
    const [a, b] = [svgEdge[i] ?? 0, glEdge[i] ?? 0];
    diff.data.set(
      [Math.round(255 * (1 - b)), Math.round(255 * (1 - a)), 255, 255],
      i * 4,
    );
  }
  return {
    name,
    max: distance.max / dpr,
    p99: distance.p99 / dpr,
    covered: [distance.a, distance.b],
    sheer: offset(down),
    keel: offset(up),
    transom: offset(rows),
    diff,
    clip,
    seen,
    hull,
    onView,
    offView,
    onText,
    offText,
    numbers,
    tokens,
    regions,
    layer,
    slot,
    motion,
    errors,
  };
}

test("B3.1 the first frame lands on the drawing shown: registered within 1.0 CSS px at DPR 2 and 1.5 at DPR 1 at 1440 on .plan-wide and at 390 x 844 on .plan-narrow (the canvas at 1.5), in both schemes; a whole-pixel canvas on the shown drawing's box at 320 and 390, and from 768 (since sprint 124, La) on [data-plan]'s box by Pixel's band rule, its corner whole px from the drawing's, at 768, 820 and 1024 to 1920; and a hand-off at 1440 and at 390 that changes nothing outside the profile (each region read with an area; below 768 the title block's region less the model's layer, since Fa's header spans the band's row)", async ({
  browser,
}, testInfo) => {
  test.setTimeout(900_000);

  // Registration, asserted at 1440 x 900 and 390 x 844; 1024 x 768, 1920 x 1080, 768 x 1024 and
  // 320 x 568 reported.
  const asserted: Shot[] = [];
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ] as const)
    for (const scheme of ["light", "dark"] as const)
      for (const dpr of [1, 2]) asserted.push({ width, height, dpr, scheme });
  const reported: Shot[] = [];
  for (const [width, height] of [
    [1024, 768],
    [1920, 1080],
  ] as const)
    for (const dpr of [1, 2])
      reported.push({ width, height, dpr, scheme: "light" });
  for (const [width, height] of [
    [768, 1024],
    [320, 568],
  ] as const)
    reported.push({ width, height, dpr: 2, scheme: "light" });

  for (const shot of [...asserted, ...reported]) {
    const r = await register(browser, shot);
    const bound = shot.dpr === 2 ? 1.0 : 1.5;
    const gated = asserted.includes(shot);
    note(
      testInfo,
      "registration",
      `${r.name} on ${drawingAt(shot.width)}: Hausdorff ${r.max.toFixed(2)} CSS px (p99 ${r.p99.toFixed(2)}), ${gated ? `bound ${bound}` : "reported"}; S4 measured 1.0 at DPR 1 and 0.71 at DPR 2 at 1440, 1.0 at 390 at DPR 1 and 0.5 at DPR 2. Mean edge offset, model minus drawing: sheer ${r.sheer.median} (max ${r.sheer.max}, ${r.sheer.n} columns), keel ${r.keel.median} (max ${r.keel.max}), transom ${r.transom.median} (max ${r.transom.max}); S4 at most 0.64. ${SWIFTSHADER}.`,
    );
    expect
      .soft(r.covered[0], `the drawing's silhouette edge has pixels, ${r.name}`)
      .toBeGreaterThan(0);
    expect
      .soft(r.covered[1], `the model's silhouette edge has pixels, ${r.name}`)
      .toBeGreaterThan(0);
    if (gated) {
      expect
        .soft(
          r.max,
          `the model's outline on .ln-outline (Hausdorff, CSS px), ${r.name}`,
        )
        .toBeLessThanOrEqual(bound);
    }
    if (
      (shot.width === 1440 || shot.width === 390) &&
      shot.scheme === "light"
    ) {
      await attach(testInfo, `registration ${r.name}.png`, r.diff);
    }
    expect.soft(r.errors, `console errors, ${r.name}`).toEqual([]);

    // The hand-off at 1440, DPR 1, and at 390, DPR 2 (the canvas at 1.5): from the Off page to
    // frame 1. The views are device pixels; the boxes CSS px.
    const handOff =
      shot.scheme === "light" &&
      ((shot.width === 1440 && shot.dpr === 1) ||
        (shot.width === 390 && shot.dpr === 2));
    if (handOff) {
      const { dpr } = shot;
      const changed = channelDelta(r.onView, r.offView);
      const [vw, vh] = [r.onView.width, r.onView.height];
      const at = (x: number, y: number) =>
        x < vw && y < vh ? (changed[y * vw + x] ?? 0) : 0;
      const within = (x: number, y: number, b: Box | null | undefined) =>
        Boolean(
          b &&
            x >= b.x * dpr &&
            x < (b.x + b.width) * dpr &&
            y >= b.y * dpr &&
            y < (b.y + b.height) * dpr,
        );
      const masked = r.slot ? whole(r.slot) : null;
      const differing = (b: Box | null, skip?: Box) => {
        if (!b) return Number.NaN;
        const c = whole(b);
        let n = 0;
        for (let y = c.y * dpr; y < (c.y + c.height) * dpr; y++)
          for (let x = c.x * dpr; x < (c.x + c.width) * dpr; x++) {
            if (within(x, y, skip) || within(x, y, masked)) continue;
            if (at(x, y) > 0) n++;
          }
        return n;
      };
      for (const [label, region] of Object.entries(r.regions)) {
        expect(region, `${label}'s box, ${r.name}`).not.toBeNull();
        // A region with no box reads nothing (sprint 106's bare mutant set main's header to
        // display: contents, a 0 x 0 box, and passed on nothing), so each must have an area.
        expect
          .soft(
            (region?.width ?? 0) > 0 && (region?.height ?? 0) > 0,
            `${label}'s box has an area, ${r.name}: ${JSON.stringify(region)}`,
          )
          .toBe(true);
        // Below 768 the title block's box spans the band's row since Fa, so the model's layer in it
        // (the hull the hand-off paints) is set aside: no title text may change, the ship may.
        const skip =
          label === "title" && shot.width < 768 && r.layer
            ? r.layer
            : undefined;
        expect
          .soft(
            differing(region, skip),
            `pixels of ${label}${skip ? " (the model's layer set aside, below 768)" : ""} that change at the hand-off, ${r.name}`,
          )
          .toBe(0);
      }
      const profileBox = whole({
        x: r.hull.x - 2,
        y: r.hull.y - 2,
        width: r.hull.width + 4,
        height: r.hull.height + 4,
      });
      expect
        .soft(
          differing(r.seen, profileBox),
          `pixels of the drawing outside the profile's box that change at the hand-off, ${r.name}`,
        )
        .toBe(0);
      expect
        .soft(
          r.onText,
          `every text node's box, frame 1 against the Off page, ${r.name}`,
        )
        .toEqual(r.offText);
      expect
        .soft(
          r.motion,
          `animationstart or transitionrun as the canvas appears, ${r.name}`,
        )
        .toEqual([]);
      // The wide drawing's plank numbers paint above the canvas (the narrow one has none).
      if (shot.width === 1440) {
        expect(
          r.numbers.length,
          "plank numbers in the wide drawing",
        ).toBeGreaterThan(0);
        // Build note 6: the numbers paint above the canvas. Each number box's ink pixels, nearer
        // --foreground's luminance than --background's, on frame 1 against the Off page. The spans
        // are the only elements above the canvas, so Chromium composites them in their own
        // transparent layer, and composited text loses LCD anti-aliasing on a runner that has it:
        // every glyph edge shifts, so a pixel-identical box fails with nothing wrong. The count
        // survives it; a covered or hidden number drops to near 0 (decision 14). The bound is half:
        // CI's LCD-to-grayscale shift took the smallest glyph, "7", from 22 ink pixels to 17 (77%),
        // and a covered number falls to 0, so half still bites.
        const luma = ([r0 = 0, g0 = 0, b0 = 0]: readonly number[]) =>
          0.2126 * r0 + 0.7152 * g0 + 0.0722 * b0;
        const [inkL, paperL] = [luma(r.tokens.ink), luma(r.tokens.paper)];
        const inked = (image: Image, b: Box) => {
          const c = whole(b);
          let n = 0;
          for (let y = c.y; y < c.y + c.height; y++)
            for (let x = c.x; x < c.x + c.width; x++) {
              const l = luma(pixel(image, x, y));
              if (Math.abs(l - inkL) < Math.abs(l - paperL)) n++;
            }
          return n;
        };
        const ink = r.numbers.map((n) => ({
          text: n.text,
          off: inked(r.offView, n),
          on: inked(r.onView, n),
        }));
        note(
          testInfo,
          "number ink",
          `ink pixels per number box, frame 1 / Off: ${ink.map((n) => `${n.text} ${n.on}/${n.off}`).join(", ")}.`,
        );
        expect
          .soft(
            ink.filter((n) => n.off === 0).map((n) => n.text),
            "plank numbers with no ink on the Off page",
          )
          .toEqual([]);
        expect
          .soft(
            ink
              .filter((n) => n.on === 0 || n.on < 0.5 * n.off)
              .map((n) => `${n.text} ${n.on}/${n.off}`),
            "plank numbers that keep under half the Off page's ink at frame 1 (build note 6; composited text loses LCD anti-aliasing, which took CI's smallest glyph from 22 ink pixels to 17)",
          )
          .toEqual([]);
        let strong = 0;
        const c = r.clip;
        const handoff: Image = {
          width: c.width,
          height: c.height,
          data: new Uint8Array(c.width * c.height * 4),
        };
        for (let y = 0; y < c.height; y++)
          for (let x = 0; x < c.width; x++) {
            const d = at(c.x + x, c.y + y);
            if (d > 48) strong++;
            const v = Math.min(255, d * 4);
            handoff.data.set([v, v, v, 255], (y * c.width + x) * 4);
          }
        note(
          testInfo,
          "hand-off",
          `1440 x 900 at DPR 1: ${strong} of ${c.width * c.height} px in the drawing's box change by more than 48 levels at frame 1, against S4's 4,891 of 667,850 (before the numbers and seams were fixed); judged with Iris on the diff image. ${SWIFTSHADER}.`,
        );
        await attach(
          testInfo,
          "hand-off 1440 dpr1 (black is unchanged).png",
          handoff,
        );
        await attach(
          testInfo,
          "hand-off 1440 dpr1 frame 1.png",
          crop(r.onView, c.x, c.y, c.width, c.height),
        );
      }
    }
  }

  // The whole-pixel canvas, at eight widths and two DPRs: the buffer is the CSS size times the
  // ratio, the cap (1.5 below 768 px, 2 from it), and the CSS size the shown drawing's box. Layout
  // keeps lengths in 1/64 px, so at 1.5 a buffer of 320 rows asks for 213.333 CSS px and gets
  // 213.328: the product agrees to layout's own precision, a 64th of a CSS px times the ratio.
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [768, 1024],
    [820, 1180],
    [1024, 768],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
  ] as const) {
    for (const dpr of [1, 2]) {
      const where = `${width} x ${height} at DPR ${dpr}`;
      const ratio = capAt(width, dpr);
      const run = await openModel(browser, { width, height, dpr });
      await run.goto();
      // At rest: the cap holds on the rest frame, while a slow move may step the ratio down
      // (contract, "Quality"), as SwiftShader under load does. Since Fb the replay plays on the
      // rest frame with its own ladder, so the cap is read once it is over.
      await restPlayed(run, [...REST], FIRST);
      expect(
        await run.page.locator(CANVAS).count(),
        `one canvas, ${where}`,
      ).toBe(1);
      const fit = await canvasFit(run.page);
      const banded = await bandedRead(run.page);
      const phone = await phoneBandedRead(run.page);
      const phoneBreaks = width < 768 ? await phoneCanvasBreaks(run.page) : [];
      await run.close();
      const [bw = 0, bh = 0] = fit.buffer ?? [];
      const [cw = 0, ch = 0] = fit.css ?? [];
      const [pw = 0, ph = 0] = fit.plan ?? [];
      note(
        testInfo,
        "canvas",
        `${where}: buffer ${bw} x ${bh}, CSS ${cw} x ${ch}, ${fit.drawing} ${pw} x ${ph}, ratio ${ratio}`,
      );
      expect
        .soft(fit.drawing, `the drawing shown, ${where}`)
        .toBe(drawingAt(width));
      expect
        .soft(
          Number.isInteger(bw) && Number.isInteger(bh),
          `whole buffer, ${where}`,
        )
        .toBe(true);
      expect
        .soft(
          [Math.abs(cw * ratio - bw), Math.abs(ch * ratio - bh)].every(
            (d) => d <= LAYOUT * ratio + 1e-3,
          ),
          `the canvas's CSS size x the ratio equals its buffer (${cw} x ${ch} x ${ratio} against ${bw} x ${bh}), ${where}`,
        )
        .toBe(true);
      // Sprint 124 (La, .crew/sprint/124/contract.md, "Budgets"): from 768 the canvas is the part
      // of the drawing's box the band shows, never the drawing's box (2.6 Mpx unclipped at 1440), so
      // its box is held to the band by Pixel's rule (model.ts bandedBreaks) where it was held to the
      // drawing's. Sprint 126 (Lb2, .crew/sprint/126/contract.md, "Kept checks this moves" and
      // "Budgets"): below 768 too, to Pixel's reach: the canvas no larger than the scroller's content
      // width by the band's height (model.ts phoneBandedRead), where until then it was the 1x narrow
      // drawing's box; the 1.5x drawing's box (641 x 428 in the stand-in) it never is.
      if (width >= 768)
        expect
          .soft(
            bandedBreaks(banded),
            `the canvas on [data-plan]'s box, whole px from ${fit.drawing}'s corner (${JSON.stringify(banded)}), ${where}`,
          )
          .toEqual([]);
      else {
        // Fix round 2: the reach read in the band's content by the canvas's own translate (a bow
        // frame's half-pixel slide), and a short phone window, which keeps the uncropped drawing and
        // no scroller (Forge), held to the drawing's box as before (model.ts phoneCanvasBreaks).
        expect
          .soft(
            phoneBreaks,
            `the canvas on the band's reach (the scroller's content width by [data-plan]'s height), whole px from ${fit.drawing}'s corner, or on the drawing's box without a scroller (${JSON.stringify(phone)}), ${where}`,
          )
          .toEqual([]);
        expect
          .soft(
            bw * bh,
            `the canvas's buffer ${bw} x ${bh} against the scroller's content width x the band's height at the ${ratio} cap, or the drawing's box without one (${pw} x ${ph}), ${where}`,
          )
          .toBeLessThanOrEqual(
            phone.band
              ? Math.ceil(phone.band.width * ratio) *
                  Math.ceil(phone.band.height * ratio)
              : Math.ceil(pw * ratio + 1) * Math.ceil(ph * ratio + 1),
          );
      }
    }
  }
});

/**
 * A point inside each plank as the visitor sees it, in CSS px: the plank box's centre, or the
 * nearest point to it inside the hull, `margin` units clear of the outline and the leaders, and
 * clear of the plank numbers, so it reads the fill alone. On the narrow drawing, whose planks are 8
 * units deep (CSS px at 390) and whose lowest boxes run past the keel, the point is also inside the
 * plank itself, 1.5 units clear of its seams and 1.5 more clear of the outline (its half-stroke and
 * anti-aliasing), vetted at the centre of each CSS pixel pixel() reads; a plank with no such point (5.0, a sliver above the keel)
 * takes 1 unit from its seams, and says so in `margin`. The wide drawing's 4-unit margin keeps the
 * point off both.
 */
function plankPoints(page: Page, drawing = ".plan-wide") {
  return page.evaluate((shown) => {
    const svg = document.querySelector<SVGSVGElement>(`${shown} svg`);
    const hull = svg?.querySelector<SVGPathElement>("clipPath path");
    // Every leader, and since decision 14 the phone's dots (circle.ln-dot) with their own inclined
    // leaders, which lie on a plank's face: the point keeps a pixel clear of each dot's disc.
    const leaders = [
      ...(svg?.querySelectorAll<SVGPathElement>(".ln-leader") ?? []),
    ];
    const m = svg?.getScreenCTM();
    if (!svg || !hull || !m) return [];
    const dots = [
      ...svg.querySelectorAll<SVGCircleElement>("circle.ln-dot"),
    ].map((c) => ({
      x: m.a * c.cx.baseVal.value + m.e,
      y: m.d * c.cy.baseVal.value + m.f,
      r: c.r.baseVal.value * m.a,
    }));
    const narrow = shown === ".plan-narrow";
    const numbers = [...document.querySelectorAll(`${shown} .plan-plank`)].map(
      (n) => n.getBoundingClientRect(),
    );
    const css = (x: number, y: number) => ({
      x: m.a * x + m.e,
      y: m.d * y + m.f,
    });
    const around = (r: number) =>
      [
        [0, 0],
        [-r, 0],
        [r, 0],
        [0, -r],
        [0, r],
      ] as const;
    const clear = (
      plank: SVGPathElement,
      x: number,
      y: number,
      margin: number,
    ) => {
      const outline = narrow ? margin + 1.5 : margin;
      for (const [dx, dy] of around(outline)) {
        const p = new DOMPoint(x + dx, y + dy);
        if (!hull.isPointInFill(p) || leaders.some((l) => l.isPointInStroke(p)))
          return false;
      }
      if (narrow)
        for (const [dx, dy] of around(margin))
          if (!plank.isPointInFill(new DOMPoint(x + dx, y + dy))) return false;
      const c = css(x, y);
      if (dots.some((d) => Math.hypot(c.x - d.x, c.y - d.y) < d.r + 1))
        return false;
      return !numbers.some(
        (r) =>
          c.x > r.left - 3 &&
          c.x < r.right + 3 &&
          c.y > r.top - 3 &&
          c.y < r.bottom + 3,
      );
    };
    return [...svg.querySelectorAll<SVGPathElement>("[data-plank]")].map(
      (plank) => {
        const b = plank.getBBox();
        const [cx, cy] = [b.x + b.width / 2, b.y + b.height / 2];
        let best: {
          x: number;
          y: number;
          d: number;
          margin: number;
          read?: { x: number; y: number };
        } | null = null;
        for (const margin of narrow ? [1.5, 1] : [4]) {
          if (narrow) {
            // A unit's margin is under a CSS px, so the point is vetted where pixel() reads it: the
            // centre of the CSS pixel it rounds to. Sprint 101's 380 px strip left 5.0 a 3 px sliver
            // between its seam and the outline, and a point vetted at y .75 read the next pixel
            // down, the outline's anti-aliasing (.crew/sprint/101).
            const [from, to] = [
              css(b.x, b.y),
              css(b.x + b.width, b.y + b.height),
            ];
            for (let i = Math.floor(from.x); i <= Math.ceil(to.x); i++)
              for (let j = Math.floor(from.y); j <= Math.ceil(to.y); j++) {
                const x = (i + 0.5 - m.e) / m.a;
                const y = (j + 0.5 - m.f) / m.d;
                const d = Math.hypot(x - cx, y - cy);
                if ((!best || d < best.d) && clear(plank, x, y, margin))
                  best = { x, y, d, margin, read: { x: i, y: j } };
              }
          } else
            for (let x = b.x + margin; x <= b.x + b.width - margin; x += 1)
              for (let y = b.y + margin; y <= b.y + b.height - margin; y += 1) {
                const d = Math.hypot(x - cx, y - cy);
                if ((!best || d < best.d) && clear(plank, x, y, margin))
                  best = { x, y, d, margin };
              }
          if (best) break;
        }
        const at = best ? (best.read ?? css(best.x, best.y)) : null;
        return {
          id: plank.getAttribute("data-plank") ?? "",
          at,
          centre: best?.d === 0,
          margin: best?.margin ?? null,
        };
      },
    );
  }, drawing);
}

/** A token as the page paints it, [r, g, b], through a 2D canvas. */
function token(page: Page, name: string) {
  return page.evaluate((prop) => {
    const probe = document.createElement("div");
    probe.style.color = `var(${prop})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return [0, 0, 0];
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }, name);
}

/** Canvas pixels within ΔE 10 of `accent`, each composited over the page's background. */
function copper(image: Image, accent: number[], ground: number[]) {
  let n = 0;
  for (let i = 0; i < image.width * image.height; i++) {
    const a = (image.data[i * 4 + 3] ?? 0) / 255;
    if (a < 0.02) continue;
    const rgb = [0, 1, 2].map(
      (c) => (image.data[i * 4 + c] ?? 0) * a + (ground[c] ?? 0) * (1 - a),
    );
    if (deltaE(rgb, accent) < 10) n++;
  }
  return n;
}

test("B3.7 the model shows the record in the drawing's colours, and nothing copper: at 1440 and at 390 x 844, at frame 1 each plank's fill is within 8 levels of the drawing's in both schemes, no canvas pixel is within ΔE 10 of --accent at frame 1 or settled, and a scheme change while settled draws exactly one frame in the other scheme's colours, then stops", async ({
  browser,
}, testInfo) => {
  test.setTimeout(600_000);
  for (const size of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ])
    for (const scheme of ["light", "dark"] as const) {
      const other = scheme === "light" ? "dark" : "light";
      const drawing = drawingAt(size.width);
      const at = `${scheme} at ${size.width}`;
      const off = await openModel(browser, { ...size, scheme, refuse: true });
      await off.goto();
      const points = await plankPoints(off.page, drawing);
      const offView = await view(off.page);
      const accent = await token(off.page, "--accent");
      const ground = await token(off.page, "--background");
      const planBox = await box(off.page, drawing);
      await off.close();
      expect(points.length, `planks in ${drawing}, ${at}`).toBe(22);
      const tight = points.filter((p) => p.margin === 1).map((p) => p.id);
      if (tight.length)
        note(
          testInfo,
          "plank points",
          `${at}: read 1 unit from their seams (no point 1.5 clear): ${tight.join(", ")}.`,
        );
      expect
        .soft(
          points.filter((p) => !p.at).map((p) => p.id),
          `planks with no point clear of their seams and numbers, ${at}`,
        )
        .toEqual([]);

      const run = await openModel(browser, { ...size, scheme, clock: true });
      await run.goto();
      expect(await run.until(SHOWN, 4, FIRST), `frame 1 is landed, ${at}`).toBe(
        "landed",
      );
      const onView = await view(run.page);
      const off8 = points.flatMap((p) => {
        if (!p.at) return [];
        const [a, b] = [
          pixel(onView, p.at.x, p.at.y),
          pixel(offView, p.at.x, p.at.y),
        ];
        const d = Math.max(
          ...[0, 1, 2].map((c) => Math.abs((a[c] ?? 0) - (b[c] ?? 0))),
        );
        return d > 8
          ? [`${p.id}: model ${a.slice(0, 3)} against drawing ${b.slice(0, 3)}`]
          : [];
      });
      expect
        .soft(
          off8,
          `plank fills more than 8 levels from the drawing's at frame 1, ${at}`,
        )
        .toEqual([]);
      const clip = whole(planBox as Box);
      const landed = await modelCoverage(run.page, clip);
      expect
        .soft(
          copper(landed.image, accent, ground),
          `canvas pixels within ΔE 10 of --accent at frame 1, ${at}`,
        )
        .toBe(0);
      expect(
        await untilRestPlayed(run, ["settled"], 50, 60_000),
        `settled on the clock, ${at}`,
      ).toBe("settled");
      const settled = await modelCoverage(run.page, clip);
      expect
        .soft(
          copper(settled.image, accent, ground),
          `canvas pixels within ΔE 10 of --accent settled, ${at}`,
        )
        .toBe(0);

      // The scheme switched while settled: exactly one frame in the other scheme's colours, then
      // nothing (Lens's nit on #72: a regression that redraws several times must fail).
      const before = (await run.frames()).length;
      await run.page.emulateMedia({ colorScheme: other });
      await pause(300);
      await run.step(200);
      const redrawn = (await run.frames()).length - before;
      const switched = await modelCoverage(run.page, clip);
      await run.step(3000);
      await pause(300);
      const after = (await run.frames()).length - before;
      expect
        .soft(redrawn, `frames drawn on the switch to ${other}, ${size.width}`)
        .toBe(1);
      expect
        .soft(
          after - redrawn,
          `frames drawn in the 3 s after the switch to ${other}, ${size.width}`,
        )
        .toBe(0);
      // The same tab reloaded in the other scheme opens settled: the reference frame.
      await run.page.reload();
      await run.page.evaluate(() => document.fonts.ready);
      expect(
        await run.until(["settled"], 16, FIRST),
        `a reload opens settled, ${other} at ${size.width}`,
      ).toBe("settled");
      // Since sprint 129 (Ld) a reload opens settled with the arrival's 240 ms fade, in real time
      // off the clock: the reference is shot once it has run out (e2e/model.ts arrived), as G5's.
      await arrived(run.page);
      const reference = await modelCoverage(run.page, clip);
      const d = channelDelta(switched.image, reference.image);
      let covered = 0;
      let differ = 0;
      for (let i = 0; i < d.length; i++) {
        const a = Math.max(switched.alpha[i] ?? 0, reference.alpha[i] ?? 0);
        if (a < 0.02) continue;
        covered++;
        if ((d[i] ?? 0) > 8) differ++;
      }
      note(
        testInfo,
        "scheme switch",
        `${scheme} to ${other} at ${size.width}: ${redrawn} frames on the switch, ${after - redrawn} after; ${differ} of ${covered} covered px more than 8 levels from a settled load in ${other}. ${SWIFTSHADER}.`,
      );
      expect(
        covered,
        `covered canvas pixels after the switch to ${other}, ${size.width}`,
      ).toBeGreaterThan(0);
      expect
        .soft(
          differ / covered,
          `share of the canvas off a settled ${other} load after the switch, ${size.width}`,
        )
        .toBeLessThanOrEqual(0.01);
      if (scheme === "light")
        await attach(
          testInfo,
          `settled at ${size.width}, switched to dark.png`,
          switched.image,
        );
      expect.soft(run.errors, `console errors, ${at}`).toEqual([]);
      await run.close();
    }
});
