# 定向投递包（application-package/v2）

> 一个 JD 一个包。包是投递的边界，不是第二套职业档案；事实仍以用户职业档案和母版简历为准。

## 1. 何时建包

- 用户给出具体 JD，要求判断、定制、投递或面试准备时，先建包再分析。
- 只问“值不值得投”且明确不需要文件时，可以只在对话中回答，不建包。
- 同一个 JD 的后续轮次复用同一个包；换公司或换岗位新建包。

默认位置（用户未指定时）：

```text
<用户目录>/求职/<YYYYMMDD-公司-岗位>/
```

## 2. 包内文件契约

```text
<日期-公司-岗位>/
├── manifest.yaml          # 包元数据与版本索引（必需）
├── jd.md                  # JD 原始快照（必需，创建后不改）
├── jd-analysis.md         # 要求分级、关键词、差距、策略（必需）
├── design-intent.md       # 排版前设计意图（必需）
├── selected-cards.md      # 选中的 PROJ-/CAP-/ACH- 及理由、claim_limit（必需）
├── resume_vN.md|html|pdf  # 至少一个版本（必需）
├── review_vN.md           # 复核 + bullet 追溯 + 诚实 gap（必需）
├── CHANGELOG.md           # 版本变化与复核结果（必需）
├── 岗位分析与准备.md       # 用户版（可选，按输出策略）
├── interview-prep.md      # 面试准备（可选）
└── notes.md               # 投递记录、联系人、后续动作（可选）
```

规则：

- `jd.md` 是快照；JD 更新时新建 `jd_v2.md` 或新包，不覆盖原快照。
- `jd.md` 头部记录来源（`source`：平台 / 公司官网 / 用户提供；`source_url`；`retrieved_at`）；来源不明写“未核实”，超过 30 天后再核实再判断。
- 母版简历与职业档案只读；所有定制版本从母版复制，不反向覆盖母版。
- 用户文件与内部审校分开；`design-intent.md`、`selected-cards.md`、`review_vN.md`、manifest 默认属于内部侧，不直接交付。
- 每个简历 bullet 必须在 `review_vN.md` 里回溯到卡片或用户确认事实；没有来源的不写进可投递版本。
- 旧版本不删除；关闭或归档时保留完整包。
- 不在包内复制客户敏感材料、原单位模板或未脱敏个人信息。

## 3. design-intent.md（排版前）

先写设计意图，再选版式。设计意图不是第二份 JD 分析，只回答“这份简历给谁看、先看什么、允许多长、为什么用这个版式”。

新建定向投递包使用 `design-intent/v2`。v2 在版式意图之外增加 **简历叙事单**：把“哪条是主证据、为什么选你、这条经历的业务语境/判断/结果/边界”固定成可校验的契约。旧包可以继续读取 `design-intent/v1`，但新包按 v2 生成。

```markdown
---
schema: design-intent/v2
reader: 企业法务负责人
reading_context: 屏幕初筛后打印面试
decision_goal: 证明合同审阅、履约跟踪与跨部门法律支持能力
density: balanced
page_budget: 1
template: formal-document
color_mode: line
must_keep: [PROJ-EX-001, CAP-EX-002]
narrative:
  differentiation: "既能独立审合同，也能把争议、采购和跨境合规接起来"
  primary_evidence: [PROJ-EX-001]
  evidence_roles:
    - card: PROJ-EX-001
      role: primary
      reason: "唯一同时有判断、动作、结果和边界的合同案例"
    - card: CAP-EX-002
      role: supporting
      reason: "补跨部门协同，不抢主证据"
  decompression:
    - card: PROJ-EX-001
      context: "供应商改模板，主约对客户有迟延责任"
      action: "提出 back-to-back 确认点，保留变更通知"
      judgment: "先看责任能不能接上，不先改违约金"
      result: "厂商部分让步；客户确认未补"
      boundary: "谈判是采购，签署是主管"
---

## 阅读路径

1. 先看到合同审阅与履约跟踪的连续经验。
2. 再看到跨部门协作和风险台账的证据。
3. 最后确认资历与岗位硬条件。

## 版式理由

正式文书版式压低装饰，突出经历顺序和日期，适合法务负责人快速扫描后打印面试。

## 本次不放

不放入未确认的英文口语能力，也不放入与合同管理无关的课程材料。
```

