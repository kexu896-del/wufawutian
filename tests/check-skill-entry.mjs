import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skillPath = path.join(root, 'SKILL.md');
const text = fs.readFileSync(skillPath, 'utf8');
const lines = text.split(/\r?\n/);
const errors = [];

// 1) 入口必需小节
const required = ['## 触发条件', '## 工作流路由', '## 硬边界', '## 输出契约', '## 按需加载'];
for (const heading of required) {
  if (!lines.includes(heading)) errors.push(`missing section: ${heading}`);
}

// 2) 长度上限与重复小节守卫
if (lines.length > 150) errors.push(`entry is ${lines.length} lines; limit is 150`);
if (text.match(/^## 8\. 工作流索引/m)) errors.push('duplicate workflow index still present');
if (text.match(/^## 5\. 总体路由/m)) errors.push('duplicate routing section still present');
if (text.match(/^## 先查意图/m)) errors.push('duplicate intent map still present; router is the single source');

// 3) 路由覆盖：每个 workflows/*.md 都必须出现在路由表，反向也不得指向不存在的文件
const router = text.split('## 工作流路由')[1]?.split('## 硬边界')[0] || '';
const routed = new Set([...router.matchAll(/\]\((workflows\/[^)]+\.md)\)/g)].map((m) => m[1]));
const wfDir = path.join(root, 'workflows');
const wfFiles = fs.existsSync(wfDir)
  ? fs.readdirSync(wfDir).filter((n) => n.endsWith('.md')).map((n) => `workflows/${n}`)
  : [];
for (const rel of wfFiles) {
  if (!routed.has(rel)) errors.push(`workflow not routed: ${rel}`);
}
for (const rel of routed) {
  if (!wfFiles.includes(rel)) errors.push(`route points to missing workflow: ${rel}`);
}

// 4) 路由优先级与交接必须写在路由规则里
for (const rule of ['f-fatigue']) {
  if (!router.includes('`' + rule + '`')) errors.push(`routing precedence missing: ${rule}`);
}

// 5) 入口与 README 的所有相对 md 链接必须可解析、非空、有一级标题
const LINK_RE = /\]\(([^)\s#]+?\.md)(?:#[^)]*)?\)/g;
let linkCount = 0;
for (const entry of ['SKILL.md', 'README.md']) {
  const abs = path.join(root, entry);
  if (!fs.existsSync(abs)) {
    errors.push(`missing entry file: ${entry}`);
    continue;
  }
  for (const m of fs.readFileSync(abs, 'utf8').matchAll(LINK_RE)) {
    const rel = m[1];
    if (/^https?:/i.test(rel)) continue;
    linkCount += 1;
    const target = path.join(root, rel);
    if (!fs.existsSync(target)) {
      errors.push(`${entry} → ${rel} not found`);
      continue;
    }
    const body = fs.readFileSync(target, 'utf8').trim();
    if (!body) errors.push(`${entry} → ${rel} is empty`);
    else if (!/^#\s+/m.test(body)) errors.push(`${entry} → ${rel} has no H1`);
  }
}

// 6) 从入口拆出的参考文件必须仍在
for (const rel of [
  'references/scope-and-users.md',
  'references/interaction-and-assets.md',
  'references/delivery-contract.md',
  'references/completion-and-maintenance.md',
]) {
  if (!fs.existsSync(path.join(root, rel))) errors.push(`missing reference: ${rel}`);
}

if (errors.length) {
  console.log('FAIL skill-entry');
  for (const e of errors) console.log('ERROR ' + e);
  process.exit(1);
}
console.log(
  `PASS skill-entry: ${lines.length}/150 lines, ${routed.size}/${wfFiles.length} routes, ${linkCount} links resolved`
);
