import { expect, type Page } from "@playwright/test";
import { crewTest as test } from "./crew-feed";
import { HEIGHTS } from "./first-screen";
import {
  AIR,
  BELOW_768,
  CENTRED,
  CLEAR,
  FROM_768,
  facedNumbers,
  homeAt,
  inPlankOf,
  JOINT,
  MARK_PX,
  MARK_WEIGHT,
  MARKS_FROM,
  MODES,
  markBreaks,
  markInkBreaks,
  NUMBER_PX,
  openMode,
  openShown,
  PHONE_NUMBER_PX,
  type Rect,
  ROW_CLEAR,
  type RunsRead,
  runsRead,
  SHOWN_SHARE,
  seatedNow,
  sizeBreaks,
  strayNames,
  threeD,
  WORDS_CLEAR,
} from "./makers";
import { note, pause, REST, restPlayed } from "./model";
import { CLOCK_FRAME } from "./moment";
import { CONTACT_LINKS, DOOR_FROM } from "./open-face";
import { beatsDone } from "./plan";
import { openModel } from "./webgl";
import { at } from "./window";

// Sprint 125, Lb's first half, "Makers" (.crew/sprint/125/contract.md; direction.md; decisions.md):
// from 768 px the planks carry their number at 16 px and, beside it in the number's ink, the agent
// who drew it ("117 Forge"). MK1, MK2 and MK4 (one sweep: the numbers' size, the marks by the rule
// and as painted, the 3D agreeing) and MK5 (nothing else moves). MK3 is e2e/home-makers.spec.ts,
// MK6 e2e/live-door.spec.ts, MK7 e2e/strake-fade.spec.ts, split so CI's shards share their minutes
// (each file sorts into its own CI shard); MK8 (the open plank's number stands alone, Lens on
// 1c6f9c1) is here. The oracle and Iris's terms are e2e/makers.ts's.

/** Loads tried for a read that lands inside the replay. */
const REPLAY_TRIES = 5;

/**
 * Whether a replay letters older planks now: in Full, data-moment waiting or playing once the
 * lofted model is the drawing (before its first lofting frame the 2D is the drawing, with its own
 * marks, though data-moment reads waiting from mount: Forge; Iris's give-way 4 hides the marks "as
 * the box does"); with WebGL refused, a 2D beat running in main > [data-plan].
 */
function replayingNow(page: Page, full: boolean) {
  return page.evaluate((full) => {
    if (full) {
      const model = document.querySelector("[data-model]");
      return (
        ["waiting", "playing"].includes(
          model?.getAttribute("data-moment") ?? "",
        ) &&
        ["lofting", "settled", "still"].includes(
          model?.getAttribute("data-state") ?? "",
        )
      );
    }
    return document
      .getAnimations()
      .some(
        (a) =>
          a.playState === "running" &&
          Boolean(
            (a.effect as KeyframeEffect | null)?.target?.closest(
              "main > [data-plan]",
            ),
          ),
      );
  }, full);
}

// ---------------------------------------------------------------------------------------------
// MK1, MK2 and MK4: the numbers' size, the marks by the rule, and the 3D agreeing (one sweep)

