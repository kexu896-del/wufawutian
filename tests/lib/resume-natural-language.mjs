const ABSTRACT_TERMS = [
  '风险识别', '风险错配', '风险分配', '责任衔接', '业务赋能', '管理闭环',
  '流程优化', '体系建设', '推进落地', '相关程序', '相关事项', '综合能力', '专业能力'
];

const TEMPLATE_PATTERNS = [
  ['明确权利义务', /明确[^。；]{0,12}(权利义务|责任)/],
  ['有效防范风险', /有效防范[^。；]{0,8}风险/],
  ['为业务提供支持', /为业务提供[^。；]{0,8}支持/],
  ['确保合规', /确保[^。；]{0,8}合规/],
  ['提升效率', /提升[^。；]{0,8}效率/],
  ['推动落地', /推动[^。；]{0,8}落地/],
  ['熟悉事务', /熟悉[^。；]{0,10}(事务|业务)/],
  ['具备较强能力', /具备较强的/]
];

const ACTION_VERBS = [
  '识别', '提出', '配合', '推进', '跟进', '起草', '整理', '审核', '确认',
  '谈判', '处理', '负责', '参与', '协助', '推动', '梳理', '优化', '明确',
  '建立', '完善', '分析', '协调', '落实', '支持'
];

const GENERIC_PATTERNS = [
  ['负责工作', /负责[^，。；]{0,6}(工作|事务)/],
  ['参与项目', /参与[^，。；]{0,6}(项目|工作)/],
  ['协助工作', /协助[^，。；]{0,6}(工作|项目)/],
  ['提供支持', /提供支持/],
  ['系统识别', /系统识别/],
  ['较强沟通', /较强的沟通/],
  ['深入了解', /深入了解/]
];

const INTERNAL_PATTERNS = [
  '待确认后加入正式版', '待确认后加入', '上一版', '旧版', '未补', '待补',
  '内部审校', '内部核对', '正式版再补'
];

function excerptOf(text) {
  return text.length > 50 ? text.slice(0, 50) + '…' : text;
}

function issue(code, bulletIndex, text, matches, message, suggestion, level = 'normal') {
  return {
    code,
    bulletIndex,
    excerpt: excerptOf(text),
    matches,
    message,
    suggestion,
    level
  };
}

export function findNaturalLanguageIssues(bullets) {
  if (!Array.isArray(bullets) || bullets.some((bullet) => typeof bullet !== 'string')) {
    throw new TypeError('findNaturalLanguageIssues expects string[]');
  }

  const findings = [];
  for (const [index, text] of bullets.entries()) {
    const bulletIndex = index + 1;

    const abstractMatches = ABSTRACT_TERMS.filter((term) => text.includes(term));
    if (abstractMatches.length >= 2) {
      findings.push(issue(
        'abstract-noun-density', bulletIndex, text, abstractMatches,
        `一句中出现多个抽象表达（${abstractMatches.join('、')}）。`,
        '改成具体问题或具体动作，删掉不必要的抽象词。',
        abstractMatches.length >= 3 ? 'high' : 'normal'
      ));
    }

    const templateMatches = TEMPLATE_PATTERNS
      .filter(([, pattern]) => pattern.test(text))
      .map(([name, pattern]) => {
        const match = text.match(pattern);
        return match ? match[0] : name;
      });
    if (templateMatches.length) {
      findings.push(issue(
        'template-phrase', bulletIndex, text, templateMatches,
        '含万能句，换成具体对象、动作或问题。',
        '改写为具体审核对象、修改动作或实际处理的问题。'
      ));
    }

    const actionMatches = ACTION_VERBS.filter((verb) => text.includes(verb));
    if (actionMatches.length >= 4 || (text.length >= 80 && actionMatches.length >= 3)) {
      findings.push(issue(
        'action-overload', bulletIndex, text, actionMatches,
        `一句话压了 ${actionMatches.length} 个动作（${actionMatches.join('、')}）。`,
        '保留最关键的一个判断和一个动作，其余拆句或删掉。'
      ));
    }

    const genericMatches = GENERIC_PATTERNS
      .filter(([, pattern]) => pattern.test(text))
      .map(([name]) => name);
    if (genericMatches.length) {
      findings.push(issue(
        'generic-duty-verb', bulletIndex, text, genericMatches,
        '职责表达过于泛化，缺少具体对象或动作。',
        '补上处理对象、动作和审核重点；不要只写“负责/参与/协助”。'
      ));
    }

    if (/\d+(?:\.\d+)?%/.test(text) && !/(从|由|较|相比|原|基线|之前|去年|同比|环比)/.test(text)) {
      findings.push(issue(
        'percentage-without-baseline', bulletIndex, text, [text.match(/\d+(?:\.\d+)?%/)[0]],
        '百分比没有基准或对比。',
        '补上对比对象、周期或改成绝对量；没有基准就不写百分比。'
      ));
    }

    const internalMatches = INTERNAL_PATTERNS.filter((phrase) => text.includes(phrase));
    if (internalMatches.length) {
      findings.push(issue(
        'internal-review-language', bulletIndex, text, internalMatches,
        '对外简历出现内部审校/待确认语言。',
        '把内部状态移到核对页；正式正文只留已确认事实。',
        'high'
      ));
    }
  }
  return findings;
}
