import { type CSSProperties, Fragment } from "react";
import { MARKS, PENCIL } from "@/lib/hull-layouts";
import {
  crewPlans,
  ghostPlan,
  type Lettering,
  linesPlans,
  type LinesPlan as Plan,
  pagePlan,
  theseusPlan,
} from "@/lib/lines-plan";
import type { Replay, Wash } from "@/lib/ship-key";

/** The sprint in progress on the sheet's drawing (lib/live-layer.ts). */
type Pencil = { seat: string; sprint: number; live: boolean };

// The hull's lines plan, the drawing at the top of the sheet (.crew/sprint/22/contract.md, B1.4):
// server-rendered SVG with every plank the crew has replaced filled and numbered. It is decoration
// with no script: hidden from assistive tech (the revision block holds the same record as text),
// never hit or focused (app/globals.css, "The lines plan"), and static. On the sheet, two drawings,
// one shown per width, each the profile alone with every seated plank lettered by Iris's rule
// (.crew/sprint/100/first-contract.md, E1 and E4; lib/lines-plan.ts, "The sheet's lettering"): the
// wide one from 768 px, the phone's below it, which shows only the newest plank's number and the
// pencil's. The sprint in progress, when the crew has one, is in pencil on its seat (B4b): hatched,
// a dashed edge, its number, and a copper tip while the crew is live. The 3D chunk reads that
// plank's data-pencil, data-sprint and data-live (.crew/sprint/34/decisions.md, 4), and every
// number's span, which rides its plank (.crew/sprint/101/interface.md). Each seated plank there,
// and its number, carries its week's wash, data-wash (.crew/sprint/102/interface.md), which the
// stylesheet fills and inks and the chunk reads; the pencil's plank and an original keep their own
// faces.
// On /read's narrow column, the profile and half-breadth plan alone, numbered from 768 px. On the
// Log, the ghost hull (.crew/sprint/29/b5-first-contract.md; .crew/sprint/30/notes-iris.md): the
// profile alone, with only the originals the crew has taken out, in vellum, each numbered by its
// first holder; `current` marks the seat a record's sprint took. Beside it the Theseus, the same
// profile with every plank, as / draws a seated or an original one (.crew/sprint/52/
// first-contract.md). It is `[data-theseus]`, never `[data-plan]` or `[data-ghost]`, so the
// sheet's and the ghost's rules never take it; on the Log the 3D chunk reads its seats and numbers
// as the Theseus's own (.crew/sprint/55/contract.md).
export function LinesPlan({
  seats,
  view = "sheet",
  current,
  pencil,
  newest,
  replay,
  washes,
  className = "",
}: {
  seats: ReadonlyMap<string, number>;
  view?: "sheet" | "page" | "ghost" | "theseus";
  /** The Log's seat to mark, on a record. */
  current?: string;
  /** The sheet's sprint in progress. */
  pencil?: Pencil | null;
  /** The sheet's newest merged plank, the one the phone's drawing letters (with the pencil). */
  newest?: string;
  /**
   * The planks laid since the base and each seat's leaving plank (.crew/sprint/107/contract.md,
   * "The rule"; lib/ship-key.ts, `Replay`): the 3D's replay plays them.
   */
  replay?: Replay | null;
  /** The sheet's washes, sprint to wash (lib/ship-key.ts, `washOf`). */
  washes?: ReadonlyMap<number, Wash>;
  className?: string;
}) {
  if (view === "ghost") {
    return (
      <div data-ghost="" aria-hidden="true" className={`plan ${className}`}>
        <Drawing plan={ghostPlan(seats)} id="plan-ghost" current={current} />
      </div>
    );
  }
  if (view === "theseus") {
    return (
      <div data-theseus="" aria-hidden="true" className={`plan ${className}`}>
        <Drawing
          plan={theseusPlan(seats)}
          id="plan-theseus"
          current={current}
        />
      </div>
    );
  }
  // The replay's hooks (.crew/sprint/107/decisions.md 2; Ec's, .crew/sprint/103/interface.md, as
  // its case of one): on the sheet's drawing, the sprints laid since the base in merge order, each
  // seat's leaving plank aligned with them (a sprint, or "original"), and each leaving plank's wash
  // ("-" for an original), which the 3D reads at mount. On the wrapper, so the drawings inside it
  // are the record's as they were; one wash says every leaving plank's.
  const out =
    view === "sheet" && replay?.into.length
      ? replayHooks(replay, seats, pencil, washes)
      : {};
  return (
    <div
      data-plan=""
      {...out}
      aria-hidden="true"
      className={`plan ${className}`}
    >
      {view === "page" ? (
        <Drawing plan={pagePlan(seats)} id="plan-page" />
      ) : (
        <SheetDrawings
          seats={seats}
          pencil={pencil ?? undefined}
          newest={newest}
          washes={washes}
        />
      )}
    </div>
  );
}

