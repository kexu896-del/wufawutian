# 求职 Skill 只借鉴事实追溯

## Status

accepted（partially superseded by ADR-0008；第三方 skill 安装决定不变）

## Context

核对了 10 个求职/简历 skill：career-ops、technical-job-search、job-application-assistant、review-resume、interview-coach、resume-cover-letter、pm-interview-prep、resume-tailor、yanliudesign/job-description-skill、UrBaneee/tailor-cv。截图中的“GitHub stars”多数实际是 skills.sh 安装量或旧数据，不能直接当质量依据。

其中与无法无天最接近的是：

- `UrBaneee/tailor-cv`：MIT，使用 `facts/facts.md` 作为唯一事实源，要求每条 bullet 回溯事实 ID，输出 gap report；仓库只有 1 star。
- `yanliudesign/job-description-skill`：先 Decode 再 Match，给投/不投判断和 gap；但输出是双语 HTML 报告，还带匹配分与面试预测。

无法无天已有职业档案、项目/成果/能力卡、claim_limit、定向投递包和 PDF 交付，不需要再引一套求职平台。

## Decision

不安装、不接入这些求职 skill，也不复制代码。只借鉴三条：

1. **事实台账**：母版职业档案和卡片是唯一事实源。
2. **逐条追溯**：每条简历 bullet 必须对应事实来源和 claim_limit；没有来源就不进可投递版本。
3. **诚实 gap**：按 `hit / partial / miss` 写缺口，不输出录用概率、匹配分数或面试预测。

拒绝：

- HTML Offer Strategy Report；
- 匹配分数与面试预测；
- 求职全流程/跨包跟踪平台；
- 英文求职信和 PM/技术岗专项；
- 安装任何相关 skill。

## Consequences

- `application-package/v2` 的 `jd-analysis.md` 必须含 `## 匹配结论`；`review_vN.md` 必须含 `Bullet trace` 与 `Honest gap report`。
- 校验器只验证表结构、覆盖 bullet 数量和来源字段，不证明内容真实。
- 不新增工作台或桌面壳功能。
- 后续架构审查不得重复建议安装这些求职 skill；要改变决定，先提供更高安装量、可核验许可和中文法律场景证据。
