"use client";

import { useEffect, useRef, useState } from "react";
import { rooms } from "@/game/rooms";
import { JudgeRoomView } from "./judge-room";
import type { Mood } from "./scene";
import { Stage } from "./stage";
import { TalkRoomView } from "./talk-room";

/** The rooms, one at a time. Any room can be opened at any time: nothing is locked. */
export function Game() {
  const [at, setAt] = useState(0);
  const [mood, setMood] = useState<Mood>("idle");
  const [cleared, setCleared] = useState<string[]>([]);
  const room = rooms[at];

  // "Next room" goes away with its room, so the keyboard and screen readers move to the new goal.
  const goal = useRef<HTMLParagraphElement>(null);
  const walkedOn = useRef(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the room changes
  useEffect(() => {
    if (walkedOn.current) goal.current?.focus();
    walkedOn.current = false;
  }, [at]);
  if (!room) return null;

  function enter(index: number) {
    if (index === at) return;
    setAt(index);
    setMood("idle");
  }

  function walkOn() {
    walkedOn.current = true;
    enter(at + 1);
  }

  const props = {
    onMood: setMood,
    onClear: () => setCleared((all) => [...new Set([...all, room.id])]),
    onNext: at + 1 < rooms.length ? walkOn : null,
  };

  return (
    <>
      <Stage room={at} mood={mood} />
      <div className="play">
        <nav className="rooms" aria-label="Rooms">
          {rooms.map(({ id, name }, index) => (
            <button
              key={id}
              type="button"
              aria-current={index === at ? "step" : undefined}
              onClick={() => enter(index)}
            >
              {name}
              {cleared.includes(id) ? (
                <span role="img" aria-label="done">
                  ✓
                </span>
              ) : null}
            </button>
          ))}
        </nav>
        <p ref={goal} className="goal" tabIndex={-1}>
          {room.goal}
        </p>
        {room.kind === "talk" ? (
          <TalkRoomView key={room.id} room={room} {...props} />
        ) : (
          <JudgeRoomView key={room.id} room={room} {...props} />
        )}
      </div>
    </>
  );
}