/**
 * A list of sprints as the wrapper writes it, short enough for E23's bytes (.crew/sprint/107/
 * decisions.md 2): three or more in a row, each one more than the last, as "a-b" ("86-106"), and
 * an original as "original".
 */
function runs(list: readonly (number | null)[]) {
  const out: string[] = [];
  for (let i = 0; i < list.length; ) {
    const from = list[i];
    let j = i;
    while (from != null && list[j + 1] === (list[j] ?? 0) + 1) j++;
    if (from == null) out.push("original");
    else if (j - i >= 2) out.push(`${from}-${list[j]}`);
    else for (let k = i; k <= j; k++) out.push(String(list[k]));
    i = j + 1;
  }
  return out.join(" ");
}

/**
 * The wrapper's replay hooks, as few bytes as say it (.crew/sprint/107/decisions.md 2): React's
 * Flight server cuts a row once it passes 3,200 serialized bytes, so bytes added early in the page
 * move every cut after them, and the early site's +334 B raw cost +904 B gzip. So:
 * - the replayed sprints are written only where their merge order isn't the newest planks aboard
 *   in sprint order, which the chunk reads off the drawing with the sentence's `data-count`;
 * - the leaving planks are runs, or one "original" for all, as Ec's single one was;
 * - the washes are one value where every leaving plank has the same, and none for originals.
 */
function replayHooks(
  { into, out }: Replay,
  seats: ReadonlyMap<string, number>,
  pencil: Pencil | null | undefined,
  washes: ReadonlyMap<number, Wash> | undefined,
) {
  const newest = [...seats]
    .filter(([seat]) => seat !== pencil?.seat)
    .map(([, sprint]) => sprint)
    .sort((a, b) => a - b)
    .slice(-into.length);
  const was = out.map((sprint) =>
    sprint === null ? "-" : String(washes?.get(sprint) ?? "-"),
  );
  return {
    ...(newest.every((sprint, i) => sprint === into[i])
      ? {}
      : { "data-in": runs(into) }),
    "data-out": out.every((sprint) => sprint === null) ? "original" : runs(out),
    ...(was.every((wash) => wash === "-")
      ? {}
      : {
          "data-out-wash": was.every((wash) => wash === was[0])
            ? was[0]
            : was.join(" "),
        }),
  };
}

function SheetDrawings({
  seats,
  pencil,
  newest,
  washes,
}: {
  seats: ReadonlyMap<string, number>;
  pencil?: Pencil;
  newest?: string;
  washes?: ReadonlyMap<number, Wash>;
}) {
  // The pencil's number is lettered like a seated plank's, on the seat it takes.
  const { wide, narrow } = pencil
    ? linesPlans(
        new Map(seats).set(pencil.seat, pencil.sprint),
        pencil.seat,
        newest,
      )
    : linesPlans(seats, undefined, newest);
  // Each seated plank's wash by its seat, for its path and its number; the pencil's plank has none.
  const washed = new Map<string, Wash>();
  for (const [seat, sprint] of seats) {
    const wash = washes?.get(sprint);
    if (seat !== pencil?.seat && wash !== undefined) washed.set(seat, wash);
  }
  return (
    <>
      <Drawing plan={wide} id="plan-wide" pencil={pencil} washes={washed} />
      <Drawing plan={narrow} id="plan-narrow" pencil={pencil} washes={washed} />
    </>
  );
}

/**
 * A plank's or its number's `data-wash`, spread in only where it has one: a prop set to undefined
 * still ships in the page's flight data, on every plank of every route.
 */
const washAttr = (wash: Wash | undefined) =>
  wash === undefined ? {} : { "data-wash": wash };

/** The drawing's run on /crew (.crew/sprint/36/contract.md, call 3): the server draws all but none. */
type Run = "live" | "open" | "inked" | "record";

