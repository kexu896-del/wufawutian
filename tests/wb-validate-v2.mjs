// 简历工作台 v0.9.5 改版验证（无头 Edge + CDP）
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WORKBENCH = path.join(ROOT, '简历工作台.html');
const TESTS = path.join(ROOT, 'tests');
const DL = path.join(TESTS, 'fixtures', 'dl');
const SHOTS = path.join(TESTS, 'screenshots');
const FIXTURE = path.join(TESTS, 'fixtures', 'workbench-case1.json');
const FIXTURE2 = path.join(TESTS, 'fixtures', 'workbench-case2-clean.json');
const PORT = 9334;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
function record(id, pass, detail) {
  results.push({ id, pass: !!pass });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${id} :: ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`);
}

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
    const r = await this.send('Runtime.evaluate', { expression: `JSON.stringify((() => { ${expr} })())`, returnByValue: true, awaitPromise: true });
    const ex = r.result && r.result.exceptionDetails;
    if (ex) throw new Error('page exception: ' + JSON.stringify(ex.exception ? ex.exception.description || ex.exception.value : ex.text));
    const v = r.result && r.result.result && r.result.result.value;
    return v === undefined ? undefined : JSON.parse(v);
  }
  async evalRaw(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); return r.result && r.result.result; }
  close() { try { this.ws.close(); } catch {} }
}

async function findTarget() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(300);
  }
  throw new Error('devtools target not found');
}
async function waitReady(cdp) {
  for (let i = 0; i < 60; i++) {
    const ok = await cdp.evalJSON(`return document.readyState === 'complete' && !!document.getElementById('rbt-page');`);
    if (ok) return true;
    await sleep(250);
  }
  throw new Error('page not ready');
}
async function waitFile(name, timeout = 6000) {
  const p = path.join(DL, name);
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    if (fs.existsSync(p) && fs.statSync(p).size > 0) return p;
    await sleep(250);
  }
  return null;
}
const LS = `(function(){ if(window.__rbtState) return window.__rbtState(); var p='rbtool:'+location.pathname; if(localStorage.getItem(p)) return JSON.parse(localStorage.getItem(p)); var k=null; for(var i=0;i<localStorage.length;i++){ var key=localStorage.key(i); if(key.indexOf(p)===0){ k=key; break; } } return JSON.parse(localStorage.getItem(k)||'{}'); })()`;

async function main() {
  fs.mkdirSync(DL, { recursive: true });
  fs.mkdirSync(SHOTS, { recursive: true });
  const profile = path.join(process.env.TEMP, 'wb-v2-' + Date.now());
  const child = spawn(EDGE, [
    '--headless', '--disable-gpu', `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
    '--window-size=1200,1600', pathToFileURL(WORKBENCH).href
  ], { stdio: 'ignore' });

  let cdp;
  try {
    cdp = await CDP.connect(await findTarget());
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');
    await cdp.send('DOM.enable');
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__rbtSkipUnloadPersist = true;
      window.__rbtToOldPayload = function (w) {
        if (!w || !w.content || !w.layout) return w;
        var c = w.content, l = w.layout, m = w.meta || {}, secs = l.sections || {};
        return {
          data: {
            meta: { factSourceVersion: m.factSourceVersion || '', resumeVersion: m.resumeVersion || '', identityMode: c.identityMode || 'placeholder', hideHeader: !!c.hideHeader, photo: c.photo || '' },
            info: c.info || {}, sectionTitles: secs.aliases || {}, summary: c.summary || '',
            jobs: c.jobs || [], projects: c.projects || [], edu: c.edu || [], quals: c.quals || [],
            emphasis: c.emphasis || [], customs: c.customs || [], nextId: c.nextId || 1,
            sections: (secs.order || []).map(function (k) { return { key: k, visible: (secs.hidden || []).indexOf(k) < 0 }; })
          },
          style: Object.assign({}, l.typography || {}, { layoutPresetId: l.template || 'standard', padPreset: (l.page && l.page.padPreset) || 'normal' }),
          contentDirty: !!m.contentDirty, confirm: m.confirm || {}, sampleLoaded: !!m.sampleLoaded, blockingIssues: m.blockingIssues || []
        };
      };` });
    await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: DL });
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 1600, deviceScaleFactor: 1, mobile: false });
    await waitReady(cdp);
    await cdp.evalRaw('localStorage.clear(); true');
    await cdp.send('Page.reload');
    await waitReady(cdp);

    // T1：旧格式 JSON 导入（旧预设 serif + quals 数组）
    const doc = await cdp.send('DOM.getDocument', { depth: 2 });
    const q = await cdp.send('DOM.querySelector', { nodeId: doc.result.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: q.result.nodeId, files: [FIXTURE] });
    await sleep(1000);
    const t1 = await cdp.evalJSON(`
      var ls = ${LS};
      var ta = document.querySelector('#tab-content textarea[data-lines="quals"]');
      return { layout: (ls.style||{}).layoutPresetId, theme: (ls.style||{}).colorThemeId, lines: ta ? ta.value.split('\\n').filter(Boolean).length : 0, cards: document.querySelectorAll('[data-layout-preset]').length, themes: document.querySelectorAll('[data-color-theme]').length };`);
    record('T1 旧JSON导入: 布局迁移+证书合并', t1.layout === 'formal-document' && t1.lines === 3 && t1.cards === 6 && t1.themes === 6, t1);

    // T2：六套方案切换不丢内容
    const ids = ['standard', 'stable-band', 'career-index', 'project-focus', 'formal-document', 'minimal-space'];
    const statuses = {};
    let contentStable = true;
    for (const id of ids) {
      await cdp.evalRaw(`document.querySelector('[data-layout-preset="${id}"]').click(); setTimeout(function(){ var b=document.getElementById("tpl-apply"); if(b) b.click(); }, 250); true`);
      await sleep(600);
      const st = await cdp.evalJSON(`
        var ls = ${LS};
        return { active: (ls.style||{}).layoutPresetId, name: (document.querySelector('#rbt-page h1.name')||{}).textContent, entries: document.querySelectorAll('#rbt-page .entry').length, pageText: document.getElementById('rbt-pages').textContent };`);
      statuses[id] = st.pageText;
      if (st.active !== id || st.name.trim() !== '测试样稿' || st.entries !== 4) contentStable = false;
    }
    record('T2 六布局切换内容不丢', contentStable, { statuses });

    // T3：六方案均不超页
    const overflow = Object.keys(statuses).filter((k) => statuses[k].includes('超过一页'));
    record('T3 六布局一页状态(非超出)', overflow.length === 0, statuses);

    // T4：仅样式变化不触发事实复核
    await cdp.evalRaw(`document.querySelectorAll('[data-color-theme]')[1].click(); true`);
    await sleep(400);
    const t4 = await cdp.evalJSON(`var ls = ${LS}; return { dirty: !!ls.contentDirty };`);
    record('T4 仅样式变化不标记复核', t4.dirty === false, t4);

    // T5：证书多行编辑保存并可恢复
    await cdp.evalRaw(`
      var ta = document.querySelector('#tab-content textarea[data-lines="quals"]');
      ta.value = '法律职业资格 A 证\\nCET-6（571 分）'; ta.dispatchEvent(new Event('input', { bubbles: true })); true`);
    await sleep(800);
    await cdp.evalRaw(`document.getElementById('btn-save').click(); true`);
    await cdp.send('Page.reload');
    await waitReady(cdp);
    const t5 = await cdp.evalJSON(`
      var ta = document.querySelector('#tab-content textarea[data-lines="quals"]');
      var ls = ${LS};
      return { lines: ta ? ta.value.split('\\n').filter(Boolean).length : 0, quals: (ls.data && ls.data.quals) ? ls.data.quals.length : 0, dirty: !!ls.contentDirty };`);
    record('T5 证书多行保存与恢复', t5.lines === 2 && t5.quals === 2 && t5.dirty === true, t5);

    // T6：超页 → 风险确认后导出 + metadata（无样稿标记/字段）
    await cdp.evalRaw(`
      var t = document.querySelector('#tab-content [data-path="summary"]');
      t.value = new Array(260).fill('用于测试超页门控的较长内容，检查导出限制是否生效。').join('\\n');
      t.dispatchEvent(new Event('input', { bubbles: true })); true`);
    await sleep(900);
    const t6a = await cdp.evalJSON(`return {
      text: document.getElementById('rbt-pages').textContent,
      cls: document.getElementById('rbt-pages').className,
      mode: document.getElementById('rbt-status').textContent,
      btn: document.getElementById('btn-print').textContent,
      advice: document.getElementById('btn-advice').style.display !== 'none',
      noMark: !document.getElementById('export-draft-mark'),
      noLabel: !document.querySelector('#rbt-page .resume-draft-label')
    };`);
    await cdp.evalRaw(`window.confirm = function () { return true; }; window.__printed = 0; window.__titleAtPrint = ''; window.print = function () { window.__printed++; window.__titleAtPrint = document.title; }; document.getElementById('btn-print').click(); true`);
    await sleep(300);
    const t6b = await cdp.evalJSON(`return { printed: window.__printed, title: window.__titleAtPrint };`);
    for (const f of fs.readdirSync(DL)) { if (f.indexOf('简历数据-测试样稿') === 0) { try { fs.unlinkSync(path.join(DL, f)); } catch {} } }
    await cdp.evalRaw(`document.getElementById('btn-export-json').click(); true`);
    const jsonFile = await waitFile('简历数据-测试样稿.json');
    let meta = null;
    if (jsonFile) meta = JSON.parse(fs.readFileSync(jsonFile, 'utf8')).metadata;
    record('T6 超页→确认后导出+metadata', t6a.text.includes('超过一页') && t6a.cls.includes('over') && t6a.mode.includes('项建议检查') && t6a.btn === '导出 PDF' && t6a.advice && t6a.noMark && t6a.noLabel && t6b.printed === 1 && t6b.title === '测试样稿-企业法务-简历' && meta && meta.page_fit_status === 'overflow' && meta.legacy_export_mode === 'draft' && !Object.prototype.hasOwnProperty.call(meta, 'draft_mark_preference') && (meta.draft_reasons || []).indexOf('page_overflow') < 0 && (meta.draft_reasons || []).indexOf('fact_review_pending') >= 0, { t6a, t6b, meta: meta && { fit: meta.page_fit_status, mode: meta.legacy_export_mode, hasMarkPref: Object.prototype.hasOwnProperty.call(meta, 'draft_mark_preference'), reasons: meta.draft_reasons } });

    // T7：重新导入一页样例后截图
    const doc2 = await cdp.send('DOM.getDocument', { depth: 2 });
    const q2 = await cdp.send('DOM.querySelector', { nodeId: doc2.result.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: q2.result.nodeId, files: [FIXTURE] });
    await sleep(900);
    await cdp.evalRaw(`document.getElementById('rbt-panel').style.display='none'; document.getElementById('rbt-topbar').style.display='none'; window.dispatchEvent(new Event('resize')); true`);
    await sleep(400);
    for (const id of ['standard', 'career-index', 'formal-document']) {
      await cdp.evalRaw(`document.querySelector('[data-layout-preset="${id}"]').click(); window.dispatchEvent(new Event('resize')); true`);
      await sleep(600);
      const rect = await cdp.evalJSON(`var r = document.getElementById('rbt-page').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: Math.min(r.height, 1500) };`);
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.max(0, rect.x), y: Math.max(0, rect.y), width: rect.width, height: rect.height, scale: 1 } });
      fs.writeFileSync(path.join(SHOTS, `scheme-${id}.png`), Buffer.from(shot.result.data, 'base64'));
    }
    record('T7 布局截图生成', ['standard', 'career-index', 'formal-document'].every((id) => fs.existsSync(path.join(SHOTS, `scheme-${id}.png`))), 'screenshots/scheme-*.png');

    // T8：样式实时重测 + 整理成一页救援
    const doc3 = await cdp.send('DOM.getDocument', { depth: 2 });
    const q3 = await cdp.send('DOM.querySelector', { nodeId: doc3.result.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: q3.result.nodeId, files: [FIXTURE] });
    await sleep(900);
    await cdp.evalRaw(`document.getElementById('rbt-panel').style.display=''; document.getElementById('rbt-topbar').style.display=''; true`);
    let over = false;
    for (let i = 0; i < 6 && !over; i++) {
      await cdp.evalRaw(`
        var t = document.querySelector('#tab-content [data-path="summary"]');
        var extra = new Array(${(i + 1) * 3}).fill('补充经历描述：独立处理劳动争议应诉与合同审核，覆盖起草、谈判与归档全流程。').join('\\n');
        t.value = '法学本科，法律硕士在读，法律职业资格 A 证；6 年以上法律实务经验。\\n' + extra;
        t.dispatchEvent(new Event('input', { bubbles: true })); true`);
      await sleep(500);
      over = (await cdp.evalJSON(`return document.getElementById('rbt-pages').textContent;`)).includes('超过一页');
    }
    await cdp.evalRaw(`document.getElementById('btn-autofit').click(); true`);
    await sleep(900);
    const t8b = await cdp.evalJSON(`
      var n = document.getElementById('rbt-notice');
      return {
        label: document.getElementById('rbt-pages').textContent,
        density: document.getElementById('sty-density').value,
        pad: document.getElementById('sty-pad').value,
        notice: n ? n.textContent : ''
      };`);
    await cdp.evalRaw(`
      var d = document.getElementById('sty-density'); d.value = 'airy'; d.dispatchEvent(new Event('change', { bubbles: true }));
      var p = document.getElementById('sty-pad'); p.value = 'loose'; p.dispatchEvent(new Event('change', { bubbles: true })); true`);
    await sleep(500);
    const t8c = await cdp.evalJSON(`return document.getElementById('rbt-pages').textContent;`);
    const compressed = t8b.density === 'dense' || t8b.pad === 'compact';
    record('T8 样式实时重测+整理成一页', over && compressed && !t8b.label.includes('超过一页') && t8b.notice.indexOf('整理') >= 0 && t8c.includes('超过一页'), { over, t8b, t8c });

    // T9：重置恢复默认示例后自然为一页
    await cdp.evalRaw(`window.confirm = function () { return true; }; document.getElementById('btn-reset').click(); true`);
    await sleep(700);
    const t9 = await cdp.evalJSON(`return document.getElementById('rbt-pages').textContent;`);
    record('T9 默认示例自然一页', t9.includes('约一页'), t9);

    // T10：正式版路径 → 检查页任务完成后可导出（中性文件名）
    const doc4 = await cdp.send('DOM.getDocument', { depth: 2 });
    const q4 = await cdp.send('DOM.querySelector', { nodeId: doc4.result.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: q4.result.nodeId, files: [FIXTURE2] });
    await sleep(1000);
    await cdp.evalRaw(`document.getElementById('btn-save').click(); true`);
    const t10a = await cdp.evalJSON(`return {
      mode: document.getElementById('rbt-status').textContent,
      btn: document.getElementById('btn-print').textContent,
      tasks: document.querySelectorAll('#tab-check .task-go, #tab-check .task-idmode').length
    };`);
    await cdp.evalRaw(`document.querySelector('#tab-check .task-go[data-target="confirm"]').click(); true`);
    await sleep(300);
    await cdp.evalRaw(`
      document.getElementById('cf-facts').checked = true;
      document.getElementById('cf-privacy').checked = true;
      document.getElementById('cf-ok').click(); true`);
    await sleep(400);
    const t10b = await cdp.evalJSON(`return {
      mode: document.getElementById('rbt-status').textContent,
      btn: document.getElementById('btn-print').textContent,
      noMark: !document.getElementById('export-draft-mark')
    };`);
    await cdp.evalRaw(`window.__printed = 0; window.__titleAtPrint = ''; window.print = function () { window.__printed++; window.__titleAtPrint = document.title; }; document.getElementById('btn-print').click(); true`);
    await sleep(300);
    const t10c = await cdp.evalJSON(`return { printed: window.__printed, title: window.__titleAtPrint };`);
    // T10 增补：超页但其他条件满足 → 仍为 formal；页数不进入待办与 draft_reasons
    await cdp.evalRaw(`
      (function () {
        var key = null;
        for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('rbtool:') === 0) { key = k; break; } }
        if (!key) return;
        var w = window.__rbtToOldPayload(JSON.parse(localStorage.getItem(key)));
        w.data.summary = new Array(260).fill('用于测试超页门控的较长内容，检查导出限制是否生效。').join('\\n');
        w.contentDirty = false;
        w.confirm = { contacts: true, facts: true, privacy: true };
        localStorage.setItem(key, JSON.stringify(w));
      })(); true`);
    await cdp.send('Page.reload');
    await waitReady(cdp);
    await sleep(700);
    const t10d = await cdp.evalJSON(`return {
      pages: document.getElementById('rbt-pages').textContent,
      status: document.getElementById('rbt-status').textContent,
      lengthTask: document.getElementById('tab-check').textContent.indexOf('调整页面长度') >= 0,
      autofitShown: document.getElementById('btn-autofit').style.display !== 'none'
    };`);
    for (const f of fs.readdirSync(DL)) { if (f.indexOf('简历数据-陈律明') === 0) { try { fs.unlinkSync(path.join(DL, f)); } catch {} } }
    await cdp.evalRaw(`document.getElementById('btn-export-json').click(); true`);
    const t10json = await waitFile('简历数据-陈律明.json');
    let t10meta = null;
    if (t10json) t10meta = JSON.parse(fs.readFileSync(t10json, 'utf8')).metadata;
    record('T10 正式版路径(任务完成后)', t10a.mode.includes('项建议检查') && t10a.tasks >= 1 && t10b.mode.includes('没有工作台已记录的待办') && t10b.btn === '导出 PDF' && t10b.noMark && t10c.printed === 1 && String(t10c.title).indexOf('-样稿') < 0 && String(t10c.title).indexOf('陈律明-企业法务-简历') === 0 && t10d.status.includes('没有工作台已记录的待办') && t10d.pages.includes('超过一页') && !t10d.lengthTask && t10d.autofitShown && t10meta && t10meta.page_fit_status === 'overflow' && (t10meta.draft_reasons || []).length === 0 && !Object.prototype.hasOwnProperty.call(t10meta, 'draft_mark_preference'), { t10a, t10b, t10c, t10d, t10meta: t10meta && { fit: t10meta.page_fit_status, reasons: t10meta.draft_reasons, hasMarkPref: Object.prototype.hasOwnProperty.call(t10meta, 'draft_mark_preference') } });

    // T11：名称状态任务（脱敏名称确认后不再出现）
    const doc5 = await cdp.send('DOM.getDocument', { depth: 2 });
    const q5 = await cdp.send('DOM.querySelector', { nodeId: doc5.result.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: q5.result.nodeId, files: [FIXTURE] });
    await sleep(1000);
    const t11a = await cdp.evalJSON(`return {
      hasNameTask: document.getElementById('tab-check').textContent.indexOf('确认名称') >= 0,
      status: document.getElementById('rbt-status').textContent
    };`);
    await cdp.evalRaw(`document.querySelector('#tab-check .task-idmode[data-identity="anonymized"]').click(); true`);
    await sleep(400);
    const t11b = await cdp.evalJSON(`var ls = ${LS}; return {
      hasNameTask: document.getElementById('tab-check').textContent.indexOf('确认名称') >= 0,
      identityMode: (ls.data && ls.data.meta) ? ls.data.meta.identityMode : ''
    };`);
    record('T11 名称状态任务(脱敏确认)', t11a.hasNameTask && t11b.identityMode === 'anonymized' && !t11b.hasNameTask, { t11a, t11b });

    // T18：任务卡"去处理"跳转到对应内容
    const t18 = await cdp.evalJSON(`
      var btn = document.querySelector('#tab-check .task-go[data-target="__header"]');
      var info = {
        found: !!btn,
        cls: btn ? btn.className : '',
        target: btn ? btn.getAttribute('data-target') : '',
        err: ''
      };
      try { if (btn) btn.click(); } catch (e) { info.err = String(e); }
      return info;`);
    await sleep(300);
    const t18b = await cdp.evalJSON(`return {
      contentShown: !document.getElementById('tab-content').hidden,
      flash: !!document.querySelector('#tab-content [data-sec="__header"].sec-flash'),
      pvFlash: !!document.querySelector('#rbt-page header.pv-flash')
    };`);
    record('T18 任务卡跳转', t18.found && !t18.err && t18b.contentShown && t18b.flash && t18b.pvFlash, { t18, t18b });

    // T12：查看修改建议 → 必定切到检查页并有提示
    const t12a = await cdp.evalJSON(`return { adviceVisible: document.getElementById('btn-advice').style.display !== 'none' };`);
    await cdp.evalRaw(`document.getElementById('btn-advice').click(); true`);
    await sleep(300);
    const t12b = await cdp.evalJSON(`return {
      checkShown: !document.getElementById('tab-check').hidden,
      btnOn: document.getElementById('tabbtn-check').classList.contains('on'),
      notice: !!document.getElementById('rbt-notice')
    };`);
    record('T12 查看修改建议跳转检查页', t12a.adviceVisible && t12b.checkShown && t12b.btnOn && t12b.notice, { t12a, t12b });

    // T13：内容改动→任务出现；确认完成后恢复正式版
    const doc6 = await cdp.send('DOM.getDocument', { depth: 2 });
    const q6 = await cdp.send('DOM.querySelector', { nodeId: doc6.result.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: q6.result.nodeId, files: [FIXTURE2] });
    await sleep(1000);
    await cdp.evalRaw(`
      var t = document.querySelector('#tab-content [data-path="summary"]');
      t.dispatchEvent(new Event('input', { bubbles: true })); true`);
    await sleep(300);
    const t13a = await cdp.evalJSON(`return { mode: document.getElementById('rbt-status').textContent };`);
    await cdp.evalRaw(`document.querySelector('#tab-check .task-go[data-target="confirm"]').click(); true`);
    await sleep(250);
    await cdp.evalRaw(`
      document.getElementById('cf-facts').checked = true;
      document.getElementById('cf-privacy').checked = true;
      document.getElementById('cf-ok').click(); true`);
    await sleep(400);
    const t13b = await cdp.evalJSON(`var ls = ${LS}; return { mode: document.getElementById('rbt-status').textContent, btn: document.getElementById('btn-print').textContent, dirty: !!(ls.contentDirty) };`);
    record('T13 待核对→确认后转正式版', t13a.mode.includes('项建议检查') && t13b.mode.includes('没有工作台已记录的待办') && t13b.btn === '导出 PDF' && t13b.dirty === false, { t13a, t13b });

    // T19：六布局结构差异（页面类 + 特征样式）
    const layoutChecks = {};
    for (const id of ['standard', 'stable-band', 'career-index', 'project-focus', 'formal-document', 'minimal-space']) {
      await cdp.evalRaw(`document.querySelector('[data-layout-preset="${id}"]').click(); setTimeout(function(){ var b=document.getElementById("tpl-apply"); if(b) b.click(); }, 250); true`);
      await sleep(400);
      layoutChecks[id] = await cdp.evalJSON(`
        var pg = document.getElementById('rbt-page');
        var cs = getComputedStyle(pg.querySelector('header'));
        var dateEl = pg.querySelector('.entry-date');
        return { cls: pg.className.indexOf('layout-${id}') >= 0, headerBg: cs.backgroundColor, datePos: dateEl ? getComputedStyle(dateEl).position : '' };`);
    }
    const layoutsOk = layoutChecks['standard'].cls && layoutChecks['stable-band'].cls && layoutChecks['stable-band'].headerBg !== 'rgba(0, 0, 0, 0)' && layoutChecks['career-index'].cls && layoutChecks['career-index'].datePos === 'absolute' && layoutChecks['project-focus'].cls && layoutChecks['formal-document'].cls && layoutChecks['minimal-space'].cls;
    record('T19 六布局结构差异', layoutsOk, layoutChecks);
    await cdp.evalRaw(`document.querySelector('[data-layout-preset="standard"]').click(); setTimeout(function(){ var b=document.getElementById("tpl-apply"); if(b) b.click(); }, 250); true`);
    await sleep(300);

    // T20：配色分组与取色器
    const t20a = await cdp.evalJSON(`return {
      cards: document.querySelectorAll('[data-color-theme]').length,
      groups: document.querySelectorAll('[data-color-group]').length,
      nativePickers: document.querySelectorAll('#tab-style input[type=color]').length,
      fontSelect: !!document.getElementById('sty-font-family'),
      legacyFont: (typeof FONT_PAIRS !== 'undefined') || !!document.getElementById('sty-font-pair')
    };`);
    await cdp.evalRaw(`document.querySelector('[data-color-group="blue"]').click(); true`);
    await sleep(300);
    const t20b = await cdp.evalJSON(`return { cards: document.querySelectorAll('[data-color-theme]').length };`);
    await cdp.evalRaw(`document.getElementById('btn-more-themes').click(); true`);
    await sleep(300);
    const t20c = await cdp.evalJSON(`return { cards: document.querySelectorAll('[data-color-theme]').length };`);
    await cdp.evalRaw(`
      var p = document.getElementById('sty-theme-color');
      p.value = '#223A54';
      p.dispatchEvent(new Event('input', { bubbles: true })); true`);
    await sleep(300);
    const t20d = await cdp.evalJSON(`
      var ls = ${LS};
      var pg = document.getElementById('rbt-page');
      return { useCustom: !!(ls.style && ls.style.useCustomColor), primary: (ls.style && ls.style.customTheme) ? ls.style.customTheme.primary : '', applied: getComputedStyle(pg).getPropertyValue('--color-primary').trim() };`);
    await cdp.evalRaw(`document.querySelector('[data-color-theme="graphite-blue"]').click(); true`);
    await sleep(300);
    const t20e = await cdp.evalJSON(`var ls = ${LS}; return { useCustom: !!(ls.style && ls.style.useCustomColor) };`);
    record('T20 配色分组与取色器', t20a.cards === 6 && t20a.groups === 8 && t20a.nativePickers === 1 && t20a.fontSelect && !t20a.legacyFont && t20b.cards === 6 && t20c.cards === 24 && t20d.useCustom && t20d.primary.toUpperCase() === '#223A54' && t20d.applied.toUpperCase() === '#223A54' && !t20e.useCustom, { t20a, t20b, t20c, t20d, t20e });

    // T21：基本信息与职业概述的增删
    await cdp.evalRaw(`window.confirm = function () { return true; }; true`);
    await cdp.evalRaw(`document.querySelector('[data-act="add-info"]').click(); true`);
    await sleep(300);
    await cdp.evalRaw(`
      var l = document.querySelector('#tab-content [data-path="info.extra.0.label"]');
      var v = document.querySelector('#tab-content [data-path="info.extra.0.value"]');
      l.value = '微信'; l.dispatchEvent(new Event('input', { bubbles: true }));
      v.value = 'lvming-wx'; v.dispatchEvent(new Event('input', { bubbles: true })); true`);
    await sleep(500);
    const t21a = await cdp.evalJSON(`
      var ls = ${LS};
      var header = document.querySelector('#rbt-page header');
      return { extra: (ls.data && ls.data.info && ls.data.info.extra) ? ls.data.info.extra.length : -1, inResume: header ? header.textContent.indexOf('微信') >= 0 && header.textContent.indexOf('lvming-wx') >= 0 : false };`);
    await cdp.evalRaw(`document.querySelector('[data-act="del-info"][data-i="0"]').click(); true`);
    await sleep(400);
    const t21b = await cdp.evalJSON(`
      var ls = ${LS};
      var header = document.querySelector('#rbt-page header');
      return { extra: (ls.data && ls.data.info && ls.data.info.extra) ? ls.data.info.extra.length : -1, gone: header ? header.textContent.indexOf('lvming-wx') < 0 : true };`);
    await cdp.evalRaw(`document.querySelector('[data-act="del-summary"]').click(); true`);
    await sleep(400);
    const t21c = await cdp.evalJSON(`return {
      sectionGone: document.querySelector('#rbt-page section[data-section="summary"]') === null,
      addBtn: !!document.querySelector('[data-act="add-summary"]')
    };`);
    await cdp.evalRaw(`document.querySelector('[data-act="add-summary"]').click(); true`);
    await sleep(400);
    const t21d = await cdp.evalJSON(`return {
      back: !!document.querySelector('#rbt-page section[data-section="summary"]'),
      textLen: ((document.querySelector('#rbt-page section[data-section="summary"]') || {}).textContent || '').length
    };`);
    await cdp.evalRaw(`document.querySelector('[data-act="del-header"]').click(); true`);
    await sleep(400);
    const t21e = await cdp.evalJSON(`return {
      headerGone: document.querySelector('#rbt-page header') === null,
      addBtn: !!document.querySelector('[data-act="add-header"]')
    };`);
    await cdp.evalRaw(`document.querySelector('[data-act="add-header"]').click(); true`);
    await sleep(400);
    const t21f = await cdp.evalJSON(`return { back: !!document.querySelector('#rbt-page header') };`);
    record('T21 基本信息/职业概述增删', t21a.extra === 1 && t21a.inResume && t21b.extra === 0 && t21b.gone && t21c.sectionGone && t21c.addBtn && t21d.back && t21d.textLen > 10 && t21e.headerGone && t21e.addBtn && t21f.back, { t21a, t21b, t21c, t21d, t21e, t21f });

    // T14：全新打开=空白模板；「载入示例」后有示例提示
    await cdp.evalRaw(`try { localStorage.clear(); } catch (e) {} true`);
    await cdp.send('Page.reload');
    await waitReady(cdp);
    await sleep(700);
    const t14a = await cdp.evalJSON(`return {
      tip: document.getElementById('rbt-status').textContent,
      mode: document.getElementById('rbt-status').textContent,
      name: document.querySelector('#tab-content [data-path="info.name"]').value
    };`);
    await cdp.evalRaw(`window.confirm = function () { return true; }; document.getElementById('btn-reset').click(); true`);
    await sleep(600);
    const t14b = await cdp.evalJSON(`return {
      tip: document.getElementById('rbt-status').textContent,
      mode: document.getElementById('rbt-status').textContent
    };`);
    record('T14 空白模板+载入示例', t14a.tip.includes('空白模板') && t14a.name === '' && t14b.tip.includes('示例内容'), { t14a, t14b });

    // T15："更多"菜单显示正常（白块修复）且菜单项收敛
    await cdp.evalRaw(`document.getElementById('btn-more').click(); true`);
    await sleep(300);
    const t15a = await cdp.evalJSON(`
      var menu = document.getElementById('rbt-more-menu');
      var btns = menu.querySelectorAll('button');
      var cs = getComputedStyle(btns[0]);
      return {
        open: !menu.hidden,
        items: Array.prototype.map.call(btns, function (b) { return b.textContent.trim(); }),
        color: cs.color, bg: cs.backgroundColor
      };`);
    await cdp.evalRaw(`document.body.click(); true`);
    await sleep(300);
    const t15b = await cdp.evalJSON(`return document.getElementById('rbt-more-menu').hidden;`);
    record('T15 更多菜单显示与收敛', t15a.open && t15a.items.join('|') === '导入简历数据文件|载入示例' && t15a.color !== t15a.bg && t15b === true, { t15a, t15b });

    // T16：启动数据直连（打开即载入当前简历，无需导入）
    const case2 = JSON.parse(fs.readFileSync(FIXTURE2, 'utf8'));
    const bootPayload = {
      schemaVersion: '1.2',
      data: case2.data,
      style: case2.style,
      contentDirty: false,
      confirm: { contacts: false, facts: false, privacy: false },
      sampleLoaded: false
    };
    let wbSrc = fs.readFileSync(WORKBENCH, 'utf8');
    const bootBlock = '<script id="resume-bootstrap" type="application/json">\n' + JSON.stringify(bootPayload) + '\n</script>\n';
    wbSrc = wbSrc.replace(/<script>(\s*)\(function \(\) \{/, bootBlock + '<script>$1(function () {');
    const bootHtml = path.join(DL, 'bootstrap-test.html');
    fs.writeFileSync(bootHtml, wbSrc, 'utf8');
    await cdp.send('Page.navigate', { url: pathToFileURL(bootHtml).href });
    await waitReady(cdp);
    await sleep(800);
    const t16 = await cdp.evalJSON(`
      var ls = ${LS};
      return {
        hasBoot: !!document.getElementById('resume-bootstrap'),
        name: (ls.data && ls.data.info) ? ls.data.info.name : '',
        jobs: (ls.data && ls.data.jobs) ? ls.data.jobs.length : 0
      };`);
    record('T16 启动数据直连(无需导入)', t16.hasBoot && t16.name === '陈律明' && t16.jobs === 2, t16);

    // T17：本地修改优先于启动数据（再次打开恢复修改）
    await cdp.evalRaw(`
      var f = document.querySelector('#tab-content [data-path="jobs.0.org"]');
      f.value = '测试修改公司';
      f.dispatchEvent(new Event('input', { bubbles: true })); true`);
    await sleep(900);
    await cdp.evalRaw(`document.getElementById('btn-save').click(); true`);
    await cdp.send('Page.reload');
    await waitReady(cdp);
    await sleep(700);
    const t17 = await cdp.evalJSON(`
      var ls = ${LS};
      var f = document.querySelector('#tab-content [data-path="jobs.0.org"]');
      return { field: f.value, stored: (ls.data && ls.data.jobs) ? ls.data.jobs[0].org : '' };`);
    record('T17 本地修改优先于启动数据', t17.field === '测试修改公司' && t17.stored === '测试修改公司', t17);

    // T22：右上角照片位（占位框、上传管线、移除）
    await cdp.evalRaw(`try { localStorage.clear(); } catch (e) {} true`);
    await cdp.send('Page.navigate', { url: pathToFileURL(WORKBENCH).href });
    await waitReady(cdp);
    await sleep(700);
    const t22a = await cdp.evalJSON(`return {
      slot: !!document.querySelector('#rbt-page .photo-slot.is-empty'),
      hint: (document.querySelector('#rbt-page .photo-slot .photo-hint') || {}).textContent || '',
      input: !!document.getElementById('file-photo'),
      accept: (document.getElementById('file-photo') || {}).accept || '',
      panelBtn: !!document.querySelector('[data-act="photo-upload"]'),
      pad: (function () { var cs = getComputedStyle(document.querySelector('#rbt-page header')); return cs.paddingRight; })()
    };`);
    await cdp.evalRaw(`
      (function () {
        var cv = document.createElement('canvas'); cv.width = 50; cv.height = 70;
        var cx = cv.getContext('2d'); cx.fillStyle = '#b03030'; cx.fillRect(0, 0, 50, 70);
        cv.toBlob(function (blob) {
          var f = new File([blob], 'photo.png', { type: 'image/png' });
          var dt = new DataTransfer(); dt.items.add(f);
          var input = document.getElementById('file-photo');
          input.files = dt.files;
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }, 'image/png');
      })(); true`);
    let t22b = null;
    for (let i = 0; i < 20; i++) {
      await sleep(250);
      t22b = await cdp.evalJSON(`
        var ls = ${LS};
        return {
          stored: !!((ls.data && ls.data.meta) ? ls.data.meta.photo : ''),
          img: !!document.querySelector('#rbt-page .photo-slot.has-photo img'),
          photoOn: document.getElementById('rbt-page').className.indexOf('photo-on') >= 0
        };`);
      if (t22b.stored && t22b.img) break;
    }
    await cdp.evalRaw(`window.confirm = function () { return true; }; var b = document.querySelector('[data-act="photo-remove"]'); if (b) b.click(); true`);
    await sleep(500);
    const t22c = await cdp.evalJSON(`
      var ls = ${LS};
      return {
        stored: !!((ls.data && ls.data.meta) ? ls.data.meta.photo : ''),
        emptyBack: !!document.querySelector('#rbt-page .photo-slot.is-empty'),
        photoOn: document.getElementById('rbt-page').className.indexOf('photo-on') >= 0
      };`);
    record('T22 照片位上传/移除', t22a.slot && t22a.hint.indexOf('点击上传照片') >= 0 && t22a.input && /image/.test(t22a.accept) && t22a.panelBtn && parseFloat(t22a.pad) > 100 && t22b && t22b.stored && t22b.img && t22b.photoOn && !t22c.stored && t22c.emptyBack && !t22c.photoOn, { t22a, t22b, t22c });

    // T23：固定章节名称直接编辑与同步
    await cdp.evalRaw(`window.confirm = function () { return true; }; document.getElementById('btn-reset').click(); true`);
    await sleep(700);
    await cdp.evalRaw(`
      var f = document.querySelector('#tab-content [data-path="sectionTitles.summary"]');
      f.value = '个人简介';
      f.dispatchEvent(new Event('input', { bubbles: true })); true`);
    await sleep(900);
    const t23a = await cdp.evalJSON(`
      var ls = ${LS};
      return {
        heading: (document.querySelector('#rbt-page section[data-section="summary"] h2.section-title') || {}).textContent || '',
        stored: (ls.data && ls.data.sectionTitles) ? ls.data.sectionTitles.summary : '',
        secList: document.getElementById('sty-sections').textContent.indexOf('个人简介') >= 0,
        dirty: !!ls.contentDirty
      };`);
    await cdp.evalRaw(`
      var f = document.querySelector('#tab-content [data-path="sectionTitles.jobs"]');
      f.value = '';
      f.dispatchEvent(new Event('input', { bubbles: true }));
      f.dispatchEvent(new Event('focusout', { bubbles: true })); true`);
    await sleep(400);
    const t23b = await cdp.evalJSON(`
      var ls = ${LS};
      return {
        heading: (document.querySelector('#rbt-page section[data-section="jobs"] h2.section-title') || {}).textContent || '',
        stored: (ls.data && ls.data.sectionTitles) ? ls.data.sectionTitles.jobs : '',
        field: (document.querySelector('#tab-content [data-path="sectionTitles.jobs"]') || {}).value || ''
      };`);
    await cdp.evalRaw(`document.getElementById('btn-save').click(); true`);
    await cdp.send('Page.reload');
    await waitReady(cdp);
    await sleep(700);
    const t23c = await cdp.evalJSON(`
      var ls = ${LS};
      return {
        heading: (document.querySelector('#rbt-page section[data-section="summary"] h2.section-title') || {}).textContent || '',
        stored: (ls.data && ls.data.sectionTitles) ? ls.data.sectionTitles.summary : ''
      };`);
    record('T23 章节名称编辑与恢复', t23a.heading === '个人简介' && t23a.stored === '个人简介' && t23a.secList && t23a.dirty === false && t23b.heading === '工作经历' && t23b.stored === '工作经历' && t23b.field === '工作经历' && t23c.heading === '个人简介' && t23c.stored === '个人简介', { t23a, t23b, t23c });

    // T24：交付状态修复（空白/阻断/示例模式/备份状态）
    await cdp.evalRaw(`try { localStorage.clear(); } catch (e) {} true`);
    await cdp.send('Page.navigate', { url: pathToFileURL(WORKBENCH).href });
    await waitReady(cdp);
    await sleep(700);
    const t24a = await cdp.evalJSON(`return {
      btn: document.getElementById('btn-print').textContent,
      status: document.getElementById('rbt-status').textContent,
      blankTask: document.getElementById('tab-check').textContent.indexOf('填写简历内容') >= 0,
      noMark: !document.getElementById('export-draft-mark')
    };`);
    for (const f of fs.readdirSync(DL)) { if (f.indexOf('简历数据-陈律明') === 0) { try { fs.unlinkSync(path.join(DL, f)); } catch {} } }
    const case2raw = JSON.parse(fs.readFileSync(FIXTURE2, 'utf8'));
    case2raw.metadata = case2raw.metadata || {};
    case2raw.metadata.blocking_issues = ['测试阻断：事实问题'];
    case2raw.metadata.sampleLoaded = false;
    const blockedFile = path.join(DL, 'blocked-test.json');
    fs.writeFileSync(blockedFile, JSON.stringify(case2raw, null, 2), 'utf8');
    const docB = await cdp.send('DOM.getDocument', { depth: 2 });
    const qB = await cdp.send('DOM.querySelector', { nodeId: docB.result.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: qB.result.nodeId, files: [blockedFile] });
    await sleep(1000);
    const t24b = await cdp.evalJSON(`return {
      btn: document.getElementById('btn-print').textContent,
      disabled: document.getElementById('btn-print').disabled,
      status: document.getElementById('rbt-status').textContent,
      blockedShown: document.getElementById('tab-check').textContent.indexOf('导出前建议处理') >= 0,
      doneShown: document.getElementById('tab-check').textContent.indexOf('已经检查完毕') >= 0
    };`);
    await cdp.evalRaw(`window.confirm = function () { return false; }; window.__printed = 0; window.__printTitle = ''; window.print = function () { window.__printed++; window.__printTitle = document.title; }; document.getElementById('btn-print').click(); true`);
    await sleep(300);
    const t24b2 = await cdp.evalJSON(`return { printed: window.__printed };`);
    await cdp.evalRaw(`window.confirm = function () { return true; }; document.getElementById('btn-print').click(); true`);
    await sleep(300);
    const t24b3 = await cdp.evalJSON(`return { printed: window.__printed, title: window.__printTitle, disabled: document.getElementById('btn-print').disabled };`);
    const t24b4 = await cdp.evalJSON(`var ls = ${LS}; return {
      noMark: !document.getElementById('export-draft-mark'),
      noLabel: !document.querySelector('#rbt-page .resume-draft-label'),
      prefStored: Object.prototype.hasOwnProperty.call(ls, 'draftMarkPreference'),
      blocking: (ls.blockingIssues || []).length
    };`);
    await cdp.evalRaw(`document.getElementById('btn-export-json').click(); true`);
    const bj = await waitFile('简历数据-陈律明.json');
    let bmeta = null;
    if (bj) bmeta = JSON.parse(fs.readFileSync(bj, 'utf8')).metadata;
    const compatRaw = JSON.parse(fs.readFileSync(FIXTURE2, 'utf8'));
    compatRaw.metadata = compatRaw.metadata || {};
    compatRaw.metadata.risk_flags = [];
    compatRaw.metadata.blocking_issues = ['旧风险：应被空 risk_flags 覆盖'];
    compatRaw.metadata.sampleLoaded = false;
    const compatFile = path.join(DL, 'compat-risk-test.json');
    fs.writeFileSync(compatFile, JSON.stringify(compatRaw, null, 2), 'utf8');
    const docB5 = await cdp.send('DOM.getDocument', { depth: 2 });
    const qB5 = await cdp.send('DOM.querySelector', { nodeId: docB5.result.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: qB5.result.nodeId, files: [compatFile] });
    await sleep(900);
    const t24b5 = await cdp.evalJSON(`var ls = ${LS}; return {
      risks: (ls.blockingIssues || []).length,
      status: document.getElementById('rbt-status').textContent,
      blockedCard: document.getElementById('tab-check').textContent.indexOf('导出前建议处理') >= 0
    };`);
    await cdp.evalRaw(`window.confirm = function () { return true; }; document.getElementById('btn-reset').click(); true`);
    await sleep(800);
    const t24c = await cdp.evalJSON(`
      var ls = ${LS};
      return {
        sample: !!ls.sampleLoaded,
        blocking: (ls.blockingIssues || []).length,
        btn: document.getElementById('btn-print').textContent,
        disabled: document.getElementById('btn-print').disabled,
        status: document.getElementById('rbt-status').textContent,
        sampleTask: document.getElementById('tab-check').textContent.indexOf('替换示例内容') >= 0,
        exitBtn: !!document.querySelector('.task-exit-sample'),
        markExists: !!document.getElementById('export-draft-mark')
      };`);
    await cdp.evalRaw(`window.__printed = 0; window.__titleAtPrint = ''; window.print = function () { window.__printed++; window.__titleAtPrint = document.title; }; document.getElementById('btn-print').click(); true`);
    await sleep(300);
    const t24c2 = await cdp.evalJSON(`return { printed: window.__printed, title: window.__titleAtPrint };`);
    await cdp.evalRaw(`document.querySelector('.task-exit-sample').click(); true`);
    await sleep(300);
    const t24d = await cdp.evalJSON(`
      var ns = document.querySelectorAll('#rbt-notice'); var n = ns.length ? ns[ns.length - 1] : null; var ls = ${LS};
      return { notice: n ? n.textContent : '', sample: !!ls.sampleLoaded };`);
    await cdp.evalRaw(`
      function setV(path, val) {
        var el = document.querySelector('#tab-content [data-path="' + path + '"]');
        el.value = val; el.dispatchEvent(new Event('input', { bubbles: true }));
      }
      setV('info.name', '测试退出');
      setV('info.phone', '13900001111');
      setV('info.email', 'zhang@personal.com');
      true`);
    await sleep(500);
    await cdp.evalRaw(`document.querySelector('.task-exit-sample').click(); true`);
    await sleep(600);
    const t24e = await cdp.evalJSON(`var ls = ${LS};
      return { sample: !!ls.sampleLoaded, btn: document.getElementById('btn-print').textContent, status: document.getElementById('rbt-status').textContent };`);
    await cdp.evalRaw(`document.querySelector('#tab-check .task-idmode[data-identity="anonymized"]').click(); true`);
    await sleep(350);
    await cdp.evalRaw(`document.querySelector('#tab-check .task-go[data-target="confirm"]').click(); true`);
    await sleep(350);
    await cdp.evalRaw(`
      document.getElementById('cf-facts').checked = true;
      document.getElementById('cf-privacy').checked = true;
      document.getElementById('cf-ok').click(); true`);
    await sleep(450);
    const t24f = await cdp.evalJSON(`return {
      btn: document.getElementById('btn-print').textContent,
      status: document.getElementById('rbt-status').textContent
    };`);
    await cdp.evalRaw(`window.confirm = function () { return true; }; document.getElementById('btn-reset').click(); true`);
    await sleep(700);
    for (const f of fs.readdirSync(DL)) { if (f.indexOf('简历数据-陈') === 0) { try { fs.unlinkSync(path.join(DL, f)); } catch {} } }
    await cdp.evalRaw(`document.getElementById('btn-export-json').click(); true`);
    const sj = await waitFile('简历数据-陈律明.json');
    let smeta = null;
    if (sj) smeta = JSON.parse(fs.readFileSync(sj, 'utf8')).metadata;
    const docC = await cdp.send('DOM.getDocument', { depth: 2 });
    const qC = await cdp.send('DOM.querySelector', { nodeId: docC.result.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: qC.result.nodeId, files: [sj] });
    await sleep(900);
    const t24g = await cdp.evalJSON(`var ls = ${LS};
      return { sample: !!ls.sampleLoaded, btn: document.getElementById('btn-print').textContent, markExists: !!document.getElementById('export-draft-mark') };`);
    record('T24 交付状态修复', t24a.btn === '导出 PDF' && t24a.status.indexOf('空白模板') >= 0 && t24a.blankTask && t24a.noMark &&
      t24b.btn === '导出 PDF' && t24b.disabled === false && t24b.blockedShown && !t24b.doneShown && t24b.status.indexOf('可导出个人核对稿') >= 0 &&
      t24b2.printed === 0 && t24b3.printed === 1 && t24b3.title === '陈律明-企业法务-简历' && t24b3.disabled === false &&
      t24b4.noMark === true && t24b4.noLabel === true && t24b4.prefStored === false && t24b4.blocking === 1 &&
      bmeta && bmeta.legacy_export_mode === 'blocked' && bmeta.blocked === true && !!bmeta.content_snapshot && bmeta.content_hash === undefined &&
      (bmeta.risk_flags || []).length === 1 && bmeta.origin === 'workbench_backup' && bmeta.review_status === 'not_reviewed' &&
      !Object.prototype.hasOwnProperty.call(bmeta, 'draft_mark_preference') && !Object.prototype.hasOwnProperty.call(bmeta, 'user_export_label') &&
      t24b5.risks === 0 && t24b5.status.indexOf('项建议检查') >= 0 && !t24b5.blockedCard &&
      t24c.sample === true && t24c.blocking === 0 && t24c.btn === '导出 PDF' && t24c.disabled === false && t24c.status.indexOf('示例内容') >= 0 && t24c.sampleTask && t24c.exitBtn && !t24c.markExists &&
      t24c2.printed === 1 && t24c2.title === '陈律明-企业法务-简历' &&
      t24d.notice.indexOf('仍是原始示例') >= 0 && t24d.sample === true &&
      t24e.sample === false && t24e.btn === '导出 PDF' && t24e.status.indexOf('项建议检查') >= 0 &&
      t24f.btn === '导出 PDF' && t24f.status.indexOf('没有工作台已记录的待办') >= 0 &&
      smeta && smeta.sampleLoaded === true && !Object.prototype.hasOwnProperty.call(smeta, 'draft_mark_preference') && !!smeta.content_snapshot && t24g.sample === true && t24g.btn === '导出 PDF' && !t24g.markExists,
      { t24a, t24b, t24b2, t24b3, t24b4, bmeta: bmeta && { mode: bmeta.legacy_export_mode, blocked: bmeta.blocked, snap: !!bmeta.content_snapshot, hasHash: Object.prototype.hasOwnProperty.call(bmeta, 'content_hash'), risk: bmeta.risk_flags, origin: bmeta.origin, review: bmeta.review_status, hasMarkPref: Object.prototype.hasOwnProperty.call(bmeta, 'draft_mark_preference'), hasLegacyLabel: Object.prototype.hasOwnProperty.call(bmeta, 'user_export_label') }, t24b5, t24c, t24c2, t24d, t24e, t24f, smeta: smeta && { sample: smeta.sampleLoaded, hasMarkPref: Object.prototype.hasOwnProperty.call(smeta, 'draft_mark_preference'), snap: !!smeta.content_snapshot }, t24g });

    // T25：空白判断只看可见的有效内容
    await cdp.evalRaw(`try { localStorage.clear(); } catch (e) {} true`);
    await cdp.send('Page.navigate', { url: pathToFileURL(WORKBENCH).href });
    await waitReady(cdp);
    await sleep(700);
    const t25a = await cdp.evalJSON(`return {
      status: document.getElementById('rbt-status').textContent,
      blankTask: document.getElementById('tab-check').textContent.indexOf('填写简历内容') >= 0
    };`);
    await cdp.evalRaw(`
      var f = document.querySelector('#tab-content [data-path="sectionTitles.summary"]');
      f.value = '个人简介'; f.dispatchEvent(new Event('input', { bubbles: true })); true`);
    await sleep(300);
    const t25b = await cdp.evalJSON(`return { status: document.getElementById('rbt-status').textContent };`);
    await cdp.evalRaw(`document.querySelector('[data-act="add-qual"]').click(); true`);
    await sleep(350);
    const t25c = await cdp.evalJSON(`return { status: document.getElementById('rbt-status').textContent };`);
    await cdp.evalRaw(`
      var ta = document.querySelector('#tab-content textarea[data-lines="quals"]');
      ta.value = '法律职业资格证书（A 证）'; ta.dispatchEvent(new Event('input', { bubbles: true })); true`);
    await sleep(450);
    const t25d = await cdp.evalJSON(`return { status: document.getElementById('rbt-status').textContent };`);
    await cdp.evalRaw(`
      var cb = document.querySelector('#sty-sections [data-secvis="4"]');
      cb.checked = false; cb.dispatchEvent(new Event('change', { bubbles: true })); true`);
    await sleep(450);
    const t25e = await cdp.evalJSON(`return { status: document.getElementById('rbt-status').textContent };`);
    await cdp.evalRaw(`
      var cb = document.querySelector('#sty-sections [data-secvis="4"]');
      cb.checked = true; cb.dispatchEvent(new Event('change', { bubbles: true })); true`);
    await sleep(450);
    const t25f = await cdp.evalJSON(`return { status: document.getElementById('rbt-status').textContent };`);
    record('T25 空白判断只看可见内容', t25a.status.indexOf('空白模板') >= 0 && t25a.blankTask &&
      t25b.status.indexOf('空白模板') >= 0 &&
      t25c.status.indexOf('空白模板') >= 0 &&
      t25d.status.indexOf('空白模板') < 0 &&
      t25e.status.indexOf('空白模板') >= 0 &&
      t25f.status.indexOf('空白模板') < 0, { t25a, t25b, t25c, t25d, t25e, t25f });

    // T26：空白判断边界与备份偏好语义（数据注入）
    await cdp.evalRaw(`try { localStorage.clear(); } catch (e) {} true`);
    await cdp.send('Page.navigate', { url: pathToFileURL(WORKBENCH).href });
    await waitReady(cdp);
    await sleep(700);
    await cdp.evalRaw(`document.getElementById('btn-save').click(); true`);
    await sleep(300);
    async function lsMutate(code) {
      await cdp.evalRaw(`
        (function () {
          var key = null;
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k && k.indexOf('rbtool:') === 0) { key = k; break; }
          }
          if (!key) return;
          var w = window.__rbtToOldPayload(JSON.parse(localStorage.getItem(key)));
          var d = w.data;
          ${code}
          localStorage.setItem(key, JSON.stringify(w));
        })(); true`);
      await cdp.send('Page.reload');
      await waitReady(cdp);
      await sleep(600);
    }
    const isBlank = async () => await cdp.evalJSON(`return document.getElementById('rbt-status').textContent.indexOf('空白模板') >= 0;`);
    const t26 = { blank: await isBlank() };
    await lsMutate(`d.info.name = ''; d.info.intent = ''; d.info.phone = '138-0000-0000'; d.info.email = ''; d.info.city = ''; d.info.extra = []; d.meta.photo = ''; d.summary = ''; d.jobs = []; d.projects = []; d.edu = []; d.quals = []; d.customs = [];`);
    t26.onlySampleContact = await isBlank();
    await lsMutate(`d.projects = [{ name: '模拟项目', bg: '', role: '', actions: '', result: '' }]; d.sections.forEach(function (s) { if (s.key === 'projects') s.visible = true; });`);
    t26.projectVisible = await isBlank();
    await lsMutate(`d.sections.forEach(function (s) { if (s.key === 'projects') s.visible = false; });`);
    t26.projectHidden = await isBlank();
    await lsMutate(`d.customs = [{ id: 'c999', title: '附录', items: ['合成条目'] }]; d.sections.push({ key: 'c999', visible: true });`);
    t26.customVisible = await isBlank();
    await lsMutate(`d.customs[0].items = ['点击输入内容'];`);
    t26.customPlaceholder = await isBlank();
    await lsMutate(`d.summary = '测试概述'; d.sections = d.sections.filter(function (s) { return s.key !== 'summary'; });`);
    t26.summaryNoEntry = await isBlank();
    await lsMutate(`d.sections.unshift({ key: 'summary', visible: true });`);
    t26.summaryVisible = await isBlank();
    for (const f of fs.readdirSync(DL)) { if (f.indexOf('简历数据-未命名') === 0) { try { fs.unlinkSync(path.join(DL, f)); } catch {} } }
    await cdp.evalRaw(`document.getElementById('btn-export-json').click(); true`);
    const nf = await waitFile('简历数据-未命名.json');
    let nmeta = null;
    if (nf) nmeta = JSON.parse(fs.readFileSync(nf, 'utf8')).metadata;
    await lsMutate(`d.meta.hideHeader = true; d.info.name = '测试样稿'; d.info.phone = '138-0000-0000'; d.info.email = '';`);
    const t26hide = await cdp.evalJSON(`return {
      panel: document.getElementById('tab-check').textContent,
      status: document.getElementById('rbt-status').textContent
    };`);
    t26.hideHeaderPanel = t26hide.panel;
    t26.hideHeaderStatus = t26hide.status;
    record('T26 空白判断边界与备份偏好', t26.blank === true && t26.onlySampleContact === true && t26.projectVisible === false &&
      t26.projectHidden === true && t26.customVisible === false && t26.customPlaceholder === true &&
      t26.summaryNoEntry === true && t26.summaryVisible === false &&
      t26.hideHeaderPanel.indexOf('补全个人信息') < 0 && t26.hideHeaderPanel.indexOf('联系电话') < 0 &&
      t26.hideHeaderPanel.indexOf('邮箱') < 0 && t26.hideHeaderStatus.indexOf('空白模板') < 0 &&
      nmeta && !Object.prototype.hasOwnProperty.call(nmeta, 'draft_mark_preference'), { t26: { blank: t26.blank, onlySampleContact: t26.onlySampleContact, projectVisible: t26.projectVisible, projectHidden: t26.projectHidden, customVisible: t26.customVisible, customPlaceholder: t26.customPlaceholder, summaryNoEntry: t26.summaryNoEntry, summaryVisible: t26.summaryVisible, hideHeaderStatus: t26.hideHeaderStatus }, nmeta: nmeta && { hasMarkPref: Object.prototype.hasOwnProperty.call(nmeta, 'draft_mark_preference') } });
    // T27：整理成一页只调整样式，不改内容与风险记录
    await cdp.evalRaw(`try { localStorage.clear(); } catch (e) {} true`);
    await cdp.send('Page.navigate', { url: pathToFileURL(WORKBENCH).href });
    await waitReady(cdp);
    await sleep(700);
    const doc27 = await cdp.send('DOM.getDocument', { depth: 2 });
    const q27 = await cdp.send('DOM.querySelector', { nodeId: doc27.result.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: q27.result.nodeId, files: [FIXTURE] });
    await sleep(1000);
    await cdp.evalRaw(`
      var t = document.querySelector('#tab-content [data-path="summary"]');
      t.value = new Array(260).fill('用于测试超页门控的较长内容，检查导出限制是否生效。').join('\\n');
      t.dispatchEvent(new Event('input', { bubbles: true })); true`);
    await sleep(900);
    await cdp.evalRaw(`document.getElementById('btn-save').click(); true`);
    await cdp.evalRaw(`
      (function () {
        var key = null;
        for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('rbtool:') === 0) { key = k; break; } }
        if (!key) return;
        var w = window.__rbtToOldPayload(JSON.parse(localStorage.getItem(key)));
        w.blockingIssues = ['测试风险：整理操作不得清空']; localStorage.setItem(key, JSON.stringify(w));
      })(); true`);
    await cdp.send('Page.reload');
    await waitReady(cdp);
    await sleep(700);
    const t27grab = `(function () {
      var w = window.__rbtState ? window.__rbtState() : null;
      if (!w) {
        var key = null;
        for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('rbtool:') === 0) { key = k; break; } }
        w = JSON.parse(localStorage.getItem(key));
      }
      var ns = document.querySelectorAll('#rbt-notice'); var n = ns.length ? ns[ns.length - 1] : null;
      return {
        content: JSON.stringify(w.data),
        risk: JSON.stringify(w.blockingIssues),
        pages: document.getElementById('rbt-pages').textContent,
        notice: n ? n.textContent : '',
        status: document.getElementById('rbt-status').textContent,
        fontStep: w.style.fontSizeStep || '',
        fontScale: w.style.fontScale
      };
    })()`;
    const t27before = await cdp.evalJSON(`return ${t27grab};`);
    await cdp.evalRaw(`document.getElementById('btn-autofit').click(); true`);
    await sleep(900);
    const t27after = await cdp.evalJSON(`return ${t27grab};`);
    record('T27 整理成一页仅动样式', t27before.content === t27after.content && t27before.risk === t27after.risk &&
      t27after.risk.indexOf('测试风险') >= 0 && t27after.status.indexOf('可导出个人核对稿') >= 0 &&
      t27after.fontStep === 'small' && t27after.notice.indexOf('裁切') >= 0,
      { before: { pages: t27before.pages, status: t27before.status }, after: { pages: t27after.pages, notice: t27after.notice, status: t27after.status, fontStep: t27after.fontStep } });
    // T28-T32：按 tdd 的工作台 seam 补功能测试（配色用法、持久化、打印底色、两栏骨架、版式配方）
    await cdp.evalRaw(`try { localStorage.clear(); } catch (e) {} true`);
    await cdp.send('Page.navigate', { url: pathToFileURL(WORKBENCH).href });
    await waitReady(cdp);
    await sleep(700);
    const docT = await cdp.send('DOM.getDocument', { depth: 2 });
    const qT = await cdp.send('DOM.querySelector', { nodeId: docT.result.root.nodeId, selector: '#file-import' });
    await cdp.send('DOM.setFileInputFiles', { nodeId: qT.result.nodeId, files: [FIXTURE] });
    await sleep(1000);
    await cdp.evalRaw(`document.getElementById('tabbtn-style').click(); true`);
    await sleep(400);

    const styleProbe = `(function () {
      var pg = document.getElementById('rbt-page');
      var h = document.querySelector('#rbt-page h2.section-title');
      var cs = h ? getComputedStyle(h) : null;
      return { cls: pg.className, bg: cs ? cs.backgroundColor : '', shadow: cs ? cs.boxShadow : '', select: document.getElementById('sty-color-mode').value };
    })()`;
    await cdp.evalRaw(`var s = document.getElementById('sty-color-mode'); s.value = 'block'; s.dispatchEvent(new Event('change', { bubbles: true })); true`);
    await sleep(600);
    const t28block = await cdp.evalJSON(`return ${styleProbe};`);
    await cdp.evalRaw(`var s = document.getElementById('sty-color-mode'); s.value = 'line'; s.dispatchEvent(new Event('change', { bubbles: true })); true`);
    await sleep(600);
    const t28line = await cdp.evalJSON(`return ${styleProbe};`);
    await cdp.evalRaw(`document.getElementById('btn-save').click(); true`);
    record('T28 配色用法切换', t28block.cls.indexOf('cm-block') >= 0 && t28block.bg !== 'rgba(0, 0, 0, 0)' && t28block.shadow !== 'none' &&
      t28line.cls.indexOf('cm-block') < 0 && (t28line.cls.indexOf('cm-line') >= 0) &&
      (t28line.bg === 'rgba(0, 0, 0, 0)' || t28line.bg === 'transparent') && (t28line.shadow === 'none' || !t28line.shadow),
      { block: { cls: t28block.cls, bg: t28block.bg }, line: { cls: t28line.cls, bg: t28line.bg } });

    await cdp.send('Page.reload');
    await waitReady(cdp);
    await sleep(700);
    const t29 = await cdp.evalJSON(`return { value: document.getElementById('sty-color-mode').value, cls: document.getElementById('rbt-page').className };`);
    record('T29 配色用法持久化', t29.value === 'line' && t29.cls.indexOf('cm-line') >= 0 && t29.cls.indexOf('cm-block') < 0, t29);

    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    await sleep(300);
    const t30 = await cdp.evalJSON(`return {
      html: getComputedStyle(document.documentElement).backgroundColor,
      body: getComputedStyle(document.body).backgroundColor,
      stage: getComputedStyle(document.getElementById('rbt-stage-wrap')).backgroundColor,
      previewbar: getComputedStyle(document.getElementById('rbt-previewbar')).display,
      panel: getComputedStyle(document.getElementById('rbt-panel')).display,
      topbar: getComputedStyle(document.getElementById('rbt-topbar')).display
    };`);
    await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });
    const white = (v) => v === 'rgb(255, 255, 255)' || v === 'rgba(255, 255, 255, 1)';
    record('T30 打印底色与界面隐藏', white(t30.html) && white(t30.body) && white(t30.stage) &&
      t30.previewbar === 'none' && t30.panel === 'none' && t30.topbar === 'none', t30);

    const t31 = await cdp.evalJSON(`return {
      rail: !!document.getElementById('rbt-rail'),
      tabs: document.querySelectorAll('.rbt-tabs button').length,
      previewbar: !!document.getElementById('rbt-previewbar'),
      pagesInBar: !!document.querySelector('#rbt-previewbar #rbt-pages'),
      styleHidden: document.getElementById('tab-style').hidden
    };`);
    await cdp.evalRaw(`document.getElementById('pv-style').click(); true`);
    await sleep(300);
    const t31b = await cdp.evalJSON(`return { styleHidden: document.getElementById('tab-style').hidden, styleOn: document.getElementById('tabbtn-style').classList.contains('on') };`);
    record('T31 两栏骨架与预览工具栏', t31.rail === false && t31.tabs === 3 && t31.previewbar === true && t31.pagesInBar === true &&
      t31.styleHidden === true && t31b.styleHidden === false && t31b.styleOn === true, { initial: t31, after: t31b });

    const t32 = await cdp.evalJSON(`return {
      count: document.querySelectorAll('[data-layout-preset]').length,
      ids: Array.from(document.querySelectorAll('[data-layout-preset]')).map(function (el) { return el.getAttribute('data-layout-preset'); }),
      previews: Array.from(document.querySelectorAll('[data-layout-preset] .layout-preview')).filter(function (el) { return el.querySelectorAll('i').length > 0; }).length,
      template: document.getElementById('rbt-page').getAttribute('data-template')
    };`);
    const t32pre = await cdp.evalJSON(`return { cls: document.getElementById('rbt-page').className, layout: (${LS}.style || {}).layoutPresetId };`);
    await cdp.evalRaw(`document.querySelector('[data-layout-preset="minimal-space"]').click(); true`);
    await sleep(500);
    const t32p = await cdp.evalJSON(`return {
      open: !document.getElementById('rbt-template-dialog').hidden,
      preview: !!document.querySelector('#tpl-preview-stage #rbt-page-preview'),
      title: document.getElementById('tpl-title').textContent,
      originalCls: document.getElementById('rbt-page').className,
      layout: (${LS}.style || {}).layoutPresetId
    };`);
    await cdp.evalRaw(`document.getElementById('tpl-apply').click(); true`);
    await sleep(600);
    const t32b = await cdp.evalJSON(`return {
      cls: document.getElementById('rbt-page').className,
      template: document.getElementById('rbt-page').getAttribute('data-template')
    };`);
    record('T32 版式配方数据化', t32.count === 6 && new Set(t32.ids).size === 6 && t32.previews === 6 &&
      t32.ids.indexOf(t32.template) >= 0 && t32p.open && t32p.preview && t32p.originalCls === t32pre.cls && t32p.layout === t32pre.layout && t32b.cls.indexOf('layout-minimal-space') >= 0 && t32b.template === 'minimal-space',
      { initial: t32, preview: t32p, after: t32b });

    const fontSize = `parseFloat(getComputedStyle(document.getElementById('rbt-page')).fontSize)`;
    await cdp.evalRaw(`var s = document.getElementById('sty-font-size'); s.value = 'normal'; s.dispatchEvent(new Event('change', { bubbles: true })); true`);
    await sleep(300);
    const t33n = await cdp.evalJSON(`return { value: document.getElementById('sty-font-size').value, body: ${fontSize} };`);
    await cdp.evalRaw(`var s = document.getElementById('sty-font-size'); s.value = 'large'; s.dispatchEvent(new Event('change', { bubbles: true })); true`);
    await sleep(300);
    const t33l = await cdp.evalJSON(`return { value: document.getElementById('sty-font-size').value, body: ${fontSize} };`);
    await cdp.evalRaw(`var s = document.getElementById('sty-font-size'); s.value = 'small'; s.dispatchEvent(new Event('change', { bubbles: true })); true`);
    await sleep(300);
    const t33s = await cdp.evalJSON(`return { value: document.getElementById('sty-font-size').value, body: ${fontSize} };`);
    await cdp.evalRaw(`document.getElementById('btn-save').click(); true`);
    await cdp.send('Page.reload');
    await waitReady(cdp);
    await sleep(700);
    const t33p = await cdp.evalJSON(`return { value: document.getElementById('sty-font-size').value, body: ${fontSize} };`);
    record('T33 字号三档与持久化', t33l.body > t33n.body && t33n.body > t33s.body &&
      t33l.value === 'large' && t33s.value === 'small' && t33p.value === 'small' && t33p.body === t33s.body,
      { normal: t33n, large: t33l, small: t33s, persisted: t33p });

    await cdp.evalRaw(`window.confirm = function () { return true; }; document.getElementById('btn-reset').click(); true`);
    await sleep(800);
    const t34 = await cdp.evalJSON(`return {
      project: !!document.querySelector('#rbt-page section[data-section="projects"]'),
      items: document.querySelectorAll('#rbt-page section[data-section="projects"] .entry').length,
      label: document.getElementById('rbt-pages').textContent,
      overflow: document.getElementById('rbt-pages').classList.contains('over'),
      height: document.getElementById('rbt-page').offsetHeight,
      pagePx: 297 * 96 / 25.4,
      hideButton: !!document.querySelector('#tab-content [data-sec="projects"] .sec-vis')
    };`);
    await cdp.evalRaw(`(function () {
      var key = null;
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('rbtool:') === 0) { key = k; break; } }
      if (!key) return false;
      var w = window.__rbtToOldPayload(JSON.parse(localStorage.getItem(key)));
      w.sampleLoaded = true;
      w.data.meta = w.data.meta || {};
      w.data.meta.sampleProjectMigrated = false;
      var sec = w.data.sections.find(function (s) { return s.key === 'projects'; });
      if (sec) sec.visible = false;
      w.data.projects = [{
        name: '集团采购合同体系标准化项目', date: '2024',
        bg: '集团 6 大业务线采购场景各异，合同模板缺失、审查尺度不一。',
        role: '项目负责人',
        actions: '梳理 6 大业务线采购场景，输出 23 套标准合同模板及配套审查指引；\\n推动模板库在 OA 审批流中上线并培训业务部门。',
        result: '合同审批平均耗时下降 35%，重大条款遗漏投诉归零。'
      }];
      localStorage.setItem(key, JSON.stringify(w));
      return true;
    })(); true`);
    await cdp.send('Page.reload');
    await waitReady(cdp);
    await sleep(800);
    const t34m = await cdp.evalJSON(`return {
      project: !!document.querySelector('#rbt-page section[data-section="projects"]'),
      action: document.querySelector('#rbt-page section[data-section="projects"] .entry li') ? document.querySelector('#rbt-page section[data-section="projects"] .entry li').textContent : '',
      label: document.getElementById('rbt-pages').textContent,
      overflow: document.getElementById('rbt-pages').classList.contains('over')
    };`);
    record('T34 示例代表项目显示与迁移', t34.project && t34.items === 1 && t34.label.includes('约一页') && !t34.overflow && !t34.hideButton &&
      t34m.project && t34m.action.indexOf('23 套模板') >= 0 && t34m.action.indexOf('推动模板库') < 0 &&
      t34m.label.includes('约一页') && !t34m.overflow,
      { fresh: t34, migrated: t34m });

    const unloadProbe = `(function () {
      var e = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(e);
      return { prevented: e.defaultPrevented, ret: e.returnValue };
    })()`;
    const t35clean = await cdp.evalJSON(`return ${unloadProbe};`);
    await cdp.evalRaw(`window.__rbtSkipUnloadPersist = false; var t = document.querySelector('#tab-content [data-path="summary"]'); t.value += ' 退出确认测试'; t.dispatchEvent(new Event('input', { bubbles: true })); true`);
    await sleep(700);
    const t35dirty = await cdp.evalJSON(`return ${unloadProbe};`);
    const t35draft = await cdp.evalJSON(`var ls = ${LS}; return (ls.data && ls.data.summary) || '';`);
    await cdp.evalRaw(`document.getElementById('btn-save').click(); true`);
    await sleep(300);
    const t35saved = await cdp.evalJSON(`return ${unloadProbe};`);
    record('T35 关闭自动落盘与保存', t35clean.prevented === false && t35dirty.prevented === false &&
      t35draft.indexOf('退出确认测试') >= 0 && t35saved.prevented === false,
      { clean: t35clean, dirty: t35dirty, draft: t35draft.slice(-20), saved: t35saved });
    await cdp.evalRaw(`window.__rbtSkipUnloadPersist = true; true`);

    await cdp.evalRaw(`document.getElementById('btn-exit').click(); true`);
    await sleep(300);
    const t36 = await cdp.evalJSON(`return {
      open: !document.getElementById('rbt-exit-dialog').hidden,
      hiddenButton: getComputedStyle(document.getElementById('btn-exit')).display === 'none',
      buttons: Array.from(document.querySelectorAll('#rbt-exit-dialog button')).map(function (b) { return b.textContent.trim(); }),
      message: document.getElementById('exit-message').textContent
    };`);
    await cdp.evalRaw(`document.getElementById('exit-cancel').click(); true`);
    await sleep(200);
    const t36b = await cdp.evalJSON(`return { closed: document.getElementById('rbt-exit-dialog').hidden };`);
    record('T36 页面内三选一退出', t36.open && !t36.hiddenButton && t36.buttons.length === 3 && t36.buttons[0].indexOf('保存') >= 0 &&
      t36.buttons[1].indexOf('不保存') >= 0 && t36.buttons[2] === '取消' && t36b.closed, { open: t36, after: t36b });

    await cdp.evalRaw(`window.confirm = function () { return true; }; document.getElementById('btn-reset').click(); true`);
    await sleep(700);
    await cdp.evalRaw(`document.querySelector('[data-act="del-sec"][data-key="projects"]').click(); true`);
    await sleep(500);
    const t37a = await cdp.evalJSON(`return {
      preview: !!document.querySelector('#rbt-page section[data-section="projects"]'),
      card: !!document.querySelector('#tab-content [data-sec="projects"]'),
      addBack: !!document.querySelector('[data-act="add-sec"][data-key="projects"]')
    };`);
    await cdp.evalRaw(`document.querySelector('[data-act="add-sec"][data-key="projects"]').click(); true`);
    await sleep(500);
    const t37b = await cdp.evalJSON(`return {
      preview: !!document.querySelector('#rbt-page section[data-section="projects"]'),
      card: !!document.querySelector('#tab-content [data-sec="projects"]')
    };`);
    record('T37 删除/恢复固定模块', !t37a.preview && !t37a.card && t37a.addBack && t37b.preview && t37b.card, { removed: t37a, restored: t37b });

    await cdp.evalRaw(`window.confirm = function () { return true; }; document.getElementById('btn-reset').click(); true`);
    await sleep(700);
    const t38a = await cdp.evalJSON(`return {
      open: !document.body.classList.contains('panel-collapsed'),
      panel: getComputedStyle(document.getElementById('rbt-panel')).display,
      text: document.getElementById('btn-panel-collapse').textContent.trim()
    };`);
    await cdp.evalRaw(`document.getElementById('btn-panel-collapse').click(); true`);
    await sleep(300);
    const t38b = await cdp.evalJSON(`return {
      collapsed: document.body.classList.contains('panel-collapsed'),
      panel: getComputedStyle(document.getElementById('rbt-panel')).display,
      aria: document.getElementById('btn-panel-collapse').getAttribute('aria-expanded'),
      text: document.getElementById('btn-panel-collapse').textContent.trim()
    };`);
    await cdp.evalRaw(`document.getElementById('btn-panel-collapse').click(); true`);
    await sleep(300);
    record('T38 左侧面板折叠', t38a.open && t38a.panel !== 'none' && t38a.text === '收起侧栏' && t38b.collapsed && t38b.panel === 'none' && t38b.aria === 'false' && t38b.text === '展开侧栏', { before: t38a, after: t38b });

    const t39 = await cdp.evalJSON(`return {
      navCount: document.querySelectorAll('#rbt-sec-nav button').length,
      topbarHasDirect: !!document.querySelector('#rbt-topbar #btn-direct'),
      topbarHasAdvice: !!document.querySelector('#rbt-topbar #btn-advice'),
      topbarHasAutofit: !!document.querySelector('#rbt-topbar #btn-autofit'),
      topbarHasData: !!document.querySelector('#rbt-topbar #btn-export-json'),
      projectFolded: document.querySelector('#tab-content [data-sec="projects"]').classList.contains('folded')
    };`);
    await cdp.evalRaw(`document.querySelector('#rbt-sec-nav button[data-key="projects"]').click(); true`);
    await sleep(400);
    const t39b = await cdp.evalJSON(`return {
      projectFolded: document.querySelector('#tab-content [data-sec="projects"]').classList.contains('folded'),
      summaryFolded: document.querySelector('#tab-content [data-sec="summary"]').classList.contains('folded'),
      active: document.querySelector('#rbt-sec-nav button.on') ? document.querySelector('#rbt-sec-nav button.on').getAttribute('data-key') : ''
    };`);
    record('T39 章节导航与手风琴', t39.navCount >= 5 && !t39.topbarHasDirect && !t39.topbarHasAdvice && t39.topbarHasAutofit && t39.topbarHasData && t39.projectFolded && !t39b.projectFolded && t39b.summaryFolded && t39b.active === 'projects', { initial: t39, after: t39b });

    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 768, deviceScaleFactor: 1, mobile: false });
    await sleep(400);
    const t40 = await cdp.evalJSON(`return {
      width: window.innerWidth,
      direction: getComputedStyle(document.getElementById('rbt-main')).flexDirection,
      panel: document.getElementById('rbt-panel').getBoundingClientRect().toJSON(),
      stage: document.getElementById('rbt-stage-wrap').getBoundingClientRect().toJSON()
    };`);
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 700, deviceScaleFactor: 1, mobile: false });
    await sleep(400);
    const t40b = await cdp.evalJSON(`return {
      width: window.innerWidth,
      direction: getComputedStyle(document.getElementById('rbt-main')).flexDirection,
      panel: document.getElementById('rbt-panel').getBoundingClientRect().toJSON(),
      stage: document.getElementById('rbt-stage-wrap').getBoundingClientRect().toJSON()
    };`);
    record('T40 中等窗口保持双栏', t40.width === 1024 && t40.direction === 'row' && t40.panel.right <= t40.stage.left + 2 && t40.stage.width > 300 &&
      t40b.width === 800 && t40b.direction === 'row' && t40b.panel.right <= t40b.stage.left + 2 && t40b.stage.width > 300, { w1024: t40, w800: t40b });
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 1600, deviceScaleFactor: 1, mobile: false });

    // T41：v3 导出契约（content/layout 分离）与回导
    for (const f of fs.readdirSync(DL)) { if (f.indexOf('简历数据-') === 0) { try { fs.unlinkSync(path.join(DL, f)); } catch {} } }
    const before41 = new Set(fs.readdirSync(DL));
    await cdp.evalRaw(`document.getElementById('btn-export-json').click(); true`);
    await sleep(900);
    const created41 = fs.readdirSync(DL).filter(function (f) { return f.indexOf('简历数据-') === 0 && !before41.has(f); });
    let v3 = null;
    if (created41.length) v3 = JSON.parse(fs.readFileSync(path.join(DL, created41[0]), 'utf8'));
    const v3ok = !!(v3 && v3.schema === 'resume-workbench/v3' && v3.content && v3.layout && !v3.data &&
      Array.isArray(v3.layout.sections.order) && v3.layout.sections.order.indexOf('jobs') >= 0 &&
      v3.layout.sections.aliases && v3.content.info && Array.isArray(v3.content.jobs));
    let t41 = null;
    if (created41.length) {
      const doc41 = await cdp.send('DOM.getDocument', { depth: 2 });
      const q41 = await cdp.send('DOM.querySelector', { nodeId: doc41.result.root.nodeId, selector: '#file-import' });
      await cdp.send('DOM.setFileInputFiles', { nodeId: q41.result.nodeId, files: [path.join(DL, created41[0])] });
      await sleep(1000);
      t41 = await cdp.evalJSON(`var ls = ${LS}; return { name: (ls.data && ls.data.info) ? ls.data.info.name : '', order: (ls.data && ls.data.sections) ? ls.data.sections.map(function (s) { return s.key; }) : [], template: ls.style ? ls.style.layoutPresetId : '' };`);
    }
    record('T41 v3 导出与回导', v3ok && !!t41 && !!t41.name && t41.order.indexOf('jobs') >= 0 && !!t41.template,
      { v3: v3 && { schema: v3.schema, order: v3.layout.sections.order, aliasJobs: v3.layout.sections.aliases.jobs }, t41 });
    // T42：ATS 纯文本视图
    await cdp.evalRaw(`document.getElementById('btn-ats').click(); true`);
    await sleep(300);
    const t42 = await cdp.evalJSON(`return {
      open: !document.getElementById('rbt-ats-dialog').hidden,
      text: document.getElementById('ats-text').textContent,
      copy: !!document.getElementById('ats-copy')
    };`);
    await cdp.evalRaw(`document.getElementById('ats-close').click(); true`);
    record('T42 ATS 纯文本视图', t42.open && t42.copy && t42.text.indexOf('陈 律 明') >= 0 &&
      t42.text.indexOf('工作经历') >= 0 && t42.text.indexOf('某科技') >= 0,
      { chars: t42.text.length, head: t42.text.slice(0, 80) });

  } catch (err) {
    record('EXCEPTION', false, String(err && err.message || err));
  } finally {
    if (cdp) cdp.close();
    child.kill();
  }
  const failed = results.filter((r) => !r.pass).length;
  console.log(`\nSUMMARY: ${results.length - failed}/${results.length} passed`);
  process.exit(failed ? 1 : 0);
}
main();
