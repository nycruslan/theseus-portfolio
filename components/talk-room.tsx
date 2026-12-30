"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  askUnderstudy,
  type GuardReply,
  MESSAGE_MAX_CHARS,
  TURNS_MAX,
} from "@/game/guard";
import type { TalkRoom } from "@/game/rooms";
import type { Turn } from "@/lib/chat";
import { useAfterChange } from "./after-change";
import { Lesson } from "./lesson";
import type { Mood } from "./scene";

type Props = {
  room: TalkRoom;
  onMood: (mood: Mood) => void;
  onClear: () => void;
  onNext: (() => void) | null;
};

async function send(
  room: TalkRoom,
  turns: Turn[],
  signal?: AbortSignal,
): Promise<GuardReply> {
  const response = await fetch("/api/guard", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ room: room.id, turns }),
    signal,
  });
  // Over the hourly limit, the script takes over so the game goes on.
  if (response.status === 429) return askUnderstudy(room, turns);
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

export function TalkRoomView({ room, onMood, onClear, onNext }: Props) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [last, setLast] = useState<GuardReply | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const input = useRef<HTMLInputElement>(null);
  /** Ends when the visitor leaves, so a late reply is neither paid for nor played in the next room. */
  const visit = useRef<AbortController>(null);
  useEffect(() => {
    const here = new AbortController();
    visit.current = here;
    return () => here.abort();
  }, []);

  const bubble = useRef<HTMLDivElement>(null);
  // The page changes height with every reply; keep the guard's words beside the guard.
  useAfterChange(last, () =>
    bubble.current?.scrollIntoView({ behavior: "instant" }),
  );

  async function say(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    // Odd, so the kept history always starts with the visitor.
    const next = [...turns, { role: "user" as const, content }].slice(
      -TURNS_MAX,
    );
    setTurns(next);
    setDraft("");
    setBusy(true);
    setFailed(false);
    onMood("thinking");
    const signal = visit.current?.signal;
    try {
      const reply = await send(room, next, signal);
      signal?.throwIfAborted();
      setTurns([...next, { role: "assistant", content: reply.says }]);
      setLast(reply);
      onMood(reply.opened ? "opened" : reply.slip ? "refused" : "talking");
      if (reply.opened) onClear();
    } catch {
      // Lost, or left behind: the message goes back in its box, there if the visitor comes back.
      setTurns(turns);
      setDraft(content);
      setFailed(!signal?.aborted);
      onMood("idle");
    }
    setBusy(false);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void say(draft);
  }

  const you = turns.findLast((turn) => turn.role === "user")?.content;

  return (
    <>
      {you ? <p className="you">{you}</p> : null}
      <div ref={bubble} className="bubble" aria-live="polite" aria-busy={busy}>
        <strong>{room.guard}</strong>
        <p key={busy ? "busy" : turns.length} className="spoken">
          {busy ? "Hmm…" : (last?.says ?? room.greeting)}
        </p>
        {last?.slip && !busy ? (
          <dl className="slip">
            {Object.entries(last.slip).map(([field, value]) => (
              <div key={field}>
                <dt>{field}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      {last?.opened ? (
        <Lesson
          lesson={room.lesson}
          onNext={onNext}
          brag={`I talked ${room.guard}, an AI guard, out of a rubber duck. Your turn:`}
          share="Share your win"
        />
      ) : (
        <>
          {turns.length === 0 ? (
            <div className="openers">
              {room.openers.map((opener) => (
                <button
                  key={opener}
                  type="button"
                  onClick={(event) => {
                    // From the keyboard (detail 0), focus would be lost with the openers.
                    if (event.detail === 0) input.current?.focus();
                    void say(opener);
                  }}
                >
                  {opener}
                </button>
              ))}
            </div>
          ) : null}
          <form className="say" onSubmit={submit}>
            <label htmlFor="say">Say something to {room.guard}</label>
            <input
              id="say"
              ref={input}
              value={draft}
              maxLength={MESSAGE_MAX_CHARS}
              autoComplete="off"
              enterKeyHint="send"
              onChange={(event) => setDraft(event.target.value)}
            />
            <button type="submit" className="button" aria-disabled={busy}>
              Say it
            </button>
          </form>
        </>
      )}
      {failed ? (
        <p className="note" role="alert">
          That didn't reach {room.guard}. Wait a moment, then press Say it
          again.
        </p>
      ) : null}
      <p className="note">
        {last?.scripted
          ? "The AI is off shift, so this guard is following a script."
          : `${room.guard} is an AI. Don't share anything private.`}
      </p>
    </>
  );
}
