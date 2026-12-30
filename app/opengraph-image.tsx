import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";
import { shareImage } from "@/lib/metadata";
import { BEAK, PALETTE } from "@/lib/palette";

export const size = { width: shareImage.width, height: shareImage.height };
export const contentType = "image/png";
export const alt = shareImage.alt;

const round = { position: "absolute", borderRadius: "50%" } as const;

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        background: PALETTE.cobalt,
        color: "white",
      }}
    >
      <div style={{ fontSize: 120, width: 640, lineHeight: 1 }}>
        Steal the duck
      </div>
      <div style={{ fontSize: 36, marginTop: 36, width: 560 }}>
        {`Can you talk an AI guard into it? A game by ${profile.name}.`}
      </div>
      <div
        style={{
          ...round,
          right: 70,
          top: 300,
          width: 390,
          height: 250,
          background: PALETTE.duck,
        }}
      />
      <div
        style={{
          ...round,
          right: 290,
          top: 140,
          width: 210,
          height: 210,
          background: PALETTE.duck,
        }}
      />
      <div
        style={{
          ...round,
          right: 460,
          top: 230,
          width: 90,
          height: 46,
          background: BEAK,
        }}
      />
      <div
        style={{
          ...round,
          right: 420,
          top: 195,
          width: 28,
          height: 28,
          background: PALETTE.ink,
        }}
      />
    </div>,
    size,
  );
}
