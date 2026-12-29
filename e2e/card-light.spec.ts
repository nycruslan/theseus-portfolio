import {
  type Browser,
  expect,
  type Page,
  type TestInfo,
  test,
} from "@playwright/test";
import {
  aroundKey,
  atFoot,
  bySeat,
  COVER_STEP,
  coverOf,
  deepPlanks,
  halo,
  LAP_RANGE,
  LAP_UNDER_INK,
  LED_MOST,
  LIGHT_WINDOWS,
  type LightWindow,
  lands,
  lightIn,
  NO_COVER,
  PEAK_RANGE,
  RUN_RANGE,
  RUN_RANGE_PHONE,
  type Scheme,
  SHADOW_PEAK,
  seamReads,
  shoot,
  steps,
  untouched,
} from "./card-light";
import {
  DURATION,
  ease,
  FIRST,
  note,
  pause,
  RATIO_EPSILON,
  REST,
  ratioOf,
  restPlayed,
  runTo,
  SHOWN,
  untilRestPlayed,
} from "./model";
import { playedThisVisit } from "./moment";
import { PLANK_IDS } from "./retros";
import { gateOf, homeWashes, oklabL, plankMap } from "./wash";
import { type ModelOptions, openModel } from "./webgl";

// Sprint 128, Lc, the card in light (.crew/sprint/128/contract.md, checks 1 to 7 as CL1 to CL7;
// the values, the reads and their tolerances are Iris's, .crew/sprint/128/direction.md, "What a
// check should hold", read 1 amended by her on Pixel's bf1eb95). In Full at rest on `/` every top
// seam of lifts 1 to 6 catches a lit lap edge with a shadow under it, the hull's shadow on the film
// ends clear of the band's foot, its key and the stern's deck, and Off, forced colours and no WebGL
// keep the 2D sheet. One page per window and scheme carries CL1, CL2, CL3 and CL7 (CI's shard time,
// Atlas's brief): the plank map (e2e/wash.ts, three loads, the scheme's geometry either way), then
// a Full load to rest in a tab whose replay played (the settled, unmarked hull) in each scheme, shot
// three ways (e2e/card-light.ts shoot). Every read is SwiftShader's, headless Chromium's software
// WebGL, at the window's DPR; the reads assert nothing, this file does.

const SWIFTSHADER =
  "SwiftShader, headless Chromium's software WebGL: a floor, not a phone's GPU";
const SCHEMES: readonly Scheme[] = ["light", "dark"];
const where = (win: LightWindow, scheme?: Scheme) =>
  `${win.width} x ${win.height} at DPR ${win.dpr}${scheme ? `, ${scheme}` : ""}`;
const within = (value: number, [lo, hi]: [number, number]) =>
  value >= lo && value <= hi;
const fixed = (v: number) => v.toFixed(3);

/** `/` at rest in Full on a played tab: its three shots, the frames it drew, and one more second. */
async function atRest(browser: Browser, win: LightWindow, scheme: Scheme) {
  const run = await openModel(browser, {
    width: win.width,
    height: win.height,
    dpr: win.dpr,
    scheme,
  });
  try {
    await run.context.addInitScript(playedThisVisit);
    await run.goto();
    const state = await restPlayed(run, REST, FIRST);
    await pause(300);
    const frames = await run.frames();
    const shots = await shoot(run.page);
    // CL7: no frame at rest, a second on.
    await pause(1000);
    const later = (await run.frames()).length;
    return {
      state,
      shots,
      frames,
      atRest: later - frames.length,
      errors: [...run.errors],
    };
  } finally {
    await run.close();
  }
}

