// The pen's words live while you look (.crew/sprint/112/contract.md, "The rule"; decisions.md): on
// `/` in Full, the chunk asks /api/crew about every 30 s while the crew is at work and the tab is
// shown, and swaps the label from 1024 and the crew line below it to what the server would render
// for each answer, by the server's own rules (lib/pen-words.ts). A swap writes the page layer only,
// never the drawing or the canvas, so it draws no WebGL frame, and the label is laid on the band,
// so nothing moves (CLS 0). The leader stays only where the page draws what it starts from: live
// to open turns it graphite from the pencil's number, and rest, down or open to live, or another
// sprint, stand the words alone, since the copper dot or the number comes with the next render
// (.crew/sprint/112/decisions.md 7). Only setTimeout, clearTimeout and Date.now() keep time, so a
// test's clock drives it, as /crew's poller (components/crew-live.tsx).

import type { RoleLine, Run } from "@/lib/crew-run";
import { numberX, ORDER, WIDE } from "@/lib/hull-layouts";
import {
  atWorkLine,
  atWorkOf,
  isRole,
  type PenWords,
  REST_LINE,
} from "@/lib/pen-words";
import { shown as displayed } from "./crew";

/** While live or open, two asks a minute (the route's CDN holds an answer 30 s). */
const TICK_MS = 30_000;
/** A served live or open render this young waits for the first tick (Iris's answer 8). */
const FRESH_MS = 60_000;
/** Past this with nothing newer told, the words are stale and read as down (lib/crew-feed.ts). */
const STALE_MS = 600_000;
/** A request still unanswered after this counts as failed: no change, and the next tick asks. */
const ABORT_MS = 10_000;

/**
 * The asking has stopped for this visit: an answer said resting or down, the words went stale, or
 * the mode left Full. A later mount (Full pressed again) doesn't ask; a reload does.
 */
let ended = false;

/**
 * An answer as the words read it, its clock the browser's when it asked (decisions.md 6: the
 * route carries no asOf; asked, not arrived, so a request that ends past a minute dates it as the
 * page that asked does).
 */
type Said =
  | { state: "down" }
  | {
      state: "live" | "open" | "resting";
      run: Pick<Run, "sprint" | "now" | "roles"> & {
        health: Pick<Run["health"], "line">;
        /** The moments it keeps (the route's, at most 10): the run's ticks (Gc). */
        marks: number;
        /** When it merged, at rest: Gd's ink and the foot's rest line. */
        mergedAt: string | null;
      };
      feed: { asOf: string };
    };

type Json = Record<string, unknown>;
const str = (value: unknown) => (typeof value === "string" ? value : null);

/**
 * An /api/crew answer, or null where the poll failed: `crewOfAnswer`'s acceptance, and of the run
 * the four fields the words read, the roles they can name. A run of the wrong shape throws here,
 * which the request's catch reads as a failed poll. The route sends `runOf`'s run (one entry a
 * role, known states), so that is the server's read. Written here, not imported from
 * lib/crew-run.ts: that module is /crew's client code too, and sharing it splits it into a second
 * file on `/`, past the one-file pins and the loader's bytes (B2.10).
 */
function said(answer: unknown, at: number): Said | null {
  const { version, state, run } = answer as Json;
  if (version !== 1) return null;
  if (state === "down") return run === null ? { state } : null;
  if (state !== "live" && state !== "open" && state !== "resting") return null;
  const { sprint, now, roles, health, moments, mergedAt } = run as Json;
  return {
    state,
    run: {
      sprint:
        Number.isInteger(sprint) && (sprint as number) > 0
          ? (sprint as number)
          : null,
      now: str(now),
      roles: (roles as Json[]).flatMap((entry) =>
        isRole(entry?.role)
          ? [{ ...entry, line: str(entry.line) } as RoleLine]
          : [],
      ),
      health: { line: str((health as Json).line) },
      marks: (moments as unknown[]).length,
      mergedAt: str(mergedAt),
    },
    feed: { asOf: new Date(at).toISOString() },
  };
}

/**
 * Text that stays text in markup. The serializer also writes ">" as "&gt;", so a line with one in
 * it reads as changed at every answer and is written again, the same, unseen.
 */
const esc = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** The label's lines as components/pen-words.tsx renders them. */
function linesOf({ name, line, narrow, crew }: PenWords) {
  const first = name === null ? esc(line) : `<b>${esc(name)}:</b> ${esc(line)}`;
  return `${
    narrow === null
      ? `<span data-pen-line="">${first}</span>`
      : `<span data-pen-line="" class="pen-wide">${first}</span><span data-pen-line="" class="pen-narrow">${esc(narrow)}</span>`
  }<span class="sr-only">. </span><span data-pen-crew="">${esc(crew)}</span>`;
}

