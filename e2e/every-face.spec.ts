import { expect, test } from "@playwright/test";
import { PHONE_WINDOWS } from "./face";
import { note, pause } from "./model";
import {
  aboardOf,
  DOOR_FROM,
  FACE_FLOOR,
  FIVE,
  facedOn,
  faceProblems,
  hashRead,
  jump,
  land,
  logWords,
  moved,
  openOf,
  openRead,
  openWords,
  placeRead,
  seatRead,
  shiftsSoFar,
  shownFaces,
  stillBoxes,
} from "./open-face";
import { MERGED } from "./retros";
import { openModel } from "./webgl";
import { at } from "./window";

// Every plank's face, opened in turn (sprint 127, Lb3: the faces rider gives all 22 planks aboard a
// face, where 12 had one). X1's and X4's per-face loops moved here from e2e/laid-open.spec.ts with
// every assertion kept, one test per path, so CI's shards share the opens out (shard 3 held both
// and took about 25 minutes of its 30 with 22 faces; .crew/sprint/127/). X1's live-fixture reads
// (the pencil) and X4's Full, close and Z1/Z2 reads stay in laid-open.spec.ts. The oracle and the
// reads are e2e/open-face.ts's (rule 1 to 3 of .crew/sprint/119/contract.md).

test.skip(
  Boolean(process.env.PLAYWRIGHT_BASE_URL),
  "PLAYWRIGHT_BASE_URL is set: these checks read the default server (the down state, 22 aboard), which needs this checkout's build",
);

/** H10's sweep: 1380 to 1440 wide at 900 tall, 1 px apart. */
const SWEEP = Array.from({ length: 61 }, (_, i) => [1380 + i, 900] as const);

const MODES = {
  "scripts off": { noScript: true },
  "Off, WebGL refused": { refuse: true, stored: "off" },
} as const;

