"use client";

import { useEffect, useRef } from "react";
import type { Mood, Scene } from "./scene";

function quack() {
  const audio = new AudioContext();
  const voice = audio.createOscillator();
  const volume = audio.createGain();
  const now = audio.currentTime;
  voice.type = "sawtooth";
  voice.frequency.setValueAtTime(620, now);
  voice.frequency.exponentialRampToValueAtTime(240, now + 0.16);
  volume.gain.setValueAtTime(0.09, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  voice.connect(volume).connect(audio.destination);
  voice.onended = () => void audio.close();
  voice.start();
  voice.stop(now + 0.2);
}

/** Whether to fetch the 3D at all: not for a visitor saving data, nor a browser that can't show it. */
function wants3D(canvas: HTMLCanvasElement) {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  // The scene then draws in this same context, so it asks for the same smooth edges.
  return (
    !connection?.saveData &&
    canvas.getContext("webgl2", { antialias: true }) !== null
  );
}

/** The 3D museum. Decoration only: the game reads and plays the same without it. */
export function Stage({ room, mood }: { room: number; mood: Mood }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const view = useRef({ room, mood });

  useEffect(() => {
    view.current = { room, mood };
    scene.current?.show(view.current);
  }, [room, mood]);

  useEffect(() => {
    if (!canvas.current || !wants3D(canvas.current)) return;
    let left = false;
    // Loaded after the words, so the page is readable before three.js arrives.
    import("./scene")
      .then(({ createScene }) => {
        if (left || !canvas.current) return;
        scene.current = createScene(canvas.current, quack);
        scene.current.show(view.current);
      })
      .catch(() => {
        // It couldn't load or start: the plain blue backdrop stays.
      });
    return () => {
      left = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return (
    <div className="stage" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