test(`MK1 numbers at ${NUMBER_PX} px from ${MARKS_FROM} (check 1), MK2 makers on the planks (check 2) and MK4 the 3D agrees (check 4): on the default server at every pinned window from ${MARKS_FROM} (${FROM_768.map(([w, h]) => at(w, h)).join(", ")}) in Off, with WebGL refused, with scripts off and in Full at rest, every plank number shown on / is ${NUMBER_PX} px, and below ${MARKS_FROM} (${BELOW_768.map(([w, h]) => at(w, h)).join(", ")}) ${PHONE_NUMBER_PX} px with no maker's name shown. From ${MARKS_FROM}, in the drawing that shows, a number in its plank (the 2D: its digits' middle inside the hull; the 3D: no leader of its own) whose sprint has a Drawn list reads on one line "N" then the list joined by ", " (the record's, e2e/retros.ts; "109 Forge, Pixel"), the names ${MARK_PX} px at weight ${MARK_WEIGHT} in the number's colour and opacity, or, where they can't fit, the number alone (Iris's give-way); a led-out number, the boxed one (Iris's term 5) and one with no Drawn list read their number alone; no maker's name stands apart from a number; at 1440 x 900 at least ${SHOWN_SHARE * 100}% of the marked planks show their mark in each mode, and in Off and Full every maker of a markable plank in view is named on a shown mark (decision 4); with scripts off the runs are those with WebGL refused (the marks are in the server's HTML; the rimmed Off sheet may sign fewer, Iris's two tiers). In Off and in Full each shown mark paints whole, ${JOINT.join(" to ")} px of ink after its number on its rows, with its own plank's face round its ink (by pixels: ${AIR} px from ink at or above the number's baseline, one row from ink under it), ${CLEAR} px from every other label (${ROW_CLEAR} where their rows meet) and ${WORDS_CLEAR} from the band's words, inside [data-plan] and the window; in Off the line is centred on its figures between its own plank's edges (${CENTRED} px) and its number never leaves that plank; while a replay letters older planks (Full's data-moment waiting or playing once the model lofts, on a first visit; the 2D's beats) no mark shows. MK4: in Full a mark shown in both drawings stands against its digits as with WebGL refused (1 px); B3.1's registration is B3.1's, unedited`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(900_000);
  const seats = seatedNow();
  const server = new Map<string, RunsRead>();
  const lines: string[] = [];
  for (const { name: mode } of MODES) {
    const check = mode === "Full at rest" ? "MK4" : "MK2";
    const run = await openMode(browser, mode);
    try {
      for (const [width, height] of [...FROM_768, ...BELOW_768]) {
        const where = `${at(width, height)}, ${mode}`;
        await run.page.setViewportSize({ width, height });
        await homeAt(run, mode);
        const read = await runsRead(run.page, seats);
        expect.soft(read, `the drawing read ${where}`).not.toBeNull();
        if (!read) continue;
        expect
          .soft(read.runs.length, `plank numbers shown ${where}`)
          .toBeGreaterThan(0);
        expect
          .soft(sizeBreaks(read, width), `MK1 the numbers' size ${where}`)
          .toEqual([]);
        if (width < MARKS_FROM) {
          expect
            .soft(
              {
                runs: read.runs
                  .filter((r) => r.text !== r.n)
                  .map((r) => r.text),
                strays: strayNames(read),
              },
              `MK1 below ${MARKS_FROM} no maker's name shows ${where}`,
            )
            .toEqual({ runs: [], strays: [] });
          continue;
        }
        const key = at(width, height);
        // Iris's two tiers (direction.md, amended at 35b5c8d): the rimmed Off sheet may sign fewer
        // planks than the first frame, so the server's own drawing (no WebGL) is the base that
        // scripts off and Full's first frame share.
        if (mode === "no WebGL") server.set(key, read);
        const base = server.get(key);
        const inPlank = await inPlankOf(run.page, read, mode);
        const { out, marked, shows, unnamed } = markBreaks(read, inPlank, null);
        expect.soft(out, `${check} the makers' rule ${where}`).toEqual([]);
        expect
          .soft(marked, `${check} marked planks in their planks ${where}`)
          .toBeGreaterThan(0);
        if (width === 1440 && height === 900)
          expect
            .soft(
              shows / Math.max(1, marked),
              `${check} at 1440 x 900 at least ${SHOWN_SHARE * 100}% of the marked planks show their mark (${shows} of ${marked}), ${mode}`,
            )
            .toBeGreaterThanOrEqual(SHOWN_SHARE);
        if (
          width === 1440 &&
          height === 900 &&
          (mode === "Off" || mode === "Full at rest")
        )
          expect
            .soft(
              unnamed,
              `${check} at 1440 x 900 every maker of a markable plank in view is named on a shown mark (decision 4), ${mode}`,
            )
            .toEqual([]);
        if (base && mode === "scripts off")
          expect
            .soft(
              Object.fromEntries(read.runs.map((r) => [r.n, r.text])),
              `MK2 the same runs as with WebGL refused ${where} (the server's HTML)`,
            )
            .toEqual(Object.fromEntries(base.runs.map((r) => [r.n, r.text])));
        lines.push(`${where}: ${shows} of ${marked} marked`);
        if (mode === "Off" || threeD(mode))
          expect
            .soft(
              (await markInkBreaks(run.page, read, mode)).out,
              `${check} the marks as painted ${where}`,
            )
            .toEqual([]);
        if (!threeD(mode)) continue;
        // MK4: a mark shown in both drawings rides with its number.
        const drift: string[] = [];
        for (const r of read.runs) {
          const o = base?.runs.find((b) => b.n === r.n);
          if (!r.mark || !o?.mark) continue;
          const dx =
            r.mark.left - r.digits.right - (o.mark.left - o.digits.right);
          const dy = r.mark.top - r.digits.top - (o.mark.top - o.digits.top);
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1)
            drift.push(
              `${r.n}'s names ${dx.toFixed(1)}, ${dy.toFixed(1)} px off`,
            );
        }
        expect
          .soft(
            drift,
            `MK4 each mark stands against its digits as in the 2D ${where}`,
          )
          .toEqual([]);
      }
    } finally {
      await run.close();
    }
  }
  // Iris's give-way 4: while a replay letters older planks, no mark shows (the 3D's data-moment
  // waiting or playing on a first visit; the 2D's beats with WebGL refused). The moment lasts under a
  // second (Forge's trace: playing at 0.04 s, done at 0.81 s), longer than a read on a loaded
  // runner, so Full runs on Playwright's clock, stepped a frame at a time until the replay plays and
  // then held while it is read; the beats run on the document's timeline, which the clock doesn't
  // hold, so they're read in real time. Either way a read counts only when the replay still plays
  // after it, and the load is tried again otherwise.
  for (const how of ["Full, the week's replay", "WebGL refused, the beats"]) {
    const full = how.startsWith("Full");
    let inside: RunsRead | null = null;
    let tries = 0;
    for (; tries < REPLAY_TRIES && inside === null; tries++) {
      const run = await openModel(
        browser,
        full ? { clock: true } : { refuse: true, beats: true },
      );
      try {
        await run.goto("/");
        const end = Date.now() + 60_000;
        let playing = false;
        while (!playing && Date.now() < end) {
          playing = await replayingNow(run.page, full);
          if (playing) break;
          if (full) await run.step(CLOCK_FRAME);
          else await new Promise((done) => setTimeout(done, 20));
        }
        if (!playing) continue;
        const read = await runsRead(run.page, seats);
        if (read && (await replayingNow(run.page, full))) inside = read;
      } finally {
        await run.close();
      }
    }
    expect
      .soft(
        inside !== null,
        `a read inside the replay, ${how}, 1440 x 900 (${tries} loads)`,
      )
      .toBe(true);
    if (inside)
      expect
        .soft(
          [
            ...inside.runs.filter((r) => r.text !== r.n).map((r) => r.text),
            ...strayNames(inside),
          ],
          `MK2 no mark shows while a replay letters older planks (Iris's give-way 4), ${how}, 1440 x 900`,
        )
        .toEqual([]);
  }
  note(testInfo, "MK2 shown", lines.join("; "));
});

