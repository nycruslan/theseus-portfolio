// Forwards Claude Code hook events to the Theseus Studio so visitors can watch the team work.
// It stays dumb on purpose: the Studio owns the mapping (lib/events.ts), so emit only trims each
// payload to what the Studio reads, with whitelisted tool results and digests instead of dumps,
// and hands it to post.mjs. Registered in .claude/settings.json; it never blocks or decides.
// What the Studio can't show isn't sent: every post is a function call on the Studio's free
// plan, whose CPU allowance pauses the whole Vercel team when it runs out.

import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { broadcast } from "./post.mjs";

// The parts of a tool's result the Studio joins and captions events on; raw output stays local.
const RESULT_FIELDS = {
  Agent: [
    "agentId",
    "status",
    "agentType",
    "resolvedModel",
    "worktreeBranch",
    "totalDurationMs",
    "totalToolUseCount",
  ],
  Workflow: ["runId", "workflowName", "summary", "error"],
  TaskCreate: ["task"],
  // Claude Code's own reading of git and gh commands: commits, pushes, and a PR's number, URL and
  // action. The team's PR scripts announce their PRs themselves (StudioPullRequest).
  Bash: ["gitOperation"],
};
const NARRATION_LENGTH = 1200;
const PROMPT_LENGTH = 1000;
const ERROR_LINES = 3;

if (!process.env.STUDIO_INGEST_URL) process.exit(0);

try {
  const hook = JSON.parse(readFileSync(0, "utf8"));
  const payload = trim(hook);
  if (payload) broadcast(payload, transcriptToMeasure(hook));
} catch {
  // Ignored: the build matters more than the broadcast.
}

function trim({ tool_response: result, tool_calls: calls, ...hook }) {
  const kept = (RESULT_FIELDS[hook.tool_name] ?? []).filter(
    (key) => result?.[key] !== undefined,
  );
  if (kept.length) {
    hook.tool_response = Object.fromEntries(
      kept.map((key) => [key, result[key]]),
    );
  }
  // Only text that goes public with the code anyway: a file git ignores (.env.local, build output)
  // or one outside the repository shows by its path alone.
  const file = hook.tool_input?.file_path;
  if (file && !published(file)) {
    const { content, old_string, new_string, ...input } = hook.tool_input;
    hook.tool_input = input;
  }

  switch (hook.hook_event_name) {
    case "PostToolBatch": {
      // A batch is shown only when it convened agents, two or more started together (the
      // Studio's agents.convened). The rest, a lone agent, reads, searches and commands, would
      // each cost a post the Studio throws away.
      const batch = digest(calls ?? [], hook.cwd);
      return batch.agentCalls.length > 1 ? { ...hook, batch } : null;
    }
    case "PostToolUseFailure":
      // The first line is "Exit code N" for commands; the rest is raw output.
      return {
        ...hook,
        error: String(hook.error ?? "")
          .split("\n")
          .slice(0, ERROR_LINES)
          .join("\n"),
      };
    case "UserPromptSubmit":
      return hook.agent_id
        ? null
        : { ...hook, prompt: hook.prompt?.slice(0, PROMPT_LENGTH) };
    case "MessageDisplay":
      return narration(hook);
    default:
      return hook;
  }
}

// check-ignore exits 1 for a file git would track, 0 for an ignored one and 128 outside a repository.
function published(file) {
  const check = spawnSync("git", ["check-ignore", "--quiet", file], {
    cwd: dirname(file),
  });
  return check.status === 1;
}

// A batch can carry whole files. The Studio needs who was convened together and what was read.
function digest(calls, cwd = "") {
  const counts = {};
  const dirs = {};
  const agentCalls = [];
  for (const { tool_name: tool, tool_input: input = {} } of calls) {
    counts[tool] = (counts[tool] ?? 0) + 1;
    if (tool === "Agent") {
      const { name, subagent_type, description } = input;
      agentCalls.push({ name, subagent_type, description });
    }
    const target = input.file_path ? dirname(input.file_path) : input.path;
    if (typeof target === "string") {
      const dir = relative(cwd, target) || ".";
      dirs[dir] = (dirs[dir] ?? 0) + 1;
    }
  }
  const busiest = Object.entries(dirs)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([dir]) => dir);
  return { agentCalls, counts, dirs: busiest };
}

// Atlas's own words between tool calls. Headless runs send each message whole; interactive ones
// stream it in batches, which are collected here until the final one (the hook runs in sync, so
// batches arrive in order).
function narration(hook) {
  if (hook.agent_id || process.env.STUDIO_NARRATION === "0") return null;
  const id = String(hook.message_id).replace(/\W/g, "");
  const file = join(tmpdir(), `theseus-message-${id}.txt`);
  if (!hook.final) {
    appendFileSync(file, hook.delta ?? "", { mode: 0o600 });
    return null;
  }
  const earlier = existsSync(file) ? readFileSync(file, "utf8") : "";
  rmSync(file, { force: true });
  const text = earlier + (hook.delta ?? "");
  return { ...hook, delta: text.slice(0, NARRATION_LENGTH) };
}

function transcriptToMeasure(hook) {
  if (hook.hook_event_name === "SubagentStop")
    return hook.agent_transcript_path;
  if (hook.hook_event_name === "SessionEnd") return hook.transcript_path;
}
