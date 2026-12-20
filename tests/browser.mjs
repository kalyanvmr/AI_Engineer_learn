import { chromium, devices } from "playwright-core";
import { readFileSync, readdirSync } from "node:fs";
import http from "node:http";
import assert from "node:assert/strict";
import { solutions } from "../src/course/solutions.js";
const prefix = "/AI_Engineer_learn/";
const mime = {
  png: "image/png",
  woff2: "font/woff2",
  js: "text/javascript",
  css: "text/css",
  html: "text/html",
  wasm: "application/wasm",
  webmanifest: "application/manifest+json",
  webp: "image/webp",
  json: "application/json",
};
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const path = url.pathname.slice(prefix.length) || "index.html";
  if (!url.pathname.startsWith(prefix) || path.includes("..")) {
    res.writeHead(404);
    res.end();
    return;
  }
  try {
    const data = readFileSync("dist/" + path);
    res.writeHead(200, {
      "Content-Type":
        mime[path.split(".").at(-1)] || "application/octet-stream",
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const url = "http://127.0.0.1:" + server.address().port + prefix;
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  });
  const ctx = await browser.newContext({
    ...devices["Pixel 7"],
    reducedMotion: "reduce",
  });
  const p = await ctx.newPage(),
    errors = [];
  p.setDefaultTimeout(30000);
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  const el = (q) => p.locator(q),
    click = (q) => el(q).first().click();
  const button = (name) => p.getByRole("button", { name, exact: true });
  async function fits() {
    const width = await p.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    assert.ok(width <= 0, p.url() + " horizontal overflow " + width);
  }
  await p.goto(url);
  await el(".hero").waitFor();
  assert.equal(await el(".chapter-card").count(), 12);
  await fits();
  await p.waitForFunction(() => !!navigator.serviceWorker.controller);
  console.log("Mobile launch and offline install succeeded.");
  await ctx.setOffline(true);
  server.close();
  await p.reload();
  await button("Advanced").click();
  assert.equal(await el(".chapter-card").count(), 4);
  await button("List view").click();
  await fits();
  await button("All levels").click();
  await button("Grid view").click();
  await click(".chapter-card .mark");
  await click(".chapter-card a");
  await el(".lesson-row").first().waitFor();
  await fits();
  await el("input[type=range]").fill("25");
  assert.ok((await el(".simulation p").textContent()).includes("Desk"));
  await click(".lesson-row a");
  await click(".lab button.small");
  await el(".output pre").waitFor();
  assert.equal((await el(".output pre").textContent()).trim(), "accounts");
  await el(".cm-content").click();
  await p.keyboard.press("Control+a");
  await p.keyboard.insertText("print(6*7)");
  await click(".lab button.small");
  await p.waitForFunction(
    () => document.querySelector(".output pre")?.textContent.trim() === "42",
  );
  await el("textarea").fill("My test note about classification.");
  await p
    .getByText("It learns the decision from examples", { exact: false })
    .first()
    .click();
  await el(".feedback.good").waitFor();
  await fits();
  await p.reload();
  await el(".answer").first().waitFor();
  assert.match(await el(".xp").textContent(), /20 XP/);
  assert.equal(
    await el("textarea").inputValue(),
    "My test note about classification.",
  );
  assert.ok((await el(".cm-content").textContent()).includes("6*7"));
  await click(".avatar");
  const dl = p.waitForEvent("download");
  await button("Export backup").click();
  const backup = JSON.parse(readFileSync(await (await dl).path(), "utf8"));
  assert.equal(backup.notes["1-1"], "My test note about classification.");
  await click(".close");
  await click('nav a[href="#/library"]');
  await el(".saved").first().waitFor();
  await button("Notes").click();
  await el(".saved p").waitFor();
  await button("Resources").click();
  assert.equal(await el(".source").count(), 28);
  await fits();
  await button("Field lab").click();
  await el(".field").waitFor();
  await fits();
  await click('nav a[href="#/projects"]');
  await click(".chapter-card a");
  await el(".milestones").waitFor();
  await fits();
  for (const control of await el(".milestones input").all())
    await control.check();
  assert.match(await el(".xp").textContent(), /120 XP/);
  await click("summary");
  assert.equal(await el(".lab").count(), 2);
  await fits();
  await click('nav a[href="#/playground"]');
  await el("select").selectOption("8-5");
  await fits();
  await click(".tools .icon");
  await el("input[type=search]").fill("attention from first");
  await click(".results a");
  await el(".simulation").first().waitFor();
  await fits();
  console.log(
    "Navigation, progress, search, notes, bookmarks, checks, Python editing and backup passed.",
  );
  for (const width of [320, 390, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 900 });
    await click(".brand");
    await el(".hero").waitFor();
    await fits();
    if (process.env.CAPTURES && [390, 1440].includes(width))
      await p.screenshot({
        path: process.env.CAPTURES + "/Lumina-" + width + ".png",
      });
    await click(".hero a.primary");
    await el(".answer").first().waitFor();
    await fits();
  }
  const files = readdirSync("src/course")
    .filter((f) => /^\d\d\.txt$/.test(f))
    .sort();
  const codes = files.flatMap((f) =>
    readFileSync("src/course/" + f, "utf8")
      .trim()
      .split(/\r?\n\r?\n/)
      .map((s) => s.split("\n").slice(1).join("\n")),
  );
  codes.push(...solutions.map((s) => s[2]));
  const outputs = await p.evaluate(async (codes) => {
    const w = new Worker("./runner.js"),
      records = [];
    for (const code of codes) {
      const record = await new Promise((resolve, reject) => {
        const timer = setTimeout(
          () => reject(Error("Worker timed out")),
          30000,
        );
        w.onmessage = ({ data }) => {
          if (!data.status) {
            clearTimeout(timer);
            resolve(data);
          }
        };
        w.onerror = (e) => reject(Error(e.message));
        w.postMessage(code);
      });
      records.push(record);
    }
    w.terminate();
    return records;
  }, codes);
  assert.equal(outputs.length, 108);
  outputs.forEach((o, i) =>
    assert.ok(o.out?.trim(), "program " + i + " " + o.error),
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS • offline Python execution of 96 lessons and 12 project solutions, 5 viewport widths.",
  );
} finally {
  await browser?.close();
  server.close();
}
