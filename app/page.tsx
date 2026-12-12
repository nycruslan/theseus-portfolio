import type { Metadata } from "next";
import { Sheet } from "@/components/sheet";
import { readCrew } from "@/lib/crew-feed";
import { layerOf } from "@/lib/live-layer";
import { openGraph } from "@/lib/metadata";
import { atWorkOf } from "@/lib/pen-words";
import { readSprintLog } from "@/lib/sprint-log";

// This page's own address, for search engines and link previews (see app/layout.tsx).
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { ...openGraph, url: "/" },
};

export default async function Home() {
  // Read when the page is rendered, like the Log and /crew, so the sheet and the Log agree. Newest
  // first. The crew's state is the feed's cached read, the one /crew makes: the page stays static
  // and regenerates in the background as the read expires (lib/crew-feed.ts), with no script.
  const entries = readSprintLog();
  const merged = entries.map((entry) => entry.sprint).reverse();
  const crew = await readCrew();
  const layer = layerOf(crew, merged);
  // The ship's key reads the feed only while the layer is told; while it is down, the records
  // alone.
  const feed =
    layer.state !== "down" && crew.state !== "down" ? crew.feed : null;
  return (
    <Sheet
      entries={entries}
      layer={layer}
      feed={feed}
      atWork={atWorkOf(crew, layer)}
    />
  );
}