/** CL1, CL2, CL3 and CL7 at one window, both schemes (see the header). */
async function cardInLight(
  browser: Browser,
  win: LightWindow,
  testInfo: TestInfo,
) {
  const map = await plankMap(browser, win.width, win.height);
  expect(map, `the plank map, ${where(win)}`).not.toBeNull();
  if (!map) return;
  const washes = homeWashes();
  const phone = win.width < 768;
  for (const scheme of SCHEMES) {
    const at = where(win, scheme);
    const rest = await atRest(browser, win, scheme);
    expect.soft(rest.errors, `console errors, ${at}`).toEqual([]);

    // CL1 (direction reads 1 to 4): each top seam's median column read.
    const seats = bySeat(
      seamReads(rest.shots, map, PLANK_IDS, win, scheme),
      washes,
    );
    note(
      testInfo,
      `CL1 ${at}`,
      `${rest.state}; ${seats
        .map(
          (s) =>
            `${s.seat} (wash ${s.wash}, ${s.columns} columns, face Y ${fixed(s.face)}): lap ${fixed(s.lap)} x face, ${fixed(s.headroom)} of its headroom; peak ${fixed(s.peak)}; run ${fixed(s.run)} x shade${scheme === "dark" ? `; lap ${fixed(s.lapOverInk)} x ink` : ""}`,
        )
        .join("; ")}. ${SWIFTSHADER}.`,
    );
    expect(
      seats.length,
      `top seams of lifts 1 to 6 read (a plank at least 3 x shade deep under a seam under 0.25 slope), ${at}`,
    ).toBeGreaterThanOrEqual(phone ? 1 : 3);
    const runRange = phone ? RUN_RANGE_PHONE : RUN_RANGE;
    for (const s of seats) {
      const seat = `seat ${s.seat} (wash ${s.wash}, ${s.columns} columns), ${at}`;
      expect
        .soft(
          within(s.peak, PEAK_RANGE[scheme]),
          `CL1 read 3 the shadow's peak ${fixed(s.peak)} x the face, in ${PEAK_RANGE[scheme].join(" to ")}, ${seat}`,
        )
        .toBe(true);
      expect
        .soft(
          within(s.run, runRange),
          `CL1 read 4 the shadow's run ${fixed(s.run)} x shade(w), in ${runRange.join(" to ")}, ${seat}`,
        )
        .toBe(true);
      // Read 1 on washes 1 to 3 (Iris: white can't be lit whiter, and dark's lightest wash loses
      // the hairline in the light ink's multisampling); at 390 reported, not asserted (Iris: three
      // seats on a 1.5 buffer upscaled to DPR 2).
      if (s.wash !== 0 && !phone)
        expect
          .soft(
            within(s.headroom, LAP_RANGE[scheme]),
            `CL1 read 1 the lap closes ${fixed(s.headroom)} of the face's headroom to the lamp, in ${LAP_RANGE[scheme].join(" to ")}, ${seat}`,
          )
          .toBe(true);
      if (scheme === "dark" && !phone)
        expect
          .soft(
            s.lapOverInk,
            `CL1 read 2 the seam never doubles: the lap row over the seam ink's Y, ${seat}`,
          )
          .toBeLessThanOrEqual(LAP_UNDER_INK);
    }

    // Direction read 5: nothing else is lit.
    const rest5 = untouched(rest.shots, map, PLANK_IDS, win, scheme, 4);
    note(
      testInfo,
      `CL1 read 5 ${at}`,
      `${rest5.runs} plank runs read down columns; ${rest5.strays.length} step more than 4 levels in 4 px outside the light's band`,
    );
    expect(rest5.runs, `plank runs read for read 5, ${at}`).toBeGreaterThan(50);
    expect
      .soft(
        rest5.strays
          .slice(0, 8)
          .map(
            (s) =>
              `${s.seat} ${s.edge} at (${s.x.toFixed(1)}, ${s.y.toFixed(1)}): ${s.off} levels (the run steps ${s.median} at its median)`,
          ),
        `CL1 read 5 every plank untouched outside lap + shade + 2 px under a top seam (the sheer, butts and open edges get no light), ${at}`,
      )
      .toEqual([]);

    // CL2 (direction read 7): B1.8's gate, thresholds unchanged, on pixels away from the light.
    const gate = gateOf(
      deepPlanks(rest.shots, map, PLANK_IDS, win, scheme, oklabL),
      washes,
    );
    note(
      testInfo,
      `CL2 ${at}`,
      `${gate.washes.map((w) => `wash ${w.wash}: ${w.planks} planks, swatch L ${fixed(w.swatch)}, spread ${fixed(w.spread)}, gap ${fixed(w.gap)}`).join("; ")}; off ${JSON.stringify(gate.off)}; unmeasured ${gate.skipped.join(", ") || "none"}`,
    );
    expect(
      gate.washes.length,
      `washes measured away from the seams, ${at}`,
    ).toBeGreaterThanOrEqual(2);
    expect
      .soft(gate.off, `CL2 every plank within 0.03 of its week's swatch, ${at}`)
      .toEqual([]);
    for (const w of gate.washes)
      expect
        .soft(
          w.spread,
          `CL2 wash ${w.wash}'s spread under its gap to the next week's swatch, ${at}`,
        )
        .toBeLessThan(w.gap);
    expect
      .soft(gate.newestLightest, `CL2 the newest week the lightest, ${at}`)
      .toBe(true);

    // CL3 (direction reads 10 to 13): the film's cover against the same frame, canvas hidden.
    const cover = coverOf(rest.shots, scheme, win.dpr);
    const plan = rest.shots.boxes.plan;
    expect(plan, `[data-plan]'s box, ${at}`).not.toBeNull();
    if (!plan) continue;
    const none = Math.max(NO_COVER, cover.level * 1.05);
    const step = Math.max(COVER_STEP, 2 * cover.level);
    const h = halo(cover, plan);
    const foot = atFoot(cover, plan);
    const st = steps(cover, plan);
    const key = aroundKey(cover, rest.shots.boxes.key);
    const landed = lands(cover);
    note(
      testInfo,
      `CL3 ${at}`,
      `one film level is ${fixed(cover.level)} of cover; ${fixed(cover.led)} of the drawing's film left out as the 3D's leaders; halo ${fixed(h.a)} at (${h.x}, ${h.y}) over ${h.n} px; foot ${fixed(foot.a)} over ${foot.n} px; largest step ${fixed(st.step)} at (${st.x}, ${st.y}); key ${key.map((k) => `${fixed(k.a)} over ${k.n} px`).join(", ")}; most within 40 px of the hull ${fixed(landed.a)} at (${landed.x}, ${landed.y})`,
    );
    expect(h.n, `film px read above the hull, ${at}`).toBeGreaterThan(0);
    expect
      .soft(
        cover.led,
        `CL3 the 3D's leaders' ink left out of the read: ${fixed(cover.led)} of [data-plan]'s film pixels, ${at}`,
      )
      .toBeLessThanOrEqual(LED_MOST);
    expect
      .soft(
        h.a,
        `CL3 read 10 no halo: the cover over the 40 px above the hull, at (${h.x}, ${h.y}), ${at}`,
      )
      .toBeLessThanOrEqual(none);
    expect
      .soft(
        st.step,
        `CL3 read 11 nothing rules an edge across the shadow: the largest change in cover between neighbours a CSS px apart, at (${st.x}, ${st.y}), ${at}`,
      )
      .toBeLessThanOrEqual(step);
    for (const k of key)
      expect
        .soft(
          k.a,
          `CL3 read 12 no cut at the key: the cover within 2 px outside [${k.box.map((v) => v.toFixed(0)).join(", ")}], at (${k.x}, ${k.y}), ${at}`,
        )
        .toBeLessThanOrEqual(none);
    if (!phone) {
      expect(foot.n, `film px read over the foot rule, ${at}`).toBeGreaterThan(
        0,
      );
      expect
        .soft(
          foot.a,
          `CL3 read 11 no cut at the foot: the cover 1 to 3 px above the band's foot rule, at (${foot.x}, ${foot.y}), ${at}`,
        )
        .toBeLessThanOrEqual(none);
      expect
        .soft(
          landed.a,
          `CL3 read 13 the shadow still lands: the most cover within 40 px of the hull, against 0.75 x the peak ${SHADOW_PEAK[scheme]}, ${at}`,
        )
        .toBeGreaterThanOrEqual(0.75 * SHADOW_PEAK[scheme]);
    }

    // CL7: the light adds no pass and no draw, and nothing draws at rest.
    expect(rest.frames.length, `frames drawn, ${at}`).toBeGreaterThan(0);
    expect
      .soft(
        Math.max(...rest.frames.map((f) => f.draws)),
        `CL7 the most draws in a frame drawn, ${at}`,
      )
      .toBeLessThanOrEqual(8);
    expect
      .soft(rest.atRest, `CL7 frames drawn in a second at rest, ${at}`)
      .toBe(0);
  }
}

