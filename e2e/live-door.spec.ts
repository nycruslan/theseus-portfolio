import { type Browser, expect } from "@playwright/test";
import {
  type Answer,
  STATE_WAIT,
  crewTest as test,
  untilHome,
} from "./crew-feed";
import { DESK_WINDOWS } from "./face";
import { doorRead, homeAt, openMode, openShown } from "./makers";
import { NEXT_SPRINT } from "./ship";
import { at } from "./window";

// Sprint 125, MK6 (.crew/sprint/125/contract.md, check 6; direction.md 4, Iris's side): during a
// run the door from 1024 takes no pointer, so the pencil's number it lay over opens nothing, and the
// keyboard's door shows, names and opens its own plank (.crew/sprint/122/demo.md, gap 4).

// ---------------------------------------------------------------------------------------------
// MK6: the live door

/** The door from 1024 lies over the closed face's number; below it, the strip's and the phone's. */
const DOOR_FROM = 1024;
/** The windows the door is read at: the three forms from 1024, the strip's and a phone's. */
const DOOR_AT = [...DESK_WINDOWS, [768, 1024], [390, 664]] as const;

/**
 * What check 6 breaks on one live site, by Iris's side (direction.md, term 6: the door changes).
 * From 1024 during a run the door takes no pointer: at its box's middle, over the pencil's number,
 * the topmost element is not the door and shows no pointer cursor, and a click there opens no face.
 * Focused from the keyboard it shows its own number on the film (its glyphs filled, its ground
 * opaque), its name says it, and Enter opens that face. Below 1024 its name and Enter agree.
 */
async function doorBreaks(browser: Browser, base: string, where: string) {
  const out: string[] = [];
  for (const mode of ["no WebGL", "Full at rest"] as const) {
    const run = await openMode(browser, mode);
    try {
      for (const [width, height] of DOOR_AT) {
        if (mode === "Full at rest" && width !== 1440) continue;
        const here = `${at(width, height)}, ${mode}, ${where}`;
        await run.page.setViewportSize({ width, height });
        // A fresh document: the last window's press left the address at /#N.
        await run.page.goto("about:blank");
        await homeAt(run, mode, base);
        const rest = await doorRead(run.page);
        if (!rest) {
          out.push(`${here}: no door shown`);
          continue;
        }
        const n = rest.href.slice(1);
        if (rest.name !== `Open ${n}`)
          out.push(`${here}: the door to ${rest.href} is named "${rest.name}"`);
        if (width >= DOOR_FROM) {
          if (rest.hit.door)
            out.push(
              `${here}: a pointer at the pencil's number (${rest.middle.map((v) => v.toFixed(1)).join(", ")}) meets the door`,
            );
          if (rest.hit.cursor === "pointer")
            out.push(`${here}: the pencil's number shows a pointer cursor`);
          await run.page.mouse.click(rest.middle[0] ?? 0, rest.middle[1] ?? 0);
          await new Promise((done) => setTimeout(done, 600));
          const clicked = await openShown(run.page);
          const hash = await run.page.evaluate(() => location.hash);
          if (clicked !== null || hash !== "")
            out.push(
              `${here}: a click at the pencil's number opened ${clicked ?? "no face"} at "${hash}"`,
            );
          if (hash !== "") {
            await run.page.goto("about:blank");
            await homeAt(run, mode, base);
          }
        }
        await run.page.evaluate(() => {
          const door = [
            ...document.querySelectorAll<HTMLElement>("main a.face-door"),
          ].find((a) => a.checkVisibility());
          door?.focus({ focusVisible: true } as FocusOptions);
        });
        const focused = await doorRead(run.page);
        if (width >= DOOR_FROM && focused)
          if (!focused.fills || !focused.ground || focused.own.join() !== n)
            out.push(
              `${here}: focused, the door shows ${JSON.stringify(focused.own)} (glyphs ${focused.fills ? "filled" : "unfilled"}, ground ${focused.ground ? "opaque" : "clear"}), not its own ${n} on the film`,
            );
        await run.page.keyboard.press("Enter");
        let opened: string | null = null;
        for (let t = 0; t < 40 && opened === null; t++) {
          await new Promise((done) => setTimeout(done, 50));
          opened = await openShown(run.page);
        }
        if (opened !== n)
          out.push(`${here}: Enter on the door to ${n} opened ${opened}`);
      }
    } finally {
      await run.close();
    }
  }
  return out;
}

test.describe("during a run", () => {
  test.skip(
    Boolean(process.env.PLAYWRIGHT_BASE_URL),
    "PLAYWRIGHT_BASE_URL is set: the live fixture needs this checkout's build",
  );

  test(`MK6 the live door (check 6; Iris's side, the door changes): during a run (the feed's live fixture, and the same with the next sprint, ${NEXT_SPRINT}, in pencil on the next seat), at ${DOOR_AT.map(([w, h]) => at(w, h)).join(", ")} with WebGL refused and at 1440 x 900 in Full at rest: from ${DOOR_FROM} the door takes no pointer (at its middle, over the pencil's number, the topmost element is not the door and shows no pointer cursor, and a click there opens no face), and focused from the keyboard it shows its own number on the film; at every window its name is "Open N" and Enter opens face N (.crew/sprint/122/demo.md, gap 4)`, async ({
    browser,
    crew,
  }) => {
    test.setTimeout(600_000);
    const { shownOn } = await import("./window");
    const live = await shownOn(crew, "live", "makers");
    const next: Partial<Answer> = {
      fixture: "live",
      patch: { current: { sprint: NEXT_SPRINT } },
    };
    const site = await crew.site("mk6-next", next, true);
    await untilHome(site.baseURL, "live", STATE_WAIT);
    const out = [
      ...(await doorBreaks(browser, live.base, live.where)),
      ...(await doorBreaks(
        browser,
        site.baseURL,
        `live with ${NEXT_SPRINT} in pencil`,
      )),
    ];
    expect(out, "MK6 the door names what it opens").toEqual([]);
  });
});
