// Optional WeChat article browser fallback. Playwright is not bundled.
// Requires playwright-core installed outside the skill, e.g.:
//   npm install playwright-core --prefix %TEMP%\wfwt-probe
// and PLAYWRIGHT_CORE_HOME=%TEMP%\wfwt-probe
// The browser profile uses the OS temp directory. No cookies/tokens are saved.
import { createRequire } from "node:module";
import path from "node:path";
import os from "node:os";
import fs from "node:fs";

const require = createRequire(import.meta.url);
function loadPlaywright() {
  try {
    return require("playwright-core");
  } catch {
    const home = process.env.PLAYWRIGHT_CORE_HOME;
    if (!home) throw new Error("playwright-core not found; set PLAYWRIGHT_CORE_HOME");
    return require(path.join(home, "node_modules", "playwright-core"));
  }
}

const urls = process.argv.slice(2);
if (!urls.length) {
  urls.push(
    "https://mp.weixin.qq.com/s/XtMRvCE8gE9-VmuiN91ZBA",
    "https://mp.weixin.qq.com/s/WmJZXzSbauZmRGKHnkoCWg",
    "https://mp.weixin.qq.com/s/pZ2vpegngpa4NP36o5MLZQ"
  );
}

const profileDir = path.join(os.tmpdir(), "wfwt-wechat-profile");
fs.mkdirSync(profileDir, { recursive: true });

const { chromium } = loadPlaywright();
const context = await chromium.launchPersistentContext(profileDir, {
  channel: "msedge",
  headless: false,
  viewport: { width: 1280, height: 900 },
  args: ["--no-first-run", "--no-default-browser-check"]
});

const results = [];
for (const url of urls) {
  const page = await context.newPage();
  const result = { url, status: "failed", title: "", account: "", publish_time: "", body_length: 0, note: "" };
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(3000);

    const read = async () => page.evaluate(() => {
      const body = document.body?.innerText || "";
      const content = document.querySelector("#js_content")?.innerText || "";
      return {
        body,
        content,
        title: document.querySelector("#activity-name")?.innerText?.trim() || "",
        account: document.querySelector("#js_name")?.innerText?.trim() || "",
        publishTime: document.querySelector("#publish_time")?.innerText?.trim() || ""
      };
    });

    let data = await read();
    const captcha = /环境异常|完成验证|访问过于频繁/.test(data.body);
    if (captcha) {
      result.status = "blocked";
      result.note = "微信环境验证；请在可见浏览器中手动完成，脚本等待 90 秒";
      console.error(`[BLOCKED] ${url}\n请在打开的 Edge 窗口完成微信验证，等待中...`);
      for (let i = 0; i < 18; i += 1) {
        await page.waitForTimeout(5000);
        data = await read();
        if (data.content.length > 100) break;
      }
    }

    result.title = data.title;
    result.account = data.account;
    result.publish_time = data.publishTime;
    result.body = data.content;
    result.body_length = data.content.length;
    if (data.content.length > 100) {
      result.status = "ok";
      result.note = "正文可读";
    } else if (result.status !== "blocked") {
      result.status = "failed";
      result.note = "未取得正文";
    }
    console.error(`[${result.status.toUpperCase()}] ${url} | ${result.account || "-"} | ${result.title || "-"} | ${result.body_length} chars`);
  } catch (error) {
    result.status = "failed";
    result.note = String(error.message || error).slice(0, 200);
    console.error(`[FAILED] ${url} | ${result.note}`);
  } finally {
    await page.close();
  }
  results.push(result);
}

await context.close();
const ok = results.filter((item) => item.status === "ok").length;
const blocked = results.filter((item) => item.status === "blocked").length;
console.log(JSON.stringify({
  summary: { total: results.length, ok, blocked, failed: results.length - ok - blocked },
  results
}, null, 2));
if (ok < 1) process.exitCode = 2;