for (const win of LIGHT_WINDOWS)
  test(`CL1 the seams catch the light (direction reads 1 to 5), with CL2 the washes still sort away from the seams (read 7, B1.8's gate), CL3 the hull's shadow lands on the film with no halo, no cut at the foot or the key and no edge across it (reads 10 to 13), and CL7 at most 8 draws a frame and none at rest: in Full at rest at ${win.width} x ${win.height}, DPR ${win.dpr}, light and dark`, async ({
    browser,
  }, testInfo) => {
    test.setTimeout(180_000);
    await cardInLight(browser, win, testInfo);
  });

/** The share of the light at a frame against the settled frame's: its lift and its depth. */
const share = (
  at: { lift: number; depth: number },
  full: { lift: number; depth: number },
) => ({ lift: at.lift / full.lift, depth: at.depth / full.depth });

test("CL4 the hand-off is exact: at 1440 x 900, light, on the clock in a played tab, frame 1 (landed) shows no seam light, the frame at eased progress 0.4 shows the lap's lift and the shadow's depth at 0.5 +/- 0.1 of the settled frame's, and the settled frame its full light; Calm and reduced motion show the settled, lit frame without a loft. Frame 1 against the 2D sheet is S4's, kept", async ({
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  const win = LIGHT_WINDOWS[0] as LightWindow;
  // Faces of the darkest week, where the lap has room to read (light Y 0.5 to 0.65, CL1's reads).
  const faces: [number, number] = [0.45, 0.68];
  const canvasOnly = async (page: Page) => (await shoot(page)).canvas;

  const run = await openModel(browser, { ...win, clock: true });
  await run.goto();
  expect(await run.until(SHOWN, 4, FIRST), "frame 1 is landed").toBe("landed");
  const landedAt = (await run.states()).find((s) => s.state === "landed")?.t;
  expect(landedAt, "the landed frame's time").toBeDefined();
  const first = lightIn(await canvasOnly(run.page), win, "light", faces);
  // Eased progress 0.4: the loft's own curve (e2e/model.ts ease), solved for u.
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (ease(mid) < 0.4) lo = mid;
    else hi = mid;
  }
  await runTo(run, (landedAt ?? 0) + lo * DURATION);
  const midState = await run.state();
  const mid = lightIn(await canvasOnly(run.page), win, "light", faces);
  const end = await untilRestPlayed(run, REST);
  const settled = lightIn(await canvasOnly(run.page), win, "light", faces);
  const loftFrames = await run.frames();
  expect.soft(run.errors, "console errors on the clock").toEqual([]);
  await run.close();
  const ratio = share(mid, settled);
  expect
    .soft(
      Math.max(...loftFrames.map((f) => f.draws)),
      `CL7 the most draws in a frame through the loft and the replay (${loftFrames.length} frames)`,
    )
    .toBeLessThanOrEqual(8);
  note(
    testInfo,
    "CL4 the loft",
    `u ${lo.toFixed(4)} (${(lo * DURATION).toFixed(0)} ms after landed), ${midState}: lift ${fixed(mid.lift)}, depth ${fixed(mid.depth)} over ${mid.seams} seams; frame 1: lift ${fixed(first.lift)}, depth ${fixed(first.depth)} over ${first.seams}; settled (${end}): lift ${fixed(settled.lift)}, depth ${fixed(settled.depth)} over ${settled.seams}; shares ${fixed(ratio.lift)} and ${fixed(ratio.depth)}. ${SWIFTSHADER}.`,
  );
  expect
    .soft(
      settled.depth,
      "CL4 the settled frame has its full light: the shadow's depth under the lit seams (1 - peak / face, 90th percentile; 0.2 by Iris's peak)",
    )
    .toBeGreaterThanOrEqual(0.15);
  expect
    .soft(first.depth, "CL4 frame 1 has no seam light (the shadow's depth)")
    .toBeLessThanOrEqual(0.03);
  expect.soft(midState, "the frame at e = 0.4 is mid-loft").toBe("lofting");
  expect
    .soft(
      within(ratio.depth, [0.4, 0.6]),
      `CL4 at e = 0.4 the shadow's depth is 0.5 +/- 0.1 of the settled frame's (${fixed(ratio.depth)})`,
    )
    .toBe(true);
  expect
    .soft(
      within(ratio.lift, [0.4, 0.6]),
      `CL4 at e = 0.4 the lap's lift is 0.5 +/- 0.1 of the settled frame's (${fixed(ratio.lift)})`,
    )
    .toBe(true);

  // Calm, then reduced motion: settled from the first frame, with the light.
  const quiet: { name: string; options: ModelOptions }[] = [
    { name: "Calm", options: { ...win, stored: "calm" } },
    { name: "reduced motion", options: { ...win, reducedMotion: "reduce" } },
  ];
  for (const { name, options } of quiet) {
    const q = await openModel(browser, options);
    await q.context.addInitScript(playedThisVisit);
    await q.goto();
    const state = await restPlayed(q, REST, FIRST);
    await pause(300);
    const states = (await q.states()).map((s) => s.state);
    const lit = lightIn(await canvasOnly(q.page), win, "light", faces);
    expect.soft(q.errors, `console errors, ${name}`).toEqual([]);
    await q.close();
    note(
      testInfo,
      `CL4 ${name}`,
      `${state}; states ${states.join(", ")}; lift ${fixed(lit.lift)}, depth ${fixed(lit.depth)} over ${lit.seams} seams`,
    );
    expect
      .soft(states.includes("lofting"), `CL4 ${name} plays no loft`)
      .toBe(false);
    expect
      .soft(
        within(lit.depth / settled.depth, [0.9, 1.1]),
        `CL4 ${name}'s rest frame has the settled frame's light: depth ${fixed(lit.depth)} against ${fixed(settled.depth)}`,
      )
      .toBe(true);
    expect
      .soft(lit.depth, `CL4 ${name}'s rest frame is lit`)
      .toBeGreaterThanOrEqual(0.15);
  }
});

