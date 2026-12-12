// The pen's words live while you look (.crew/sprint/112/contract.md, "The rule"; decisions.md): on
// `/` in Full, the chunk asks /api/crew about every 30 s while the crew is at work and the tab is
// shown, and swaps the label from 1024 and the crew line below it to what the server would render
// for each answer, by the server's own rules (lib/pen-words.ts). A swap writes the page layer only,
// never the drawing or the canvas, so it draws no WebGL frame, and the label is laid on the band,
// so nothing moves (CLS 0). Where the answer's state or sprint isn't the one the page draws (rest
// or down to live, live to open), the words stand alone where the server would stand them, with
// no leader: the copper dot or the pencil number it starts from comes with the next render
// (.crew/sprint/112/decisions.md). Only setTimeout, clearTimeout and Date.now() keep time, so a
// test's clock drives it, as /crew's poller (components/crew-live.tsx).

import type { RoleLine, Run } from "@/lib/crew-run";
import { LENGTH } from "@/lib/half-model";
import { numberX, ORDER, PLANKS, WIDE } from "@/lib/hull-layouts";
import {
  atWorkLine,
  atWorkOf,
  isRole,
  type PenWords,
  REST_LINE,
} from "@/lib/pen-words";
import { dotOf } from "./pencil";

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

/** An answer as the words read it, its clock the browser's at its arrival (decisions.md). */
type Said =
  | { state: "down" }
  | {
      state: "live" | "open" | "resting";
      run: Pick<Run, "sprint" | "now" | "roles"> & {
        health: Pick<Run["health"], "line">;
      };
      feed: { asOf: string };
    };

type Json = Record<string, unknown>;
const isJson = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const str = (value: unknown) => (typeof value === "string" ? value : null);

/**
 * An /api/crew answer, or null where the poll failed: `crewOfAnswer`'s acceptance, and of the run
 * the four fields the words read, the roles they can name. The route sends `runOf`'s run (one
 * entry a role, known states), so that is the server's read. Written here, not imported from
 * lib/crew-run.ts: that module is /crew's client code too, and sharing it splits it into a second
 * file on `/`, past the one-file pins and the loader's bytes (B2.10).
 */
function said(answer: unknown): Said | null {
  const { version, state, run } = isJson(answer) ? answer : {};
  if (version !== 1) return null;
  if (state === "down") return run === null ? { state } : null;
  if (
    (state !== "live" && state !== "open" && state !== "resting") ||
    !isJson(run) ||
    !Array.isArray(run.roles) ||
    !isJson(run.health)
  )
    return null;
  const { sprint } = run;
  return {
    state,
    run: {
      sprint:
        typeof sprint === "number" && Number.isInteger(sprint) && sprint > 0
          ? sprint
          : null,
      now: str(run.now),
      roles: run.roles.flatMap((entry: unknown) =>
        isJson(entry) && isRole(entry.role)
          ? [{ ...entry, line: str(entry.line) } as RoleLine]
          : [],
      ),
      health: { line: str(run.health.line) },
    },
    feed: { asOf: new Date().toISOString() },
  };
}

/** Text as the HTML serializer writes it, so a line with markup in it stays text. */
const esc = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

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
 * Where the server stands the words on a seat whose leader this page doesn't draw (decisions.md):
 * the leader's start on the wide drawing, in its units (lib/pen-leader.ts's `at`), the copper
 * dot's while live and the pencil number's anchor in open, with no slide (the stylesheet's
 * fallbacks). No leader is drawn: the dot or number it would start at isn't on the page until the
 * next render.
 */
function standOf(seat: string, live: boolean) {
  const plank = PLANKS.find((each) => each.id === seat);
  const dot = live && plank ? dotOf(plank, WIDE) : null;
  return `--pen-at:${WIDE.ox + (dot ? dot[0] + LENGTH / 2 : numberX(seat, true)) * WIDE.s}`;
}

/**
 * Starts asking for `/`'s sheet, mounted in Full; `merged` is the drawing's merged sprints in order
 * (its `data-merged`), which seat a told sprint, and `repen` chooses the leader's slide again over
 * the model at rest against the label's new widths. Returns the stop for a mode that leaves Full.
 */
