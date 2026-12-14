// Delivers the Studio broadcast. Hooks call broadcast() and the team's scripts announce(), which
// masks secrets, writes the payload to a temp file and starts this file as a fully detached process
// to POST it. The caller returns in milliseconds, and the POST outlives a headless session's
// teardown, which kills hooks still running
// (https://code.claude.com/docs/en/hooks#run-hooks-in-the-background). Delivery failures are ignored
// on purpose: the build matters more than the broadcast.
// A post costs the Studio about the same CPU whatever it carries, and its free plan pauses the
// whole Vercel team when the CPU runs out. So a session's payloads wait up to BATCH_MS for the ones
// behind them and go as one list: the first starts the process, which waits, then sends whatever
// has joined it.

import { execFileSync, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import {
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const SELF = fileURLToPath(import.meta.url);
const MAX_STRING_LENGTH = 4000;
const BATCH_MS = Number(process.env.STUDIO_BATCH_MS || 15_000);
// Past its wait by this much, a process that should have sent a batch is taken for dead.
const GRACE_MS = 30_000;
// The Studio's ingest reads up to 256 KB.
const MAX_BODY_BYTES = 200 * 1024;
// These can be the last thing a session says before its machine goes, so they take what's waiting
// with them at once.
const SENT_AT_ONCE = new Set(["Stop", "StopFailure", "SessionEnd"]);

// The Studio is public, so mask anything that looks like a credential before it leaves: the values
// of secret-named environment variables, values given to secret-named names in any case (`API_KEY=`,
// `password=`, `--token value`, `"secret": "…"`, a secret-named key's string), then common key and
// token formats. The Studio's ingest masks again with the same patterns (its lib/redact.ts). AUTH
// leaves out a whole AUTHOR word (but not AUTHORIZATION), or a GIT_AUTHOR_NAME or a commit's
// --author would blank that name in every line the Studio shows. The patterns fail safe, masking to
// a delimiter or to the end rather than stopping at a length, and stay linear: only the names in
// look-behinds are bounded, which is what would make a long or hostile string slow.
const SECRET_NAMES =
  "TOKEN|SECRET|KEY|PASSWORD|PASSWD|CREDENTIAL|AUTH(?!OR(?:[^A-Z0-9]|$))|DATABASE_URL|POSTGRES";
const SECRET_ENV = new RegExp(SECRET_NAMES, "i");
const NAME = `[A-Z0-9_]{0,64}(?:${SECRET_NAMES})[A-Z0-9_]{0,64}`;
const ASSIGNED = `\\b${NAME}=`;
const SECRET_PATTERNS = [
  // `NAME="…"` and `NAME='…'` to the closing quote, or to the end when there is none.
  new RegExp(`(?<=${ASSIGNED}")[^"]+`, "gi"),
  new RegExp(`(?<=${ASSIGNED}')[^']+`, "gi"),
  // `NAME=value`, `--name=value` and `--name value`, to a space or shell separator. JSX's bare
  // `key={item.id}` is code, not a credential, so it stays readable; a quoted JSX key is masked.
  new RegExp(
    `(?<=${ASSIGNED})(?!(?<=(?<![\\w-])key=)\\{)[^\\s"';&|][^\\s"';&|]*`,
    "gi",
  ),
  new RegExp(
    `(?<=--[\\w-]{0,64}(?:${SECRET_NAMES})[\\w-]{0,64} )[^\\s"';&|-][^\\s"';&|]*`,
    "gi",
  ),
  // JSON's `"name": "…"`, escaped characters included.
  new RegExp(
    `(?<="[\\w-]{0,64}(?:${SECRET_NAMES})[\\w-]{0,64}"\\s{0,8}:\\s{0,8}")(?:[^"\\\\]|\\\\.)+`,
    "gi",
  ),
  // An Authorization header's scheme and credentials, whatever the scheme.
  /(?<=\bauthorization\s{0,8}:\s{0,8})(?:\w{1,16}\s{1,8})?[^\s"']+/gi,
  /\b(?:Bearer|Basic)\s{1,8}[\w.~+/-]{16,}=*/gi,
  /\b(?:sk|pk|rk)(?:-|_live_|_test_)[\w-]{16,}/g,
  /\bgh[pousr]_\w{20,}/g,
  /\bgithub_pat_\w{20,}/g,
  /\bglpat-[\w-]{20,}/g,
  /\bxox[abprs]-[\w-]{10,}/g,
  /\bAIza[\w-]{30,}/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  // Credentials in a URL (`user:password@`, `token@`), up to the last `@` before the host.
  /[a-z][\w+.-]{0,30}:\/\/[^\s/]+@/gi,
  // A private key to its END line, or to the end when the END is cut off.
  /-----BEGIN [A-Z ]{0,32}PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]{0,32}PRIVATE KEY-----|$)/g,
];
const secretValues = Object.entries(process.env)
  .filter(
    ([name, value]) => SECRET_ENV.test(name) && value && value.length >= 8,
  )
  .map(([, value]) => value);

/** Sends a payload to the Studio, soon; with a transcript, its token usage follows as a second event. */
export function broadcast(payload, transcript) {
  if (!process.env.STUDIO_INGEST_URL) return;
  try {
    const session = String(payload.session_id ?? "").replace(/[^\w-]/g, "");
    const queue = join(tmpdir(), `theseus-post-${session}`);
    const at = Date.now();
    const file = `${queue}.${at}.${randomUUID()}`;
    const stamped = sanitize({ ...payload, at });
    writeFileSync(file, JSON.stringify({ payload: stamped, transcript }), {
      mode: 0o600,
    });
    // It joins the queue whole, and before the lock is tried: whoever holds the lock lets go of it
    // before reading the queue, so a payload that finds it held is always read.
    renameSync(file, `${file}.json`);
    const atOnce = SENT_AT_ONCE.has(payload.hook_event_name);
    if (!atOnce && !takeLock(`${queue}.lock`)) return;
    spawn(process.execPath, [SELF, queue, ...(atOnce ? ["--now"] : [])], {
      detached: true,
      stdio: "ignore",
    }).unref();
  } catch {
    // Ignored: see the header comment.
  }
}

/**
 * Sends an event a script of the team's raises itself (merge.mjs, open-pr.mjs, ready-pr.mjs): no
 * hook carries it, so it names the session that ran the script, when Claude Code says which.
 */
export function announce(cwd, name, fields) {
  const session = process.env.CLAUDE_CODE_SESSION_ID;
  broadcast({
    ...(session && { session_id: session }),
    cwd,
    hook_event_name: name,
    ...fields,
  });
}

if (process.argv[1] === SELF) {
  const [, , queue, now] = process.argv;
  try {
    if (!now) {
      await sleep(BATCH_MS);
      rmSync(`${queue}.lock`, { force: true });
    }
    await deliver(queue);
  } catch {
    // Ignored: see the header comment.
  }
}

/** Whether this process now holds the lock: nobody did, or whoever did is long past its time. */
function takeLock(lock) {
  try {
    writeFileSync(lock, "", { flag: "wx", mode: 0o600 });
    return true;
  } catch {
    const held = statSync(lock, { throwIfNoEntry: false });
    if (!held || Date.now() - held.mtimeMs < BATCH_MS + GRACE_MS) return false;
    writeFileSync(lock, "");
    return true;
  }
}

async function deliver(queue) {
  const repos = new Map();
  const payloads = claim(queue).flatMap(({ payload, transcript }) => {
    const { session_id, agent_id, agent_type, cwd, at } = payload;
    if (!repos.has(cwd)) repos.set(cwd, repoName(cwd));
    const repo = repos.get(cwd);
    const event = { ...payload, repo };
    if (!transcript) return [event];
    try {
      const usage = usageOf(transcript);
      const from = { session_id, agent_id, agent_type, cwd, at, repo };
      return [event, { ...from, hook_event_name: "StudioUsage", usage }];
    } catch {
      // A broken transcript can't cost the event.
      return [event];
    }
  });
  for (const body of bodies(payloads)) {
    try {
      await post(body);
    } catch {
      // Ignored: see the header comment. What's left may still get through.
    }
  }
}

/** The queue's payloads, oldest first, each taken by one process only: a rename succeeds once. */
function claim(queue) {
  const dir = dirname(queue);
  return readdirSync(dir)
    .filter(
      (name) =>
        name.startsWith(`${basename(queue)}.`) && name.endsWith(".json"),
    )
    .sort()
    .flatMap((name) => {
      const taken = join(dir, `${name}.taken`);
      try {
        renameSync(join(dir, name), taken);
        const entry = JSON.parse(readFileSync(taken, "utf8"));
        rmSync(taken);
        return [entry];
      } catch {
        return [];
      }
    });
}

/** The payloads as JSON lists, as few as fit the size the Studio reads. */
function bodies(payloads) {
  const lists = [];
  let size = Number.POSITIVE_INFINITY;
  for (const payload of payloads) {
    const json = JSON.stringify(payload);
    size += Buffer.byteLength(json) + 1;
    if (size > MAX_BODY_BYTES) {
      lists.push([]);
      size = Buffer.byteLength(json) + 2;
    }
    lists.at(-1).push(json);
  }
  return lists.map((list) => `[${list.join(",")}]`);
}

async function post(body) {
  // In cloud sessions a network secret injects the Authorization header instead.
  const token = process.env.STUDIO_INGEST_TOKEN;
  await fetch(process.env.STUDIO_INGEST_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(token && { authorization: `Bearer ${token}` }),
    },
    body,
    signal: AbortSignal.timeout(10_000),
  });
}