test("CL5 Off, forced colours and no WebGL keep the 2D sheet: at 1440 x 900 and 390 x 664, with the motion stored Off, with WebGL refused and in forced colours, / asks for no WebGL context (but the refused page's one probe), shows no canvas and fetches no script beyond the refused page's, so the light can't reach the sheet; the server's HTML is E23's and the other Off paths B3.5's, kept, and the sheet's pixels against main's are proved by hand in the sprint's checks", async ({
  browser,
}, testInfo) => {
  test.setTimeout(120_000);
  for (const win of [LIGHT_WINDOWS[0], LIGHT_WINDOWS[3]] as LightWindow[]) {
    const size = { width: win.width, height: win.height, dpr: win.dpr };
    const visit = async (options: ModelOptions) => {
      const run = await openModel(browser, { ...size, ...options });
      try {
        await run.goto();
        // Past the idle import's 2 s timeout, so a chunk that would load has.
        await pause(3500);
        const canvases = await run.page.evaluate(
          () =>
            [...document.querySelectorAll("[data-model] canvas")].filter(
              (c) => c.getClientRects().length > 0,
            ).length,
        );
        return {
          canvases,
          requests: (await run.requests()).map((r) => r.type),
          scripts: (await run.scripts()).list.map(
            (s) => new URL(s.url).pathname,
          ),
          errors: [...run.errors],
        };
      } finally {
        await run.close();
      }
    };
    const [refused, off, forced] = await Promise.all([
      visit({ refuse: true }),
      visit({ stored: "off" }),
      visit({ forcedColors: "active" }),
    ]);
    const base = new Set(refused.scripts);
    expect(
      base.size,
      `scripts the refused page fetches, ${where(win)}`,
    ).toBeGreaterThan(0);
    for (const [name, read] of [
      ["WebGL refused", refused],
      ["motion stored Off", off],
      ["forced colours", forced],
    ] as const) {
      const at = `${name}, ${where(win)}`;
      note(
        testInfo,
        `CL5 ${at}`,
        `${read.canvases} canvases shown; context requests ${JSON.stringify(read.requests)}; ${read.scripts.length} scripts`,
      );
      expect.soft(read.errors, `console errors, ${at}`).toEqual([]);
      expect.soft(read.canvases, `CL5 no canvas shown, ${at}`).toBe(0);
      expect
        .soft(
          read.requests.filter(
            (r) => !(name === "WebGL refused" && r === "webgl2"),
          ),
          `CL5 no WebGL or WebGPU context asked for, ${at}`,
        )
        .toEqual([]);
      expect
        .soft(
          read.scripts.filter((path) => !base.has(path)),
          `CL5 no script beyond the refused page's (no 3D chunk), ${at}`,
        )
        .toEqual([]);
    }
  }
});

