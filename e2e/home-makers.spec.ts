import { expect } from "@playwright/test";
import { STATE_WAIT, crewTest as test, untilHome } from "./crew-feed";
import { THIRDS } from "./lines-clear";
import { layerFor } from "./live-layer";
import {
  AIR,
  CLEAR,
  CLEAR_AT,
  clearAt,
  NUMBER_PX,
  POOL,
  pencilMark,
  ROW_CLEAR,
  seatedNow,
  WORDS_CLEAR,
} from "./makers";
import { SEATED } from "./retros";
import { recordsUpTo, retrosUpTo, seatsOf } from "./ship";
import { at } from "./window";

// Sprint 125, MK3 (.crew/sprint/125/contract.md, check 3; direction.md 1): the makers' marks on /'s
// planks clear each other, the hull's edges and the band's words, with each of the 22 seats as the
// newest, live with the pencil, and in both schemes. The reads and Iris's terms are e2e/makers.ts's;
// MK1, MK2, MK4 and MK5 are e2e/makers.spec.ts.

// ---------------------------------------------------------------------------------------------
// MK3: clear

for (const [i, third] of THIRDS.entries())
  test(`MK3 clear, seats ${third.join(", ")} as the newest (${i + 1} of 3; check 3): on a site whose records run up to each seat's holder (the feed resting), with WebGL refused at ${CLEAR_AT.map(([w, h]) => at(w, h)).join(", ")}, the marks keep the rule and paint as MK2 reads them (whole, after their number, ${AIR} px of their own plank's face round their ink, ${CLEAR} px from every other label and ${ROW_CLEAR} where rows meet, ${WORDS_CLEAR} from the band's words, inside [data-plan] and the window, each line centred in its own plank), some mark shows at 1440 x 900, and the numbers keep E1's lettering rule at ${NUMBER_PX} px (ship.ts letteringBreaks)`, async ({
    browser,
    crew,
  }) => {
    test.skip(
      Boolean(process.env.PLAYWRIGHT_BASE_URL),
      "PLAYWRIGHT_BASE_URL is set: the seats' sites need this checkout's build",
    );
    test.setTimeout(900_000);
    const out: string[] = [];
    const queue = [...third];
    const worker = async () => {
      for (let seat = queue.shift(); seat !== undefined; seat = queue.shift()) {
        const holder = SEATED[seat];
        if (holder === undefined) {
          out.push(`seat ${seat}: no holder on record`);
          continue;
        }
        const site = await crew.site(
          `mk3-${seat.replace(".", "-")}`,
          { fixture: "resting" },
          true,
          recordsUpTo(holder).dir,
        );
        try {
          const home = await untilHome(site.baseURL, "resting", STATE_WAIT);
          if (home.seen !== "resting") {
            out.push(`seat ${seat}: / showed ${home.seen}, not resting`);
            continue;
          }
          const seats = Object.fromEntries(
            seatsOf(retrosUpTo(holder)),
          ) as Record<string, number>;
          out.push(
            ...(await clearAt(
              browser,
              site.baseURL,
              "no WebGL",
              "light",
              seats,
              null,
              `${holder} the newest on ${seat}`,
            )),
          );
        } finally {
          await site.stop();
        }
      }
    };
    await Promise.all(Array.from({ length: POOL }, worker));
    expect(out, "MK3's clearances").toEqual([]);
  });

test(`MK3 clear, live and in both schemes (check 3): at ${CLEAR_AT.map(([w, h]) => at(w, h)).join(", ")}, on the default server and on the feed's live fixture (the pencil carrying the feed's names so far, or none: the pencil row's Drawn, e2e/live-layer.ts layerFor; the boxed pencil none, Iris's term 5), with WebGL refused in light and dark and settled in Calm (the 3D at rest) in light, the marks keep the rule and paint as MK2 reads them, some mark shows at 1440 x 900, and in the 2D the numbers keep E1's lettering rule at ${NUMBER_PX} px`, async ({
  browser,
  crew,
}) => {
  test.skip(
    Boolean(process.env.PLAYWRIGHT_BASE_URL),
    "PLAYWRIGHT_BASE_URL is set: the live fixture needs this checkout's build",
  );
  test.setTimeout(900_000);
  const { shownOn } = await import("./window");
  const live = await shownOn(crew, "live", "makers");
  const layer = layerFor(live.body, crew.feed.origin);
  const pencil = layer.n
    ? { n: String(layer.n), mark: pencilMark(layer.pencilRow?.drawn) }
    : null;
  expect(pencil, "the live fixture's pencil").not.toBeNull();
  const liveSeats = Object.fromEntries(
    Object.entries(layer.seats).flatMap(([s, n]) =>
      n === null ? [] : [[s, Number(n)]],
    ),
  ) as Record<string, number>;
  const out: string[] = [];
  for (const [mode, scheme] of [
    ["no WebGL", "light"],
    ["no WebGL", "dark"],
    ["Calm settled", "light"],
  ] as const) {
    out.push(
      ...(await clearAt(
        browser,
        "",
        mode,
        scheme,
        seatedNow(),
        null,
        "the default server",
      )),
      ...(await clearAt(
        browser,
        live.base,
        mode,
        scheme,
        liveSeats,
        pencil,
        `live, ${pencil?.n} in pencil`,
      )),
    );
  }
  expect(out, "MK3's clearances, live and in both schemes").toEqual([]);
});