// /crew's detail (.crew/sprint/36/contract.md, "The detail drawing"; Iris's final numbers): the
// sheet's two drawings, one shown per width, each a profile close on `focus`, the plank in pencil
// or the newest retro's seat, with every plank seated as on / and clipped by the box. In pencil,
// the plank carries the tally: its number, then a graphite tick for each of the `marks` moments the
// panel lists, then the copper pen while live. At rest with a replay to offer, the tally is drawn
// inked on the replayed sprint's seat, `inked`, with no tick and no pen, for the replay to take
// back to pencil (.crew/sprint/37/contract.md, call 7). data-focus and the crop are fixed at first
// paint; components/crew-live.tsx follows the poll and the replay on data-run, the focus plank and
// the ticks, and the 3D chunk reads all of it (call 4). data-tally says the server drew the tally,
// so the crop is its.
export function CrewPlan({
  seats,
  focus,
  pencil,
  inked,
  marks,
}: {
  seats: ReadonlyMap<string, number>;
  focus: string;
  pencil: Pencil | null;
  /** At rest, the sprint a replay plays, seated on `focus`; null without one. */
  inked: number | null;
  /** The moments the panel lists, in pencil. */
  marks: number;
}) {
  const tally =
    pencil ??
    (inked === null ? null : { seat: focus, sprint: inked, live: false });
  const { wide, narrow } = tally
    ? crewPlans(new Map(seats).set(tally.seat, tally.sprint), focus, tally.seat)
    : crewPlans(seats, focus);
  const run: Run = pencil
    ? pencil.live
      ? "live"
      : "open"
    : tally
      ? "inked"
      : "record";
  const shared = { pencil: tally ?? undefined, inked: !pencil, focus, marks };
  return (
    <div
      data-plan=""
      data-focus={focus}
      data-run={run}
      data-tally={tally ? "" : undefined}
      aria-hidden="true"
      className="plan"
    >
      <Drawing
        plan={wide}
        id="crew-wide"
        view="plan-wide plan-crew"
        {...shared}
      />
      <Drawing
        plan={narrow}
        id="crew-narrow"
        view="plan-narrow plan-crew"
        {...shared}
      />
    </div>
  );
}

