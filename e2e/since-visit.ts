import type { Page } from "@playwright/test";
import { seatPlanks } from "../lib/lines-plan";
import { MERGED, ORDER, type Retro, SEATED } from "./retros";
import { strokesOf } from "./ship";

// Sprint 109, Fd: since your visit (.crew/sprint/109/contract.md, "The rule"; the words are Iris's,
// .crew/sprint/109/iris.md). The returning visitor's oracle, written from the contract's rule over
// `seatPlanks` (lib/lines-plan.ts, which the rule names) and the checkout's merge records, never
// from the chunk's code; and the reads e2e/since-visit.spec.ts and e2e/moment-since.spec.ts share.
// The reads assert nothing. A returning visitor is openModel's `visited` (e2e/webgl.ts), which
// seeds `theseus:seen` once per browser context.

/** The one key the page keeps for Fd. */
const SEEN_KEY = "theseus:seen";
/** The hull's seats. */
export const TOTAL = ORDER.length;

/** The merged sprints on `retros`, ascending: the records `data-merged` must name. */
export const mergedOf = (retros: readonly Retro[] = MERGED) =>
  retros.map((r) => r.sprint).sort((a, b) => a - b);

const MERGED_NOW = mergedOf();
/** The newest merged sprint: what the page writes, and the "none since" visitor's seen. */
export const NEWEST = MERGED_NOW.at(-1) ?? 0;
/** The first merged sprint; one below it reads as a first visit. */
export const FIRST_MERGE = MERGED_NOW[0] ?? 0;
/** A sprint between the first and newest merges that never merged (16 today), else past the newest. */
export const UNMERGED =
  Array.from({ length: NEWEST - FIRST_MERGE }, (_, i) => FIRST_MERGE + i).find(
    (n) => !MERGED_NOW.includes(n),
  ) ?? NEWEST + 2;

/**
 * The plan's values (.crew/sprint/105/plan.md, Fd): 101 (Ea's newest merge, 7 seats since on the
 * records up to 108) and 79 (every seat). LONGEST is the held sprint whose count is the widest
 * phrase short of "all": two digits, 21 (87 today), the line Iris measured at 245 px at 320.
 * SEEN_SOME keeps the plan's 7 since, not its 101: each merge walks one more seat past a fixed
 * sprint, and with 123's retro all 22 holders were past 101 (.crew/sprint/123/). Seven merges after
 * it seat seven consecutive seats of ORDER, so some but not all on any records.
 */
const SINCE_SOME = 7;
export const SEEN_SOME =
  MERGED_NOW[MERGED_NOW.length - 1 - SINCE_SOME] ?? FIRST_MERGE;
export const SEEN_ALL = 79;
export const LONGEST = MERGED_NOW[MERGED_NOW.length - TOTAL] ?? FIRST_MERGE;

/** What the returning visitor is shown since `seen`: the seats, their planks in and out, the count. */
export type SinceVisit = {
  seen: number;
  seats: string[];
  in: number[];
  out: (number | "original")[];
  count: number;
  total: number;
};

/**
 * The rule's "held": an integer that is a merged sprint on the page's records. Anything else
 * (absent, garbage, a sprint that never merged, newer than the newest, older than the first) is a
 * first visit: null. Only decimal digits count as an integer here; the checks use no value whose
 * reading is in doubt (" 101", "1e2").
 */
export function heldOf(
  value: string | null,
  retros: readonly Retro[] = MERGED,
): number | null {
  if (value === null || !/^\d+$/.test(value)) return null;
  const n = Number(value);
  return mergedOf(retros).includes(n) ? n : null;
}

/**
 * The contract's rule, word for word:
 * - the seats since `seen` are those whose holder now (seatPlanks over every merged sprint) is a
 *   sprint greater than `seen`;
 * - they replay in merge order, as Fb's do (e2e/moment.ts's replayOf: by merge time, the undated
 *   last, two at one time the lower sprint first);
 * - each seat's leaving plank is its holder at `seen` (seatPlanks over the merged sprints up to
 *   `seen`), or an original where it had none.
 * The pencil's seat is never among them and its sprint is never counted, as Fb's replay leaves it
 * out (e2e/moment.ts's replayOf; Atlas's decision on Lens's nit, sprint 109 fix round 1). Every
 * check here reads the default server, whose feed is down and which draws no pencil, so the oracle
 * takes none; a check on a live fixture drops the pencil's seat from `seats`, `in` and `out` and
 * counts one fewer.
 * Null where `seen` isn't held.
 */
export function sinceVisit(
  seen: number,
  retros: readonly Retro[] = MERGED,
): SinceVisit | null {
  const merged = mergedOf(retros);
  if (!merged.includes(seen)) return null;
  const now = seatPlanks(merged);
  const before = seatPlanks(merged.filter((n) => n <= seen));
  const at = new Map(strokesOf(retros).map((s) => [s.sprint, s.at]));
  const time = (n: number) => at.get(n) ?? null;
  const going = [...now].filter(([, n]) => n > seen);
  going.sort(([, a], [, b]) => {
    const [ta, tb] = [time(a), time(b)];
    if (ta === null || tb === null)
      return ta === tb ? a - b : ta === null ? 1 : -1;
    return ta - tb || a - b;
  });
  return {
    seen,
    seats: going.map(([seat]) => seat),
    in: going.map(([, n]) => n),
    out: going.map(([seat]) => before.get(seat) ?? "original"),
    count: going.length,
    total: TOTAL,
  };
}

