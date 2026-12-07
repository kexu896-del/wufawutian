# 职业档案与资产字段定义

本文件定义职业档案（profile）、通用资产字段、项目卡、成果卡、方法论卡和能力卡。所有对外输出和修订都应基于这些结构。

## 1. 通用资产字段

项目、成果、方法论、能力、教训等资产共用以下头部字段：

```yaml
id:                 # 稳定ID：TL- / PROJ- / ACH- / MTH- / JUD- / CAP- / LES- / REL- / DIR- / GP- / JM- / RV- / TRN- / PORT- / VAL- / EXP- / INT- + 序号
title:
type: timeline | project | achievement | methodology | judgment | capability | management | relationship | lesson | platform | training | preference
source: user_input | resume | annual_report | project_list | interview | inferred
status: draft | pending_confirmation | confirmed | insufficient_evidence | revised
confidentiality: public | anonymized | personal_only | do_not_disclose
resume_use: allowed | conditional | not_allowed
interview_use: allowed | conditional | not_allowed
evidence: []        # 证据条目：来源 + 五态标注，见 1.1 节
limitations: []     # 适用限制和不确定性
revision_history:   # 仅成果事实、量化数字、能力等级、能力判断需要
  - date:
    field:
    from:
    to:
    reason:
last_updated:
```

规则：

- `status` 为 `draft` 或 `pending_confirmation` 的资产不得进入对外输出；
- `source: inferred` 的内容必须向用户确认后才能升级状态；
- `resume_use` 与 `interview_use` 默认 `conditional`，用户确认后调整；
- 未确认的数字写为 `unconfirmed`，不得对外使用；
- 本文件的字段名和编号只用于内部档案，用户文件与交付物的呈现规则见 [user-language-guide.md](user-language-guide.md)。

第 7 至 16 节的卡片（时间线、判断、关系、教训、疲惫、平台、方向、成长路径、岗位匹配、简历版本）为精简结构，`status`、`source`、`evidence`、`revision_history` 等通用字段按实际需要补充；字段口径以本节为准。

## 1.1 证据条目与五态标注

每条证据记录来源和核验状态：

```yaml
- source:               # 证据来源：文件、材料、用户陈述、可验证人
  status: verified | refuted | unverified | not_applicable | disputed
  verification_basis: documentary | user_confirmed | public_record | third_party_confirmable | internally_consistent
  claim_risk: low | medium | high
  note:
```

- `verified`（已证实）必须附具体来源，无法给出来源的强制降级为 `unverified`；
- `refuted`（不成立）的证据不删除，保留在档案中作为反向证据；
- `disputed`（有争议）保留双方表述和各自依据，不静默折中；
- 事实核验按主张风险处理，并登记核验依据（`verification_basis`）：`documentary`（书面材料）/ `user_confirmed`（用户确认）/ `public_record`（公开记录）/ `third_party_confirmable`（第三方可确认）/ `internally_consistent`（内部自洽）。

### 对外主张规则（按主张风险分层）

- 低风险基础事实（任职经历、常规职责、本人完成的日常事项）：在 `user_confirmed` 且档案内部一致时可以使用；
- 中风险主张（独立负责、复杂项目、重大判断）：需要项目细节、责任边界和至少一种可说明依据；
- 高风险主张（金额、比例、胜诉率、成本节约、主导重大交易）：需要 `documentary`、`public_record`、`third_party_confirmable`，或经用户确认且有可交叉核对记录的来源；`internally_consistent` 不能单独支持高风险对外主张；
- 无权保存的原单位文件不得作为必须证明材料；
- 对外数字仍必须 `confirmed`；
- `disputed`、`refuted` 和 `pending_confirmation` 不进入对外输出。

## 2. 项目卡

采用 CARVE：Context（背景）、Accountability（责任）、Reasoning（判断）、Value（价值）、Evidence（证据）。

