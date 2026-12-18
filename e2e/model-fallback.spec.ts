import { type Browser, expect, type Page, test } from "@playwright/test";
import { FACE_FROM, faceRead } from "./face";
import {
  type Drawing,
  drawing,
  drawingAt,
  FIRST,
  MODEL,
  pause,
  REST,
  restPlayed,
} from "./model";
import { beatsDone } from "./plan";
import { type ModelOptions, openModel } from "./webgl";

// Sprint 26, B3.14 and B3.15 (.crew/sprint/26/contract.md, "Riders (code)"): when the model can no
// longer show mid-visit, the drawing comes back whole, as the Off page draws it. Forced colours
// switched on hide `[data-model]` and the hollow rule lets go; a lost WebGL context deletes
// `data-state`, so the planks fill and the numbers return, and a restore brings the model back at
// rest with one frame. At a desktop's width and a phone's: the wide drawing has plank numbers and
// leaders, the narrow one fills alone.

const SIZES = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
] as const;

/** The Off page's drawing at a size and in a colour mode: what "whole" means there. */
async function offDrawing(browser: Browser, options: ModelOptions) {
  const off = await openModel(browser, { ...options, refuse: true });
  await off.goto();
  // Since Fc (sprint 108) the refused page plays the week's replay in CSS: the Off page's drawing
  // is the one after it (e2e/plan.ts beatsDone).
  await beatsDone(off.page);
  const seen = await drawing(off.page);
  await off.close();
  return seen;
}

/** The drawing against the Off page's: the same planks in the same fills, numbers and leaders. */
function expectWhole(seen: Drawing, off: Drawing, when: string) {
  expect
    .soft(
      off.planks.filter((p) => p.alpha === 0).map((p) => p.id),
      `the Off page's planks with a transparent fill, ${when}`,
    )
    .toEqual([]);
  expect
    .soft(
      seen.planks.filter((p) => p.alpha === 0).map((p) => `${p.id} ${p.fill}`),
      `planks with a transparent fill ${when}`,
    )
    .toEqual([]);
  expect
    .soft(
      Object.fromEntries(seen.planks.map((p) => [p.id, p.fill])),
      `each plank's fill ${when}, against the Off page's`,
    )
    .toEqual(Object.fromEntries(off.planks.map((p) => [p.id, p.fill])));
  expect
    .soft(seen.numbers, `plank numbers shown ${when}, against the Off page's`)
    .toEqual(off.numbers);
  expect
    .soft(seen.leaders, `leaders shown ${when}, against the Off page's`)
    .toBe(off.leaders);
}

/** `[data-model]`'s boxes and whether the drawing's centre hits anything inside it. */
function layer(page: Page) {
  return page.evaluate((model) => {
    const el = document.querySelector(model);
    const plan = document.querySelector("[data-plan]")?.getBoundingClientRect();
    const hit =
      plan &&
      document.elementFromPoint(
        plan.left + plan.width / 2,
        plan.top + plan.height / 2,
      );
    return {
      boxes:
        (el?.getClientRects().length ?? 0) +
        (el?.querySelector("canvas")?.getClientRects().length ?? 0),
      hit: Boolean(hit?.closest(model)),
    };
  }, MODEL);
}

/**
 * Each switching number on the wide drawing (a `plan-out-<tier>` span: in its plank above its
 * tier's scale, led out below it) against its own leader, `path.ln-leader[data-lead=<seat>]`. While
 * its tier holds (--led 1) the leader shows and the number hangs centred 1 px under the leader's
 * lower end; otherwise the leader is hidden. Lens on sprint 101: after a settled Full load, print and
 * forced colours drop the model, so the 2D's own rule must place the number again
 * (.crew/sprint/101/interface.md, "Led-out numbers go below the hull").
 */
