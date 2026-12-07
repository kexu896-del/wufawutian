import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { reviewPackage } from './review-resume-narrative.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = path.join(here, 'fixtures', 'application-package-v2');
let passed = 0;

function caseDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-narrative-'));
  fs.cpSync(fixture, dir, { recursive: true });
  return dir;
}
function close(dir) { fs.rmSync(dir, { recursive: true, force: true }); }
function mutate(file, from, to) {
  const p = path.join(file);
  const text = fs.readFileSync(p, 'utf8');
  assert.ok(text.includes(from), `fixture precondition missing: ${from}`);
  fs.writeFileSync(p, text.replace(from, to), 'utf8');
}
function removeLine(file, prefix) {
  const p = path.join(file);
  const text = fs.readFileSync(p, 'utf8');
  const lines = text.split(/\r?\n/);
  assert.ok(lines.some((line) => line.trimStart().startsWith(prefix)), `fixture precondition missing: ${prefix}`);
  fs.writeFileSync(p, lines.filter((line) => !line.trimStart().startsWith(prefix)).join('\n'), 'utf8');
}
function run(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS ${name}`);
}

run('positive package has no hard finding', () => {
  const result = reviewPackage(fixture);
  assert.equal(result.summary.fail, 0, JSON.stringify(result.findings, null, 2));
  assert.ok(result.manual_checks.length >= 3);
});

run('missing differentiation is a hard finding', () => {
  const dir = caseDir();
  try {
    removeLine(path.join(dir, 'design-intent.md'), 'differentiation:');
    const result = reviewPackage(dir);
    assert.equal(result.summary.fail > 0, true);
    assert.ok(result.findings.some((f) => f.code === 'missing-differentiation'));
  } finally { close(dir); }
});

run('missing primary is a hard finding', () => {
  const dir = caseDir();
  try {
    removeLine(path.join(dir, 'design-intent.md'), 'primary_evidence:');
    const result = reviewPackage(dir);
    assert.ok(result.findings.some((f) => f.code === 'missing-primary'));
  } finally { close(dir); }
});

run('primary not in Bullet trace is a hard finding', () => {
  const dir = caseDir();
  try {
    mutate(path.join(dir, 'review_v1.md'), '| B1 | 工作经历第 1 条 | 参与合同审阅与履约跟踪 | PROJ-EX-001 |', '| B1 | 工作经历第 1 条 | 参与合同审阅与履约跟踪 | CAP-EX-002 |');
    const result = reviewPackage(dir);
    assert.ok(result.findings.some((f) => f.code === 'primary-not-traced'));
  } finally { close(dir); }
});

run('percentage without baseline is only a warning', () => {
  const dir = caseDir();
  try {
    fs.appendFileSync(path.join(dir, 'resume_v1.md'), '\n- 合同审批效率提升 30%。\n', 'utf8');
    const result = reviewPackage(dir);
    assert.equal(result.summary.fail, 0);
    assert.ok(result.findings.some((f) => f.code === 'percentage-without-baseline'));
  } finally { close(dir); }
});

console.log(`SUMMARY: ${passed}/${passed} passed`);