```yaml
project_id:
title:
period:
context:
  background:             # 背景和业务目标
  core_conflict:          # 核心矛盾
  goals: []
  constraints: []         # 约束条件
  stakeholders: []        # 利益相关方及其诉求
  key_variables: []       # 影响走向的关键变量
accountability:
  user_role:              # 用户角色
  user_scope:             # 责任范围
  decision_rights:        # 决策权限
  collaboration: []
reasoning:
  key_judgments: []       # 关键判断
  options_considered: []  # 备选方案
  selected_path:          # 取舍与理由
  escalation: []          # 升级和汇报路径
  unforeseen_blockers: [] # 突发阻碍及处理
actions: []               # 用户亲自完成的行动
value:
  confirmed_results: []   # 已确认结果
  unverified_impacts: []  # 待确认影响
  unrealized_results: []  # 未实现结果
attribution:
  company: []             # 公司或平台层面的结果
  team: []                # 团队贡献
  individual: []          # 个人贡献（需证据支持）
evidence:
  available: []
  missing: []
  confidence: high | medium | low
usage:
  profile: allowed | conditional | not_allowed
  resume: allowed | conditional | not_allowed
  interview: allowed | conditional | not_allowed
  personal_review_only: true | false
claim_limit:              # 表述上限，例如“不得写为主导”“不得声称推动落地”
capability_links: []      # 关联 CAP-ID
methodology_links: []     # 关联 MTH-ID
```

未成功、被取消或未被采纳的项目同样归档，在 `value.unrealized_results` 记录原因，并在 `usage` 中标注是否仅限个人复盘。

## 3. 成果卡

成果卡是可复用的最小成果单元，供简历、面试和档案共用。

```yaml
achievement_id:
statement:                # 动作 + 对象 + 难度或方法 + 已确认结果
project_ref:              # 关联 PROJ-ID
delivery_status: 已落地 | 已交付内部使用 | 试点或部分采用 | 未落地
attribution:
  company: []
  team: []
  individual: []
metrics:
  - value:                # 仅使用已确认数字
    source:
    confirmation: confirmed | unconfirmed
evidence: []
confidence: high | medium | low
resume_use: allowed | conditional | not_allowed
interview_use: allowed | conditional | not_allowed
claim_limit:
last_updated:
```

规则：

- `confirmation: unconfirmed` 的数字不得写入对外输出；
- `delivery_status` 为"未落地"的成果不得写为已实现结果，面试版中必须保留该状态；
- 一条成果只描述一个结果，多个结果拆分为多条成果卡；
- 口径变化时在 `revision_history` 记录。

## 4. 方法论卡

从多个相似项目提炼的可复用方法。

```yaml
methodology_id:
title:
maturity: M1 | M2 | M3 | M4 | M5
source_projects: []          # 关联 PROJ-ID
applicable_scenarios: []     # 适用场景
not_applicable_scenarios: [] # 不适用场景
preconditions: []            # 启动条件
required_inputs: []          # 所需输入
steps: []                    # 标准步骤
judgment_rules: []           # 判断规则
escalation_conditions: []    # 风险升级条件
failure_modes: []            # 常见失败方式
checklist: []                # 可复用检查清单
migration:
  portable: []               # 跨组织可直接迁移
  needs_adaptation: []       # 进入新组织需调整
  platform_dependent: []     # 依赖原平台资源
  not_transferable: []       # 不属于个人、不得带走
evidence: []
limitations: []
```

成熟度：

- M1 经验片段；
- M2 初步模式；
- M3 可复用方法；
- M4 可传授 SOP；
- M5 组织级体系。

不得仅凭文档完整度认定 M4 或 M5，需要培训他人或跨场景复制的证据。

## 5. 能力卡

```yaml
capability_id:
capability:                  # 具体能力名称，如商业合同审查、争议管理
category: 专业 | 业务 | 协作 | 管理 | 工具
proposed_level: L1 | L2 | L3 | L4 | L5
confirmed_level:
supporting_evidence: []      # 支持证据
counter_evidence:            # 反向证据（不支持更高等级的事实）
  - event:
    issue_type: judgment_error | execution_error | external_constraint | resource_constraint | unclear
    attributable_to_user: true | false | partial | uncertain
    impact_on_level:
    note:
limitations: []              # 限制条件
user_confirmation: confirmed | modified | disputed | pending
dispute_note:                # 分歧时保留双方判断和依据
resume_use: allowed | conditional | not_allowed
last_updated:
```

规则：

- 只对具体能力评级，不给整体评级；
- `user_confirmation` 不为 `confirmed` 或 `modified` 时，`resume_use` 不得为 `allowed`；
- 存在分歧时保留两个等级判断及各自依据，不得静默取平均或折中。

## 6. 默认职业档案

