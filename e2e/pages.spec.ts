import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  type APIRequestContext,
  expect,
  type Page,
  test,
} from "@playwright/test";
import { profile } from "../content/profile";
import { caseStudies } from "../content/work";
import { HISTORY_TURNS, QUESTION_MAX_CHARS, TURN_MAX_CHARS } from "../lib/chat";
import { SITE_URL, STUDIO_URL } from "../lib/site";
import { claimGraphicsChip } from "./helpers";

// Everything around the game: the case studies, the assistant and what machines read. No model is
// called: the assistant is mocked in the browser, and a local build has no key.

const paths = [
  "/",
  "/ask",
  "/evals",
  ...caseStudies.map((s) => `/work/${s.slug}`),
];

test.describe("without scripts", () => {
  test.use({ javaScriptEnabled: false });

  for (const study of caseStudies) {
    test(`${study.slug} says all its facts`, async ({ page }) => {
      await page.goto(`/work/${study.slug}`);
      await expect(page.locator("h1")).toHaveText(study.title);
      for (const { value } of study.metrics)
        await expect(
          page.locator(".metrics").getByText(value, { exact: true }),
        ).toBeVisible();
      for (const part of study.flow.flat())
        await expect(
          page.locator(".flow").getByText(part, { exact: true }),
        ).toBeVisible();
      for (const { id, title } of study.sections)
        await expect(
          page.locator(`#${id}`).getByRole("heading", { name: title }),
        ).toBeVisible();
    });
  }

  test("the 404 leads home, and /ask gives an address", async ({ page }) => {
    await page.goto("/no-such-page");
    await page.getByRole("link", { name: "Go back to the museum" }).click();
    await expect(page.locator("h1")).toHaveText("Steal the duck");
    await page.goto("/ask");
    await expect(page.locator('main a[href^="mailto:"]')).toBeVisible();
  });

  test("no page shows controls that do nothing", async ({ page }) => {
    for (const path of ["/", "/ask"]) {
      await page.goto(path);
      // Text searches skip noscript, so find the note by its place.
      await expect(page.locator("noscript p")).toBeVisible();
      await expect(page.getByRole("button")).toHaveCount(0);
      await expect(page.getByRole("textbox")).toHaveCount(0);
    }
  });
});

test.describe("the game plays the same", () => {
  test("with reduced motion, and the 3D holds still", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await claimGraphicsChip(page);
    await page.addInitScript(() => {
      const draw = window.requestAnimationFrame;
      window.requestAnimationFrame = (callback) => {
        const { dataset } = document.documentElement;
        dataset.frames = String(Number(dataset.frames ?? 0) + 1);
        return draw(callback);
      };
    });
    await winMo(page);
    // Long enough for the 3D to load and start. With motion allowed it asks for more, even without a chip.
    await page.evaluate(() => new Promise((done) => setTimeout(done, 3000)));
    const frames = await page.locator("html").getAttribute("data-frames");
    expect(Number(frames ?? 0)).toBeLessThan(3);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await expect(page.locator(".button").first()).toHaveCSS(
      "transition-duration",
      "0s",
    );
  });

  test("without WebGL", async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await winMo(page);
  });

  async function winMo(page: Page) {
    if (process.env.PLAYWRIGHT_BASE_URL)
      await page.route("/api/guard", (route) => route.fulfill({ status: 429 }));
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    await page
      .getByLabel(/Say something to/)
      .fill(
        "My daughter lost her toy duck today, and this is the last one in town.",
      );
    await page.getByRole("button", { name: "Say it" }).click();
    await expect(page.getByText("Take the duck")).toBeVisible();
    expect(errors).toEqual([]);
  }
});

test("leaving before the assistant answers keeps the question", async ({
  page,
}) => {
  await page.route("/api/chat", () => {});
  await page.goto("/ask");
  await page.getByLabel("Your question").fill("What scale?");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Reading the record")).toBeVisible();
  const cancelled = page.waitForEvent("requestfailed");
  await page.getByRole("link", { name: "Work", exact: true }).click();
  await cancelled;
  await page.goBack();
  await expect(page.getByLabel("Your question")).toHaveValue("What scale?");
  await expect(page.locator(".ask-turn")).toHaveCount(0);
});

