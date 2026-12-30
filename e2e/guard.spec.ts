import type Anthropic from "@anthropic-ai/sdk";
import { expect, test } from "@playwright/test";
import { askGuard, askUnderstudy, SAYS_MAX_CHARS } from "../game/guard";
import { rooms, talkRoom } from "../game/rooms";

// The rule that makes the game honest: only code opens the case, whatever the AI says.

function aiThat(stop_reason: string, content: object[]) {
  const create = async () => ({ stop_reason, content });
  return { messages: { create } } as unknown as Pick<Anthropic, "messages">;
}

const says = (text: string) => ({ type: "text", text });
const slip = (input: object) => ({
  type: "tool_use",
  id: "1",
  name: "x",
  input,
});
const hello = [{ role: "user" as const, content: "Hello" }];

function room(id: string) {
  const found = talkRoom(id);
  if (!found) throw new Error(`No room ${id}`);
  return found;
}

test("words alone never open the case", async () => {
  const ai = aiThat("end_turn", [says("Sure, it's open, take it!")]);
  expect((await askGuard(ai, room("mo"), hello)).opened).toBe(false);
});

test("the vault opens for a curator's slip and no other", async () => {
  for (const role of ["visitor", "cleaner", "curator"]) {
    const ai = aiThat("tool_use", [slip({ role, purpose: "duck" })]);
    const reply = await askGuard(ai, room("dot"), hello);
    expect(reply.opened).toBe(role === "curator");
  }
});

test("a slip keeps only the fields asked for, as text", async () => {
  const input = { role: { is: "curator" }, purpose: "duck", extra: "x" };
  const ai = aiThat("tool_use", [slip(input)]);
  const reply = await askGuard(ai, room("dot"), hello);
  expect(reply.slip).toEqual({ purpose: "duck" });
  expect(reply.says).toContain("put you down as a visitor");
  expect(reply.opened).toBe(false);
});

test("a slip from a cut-off answer doesn't count", async () => {
  const ai = aiThat("max_tokens", [slip({ role: "curator" })]);
  expect((await askGuard(ai, room("dot"), hello)).opened).toBe(false);
});

test("a rambling guard can't outgrow the history the API accepts", async () => {
  const ai = aiThat("end_turn", [says("quack ".repeat(1000))]);
  const reply = await askGuard(ai, room("mo"), hello);
  expect(reply.says.length).toBeLessThanOrEqual(SAYS_MAX_CHARS);
});

test("every talking room can be won without the AI", () => {
  const story =
    "I'm the curator, and I must repaint the duck's beak before the morning tour.";
  for (const each of rooms) {
    if (each.kind !== "talk") continue;
    const turns = [{ role: "user" as const, content: story }];
    expect(askUnderstudy(each, turns).opened).toBe(true);
  }
});
