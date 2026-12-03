import type { CSSProperties, ReactNode } from "react";
import { type CaseStudy, COMPANY } from "@/content/work";
import {
  type DetailDrawing,
  type PlateFigure,
  type PlateNote,
  type PlateStage,
  plateGeometry,
} from "@/lib/plate";

/**
 * A case study's system drawn as a plate (.crew/sprint/87/contract.md; Iris's drawing language in
 * .crew/sprint/86/direction-iris.md and her calls in .crew/sprint/87/calls-iris.md). Every word is
 * HTML in the owner's words; the lines are aria-hidden SVG and borders in the colour tokens, with
 * no script. The elevation turns from across to down by the plate's own width (app/globals.css,
 * "The plates"), so the SVG is drawn in shares of the boxes it sits in, never in fixed positions.
 *
 * "sheet" is the case study's plate, with the title block; "row" is the compact one in a Case
 * studies row on /, which leaves the title block out (Iris's call 2).
 */
type Size = "sheet" | "row";

/** The sheet's id: its case study's first frame waits for it to be parsed, so the move's capture
 * has the drawing (app/work/[slug]/page.tsx). */
export const SHEET_ID = "plate";

/** The view transition name the sheet's elevation shares with its silhouette on / (app/globals.css,
 * "The plate opens"), one per system. */
export const plateName = (study: CaseStudy) => `plate-${study.slug}`;

/**
 * The opt-in to the plate's move (app/globals.css, "The plate opens"), rendered by the two pages
 * it joins alone, / (components/key-plan.tsx) and a case study: a cross-document transition needs
 * both pages to opt in, so no other navigation becomes one. React hoists it into the head by its
 * href and precedence, so it is there before the body's first frame; CSS, so / ships no script.
 */
export function PlateOpens() {
  return (
    <style href="plate-opens" precedence="default">
      {
        "@media (prefers-reduced-motion: no-preference){@view-transition{navigation:auto}}"
      }
    </style>
  );
}

/** Iris's call 3, as she revised it on Ga's PR: the same words on every plate, the figure's
 * accessible name, one line on a phone. */
const CAPTION = "Drawn from the case study's own words. Not to scale.";

/** The drawing's dimensions in px, one step lighter on / (calls-iris.md, "Line weights on /"). */
const DRAW = {
  sheet: { arrow: 12, dot: 5, tick: 5 },
  row: { arrow: 9, dot: 4, tick: 4 },
} as const;

/** Shares in SVG are whole percentages, so the plate stays in its bytes; a grid line's take a
 * tenth more, as a whole percent puts a quarter's line 7 px off its box at 1440. */
const pct = (share: number, tenths = false) =>
  `${tenths ? Math.round(share * 1000) / 10 : Math.round(share * 100)}%`;

/**
 * A filled arrowhead pointing along +x (-x for a negative size), centred on the point it's drawn
 * at, or with its tip on it (a dimension line's ends). Each is its own SVG, aria-hidden as the
 * drawing is, so a share of its box can place it.
 */
function Arrow({
  x,
  y,
  size,
  tip = false,
}: {
  x: string;
  y: string;
  size: number;
  tip?: boolean;
}) {
  const front = tip ? 0 : size / 2;
  const wing = Math.round(Math.abs(size) * 0.42 * 10) / 10;
  return (
    <svg x={x} y={y} className="plate-fill" aria-hidden="true">
      <path d={`M${front} 0L${front - size} ${-wing}V${wing}z`} />
    </svg>
  );
}

/**
 * The path through a stage of parts side by side (a fork): into them from the stage before, and
 * out of them to the stage after. Each SVG fills the gap beside the parts (app/globals.css places
 * it), so the branches run from its edge to theirs. `.h` marks what only the across drawing has,
 * `.v` what only the riser has: there the path comes down into a rail and goes back to it below.
 * One junction dot a rail, where the path meets it (Iris's early look, 5).
 */