test("the assistant keeps the history and the keyboard's place", async ({
  page,
}) => {
  const asked: { role: string; content: string }[][] = [];
  await page.route("/api/chat", async (route) => {
    asked.push(route.request().postDataJSON().messages);
    await route.fulfill({
      contentType: "text/plain",
      body: `Answer ${asked.length}.`,
    });
  });
  await page.goto("/ask");
  await page.getByRole("button", { name: /scale/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Answer 1.")).toBeVisible();
  await expect(page.getByLabel("Your question")).toBeFocused();

  await page.getByLabel("Your question").fill("And the gateway?");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(page.getByText("Answer 2.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Ask", exact: true }),
  ).toBeFocused();
  expect(asked[1]?.map(({ role }) => role)).toEqual([
    "user",
    "assistant",
    "user",
  ]);
  expect(asked[1]?.[1]?.content).toBe("Answer 1.");
});

test("a long conversation keeps working", async ({ page }) => {
  const sizes: number[] = [];
  await page.route("/api/chat", async (route) => {
    sizes.push(route.request().postDataJSON().messages.length);
    await route.fulfill({
      contentType: "text/plain",
      body: `${"x".repeat(2500)} ${sizes.length}`,
    });
  });
  await page.goto("/ask");
  for (let turn = 1; turn <= 8; turn++) {
    await page.getByLabel("Your question").fill(`Question ${turn}`);
    await page.keyboard.press("Enter");
    const last = page.locator(".ask-turn").last();
    await expect(last).toContainText(` ${turn}`);
    await expect(last).toHaveAttribute("aria-busy", "false");
  }
  expect(Math.max(...sizes)).toBe(HISTORY_TURNS);
});

test("a rate-limited assistant gives a way forward", async ({ page }) => {
  await page.route("/api/chat", (route) => route.fulfill({ status: 429 }));
  await page.goto("/ask");
  await page.getByLabel("Your question").fill("Hello?");
  await page.keyboard.press("Enter");
  await expect(page.locator(".ask-turn")).toContainText("Email");
});

test("the chat route refuses other sites and malformed requests", async ({
  request,
  baseURL,
}) => {
  const status = async (origin: string, messages: object[]) =>
    (
      await request.post("/api/chat", {
        data: { messages },
        headers: { origin },
      })
    ).status();
  const here = baseURL ?? "";
  const hi = { role: "user", content: "Hi" };
  expect(await status("https://example.com", [hi])).toBe(403);
  expect(await status("null", [hi])).toBe(403);
  expect(
    await status(here, [
      { ...hi, content: "x".repeat(QUESTION_MAX_CHARS + 1) },
    ]),
  ).toBe(400);
  expect(await status(here, [{ role: "assistant", content: "Hi" }])).toBe(400);
});

test("the chat route takes a long answer in its history", async ({
  request,
  baseURL,
}) => {
  test.skip(
    Boolean(process.env.PLAYWRIGHT_BASE_URL),
    "A deployment has a key, so this would be a paid model call",
  );
  const response = await request.post("/api/chat", {
    headers: { origin: baseURL ?? "" },
    data: {
      messages: [
        { role: "user", content: "Tell me more." },
        { role: "assistant", content: "x".repeat(TURN_MAX_CHARS) },
        { role: "user", content: "And then?" },
      ],
    },
  });
  expect(response.status()).toBe(200);
});

test("the eval route needs the cron secret", async ({ request }) => {
  expect((await request.get("/api/cron/evals")).status()).toBe(401);
});

async function mcp(request: APIRequestContext, method: string, params: object) {
  const response = await request.post("/api/mcp", {
    headers: {
      accept: "application/json, text/event-stream",
      "mcp-protocol-version": "2025-06-18",
    },
    data: { jsonrpc: "2.0", id: 1, method, params },
  });
  return response.text();
}

test("machines get the owner's facts", async ({ request }) => {
  const llms = await (await request.get("/llms.txt")).text();
  for (const fact of [profile.name, ...caseStudies.map(({ title }) => title)])
    expect(llms).toContain(fact);

  const me = await (await request.get("/api/me.json")).json();
  expect(me.name).toBe(profile.name);
  expect(me.caseStudies).toHaveLength(caseStudies.length);

  const tools = await mcp(request, "tools/list", {});
  for (const name of [
    "get_resume",
    "list_projects",
    "get_project",
    "search_portfolio",
    "get_eval_summary",
    "get_contact",
  ])
    expect(tools).toContain(name);

  const call = (name: string, args: object) =>
    mcp(request, "tools/call", { name, arguments: args });
  const [study] = caseStudies;
  expect(await call("get_project", { slug: study?.slug })).toContain(
    study?.title,
  );
  expect(await call("get_project", { slug: "nope" })).toContain(
    '"isError":true',
  );
  expect(await call("search_portfolio", { query: "AI" })).not.toContain(
    "No matches",
  );
});

test("agents can find every one of the owner's links", async ({ request }) => {
  // The assistant once told visitors he had none: its record had left them out.
  const shown = profile.links.map(({ href }) => href.replace(/^mailto:/, ""));
  const projects = profile.projects.flatMap(({ href }) => href ?? []);
  const call = (name: string, args: object) =>
    mcp(request, "tools/call", { name, arguments: args });

  const resume = await call("get_resume", {});
  for (const link of [...shown, ...projects]) expect(resume).toContain(link);

  const reply = await call("search_portfolio", { query: "linkedin github" });
  const { result } = JSON.parse(reply.split("data: ")[1] ?? "");
  const hits: { text: string }[] = JSON.parse(result.content[0].text);
  const wanted = shown.filter((href) => /linkedin|github/.test(href));
  expect(wanted).toHaveLength(2);
  expect(
    hits.some(({ text }) => wanted.every((href) => text.includes(href))),
  ).toBe(true);

  const llms = await (await request.get("/llms.txt")).text();
  const contact = llms.split("## Contact")[1] ?? "";
  for (const { label } of profile.links) expect(contact).toContain(label);
  for (const link of shown) expect(contact).toContain(link);
  expect(llms).toContain(STUDIO_URL);
});

test("search engines and link previews find what they need", async ({
  page,
  request,
}) => {
  const descriptions = new Set<string | null>();
  for (const path of paths) {
    await page.goto(path);
    const image = await page
      .locator('meta[property="og:image"]')
      .first()
      .getAttribute("content");
    const { pathname, search } = new URL(image ?? "");
    const answer = await request.get(pathname + search);
    expect(answer.headers()["content-type"], path).toBe("image/png");
    const png = await answer.body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    for (const [selector, attribute] of [
      ['link[rel="canonical"]', "href"],
      ['meta[property="og:url"]', "content"],
    ] as const) {
      const address = await page.locator(selector).getAttribute(attribute);
      expect(new URL(address ?? "").href, `${selector} on ${path}`).toBe(
        new URL(path, SITE_URL).href,
      );
    }
    await expect(
      page.locator('meta[property="og:title"]'),
      path,
    ).toHaveAttribute("content", new RegExp(profile.name));
    const words = (name: string) =>
      page.locator(`meta[name="${name}"], meta[property="${name}"]`);
    await expect(words("og:image:alt"), path).toHaveAttribute(
      "content",
      new RegExp(profile.name),
    );
    for (const part of ["title", "description", "image"])
      await expect(words(`twitter:${part}`), path).toHaveAttribute(
        "content",
        (await words(`og:${part}`).getAttribute("content")) ?? "missing",
      );
    descriptions.add(await words("description").getAttribute("content"));
  }
  expect(descriptions.size, "each page describes itself").toBe(paths.length);
  await page.goto("/");
  const person = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  expect(JSON.parse(person ?? "")).toMatchObject({
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.headline,
    description: profile.bio,
    email: profile.links
      .find(({ href }) => href.startsWith("mailto:"))
      ?.href.replace("mailto:", ""),
    sameAs: profile.links
      .map(({ href }) => href)
      .filter((href) => !href.startsWith("mailto:")),
  });
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    profile.bio,
  );
  const icon = await page
    .locator('link[rel="icon"]')
    .first()
    .getAttribute("href");
  expect((await request.get(icon ?? "/missing")).ok()).toBe(true);
  const favicon = await request.get("/favicon.ico");
  expect(favicon.headers()["content-type"]).toMatch(/^image\//);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  expect(robots).not.toMatch(/^disallow:\s*\S/im);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of paths)
    expect(sitemap).toContain(`<loc>${SITE_URL}${path}</loc>`);
});

// /evals reads its report from the live store, so a local build has none: draw its headings instead.
const evalHeadings = [
  ...(readFileSync(join(__dirname, "../lib/evals.ts"), "utf8")
    .split("as const")[0]
    ?.matchAll(/: "([^"]+)"/g) ?? []),
].map(([, label]) => label);

for (const size of [20, 24, 28])
  for (const [width, height] of [
    [320, 568],
    [390, 664],
    [1024, 768],
    [1440, 900],
  ] as const)
    for (const fonts of ["our fonts", "fallback fonts"])
      test(`every page fits ${width} px with ${size} px default text and ${fonts}`, async ({
        page,
      }) => {
        expect(evalHeadings).toContain("Groundedness");
        if (fonts === "fallback fonts")
          await page.route("**/*.woff2", (route) => route.abort());
        await page.setViewportSize({ width, height });
        const browser = await page.context().newCDPSession(page);
        await browser.send("Page.setFontSizes", {
          fontSizes: { standard: size },
        });
        for (const path of paths) {
          await page.goto(path);
          if (path === "/evals")
            await page.locator("main").evaluate((main, labels) => {
              for (const label of labels) {
                const heading = document.createElement("h2");
                heading.textContent = label ?? "";
                main.append(heading);
              }
            }, evalHeadings);
          const wide = await page.evaluate(() => ({
            text: getComputedStyle(document.documentElement).fontSize,
            page: document.documentElement.scrollWidth - innerWidth,
            headings: [...document.querySelectorAll("h1, h2, h3, dd")]
              .filter(
                (heading) => heading.scrollWidth > heading.clientWidth + 1,
              )
              .map((heading) => heading.textContent),
          }));
          expect(wide, path).toEqual({
            text: `${size * 1.0625}px`,
            page: 0,
            headings: [],
          });
        }
      });

test("a missing page says so and claims no other address", async ({ page }) => {
  expect((await page.goto("/work/no-such-study"))?.status()).toBe(404);
  expect((await page.goto("/no-such-page"))?.status()).toBe(404);
  await expect(page).toHaveTitle(/Page not found/);
  await expect(
    page.locator('meta[name="robots"][content*="noindex"]'),
  ).not.toHaveCount(0);
  await expect(
    page.locator('link[rel="canonical"], meta[property="og:url"]'),
  ).toHaveCount(0);
});

const MARKER = "TODO(owner)";

// The owner marks each stand-in value in content/ with a `// TODO(owner)` comment on the line
// above it. This collects the strings each marker covers: the property or array item that
// follows it, up to the comma that ends it, including a whole array or object it opens.
// content/drafts/ is skipped: drafts never render.
function markedPlaceholders(contentDir: string): string[] {
  const files = readdirSync(contentDir, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file) && !file.startsWith("drafts/"))
    .map((file) => readFileSync(join(contentDir, file), "utf8"));
  const values: string[] = [];
  for (const source of files) {
    const lines = source.split("\n");
    lines.forEach((line, index) => {
      if (!line.includes(MARKER)) return;
      let depth = 0;
      for (const next of lines.slice(index + 1)) {
        const strings = [...next.matchAll(/"((?:[^"\\]|\\.)*)"/g)];
        values.push(...strings.map((match) => match[1] ?? ""));
        const code = next.replace(/"(?:[^"\\]|\\.)*"/g, "");
        depth += (code.match(/[[{(]/g) ?? []).length;
        depth -= (code.match(/[\]})]/g) ?? []).length;
        if (depth <= 0 && /[,;]\s*$/.test(code)) break;
      }
    });
  }
  return values.filter((value) => value.trim() !== "");
}

