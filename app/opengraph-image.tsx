import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";
import { caseStudies } from "@/content/work";
import { cardText } from "@/lib/card";
import { cardFonts } from "@/lib/card-fonts";
import { keyPlan, SILHOUETTE, type Silhouette } from "@/lib/key-plan";
import { LIGHT, LIGHT_LINES } from "@/lib/site";

// The card a shared link shows, generated at build time (.crew/sprint/90/contract.md, "The card's
// drawing"): the owner's name and role, the team he leads, and his five systems as /'s key plan
// draws them, each named, drawn small and dimensioned with his figures. Every word comes from
// lib/card.ts and every line from lib/key-plan.ts, so the card never disagrees with /. Set in the
// site's faces from the TTFs lib/card.ts names, in the light tokens, the drawing in ink: copper is
// for what is live.

const card = cardText(profile);
const drawings = new Map(
  keyPlan(caseStudies).map(({ study, silhouette }) => [study.slug, silhouette]),
);

export const alt = `${card.name}, ${card.lead} ${card.systems
  .map((system) => system.title)
  .join(", ")}.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Every face lib/card.ts names, read once (lib/card-fonts.ts).
const fonts = await cardFonts();

/** The silhouette's drawn width: twice /'s 88 px, so its lines read when the card is shown half. */
const SIL_WIDTH = 176;
const SCALE = SIL_WIDTH / SILHOUETTE.width;
/** A line `px` wide as drawn, in the viewBox's units (satori has no non-scaling stroke). */
const stroke = (px: number) => px / SCALE;

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        gap: 56,
        padding: "56px 64px",
        background: LIGHT.background,
        color: LIGHT.foreground,
        fontFamily: "Sofia Sans",
      }}
    >
      <div
        style={{
          width: 400,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              fontFamily: "Sofia Sans Extra Condensed",
              fontSize: 128,
              fontWeight: 700,
              lineHeight: 0.92,
              letterSpacing: -1.28,
            }}
          >
            {card.name}
          </div>
          <div style={{ fontSize: 34, lineHeight: 1.2 }}>{card.lead}</div>
        </div>
        {card.leads ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
              paddingTop: 12,
              borderTop: `2px solid ${LIGHT.foreground}`,
              fontSize: 26,
              lineHeight: 1.3,
            }}
          >
            <div style={{ color: LIGHT.muted, fontWeight: 700 }}>
              {card.leads.term}
            </div>
            <div>{card.leads.phrase}</div>
          </div>
        ) : null}
      </div>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          borderTop: `2px solid ${LIGHT.foreground}`,
          borderBottom: `1px solid ${LIGHT.rule}`,
        }}
      >
        {card.systems.map((system, i) => {
          const silhouette = drawings.get(system.slug);
          return (
            <div
              key={system.slug}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                padding: "7px 0",
                borderTop: i === 0 ? "none" : `1px solid ${LIGHT.rule}`,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                }}
              >
                <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.2 }}>
                  {system.title}
                </div>
                {silhouette ? <Drawing silhouette={silhouette} /> : null}
              </div>
              {system.callouts.map((callout) => (
                <div
                  key={callout.index}
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: 10,
                    color: LIGHT.muted,
                    fontSize: 21,
                    lineHeight: 1.2,
                  }}
                >
                  <div
                    style={{
                      color: LIGHT.foreground,
                      fontFamily: "Sofia Sans Extra Condensed",
                      fontSize: 28,
                      fontWeight: 700,
                      lineHeight: 1.1,
                    }}
                  >
                    {callout.value}
                  </div>
                  <div>{callout.label}</div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>,
    { ...size, fonts },
  );
}

/**
 * A system's silhouette, as /'s key plan strokes it: ink for the path and the system's own parts,
 * graphite for what it connects to and what comes in and goes out, pencil for the hatch. Satori
 * reads an inline svg's attributes, not CSS, so each path carries its own stroke.
 */
function Drawing({ silhouette }: { silhouette: Silhouette }) {
  return (
    <svg
      width={SIL_WIDTH}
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
        strokeWidth={stroke(3)}
      />
      {silhouette.hatch ? (
        <path
          d={silhouette.hatch}
          stroke={LIGHT_LINES.pencil}
          strokeWidth={stroke(2)}
        />
      ) : null}
      {silhouette.stages.map((stage) => (
        <path
          key={stage.letter}
          d={stage.d}
          stroke={stage.kind === "own" ? LIGHT.foreground : LIGHT.muted}
          strokeWidth={stroke(stage.kind === "own" ? 2.5 : 2)}
        />
      ))}
    </svg>
  );
}