```yaml
profile:
  profile_version: "1.0"
  status: draft
  education:
    highest_degree:
    includes_legal_major:
  total_relevant_experience_years:
  current_role:
  career_stage:
    individual_contributor:
    junior_manager:

career_preferences:
  wants_to_keep: []
  wants_to_reduce: []
  wants_to_avoid: []          # 希望删除的内容（下一份工作彻底不再有）
  desired_work_style: []
  income_expectation:
  location_constraints: []
  learning_capacity:
  target_directions: []

resume_preferences:            # 简历编辑偏好（展示层），见 references/resume-editor.md
  layout_preset: standard | stable-band | career-index | project-focus | formal-document | minimal-space
  color_theme:                     # 24 套预设之一，或 custom
  custom_primary:                  # 自定义时保存主色；其余颜色派生
  font_family: yahei | simsun | simhei | dengxian | sourcehan | sourceserif
  page_target: flexible            # flexible 默认；用户明确选择时可设 one_page（旧 page_limit: 1 仅兼容读取）
  page_fit_status: fit | near_limit | overflow   # 仅记录工作台篇幅估算，不单独决定 delivery_stage
  page_margin: compact | normal | loose
  content_density: dense | balanced | airy
  section_order: [summary, jobs, projects, edu, quals]
  section_titles:                  # 固定章节展示名；不改变内部键
    summary: 职业概述
    jobs: 工作经历
    projects: 代表项目
    edu: 教育背景
    quals: 专业资格与证书
  hidden_sections: []
  emphasis: []

resume_content:                # 简历内容输入：资格证书（见 references/resume-editor.md）
  credentials_text:            # 工作台多行编辑值
  credentials: []              # 按换行派生的结构化条目

career_timeline: []
projects: []                  # 项目卡（PROJ-）
achievements: []              # 成果卡（ACH-）
methodologies: []             # 方法论卡（MTH-）
capabilities: []              # 能力卡（CAP-）
relationship_assets: []
lessons_learned: []
career_fatigue: {}
platform_dependency: {}
direction_assessments: []
growth_paths: []
job_matches: []
resume_versions: []
training_tasks: []            # TRN-
portfolio_items: []           # PORT-
validations: []               # VAL-
real_experience_plans: []     # EXP-
integration_calls: []         # INT-
update_history:
  - date:
    scope:                    # PROFILE / PROJ / ACH / MTH / CAP / DIR ...
    item_id:
    field:
    from:
    to:
    reason:
```

`update_history` 只记录影响成果事实、量化数字、能力等级、能力判断和方向结论的变更，不记录普通文字润色。

## 7. 时间线条目（TL-）

```yaml
- entry_id: TL-001
  period:                  # 起止时间，精确到月
  organization:            # 对外输出时使用通用称谓
  org_alias:               # 内部区分同名组织，如"律所A / 律所B"，不进入对外输出
  role:
  reporting_line:          # 汇报关系及其变化（仅记录与职责变化相关的部分）
  responsibilities: []     # 主要职责
  responsibility_changes: []  # 责任范围变化
  status: draft | pending_confirmation | confirmed
```

## 8. 专业判断卡（JUD-）

```yaml
judgment_id:
title:
rule:                    # 判断规则：在何种情形下如何取舍
derived_from: []         # 关联 PROJ-ID
applicable_scope:
limitations: []
evidence: []
status: draft | pending_confirmation | confirmed
```

## 9. 关系资产卡（REL-）

```yaml
relationship_id:
person_role:             # 角色而非姓名，如"前直属上级""合作律师"
relation_type: 了解贡献 | 可能推荐 | 专业信任
evidence: []
platform_bound: true | false   # 是否仅依附于原职务
note:
confidentiality: personal_only | do_not_disclose
```

规则：不记录私人联系方式，不导出或还原通讯录；对外输出中不出现可识别个人身份。

## 10. 教训卡（LES-）

```yaml
lesson_id:
title:
category: 已验证规律 | 情境经验 | 个人假设
context:
lesson:
source_projects: []      # 关联 PROJ-ID
limitations:             # 适用边界，不得把单一公司做法泛化为行业潜规则
```

## 11. 职业疲惫（career_fatigue）

```yaml
career_fatigue:
  problem_types: []        # 工作内容 | 责任权限 | 组织环境 | 专业方向 | 法律职业本身 | 工作方式
  primary_drains: []       # 主要消耗来源
  secondary_drains: []     # 次要消耗来源
  wants_to_keep: []
  wants_to_reduce: []
  wants_to_avoid: []       # 希望删除的内容（下一份工作彻底不再有）
  next_role_must_have: []  # 下一岗位必要条件
  next_role_dealbreakers: []  # 下一岗位否决条件
  worth_fighting_for: []   # 留在当前岗位时值得争取的高价值经验
  last_updated:
```

