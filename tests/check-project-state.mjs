import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const hash = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, rel))).digest('hex').toUpperCase();

const skill = read('SKILL.md');
const state = read('PROJECT-STATE.md');
const qa = read('tests/skill-qa.yaml');
const manifest = JSON.parse(read('tests/release.json'));

function countPackageFiles() {
  let n = 0;
  for (const rel of ['SKILL.md', 'README.md', '简历工作台.html']) {
    if (fs.existsSync(path.join(root, rel))) n += 1;
  }
  for (const dir of ['references', 'training-cases', 'workflows', 'scripts']) {
    const abs = path.join(root, dir);
    if (!fs.existsSync(abs)) continue;
    (function walk(p) {
      for (const e of fs.readdirSync(p, { withFileTypes: true })) {
        const q = path.join(p, e.name);
        if (e.isDirectory()) walk(q);
        else n += 1;
      }
    })(abs);
  }
  return n;
}
const packageFiles = countPackageFiles();
const entryLines = skill.split(/\r?\n/).length;

const version = (skill.match(/version:\s*"([^"]+)"/) || [])[1] || '';
const status = (skill.match(/^\s*status:\s*(\S+)\s*$/m) || [])[1] || '';
const skillHash = hash('SKILL.md');
const workbenchHash = hash('简历工作台.html');

const qaBlock = qa.split(/\n\s*-\s*id:\s*/).find((block) => block.startsWith('QA-001')) || '';
const qaStatus = (qaBlock.match(/^\s*status:\s*(\S+)/m) || [])[1] || '';

const errors = [];
const stateHasVerifiedQa = state.split(/\r?\n/).some((line) => line.includes('QA-001') && line.includes('`verified`'));
const stateHasPartialQa = state.split(/\r?\n/).some((line) => line.includes('QA-001') && line.includes('partial_verified'));

if (!version) errors.push('SKILL.md: version missing');
if (!status) errors.push('SKILL.md: status missing');
if (!state.includes(version)) errors.push(`PROJECT-STATE.md: current version ${version} missing`);
if (!state.includes(status)) errors.push(`PROJECT-STATE.md: current status ${status} missing`);
if (manifest.version !== version) errors.push(`release.json: version ${manifest.version} != SKILL.md ${version}`);
if (manifest.skill_sha256 !== skillHash) errors.push('release.json: SKILL.md hash is stale');
if (manifest.workbench_sha256 !== workbenchHash) errors.push('release.json: workbench hash is stale');
if (manifest.package_files !== packageFiles) errors.push(`release.json: package_files ${manifest.package_files} != ${packageFiles}`);
if (manifest.entry_lines !== entryLines) errors.push(`release.json: entry_lines ${manifest.entry_lines} != ${entryLines}`);
if (!state.includes('tests/release.json')) errors.push('PROJECT-STATE.md: release.json reference missing');
if (qaStatus !== 'verified') errors.push(`skill-qa.yaml: QA-001 status is ${qaStatus || 'missing'}, expected verified`);
if (!stateHasVerifiedQa) errors.push('PROJECT-STATE.md: QA-001 verified line missing');
if (stateHasPartialQa) errors.push('PROJECT-STATE.md: QA-001 still marked partial_verified');
if (!fs.existsSync(path.join(root, 'GLOSSARY.md'))) errors.push('GLOSSARY.md missing');
if (!fs.existsSync(path.join(root, 'docs', 'adr', '0003-pdf-qa-boundary.md'))) errors.push('ADR-0003 missing');

if (errors.length) {
  console.log(`FAIL project-state: version=${version || '?'} status=${status || '?'} qa001=${qaStatus || '?'}`);
  for (const e of errors) console.log('ERROR ' + e);
  process.exit(1);
}

console.log(`PASS project-state: ${version} / ${status}, QA-001 ${qaStatus}, manifest ${manifest.package_files} files`);
