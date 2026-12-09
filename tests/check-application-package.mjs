import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { frontMatter, parseInlineList, section, validateNarrative } from './lib/resume-contract.mjs';

const dir = process.argv[2];
if (!dir) {
  console.error('usage: node tests/check-application-package.mjs <package-dir>');
  process.exit(2);
}
const root = path.resolve(dir);
const errors = [];
const read = (name) => {
  const p = path.join(root, name);
  if (!fs.existsSync(p)) { errors.push(`missing ${name}`); return ''; }
  return fs.readFileSync(p, 'utf8');
};
const has = (name) => fs.existsSync(path.join(root, name));

const required = ['manifest.yaml', 'jd.md', 'jd-analysis.md', 'selected-cards.md', 'design-intent.md', 'CHANGELOG.md'];
for (const f of required) if (!has(f)) errors.push(`missing ${f}`);

const files = fs.existsSync(root) ? fs.readdirSync(root) : [];
const resumes = files.filter((f) => /^resume_v\d+\.(md|html|pdf)$/i.test(f));
const reviews = files.filter((f) => /^review_v\d+\.md$/i.test(f));
if (resumes.length === 0) errors.push('missing resume_vN.md/html/pdf');
if (reviews.length === 0) errors.push('missing review_vN.md');

const manifest = read('manifest.yaml');
const field = (key) => {
  const m = manifest.match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'));
  return m ? m[1].trim().replace(/^['"]|['"]$/g, '') : '';
};
const schema = field('schema');
const packageId = field('package_id');
const status = field('status');
const reviewStatus = field('review_status');
const privacy = field('privacy');
const masterRef = field('master_ref');
const masterVersion = field('master_version');
const designIntent = field('design_intent');
const submittedVersion = field('submitted_version');

if (schema !== 'application-package/v2') errors.push('manifest schema must be application-package/v2');
if (!/^AP-\d{8}-[a-z0-9-]+$/.test(packageId)) errors.push('package_id must match AP-YYYYMMDD-slug');
if (!['draft', 'tailored', 'reviewed', 'submitted', 'closed'].includes(status)) errors.push('invalid status');
if (!['PASS', 'CONDITIONAL_PASS', 'INTERNAL_DRAFT', 'BLOCKED', 'not_reviewed'].includes(reviewStatus)) errors.push('invalid review_status');
if (privacy !== 'personal_only') errors.push('privacy must be personal_only');
if (!masterRef) errors.push('master_ref is required');
if (!masterVersion) errors.push('master_version is required');
if (designIntent !== 'design-intent.md') errors.push('design_intent must be design-intent.md');

const versions = parseVersions(manifest);
if (versions.length === 0) errors.push('manifest resume_versions does not list a resume file');
const ids = new Set();
for (const v of versions) {
  if (!/^RV-[A-Z0-9-]+$/.test(v.id || '')) errors.push('resume version id must match RV-...');
  if (ids.has(v.id)) errors.push(`duplicate resume version id: ${v.id}`);
  ids.add(v.id);
  if (!v.file) errors.push(`${v.id || 'resume version'} missing file`);
  else if (!has(v.file)) errors.push(`manifest resume file missing: ${v.file}`);
  if (!['PASS', 'CONDITIONAL_PASS', 'INTERNAL_DRAFT', 'BLOCKED', 'not_reviewed'].includes(v.reviewStatus)) {
    errors.push(`${v.id || 'resume version'} has invalid review_status`);
  }
  if (!/^master@\S+$/.test(v.basedOn || '')) errors.push(`${v.id || 'resume version'} based_on must be master@version`);
  if (v.file) {
    const n = v.file.match(/^resume_v(\d+)\./i);
    if (n && !has(`review_v${n[1]}.md`)) errors.push(`missing review_v${n[1]}.md for ${v.file}`);
  }
}
if (status === 'submitted') {
  if (!submittedVersion) errors.push('submitted requires submitted_version');
  else {
    const sent = versions.find((v) => v.id === submittedVersion);
    if (!sent) errors.push(`submitted_version not listed: ${submittedVersion}`);
    else if (!['PASS', 'CONDITIONAL_PASS'].includes(sent.reviewStatus)) errors.push('submitted_version requires PASS/CONDITIONAL_PASS');
  }
} else if (submittedVersion && !versions.some((v) => v.id === submittedVersion)) {
  errors.push(`submitted_version not listed: ${submittedVersion}`);
}

for (const f of ['jd.md', 'jd-analysis.md', 'selected-cards.md', 'CHANGELOG.md']) {
  if (has(f) && read(f).trim().length < 20) errors.push(`${f} is too short to be useful`);
}
const selected = read('selected-cards.md');
if (selected && !/(PROJ-|CAP-|ACH-)/.test(selected)) errors.push('selected-cards.md must reference PROJ-/CAP-/ACH- cards');
const analysis = read('jd-analysis.md');
if (analysis && !/## 匹配结论/.test(analysis)) errors.push('jd-analysis.md must include ## 匹配结论');
for (const v of versions) {
  if (v.id && has('CHANGELOG.md') && !read('CHANGELOG.md').includes(v.id)) errors.push(`CHANGELOG.md must track ${v.id}`);
}

const intent = read('design-intent.md');
const intentFields = frontMatter(intent);
const layoutIds = workbenchLayoutIds();
const intentSchema = intentFields.schema || '';
const reader = intentFields.reader || '';
const goal = intentFields.decision_goal || '';
const density = intentFields.density || '';
const pageBudget = Number(intentFields.page_budget || 0);
const template = intentFields.template || '';
const colorMode = intentFields.color_mode || '';
const mustKeep = parseInlineList(intentFields.must_keep || '');

if (!['design-intent/v1', 'design-intent/v2'].includes(intentSchema)) {
  errors.push('design-intent schema must be design-intent/v1 or design-intent/v2');
}
if (reader.length < 2) errors.push('design-intent reader is required');
if (goal.length < 4) errors.push('design-intent decision_goal is required');
if (!['compact', 'balanced', 'airy'].includes(density)) errors.push('design-intent density must be compact/balanced/airy');
if (!Number.isInteger(pageBudget) || pageBudget < 1 || pageBudget > 3) errors.push('design-intent page_budget must be 1-3');
if (!layoutIds.includes(template)) errors.push(`design-intent template must be one of: ${layoutIds.join(', ')}`);
if (!['block', 'line'].includes(colorMode)) errors.push('design-intent color_mode must be block/line');
if (mustKeep.length === 0) errors.push('design-intent must_keep must list at least one card');
for (const ref of mustKeep) {
  if (!/^(PROJ|CAP|ACH)-[A-Z0-9-]+$/.test(ref)) errors.push(`invalid must_keep ref: ${ref}`);
  else if (selected && !selected.includes(ref)) errors.push(`must_keep ref not in selected-cards.md: ${ref}`);
}
for (const heading of ['## 阅读路径', '## 版式理由']) {
  if (!intent.includes(heading)) errors.push(`design-intent missing ${heading}`);
}

if (intentSchema === 'design-intent/v2') {
  const contract = validateNarrative(intent);
  for (const issue of contract.issues) {
    if (issue.severity === 'error') errors.push(`design-intent/v2 ${issue.code}: ${issue.message}`);
  }
  const primary = contract.narrative.primary_evidence || [];
  const roles = contract.narrative.evidence_roles || [];
  for (const ref of primary) {
    if (!/^(PROJ|CAP|ACH)-[A-Z0-9-]+$/.test(ref)) errors.push(`invalid primary_evidence ref: ${ref}`);
    else if (selected && !selected.includes(ref)) errors.push(`primary_evidence ref not in selected-cards.md: ${ref}`);
    if (!mustKeep.includes(ref)) errors.push(`primary_evidence must be a subset of must_keep: ${ref}`);
  }
  for (const item of roles) {
    if (!/^(PROJ|CAP|ACH)-[A-Z0-9-]+$/.test(item.card || '')) errors.push(`invalid evidence_roles card: ${item.card || ''}`);
    else if (selected && !selected.includes(item.card)) errors.push(`evidence_roles card not in selected-cards.md: ${item.card}`);
  }
}

for (const review of reviews) {
  const text = read(review);
  if (!/review_status:\s*(PASS|CONDITIONAL_PASS|INTERNAL_DRAFT|BLOCKED|not_reviewed)/.test(text)) {
    errors.push(`${review} missing review_status`);
  }
  const trace = section(text, '## Bullet trace');
  const gap = section(text, '## Honest gap report');
  const traceRows = trace.split(/\r?\n/).filter((line) => /^\|/.test(line));
  const gapRows = gap.split(/\r?\n/).filter((line) => /^\|/.test(line));
  if (traceRows.length < 3) errors.push(`${review} needs a Bullet trace table`);
  if (gapRows.length < 3) errors.push(`${review} needs an Honest gap report table`);
  const resumeMd = resumes.find((f) => /\.md$/i.test(f));
  if (resumeMd) {
    const resumeText = read(resumeMd);
    const bulletCount = resumeText.split(/\r?\n/).filter((line) => /^\s*[-*]\s+/.test(line)).length;
    if (bulletCount > 0 && traceRows.length - 2 < bulletCount) errors.push(`${review} Bullet trace does not cover every resume bullet`);
  }
}

function parseVersions(text) {
  const out = [];
  let current = null;
  let inVersions = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^resume_versions:\s*$/.test(line)) { inVersions = true; continue; }
    if (inVersions && /^\S/.test(line)) break;
    if (!inVersions) continue;
    const id = line.match(/^\s*-\s*id:\s*(.+)$/);
    if (id) {
      current = { id: id[1].trim(), file: '', reviewStatus: '', basedOn: '' };
      out.push(current);
      continue;
    }
    if (!current) continue;
    const file = line.match(/^\s*file:\s*(.+)$/);
    if (file) current.file = file[1].trim();
    const based = line.match(/^\s*based_on:\s*(.+)$/);
    if (based) current.basedOn = based[1].trim();
    const review = line.match(/^\s*review_status:\s*(.+)$/);
    if (review) current.reviewStatus = review[1].trim();
  }
  return out;
}

function workbenchLayoutIds() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const file = path.join(here, '..', '简历工作台.html');
  if (!fs.existsSync(file)) { errors.push('cannot read 简历工作台.html for layout recipes'); return []; }
  const html = fs.readFileSync(file, 'utf8');
  const block = html.match(/var LAYOUT_PRESETS = \[([\s\S]*?)\n  \];/);
  if (!block) { errors.push('cannot parse LAYOUT_PRESETS'); return []; }
  return [...block[1].matchAll(/\{ id: '([^']+)'/g)].map((m) => m[1]);
}

if (errors.length) {
  console.log('FAIL application-package');
  for (const e of [...new Set(errors)]) console.log('ERROR ' + e);
  process.exit(1);
}
console.log(`PASS application-package: ${packageId} / ${status} / ${versions.length} resume(s) / ${intentSchema} / ${template}`);