// The repository's name tells portfolio and Studio sprints apart, whatever the checkout is called.
function repoName(cwd) {
  try {
    const remote = execFileSync("git", ["remote", "get-url", "origin"], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return basename(remote.trim(), ".git");
  } catch {
    return basename(process.env.CLAUDE_PROJECT_DIR ?? cwd ?? "");
  }
}

// Hooks don't report token usage, so total it from the transcript. A message can appear on several
// lines, and the last one has its final usage.
function usageOf(transcript) {
  const messages = new Map();
  for (const line of readFileSync(transcript, "utf8").split("\n")) {
    if (!line.includes('"usage"')) continue;
    try {
      const { message } = JSON.parse(line);
      if (message?.usage) messages.set(message.id, message);
    } catch {
      // A line still being written: the transcript is written asynchronously.
    }
  }

  let outputTokens = 0;
  let processedTokens = 0;
  let model;
  for (const { usage, model: messageModel } of messages.values()) {
    outputTokens += usage.output_tokens ?? 0;
    // Everything the model read and wrote, so cache re-reads dominate it: context, not work.
    processedTokens +=
      (usage.input_tokens ?? 0) +
      (usage.cache_creation_input_tokens ?? 0) +
      (usage.cache_read_input_tokens ?? 0) +
      (usage.output_tokens ?? 0);
    model = messageModel;
  }
  return { outputTokens, processedTokens, model };
}

function redact(text) {
  let clean = text;
  for (const value of secretValues)
    clean = clean.split(value).join("[redacted]");
  for (const pattern of SECRET_PATTERNS)
    clean = clean.replace(pattern, "[redacted]");
  return clean;
}

// Hook payloads can carry whole files; the Studio only needs a redacted preview. The whole string
// is masked before it's cut, so a cut can't split a secret past its mask (masking 2 MB takes about
// 0.1 s, in a hook that runs in the background).
function sanitize(value) {
  if (typeof value === "string")
    return redact(value).slice(0, MAX_STRING_LENGTH);
  if (Array.isArray(value)) return value.map(sanitize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, inner]) => [
        key,
        typeof inner === "string" && SECRET_ENV.test(key)
          ? "[redacted]"
          : sanitize(inner),
      ]),
    );
  }
  return value;
}