export function livePen(
  sheet: Element,
  merged: readonly number[],
  repen: () => void,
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
  /** The newest told clock: the served words' asOf, then each answer's arrival. */
  let clock = served ? Number(served.dataset.penAs) * 1000 : 0;
  /** When the last request went, or 0: shown again past a tick, it asks at once. */
  let asked = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let flight: AbortController | undefined;
  const visible = () => document.visibilityState === "visible";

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
    // The leader stays while it leads the words of the state and sprint the page draws; else it
    // goes, with its chips and the chunk's ride, and the words stand alone.
    if (
      lead &&
      !(pen?.state === lead.dataset.penLeader && `${sprint}` === drawn)
    ) {
      lead.removeAttribute("data-pen-leader");
      for (const span of plan.querySelectorAll(
        "[data-pen-chip], [data-pen-chip3]",
      )) {
        span.removeAttribute("data-pen-chip");
        span.removeAttribute("data-pen-chip3");
      }
      key.style.removeProperty("--pen-dot");
      key.style.removeProperty("--pen-slide3");
      lead = null;
    }
    const names = words?.names ?? null;
    const text = names === null ? REST_LINE : atWorkLine(names);
    const line = sheet.querySelector("[data-crew-line]");
    if (line && line.textContent !== text) {
      line.classList.toggle("rebuilt-now", names !== null);
      line.toggleAttribute("data-at-work", names !== null);
      line.innerHTML = `${names === null ? "" : '<span aria-hidden="true" class="rebuilt-dot"></span>'}${esc(text)}`;
    }
    const label = key.querySelector<HTMLElement>(":scope > [data-pen]");
    if (!pen || sprint === null) return label?.remove();
    // A new label for any change, never the old one rewritten: a box that moves or resizes in
    // place counts as a layout shift, one that appears doesn't (live to open moved it 74 px).
    const next = document.createElement("p");
    next.dataset.pen = pen.state;
    if (pen.wide) next.dataset.penWide = "";
    next.className = "pen";
    const i = merged.indexOf(sprint);
    next.setAttribute(
      "style",
      lead
        ? (label?.getAttribute("style") ?? "")
        : standOf(
            ORDER[(i < 0 ? merged.length : i) % ORDER.length] ?? "",
            pen.state === "live",
          ),
    );
    next.innerHTML = linesOf(pen);
    lead?.toggleAttribute("data-pen-wide", pen.wide);
    if (label?.outerHTML === next.outerHTML) return;
    if (label) label.replaceWith(next);
    else key.lastElementChild?.before(next);
    if (lead) repen();
  };

  const wait = (ms: number) => {
    clearTimeout(timer);
    if (!ended && visible()) timer = setTimeout(ask, ms);
  };

  const end = () => {
    ended = true;
    clearTimeout(timer);
    flight?.abort();
    document.removeEventListener("visibilitychange", onVisibility);
  };

  async function ask() {
    clearTimeout(timer);
    if (ended || flight) return;
    asked = Date.now();
    const abort = new AbortController();
    flight = abort;
    // A timer, not AbortSignal.timeout, so a test's clock drives it as it drives the schedule.
    const late = setTimeout(() => abort.abort(), ABORT_MS);
    let crew = await fetch("/api/crew", {
      cache: "no-store",
      signal: abort.signal,
    })
      .then((response) =>
        response.status === 200 ? response.json().then(said) : null,
      )
      // Unreachable, aborted or not JSON: no change.
      .catch(() => null);
    clearTimeout(late);
    flight = undefined;
    if (ended) return;
    if (crew) clock = Date.now();
    else if (Date.now() - clock > STALE_MS) crew = { state: "down" };
    if (crew) show(crew);
    if (crew && crew.state !== "live" && crew.state !== "open") end();
    else wait(TICK_MS);
  }

  function onVisibility() {
    if (!visible()) clearTimeout(timer);
    else if (Date.now() - asked >= TICK_MS) void ask();
    else wait(asked + TICK_MS - Date.now());
  }

  document.addEventListener("visibilitychange", onVisibility);
  // A served render that is fresh, live or open, waits a tick; any other asks once at load.
  if (served && Date.now() - clock <= FRESH_MS) {
    asked = Date.now();
    wait(TICK_MS);
  } else if (visible()) void ask();
  return end;
}
