import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateNarrative } from './resume-contract.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = path.join(here, '..', 'fixtures', 'application-package-v2', 'design-intent.md');
const baseline = fs.readFileSync(fixture, 'utf8');
let passed = 0;

function run(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS ${name}`);
}
function codes(text) {
  return validateNarrative(text).issues.map((issue) => issue.code);
}
function removeLine(text, prefix) {
  return text.split(/\r?\n/).filter((line) => !line.trimStart().startsWith(prefix)).join('\n');
}

run('a complete v2 narrative has no contract issues', () => {
  const result = validateNarrative(baseline);
  assert.deepEqual(result.issues, []);
});

run('missing differentiation is reported', () => {
  assert.ok(codes(removeLine(baseline, 'differentiation:')).includes('missing-differentiation'));
});

run('missing primary evidence is reported', () => {
  assert.ok(codes(removeLine(baseline, 'primary_evidence:')).includes('missing-primary'));
});

run('primary not marked as primary is reported', () => {
  const text = baseline.replace('      role: primary', '      role: supporting');
  assert.ok(codes(text).includes('missing-primary-role'));
});

run('missing decompression judgment is reported', () => {
  assert.ok(codes(removeLine(baseline, 'judgment:')).includes('decompression-field-missing'));
});

console.log(`SUMMARY: ${passed}/${passed} passed`);