- `density`：`compact | balanced | airy`；`page_budget`：1–3；`color_mode`：`block | line`。
- `template` 必须使用工作台现有版式 ID：`standard | stable-band | career-index | project-focus | formal-document | minimal-space`。
- `must_keep` 至少一项，且必须已经出现在 `selected-cards.md`；只写卡片 ID，不复制事实。
- `narrative.differentiation`：可选；有代表案例时用一句话说明“为什么选你”，必须能被 `primary_evidence` 支撑，不写无证据评价。没有代表案例时允许留空，不硬造差异化。
- `narrative.primary_evidence`：0–2 张卡片；有代表案例时 = 1–2 张，且必须是 `must_keep` 的子集；没有代表案例时可以为空。
- `narrative.evidence_roles`：有 `primary_evidence` 时才要求；列出 `primary`、`supporting` 或 `omit`；`reason` 写选择理由而不是复述事实。
- `narrative.decompression`：只要求每张 `primary` 写业务场景、本人动作、关键判断（context/action/judgment）；`result`、`boundary` 有确认才写，没有不补；`supporting` 可按需写 2–3 句；`omit` 不展开。
- 不为尚未实现的 B/C/D 预埋字段；等真有消费者时按 schema 版本增加，避免空接口冒充能力。
- 缺少 `differentiation`、`primary_evidence` 或完整解压时，**只提醒，不再阻断正式投递**；代表案例不是每份简历的必需品。真正阻断的是事实冲突、归属扩大、未确认结果进入正文。
- 候选增强项单独放 `## 候选增强项（待确认，不进入正文）`；正文只放确认事实，不能先写入再附核对清单。
- 设计意图可以在 JD 分析后先起草，选卡后再补 `must_keep` 与 `narrative`；定稿后才进入排版。
- 用户改变读者、篇幅或版式目标时，先改设计意图，再改简历；不得先套版式再倒推内容。
- `design-intent/v1` 只作为旧包兼容读取；新建包不得再用 v1。

## 4. manifest.yaml 最小字段

```yaml
schema: application-package/v2
package_id: AP-20261020-example-legal
created_at: 2026-10-20
company: 某公司
role: 法务专员
status: submitted          # draft | tailored | reviewed | submitted | closed
master_ref: 内部档案/职业档案.yaml
master_version: v3
jm_ref: JM-EX-001
design_intent: design-intent.md
review_status: PASS        # PASS | CONDITIONAL_PASS | INTERNAL_DRAFT | BLOCKED | not_reviewed
privacy: personal_only
submitted_version: RV-EX-001
resume_versions:
  - id: RV-EX-001
    file: resume_v1.md
    based_on: master@v3
    review_status: PASS
```

- `package_id` 使用 `AP-YYYYMMDD-<slug>`，slug 用小写字母、数字和连字符。
- `master_ref` / `master_version` 锁定母版来源；定制版本不得反向覆盖母版。
- `jm_ref` 指向岗位匹配卡；`resume_versions[].id` 指向简历版本卡。卡片仍在职业档案中，包只引用，不复制事实。
- `based_on` 记录该版本来自哪个母版版本；修改母版后新建版本，不静默继承。
- `submitted_version` 记录实际投递的版本；`status: submitted` 时必填，且该版本必须是 `PASS` 或 `CONDITIONAL_PASS`。
- `status: submitted` 前必须有对应 `review_status` 和 CHANGELOG 记录。

## 5. 版本追踪

- **母版**：只读的唯一事实源，由 `master_ref` / `master_version` 标识。
- **定制版本**：每个 JD 至少一个 `RV-` 版本，写入包内 `resume_vN`，并与 `review_vN` 对应。
- **投递追踪**：`resume_versions` 是本包的版本表，`submitted_version` 是实际发出的版本，`CHANGELOG` 记录变化与复核结果。
- 不建第二份跨包索引。需要总览时，从各包 manifest 汇总；避免双写和版本漂移。
- 一个包只服务一个公司/岗位；跨包复用项目卡必须经用户确认，且重新核对 claim_limit。

