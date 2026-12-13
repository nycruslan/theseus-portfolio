// Sprint 116: Quill's merge watcher (rewritten from sprint 115's, which lived in a scratchpad).
//
// Why: under the run-on-merge cadence the feed rests for seconds between runs, so rest, Gd's ink and
// the live-to-live handoff can't be read from inside a run (.crew/sprint/115/demo.md). Atlas starts
// this in the background just before `merge.mjs` merges the sprint's PR. It holds `/` open in Full
// at 1440 x 900 and 1024 x 768 on production, logs every /api/crew answer the pages receive, polls
// the feed itself every 5 s as the truth, and screenshots each change of what a merge should move:
// the pencil, the foot's count and lead, the key's rows, the since sentence, the label and the
// crew line. It stops 3 minutes after the feed leaves "live <sprint>", or after 25 minutes.
//
// Usage: node .crew/sprint/116/merge-watch.mjs <out-dir> [--sprint 116] [--max-min 25]
//          [--after-min 3] [--url https://theseus-portfolio.vercel.app/]
// Output: <out-dir>/<window>-<n>-<what>.png for each change, and <out-dir>/watch.json.
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";

// The suite's own Playwright first (the repository's @playwright/test, whose headless shell is the
// one CI reads with). Failing that, the machine's preinstalled `playwright`, found through
// NODE_PATH (which only require() honours), with its browsers in /opt/pw-browsers.
const require = createRequire(import.meta.url);
const GL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
async function launch() {
  try {
    return await require("@playwright/test").chromium.launch({ args: GL });
  } catch (error) {
    console.log(`the suite's Playwright didn't launch (${String(error).split("\n")[0]}); trying the preinstalled one`);
  }
  if (!process.env.PLAYWRIGHT_BROWSERS_PATH && existsSync("/opt/pw-browsers")) {
    process.env.PLAYWRIGHT_BROWSERS_PATH = "/opt/pw-browsers";
  }
  return require("playwright").chromium.launch({ args: GL });
}

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const OUT = args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
if (!OUT) {
  console.error("usage: node merge-watch.mjs <out-dir> [--sprint N] [--max-min 25] [--after-min 3]");
  process.exit(2);
}
const SPRINT = Number(flag("sprint", "116"));
const MAX_MS = Number(flag("max-min", "25")) * 60_000;
const AFTER_MS = Number(flag("after-min", "3")) * 60_000;
const URL = flag("url", "https://theseus-portfolio.vercel.app/");
const FEED = new globalThis.URL("/api/crew", URL).href;
const SAMPLE_MS = 2_000;
const FEED_MS = 5_000;
const WINDOWS = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
];

await mkdir(OUT, { recursive: true });
const started = Date.now();
const iso = () => new Date().toISOString();

/** What a merge should move, read from the page as a visitor sees it. */
function readPage() {
  const text = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const shown = el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
    return shown ? el.textContent.replace(/\s+/g, " ").trim() : `(hidden) ${el.textContent.replace(/\s+/g, " ").trim()}`;
  };
  const pencil = [...document.querySelectorAll("[data-plan] path[data-pencil]")].map(
    (p) => p.getAttribute("data-sprint") ?? p.getAttribute("data-plank") ?? "?",
  );
  const model = document.querySelector("[data-model]");
  const pen = document.querySelector("[data-pen]");
  return {
    pencil: pencil.length ? [...new Set(pencil)].join(" ") : null,
    model: model
      ? ["data-state", "data-moment", "data-marks"].map((a) => `${a}=${model.getAttribute(a)}`).join(" ")
      : null,
    footCount: text("[data-foot-count]"),
    footLead: text("[data-foot-lead]"),
    keyRows: [...document.querySelectorAll("[data-ship-key] li")]
      .map((li) => li.textContent.replace(/\s+/g, " ").trim())
      .join(" | "),
    since: text(".band-since"),
    // innerText, since the label holds a wide and a narrow line and shows one.
    label: pen ? `${pen.getAttribute("data-pen")}: ${pen.innerText.replace(/\s+/g, " ").trim()}` : null,
    crewLine: text("p[data-crew-line]"),
    ticks: document.querySelectorAll("[data-mark]").length,
  };
}

/** The feed's answer, boiled down to what the watch compares. */
function brief(body) {
  const r = body?.run;
  return {
    state: body?.state ?? null,
    sprint: r?.sprint ?? body?.last?.sprint ?? null,
    mergedAt: r?.mergedAt ?? body?.last?.mergedAt ?? null,
    goal: r?.goal ?? null,
    moments: Array.isArray(r?.moments) ? r.moments.length : null,
    now: r?.now ?? null,
  };
}

const feed = []; // the side poll's answers, every 5 s
const answers = []; // the pages' own /api/crew responses
const changes = []; // each change of a watched field, with its screenshot
let leftLiveAt = null; // when the feed first stopped reading live <SPRINT>
let restSeen = null; // the first resting answer, if any