for (const [mode, options] of Object.entries(MODES) as [
  keyof typeof MODES,
  (typeof MODES)[keyof typeof MODES],
][])
  test(`X1 every address opens its face, ${mode}: at ${FIVE.map(([w, h]) => at(w, h)).join(", ")}, on the default server: / closed shows no ${openOf("N")}, the faces are the newest of the planks aboard (all ${aboardOf().length}, or rule 1's cut to at least the newest ${FACE_FLOOR}), each one's 2D press link goes to #N and a plank cut from them keeps /log/N; a fresh load of /#N for each plank aboard shows exactly one open face, N's (none for a cut plank), outside every aria-hidden ancestor and holding #N's target, its words the record's (number, goal, Drawn, Checked and Tested with their names, how it merged, Laid only with a merge record, the first thing that went wrong) and no others, as /log/N gives them, with a ‹ step to the plank before in merge order and a › step to the one after (none at either end), Its record to /log/N and Put it back to no element, in that order with the steps last, and its seat open from 1024 (its plank in the shown drawing unpainted with a 1.5 px ink edge, its hull number the one painted boxed); /#abc and /#<the newest plank no longer aboard> show none`, async ({
    browser,
  }, testInfo) => {
    test.setTimeout(600_000);
    const aboard = aboardOf();
    const gone = MERGED.map((r) => r.sprint)
      .filter((n) => !aboard.includes(n))
      .at(-1);
    const logged = new Set<number>();
    for (const [width, height] of FIVE) {
      const where = `${mode}, ${at(width, height)}`;
      const run = await openModel(browser, { width, height, ...options });
      try {
        await run.page.goto("/");
        const closed = await openRead(run.page);
        const faced = facedOn(closed, aboard);
        note(
          testInfo,
          "X1 faces",
          `${where}: ${closed.faces.length} faces of ${aboard.length} aboard (${faced.join(" ")})`,
        );
        expect
          .soft(
            closed.faces.length,
            `${openOf("N")} on / (rule 1: at least the newest ${FACE_FLOOR} of ${aboard.length} aboard), ${where}`,
          )
          .toBeGreaterThanOrEqual(Math.min(FACE_FLOOR, aboard.length));
        expect
          .soft(
            closed.faces.map((f) => Number(f.n)).sort((a, b) => a - b),
            `the planks with a face are the newest aboard, ${where}`,
          )
          .toEqual(faced);
        expect
          .soft(shownFaces(closed), `open faces on / closed, ${where}`)
          .toEqual([]);
        expect
          .soft(closed.presses.length, `the 2D press links, ${where}`)
          .toBeGreaterThan(0);
        expect
          .soft(
            closed.presses
              .filter(
                (p) =>
                  p.href !==
                  (faced.includes(Number(p.sprint))
                    ? `#${p.sprint}`
                    : `/log/${p.sprint}`),
              )
              .map((p) => `${p.sprint}: ${p.href}`),
            `2D press links not to #N (a plank with a face) or /log/N (one without), ${where}`,
          )
          .toEqual([]);
        for (const n of aboard) {
          const has = faced.includes(n);
          // A plank with a face lands fresh; one without (rule 1's cut) is read by a fragment jump
          // in the document already shown, which :target reads alike and costs a tenth of a load
          // (fix round 2, CI's 30-minute cap).
          const read = has
            ? await land(run.page, String(n))
            : await hashRead(run.page, String(n));
          expect
            .soft(shownFaces(read), `open faces on /#${n}, ${where}`)
            .toEqual(has ? [String(n)] : []);
          expect.soft(read.path, `/#${n} stays on /, ${where}`).toBe("/");
          if (!has) continue;
          expect
            .soft(faceProblems(read, n, faced), `/#${n}'s face, ${where}`)
            .toEqual([]);
          // Its seat stands open (direction 3; decisions.md 9): its plank unpainted with a 1.5 px
          // ink edge, and its hull number the one boxed as painted (an outline), since :target
          // can't move [data-boxed] without script. From 1024 only (decisions.md 11): below it the face
          // takes the ship's place (direction 2), so no seat shows.
          if (width < DOOR_FROM) continue;
          const seat = await seatRead(run.page, n);
          expect
            .soft(
              {
                planks: seat.planks.map(
                  (p) =>
                    p.fillOpacity === 0 &&
                    Math.abs(p.strokeWidth - 1.5) <= 0.05 &&
                    p.stroke === seat.ink,
                ),
                boxed: seat.boxed,
              },
              `/#${n}: its plank in the shown drawing unpainted with a 1.5 px ink edge, and the hull numbers boxed, ${where}: ${JSON.stringify(seat.planks)}`,
            )
            .toEqual({ planks: [true], boxed: [String(n)] });
          if (logged.has(n)) continue;
          // The words /log/N gives: the face's record words are there too (rule 2).
          logged.add(n);
          const words = openWords(n);
          const log = await logWords(run.page, n);
          expect.soft(log.status, `/log/${n}'s status`).toBe(200);
          expect
            .soft(
              [
                words?.goal ?? "(no record)",
                ...(words?.wrong ? [words.wrong] : []),
                ...(words?.cells.map((c) => c.replace(/^\w+ /, "")) ?? []),
              ].filter((piece) => !log.text.includes(piece)),
              `face ${n}'s words missing from /log/${n}`,
            )
            .toEqual([]);
        }
        for (const [hash, what] of [
          ["abc", "junk"],
          ...(gone === undefined
            ? []
            : [[String(gone), "a plank no longer aboard"]]),
        ] as const) {
          const read = await hashRead(run.page, hash);
          expect
            .soft(
              shownFaces(read),
              `open faces on /#${hash} (${what}), ${where}`,
            )
            .toEqual([]);
        }
        expect.soft(run.errors, `console errors, ${where}`).toEqual([]);
      } finally {
        await run.close();
      }
    }
  });

