import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { caseStudies } from "@/content/work";
import { cardText } from "@/lib/card";
import { cardFonts } from "@/lib/card-fonts";
import { keyPlan, SILHOUETTE, type Silhouette } from "@/lib/key-plan";
import { LIGHT, LIGHT_LINES } from "@/lib/site";

// The card a shared link shows, generated at build time (.crew/sprint/90/contract.md, "The card's
// drawing"; Iris's composition): the platform Ruslan leads as /'s key plan draws it. A title block
// on the left, his name in the condensed display face and his role; on the right, under an ink
// head rule, each of his systems named, drawn small and dimensioned with his figures; at the foot,
// the team he leads on the last system's line. Every word comes from lib/card.ts and every line
// from lib/key-plan.ts, so the card never disagrees with /, and the crew adds no lettering. Set in
// the site's faces from the TTFs lib/card.ts names, in the light tokens, the drawing in ink and
// graphite: copper is for what is live.

const card = cardText(profile);
const drawings = new Map(
  keyPlan(caseStudies).map(({ study, silhouette }) => [study.slug, silhouette]),
);

export const alt = [
  `${card.name}, ${card.lead}`,
  ...(card.leads ? [`${card.leads.term} ${card.leads.phrase}.`] : []),
  `${card.systems.map((system) => system.title).join(", ")}.`,
].join(" ");
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Every face lib/card.ts names, read once (lib/card-fonts.ts).
const fonts = await cardFonts();

const DISPLAY = "Sofia Sans Extra Condensed";
/** The title block's width and the gutter to the systems, the same in both bands. */
const BLOCK = 404;
const GUTTER = 56;
const NAME = 128;
/** A system's title line: its title at 24 px, line height 1.25, which the silhouette lies across. */
const TITLE = 24;
const TITLE_LINE = TITLE * 1.25;
/** Each row's padding, top then bottom; the Leads line takes the top one, so it sits on row 5's. */
const ROW_PAD = [15, 16] as const;

/** The silhouette's drawn width, and its lines in card px (satori has no non-scaling stroke). */
const DRAWN = 160;
const SCALE = DRAWN / SILHOUETTE.width;
const LINE = { path: 2.25, own: 2, other: 1.5, hatch: 1.25 } as const;

export default function OpengraphImage() {
  const rows = card.systems.map((system, i) => (
    <SystemRow key={system.slug} system={system} first={i === 0} />
  ));
  const last = rows.pop();
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "52px 64px 44px",
        background: LIGHT.background,
        color: LIGHT.foreground,
        fontFamily: "Sofia Sans",
      }}
    >
      {/* The top band grows: the name and role, beside the head rule and every row but the last. */}
      <Band grow left={<TitleBlock />}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            borderTop: `2px solid ${LIGHT.foreground}`,
          }}
        >
          {rows}
        </div>
      </Band>
      {/* The foot band: Leads on the last row's title line, one rule across both, the gutter apart. */}
      <Band left={<LeadsCell />}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            borderBottom: `1px solid ${LIGHT.rule}`,
          }}
        >
          {last}
        </div>
      </Band>
    </div>,
    { ...size, fonts },
  );
}

