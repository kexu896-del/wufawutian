import assert from "node:assert/strict";
import { findNaturalLanguageIssues } from "./resume-natural-language.mjs";

let passed = 0;
function run(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS ${name}`);
}
function codes(bullets) {
  return findNaturalLanguageIssues(bullets).map((issue) => issue.code);
}
function first(bullets) {
  return findNaturalLanguageIssues(bullets)[0];
}

run('normal procurement line does not warn', () => {
  assert.deepEqual(codes(['独立审核采购、维保及工程合同200余份。']), []);
});

run('normal litigation actions do not warn', () => {
  assert.deepEqual(codes(['起草起诉状、代理词和执行申请书。']), []);
});

run('normal contract terms do not warn', () => {
  assert.deepEqual(codes(['审核采购合同中的交付、验收、付款和质保条款。']), []);
});

run('two abstract terms produce a normal warning', () => {
  const issue = first(['识别上下游合同风险错配，提出责任衔接建议。']);
  assert.equal(issue.code, 'abstract-noun-density');
  assert.equal(issue.level, 'normal');
  assert.equal(issue.bulletIndex, 1);
});

run('three abstract terms produce a high-level warning', () => {
  const issue = first(['识别风险错配，提出责任衔接和风险分配建议，推进管理闭环。']);
  assert.equal(issue.code, 'abstract-noun-density');
  assert.equal(issue.level, 'high');
});

run('template phrase is reported per bullet', () => {
  const issues = findNaturalLanguageIssues(['明确各方权利义务，有效防范法律风险。']);
  const issue = issues.find((x) => x.code === 'template-phrase');
  assert.ok(issue);
  assert.equal(issue.bulletIndex, 1);
  assert.ok(issue.matches.length);
});

run('four actions trigger action overload', () => {
  assert.ok(codes(['识别风险、提出建议、配合采购、推进谈判并跟进确认。']).includes('action-overload'));
});

run('three actions in a short sentence do not trigger', () => {
  assert.equal(codes(['起草起诉状、整理证据并跟进执行。']).includes('action-overload'), false);
});

run('three actions in a long sentence trigger', () => {
  const long = '负责采购合同审核、交付验收、付款结算、质量保证、违约责任、供应商变更和争议处理等事项，起草起诉状、整理证据并跟进执行，同时配合采购推进谈判和内部确认。';
  assert.equal(codes([long]).includes('action-overload'), true);
});

run('generic duty verb is reported', () => {
  assert.ok(codes(['负责合同审核相关工作。']).includes('generic-duty-verb'));
});

run('percentage without baseline is reported', () => {
  assert.ok(codes(['合同审批效率提升30%。']).includes('percentage-without-baseline'));
});

run('percentage with baseline is not reported', () => {
  assert.deepEqual(codes(['合同平均审批时间由5个工作日缩短至3个工作日。']), []);
});

run('internal review language is high level', () => {
  const issue = first(['经济性裁员案件结果待确认后加入正式版。']);
  assert.equal(issue.code, 'internal-review-language');
  assert.equal(issue.level, 'high');
});

run('issue shape is stable and has no severity', () => {
  const issue = first(['合同审批效率提升30%。']);
  assert.deepEqual(Object.keys(issue).sort(), ['bulletIndex', 'code', 'excerpt', 'level', 'matches', 'message', 'suggestion'].sort());
  assert.equal('severity' in issue, false);
});

console.log(`SUMMARY: ${passed}/${passed} passed`);
