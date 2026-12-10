import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STAGE_ROOT = path.join(process.env.TEMP, 'opencode', 'release-package');
const STAGE = path.join(STAGE_ROOT, 'legal-career-advisor');

fs.rmSync(STAGE_ROOT, { recursive: true, force: true });
fs.mkdirSync(STAGE, { recursive: true });

function copyFile(rel) {
  const s = path.join(REPO, rel.split('/').join(path.sep));
  const d = path.join(STAGE, rel.split('/').join(path.sep));
  fs.mkdirSync(path.dirname(d), { recursive: true });
  fs.copyFileSync(s, d);
}
function walk(rel) {
  const abs = path.join(REPO, rel.split('/').join(path.sep));
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) walk(r);
    else copyFile(r);
  }
}

for (const f of ['SKILL.md', 'README.md', '简历工作台.html']) copyFile(f);
for (const d of ['references', 'training-cases', 'workflows', 'scripts']) walk(d);

function count(p) { let n = 0; (function w(x) { for (const e of fs.readdirSync(x, { withFileTypes: true })) { const q = path.join(x, e.name); if (e.isDirectory()) w(q); else n++; } })(p); return n; }
console.log(`release=${count(STAGE)} path=${STAGE}`);