## 12. 平台依赖（platform_dependency）

```yaml
platform_dependency:
  portable: []               # 个人可迁移资产
  organization_adaptable: [] # 组织适配型资产（可迁移但需适配）
  platform_dependent: []     # 平台依赖型资产
  not_transferable: []       # 不可带走资产
```

## 13. 方向评估卡（DIR-）

```yaml
assessment_id:
direction:               # 方向名称，见 directions.md
type: preliminary_hypothesis | formal_diagnosis
dimensions:
  capability_fit: 高 | 中 | 低 | 信息不足
  interest_fit: 高 | 中 | 低 | 信息不足
  feasibility: 高 | 中 | 低 | 信息不足
  growth_return: 高 | 中 | 低 | 信息不足
meta_confidence: 高 | 中 | 低    # 对本次判断本身的把握
group: 即时可进入 | 表达优化后可进入 | 能力补齐后可进入 | 专业转型方向 | 探索方向 | 当前不优先方向
transition_potential:    # 仅重点转型方向使用（内部，不向用户展示结构）
  transferable_base: strong | partial | weak
  knowledge_learnability: high | medium | low
  simulation_value: high | medium | low
  portfolio_value: high | medium | low
  real_entry_accessibility: high | medium | low
  hard_gate_status: passable | uncertain | blocking
  overall: high_potential | conditional | exploratory | currently_unviable
evidence_links: []       # 关联 CAP- / PROJ- / ACH-ID
gaps: []
uncertainties: []
verification: []
continue_or_stop_conditions: []
last_updated:
```

## 14. 成长路径（GP-）

```yaml
path_id:
target_direction:        # 关联 DIR-ID
transferable_capabilities: []
knowledge_gaps: []
practice_gaps: []
transition_roles: []
learning_sequence: []
simulation_tasks: []
portfolio_tasks: []
real_experience_paths: []
continue_or_stop_conditions: []
```

## 15. 岗位匹配卡（JM-）

```yaml
match_id:
jd_source:
jd_date:
hard_requirements: []    # 硬门槛，单独展示，不被其他优势抵消
priority_map:            # P1 / P2 / P3 及 JD 文字依据
  - requirement:
    priority: P1 | P2 | P3
    jd_basis:            # JD 原文依据
evidence_mapping:
  - requirement:
    status: 直接证据 | 相邻证据 | 仅有自述 | 表达缺口 | 证据缺口 | 知识缺口 | 实务缺口 | 硬门槛缺口 | 现实条件冲突
    evidence_links: []   # 关联 CAP- / PROJ- / ACH-ID
role_classification: 现实方向 | 过渡方向 | 探索方向
application_conclusion: 建议优先投递 | 可以投递但需针对性准备 | 适合作为探索性投递 | 当前不建议优先投入 | 信息不足
conclusion_reason:
resume_focus: []
interview_risks: []
created:
```

## 16. 简历版本卡（RV-）

```yaml
resume_version_id:
package_id:              # 关联 AP- 定向投递包；跨包版本必须重新确认
design_intent_ref:       # 包内 design-intent.md；版式选择依据
target_jd:               # 关联 JM-ID 或目标岗位描述
fact_source:             # 固定指向同一 career_profile 版本，防止事实漂移
fact_source_version:     # 对应职业档案版本号
workbench_schema_version:
workbench_edited_at:
content_dirty:           # 工作台是否发生过内容改动
requires_fact_review:    # 投递前是否需要回顾问复核事实
blocking_issues: []               # 已识别的事实、隐私或所有权阻断
skill_delivery_approved: true | false  # 仅表示 Skill 是否认可主动交付；不得用于禁用用户导出
delivery_stage: draft | formal   # 交付阶段：核对稿 / 正式版
draft_reasons: []        # 核对稿原因（内部记录，词表见本节末）
identity_mode: real | anonymized | placeholder   # 名称状态，规则见 resume-editor.md
origin: skill_delivery | user_export       # 本例为字段定义，实际 YAML 实例只选一个值
review_status: PASS | CONDITIONAL_PASS | INTERNAL_DRAFT | BLOCKED | not_reviewed
risk_flags: []                             # 已知问题的提示记录
source_of_render: workbench      # 简历渲染唯一来源
content_snapshot_ref:            # 本次 data 快照的可追溯引用
content_hash:                    # 可选：仅实际计算规范化数据摘要后填写
section_titles:                  # 本次导出时的五个固定章节展示名
  summary:
  jobs:
  projects:
  edu:
  quals:
pdf_ref:
editor_ref:
style_snapshot:
  layout_recipe:         # standard | stable-band | career-index | project-focus | formal-document | minimal-space
  color_mode: block | line
  color_theme:
  custom_primary:
  font_family:
  page_fit_status:
  page_margin:
  content_density:
  visual_check_ref:
version_note:            # 本版侧重与调整说明
format: html | pdf | ats_text | word
supersedes:              # 被本版替代的核对稿版本（如 RV-001）
superseded_by:           # 若为核对稿，指向替代它的正式版本
created:
revision_history: []
```