// ---------------------------------------------------------------------------------------------
// MK5: nothing else moves

test(`MK5 nothing else moves (check 5): with WebGL refused at every pinned window (HEIGHTS), every plank number and mark shown is inside an aria-hidden subtree with no focusable element round it (where the numbers are in the accessibility tree today), nothing in [data-plan] or [data-model] is a Tab stop, and every contact link lies wholly in the window; below ${MARKS_FROM} no maker's name shows in the band. B2.3's Tab order, E22's last clause, E1, S5 and W9 hold unedited`, async ({
  browser,
}) => {
  test.setTimeout(300_000);
  const seats = seatedNow();
  const run = await openModel(browser, { refuse: true });
  const out: string[] = [];
  try {
    for (const [width, height] of HEIGHTS) {
      const where = at(width, height);
      await run.page.setViewportSize({ width, height });
      await run.goto("/");
      const read = await runsRead(run.page, seats);
      if (!read) {
        out.push(`${where}: no drawing read`);
        continue;
      }
      for (const r of read.runs) {
        if (!r.hidden)
          out.push(`${where}: "${r.text}" is outside an aria-hidden subtree`);
        if (r.focusable)
          out.push(`${where}: "${r.text}" sits in a focusable element`);
      }
      if (width < MARKS_FROM)
        for (const s of [
          ...read.runs.filter((r) => r.text !== r.n).map((r) => r.text),
          ...strayNames(read),
        ])
          out.push(`${where}: "${s}" shows below ${MARKS_FROM}`);
      const page = await run.page.evaluate((contact) => {
        const stops = [
          ...document.querySelectorAll(
            "main > [data-plan] *, main > [data-model] *",
          ),
        ].filter(
          (el) =>
            (el as HTMLElement).tabIndex >= 0 &&
            el.getClientRects().length > 0 &&
            !el.closest("[inert]"),
        );
        const links = [...document.querySelectorAll(contact)].map((a) => {
          const r = a.getBoundingClientRect();
          return {
            href: a.getAttribute("href") ?? "",
            inside:
              r.left >= 0 &&
              r.top >= 0 &&
              r.right <= innerWidth &&
              r.bottom <= innerHeight,
          };
        });
        return {
          stops: stops.map(
            (el) =>
              `<${el.tagName.toLowerCase()} ${el.getAttribute("class") ?? ""}>`,
          ),
          links,
        };
      }, CONTACT_LINKS);
      for (const s of page.stops) out.push(`${where}: a Tab stop ${s}`);
      if (page.links.length === 0) out.push(`${where}: no contact links`);
      for (const l of page.links)
        if (!l.inside) out.push(`${where}: ${l.href} leaves the window`);
    }
  } finally {
    await run.close();
  }
  expect(out, "MK5 nothing else moves").toEqual([]);
});

