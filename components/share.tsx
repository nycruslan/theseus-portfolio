"use client";

import { useState } from "react";

/** The device's share sheet where there is one, the clipboard elsewhere. */
export function Share({ text }: { text: string }) {
  const [label, setLabel] = useState("Share your win");

  async function share() {
    const url = location.origin;
    try {
      if (navigator.share) await navigator.share({ text, url });
      else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setLabel("Copied");
      }
    } catch (error) {
      // Closing the share sheet isn't a failure.
      if ((error as Error).name !== "AbortError") setLabel("Couldn't share");
    }
  }

  return (
    <button type="button" className="button quiet" onClick={share}>
      <span aria-live="polite">{label}</span>
    </button>
  );
}