function Drawing({
  plan,
  id,
  view = id,
  current,
  pencil,
  inked = false,
  focus,
  marks = 0,
  washes,
}: {
  plan: Plan;
  id: string;
  /** The view's classes, where they aren't its id. */
  view?: string;
  current?: string;
  pencil?: Pencil;
  /**
   * /crew at rest with a replay: `pencil`'s plank carries the tally inked, seated with its hatch
   * and dash as attributes the stylesheet overrides until the replay sets it in pencil.
   */
  inked?: boolean;
  /** /crew's focus seat. */
  focus?: string;
  /** /crew's shown ticks. */
  marks?: number;
  /** `/`'s washes, seat to wash: each seated plank's, never the pencil's. */
  washes?: ReadonlyMap<string, Wash>;
}) {
  const { lines } = plan;
  const ghost = id === "plan-ghost";
  // `/`'s two drawings: the profile alone, its leaders one path each.
  const sheet = id === "plan-wide" || id === "plan-narrow";
  // The Log's ships are the profile alone.
  const alone = ghost || id === "plan-theseus";
  // The current plank, or the one in pencil, goes last, so its edge paints over its neighbours'
  // where they share one.
  const last = current ?? pencil?.seat;
  const planks = last
    ? [
        ...plan.planks.filter((plank) => plank.id !== last),
        ...plan.planks.filter((plank) => plank.id === last),
      ]
    : plan.planks;
  // The pen on the plank's lower edge while the crew is live: after the outline and outside the
  // hull's clip, so it lies on every line and the keel lift's dot is whole. On /crew it is drawn in
  // open too, hidden, for the poll to show when the crew is live again; never for a replay, which
  // claims no now.
  const pen =
    pencil && plan.tip && !inked && (pencil.live || focus !== undefined) ? (
      <g data-tip={pencil.live ? "" : undefined} className="plank-tip">
        <path strokeWidth={PENCIL.tip.width} d={plan.tip.run} />
        <path strokeWidth={PENCIL.tip.dot} d={plan.tip.dot} />
      </g>
    ) : null;
  // On the sheet the pen has an svg of its own, the same viewBox on the same box, after the
  // lettering, so on a short seat the copper dot paints over the pencil number's chip rather than
  // under it (.crew/sprint/34/review-iris.md, cheap change 1; .crew/sprint/40/contract.md, P13).
  // /crew's detail keeps it in the drawing, where its checks read the one svg.
  const penOver = focus === undefined;
  return (
    <div className={`plan-view ${view}`}>
      <svg viewBox={plan.viewBox} aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={`${id}-hull`}>
            <path d={plan.hull} />
          </clipPath>
          {pencil ? (
            // The pencil's hatch (PENCIL.hatch, shared with the 3D hull): a line through the
            // origin of user space and one every `period` across, rising to the bow, on the film.
            // The tile's two edges each carry half of a line.
            <pattern
              id={`${id}-hatch`}
              patternUnits="userSpaceOnUse"
              width={PENCIL.hatch.period}
              height={PENCIL.hatch.period}
              patternTransform="rotate(45)"
            >
              <rect
                className="hatch-ground"
                width={PENCIL.hatch.period}
                height={PENCIL.hatch.period}
              />
              <path
                className="hatch-line"
                strokeWidth={PENCIL.hatch.width}
                d={`M0 0V${PENCIL.hatch.period}M${PENCIL.hatch.period} 0V${PENCIL.hatch.period}`}
              />
            </pattern>
          ) : null}
        </defs>
        {/* Construction first: the planks cover it where it crosses the hull. The Log's ships are
          the profile alone, with none. */}
        {alone ? null : (
          <>
            <path className="ln-construction" d={lines.construction} />
            <path className="ln-waterline" d={lines.waterlines} />
            <path className="ln-base" d={lines.base} />
            <path className="ln-centreline" d={lines.centrelines} />
          </>
        )}
        <g clipPath={`url(#${id}-hull)`}>
          {planks.map((plank) => {
            const tallied = plank.id === pencil?.seat;
            const inPencil = tallied && !inked;
            // `/`'s press with no model (.crew/sprint/103/contract.md, "The press"): each merged
            // plank opens its sprint's page in the Log. The drawing stays hidden from assistive tech
            // and the link takes no Tab stop, so the keyboard's way to each sprint stays the Log;
            // app/globals.css lets it take the pointer only while the 3D has no state.
            const linked = sheet && !tallied && plank.sprint !== undefined;
            // Each attribute only where it is set, as `washAttr`: an undefined prop still ships in
            // the flight data, and the links' key is the path's.
            const plankPath = (
              <path
                key={linked ? undefined : plank.id}
                data-plank={plank.id}
                {...(plank.sprint === undefined
                  ? {}
                  : { "data-sprint": plank.sprint })}
                {...(plank.id === current ? { "data-current": "" } : {})}
                {...(inPencil ? { "data-pencil": "" } : {})}
                {...(inPencil && pencil?.live ? { "data-live": "" } : {})}
                {...washAttr(washes?.get(plank.id))}
                className={
                  ghost
                    ? "plank-ghost"
                    : inPencil
                      ? "plank-pencil"
                      : plank.sprint === undefined
                        ? "plank-original"
                        : "plank-seated"
                }
                {...(tallied
                  ? {
                      fill: `url(#${id}-hatch)`,
                      strokeDasharray: PENCIL.dash.join(" "),
                    }
                  : {})}
                d={plank.d}
              />
            );
            // The neighbours' ink seams would show through the dash's gaps, so a card-coloured
            // stroke erases them first (notes-iris.md, 3.2).
            if (tallied) {
              return (
                <Fragment key={plank.id}>
                  <path className="plank-erase" d={plank.d} />
                  {plankPath}
                </Fragment>
              );
            }
            return linked ? (
              <a key={plank.id} href={`/log/${plank.sprint}`} tabIndex={-1}>
                {plankPath}
              </a>
            ) : (
              plankPath
            );
          })}
        </g>
        {/* The sheet is the profile alone: no sections or deck line to draw. */}
        {alone || sheet ? null : (
          <>
            <path className="ln-section" d={lines.sections} />
            <path className="ln-deck" d={lines.deck} />
          </>
        )}
        {sheet ? null : <path className="ln-leader" d={lines.leaders} />}
        {/* The sheet's leaders, each with its number: a tier's shows only while its number is led
          out (app/globals.css, "The lettering's tiers"). */}
        {plan.leads.map((lead) => (
          <path
            key={lead.seat}
            data-lead={lead.seat}
            className={`ln-leader${lead.tier === null ? "" : ` ${tierClass(lead.tier)}`}`}
            d={lead.d}
          />
        ))}
        <path className="ln-outline" d={lines.outline} />
        {/* On the phone, a leader that starts on its plank's face starts at a dot, over the lines. */}
        {plan.leads.map(({ seat, dot }) =>
          dot ? (
            <circle
              key={seat}
              className="ln-dot"
              data-dot={seat}
              cx={hundredth(dot.at[0])}
              cy={hundredth(dot.at[1])}
              r={hundredth(dot.r)}
            />
          ) : null,
        )}
        <BodyPlan lines={plan.body} />
        {/* /crew's ticks hang from the plank's lower edge, outside the hull's clip, under the pen.
          Each slot's path is in data-slots, so the poll can show the next without geometry of
          its own (components/crew-live.tsx); a slot not yet shown is absent. */}
        {plan.marks ? (
          <g
            className="plank-marks"
            strokeWidth={MARKS.width}
            data-slots={plan.marks.join("|")}
          >
            {plan.marks.slice(0, marks).map((d) => (
              <path key={d} data-mark="" d={d} />
            ))}
          </g>
        ) : null}
        {penOver ? null : pen}
      </svg>
      {plan.lettering.map((letter) =>
        letter.quiet ? (
          // The phone's quiet number: the record of its seat's sprint, hidden, with no place
          // (.crew/sprint/101/decisions.md, 2).
          <span key={`quiet-${letter.text}`} className="plan-plank plan-quiet">
            {letter.text}
          </span>
        ) : (
          <span
            key={`${letter.kind}-${letter.text}-${letter.left}-${letter.top}`}
            className={letterClass(
              letter,
              current,
              inked ? undefined : pencil?.seat,
              focus,
            )}
            // A number takes its plank's wash, which sets its ink in dark (app/globals.css, "The
            // wash's ink").
            {...washAttr(
              letter.plank === undefined
                ? undefined
                : washes?.get(letter.plank),
            )}
            style={
              {
                left: `${letter.left}%`,
                top: `${letter.top}%`,
                ...(letter.out
                  ? {
                      "--dx": `${letter.out.dx}cqw`,
                      "--dy": `${letter.out.dy}cqw`,
                    }
                  : {}),
              } as CSSProperties
            }
          >
            {letter.text}
          </span>
        ),
      )}
      {pen && penOver ? (
        <svg
          viewBox={plan.viewBox}
          aria-hidden="true"
          focusable="false"
          className="plan-pen"
        >
          {pen}
        </svg>
      ) : null}
    </div>
  );
}

