import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseBulletTrace, validateNarrative } from './lib/resume-contract.mjs';

export function reviewPackage(inputDir) {
  const root = path.resolve(inputDir);
  const findings = [];
  const read = (name) => {
    const p = path.join(root, name);
    return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
  };
  const add = (severity, code, message, target = '') => findings.push({ severity, code, message, target });

  const designText = read('design-intent.md');
  if (!designText) {
    add('fail', 'missing-design-intent', '找不到 design-intent.md，无法核对差异化、主证据和解压。', 'design-intent.md');
  }
  const contract = validateNarrative(designText);
  for (const issue of contract.issues) {
    add(issue.severity === 'error' ? 'fail' : 'warn', issue.code, issue.message, issue.card || issue.field);
  }
  const primary = contract.narrative.primary_evidence || [];

  const resumeFiles = fs.existsSync(root)
    ? fs.readdirSync(root).filter((f) => /^resume_v(\d+)\.md$/i.test(f))
    : [];
  resumeFiles.sort((a, b) => Number(b.match(/_v(\d+)\./)[1]) - Number(a.match(/_v(\d+)\./)[1]));
  const resumeFile = resumeFiles[0] || '';
  let bullets = [];
  if (!resumeFile) {
    add('fail', 'missing-resume', '找不到 resume_vN.md，D 无法检查实际简历。', 'resume_vN.md');
  } else {
    const resumeText = read(resumeFile);
    bullets = resumeText.split(/\r?\n/)
      .map((line) => line.match(/^\s*[-*]\s+(.+)$/))
      .filter(Boolean)
      .map((match) => match[1].trim());
    if (!bullets.length) add('fail', 'missing-bullets', `${resumeFile} 里没有可检查的 bullet。`, resumeFile);
  }

  let reviewFile = '';
  let trace = [];
  if (resumeFile) {
    const n = resumeFile.match(/_v(\d+)\./)[1];
    reviewFile = `review_v${n}.md`;
    const reviewText = read(reviewFile);
    if (!reviewText) add('fail', 'missing-review', `找不到 ${reviewFile}，无法核对主证据是否落到简历。`, reviewFile);
    else trace = parseBulletTrace(reviewText);
  }

  const traceRowFor = (ref) => trace.find((cells) => (cells[3] || '').includes(ref)) || null;
  const bulletIndexFor = (cells) => {
    if (!cells) return 0;
    const match = (cells[1] || '').match(/第\s*(\d+)\s*条/);
    return match ? Number(match[1]) : 0;
  };

  for (const ref of primary) {
    const row = traceRowFor(ref);
    if (!row) {
      add('warn', 'primary-not-traced', `主证据 ${ref} 没有出现在 Bullet trace 中；确认是否还没写进简历。`, ref);
      continue;
    }
    const index = bulletIndexFor(row);
    if (!index || index > bullets.length) {
      add('warn', 'primary-trace-location-invalid', `主证据 ${ref} 的 Bullet trace 位置无法对应到实际 bullet。`, ref);
      continue;
    }
    if (index > 1) {
      add('warn', 'primary-not-first', `主证据 ${ref} 位于第 ${index} 条；没有视觉标记时，建议放到第一条。`, ref);
    }
    const bullet = bullets[index - 1] || '';
    if (!/(结果|最终|完成|实现|促成|支持|落地|签署|通过|胜诉|支付|确认|减少|提升|降低|避免|交付|达成|催收|回款)/.test(bullet)) {
      add('warn', 'primary-no-result', `主证据 ${ref} 对应的 bullet 只有动作，没有结果、边界或状态。`, ref);
    }
  }

  const labelBullets = bullets.filter((bullet) => /^[^：:]{1,12}[：:]/.test(bullet));
  if (bullets.length >= 4 && (labelBullets.length >= 4 || labelBullets.length / bullets.length >= 0.6)) {
    add('warn', 'label-density-high', `有 ${labelBullets.length}/${bullets.length} 条以“标签：”开头；检查是否在给每条贴能力标签。`, resumeFile);
  }
  const vaguePatterns = [/负责[^，。；]{0,6}(工作|事务)/g, /参与[^，。；]{0,6}(项目|工作)/g, /协助[^，。；]{0,6}(工作|项目)/g, /提供支持/g, /系统识别/g, /较强的沟通/g, /深入了解/g];
  const vagueHits = [];
  for (const bullet of bullets) {
    for (const pattern of vaguePatterns) {
      if (pattern.test(bullet)) vagueHits.push(bullet.slice(0, 36));
      pattern.lastIndex = 0;
    }
  }
  if (vagueHits.length >= 2) {
    add('warn', 'vague-phrases', `有 ${vagueHits.length} 处“负责/参与/协助/支持”式空泛表达，逐条确认是否准确描述了责任边界。`, resumeFile);
  }
  for (const bullet of bullets) {
    if (!/\d+(?:\.\d+)?%/.test(bullet)) continue;
    if (!/(从|较|相比|原|基线|之前|去年|同比|环比)/.test(bullet)) {
      add('warn', 'percentage-without-baseline', `百分比没有基准或对比：${bullet.slice(0, 50)}`, resumeFile);
    }
  }

  const abstractTerms = ['风险识别', '风险分配', '责任衔接', '业务赋能', '管理闭环', '流程优化', '体系建设', '推进落地', '相关程序', '相关事项', '综合能力', '专业能力'];
  for (const bullet of bullets) {
    const hits = abstractTerms.filter((term) => bullet.includes(term));
    if (hits.length >= 2) {
      add('warn', 'abstract-noun-density', `抽象名词密度偏高（${hits.join('、')}）：${bullet.slice(0, 50)}`, resumeFile);
    }
  }

  const templatePatterns = [
    /明确[^。；]{0,12}(权利义务|责任)/,
    /有效防范[^。；]{0,8}风险/,
    /为业务提供[^。；]{0,8}支持/,
    /确保[^。；]{0,8}合规/,
    /提升[^。；]{0,8}效率/,
    /推动[^。；]{0,8}落地/,
    /熟悉[^。；]{0,10}(事务|业务)/,
    /具备较强的/
  ];
  const templateHits = bullets.filter((bullet) => templatePatterns.some((pattern) => pattern.test(bullet)));
  if (templateHits.length) {
    add('warn', 'template-phrase', `有 ${templateHits.length} 条含“明确权利义务/有效防范风险/熟悉事务”等万能句，逐条改成具体事实。`, resumeFile);
  }

  const actionVerbs = ['识别', '提出', '配合', '推进', '推动', '梳理', '优化', '明确', '确保', '建立', '完善', '分析', '协调', '落实', '支持', '负责', '参与', '协助'];
  const overloaded = bullets.filter((bullet) => actionVerbs.reduce((n, verb) => n + (bullet.includes(verb) ? 1 : 0), 0) >= 3);
  if (overloaded.length) {
    add('warn', 'action-overload', `有 ${overloaded.length} 条一句话压了 3 个以上动作，拆开或删掉非核心动作。`, resumeFile);
  }

  return {
    package: root,
    resume: resumeFile || null,
    review: reviewFile || null,
    summary: {
      fail: findings.filter((f) => f.severity === 'fail').length,
      warn: findings.filter((f) => f.severity === 'warn').length
    },
    findings,
    manual_checks: [
      '一个不了解你行业的人，读完主证据，能不能说出业务场景、你做了什么、结果到哪？',
      '主证据里有没有你的判断，而不只是“审核/跟进/协助”？',
      '主证据的结果和边界有没有写清；没确认的结果有没有被写成已实现？',
      '非主证据是否明显更短；有没有两条在抢同一个重点？',
      '代表案例、核心职责、辅助职责是否分开；普通职责有没有被强行扩成完整故事？',
      '正文有没有把“待确认增强项”混进来；数字/角色是否只有一个标准说法？'
    ]
  };
}

function main() {
  const dir = process.argv[2];
  const asJson = process.argv.includes('--json');
  if (!dir) {
    console.error('usage: node tests/review-resume-narrative.mjs <package-dir> [--json]');
    process.exit(2);
  }
  const payload = reviewPackage(dir);
  if (asJson) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    console.log(`${payload.summary.fail ? 'FAIL' : 'PASS'} narrative review: ${payload.summary.fail} fail, ${payload.summary.warn} warn | ${payload.resume || 'no resume'}`);
    for (const f of payload.findings) console.log(`${f.severity.toUpperCase()} ${f.code}: ${f.message}${f.target ? ` [${f.target}]` : ''}`);
    console.log('MANUAL:');
    for (const q of payload.manual_checks) console.log(`- ${q}`);
  }
  process.exit(payload.summary.fail ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