const browser = await launch();
console.log(`${iso()} watching ${URL} for sprint ${SPRINT} with Chromium ${browser.version()}`);
const pages = [];
for (const viewport of WINDOWS) {
  const context = await browser.newContext({ viewport });
  // Full is the default mode; clear any stored mode so the watch reads what a visitor gets.
  await context.addInitScript(() => localStorage.removeItem("theseus:motion"));
  const page = await context.newPage();
  const name = `${viewport.width}x${viewport.height}`;
  page.on("response", async (res) => {
    if (!res.url().startsWith(FEED)) return;
    try {
      answers.push({ at: iso(), window: name, status: res.status(), cache: res.headers()["x-vercel-cache"] ?? null, ...brief(await res.json()) });
    } catch {
      answers.push({ at: iso(), window: name, status: res.status(), unreadable: true });
    }
  });
  page.on("console", (m) => {
    if (m.type() === "error") changes.push({ at: iso(), window: name, field: "console-error", to: m.text().slice(0, 200) });
  });
  await page.goto(URL, { waitUntil: "load" });
  pages.push({ page, name, last: null, n: 0 });
}

async function sampleFeed() {
  try {
    const res = await fetch(FEED, { headers: { "cache-control": "no-cache" } });
    const b = brief(await res.json());
    feed.push({ at: iso(), ...b });
    const isLive = b.state === "live" || b.state === "open";
    if (leftLiveAt === null && !(isLive && b.sprint === SPRINT) && feed.some((f) => f.sprint === SPRINT && f.state !== "resting")) {
      leftLiveAt = Date.now();
      console.log(`${iso()} the feed left live ${SPRINT}: ${b.state} ${b.sprint}`);
    }
    if (!restSeen && b.state === "resting") {
      restSeen = { at: iso(), ...b };
      console.log(`${iso()} resting answer: last sprint ${b.sprint}`);
    }
  } catch (error) {
    feed.push({ at: iso(), error: String(error).slice(0, 120) });
  }
}

async function samplePages() {
  for (const p of pages) {
    let read;
    try {
      read = await p.page.evaluate(readPage);
    } catch (error) {
      changes.push({ at: iso(), window: p.name, field: "read-failed", to: String(error).slice(0, 120) });
      continue;
    }
    if (p.last) {
      const moved = Object.keys(read).filter((k) => read[k] !== p.last[k]);
      if (moved.length) {
        p.n += 1;
        const shot = `${p.name}-${String(p.n).padStart(3, "0")}-${moved.join("+")}.png`;
        await p.page.screenshot({ path: join(OUT, shot) }).catch(() => {});
        for (const k of moved) changes.push({ at: iso(), window: p.name, field: k, from: p.last[k], to: read[k], shot });
        console.log(`${iso()} ${p.name} changed: ${moved.join(", ")}`);
      }
    } else {
      await p.page.screenshot({ path: join(OUT, `${p.name}-000-start.png`) }).catch(() => {});
      changes.push({ at: iso(), window: p.name, field: "start", to: read, shot: `${p.name}-000-start.png` });
    }
    p.last = read;
  }
}

let stopReason = "max time";
let nextFeed = 0;
while (true) {
  const now = Date.now();
  if (now >= nextFeed) {
    await sampleFeed();
    nextFeed = now + FEED_MS;
  }
  await samplePages();
  if (leftLiveAt !== null && Date.now() - leftLiveAt >= AFTER_MS) {
    stopReason = `${AFTER_MS / 60_000} min after the feed left live ${SPRINT}`;
    break;
  }
  if (Date.now() - started >= MAX_MS) break;
  await new Promise((r) => setTimeout(r, SAMPLE_MS));
}

const final = {};
for (const p of pages) {
  final[p.name] = p.last;
  await p.page.screenshot({ path: join(OUT, `${p.name}-end.png`) }).catch(() => {});
}
await browser.close();

const summary = {
  url: URL,
  sprint: SPRINT,
  started: new Date(started).toISOString(),
  ended: iso(),
  stopReason,
  feedLeftLive: leftLiveAt ? new Date(leftLiveAt).toISOString() : null,
  firstResting: restSeen,
  feedStates: [...new Set(feed.map((f) => `${f.state} ${f.sprint}`))],
  pageAnswers: answers.length,
  answersByWindow: Object.fromEntries(pages.map((p) => [p.name, answers.filter((a) => a.window === p.name).length])),
  changes: changes.filter((c) => c.field !== "start").length,
  start: Object.fromEntries(changes.filter((c) => c.field === "start").map((c) => [c.window, c.to])),
  final,
  log: { feed, answers, changes: changes.filter((c) => c.field !== "start") },
};
await writeFile(join(OUT, "watch.json"), JSON.stringify(summary, null, 1));
console.log(`${iso()} done (${stopReason}): ${summary.changes} changes, ${answers.length} page answers, ${feed.length} feed reads -> ${join(OUT, "watch.json")}`);
