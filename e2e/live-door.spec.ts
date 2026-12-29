import { type Browser, expect, type Page } from "@playwright/test";
import {
  type Answer,
  STATE_WAIT,
  crewTest as test,
  untilHome,
} from "./crew-feed";
import { DESK_WINDOWS } from "./face";
import { doorRead, homeAt, openMode, openShown } from "./makers";
import { MERGED } from "./retros";
import { NEXT_SPRINT } from "./ship";

/** The newest merged sprint: in pencil, the run's own plank aboard (pen-live's LAG_N). */
const ABOARD = MERGED.at(-1)?.sprint ?? 0;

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
 * The title's box's chip while the door is focused (Va): its generated words, its size and centre
 * as laid out (the ::after's width, height, left and translate over the box), its ring, and whether
 * it paints in ink on the film. Null where the door isn't focused or no title shows.
 */
function chipRead(page: Page) {
  return page.evaluate(() => {
    const n = document.querySelector(
      "main [data-title] .title-n, main [data-title-n]",
    );
    if (!n || n.getClientRects().length === 0) return null;
    const box = n.getBoundingClientRect();
    const s = getComputedStyle(n, "::after");
    const width = Number.parseFloat(s.width) || 0;
    const height = Number.parseFloat(s.height) || 0;
    const left = Number.parseFloat(s.left) || 0;
    const shift = (s.translate.split(" ")[0] ?? "0").trim();
    const dx = shift.endsWith("%")
      ? (Number.parseFloat(shift) / 100) * width
      : Number.parseFloat(shift) || 0;
    const probe = document.createElement("span");
    document.body.append(probe);
    probe.style.color = "var(--foreground)";
    const ink = getComputedStyle(probe).color;
    probe.style.color = "var(--background)";
    const film = getComputedStyle(probe).color;
    probe.remove();
    return {
      content: s.content,
      box: {
        left: box.left,
        right: box.right,
        width: box.width,
        height: box.height,
      },
      width,
      height,
      // `left` is from the containing block's padding edge: the box's left plus its border.
      centre:
        box.left +
        (Number.parseFloat(getComputedStyle(n).borderLeftWidth) || 0) +
        left +
        dx +
        width / 2,
      outline: `${s.outlineStyle} ${s.outlineWidth}`,
      ring:
        s.outlineStyle === "solid" && Number.parseFloat(s.outlineWidth) >= 2,
      ink: s.color === ink,
      film: s.backgroundColor === film,
    };
  });
}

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
        // Sprint 132 (Va; Iris's ruling, Forge's 5dff107): from 1024 the door stands over the
        // title's boxed number, which during a run names another plank, so focused it shows its
        // whole name "Open N" on the title's box: in ink on the film, at least the box's size,
        // centred on it, the ring round it (it showed its own number on the film until Va).
        const chip = width >= DOOR_FROM ? await chipRead(run.page) : null;
        if (chip) {
          const wrong = [
            chip.content.includes(`Open `) && chip.content.includes(n)
              ? null
              : `says ${chip.content}`,
            chip.width >= chip.box.width - 0.5 &&
            chip.height >= chip.box.height - 0.5
              ? null
              : `${chip.width.toFixed(1)} x ${chip.height.toFixed(1)}, under the box's ${chip.box.width.toFixed(1)} x ${chip.box.height.toFixed(1)}`,
            Math.abs(chip.centre - (chip.box.left + chip.box.right) / 2) <= 1
              ? null
              : `centred at ${chip.centre.toFixed(1)}, not the box's ${((chip.box.left + chip.box.right) / 2).toFixed(1)}`,
            chip.ring ? null : `no ring (${chip.outline})`,
            chip.ink && chip.film ? null : `ink ${chip.ink}, film ${chip.film}`,
          ].filter((x) => x !== null);
          if (wrong.length > 0)
            out.push(
              `${here}: focused, the title's box shows no whole "Open ${n}" chip: ${wrong.join("; ")}`,
            );
        }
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

  test(`MK6 the live door (check 6; Iris's side, the door changes): during a run (the feed's live fixture, the same with the next sprint, ${NEXT_SPRINT}, in pencil on the next seat, and since Va with the newest merged, ${ABOARD}, in pencil on its own seat, its plank aboard), at ${DOOR_AT.map(([w, h]) => at(w, h)).join(", ")} with WebGL refused and at 1440 x 900 in Full at rest: from ${DOOR_FROM} the door takes no pointer (at its middle, over the pencil's number, the topmost element is not the door and shows no pointer cursor, and a click there opens no face), and focused from the keyboard the title's box shows its whole name, Open N, in ink on the film, at least the box's size, centred on it, the ring round it (since Va, sprint 132, Iris's ruling: its own number on the film until then); at every window its name is "Open N" and Enter opens face N (.crew/sprint/122/demo.md, gap 4)`, async ({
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
    // Sprint 132 (Lens on 09c45c9): the run's own plank aboard, the newest merged sprint in pencil
    // on its own seat (pen-live's Z5 site, which a preview shows for minutes after each merge). The
    // door then opens the plank the title names live, so no strip is marked other; focused it still
    // shows the chip on the title's box, not a ring over the title's words.
    const lag = await crew.site(
      "pen-live-lag",
      { fixture: "live", patch: { current: { sprint: ABOARD } } },
      true,
    );
    await untilHome(lag.baseURL, "live", STATE_WAIT);
    const out = [
      ...(await doorBreaks(browser, live.base, live.where)),
      ...(await doorBreaks(
        browser,
        site.baseURL,
        `live with ${NEXT_SPRINT} in pencil`,
      )),
      ...(await doorBreaks(
        browser,
        lag.baseURL,
        `live with ${ABOARD}, aboard, in pencil on its own seat`,
      )),
    ];
    expect(out, "MK6 the door names what it opens").toEqual([]);
  });
});