function switching(page: Page) {
  return page.evaluate(() => {
    const wide = document.querySelector(".sheet > [data-plan] > .plan-wide");
    const shown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const spans = [
      ...(wide?.querySelectorAll(':scope > span[class*="plan-out-"]') ?? []),
    ].filter(shown);
    const wrong: string[] = [];
    let led = 0;
    for (const span of spans) {
      const text = (span.textContent ?? "").trim();
      const seat = wide
        ?.querySelector(`path[data-plank][data-sprint="${text}"]`)
        ?.getAttribute("data-plank");
      const leader = seat
        ? wide?.querySelector<SVGPathElement>(
            `path.ln-leader[data-lead="${seat}"]`,
          )
        : null;
      const out =
        getComputedStyle(span).getPropertyValue("--led").trim() === "1";
      const drawn = Boolean(leader && shown(leader));
      if (!out) {
        if (drawn) wrong.push(`${text}: in its plank, its leader drawn`);
        continue;
      }
      led++;
      const m = leader?.getScreenCTM();
      if (!leader || !m || !drawn) {
        wrong.push(
          `${text}: led out, its leader ${leader ? "hidden" : "missing"}`,
        );
        continue;
      }
      const length = leader.getTotalLength();
      const [a, b] = [0, length].map((at) =>
        leader.getPointAtLength(at).matrixTransform(m),
      );
      const foot = (a?.y ?? 0) > (b?.y ?? 0) ? a : b;
      const r = span.getBoundingClientRect();
      const dx = (r.left + r.right) / 2 - (foot?.x ?? Number.NaN);
      const dy = r.top - (foot?.y ?? Number.NaN);
      if (!(Math.abs(dx) <= 1 && dy >= 0 && dy <= 2))
        wrong.push(
          `${text}: its box's top centre (${((r.left + r.right) / 2).toFixed(1)}, ${r.top.toFixed(1)}) against its leader's foot (${foot?.x.toFixed(1)}, ${foot?.y.toFixed(1)})`,
        );
    }
    return { spans: spans.length, led, wrong };
  });
}

/** Every switching number where its leader puts it, `when`; at least one led out from 768. */
async function expectAtLeaders(page: Page, wide: boolean, when: string) {
  const read = await switching(page);
  expect
    .soft(read.wrong, `switching numbers off their leaders' feet ${when}`)
    .toEqual([]);
  if (wide)
    expect
      .soft(read.led, `switching numbers led out ${when}`)
      .toBeGreaterThan(0);
}

test("B3.14 forced colours switched on mid-visit, at 1440 and at 390 x 844, settled: [data-model] has no box and takes no hit, and the drawing is whole, every plank filled as the Off page fills it in forced colours, the wide drawing's numbers and leaders shown; switched back, the model shows again with no loft. After that settled Full load, in forced colours and in print, each switching number on the wide drawing hangs at its own leader's foot where its tier leads it out (Lens on sprint 101), and from 1024 the plank's face shows its flat form alone, the full form hidden (sprint 118, Lens on b377e7b)", async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  for (const size of SIZES) {
    const at = `at ${size.width} x ${size.height}`;
    const drawn = drawingAt(size.width);
    const off = await offDrawing(browser, { ...size, forcedColors: "active" });
    expect(
      off.planks.length,
      `planks on the Off page in forced colours, ${at}`,
    ).toBe(22);
    if (drawn === ".plan-wide") {
      expect(
        off.numbers.length,
        `plank numbers on the Off page in forced colours, ${at}`,
      ).toBeGreaterThan(0);
      expect(
        off.leaders,
        `leaders on the Off page in forced colours, ${at}`,
      ).toBeGreaterThan(0);
    }

    const run = await openModel(browser, size);
    await run.goto();
    await run.waitFor([...REST], FIRST);
    await pause(300);
    expect
      .soft(
        (await layer(run.page)).boxes,
        `[data-model]'s boxes settled, ${at}`,
      )
      .toBeGreaterThan(0);
    const statesBefore = (await run.states()).length;
    const framesBefore = (await run.frames()).length;

    await run.page.emulateMedia({ forcedColors: "active" });
    await pause(500);
    const forced = await layer(run.page);
    expect
      .soft(
        forced.boxes,
        `boxes of [data-model] and its canvas in forced colours, ${at}`,
      )
      .toBe(0);
    expect
      .soft(
        forced.hit,
        `the drawing's centre hits [data-model] in forced colours, ${at}`,
      )
      .toBe(false);
    expectWhole(
      await drawing(run.page),
      off,
      `in forced colours mid-visit ${at}`,
    );
    await expectAtLeaders(
      run.page,
      drawn === ".plan-wide",
      `in forced colours mid-visit ${at}`,
    );
    // Sprint 118 (Ha; Lens on b377e7b): from 1024 the plank's face lies over the drawing in its
    // flat form wherever the 2D sheet shows, so forced colours after the settle show the flat form
    // alone, never the full one over the sheet.
    if (size.width >= FACE_FROM)
      expect
        .soft(
          (await faceRead(run.page)).shownForm,
          `the face's shown form in forced colours mid-visit ${at}`,
        )
        .toBe("flat");

    await run.page.emulateMedia({ forcedColors: "none" });
    await pause(800);
    const back = await layer(run.page);
    const states = (await run.states()).slice(statesBefore).map((s) => s.state);
    const frames = (await run.frames()).length - framesBefore;
    testInfo.annotations.push({
      type: "forced colours",
      description: `${at}: states after the switch on and back ${states.join(" > ") || "none"}; ${frames} frames drawn over both switches.`,
    });
    expect
      .soft(back.boxes, `[data-model]'s boxes after forced colours go, ${at}`)
      .toBeGreaterThan(0);
    expect
      .soft(await run.state(), `data-state after forced colours go, ${at}`)
      .toMatch(/^(settled|still)$/);
    expect
      .soft(
        states.filter((s) => s === "landed" || s === "lofting"),
        `landed or lofting states over the switches, ${at}`,
      )
      .toEqual([]);
    await run.page.emulateMedia({ media: "print" });
    await pause(300);
    await expectAtLeaders(
      run.page,
      drawn === ".plan-wide",
      `in print after the settled Full load ${at}`,
    );
    // Sprint 118 (Ha; Lens on b377e7b): on paper the drawing is the 2D sheet, so the face prints
    // its flat form alone, after a settled Full load too.
    if (size.width >= FACE_FROM)
      expect
        .soft(
          (await faceRead(run.page)).shownForm,
          `the face's shown form in print after the settled Full load ${at}`,
        )
        .toBe("flat");
    await run.page.emulateMedia({ media: "screen" });
    expect.soft(run.errors, `console errors, ${at}`).toEqual([]);
    await run.close();
  }
});