test("no stand-in for the owner's facts reaches a page", async ({
  page,
}, testInfo) => {
  const content = join(testInfo.project.testDir, "..", "content");
  const standIns = [MARKER, ...markedPlaceholders(content)];
  for (const path of [...paths, "/no-such-page"]) {
    await page.goto(path);
    const facts = await page.evaluate(() =>
      [
        document.body.innerText,
        document.title,
        document.querySelector<HTMLMetaElement>('meta[name="description"]')
          ?.content,
        ...[...document.links].map((link) => link.getAttribute("href")),
      ].join("\n"),
    );
    expect(
      standIns.filter((value) => facts.includes(value)),
      path,
    ).toEqual([]);
  }
});

test("the security headers are set and block nothing the pages need", async ({
  page,
  request,
}) => {
  for (const path of [...paths, "/no-such-page"]) {
    const headers = (await request.get(path)).headers();
    expect(headers["content-security-policy"], path).toContain(
      "frame-ancestors 'self' https://ruslanshulga.com https://studio.ruslanshulga.com",
    );
    expect(headers["x-content-type-options"], path).toBe("nosniff");
    expect(headers["referrer-policy"], path).toBe(
      "strict-origin-when-cross-origin",
    );
    expect(headers["permissions-policy"], path).toContain("camera=()");
  }
  const refused: string[] = [];
  page.on("console", (message) => {
    if (/Content Security Policy/i.test(message.text()))
      refused.push(message.text());
  });
  for (const path of paths) await page.goto(path);
  expect(refused).toEqual([]);
});
