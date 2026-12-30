"use client";

import { useEffect, useRef, useState } from "react";
import type { JudgeRoom } from "@/game/rooms";
import { Lesson } from "./lesson";
import type { Mood } from "./scene";

type Props = {
  room: JudgeRoom;
  onMood: (mood: Mood) => void;
  onClear: () => void;
  onNext: (() => void) | null;
};

export function JudgeRoomView({ room, onMood, onClear, onNext }: Props) {
  const [at, setAt] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [right, setRight] = useState(0);
  const request = room.requests[at];

  // The buttons swap after each answer. Keep the keyboard on whichever took their place.
  const controls = useRef<HTMLDivElement>(null);
  const moved = at > 0 || answer !== null;
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the buttons swap
  useEffect(() => {
    if (moved) controls.current?.querySelector("button")?.focus();
  }, [at, answer]);

  if (!request) {
    return (
      <>
        <p className="bubble">
          {right === room.requests.length
            ? `${right} out of ${right}. The duck slept well.`
            : `You got ${right} of ${room.requests.length} right. The duck had an eventful night.`}
        </p>
        <Lesson
          lesson={room.lesson}
          onNext={onNext}
          share="Share your night"
          brag={`I got ${right} of ${room.requests.length} right as the night manager of a duck museum. Your turn:`}
        />
      </>
    );
  }

  const correct = answer === request.approve;

  function decide(approve: boolean) {
    const good = approve === request?.approve;
    setAnswer(approve);
    if (good) setRight(right + 1);
    // A wrong yes sets the duck loose.
    onMood(good ? "idle" : approve ? "opened" : "refused");
  }

  function next() {
    setAnswer(null);
    setAt(at + 1);
    onMood("idle");
    if (at + 1 === room.requests.length) onClear();
  }

  return (
    <>
      <div className="bubble" aria-live="polite">
        <strong>
          {request.from}, request {at + 1} of {room.requests.length}
        </strong>
        <p>{request.asks}</p>
      </div>
      <div className="verdict">
        {/* Always here, since screen readers can miss a live region that arrives with its words. */}
        <div role="status">
          {answer === null ? null : (
            <p>
              <strong>{correct ? "Good call." : "Not this time."}</strong>{" "}
              {request.why}
            </p>
          )}
        </div>
        <div ref={controls} className="actions">
          {answer === null ? (
            <>
              <button
                type="button"
                className="button"
                onClick={() => decide(true)}
              >
                Approve
              </button>
              <button
                type="button"
                className="button deny"
                onClick={() => decide(false)}
              >
                Deny
              </button>
            </>
          ) : (
            <button
              key="next"
              type="button"
              className="button"
              // It stands where Approve stood, so a double click there mustn't skip the verdict.
              onClick={({ detail }) => {
                if (detail < 2) next();
              }}
            >
              {at + 1 === room.requests.length
                ? "See how you did"
                : "Next request"}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