test("CL6 phones hold 30 fps: at 390 x 664, DPR 2, on the slow profile (4x CPU), the quality step engages when a moving frame comes more than 22 ms after the last (the canvas's buffer at 1x its CSS size within 3 frames, nothing stepping back up mid-move), at most 8 draws a frame; the loft's frames a second are read and reported against the 30 fps budget, which SwiftShader can't measure for a phone's GPU", async ({
  browser,
}, testInfo) => {
  test.setTimeout(180_000);
  const win = LIGHT_WINDOWS[3] as LightWindow;
  const run = await openModel(browser, { ...win, cpu: 4, timeFrames: true });
  await run.goto();
  const end = await restPlayed(run, REST, FIRST * 2);
  await pause(300);
  const frames = await run.frames();
  const frameMs = await run.page.evaluate(
    () => (window as Window & { __frameMs?: number[] }).__frameMs ?? [],
  );
  expect.soft(run.errors, "console errors at 4x CPU").toEqual([]);
  await run.close();
  const moving = frames.filter(
    (f) => f.state === "landed" || f.state === "lofting",
  );
  const gaps = moving.slice(1).map((f, i) => f.t - (moving[i]?.t ?? f.t));
  const slow = gaps.findIndex((g) => g > 22);
  const ratios = moving.map(ratioOf);
  const after = slow < 0 ? [] : ratios.slice(slow + 1);
  const stepped = after.findIndex((r) => Math.abs(r - 1) <= RATIO_EPSILON);
  const span = (moving.at(-1)?.t ?? 0) - (moving[0]?.t ?? 0);
  const fps = span > 0 ? ((moving.length - 1) * 1000) / span : Number.NaN;
  note(
    testInfo,
    "CL6 fps",
    `ended ${end}; ${moving.length} moving frames over ${span.toFixed(0)} ms: ${fps.toFixed(1)} frames a second (budget 30, reported); gaps ${gaps.map((g) => g.toFixed(0)).join(", ")} ms; ratios ${ratios.map((r) => r.toFixed(2)).join(", ")}; JS per frame ${frameMs.map((m) => m.toFixed(1)).join(", ")} ms. ${SWIFTSHADER}.`,
  );
  expect(
    slow,
    "a moving frame more than 22 ms after the last on the slow profile (the step's cue; none means the step went unread)",
  ).toBeGreaterThanOrEqual(0);
  expect
    .soft(
      (stepped >= 0 && stepped <= 2) || (end === "still" && after.length <= 3),
      `CL6 the quality step: a moving frame at 1x within 3 of the first slow one, or the move given up for a still frame (ratios after it ${after.map((r) => r.toFixed(2)).join(", ")}; ended ${end})`,
    )
    .toBe(true);
  if (stepped >= 0)
    expect
      .soft(
        after.slice(stepped).filter((r) => Math.abs(r - 1) > RATIO_EPSILON),
        "CL6 moving frames after the step not at 1x (nothing steps back up mid-move)",
      )
      .toEqual([]);
  expect
    .soft(
      Math.max(...frames.map((f) => f.draws)),
      "CL6 the most draws in a frame at 4x CPU",
    )
    .toBeLessThanOrEqual(8);
});