/**
 * The body plan, a group of its own: from 1024 px the sheet's strip is the profile over the
 * half-breadth plan alone (app/globals.css, "The sheet"). It lies clear of the hull, so it paints in
 * any order.
 */
function BodyPlan({ lines }: { lines: Plan["body"] }) {
  if (!lines) return null;
  return (
    <g className="plan-body">
      <path className="ln-waterline" d={lines.waterlines} />
      <path className="ln-base" d={lines.base} />
      <path className="ln-centreline" d={lines.centrelines} />
      <path className="ln-section" d={lines.sections} />
      <path className="ln-outline" d={lines.outline} />
    </g>
  );
}

/**
 * /crew's Replay stamp (.crew/sprint/37/contract.md, "The stamp"; Iris): the drawing's own label
 * while a replay has its plank in pencil, so a pencil with no copper is never read as open. It lies
 * on the drawing's box from outside `[data-plan]`, so showing it wakes nothing that reads the
 * drawing. In the server's HTML, hidden, whenever the tally is drawn for a replay; decoration like
 * the drawing, since the panel's heading says Replay in words.
 */
export function ReplayStamp() {
  return (
    <span data-replay-stamp="" aria-hidden="true" hidden className="crew-stamp">
      Replay
    </span>
  );
}

/**
 * The current seat's number, the pencil's and /crew's focus number take a class, not the data
 * attributes, which mark the one plank.
 */
const letterClass = (
  {
    kind,
    align,
    minor,
    body,
    plank,
    profile,
    out,
    quiet,
    deep,
    dot,
  }: Lettering,
  current?: string,
  pencil?: string,
  focus?: string,
) =>
  `plan-${kind} plan-${align}${minor ? " plan-minor" : ""}${body ? " plan-body" : ""}${profile ? " plan-profile" : ""}${out ? ` ${tierClass(out.tier)}` : ""}${quiet ? " plan-quiet" : ""}${deep ? " plan-deep" : ""}${dot ? " plan-dot" : ""}${plank !== undefined && plank === current ? " plan-current" : ""}${plank !== undefined && plank === pencil ? " plan-pencil" : ""}${plank !== undefined && plank === focus ? " plan-focus" : ""}`;

/** A lettering tier's class, by its scale in hundredths: 0.78 is `plan-out-78`. */
const tierClass = (tier: number) => `plan-out-${Math.round(tier * 100)}`;

/** A coordinate to the hundredth of a viewBox unit, as the drawing's paths carry them. */
const hundredth = (v: number) => Math.round(v * 100) / 100;