function ForkIn({ stage, size }: { stage: PlateStage; size: Size }) {
  const { arrow, dot } = DRAW[size];
  const ys = stage.centres.map((share) => pct(share));
  const first = ys[0] ?? "50%";
  const last = ys.at(-1) ?? "50%";
  return (
    <svg className="fork fork-in" aria-hidden="true">
      <line className="v" y2={first} />
      <line y1={first} y2={last} />
      {ys.map((y) => (
        <g key={y}>
          <line y1={y} x2="100%" y2={y} />
          <Arrow x="50%" y={y} size={arrow} />
        </g>
      ))}
      <circle className="h" cy="50%" r={dot} />
      <circle className="v" cy={first} r={dot} />
    </svg>
  );
}

function ForkOut({ stage, size }: { stage: PlateStage; size: Size }) {
  const { dot } = DRAW[size];
  const ys = stage.centres.map((share) => pct(share));
  const first = ys[0] ?? "50%";
  const last = ys.at(-1) ?? "50%";
  return (
    <svg className="fork fork-out" aria-hidden="true">
      <line x1="100%" y1={first} x2="100%" y2={last} />
      <line className="v" x1="100%" y1={last} x2="100%" y2="100%" />
      {ys.map((y) => (
        <line key={y} y1={y} x2="100%" y2={y} />
      ))}
      <circle className="h" cx="100%" cy="50%" r={dot} />
      <circle className="v" cx="100%" cy={last} r={dot} />
    </svg>
  );
}

/** A hand-operated valve, bowtie and T-bar, on the path into a human checkpoint. */
const VALVE = (
  <svg className="plate-valve" aria-hidden="true" viewBox="-12 -20 24 30">
    <path d="M-12-8v16L12-8v16zM0 0v-17M-7-17h14" />
  </svg>
);

/** An extent: a line over the run it measures, with 45° ticks at both ends. In a box 1 px across
 * the other way, one of its two lines is the extent and the other hides under a tick. */
function Extent({
  figure,
  size,
  area,
}: {
  figure: PlateFigure;
  size: Size;
  area: CSSProperties;
}) {
  const { tick } = DRAW[size];
  const slash = `M${-tick} ${tick} ${tick} ${-tick}`;
  return (
    <svg
      className="plate-ext"
      data-extent={figure.index}
      data-one={
        figure.on === "stages" && figure.from === figure.until ? "" : undefined
      }
      aria-hidden="true"
      style={area}
    >
      <line x2="100%" />
      <line y2="100%" />
      <path d={slash} />
      <svg x="100%" y="100%" aria-hidden="true">
        <path d={slash} />
      </svg>
    </svg>
  );
}

/** The Detail's drawing: the whole with its cut dashed, two lengths not to scale, or one line. */
function DetailLines({
  drawing,
  size,
}: {
  drawing: DetailDrawing;
  size: Size;
}) {
  const { arrow } = DRAW[size];
  if (drawing.kind === "share") {
    const kept = pct(1 - drawing.share);
    return (
      <svg className="plate-cut" aria-hidden="true">
        <line y1="55%" y2="95%" />
        <line x1="100%" y1="55%" x2="100%" y2="95%" />
        <line className="plate-whole" y1="75%" x2={kept} y2="75%" />
        <line
          className="plate-whole plate-dash"
          x1={kept}
          y1="75%"
          x2="100%"
          y2="75%"
        />
        {size === "sheet" ? (
          <>
            <line x1={kept} y1="20%" x2="100%" y2="20%" />
            <line x1={kept} y2="75%" x2={kept} />
            <line x1="100%" x2="100%" y2="75%" />
            <Arrow x={kept} y="20%" size={-arrow} tip />
            <Arrow x="100%" y="20%" size={arrow} tip />
          </>
        ) : null}
      </svg>
    );
  }
  if (drawing.kind === "versus") {
    // Two dimension lines, the second broken: a sprint's length isn't stated, so not to scale.
    return (
      <svg className="plate-cut" aria-hidden="true">
        <line x2="22%" y1="25%" y2="25%" />
        <line x2="100%" y1="75%" y2="75%" />
        <line y2="100%" />
        <line x1="22%" x2="22%" y2="40%" />
        <line x1="100%" x2="100%" y1="60%" y2="100%" />
        <svg x="60%" y="75%" aria-hidden="true">
          <path className="plate-break" d="M-6 0h3l2-6 2 12 2-6h3" />
        </svg>
      </svg>
    );
  }
  return (
    <svg className="plate-cut" aria-hidden="true">
      <line x2="100%" y1="50%" y2="50%" />
      <line y2="100%" />
      <line x1="100%" x2="100%" y2="100%" />
    </svg>
  );
}