/**
 * Where the words stand when the leader the server drew doesn't lead them as it was (decisions.md
 * 7): the pencil number's anchor on the wide drawing, in its units (lib/pen-leader.ts's `at` in
 * open), with no slide or turn (the stylesheet's fallbacks), the chunk choosing the slide where a
 * leader runs. Leaderless after rest, down or open, since live stands them at a copper dot this
 * page doesn't draw.
 */
const anchorOf = (seat: string) => WIDE.ox + numberX(seat, true) * WIDE.s;

/**
 * Starts asking for `/`'s sheet, mounted in Full; `merged` is the drawing's merged sprints in order
 * (its `data-merged`), which seat a told sprint, and `model` the model mounted now, whose `pen`
 * chooses the leader's slide again over the model at rest against the label's new widths and whose
 * `marks` draws the drawing's ticks anew. Returns the stop for a mode that leaves Full.
 */
export function livePen(
  sheet: Element,
  merged: readonly number[],
  model: () => { pen(): void; marks(): void; ink(): void },
) {
  const key = sheet.querySelector<HTMLElement>(":scope > [data-ship-key]");
  const plan = sheet.querySelector(":scope > [data-plan]");
  if (ended || !key || !plan) return () => {};
  const served = key.querySelector<HTMLElement>(":scope > [data-pen]");
  /** The leader the server drew, while it still leads from what the page draws. */
  let lead = plan.querySelector<HTMLElement>("[data-pen-leader]");
  const drawn = plan
    .querySelector("path[data-pencil]")
    ?.getAttribute("data-sprint");
  /**
   * The newest told clock: the served words' asOf, then each answer's ask. A render that
   * draws a pencil with no words (nobody at work, or open with no line to letter) counts from the
   * mount, so one failed ask doesn't read it as stale (Lens).
   */
  let clock = served
    ? Number(served.dataset.penAs) * 1000
    : drawn
      ? Date.now()
      : 0;
  /** When the last request went, or 0: shown again past a tick, it asks at once. */
  let asked = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let flight: AbortController | undefined;
  const visible = () => document.visibilityState === "visible";

  /** Writes each node `selector` finds in the sheet anew, whole, as `edit` has its markup. */
  const rewrite = (selector: string, edit: (html: string) => string) => {
    for (const node of sheet.querySelectorAll(selector))
      node.outerHTML = edit(node.outerHTML);
  };

  /** The page as the server would render `crew` now, in the label and the crew line alone. */
  const show = (crew: Said) => {
    const sprint = crew.state === "down" ? null : crew.run.sprint;
    const words = atWorkOf(
      crew,
      sprint === null
        ? { state: "down" }
        : { state: "pencil", pencil: { sprint } },
    );
    const pen = words?.pen;
    // Gd, a merge while you look (.crew/sprint/114/contract.md; decisions.md): the run drawn in
    // pencil merged, so the page inks it as the deploy that follows will serve it from the records
    // (the pencil keeps a merged sprint's own seat, sprint 34's rule), from 1024 where the key
    // shows. Only a sprint the records don't hold yet, in the key's newest week: a merge in a new
    // week re-washes every plank and re-folds the key at the next deploy, so it stays pencil.
    const merge = Date.parse(
      (crew.state === "resting" && crew.run.mergedAt) || "",
    );
    const inks =
      `${sprint}` === drawn &&
      Number(drawn) > Math.max(...merged) &&
      displayed(key) &&
      merge <
        Date.parse(
          sheet.querySelector<HTMLElement>("[data-from]")?.dataset.from ?? "",
        ) +
          6048e5;
    // The run's ticks (Gc, .crew/sprint/113/contract.md): one a moment the answer keeps, on the
    // pencil drawn, live or open, as the server draws them, each slot's path the server's
    // (data-slots). A change writes them anew, on the same paths. Another sprint, or a run at rest,
    // takes the tally away, and with it the room the numbers kept for it (decision 13): the model
    // letters them as the record does. Either draws one frame of it where the tally shows.
    const ticks = plan.querySelector(".plank-marks");
    const told = crew.state === "live" || crew.state === "open";
    const held = told && `${sprint}` === drawn;
    const shown = (ticks?.getAttribute("data-slots")?.split("|") ?? []).slice(
      0,
      held ? crew.run.marks : 0,
    );
    if (ticks && !(held && ticks.childElementCount === shown.length)) {
      // Where the stylesheet shows no tally (below 1024) the model draws none: no frame (V5).
      const seen = displayed(ticks);
      if (held)
        ticks.innerHTML = shown
          .map((d) => `<path data-mark d="${d}"/>`)
          .join("");
      else ticks.remove();
      if (seen && !inks) model().marks();
    }
    // Copper means live now: leaving it, "drawing now" goes from the foot and the revision block,
    // with the space before it, and the key's pencil row (Iris's read, decisions.md 11). The
    // foot's line is written anew, since the words left on it move (its goal's ellipsis widens at
    // 1024) and a moved box counts as a layout shift where a new one doesn't; the revision row's
    // is cut in place, where the goal only widens, so its link keeps the focus (Lens).
    // At work now: a rest line the server served loses its "Crew resting.", keeping the last
    // merge, so the foot never says the crew rests under the live label (Gd's check 2;
    // .crew/sprint/112/decisions.md 12), written once.
    if (told)
      rewrite("[data-foot-lead]:has(.font-semibold)", (html) =>
        html.replace('<span class="font-semibold">Crew resting.</span> ', ""),
      );
    if (crew.state !== "live") {
      for (const node of sheet.querySelectorAll("[data-drawing]")) {
        const foot = node.closest("p");
        if (foot)
          foot.outerHTML = foot.outerHTML.replace(
            / <span data-drawing.*?now<\/span>/,
            "",
          );
        else {
          if (node.previousSibling?.nodeValue === " ")
            node.previousSibling.remove();
          node.remove();
        }
      }
      sheet.querySelector("li[data-pencil]")?.remove();
    }
    const i = merged.indexOf(sprint ?? 0);
    const at = anchorOf(
      ORDER[(i < 0 ? merged.length : i) % ORDER.length] ?? "",
    );
    // The leader stays while it leads from what the page draws: the served number of the sprint
    // told, from its dot while live and the dot is drawn, else in open from the number itself
    // (Probe's V1; decisions.md 7). Otherwise it goes, with its chips and the chunk's ride, and the
    // words stand alone. Its chips are chosen again for where it now runs.
    const was = lead?.dataset.penLeader;
    const kept =
      pen &&
      `${sprint}` === drawn &&
      (pen.state === "open" || pen.state === was);
    if (lead && !(kept && pen?.state === was)) {
      for (const span of plan.querySelectorAll(
        "[data-pen-chip], [data-pen-chip3]",
      )) {
        span.removeAttribute("data-pen-chip");
        span.removeAttribute("data-pen-chip3");
      }
      // And the 2D's breaks in the leader for them, shown without the model (after Off; Lens).
      lead.removeAttribute("data-pen-gaps");
      key.style.removeProperty("--pen-slide3");
      if (kept) {
        // Live to open: from the number as it rides the hull now, on the number and the key, as
        // the chunk's rider writes it on a frame (lib/model/ghost.ts, its share of the drawing's
        // width and its ride), which a still model doesn't draw. The number stands where the label
        // does, with no slide or turn, so the foot points to the words.
        const { style } = lead;
        const ride = `${
          (
            Number.parseFloat(style.left) *
              (lead.parentElement as Element).getBoundingClientRect().width
          ) /
            100 +
          (Number.parseFloat(style.getPropertyValue("--ghost-x")) || 0)
        }px`;
        for (const [name, value] of [
          ["--pen-dot", ride],
          ["--pen-at", `${at}`],
          ["--pen-o1", "0"],
          ["--pen-o2", "0"],
          ["--pen-o3", "0"],
          // Unslid, as the label is: over the model the chunk's slide rules both, and after Off
          // the 2D leader meets the words (Lens).
          ["--pen-s1", "0"],
          ["--pen-s2", "0"],
          ["--pen-s3", "0"],
        ] as const)
          style.setProperty(name, value);
        key.style.setProperty("--pen-dot", ride);
        lead.dataset.penLeader = "open";
      } else {
        lead.removeAttribute("data-pen-leader");
        key.style.removeProperty("--pen-dot");
        lead = null;
      }
    }
    // Each as the server's markup, written whole: a box rewritten in place that moves or resizes
    // counts as a layout shift, a new one doesn't (live to open moved the label 74 px).
    if (inks) {
      // Both drawings: the plank seated in its week's wash (the newest, 0), its number lettered as
      // a seated one, the pen and the erasing stroke gone; and the revision block's pencil row and
      // its legend's pencil and copper items (its merged row comes with the reload, decisions.md
      // 17). Then the record one more: the foot's count (on the checks alone, decisions.md 11), its
      // rest line (the server's words, with no `<time>` or data-state: bytes, decisions.md 17), the
      // key's newest row and the revisions' count.
      const at = new Date(merge);
      rewrite(".plan-pen, .plank-erase, tr[data-pencil], [data-key]", () => "");
      // Each drawing's plank goes last among those laid since the base, in a link as theirs, so
      // Off's marked still rims it as the deploy's does; no href yet, since its page in the Log
      // comes with the deploy.
      for (const path of plan.querySelectorAll("path[data-pencil]"))
        path.parentElement?.querySelector("g")?.append(path);
      rewrite("path[data-pencil], .plan-pencil", (html) =>
        html
          .replace(/ data-pencil.*? d=/, " data-wash=0 class=plank-seated d=")
          .replace(/^<path.*/, "<a tabindex=-1>$&</a>")
          .replace(" plan-pencil", "")
          .replace("<span", "<span data-wash=0"),
      );
      // One more in each figure the deploy moves: the foot's merged and its checks alone, the key
      // row's aboard and merged, and a first visit's since sentences, "all" once every seat is
      // (Iris). A returning visitor's stays one short until the reload (decisions.md 16).
      rewrite(
        "[data-foot-count], [data-week]:first-child, [data-base], [href$=log]",
        (html) =>
          html
            .replace(
              /(?<=rd="|ed="|nt=")\d+|\d+(?= s| on t| of|<\/span><\/li|<!)/g,
              (n) => `${+n + 1}`,
            )
            .replace(/(\d+) of (the )?\1(?=<\/span>\.)/, "all $1"),
      );
      rewrite(
        "[data-foot-lead]",
        () =>
          `<p data-foot-lead class="foot-lead"><span class="font-semibold">Crew resting.</span> <span class="whitespace-nowrap">Sprint ${sprint}</span> merged <span class="whitespace-nowrap">${at
            .toUTCString()
            .replace(
              /.+? 0?(\d+ \w+) \d+ (\d+:\d+).+/,
              "$1, $2 UTC",
            )}</span>.</p>`,
      );
      model().ink();
    }
    const names = words?.names ?? null;
    const text = names === null ? REST_LINE : atWorkLine(names);
    const line = sheet.querySelector("[data-crew-line]");
    if (line && line.textContent !== text)
      line.outerHTML = `<p data-crew-line=""${names === null ? ' class="rebuilt">' : ' data-at-work="" class="rebuilt rebuilt-now"><span aria-hidden="true" class="rebuilt-dot"></span>'}${esc(text)}</p>`;
    const label = key.querySelector(":scope > [data-pen]");
    if (!pen || sprint === null) return label?.remove();
    // The served clock stays through swaps, as the hook's one reader, a mount, takes it.
    const html = `<p data-pen="${pen.state}" data-pen-as="${label?.getAttribute("data-pen-as") ?? pen.asOf}"${pen.wide ? ' data-pen-wide=""' : ""} class="pen" style="${
      lead && pen.state === was
        ? label?.getAttribute("style")
        : `--pen-at:${at}`
    }">${linesOf(pen)}</p>`;
    lead?.toggleAttribute("data-pen-wide", pen.wide);
    if (label?.outerHTML === html) return;
    if (label) label.outerHTML = html;
    else key.lastElementChild?.insertAdjacentHTML("beforebegin", html);
    if (lead) model().pen();
  };

  const wait = (ms: number) => {
    clearTimeout(timer);
    if (!ended && visible()) timer = setTimeout(ask, ms);
  };

  // The visibility listener stays: once ended, it asks nothing.
  const end = () => {
    ended = true;
    clearTimeout(timer);
    flight?.abort();
  };

  async function ask() {
    clearTimeout(timer);
    if (ended || flight) return;
    asked = Date.now();
    const abort = new AbortController();
    flight = abort;
    // A timer, not AbortSignal.timeout, so a test's clock drives it as it drives the schedule.
    // Aborting a request that has settled does nothing, so the timer is left to run out.
    setTimeout(() => abort.abort(), ABORT_MS);
    let crew = await fetch("/api/crew", {
      cache: "no-store",
      signal: abort.signal,
    })
      .then((response) =>
        response.status === 200
          ? response.json().then((answer) => said(answer, asked))
          : null,
      )
      // Unreachable, aborted or not JSON: no change.
      .catch(() => null);
    flight = undefined;
    if (ended) return;
    if (crew) clock = asked;
    else if (Date.now() - clock > STALE_MS) crew = { state: "down" };
    if (crew) show(crew);
    if (crew && crew.state !== "live" && crew.state !== "open") end();
    else wait(TICK_MS);
  }

  function onVisibility() {
    if (!visible()) clearTimeout(timer);
    else if (Date.now() - asked >= TICK_MS) void ask();
    else wait(TICK_MS);
  }

  document.addEventListener("visibilitychange", onVisibility);
  // A served render that is fresh, live or open, waits a tick; any other asks once at load.
  if (served && Date.now() - clock <= FRESH_MS) {
    asked = Date.now();
    wait(TICK_MS);
  } else if (visible()) void ask();
  return end;
}