版本规则：

- 每版必须属于一个 `AP-` 投递包，并记录 `design_intent_ref`；版式选择必须能追溯到设计意图。
- delivery_stage: draft 的版本不得记录为正式投递版本；
- page_fit_status 仅记录工作台篇幅估算，不单独决定 delivery_stage；正式版以实际 PDF 成品及事实、隐私、材料使用权等检查结果认定。
- page_overflow 仅作为旧备份的历史原因码兼容读取；新记录不得仅因该值生成 draft_reasons。
- 用户自行导出或调整篇幅不会清除 risk_flags，也不构成 Skill 的正式交付认定。
- requires_fact_review: true 时，delivery_stage 只能为 draft；
- draft 转 formal 时，应创建新的简历版本，或记录清楚的阶段变更、检查依据和生成时间；
- 核对稿和正式版不得使用相同文件名；
- 正式版生成后，原核对稿可以保留用于追溯，但必须通过 superseded_by 指向正式版本；
- 核对稿不改变职业档案中的事实确认状态；
- source_of_render 必须为 workbench；PDF、工作台和按需备份必须基于同一个已记录的内容快照，且章节标题、正文、条目、显隐和顺序一致。若系统实际实现规范化摘要，则各载体与版本卡记录相同的 content_hash；若尚未实现摘要，不得把 JSON 序列化文本称为哈希，改用 content_snapshot_ref 和逐项一致性检查。任一不一致，不交付正式版。
- `origin: user_export` 仅记录用户自行导出的编辑版本，不因工作台 PDF 导出而获得 PASS；`review_status` 默认为 not_reviewed。已记录风险保留在内部 `risk_flags`，不因用户导出、取消标识或调整篇幅而清除。
- `origin: skill_delivery` 的正式版必须通过事实、贡献、隐私、材料使用权和 PDF 成品检查；存在已知严重问题时，Skill 不交付或推荐该文件作为可投递简历。
- `skill_delivery_approved` 仅表示 Skill 是否认可主动交付；不得被工作台用于禁用用户导出。
- editor_delivery：type: workbench_link | embedded_workbench_html；bootstrap_data_included: true | false；import_required 必须为 false；JSON 备份不作为用户打开工作台的必需输入。

核对稿原因词表（内部记录；用户侧用自然语言说明，不显示字段值）：

```yaml
draft_reason_types:
  - page_overflow         # 旧版历史原因码；新记录不得仅因超过一页使用
  - sample_content_remaining
  - blank_resume
  - placeholder_remaining
  - fact_review_pending
  - visual_review_pending
  - identity_information_pending
  - content_selection_pending
  - confirmations_pending
```

### 名称状态与待办任务

```yaml
identity_mode: real | anonymized | placeholder
resume_tasks:            # 工作台检查页待办（内部结构；用户侧只显示标题、说明和操作按钮）
  - id:
    title:
    detail:
    target:
    severity: info | warning | blocking
```

同类问题必须合并；用户侧不显示 severity 等字段名。

## 17. 训练任务卡（TRN-）

```yaml
training_id:
version:
target_direction:
task_ref:
task_type: knowledge | simulation | tool_practice | guided_learning
skill_ref:               # 关联 SKILL-ID；内置模板训练时留空
objective:
scenario_type: synthetic | public_case | anonymized_real
difficulty: foundation | intermediate | advanced
status: planned | in_progress | submitted | revise | passed | stopped
submission_refs: []
validation_refs: []
material_refs: []
user_version_refs: []
machine_review_refs: []
independence_record:
  v1_completed_before_review: true | false
  reference_answer_viewed: true | false
  ai_used_before_v1: true | false
  disclosure_complete: true | false
proof_scope:
started_at:
completed_at:

# 允许流转：planned → in_progress → submitted；submitted → revise → submitted；
# submitted → passed；planned / in_progress / revise → stopped
```