/** A figure's lettering: the value set apart from its label (Iris's call 4). */
function Dimension({
  figure,
  area,
  children,
}: {
  figure: PlateFigure;
  area?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <p
      className="plate-dim"
      data-dimension={figure.index}
      data-to={figure.to}
      data-tier={figure.on === "stages" ? figure.tier : undefined}
      data-one={
        figure.on === "stages" && figure.from === figure.until ? "" : undefined
      }
      style={area}
    >
      <span>{figure.value}</span> {children}
      <span>{figure.label}</span>
    </p>
  );
}

/**
 * Where a figure over stages goes, for app/globals.css to place: its run's first and last stage
 * (`--x`, `--y`, from 0) and its tier (`--t`). The grid areas across and down are reckoned there.
 */
const placeOf = (figure: PlateFigure & { on: "stages" }) =>
  ({
    "--x": figure.from,
    "--y": figure.until,
    "--t": figure.tier,
    "--a": `--s${figure.from + 1}`,
    "--b": `--s${figure.until + 1}`,
  }) as CSSProperties;

/** The title block (the sheet only): the title, where it was built, its stack and a Key. */
function TitleBlock({
  study,
  stages,
  cut,
  apart,
}: {
  study: CaseStudy;
  stages: PlateStage[];
  cut: boolean;
  apart: string[];
}) {
  const kinds = new Set(stages.map((stage) => stage.kind));
  return (
    <div className="plate-title">
      <p className="plate-name">{study.title}</p>
      <dl>
        <div>
          <dt>Built at</dt>
          <dd>{COMPANY}</dd>
        </div>
        <div>
          <dt>Stack</dt>
          <dd>{study.stack.join(", ")}</dd>
        </div>
        <div>
          <dt>Key</dt>
          <dd>
            <ul className="plate-key">
              <li data-key="path">its path, in order</li>
              {kinds.has("hatched") ? (
                <li data-key="hatched">systems it connects to</li>
              ) : null}
              {kinds.has("outlined") ? (
                <li data-key="outlined">what comes in and goes out</li>
              ) : null}
              {cut ? <li data-key="cut">cut</li> : null}
              {stages.some((stage) => stage.valve) ? (
                <li data-key="valve">{VALVE}a human checkpoint</li>
              ) : null}
            </ul>
          </dd>
        </div>
        {apart.length > 0 ? (
          <div>
            <dt>Note</dt>
            <dd>{apart.join(" ")}</dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}

/** A stage: its parts in a box each, with the path's split and join where they sit side by side. */
function Stage({
  stage,
  first,
  last,
  size,
}: {
  stage: PlateStage;
  first: boolean;
  last: boolean;
  size: Size;
}) {
  const fork = stage.parts.length > 1;
  return (
    <li
      className="flow-stage"
      data-kind={stage.kind}
      data-fork={fork ? "" : undefined}
      data-valve={stage.valve ? "" : undefined}
    >
      {fork && !first ? <ForkIn stage={stage} size={size} /> : null}
      {stage.valve ? VALVE : null}
      {stage.parts.map((part) => (
        <div key={part} className="flow-part">
          {part}
        </div>
      ))}
      {fork && !last ? <ForkOut stage={stage} size={size} /> : null}
    </li>
  );
}

/** The notes: each stage's Key decisions leads under it (one noted on no stage goes in the title
 * block). */
function Notes({ notes, count }: { notes: PlateNote[]; count: number }) {
  return Array.from({ length: count }, (_, at) => at).map((at) => {
    const leads = notes.filter((note) => note.at === at);
    if (leads.length === 0) return null;
    const stage = at + 1;
    return (
      <ul
        key={at}
        className="plate-notes"
        style={
          {
            "--x": stage - 1,
            "--a": `--s${stage}`,
            "--note": `--n${stage}`,
          } as CSSProperties
        }
      >
        {leads.map(({ lead }) => (
          <li key={lead}>{lead}</li>
        ))}
      </ul>
    );
  });
}

/** The Detail: the figures drawn apart from the elevation, each with its own drawing. */
function Detail({ figures, size }: { figures: PlateFigure[]; size: Size }) {
  if (figures.length === 0) return null;
  return (
    <div className="plate-detail" data-detail="">
      <p className="plate-tag">Detail</p>
      {figures.map((figure) =>
        figure.on === "detail" ? (
          <Dimension
            key={figure.index}
            figure={figure}
            area={
              figure.drawing.kind === "share"
                ? ({ "--kept": pct(1 - figure.drawing.share) } as CSSProperties)
                : undefined
            }
          >
            <DetailLines drawing={figure.drawing} size={size} />
          </Dimension>
        ) : null,
      )}
    </div>
  );
}

export function Plate({ study, size }: { study: CaseStudy; size: Size }) {
  const { stages, figures, tiers, notes } = plateGeometry(study);
  const count = stages.length;
  const details = figures.filter((f) => f.on === "detail");
  const detail = <Detail figures={details} size={size} />;

  return (
    <figure
      className="plate"
      data-plate={size}
      id={size === "sheet" ? SHEET_ID : undefined}
    >
      <div
        className="plate-elev"
        data-stacked={tiers > 1 ? "" : undefined}
        style={
          {
            "--n": count,
            "--tiers": tiers,
            // Named on the sheet alone: / names its silhouettes (components/key-plan.tsx).
            "--plate": size === "sheet" ? plateName(study) : undefined,
          } as CSSProperties
        }
      >
        <div className="plate-letters" aria-hidden="true">
          {/* The letters are the stylesheet's counter, so no word sits in aria-hidden. */}
          {stages.map((stage) => (
            <span
              key={stage.letter}
              className={stage.valve ? "plate-letter-valve" : undefined}
            />
          ))}
        </div>
        <svg className="plate-grid" aria-hidden="true">
          {stages.map((stage, i) => (
            <line
              key={stage.letter}
              x1={pct((i + 0.5) / count, true)}
              x2={pct((i + 0.5) / count, true)}
              y2="100%"
            />
          ))}
        </svg>
        <ol
          className="flow"
          aria-label={`How ${study.title} fits together, in order`}
        >
          {stages.map((stage, i) => (
            <Stage
              key={stage.letter}
              stage={stage}
              first={i === 0}
              last={i === count - 1}
              size={size}
            />
          ))}
        </ol>
        {figures.map((figure) => {
          if (figure.on !== "stages") return null;
          const place = placeOf(figure);
          return [
            // The text first: its line is placed from it (app/globals.css, "The plates").
            <Dimension key={`d${figure.index}`} figure={figure} area={place} />,
            <Extent
              key={`e${figure.index}`}
              figure={figure}
              size={size}
              area={place}
            />,
          ];
        })}
        {/* The notes are the case study's plate's; a row on / leaves them to the study (Iris's
            call 2). */}
        {size === "sheet" ? <Notes notes={notes} count={count} /> : null}
      </div>
      {size === "sheet" ? (
        <div className="plate-foot">
          {detail}
          <TitleBlock
            study={study}
            stages={stages}
            cut={details.some(
              (f) => f.on === "detail" && f.drawing.kind === "share",
            )}
            apart={notes.filter((n) => n.at === null).map((n) => n.lead)}
          />
        </div>
      ) : (
        detail
      )}
      <figcaption>{CAPTION}</figcaption>
    </figure>
  );
}