// ---------------------------------------------------------------------------------------------
// MK8: the open plank's number stands alone

/** The span's box against its digits' while open, and how far Full's digits may move. */
const ALONE_PX = 0.5;
const STAY_PX = 1;
/** How long a press, a landing or a close has to show what it shows. */
const SHOW_MS = 5000;

/** Polls `read` until `done` holds or SHOW_MS passes; the last read either way. */
async function until<T>(read: () => Promise<T>, done: (value: T) => boolean) {
  const end = Date.now() + SHOW_MS;
  let value = await read();
  while (!done(value) && Date.now() < end) {
    await pause(100);
    value = await read();
  }
  return value;
}

const MK8_MODES = ["Off", "no WebGL", "Full at rest"] as const;

test(`MK8 the open plank's number stands alone (check 8; Lens on 1c6f9c1): faces open from ${DOOR_FROM}; at 1440 x 900, in Off, with WebGL refused and in Full at rest, a faced plank that shows its mark (its [data-n] span's ::after shown, not boxed, its run reading "N names") opens by a press at its digits' middle and by a landing on /#N. While open its ::after computes display none, the span's box is its digits' width (${ALONE_PX} px) and its outline is 1 px solid; in Full its digits move ${STAY_PX} px or less from before the press at any read while the face opens. After Put it back, after Back, and after Escape (in Full, where the chunk takes it; Put it back in the 2D), the mark shows again at its line: its ::after shown, its run reading "N names" again, its digits and names within ${STAY_PX} px of where they stood before`, async ({
  browser,
}) => {
  test.setTimeout(300_000);
  const seats = seatedNow();
  const out: string[] = [];
  const lines: string[] = [];
  for (const mode of MK8_MODES) {
    const run = await openMode(browser, mode);
    const page = run.page;
    const full = threeD(mode);
    try {
      await homeAt(run, mode);
      const before = await runsRead(page, seats);
      const marked = (await facedNumbers(page)).filter(
        (f) =>
          f.shown &&
          !f.boxed &&
          f.drawn !== null &&
          f.after !== "none" &&
          before?.runs.some(
            (r) => r.n === f.n && r.text === `${f.n} ${f.drawn}`,
          ),
      );
      const plank = marked[0];
      const run0 = before?.runs.find((r) => r.n === plank?.n);
      if (!plank || !run0) {
        out.push(`${mode}: no faced plank showing its mark to open`);
        continue;
      }
      const n = plank.n;
      const middle = {
        x: (plank.digits.left + plank.digits.right) / 2,
        y: (plank.digits.top + plank.digits.bottom) / 2,
      };
      const own = async () =>
        (await facedNumbers(page)).find((f) => f.n === n) ?? null;
      /** While open: the mark gone, the box the digits', the outline 1 px. */
      const alone = async (how: string) => {
        const shown = await until(
          () => openShown(page),
          (face) => face === n,
        );
        if (shown !== n) {
          out.push(`${mode}, ${how}: face ${n} not open (${shown})`);
          return false;
        }
        const f = await own();
        const digits = f ? f.digits.right - f.digits.left : 0;
        if (f?.after !== "none")
          out.push(`${mode}, ${how}: ${n}'s ::after is display ${f?.after}`);
        if (!f || Math.abs(f.width - digits) > ALONE_PX)
          out.push(
            `${mode}, ${how}: ${n}'s box ${f?.width.toFixed(2)} px wide, its digits ${digits.toFixed(2)}`,
          );
        if (f?.outline !== "1px solid")
          out.push(`${mode}, ${how}: ${n}'s outline ${f?.outline}`);
        return true;
      };
      /** After a close: the mark back at its line. */
      const back = async (how: string) => {
        const f = await until(own, (now) => now?.after !== "none");
        // In Full a face put back stays shown, inert and data-fading, while its words go and its
        // plank goes home: the mark is back from the address's move, the face gone some hundreds
        // of ms later (962 ms with the CPU at 4x; CI's SwiftShader read it once, still fading, on
        // 4855c18). So the close is waited for as the press is, within SHOW_MS.
        const face = await until(
          () => openShown(page),
          (shown) => shown === null,
        );
        if (face !== null) out.push(`${mode}, ${how}: face ${face} still open`);
        if (f?.after === "none")
          out.push(`${mode}, ${how}: ${n}'s ::after still display none`);
        const off = (a: Rect | null | undefined, b: Rect | null) =>
          a && b
            ? Math.max(
                Math.abs(a.left - b.left),
                Math.abs(a.top - b.top),
                Math.abs(a.right - b.right),
                Math.abs(a.bottom - b.bottom),
              )
            : Number.POSITIVE_INFINITY;
        const lineOf = async () => {
          const now = (await runsRead(page, seats))?.runs.find(
            (r) => r.n === n,
          );
          return {
            now,
            moved: Math.max(
              off(now?.digits, run0.digits),
              off(now?.mark, run0.mark),
            ),
          };
        };
        // The line is read until it holds, within SHOW_MS: the chunk places the planks again a frame
        // or two after the address moves, and with the CPU at 4x the read right after a close found
        // "117" alone for one read while the ::after already computed inline (then "117 Quill" at
        // its place by 300 ms).
        const { now, moved } = await until(
          lineOf,
          (line) => line.now?.text === run0.text && line.moved <= STAY_PX,
        );
        if (now?.text !== run0.text)
          out.push(
            `${mode}, ${how}: ${n} reads "${now?.text}", "${run0.text}" before`,
          );
        if (moved > STAY_PX)
          out.push(
            `${mode}, ${how}: ${n}'s line ${moved.toFixed(2)} px from where it stood`,
          );
      };
      const press = async (how: string) => {
        await page.mouse.click(middle.x, middle.y);
        // Full: the digits at every read while the face opens, against before the press.
        let most = 0;
        if (full)
          for (let t = 0; t < 12; t++) {
            const f = await own();
            if (f)
              most = Math.max(
                most,
                Math.abs(f.digits.left - plank.digits.left),
                Math.abs(f.digits.top - plank.digits.top),
              );
            await pause(100);
          }
        const open = await alone(how);
        if (full) {
          lines.push(
            `${how}: ${n}'s digits moved at most ${most.toFixed(2)} px`,
          );
          if (most > STAY_PX)
            out.push(
              `${mode}, ${how}: ${n}'s digits moved ${most.toFixed(2)} px while its face opened`,
            );
        }
        return open;
      };
      const putBack = () =>
        page
          .locator(`[data-open-face="${n}"] a`, { hasText: /put it back/i })
          .click({ timeout: SHOW_MS });
      if (await press(`${n} pressed`)) {
        await putBack();
        await back(`${n} pressed, Put it back`);
      }
      if (await press(`${n} pressed again`)) {
        await page.goBack();
        await back(`${n} pressed again, Back`);
      }
      await page.goto("about:blank");
      await run.goto(`/#${n}`);
      if (mode === "Off") await beatsDone(page, 1500);
      if (full) await restPlayed(run, REST);
      if (await alone(`/#${n}`)) {
        if (full) await page.keyboard.press("Escape");
        else await putBack();
        await back(`/#${n}, ${full ? "Escape" : "Put it back"}`);
      }
      expect.soft(run.errors, `page errors, ${mode}`).toEqual([]);
    } finally {
      await run.close();
    }
  }
  note(test.info(), "MK8 Full", lines.join("; ") || "none read");
  expect(out, "MK8 the open plank's number stands alone").toEqual([]);
});