## 18. 作品卡（PORT-）

```yaml
portfolio_id:
stage: validated | public_ready    # PORT 卡仅在验收通过后创建；exercise/candidate 为验收前材料阶段，不建 PORT 卡
public_ready_check:      # 全部通过后才能将 stage 改为 public_ready
  anonymization: passed | failed | not_applicable
  scenario_label: passed | failed
  user_role_statement: passed | failed
  ai_assistance_statement: passed | failed
  proof_scope_statement: passed | failed
  visual_review: passed | failed
target_direction:
scenario_type: synthetic | public_case | anonymized_real
deliverables:
source_training_refs: []
validation_ref:
public_version_ref:
user_contribution:
ai_assistance:
key_judgments:
proof_scope:
limitations:
created:
last_updated:
```

## 19. 验收卡（VAL-）

```yaml
validation_id:
object_ref:              # 关联 TRN- 或 PORT-ID
rubric_ref:              # 关联 RUBRIC-ID 或 training-rubrics.md 章节
reviewed_version:        # 被验收的版本号
critical_errors: []
revision_triggers: []
review_notes: []
result: passed | revise | not_passed
user_facing_outcome: portfolio_ready | revise_then_review | exercise_only | not_passed
reviewer_type: self | skill | mentor | real_project
created:

# 映射：passed → portfolio_ready；revise → revise_then_review；
# not_passed 且有学习价值 → exercise_only；not_passed 且存在重大问题 → not_passed
```

## 20. 真实经验计划卡（EXP-）

```yaml
experience_plan_id:
target_gap:
entry_type: current_role | internal_transfer | guided_project | public_interest
proposed_scope:
responsibility_boundary:
expected_deliverable:
evidence_to_retain:
privacy_constraints:
status: planned | proposed | accepted | in_progress | completed | unavailable | stopped
project_ref:
completion_review:
  actual_scope:
  user_role:
  decision_rights:
  deliverables_completed: []
  outcomes: []
  individual_contribution: []
  external_constraints: []
  evidence_basis: []
  project_creation: eligible | not_yet | not_eligible
  capability_review_needed: true | false
  direction_review_needed: true | false
outcome:

# 允许流转：planned → proposed → accepted → in_progress → completed；
# planned / proposed / accepted → unavailable | stopped；in_progress → stopped；
# completed 后进入项目事实核验
```

## 21. 外部 Skill 调用记录（INT-）

```yaml
call_id:
skill_id:                # 关联注册表 SKILL-ID
reviewed_commit:
call_snapshot:
  skill_id:
  reviewed_commit:
  adapter_version:
  task_id:
  user_submission_ref:
  input_classification: synthetic | public | anonymized_real
  privacy_check:
  fallback_template_ref:
call_date:
task:                    # 调用的 supported_tasks 之一
input_scope:             # 合成 / 公开 / 脱敏材料说明
privacy_check:
independence_setup:      # 用户首轮完成情况
output_status: usable | partially_usable | unusable | failed
output_used:             # 采纳 / 部分采纳 / 未采纳
independence_risk: none | low | high
schema_validation: passed | failed
privacy_recheck: passed | failed
user_response:
  accepted: []
  modified: []
  rejected: []
human_machine_split:     # 人机贡献记录
fallback_triggered: true | false
fallback_result:
status: logged | reviewed
```

## 22. 填写示例：成果卡

```yaml
achievement_id: ACH-003
statement: 独立审阅某供应商年度框架采购合同及 12 份补充协议，识别 3 处责任上限条款冲突并完成修订，合同按原计划签署
project_ref: PROJ-002
delivery_status: 已落地
attribution:
  company: [采购成本锁定的商务结果]
  team: [采购部门提供历史价格数据]
  individual: [条款冲突识别, 修订方案起草]
metrics:
  - value: 12 份补充协议
    source: 用户自行整理的合同台账摘要
    confirmation: confirmed
  - value: 采购金额约 800 万元
    source: 用户口述，无书面依据
    confirmation: unconfirmed
evidence:
  - source: 用户自行整理的合同台账摘要
    status: verified
confidence: high
resume_use: conditional
interview_use: allowed
claim_limit: 不得写为"主导采购谈判"；未确认金额不得写入简历
last_updated: 2026-09-23
```
