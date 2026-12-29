import { z } from "zod";
import {
  askGuard,
  askUnderstudy,
  MESSAGE_MAX_CHARS,
  SAYS_MAX_CHARS,
  TURNS_MAX,
} from "@/game/guard";
import { talkRoom } from "@/game/rooms";
import { gateway } from "@/lib/assistant";
import { fromThisSite } from "@/lib/same-origin";

export const maxDuration = 45;

const body = z.object({
  room: z.string(),
  turns: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(SAYS_MAX_CHARS),
      }),
    )
    .min(1)
    .max(TURNS_MAX)
    .refine((turns) => {
      const last = turns.at(-1);
      return last?.role === "user" && last.content.length <= MESSAGE_MAX_CHARS;
    }),
});

export async function POST(request: Request) {
  if (!fromThisSite(request)) return new Response(null, { status: 403 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  const room = parsed.success && talkRoom(parsed.data.room);
  if (!room) return new Response(null, { status: 400 });

  try {
    return Response.json(
      await askGuard(gateway(), room, parsed.data.turns, request.signal),
    );
  } catch (error) {
    // The game goes on without the AI. Only the error's name is logged, never what a visitor typed.
    if (!request.signal.aborted)
      console.error("guard failed:", (error as Error).name);
    return Response.json(askUnderstudy(room, parsed.data.turns));
  }
}
