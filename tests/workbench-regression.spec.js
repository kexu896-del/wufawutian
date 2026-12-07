// 简历工作台回归（Playwright 版）。
// 依赖：@playwright/test；运行前设置 WORKBENCH_HTML 指向当前完整 HTML。
// 无 Playwright 环境时，同名场景由 tests/wb-validate-v2.mjs（T24–T26）覆盖执行。
const { test, expect } = require('@playwright/test');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');

const html = process.env.WORKBENCH_HTML;
if (!html || !fs.existsSync(html)) {
  throw new Error('Set WORKBENCH_HTML to the current 简历工作台.html');
}
const url = pathToFileURL(path.resolve(html)).href;

async function openClean(page) {
  await page.goto(url);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator('#btn-print')).toBeVisible();
  await page.locator('#btn-save').click(); // 空白首次启动不一定自动写入本地存档
}
async function workspace(page) {
  return page.evaluate(() => {
    const k = Object.keys(localStorage).find(x => x.startsWith('rbtool:'));
    if (!k) throw new Error('workspace not saved');
    return { key: k, value: JSON.parse(localStorage.getItem(k)) };
  });
}
async function setData(page, change) {
  const w = await workspace(page);
  change(w.value.data);
  await page.evaluate(({key, value}) => localStorage.setItem(key, JSON.stringify(value)), w);
  await page.reload();
}
function emptyData(d) {
  d.info = { name:'', intent:'', phone:'', email:'', city:'', extra:[] };
  d.meta = { ...(d.meta || {}), hideHeader:true, photo:'' };
  d.summary=''; d.jobs=[]; d.projects=[]; d.edu=[]; d.quals=[]; d.customs=[];
  d.sections = [
    {key:'summary',visible:true},{key:'jobs',visible:true},
    {key:'projects',visible:true},{key:'edu',visible:true},
    {key:'quals',visible:true}
  ];
}
async function blankTask(page) {
  await page.locator('#tabbtn-check').click();
  return page.locator('#tab-check').getByText('填写简历内容', {exact:true});
}

test('工作台无样稿标记开关；导出元数据不含标记偏好', async ({page}) => {
  await openClean(page);
  await expect(page.locator('#export-draft-mark')).toHaveCount(0);
  await expect(page.locator('#rbt-page .resume-draft-label')).toHaveCount(0);
  const w = await workspace(page);
  expect(w.value).not.toHaveProperty('draftMarkPreference');
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#btn-export-json').click();
  const download = await downloadPromise;
  const content = JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  expect(content.metadata).not.toHaveProperty('draft_mark_preference');
  expect(content.metadata.origin).toBe('workbench_backup');
  expect(content.metadata.risk_flags).toEqual([]);
});

test('空白判定覆盖项目、资格、自定义章节及隐藏内容', async ({page}) => {
  await openClean(page);
  await setData(page, d => emptyData(d));
  await expect(await blankTask(page)).toBeVisible();
  await setData(page, d => { emptyData(d); d.projects=[{name:'模拟项目',bg:'',role:'',actions:'',result:''}]; });
  await expect(await blankTask(page)).toHaveCount(0);
  await setData(page, d => { emptyData(d); d.quals=['示例证书']; });
  await expect(await blankTask(page)).toHaveCount(0);
  await setData(page, d => {
    emptyData(d); d.customs=[{id:'c999',title:'附录',items:['合成条目']}];
    d.sections.push({key:'c999',visible:true});
  });
  await expect(await blankTask(page)).toHaveCount(0);
  await setData(page, d => {
    emptyData(d); d.projects=[{name:'模拟项目',bg:'',role:'',actions:'',result:''}];
    d.sections.find(s=>s.key==='projects').visible=false;
  });
  await expect(await blankTask(page)).toBeVisible();
  await setData(page, d => { emptyData(d); d.quals=['点击输入内容']; });
  await expect(await blankTask(page)).toBeVisible();
});

test('示例重置不继承旧状态；风险不禁用导出', async ({page}) => {
  await openClean(page);
  page.once('dialog', d => d.accept());
  await page.locator('#btn-reset').click();
  await expect(page.locator('#export-draft-mark')).toHaveCount(0);
  const w = await workspace(page);
  w.value.blockingIssues=['合成风险提示'];
  await page.evaluate(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),w);
  await page.reload();
  await expect(page.locator('#btn-print')).toBeEnabled();
});
