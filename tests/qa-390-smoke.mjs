import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WORKBENCH = path.join(ROOT, '简历工作台.html');
const OUT = path.join(process.env.TEMP || ROOT, 'opencode', 'qa-390-smoke');
const SHOT = path.join(OUT, 'qa-390-smoke.png');
const PORT = 9344;
const WIDTH = 390;
const HEIGHT = 844;

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(path.dirname(SHOT), { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); }
  static async connect(url) {
    const ws = new WebSocket(url);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    const c = new CDP(ws);
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && c.pending.has(m.id)) { c.pending.get(m.id)(m); c.pending.delete(m.id); }
    };
    return c;
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res) => { this.pending.set(id, res); this.ws.send(JSON.stringify({ id, method, params })); });
  }
  async evalJSON(expr) {
    const r = await this.send('Runtime.evaluate', { expression: 'JSON.stringify((() => { ' + expr + ' })())', returnByValue: true, awaitPromise: true });
    const v = r.result && r.result.result && r.result.result.value;
    return v === undefined ? undefined : JSON.parse(v);
  }
  close() { try { this.ws.close(); } catch {} }
}

async function findTarget() {
  for (let i = 0; i < 120; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
      const page = list.find((x) => x.type === 'page' && x.url.startsWith('file://') && x.webSocketDebuggerUrl);
      if (page) return page;
    } catch {}
    await sleep(250);
  }
  throw new Error('no file:// page target');
}

async function waitReady(cdp) {
  for (let i = 0; i < 80; i++) {
    const ok = await cdp.evalJSON("return document.readyState === 'complete' && !!document.getElementById('rbt-page');");
    if (ok) return;
    await sleep(250);
  }
  throw new Error('workbench not ready');
}

async function main() {
  const profile = path.join(process.env.TEMP, 'qa390-' + Date.now());
  const child = spawn(EDGE, [
    '--headless',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-port=' + PORT,
    '--user-data-dir=' + profile,
    '--window-size=' + WIDTH + ',' + HEIGHT,
    pathToFileURL(WORKBENCH).href
  ], { stdio: 'ignore' });

  let cdp;
  try {
    cdp = await CDP.connect((await findTarget()).webSocketDebuggerUrl);
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: true });
    await cdp.send('Page.navigate', { url: pathToFileURL(WORKBENCH).href });
    await waitReady(cdp);
    await sleep(800);

    const base = await cdp.evalJSON(`return {
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      tabs: document.querySelectorAll('.rbt-tabs button').length,
      panelWidth: document.getElementById('rbt-panel').getBoundingClientRect().width,
      previewbar: !!document.getElementById('rbt-previewbar')
    };`);

    await cdp.send('Runtime.evaluate', { expression: "document.getElementById('tabbtn-style').click(); true", returnByValue: true });
    await sleep(300);
    const styleVisible = await cdp.evalJSON("return { styleHidden: document.getElementById('tab-style').hidden, styleOn: document.getElementById('tabbtn-style').classList.contains('on') };");
    await cdp.send('Runtime.evaluate', { expression: "document.getElementById('tabbtn-check').click(); true", returnByValue: true });
    await sleep(300);
    const checkVisible = await cdp.evalJSON("return { checkHidden: document.getElementById('tab-check').hidden, checkOn: document.getElementById('tabbtn-check').classList.contains('on') };");
    await cdp.send('Runtime.evaluate', { expression: "document.getElementById('tabbtn-content').click(); true", returnByValue: true });
    await sleep(300);

    const shot = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.writeFileSync(SHOT, Buffer.from(shot.result.data, 'base64'));

    const ok = base.scrollWidth <= base.innerWidth + 1 &&
      base.bodyScrollWidth <= base.innerWidth + 1 &&
      base.tabs === 3 &&
      base.previewbar === true &&
      styleVisible.styleHidden === false && styleVisible.styleOn === true &&
      checkVisible.checkHidden === false && checkVisible.checkOn === true;

    const result = { ok, width: WIDTH, height: HEIGHT, base, styleVisible, checkVisible, screenshot: path.relative(ROOT, SHOT) };
    fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
    if (!ok) process.exitCode = 1;
  } finally {
    if (cdp) cdp.close();
    child.kill();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