test("B3.15 a lost context, at 1440 and at 390 x 844, settled: loseContext() on the model's own context removes data-state within 2 frames, so the drawing is the Off page's, planks filled and numbers shown; restoreContext() returns the state at rest with 1 frame drawn and the drawing hollow again, its numbers those shown at rest before the loss", async ({
  browser,
}, testInfo) => {
  test.setTimeout(300_000);
  for (const size of SIZES) {
    const at = `at ${size.width} x ${size.height}`;
    const off = await offDrawing(browser, size);
    expect(off.planks.length, `planks on the Off page, ${at}`).toBe(22);

    const run = await openModel(browser, size);
    await run.goto();
    const rest = await restPlayed(run, [...REST], FIRST);
    await pause(300);
    const hollow = await drawing(run.page);
    expect
      .soft(
        hollow.planks.filter((p) => p.alpha > 0).map((p) => p.id),
        `planks filled under the model at rest before the loss, ${at}`,
      )
      .toEqual([]);

    const frames = await run.loseCounted();
    testInfo.annotations.push({
      type: "lost context",
      description: `${at}: data-state went ${frames} animation frames after loseContext(); ${hollow.numbers.length} numbers shown at rest before it.`,
    });
    expect(frames, `a context to lose, ${at}`).not.toBeNaN();
    expect
      .soft(
        frames,
        `animation frames from loseContext() to no data-state (-1: never), ${at}`,
      )
      .toBeGreaterThanOrEqual(0);
    expect
      .soft(
        frames,
        `animation frames from loseContext() to no data-state, ${at}`,
      )
      .toBeLessThanOrEqual(2);
    await pause(300);
    expectWhole(await drawing(run.page), off, `with the context lost ${at}`);

    const before = (await run.frames()).length;
    expect(await run.restore(), `a lost context to restore, ${at}`).toBe(true);
    await run.waitFor([...REST], 10_000);
    await pause(1000);
    expect
      .soft(await run.state(), `data-state after restoreContext(), ${at}`)
      .toBe(rest);
    expect
      .soft(
        (await run.frames()).length - before,
        `frames drawn after restoreContext(), ${at}`,
      )
      .toBe(1);
    const again = await drawing(run.page);
    expect
      .soft(
        again.planks.filter((p) => p.alpha > 0).map((p) => p.id),
        `planks filled under the model after the restore, ${at}`,
      )
      .toEqual([]);
    // Since Ea the hollow drawing in Full keeps every number it letters, riding its plank (.crew/
    // sprint/100/first-contract.md, E1; B3.16), so "hollow again" is the rest state before the loss.
    expect
      .soft(
        again.numbers,
        `plank numbers shown after the restore against those at rest before the loss, ${at}`,
      )
      .toEqual(hollow.numbers);
    expect.soft(run.errors, `console errors, ${at}`).toEqual([]);
    await run.close();
  }
});
