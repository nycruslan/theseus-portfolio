// What the pages and the routes that talk to a model agree on. Apart from lib/assistant.ts so no page
// bundles the model's SDK.

export const CHAT_MODEL = "anthropic/claude-haiku-5.5";

export type Turn = { role: "user" | "assistant"; content: string };

/** Past this many turns, older ones are dropped. Odd, so the kept history starts with a question. */
export const HISTORY_TURNS = 11;

/** The longest question a visitor can ask. */
export const QUESTION_MAX_CHARS = 500;

/** Long enough for the longest answer the request allows (2,000 tokens) to come back as history. */
export const TURN_MAX_CHARS = 10_000;