/**
 * The oracle checking itself: seatPlanks over every merged sprint against the suite's own seating
 * (e2e/retros.ts's SEATED, ORDER over the retros): the seats where they differ, none when they agree.
 */
export function seatingDisagrees() {
  const now = seatPlanks(MERGED_NOW);
  return Object.entries(SEATED)
    .filter(([seat, n]) => (now.get(seat) ?? undefined) !== n)
    .map(([seat, n]) => `${seat}: suite ${n}, seatPlanks ${now.get(seat)}`);
}

/**
 * Iris's words (.crew/sprint/109/iris.md, "The words"), one sentence in the key's caption and the
 * crew line alike, as the shown [data-since]'s squashed text reads them (the swatch is an empty
 * span): "Since your last visit: 6 of 22 replaced.", "… all 22 replaced.", and with nothing since
 * "Since your last visit: no plank replaced." (no swatch).
 */
export const wordsFor = (count: number) =>
  count === 0
    ? "Since your last visit: no plank replaced."
    : `Since your last visit: ${count >= TOTAL ? `all ${TOTAL}` : `${count} of ${TOTAL}`} replaced.`;

/**
 * The returning visitor's words on the phone's since line (below 1024, under the strip), since Ha
 * (.crew/sprint/118/interface.md, word rule 11, which shortened rule 6's "Since your last visit…"
 * because every form of it wrapped at 320 × 568): "Since you left, his AI crew replaced 16 of 22.",
 * "… replaced all 22." and "… replaced no plank.". The key's caption keeps `wordsFor`.
 */
export const phoneWordsFor = (count: number) =>
  `Since you left, his AI crew replaced ${count === 0 ? "no plank" : count >= TOTAL ? `all ${TOTAL}` : `${count} of ${TOTAL}`}.`;

/** A list hook's tokens: "86 87 88" to its words, "" or absent to none. */
export const tokens = (value: string | null) =>
  (value ?? "").split(/\s+/).filter((t) => t !== "");

/**
 * A wrapper's run list ("1-15 17-108", the wrapper's own format: "a-b" for a run) expanded to its
 * sprints; a token that is neither a number nor a run is kept as NaN, so it can't pass.
 */
export function expandRuns(value: string | null) {
  return tokens(value).flatMap((t) => {
    const run = t.match(/^(\d+)-(\d+)$/);
    if (run) {
      const [a, b] = [Number(run[1]), Number(run[2])];
      return b >= a
        ? Array.from({ length: b - a + 1 }, (_, i) => a + i)
        : [Number.NaN];
    }
    return /^\d+$/.test(t) ? [Number(t)] : [Number.NaN];
  });
}

// ---------------------------------------------------------------------------------------------
// The page's reads

/**
 * The shown [data-since] (the key's caption from 1024, the crew line below): how many show, its
 * squashed words, its hooks (null where absent), whether it holds the swatch (its aria-hidden
 * span), its lines, and its paragraph's lines (the key caption's second paragraph, or the crew line).
 */
export function sinceNow(page: Page) {
  return page.evaluate(() => {
    const isShown = (el: Element) =>
      el.getClientRects().length > 0 &&
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const lines = (el: Element | null) => {
      if (!el) return 0;
      const range = document.createRange();
      range.selectNodeContents(el);
      return new Set(
        [...range.getClientRects()]
          .filter((r) => r.width > 0)
          .map((r) => Math.round(r.top)),
      ).size;
    };
    const shown = [...document.querySelectorAll("[data-since]")].filter(
      isShown,
    );
    const one = shown[0] ?? null;
    const attr = (name: string) => one?.getAttribute(name) ?? null;
    const paragraph = one?.closest("p") ?? null;
    const box = paragraph?.getBoundingClientRect();
    return {
      shown: shown.length,
      text: (one?.textContent ?? "").replace(/\s+/g, " ").trim(),
      count: attr("data-count"),
      total: attr("data-total"),
      base: attr("data-base"),
      seen: attr("data-seen"),
      swatch: Boolean(one?.querySelector('[aria-hidden="true"]')),
      lines: lines(one),
      paragraphLines: lines(paragraph),
      paragraphHeight: box?.height ?? Number.NaN,
    };
  });
}

/** `localStorage["theseus:seen"]` now, null where absent, "(throws)" where storage refuses. */
export function seenNow(page: Page) {
  return page.evaluate((key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return "(throws)";
    }
  }, SEEN_KEY);
}

/** The page's own localStorage keys (the harness's probe:* keys left out), sorted. */
export function storedKeys(page: Page) {
  return page.evaluate(() => {
    try {
      return Object.keys(localStorage)
        .filter((k) => !k.startsWith("probe:"))
        .sort();
    } catch {
      return ["(throws)"];
    }
  });
}

/** Polls in real time until the shown [data-since] carries data-seen (the swap), at most `timeout` ms. */
export async function untilSwapped(page: Page, timeout = 15_000) {
  const end = Date.now() + timeout;
  let read = await sinceNow(page);
  while (read.seen === null && Date.now() < end) {
    await new Promise((done) => setTimeout(done, 100));
    read = await sinceNow(page);
  }
  return read;
}