/** A band of the card: the title block's column, the gutter, the systems' column. */
function Band({
  left,
  grow = false,
  children,
}: {
  left: ReactNode;
  grow?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      style={{ display: "flex", gap: GUTTER, ...(grow ? { flexGrow: 1 } : {}) }}
    >
      <div
        style={{
          width: BLOCK,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {left}
      </div>
      {children}
    </div>
  );
}

/** The name as one text node, which the column wraps to two lines, its cap tops on the head rule. */
function TitleBlock() {
  // A div, not a fragment: satori lays a fragment's children out of the column's flow.
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div
        style={{
          marginTop: -NAME * 0.1,
          fontFamily: DISPLAY,
          fontSize: NAME,
          fontWeight: 700,
          lineHeight: 0.92,
          letterSpacing: -NAME / 100,
        }}
      >
        {card.name}
      </div>
      <div
        style={{
          marginTop: 22,
          fontSize: 44,
          lineHeight: 1.15,
          textWrap: "balance",
        }}
      >
        {card.lead}
      </div>
    </div>
  );
}

/** The term, then its phrase hanging beside it; nothing, and no rule, when the rule gives null. */
function LeadsCell() {
  if (!card.leads) return null;
  return (
    <div
      style={{
        display: "flex",
        gap: 12,
        paddingTop: ROW_PAD[0],
        borderTop: `1px solid ${LIGHT.rule}`,
        fontSize: 24,
        lineHeight: 1.3,
      }}
    >
      <div style={{ flexShrink: 0, color: LIGHT.muted, fontWeight: 700 }}>
        {card.leads.term}
      </div>
      {/* Not `flex: 1`, whose zero basis makes satori wrap every word. */}
      <div style={{ flexGrow: 1, flexShrink: 1, flexBasis: "auto" }}>
        {card.leads.phrase}
      </div>
    </div>
  );
}

type System = (typeof card.systems)[number];

/** A key plan row: the title, the silhouette across its line, then each figure and its label. */
function SystemRow({ system, first }: { system: System; first: boolean }) {
  const silhouette = drawings.get(system.slug);
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 4,
        padding: `${ROW_PAD[0]}px 0 ${ROW_PAD[1]}px`,
        borderTop: first ? "none" : `1px solid ${LIGHT.rule}`,
      }}
    >
      <div
        style={{
          height: TITLE_LINE,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
        }}
      >
        <div style={{ fontSize: TITLE, fontWeight: 700, lineHeight: 1.25 }}>
          {system.title}
        </div>
        {silhouette ? <Drawing silhouette={silhouette} /> : null}
      </div>
      {system.callouts.map((callout) => (
        <div
          key={callout.index}
          style={{ display: "flex", alignItems: "baseline", gap: 10 }}
        >
          <Value text={callout.value} />
          <div style={{ fontSize: 21, lineHeight: 1.2, color: LIGHT.muted }}>
            {callout.label}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * A figure in the display face, each "~" in the figure face, as / swaps the glyph: the card is
 * pixels, and lib/card.ts keeps the value verbatim. Keyed by each part's offset in the value.
 */
function Value({ text }: { text: string }) {
  const parts = [...text.matchAll(/~|[^~]+/g)].map((match) => ({
    key: match.index,
    part: match[0],
  }));
  return (
    <div
      style={{
        flexShrink: 0,
        display: "flex",
        alignItems: "baseline",
        fontFamily: DISPLAY,
        fontSize: 30,
        fontWeight: 700,
        lineHeight: 1.1,
      }}
    >
      {parts.map(({ key, part }) =>
        part === "~" ? (
          <span key={key} style={{ fontFamily: "Figure Tilde" }}>
            ~
          </span>
        ) : (
          <span key={key}>{part}</span>
        ),
      )}
    </div>
  );
}

/**
 * A system's silhouette, as /'s key plan strokes it: ink for the path and the system's own parts,
 * graphite for what it connects to and what comes in and goes out, pencil for the hatch. Satori
 * reads an inline svg's attributes, not CSS, so each path carries its own stroke, in viewBox units.
 */
function Drawing({ silhouette }: { silhouette: Silhouette }) {
  return (
    <svg
      width={DRAWN}
      height={SILHOUETTE.height * SCALE}
      viewBox={`0 ${-SILHOUETTE.height / 2} ${SILHOUETTE.width} ${SILHOUETTE.height}`}
      fill="none"
      strokeLinejoin="round"
      // The card's alt names the systems; the drawing is lines only.
      aria-hidden="true"
    >
      <path
        d={silhouette.path}
        stroke={LIGHT.foreground}
        strokeWidth={LINE.path / SCALE}
      />
      {silhouette.hatch ? (
        <path
          d={silhouette.hatch}
          stroke={LIGHT_LINES.pencil}
          strokeWidth={LINE.hatch / SCALE}
        />
      ) : null}
      {silhouette.stages.map((stage) => (
        <path
          key={stage.letter}
          d={stage.d}
          stroke={stage.kind === "own" ? LIGHT.foreground : LIGHT.muted}
          strokeWidth={(stage.kind === "own" ? LINE.own : LINE.other) / SCALE}
        />
      ))}
    </svg>
  );
}