## 6. 事实追溯与差距报告

`jd-analysis.md` 必须包含 `## 匹配结论`：给出“建议投递 / 可投但需准备 / 探索性投递 / 不建议优先 / 信息不足”之一，列出直接证据、致命差距和可补差距。不输出录用概率或匹配分数。

`review_vN.md` 除 `review_status` 外，必须有两张表：

```markdown
## Bullet trace

| bullet | 简历位置 | 主张 | 事实来源 | claim_limit |
| --- | --- | --- | --- | --- |
| B1 | 工作经历第 1 条 | 参与合同审阅与履约跟踪 | PROJ-EX-001 | 不写主导、不写独立负责 |

## Honest gap report

| 要求 | 状态 | 缺口 | 下一步 |
| --- | --- | --- | --- |
| 英文合同口语 | miss | 未提供任何证据 | 不写入简历；面试前单独准备 |
```

规则：

- 一条 bullet 一行；`事实来源` 只能是 `PROJ-` / `CAP-` / `ACH-` 卡，或 `USER-CONFIRMED`。
- 无法回溯的 bullet 必须删掉、改写，或放到“待补证据”；不得进入可投递版本。
- gap 状态只用 `hit | partial | miss`；不编录用概率，不做面试预测。
- 事实台账仍是 `master_ref` 指向的职业档案和卡片；`review_vN.md` 是本包、本版本的追溯记录，不是第二套档案。
## 7. 生命周期

1. **建包**：确认公司、岗位、JD 来源；写入 `jd.md` 与 manifest 初稿。
2. **分析**：按 `workflows/h-jd.md` 分级要求、关键词与差距；写 `jd-analysis.md`，更新 JM 卡。
3. **设计意图与叙事单**：新建包写 `design-intent/v2`，先定读者、阅读路径、密度、页数、版式候选，再写差异化、主证据和主证据的语境/动作/判断/结果/边界；旧包读取 v1，不改写为已满足 v2。
4. **选卡**：按岗位相关性选项目/成果/能力卡；每项写理由与 `claim_limit`，补进设计意图的 `must_keep`。
5. **定制**：按 `workflows/i-resume.md` 从母版生成 `resume_vN`；更新 RV 卡与 manifest。
6. **复核**：执行质量门，写 `review_vN.md`；不通过时记录原因与下一步。
7. **交付/关闭**：更新 CHANGELOG；投递后记录 `submitted_version` 与 `status: submitted`；结束或放弃时 `closed`，不删除版本。

## 8. 不变量

- 事实、数字、归属和责任范围与职业档案一致；定向只改变选择、顺序与措辞，不改变事实。
- 版式只服务阅读路径，不得为了填满版面补事实，也不得为了缩短版面删掉关键限制。
- 内部状态、证据映射、版本差异不进入用户文件。
- 不把“模拟/课程/AI 辅助”写成真实经验。
- 没有 `PASS`/`CONDITIONAL_PASS` 的版本不得称为可投递；`BLOCKED` 版本只能作为修改材料。

## 9. 从 v1 迁移

0.9.43 的 v1 包补三件事后改为 v2：

1. 新增 `design-intent.md`；
2. manifest 增加 `master_version`、`design_intent`、`submitted_version`，并把 `schema` 改为 `application-package/v2`；
3. 每个 `resume_versions[]` 增加 `based_on: master@<version>`，并确保 CHANGELOG 出现对应 `RV-` ID。

当前没有真实用户包；合成样例已按 v2 更新。

## 10. 校验

维护侧用 `tests/check-application-package.mjs <包目录>` 检查必需文件、v2 字段、设计意图、匹配结论、母版/版本/提交追踪、版式 ID、复核、Bullet trace 与 Honest gap report。版式 ID 从工作台 `LAYOUT_PRESETS` 读取，避免文档与实现各写一份；Markdown 简历的 bullet 数量还会与 trace 行数比对。校验通过只证明结构完整，不证明内容真实或可投递。
