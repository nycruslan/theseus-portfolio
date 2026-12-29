// The pen's words live while you look (.crew/sprint/112/contract.md, "The rule"; decisions.md;
// since sprint 118 on the plank laid out, .crew/sprint/118/interface.md): on `/` in Full, the
// chunk asks /api/crew about every 30 s while the crew is at work and the tab is shown, and swaps
// the face from 1024, the phone strip below it and the title (since sprint 132) to what the server
// would render for each answer, by the server's own rules (lib/pen-words.ts; components/
// plank-face.tsx and plank-title.tsx). A swap writes the page
// layer only, never the drawing or the canvas, so it draws no WebGL frame, and the face lies on
// the band and the strip keeps its box, so nothing moves (CLS 0). The face's strake and its boxed
// hull number stay only while the face lays out the plank the server drew; an answer that ends the
// asking takes the resting site's face back (`restOf`). Only setTimeout,
// clearTimeout and Date.now() keep time, so a test's clock drives it, as /crew's poller
// (components/crew-live.tsx).

import type { RoleLine, Run } from "@/lib/crew-run";
import {
  type AtWork,
  atWorkOf,
  isRole,
  type RestWords,
  signedOf,
  stripOf,
  TITLE,
  TITLE_CLOSE,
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
      run: Pick<Run, "sprint" | "goal" | "roles"> & {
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
 * the fields the words read, the roles they can name. A run of the wrong shape throws here,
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
  const { sprint, goal, roles, health, moments, mergedAt } = run as Json;
  return {
    state,
    run: {
      sprint:
        Number.isInteger(sprint) && (sprint as number) > 0
          ? (sprint as number)
          : null,
      // Blank is none, as lib/crew-run.ts reads it (B4.32).
      goal: str(goal)?.trim() ? (goal as string) : null,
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

/** A span of `class` around text, as React renders one. */
const span = (cls: string, text: string, hooks = "") =>
  `<span${hooks} class="${cls}">${esc(text)}</span>`;

/**
 * The live or open face's words, the same in both forms, as components/plank-face.tsx renders them:
 * the goal, the signed line ("Drawing now" in copper while live) and, open, the run's line, dots
 * between them.
 */
function wordsOf(goal: string | null, at: AtWork) {
  const { copper, who, clock } = signedOf(at);
  const dot = span("face-g", " · ");
  return `<span class="face-words">${
    goal === null
      ? ""
      : `${span("face-goal", goal, ' data-face-goal=""')}${dot}`
  }<span data-face-signed="" class="face-signed">${
    copper === null ? "" : span("face-copper", copper, ' data-face-copper=""')
  }${esc(who)}${span("face-g", clock)}</span>${
    at.line === null
      ? ""
      : `${dot}${span(
          "face-line",
          at.line,
          ` data-face-line=""${at.wide ? ' data-face-wide=""' : ""}`,
        )}`
  }</span>`;
}

/** Words read, not shown, as components/plank-face.tsx renders them. */
const read = (text: string) => span("sr-only", text);

/** The strip's head: its number, read as "Sprint 118. " (decisions.md 13). */
const stripN = (n: number) =>
  `${read("Sprint ")}<span data-strip-n="" class="plank-strip-n">${n}</span>${read(". ")}`;

/** The live or open strip's lines and the words it reads only, as components/plank-face.tsx renders them. */
const stripLinesOf = (goal: string | null, at: AtWork) =>
  stripOf(goal, at)
    .map((part) =>
      part.shown
        ? `<span data-strip-line="" class="plank-strip-line">${
            part.copper === null
              ? ""
              : span("face-copper", part.copper, ' data-face-copper=""')
          }${esc(part.text)}</span>`
        : read(part.text),
    )
    .join("");

/** A record's cells as the face signs them: "Drawn Quill · Checked Lens", the names in ink. */
const cellsOf = (cells: RestWords["cells"]) =>
  cells
    .map(
      ([head, who], i) =>
        `${span("face-g", i ? ` · ${head} ` : `${head} `)}<span translate="no">${esc(who)}</span>`,
    )
    .join("");

/**
 * The newest merged plank's face forms and strip, as components/plank-face.tsx renders them at
 * rest, from the words a pencil's face keeps (`data-face-rest`), the strip marked where it shows
 * another plank than the doors' (`other`). No strake: only the shown plank's is in the HTML.
 */
function restHtml(
  { n, goal, cells, merged, laid, day }: RestWords,
  other: boolean,
) {
  const dot = span("face-g", " · ");
  const form = (name: "full" | "flat") =>
    `<div data-face-form="${name}" class="face-${name}"><span class="face-words">${span("face-goal", goal, ' data-face-goal=""')}${dot}<span data-face-signed="" class="face-signed">${cellsOf(cells)}</span>${dot}<span data-face-merged="" class="face-merged">${span("face-how", merged)}${laid === null ? "" : `<span class="face-g face-laid">${span("face-dot", " · ")}${esc(`Laid ${laid}`)}</span>`}${span("face-g face-by", " · signed by his AI crew")}</span></span></div>`;
  return {
    face: form("full") + form("flat"),
    strip: `<p data-plank-strip="rest"${other ? ' data-strip-other=""' : ""} class="plank-strip">${stripN(n)}<span data-strip-line="" class="plank-strip-line">${cellsOf(cells.slice(0, 2))}</span>${read(". ")}<span data-strip-line="" class="plank-strip-line">${esc(merged)}${day === null ? "" : span("face-g", `, ${day}`)}</span></p>`,
  };
}

/**
 * The newest merged plank's face as the resting site serves it: its number, its face's forms, its
 * strip, and its hull number's spans to box. The served face and strip where the server laid it out
 * (its strake with them), else from the words the server kept on a pencil's face, whose plank's
 * spans are the ones lettered with its number: the seated ones, or the pencil's own where the feed
 * still pencils the sprint that merged (sprint 119's decision 22), so one number is boxed at rest
 * there too. Null before any merge.
 */
function restOf(
  sheet: Element,
  plan: Element,
  face: HTMLElement,
  boxed: readonly Element[],
  door: string | undefined,
) {
  if (face.dataset.plankFace === "rest")
    return {
      n: face.dataset.plankN ?? "",
      face: face.innerHTML,
      strip: sheet.querySelector("[data-plank-strip]")?.outerHTML ?? null,
      boxed,
    };
  if (!face.dataset.faceRest) return null;
  const words = JSON.parse(face.dataset.faceRest) as RestWords;
  const n = `${words.n}`;
  return {
    n,
    ...restHtml(words, door !== undefined && n !== door),
    boxed: [
      ...plan.querySelectorAll(
        ":scope > .plan-view > .plan-plank:not(.plan-quiet)",
      ),
    ].filter((span) => span.textContent === n),
  };
}

/**
 * Starts asking for `/`'s sheet, mounted in Full; `merged` is the drawing's merged sprints in order
 * (its `data-merged`), which seat a told sprint, and `model` the model mounted now, whose `marks`
 * draws the drawing's ticks anew and whose `ink` reads the drawing again after a merge. Returns the
 * stop for a mode that leaves Full.
 */
export function livePen(
  sheet: Element,
  merged: readonly number[],
  model: () => { marks(): void; ink(): void },
) {
  const key = sheet.querySelector<HTMLElement>(":scope > [data-ship-key]");
  const plan = sheet.querySelector(":scope > [data-plan]");
  const face = plan?.querySelector<HTMLElement>(":scope > [data-plank-face]");
  if (ended || !key || !plan || !face) return () => {};
  const drawn = plan
    .querySelector("path[data-pencil]")
    ?.getAttribute("data-sprint");
  /** The plank the server laid out, whose strake and boxed hull number the face keeps. */
  const servedN = face.dataset.plankN;
  /**
   * The plank the doors open (rule 2, fixed through every swap): a strip that shows another is
   * marked, as the server marks it, so the doors' cue names their plank (components/plank-face.tsx).
   */
  const door = sheet
    .querySelector(".face-door")
    ?.getAttribute("href")
    ?.slice(1);
  const strake = face.querySelector(".face-strake")?.outerHTML ?? "";
  const boxed = [...plan.querySelectorAll("[data-boxed]")];
  const rest = restOf(sheet, plan, face, boxed, door);
  /**
   * The newest told clock: the served words' asOf, then each answer's ask. A render that
   * draws a pencil with no words counts from the mount, so one failed ask doesn't read it as stale
   * (Lens).
   */
  let clock = face.dataset.penAs
    ? Number(face.dataset.penAs) * 1000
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

  /** The page as the server would render `crew` now, in the face, the strip and the record. */
  const show = (crew: Said) => {
    const sprint = crew.state === "down" ? null : crew.run.sprint;
    const at = atWorkOf(
      crew,
      sprint === null ? { state: "down" } : { state: "pencil" },
    );
    // Gd, a merge while you look (.crew/sprint/114/contract.md; decisions.md): the run drawn in
    // pencil merged, so the page inks it as the deploy that follows will serve it from the records
    // (the pencil keeps a merged sprint's own seat, sprint 34's rule), from 1024 where the key
    // shows. Only a sprint the records don't hold yet, in the key's newest week: a merge in a new
    // week re-washes every plank and re-folds the key at the next deploy, so it stays pencil. So
    // does a pencil whose number the 2D leads out (`plan-below`, `plan-end`; 5.0's, the stern
    // wedge): seated, the server letters it anew (5.0's a switching middle, `plan-out-245`), which
    // only its lettering solver knows, so inked here it would jump at the reload (decision 11).
    // A tier's number (3.0's, 6.0's, 6.1's) settles about a pixel off, and inks all the same.
    const merge = Date.parse(
      (crew.state === "resting" && crew.run.mergedAt) || "",
    );
    const inks =
      `${sprint}` === drawn &&
      Number(drawn) > Math.max(...merged) &&
      !plan.querySelector(".plan-pencil:is(.plan-below,.plan-end)") &&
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
    // letters them as the record does. Either draws one frame of it where the tally shows: one
    // with any box the words move (`boxNow`), never two in a task (D1's 8 draws a frame).
    let placed = false;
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
      placed = seen && !inks;
    }
    // Copper means live now: leaving it, "drawing now" goes from the foot and the revision block,
    // with the space before it, and the key's pencil row (Iris's read, decisions.md 11). The
    // foot's line is written anew, since the words left on it move (its goal's ellipsis widens at
    // 1024) and a moved box counts as a layout shift where a new one doesn't; the revision row's
    // is cut in place, where the goal only widens, so its link keeps the focus (Lens).
    // At work now: a rest line the server served loses its "Crew resting.", keeping the last
    // merge, so the foot never says the crew rests under the live words (Gd's check 2;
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
    // Each as the server's markup, written whole: a box rewritten in place that moves or resizes
    // counts as a layout shift, a new one doesn't.
    if (inks) {
      // Both drawings: the plank seated in its week's wash (the newest, 0), its number lettered as
      // a seated one, the pen and the erasing stroke gone; and the revision block's pencil row and
      // its legend's pencil and copper items (its merged row comes with the reload, decisions.md
      // 17). Then the record one more: the foot's count (on the checks alone, decisions.md 11), its
      // rest line (the server's words, with no `<time>` or data-state: bytes, decisions.md 17), the
      // key's newest row and the revisions' count.
      const at = new Date(merge);
      rewrite(".plan-pen, .plank-erase, tr[data-pencil], [data-key]", () => "");
      // Each drawing's plank goes last among those laid since the base with a merge time, before
      // any merged with none yet (the wrapper's data-undated), as the deploy orders them by the
      // replay's rule, since where two share an edge the later's rim paints over it; in a link as
      // theirs, so Off's marked still rims it as the deploy's does; no href yet, since its page in
      // the Log comes with the deploy.
      const late = plan.getAttribute("data-undated")?.split(" ") ?? [];
      for (const path of plan.querySelectorAll("path[data-pencil]")) {
        const laid = path.parentElement?.querySelector("g");
        laid?.insertBefore(
          path,
          [...(laid?.children ?? [])].find((link) =>
            late.includes(
              link.firstElementChild?.getAttribute("data-sprint") ?? "",
            ),
          ) ?? null,
        );
      }
      // Its number takes the top the deploy letters a merged plank's at, where the server wrote one
      // (data-merged-top): a merged number's line is centred for its makers (sprint 131's I1).
      rewrite("path[data-pencil], .plan-pencil", (html) =>
        html
          .replace(/ data-pencil.*? d=/, " data-wash=0 class=plank-seated d=")
          .replace(/^<path.*/, "<a tabindex=-1>$&</a>")
          .replace(" plan-pencil", "")
          .replace(/ data-merged-top="(.+?)"(.*?top: ?)[\d.]+/, "$2$1")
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
    // The words first, whatever the tally did: their box may move too.
    if (
      words(
        at && sprint !== null && crew.state !== "down"
          ? { n: sprint, goal: crew.run.goal, at }
          : null,
        inks,
      ) ||
      placed
    )
      model().marks();
  };

  /**
   * Boxes the face's hull numbers, `on`, and not `off`, and says whether the model must place the
   * planks again (sprint 125, decisions.md 2): a box come onto a number the model signs takes its
   * mark away, and one gone from a number with a mark lets it sign. Any other move draws nothing,
   * as a swap of the words alone doesn't (V5: a box onto a mark the model doesn't sign, as below
   * 768, where the marked drawing isn't shown, draws no frame).
   */
  const boxNow = (off: readonly Element[], on: readonly Element[]) => {
    // A span ends boxed where it is in `on`, which is written last.
    const moved = [...off, ...on].some(
      (span) =>
        span.hasAttribute("data-boxed") !== on.includes(span) &&
        span.hasAttribute(on.includes(span) ? "data-signed" : "data-drawn"),
    );
    for (const span of off) span.removeAttribute("data-boxed");
    for (const span of on) span.setAttribute("data-boxed", "");
    return moved;
  };

  /**
   * The title as components/plank-title.tsx renders it, "laid" or "is drawing" plank `n`, written
   * whole where it changed (.crew/sprint/132/contract.md, "The title's rule", rules 1 and 2): its
   * box is held in both, so a swap moves nothing (CLS 0) and draws no frame. None before any retro.
   */
  const title = (state: keyof typeof TITLE, n: number | string = "") => {
    const node = sheet.querySelector("[data-title]");
    const html = `<p data-title="${state}" class="title-line">${TITLE[state]}<span data-title-n="" class="title-n">${n}</span>. <span class="title-close">${TITLE_CLOSE}</span></p>`;
    if (node && node.outerHTML !== html) node.outerHTML = html;
  };

  /**
   * The resting site's face, strip and title, its plank's hull number boxed, each written once
   * (V2); whether the model must place the planks again (`boxNow`).
   */
  const toRest = (
    strip: Element | null,
    { n, face: forms, strip: line, boxed: spans }: NonNullable<typeof rest>,
  ) => {
    title("rest", n);
    if (face.dataset.plankFace === "rest" && face.dataset.plankN === n) {
      return false;
    }
    face.innerHTML = forms;
    face.dataset.plankFace = "rest";
    face.dataset.plankN = n;
    delete face.dataset.penAs;
    delete face.dataset.faceRest;
    const moved = boxNow(boxed, spans);
    if (strip && line && strip.outerHTML !== line) strip.outerHTML = line;
    return moved;
  };

  /**
   * The face, the strip and the title as the server renders `told` (the run's number, goal and
   * words), each written whole and only where it changed. Told nothing (resting, down, a run with
   * no number, or words gone stale), the page takes the resting site's (`toRest`). Where the pencil
   * just inked, it is the newest plank and its record isn't served yet: the face and the strip keep
   * its number and goal, and its words of the run go, until the next render, and the title says it
   * laid that plank (rule 2). Whether the model must
   * place the planks again, a box having moved (`boxNow`).
   */
  const words = (
    told: { n: number; goal: string | null; at: AtWork } | null,
    inked = false,
  ): boolean => {
    const strip = sheet.querySelector("[data-plank-strip]");
    if (!told && rest && !inked) return toRest(strip, rest);
    if (!told) {
      if (face.dataset.plankFace !== "live") return false;
      title("rest", face.dataset.plankN);
      // The strip's line of who is at work, with the stop before it and the words it reads only
      // after it; the goal's stays, the number's read words too ("Sprint 118. "), and the number's
      // box holds the strip's height. On the flat form the dots before them go too.
      for (const node of [
        ...face.querySelectorAll(
          "[data-face-signed], [data-face-line], .face-flat [data-face-goal] + .face-g, .face-flat .face-g:has(+ [data-face-line])",
        ),
        ...(strip?.querySelectorAll(
          "[data-strip-line]:has([data-face-copper]), [data-strip-n] ~ .sr-only:not([data-strip-n] + *)",
        ) ?? []),
      ])
        node.remove();
      return false;
    }
    const { n, goal, at } = told;
    const same = `${n}` === servedN;
    title("live", n);
    const said = wordsOf(goal, at);
    const html = `<div data-face-form="full" class="face-full">${said}${same ? strake : ""}</div><div data-face-form="flat" class="face-flat">${said}</div>`;
    if (face.innerHTML !== html) face.innerHTML = html;
    face.dataset.plankFace = "live";
    face.dataset.plankN = `${n}`;
    // The served clock stays through swaps, as the hook's one reader, a mount, takes it; a face
    // the server laid out at rest takes the answer's.
    if (at.asOf !== null) face.dataset.penAs ??= `${at.asOf}`;
    // One hull number boxed, the face's: the resting site's, which an answer that told no run
    // number boxed (`toRest`), goes before the served plank's is boxed again (Lens on bd59216).
    const moved = boxNow(
      [...(rest?.boxed ?? []), ...(same ? [] : boxed)],
      same ? boxed : [],
    );
    const next = `<p data-plank-strip="live"${`${n}` === door ? "" : ' data-strip-other=""'} class="plank-strip">${stripN(n)}${stripLinesOf(goal, at)}</p>`;
    if (strip && strip.outerHTML !== next) strip.outerHTML = next;
    return moved;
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
  if (face.dataset.penAs && Date.now() - clock <= FRESH_MS) {
    asked = Date.now();
    wait(TICK_MS);
  } else if (visible()) void ask();
  return end;
}