test(`X4 opening moves nothing else, each face in turn: in Off with WebGL refused, with each face open in turn at ${FIVE.map(([w, h]) => at(w, h)).join(", ")} and W8's windows below 1024, and with the newest, the oldest and the wordiest open at each of H10's 1380 to 1440 x 900, every contact link, every box above the band and [data-plan]'s box equal the closed page's to 0.5 px (page coordinates), and the face is the one shown; below 1024 the open face lies inside the band and the strip's place, and at 320 x 568 its controls are 44 px and wholly in the window; at the five windows CLS stays 0 across an open and one Back (X6's paint)`, async ({
  browser,
}, testInfo) => {
  test.setTimeout(1_200_000);
  const aboard = aboardOf();
  const run = await openModel(browser, { refuse: true, stored: "off" });
  const windows = [
    ...FIVE.map(([w, h]) => ({ w, h, every: true })),
    ...PHONE_WINDOWS.filter(
      ([w, h]) => !FIVE.some(([fw, fh]) => fw === w && fh === h),
    ).map(([w, h]) => ({ w, h, every: true })),
    ...SWEEP.map(([w, h]) => ({ w, h, every: false })),
  ];
  try {
    let faced: number[] = [];
    let wordiest = 0;
    let swept = false;
    for (const { w, h, every } of windows) {
      const where = `Off, WebGL refused, ${at(w, h)}`;
      await run.page.setViewportSize({ width: w, height: h });
      // H10's sweep reads one document resized 1 px at a time, closed again (a jump to an address
      // no element carries) before each width's closed read; every other window loads afresh
      // (fix round 2, CI's 30-minute cap).
      if (every || !swept) {
        await run.page.goto("about:blank");
        await run.page.goto("/");
        await run.page.evaluate(() => document.fonts.ready);
      } else {
        await run.page.evaluate(() => {
          location.hash = "closed";
        });
        await pause(100);
      }
      swept = !every;
      if (faced.length === 0) {
        faced = facedOn(await openRead(run.page), aboard);
        wordiest =
          [...faced].sort(
            (a, b) =>
              (openWords(b)?.goal.length ?? 0) +
              (openWords(b)?.wrong?.length ?? 0) -
              (openWords(a)?.goal.length ?? 0) -
              (openWords(a)?.wrong?.length ?? 0),
          )[0] ?? 0;
        expect(faced.length, "planks with a face on /").toBeGreaterThan(0);
      }
      const closed = await stillBoxes(run.page);
      const closedPlace = await placeRead(run.page, faced.at(-1) ?? 0);
      const list = every
        ? faced
        : [...new Set([faced.at(-1), faced[0], wordiest])].filter(
            (n): n is number => n !== undefined,
          );
      const off: string[] = [];
      const outside: string[] = [];
      const small: string[] = [];
      for (const n of list) {
        await jump(run.page, n);
        const shown = shownFaces(await openRead(run.page));
        if (shown.join() !== String(n))
          off.push(`#${n}: shown ${shown.join() || "none"}`);
        for (const m of moved(closed, await stillBoxes(run.page)))
          off.push(`#${n}: ${m}`);
        if (w >= DOOR_FROM && !(w === 320 && h === 568)) continue;
        const place = await placeRead(run.page, n);
        const room = [
          closedPlace.band,
          closedPlace.strip,
          closedPlace.since,
        ].filter((b): b is NonNullable<typeof b> => b !== null);
        const top = Math.min(...room.map((b) => b.top));
        const bottom = Math.max(...room.map((b) => b.bottom));
        if (
          !place.face ||
          room.length === 0 ||
          place.face.top < top - 0.5 ||
          place.face.bottom > bottom + 0.5 ||
          place.face.left < -0.5 ||
          place.face.right > place.width + 0.5
        )
          outside.push(
            `#${n}: ${JSON.stringify(place.face)} against the band and strip's ${top.toFixed(1)} to ${bottom.toFixed(1)}`,
          );
        if (w === 320 && h === 568)
          for (const c of place.controls)
            if (c.width < 44 || c.height < 44 || !c.inWindow)
              small.push(
                `#${n} ${c.href}: ${c.width.toFixed(1)} x ${c.height.toFixed(1)}${c.inWindow ? "" : ", outside the window"}`,
              );
      }
      expect
        .soft(
          off,
          `boxes moved by an open face, or the wrong face shown, ${where}`,
        )
        .toEqual([]);
      if (w < DOOR_FROM)
        expect
          .soft(
            outside,
            `open faces outside the band and strip's place, ${where}`,
          )
          .toEqual([]);
      if (w === 320 && h === 568)
        expect
          .soft(small, `controls under 44 px or outside the window, ${where}`)
          .toEqual([]);
      if (FIVE.some(([fw, fh]) => fw === w && fh === h)) {
        // X6's paint: open one face, then one Back, and nothing has shifted.
        await run.page.goto("about:blank");
        await run.page.goto("/");
        await jump(run.page, faced.at(-1) ?? 0);
        await run.page.evaluate(() => history.back());
        await pause(300);
        const shifts = await shiftsSoFar(run.page);
        const cls = shifts.sum;
        note(testInfo, "X4 CLS", `${where}: ${cls} ${shifts.where.join("; ")}`);
        expect.soft(cls, `CLS across an open and one Back, ${where}`).toBe(0);
      }
    }
    expect.soft(run.errors, "console errors, Off").toEqual([]);
  } finally {
    await run.close();
  }
});
