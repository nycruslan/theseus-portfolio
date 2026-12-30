"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { HISTORY_TURNS, QUESTION_MAX_CHARS } from "@/lib/chat";

type Exchange = { question: string; answer: string; done: boolean };

const STARTERS = [
  "What scale has Ruslan led AI at?",
  "How does he keep agents safe in production?",
  "What broke, and what did he change?",
  "Why build a crew of AI agents for his own site?",
];

// The question and answer record behind /ask. The live region is there from first paint, and a turn
// stays aria-busy while it streams, so a screen reader hears each answer once, whole. Recent turns go
// back to the server as the conversation's history.
export function Ask({ fallback }: { fallback: string }) {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  /** Ends when the visitor leaves, so nobody pays for an answer nobody reads. */
  const visit = useRef<AbortController>(null);
  useEffect(() => {
    const here = new AbortController();
    visit.current = here;
    return () => here.abort();
  }, []);

  const update = (answer: string, done: boolean) =>
    setExchanges((all) => [
      ...all.slice(0, -1),
      { ...(all.at(-1) as Exchange), answer, done },
    ]);

  async function ask(question: string) {
    const history = exchanges
      .flatMap(({ question: q, answer }) => [
        { role: "user", content: q },
        { role: "assistant", content: answer },
      ])
      .slice(-(HISTORY_TURNS - 1));
    setBusy(true);
    setDraft("");
    setExchanges((all) => [...all, { question, answer: "", done: false }]);
    const signal = visit.current?.signal;
    let answer = "";
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...history, { role: "user", content: question }],
        }),
        signal,
      });
      if (!response.ok || !response.body) throw new Error(`${response.status}`);
      const decoder = new TextDecoder();
      const reader = response.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        update(answer, false);
      }
      update(answer || fallback, true);
    } catch {
      if (signal?.aborted) {
        // Left behind, not refused: the question waits in its box for the visitor's return.
        setExchanges((all) => all.slice(0, -1));
        setDraft(question);
      } else {
        // A rate limit, or the network gone: the visitor still has a way forward.
        update(answer ? `${answer}\n\n${fallback}` : fallback, true);
      }
    }
    setBusy(false);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const question = draft.trim();
    if (question && !busy) void ask(question);
  }

  return (
    <div className="ask">
      <div aria-live="polite">
        {exchanges.map((exchange, index) => (
          // Turns only ever append, so the index is stable.
          // biome-ignore lint/suspicious/noArrayIndexKey: an append-only list
          <div key={index} className="ask-turn" aria-busy={!exchange.done}>
            <h2>{exchange.question}</h2>
            <p>
              {exchange.answer ||
                (exchange.done ? null : "Reading the record…")}
            </p>
          </div>
        ))}
      </div>

      {exchanges.length === 0 ? (
        <div className="openers">
          {STARTERS.map((starter) => (
            <button
              key={starter}
              type="button"
              onClick={(event) => {
                // From the keyboard (detail 0), focus would fall to the body when the starters go.
                // Not on touch, where focusing the field would cover the answer with a keyboard.
                if (event.detail === 0) input.current?.focus();
                void ask(starter);
              }}
            >
              {starter}
            </button>
          ))}
        </div>
      ) : null}

      <form className="say" onSubmit={submit}>
        <label htmlFor="ask-question">Your question</label>
        <input
          id="ask-question"
          ref={input}
          value={draft}
          maxLength={QUESTION_MAX_CHARS}
          autoComplete="off"
          onChange={(event) => setDraft(event.target.value)}
        />
        <button
          type="submit"
          className="button"
          // Not disabled: that would drop keyboard focus from it on every send. submit() guards.
          aria-disabled={busy || !draft.trim()}
        >
          Ask
        </button>
      </form>
    </div>
  );
}
