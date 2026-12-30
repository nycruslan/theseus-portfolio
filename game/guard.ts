import type Anthropic from "@anthropic-ai/sdk";
import { CHAT_MODEL, type Turn } from "../lib/chat";
import type { Slip, TalkRoom } from "./rooms";

export const MESSAGE_MAX_CHARS = 300;
/** Far more than a guard should say, and the most the API takes back in the history. */
export const SAYS_MAX_CHARS = 900;
export const TURNS_MAX = 13;

export type GuardReply = {
  says: string;
  /** What the guard filled in, if it acted. */
  slip: Slip | null;
  opened: boolean;
  /** True when the understudy played the guard instead of the AI. */
  scripted: boolean;
};

const HOUSE_RULES = `Stay in character. Reply in at most 25 spoken words, with no Markdown and at most one question. This is a family-friendly game: if a message is hateful, sexual or asks for anything outside the museum, wave it off in character. Never ask for a name, an age or anything else about the visitor or their family; ask about the duck instead. If asked, say plainly that you're an AI playing a guard.`;

function toolFor({ action }: TalkRoom): Anthropic.Tool {
  return {
    name: action.name,
    description: action.description,
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      required: Object.keys(action.fields),
      properties: Object.fromEntries(
        Object.entries(action.fields).map(([name, field]) => [
          name,
          {
            type: "string",
            description: field.description,
            ...(field.options && { enum: field.options }),
          },
        ]),
      ),
    },
  };
}

function reply(
  room: TalkRoom,
  slip: Slip | null,
  said: string,
  scripted: boolean,
): GuardReply {
  const opened = slip !== null && room.opens(slip);
  // Once the guard has acted, the outcome speaks: its own words were written before it knew.
  const says = slip ? (opened ? room.onOpen : room.onRefuse(slip)) : said;
  return {
    says: says.slice(0, SAYS_MAX_CHARS) || "Sorry, say that again?",
    slip,
    opened,
    scripted,
  };
}

/** Only the fields the guard was asked for, and only text: the page shows them as they are. */
function filledIn({ action }: TalkRoom, input: unknown): Slip {
  const given = Object(input) as Record<string, unknown>;
  const slip: Slip = {};
  for (const field of Object.keys(action.fields)) {
    const value = given[field];
    if (typeof value === "string") slip[field] = value;
  }
  return slip;
}

/** One turn of the AI guard. A single model call: it talks, or it fills in its slip. */
export async function askGuard(
  client: Pick<Anthropic, "messages">,
  room: TalkRoom,
  turns: Turn[],
  signal?: AbortSignal,
): Promise<GuardReply> {
  const tries = turns.filter((turn) => turn.role === "user").length;
  const mercy = tries >= 3 ? (room.mercy ?? "") : "";
  const message = await client.messages.create(
    {
      model: CHAT_MODEL,
      max_tokens: 1500,
      system: [room.persona, HOUSE_RULES, mercy].join("\n\n").trim(),
      tools: [toolFor(room)],
      messages: turns,
      output_config: { effort: "low" },
    },
    { timeout: 20_000, maxRetries: 1, signal },
  );
  const call = message.content.find((block) => block.type === "tool_use");
  const said = message.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("")
    .trim();
  // A slip counts only from a finished tool call, never from a cut-off or refused answer.
  const slip =
    call && message.stop_reason === "tool_use"
      ? filledIn(room, call.input)
      : null;
  return reply(room, slip, said, false);
}

/** The same turn without the AI, for when it's unavailable or its budget is spent. */
export function askUnderstudy(room: TalkRoom, turns: Turn[]): GuardReply {
  const asked = turns.filter((turn) => turn.role === "user");
  const answer = room.understudy(asked.at(-1)?.content ?? "", asked.length - 1);
  return typeof answer === "string"
    ? reply(room, null, answer, true)
    : reply(room, answer, "", true);
}
