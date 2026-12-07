# 方向任务映射（机器任务唯一来源）

将职业资产和能力连接到方向、差距、专业任务、专业 Skill、作品证明和真实经验入口。能力名称逐字引用 [capability-dictionary.md](capability-dictionary.md)；本文件是机器任务的唯一来源，`transition-profiles.md` 只保留用户可读画像与索引。

每项任务的可运行性必须同时检查：材料文件实际存在、对应 Rubric 存在、材料允许用于用户训练、用户独立首轮安排已就绪。`material_status: ready` 与 `runtime_status: available` 是登记状态，不是对文件存在和调用成功的替代证明。外部 Skill 仅在注册表 `integration_status: available` 且调用门通过时使用；否则仅在对应内置材料和 Rubric 实际可用时走内置训练。内置材料未建成时只输出学习框架、材料准备清单或真实经验计划，不生成"已启动"的正式训练任务。分层与逐任务准入口径另见 [direction-training-layering.md](direction-training-layering.md)；本文件仍是任务与运行状态的唯一来源，不因方向层级或登记状态推定任务可运行，不另建平行任务清单。运行状态（`runtime_status: available`）不自动代表验收链就绪；验收标准仍为草稿或未定稿的任务须标注 `acceptance_status: practice_only`（仅供练习/训练反馈，不进入正式作品验收，直至标准定稿）。

字段约定：

```yaml
task_id:
direction_id:
name:
required_capabilities: []      # 能力词典标准名称
adjacent_capabilities: []
default_gap_type:
training_type: knowledge | tool_practice | simulation | real_experience
simulation_allowed: true | false | limited
simulation_limit:
portfolio_output:
rubric_ref:
skill_refs: []                 # 注册表子 Skill ID；未 available 时走内置模板
internal_template_ref:
material_status: ready | planned | blocked
runtime_status: available | unavailable | testing
real_experience_required_for: []
proof_scope:
  can_prove: []
  cannot_prove: []
```

## 1. 通用差距类型

```yaml
gap_types:
  expression_gap: 做过但没有写清楚
  evidence_gap: 可能具备但缺少代表案例
  knowledge_gap: 缺少规则、概念或领域知识
  tool_gap: 缺少专项工具或系统经验
  simulation_gap: 可通过模拟任务训练
  portfolio_gap: 缺少可展示和可解释的作品
  real_experience_gap: 必须通过真实项目补足
  industry_context_gap: 缺少行业语境和监管实践
  hard_gate_gap: 存在短期无法替代的硬条件
```

## 2. PE/VC 投融资

```yaml
direction_id: DIR-PEVC
core_tasks:
  - task_id: TASK-PEVC-001
    name: 交易流程与文件关系识别
    required_capabilities: [投融资与并购文件审阅, 公司治理与三会运作]
    adjacent_capabilities: [商业合同审查, 法律检索与法律研究]
    default_gap_type: knowledge_gap
    training_type: knowledge
    simulation_allowed: limited
    simulation_limit: 仅用于知识理解和文件关系练习；本任务不直接进入作品验收
    portfolio_output: null
    rubric_ref: RUBRIC-PEVC-ISSUE-LIST
    skill_refs: [SKILL-PEVC-001]
    internal_template_ref: training-cases/pevc-001/01_用户任务书.md
    material_status: ready
    runtime_status: available
    proof_scope:
      can_prove: [能识别常见交易角色、文件关系和文件冲突]
      cannot_prove: [真实参与融资项目]
  - task_id: TASK-PEVC-002
    name: 特别权利与核心条款审查
    required_capabilities: [投融资与并购文件审阅, 商业合同审查, 业务理解与商业模式分析]
    adjacent_capabilities: [公司治理与三会运作]
    default_gap_type: simulation_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 条款审查意见和替代条款
    rubric_ref: RUBRIC-PEVC-ISSUE-LIST
    skill_refs: [SKILL-PEVC-001]
    internal_template_ref: training-cases/pevc-001/02_合成增资协议.md
    material_status: ready
    runtime_status: available
    proof_scope:
      can_prove: [能识别特别权利和重大条款风险, 能给出替代条款方向]
      cannot_prove: [真实承担条款谈判责任]
  - task_id: TASK-PEVC-003
    name: 问题清单与 Major Issue List
    required_capabilities: [风险评估与风险分级, 管理层汇报]
    adjacent_capabilities: [商业合同审查]
    default_gap_type: portfolio_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 问题清单与 Major Issue List
    rubric_ref: RUBRIC-PEVC-ISSUE-LIST
    skill_refs: [SKILL-PEVC-001]
    internal_template_ref: training-cases/pevc-001/06_用户提交模板.md
    material_status: ready
    runtime_status: available
    proof_scope:
      can_prove: [能对问题分级并形成可执行清单]
      cannot_prove: [真实交易中的升级与决策]
  - task_id: TASK-PEVC-004
    name: 多轮红线与跨文件一致性
    required_capabilities: [投融资与并购文件审阅, 公司治理与三会运作]
    adjacent_capabilities: [合同全生命周期管理]
    default_gap_type: simulation_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 红线变更表和跨文件冲突表
    rubric_ref: RUBRIC-PEVC-ISSUE-LIST
    skill_refs: [SKILL-PEVC-001]
    internal_template_ref: training-cases/pevc-001/05_第二轮红线变更.md
    material_status: ready
    runtime_status: available
    proof_scope:
      can_prove: [能比较多轮修改并识别跨文件冲突]
      cannot_prove: [真实多轮谈判经验]
  - task_id: TASK-PEVC-005
    name: 签署和交割推进
    required_capabilities: [分工与项目管理, 外部律师与中介机构管理]
    adjacent_capabilities: [合同全生命周期管理]
    default_gap_type: real_experience_gap
    training_type: real_experience
    simulation_allowed: limited
    simulation_limit: 只能训练流程和清单，不能证明真实推进能力
    portfolio_output: 模拟交割清单
    rubric_ref: RUBRIC-PEVC-CLOSING-CHECKLIST
    skill_refs: [SKILL-PEVC-001]
    internal_template_ref: training-cases/pevc-001/templates/交割清单模板.md
    material_status: ready
    runtime_status: available
    acceptance_status: practice_only   # RUBRIC-PEVC-CLOSING-CHECKLIST 为草稿（2026-09-29 核定）；仅练习反馈，正式作品验收待标准定稿
    real_experience_required_for: [独立协调签署, 推进交割条件满足]
    proof_scope:
      can_prove: [能建立交割条件清单]
      cannot_prove: [真实推进交割]
hard_gates: [财务与报表基础, 中英文法律写作与翻译（审阅向）, 部分岗位要求交易平台背景]
real_paths: [内部融资投资项目, 股权或董办事项, 受指导交易项目]
```

## 3. 数据隐私与网络安全合规

```yaml
direction_id: DIR-DATA-PRIVACY
core_tasks:
  - task_id: TASK-PRIV-001
    name: 三法及配套规则框架
    required_capabilities: [数据隐私与网络安全合规, 法律检索与法律研究]
    default_gap_type: knowledge_gap
    training_type: knowledge
    simulation_allowed: true
    portfolio_output: 法规地图和适用分析
    rubric_ref: RUBRIC-DATA-REGULATION-MAP
    skill_refs: [SKILL-LEGAL-RESEARCH-001A]
    internal_template_ref: templates/data-privacy/regulation-map（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能建立法规框架和适用分析]
      cannot_prove: [真实合规责任]
  - task_id: TASK-PRIV-002
    name: 隐私政策和用户协议审查
    required_capabilities: [数据隐私与网络安全合规, 产品法务]
    adjacent_capabilities: [商业合同审查]
    default_gap_type: simulation_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 差距清单和修订稿
    rubric_ref: RUBRIC-DP-POLICY-REVIEW
    skill_refs: [SKILL-LEGAL-RESEARCH-001A, SKILL-CONTRACT-REVIEW-001]
    internal_template_ref: training-cases/dp-001/01_用户任务书.md
    material_status: ready
    runtime_status: available
    proof_scope:
      can_prove: [能完成模拟政策审查并提出修订]
      cannot_prove: [真实监管检查责任]
  - task_id: TASK-PRIV-003
    name: 个人信息保护影响评估
    required_capabilities: [数据隐私与网络安全合规, 风险评估与风险分级, 业务理解与商业模式分析]
    adjacent_capabilities: [法律检索与法律研究]
    default_gap_type: portfolio_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 模拟影响评估报告
    rubric_ref: RUBRIC-DATA-PIA
    skill_refs: [SKILL-LEGAL-RESEARCH-001A]
    internal_template_ref: templates/data-privacy/pia（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能按结构完成模拟评估]
      cannot_prove: [真实评估结论责任]
  - task_id: TASK-PRIV-004
    name: 数据事件和监管应对
    required_capabilities: [数据隐私与网络安全合规, 冲突处理与升级管理, 管理层汇报]
    default_gap_type: real_experience_gap
    training_type: real_experience
    simulation_allowed: limited
    simulation_limit: 只能证明流程理解
    portfolio_output: 模拟事件响应流程
    rubric_ref: RUBRIC-DATA-INCIDENT-DRILL
    skill_refs: []
    internal_template_ref: templates/data-privacy/incident-drill（待建）
    material_status: planned
    runtime_status: unavailable
    real_experience_required_for: [真实事件响应与监管沟通]
  - task_id: TASK-PRIV-005
    name: 监管问询整改与整改清单
    required_capabilities: [数据隐私与网络安全合规, 风险评估与风险分级]
    adjacent_capabilities: [管理层汇报, 产品法务]
    default_gap_type: simulation_gap
    training_type: simulation
    simulation_allowed: true
    simulation_limit: 只能训练整改对照与清单，不能证明真实监管应对
    portfolio_output: 整改状态对照表和整改清单
    rubric_ref: RUBRIC-DP-REMEDIATION
    skill_refs: [SKILL-LEGAL-RESEARCH-001A]
    internal_template_ref: training-cases/dp-001/05_第二轮监管问询变更.md
    material_status: ready
    runtime_status: available
    proof_scope:
      can_prove: [能区分整改状态并形成可执行整改清单]
      cannot_prove: [真实监管检查应对责任, 真实整改落地]
hard_gates: [系统规则知识, 部分岗位要求技术理解或 IAPP 类证书]
real_paths: [内部数据合规专项, 产品评审, 隐私政策维护, 数据条款审查]
direction_runtime_status: material_partially_ready（dp-001 案例包已建，TASK-PRIV-002/005 可运行；PIA 与事件演练材料待建）
```

## 4. 监管合规

```yaml
direction_id: DIR-REG-COMPLIANCE
core_tasks:
  - task_id: TASK-REG-001
    name: 行业监管框架
    required_capabilities: [监管合规, 行业监管框架理解, 法律检索与法律研究]
    default_gap_type: knowledge_gap
    training_type: knowledge
    simulation_allowed: true
    portfolio_output: 行业监管地图
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: [SKILL-REG-COMPLIANCE-001, SKILL-LEGAL-RESEARCH-001A]
    internal_template_ref: templates/reg-compliance/industry-map（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能梳理目标行业监管框架]
      cannot_prove: [真实监管应对经验]
  - task_id: TASK-REG-002
    name: 新规落地和整改
    required_capabilities: [监管合规, 体系建设, 培训与知识传递]
    adjacent_capabilities: [商业合同审查]
    default_gap_type: portfolio_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 差距分析和整改清单
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: [SKILL-REG-COMPLIANCE-001]
    internal_template_ref: templates/reg-compliance/gap-remediation（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能形成可执行整改清单]
      cannot_prove: [真实整改推进]
  - task_id: TASK-REG-003
    name: 监管问询和检查应对
    required_capabilities: [监管合规, 管理层汇报, 冲突处理与升级管理]
    default_gap_type: real_experience_gap
    training_type: real_experience
    simulation_allowed: limited
    simulation_limit: 只能训练回复结构与材料准备
    portfolio_output: 模拟监管回复
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: []
    internal_template_ref: templates/reg-compliance/inquiry-response（待建）
    material_status: planned
    runtime_status: unavailable
    real_experience_required_for: [独立承担监管沟通]
hard_gates: [目标行业监管经验, 部分岗位要求行业背景]
real_paths: [监管对接事项, 合规检查配合, 行业规则研究]
```

## 5. 产品法务

```yaml
direction_id: DIR-PRODUCT-LEGAL
core_tasks:
  - task_id: TASK-PROD-001
    name: 产品流程和法务介入点
    required_capabilities: [产品法务, 业务理解与商业模式分析]
    default_gap_type: knowledge_gap
    training_type: knowledge
    simulation_allowed: true
    portfolio_output: 产品评审流程图
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: [SKILL-PRODUCT-LEGAL-001]
    internal_template_ref: templates/product-legal/review-flow（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能识别法务介入节点]
      cannot_prove: [真实产品协作]
  - task_id: TASK-PROD-002
    name: 新产品法律评审
    required_capabilities: [产品法务, 风险评估与风险分级, 数据隐私与网络安全合规]
    adjacent_capabilities: [业务理解与商业模式分析]
    default_gap_type: simulation_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 模拟产品评审意见
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: [SKILL-PRODUCT-LEGAL-001]
    internal_template_ref: templates/product-legal/launch-review（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能给出可落地的评审意见]
      cannot_prove: [嵌入研发协作与灰度判断]
  - task_id: TASK-PROD-003
    name: 用户协议和营销规则
    required_capabilities: [产品法务, 广告与营销合规, 数据隐私与网络安全合规]
    adjacent_capabilities: [商业合同审查]
    default_gap_type: portfolio_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 协议修订包或营销清单
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: [SKILL-PRODUCT-LEGAL-001, SKILL-CONTRACT-REVIEW-001]
    internal_template_ref: templates/product-legal/terms-marketing（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能完成协议与规则修订]
      cannot_prove: [真实上线责任]
  - task_id: TASK-PROD-004
    name: 跨产品研发运营协作
    required_capabilities: [跨部门谈判, 业务理解与商业模式分析]
    default_gap_type: real_experience_gap
    training_type: real_experience
    simulation_allowed: limited
    simulation_limit: 不能充分证明嵌入协作和灰度判断
    portfolio_output: —
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: []
    internal_template_ref: templates/product-legal/embed-collaboration（待建）
    material_status: planned
    runtime_status: unavailable
    real_experience_required_for: [在研发节奏中持续嵌入评审]
hard_gates: [产品研发流程理解, 部分岗位偏好互联网经验]
real_paths: [产品评审, 用户协议维护, 营销活动审查, 新业务项目]
```

## 6. 法律运营

```yaml
direction_id: DIR-LEGAL-OPS
core_tasks:
  - task_id: TASK-OPS-001
    name: 法务流程优化
    required_capabilities: [体系建设, 分工与项目管理, 风险评估与风险分级]
    adjacent_capabilities: [合同全生命周期管理]
    default_gap_type: portfolio_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 流程现状图与优化方案
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: []
    internal_template_ref: templates/legal-ops/process-optimization（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能诊断流程并给出可实施方案]
      cannot_prove: [真实推动落地]
  - task_id: TASK-OPS-002
    name: 合同管理系统与 CLM 工具选型
    required_capabilities: [合同管理系统与 CLM 工具, 合同全生命周期管理, 业务理解与商业模式分析]
    default_gap_type: tool_gap
    training_type: tool_practice
    simulation_allowed: true
    portfolio_output: 需求清单和选型表
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: []
    internal_template_ref: templates/legal-ops/clm-selection（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能形成系统需求与选型分析]
      cannot_prove: [真实选型决策]
  - task_id: TASK-OPS-003
    name: 法务数据度量
    required_capabilities: [数据分析与可视化基础, 管理层汇报]
    adjacent_capabilities: [合同全生命周期管理]
    default_gap_type: tool_gap
    training_type: tool_practice
    simulation_allowed: true
    portfolio_output: 指标字典和仪表盘需求
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: []
    internal_template_ref: templates/legal-ops/metrics-dictionary（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能设计可度量的指标结构]
      cannot_prove: [真实数据治理]
  - task_id: TASK-OPS-004
    name: 外部律师预算和知识库
    required_capabilities: [预算与外部资源管理, 知识库与知识管理]
    default_gap_type: real_experience_gap
    training_type: real_experience
    simulation_allowed: false
    portfolio_output: —
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: []
    internal_template_ref: templates/legal-ops/budget-km（待建）
    material_status: planned
    runtime_status: unavailable
    real_experience_required_for: [真实预算管理与知识库运营]
hard_gates: [法务体系经验, 部分岗位要求系统落地经验]
real_paths: [流程改造, 系统上线, 数据汇报, 知识库建设]
```

## 7. 法律科技与 AI

```yaml
direction_id: DIR-LEGAL-AI
core_tasks:
  - task_id: TASK-AI-001
    name: 工具能力边界与场景分析
    required_capabilities: [AI 工具辅助法律工作, 法律检索与法律研究]
    default_gap_type: knowledge_gap
    training_type: knowledge
    simulation_allowed: true
    portfolio_output: 工具能力地图
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: [SKILL-LEGAL-RESEARCH-001A]
    internal_template_ref: templates/legal-ai/tool-map（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能说明工具能力边界与核验方法]
      cannot_prove: [真实治理落地]
  - task_id: TASK-AI-002
    name: 法律 AI 工具评测
    required_capabilities: [AI 工具辅助法律工作, 风险评估与风险分级, 数据分析与可视化基础]
    default_gap_type: portfolio_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 工具评测报告
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: [SKILL-LEGAL-RESEARCH-001A]
    internal_template_ref: templates/legal-ai/tool-evaluation（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能形成结构化评测报告]
      cannot_prove: [真实采购决策]
  - task_id: TASK-AI-003
    name: AI 输出核验流程
    required_capabilities: [AI 工具辅助法律工作, 体系建设, 法律检索与法律研究]
    default_gap_type: portfolio_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 核验流程和检查清单
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: []
    internal_template_ref: templates/legal-ai/verification-flow（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能设计核验流程与清单]
      cannot_prove: [真实组织落地]
  - task_id: TASK-AI-004
    name: AI 治理和使用规范
    required_capabilities: [体系建设, 数据隐私与网络安全合规, 培训与知识传递]
    default_gap_type: simulation_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: AI 使用规范草案
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: []
    internal_template_ref: templates/legal-ai/ai-policy（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能起草规范草案]
      cannot_prove: [真实制度推行]
hard_gates: [技术理解能力, 部分岗位要求产品或工程背景]
real_paths: [部门工具试点, 内部使用规范, 选型和复核流程]
```

## 8. 合同管理

```yaml
direction_id: DIR-CLM
core_tasks:
  - task_id: TASK-CLM-001
    name: 合同生命周期流程
    required_capabilities: [合同全生命周期管理, 体系建设]
    adjacent_capabilities: [商业合同审查]
    default_gap_type: portfolio_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 生命周期流程图
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: [SKILL-CONTRACT-REVIEW-001]
    internal_template_ref: templates/clm/lifecycle-map（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能设计生命周期流程]
      cannot_prove: [真实运行责任]
  - task_id: TASK-CLM-002
    name: 模板体系和风险分级
    required_capabilities: [商业合同审查, 合同起草与条款设计, 风险评估与风险分级]
    default_gap_type: simulation_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 模板清单和审查 SLA
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: [SKILL-CONTRACT-REVIEW-001]
    internal_template_ref: templates/clm/template-sla（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能建立模板与分级逻辑]
      cannot_prove: [真实大批量运行]
  - task_id: TASK-CLM-003
    name: 台账履行节点和数据分析
    required_capabilities: [合同全生命周期管理, 数据分析与可视化基础]
    default_gap_type: tool_gap
    training_type: tool_practice
    simulation_allowed: true
    portfolio_output: 台账字段和预警方案
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: []
    internal_template_ref: templates/clm/ledger-warning（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能设计台账字段与预警]
      cannot_prove: [真实履行管理量级]
  - task_id: TASK-CLM-004
    name: 合同管理系统上线
    required_capabilities: [合同管理系统与 CLM 工具, 分工与项目管理]
    default_gap_type: real_experience_gap
    training_type: real_experience
    simulation_allowed: limited
    simulation_limit: 可做需求清单，不能替代上线经验
    portfolio_output: 需求清单
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: []
    internal_template_ref: templates/clm/system-launch（待建）
    material_status: planned
    runtime_status: unavailable
    real_experience_required_for: [系统上线与迁移]
  - task_id: TASK-CLM-005
    name: 法律英语·英文服务合同审阅（跨方向复用）
    required_capabilities: [中英文法律写作与翻译, 商业合同审查]
    adjacent_capabilities: [跨部门谈判]
    default_gap_type: simulation_gap
    training_type: simulation
    simulation_allowed: true
    simulation_limit: 仅训练英文条款审阅与修改建议，不能证明真实英文谈判或独立起草复杂英文合同
    portfolio_output: 英文合同问题清单与修改建议
    rubric_ref: RUBRIC-ENGLISH-CONTRACT-REVIEW
    skill_refs: []
    internal_template_ref: training-cases/english-001/01_用户任务书.md
    material_status: ready
    runtime_status: available
    acceptance_status: practice_only   # Rubric v1 草稿（2026-09-29 建）：仅练习反馈，正式作品验收待定稿
    proof_scope:
      can_prove: [能按结构审阅英文服务合同并输出问题清单与修改建议]
      cannot_prove: [真实英文谈判, 独立起草复杂英文合同, 真实交易经验]
  - task_id: TASK-CLM-006
    name: 法律英语·英文工作沟通（书面代理）
    required_capabilities: [中英文法律写作与翻译, 跨部门谈判]
    adjacent_capabilities: [管理层汇报]
    default_gap_type: simulation_gap
    training_type: simulation
    simulation_allowed: true
    simulation_limit: 仅训练书面准备（简报/问答/谈判要点/邮件）；不能证明发音、实时听力或真实会议经验
    portfolio_output: 英文会议材料包（简报/问答/要点/邮件）
    rubric_ref: RUBRIC-ENGLISH-WORKING-LANGUAGE
    skill_refs: []
    internal_template_ref: training-cases/english-001/04_任务书_英文工作沟通.md
    material_status: ready
    runtime_status: available
    acceptance_status: practice_only   # Rubric v1 草稿（2026-09-29 建）：仅练习反馈，正式作品验收待定稿
    proof_scope:
      can_prove: [能用英文完成工作场景的书面准备]
      cannot_prove: [发音与口语流利度, 实时听力理解, 真实会议与谈判经验]
hard_gates: [大批量合同经验, 系统落地经验可能是关键要求]
real_paths: [流程优化, 台账履行管理, 系统上线配合]
```

## 9. 公司治理与董办

```yaml
direction_id: DIR-GOVERNANCE
core_tasks:
  - task_id: TASK-GOV-001
    name: 三会运作和会议文件包
    required_capabilities: [公司治理与三会运作, 法律意见书写作]
    adjacent_capabilities: [商业合同审查]
    default_gap_type: simulation_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 模拟会议文件包
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: [SKILL-LEGAL-RESEARCH-001A]
    internal_template_ref: templates/governance/meeting-pack（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能完成程序与文件能力]
      cannot_prove: [真实信息披露责任]
  - task_id: TASK-GOV-002
    name: 章程和治理制度
    required_capabilities: [公司治理与三会运作, 体系建设]
    adjacent_capabilities: [合同起草与条款设计]
    default_gap_type: portfolio_gap
    training_type: simulation
    simulation_allowed: true
    portfolio_output: 章程重点条款或制度草案
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: [SKILL-LEGAL-RESEARCH-001A]
    internal_template_ref: templates/governance/charter-policy（待建）
    material_status: planned
    runtime_status: unavailable
    proof_scope:
      can_prove: [能起草治理条款与制度]
      cannot_prove: [真实治理运行]
  - task_id: TASK-GOV-003
    name: 股权事务和激励
    required_capabilities: [公司治理与三会运作, 投融资与并购文件审阅]
    default_gap_type: real_experience_gap
    training_type: real_experience
    simulation_allowed: false
    portfolio_output: —
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: []
    internal_template_ref: templates/governance/equity（待建）
    material_status: planned
    runtime_status: unavailable
    real_experience_required_for: [真实股权事务处理]
  - task_id: TASK-GOV-004
    name: 信息披露和资本市场协作
    required_capabilities: [公司治理与三会运作, 管理层汇报]
    default_gap_type: hard_gate_gap
    training_type: real_experience
    simulation_allowed: limited
    simulation_limit: 不能替代上市或拟上市直接经验
    portfolio_output: —
    rubric_ref: 通用九维（training-rubrics.md §1）
    skill_refs: []
    internal_template_ref: templates/governance/disclosure（待建）
    material_status: planned
    runtime_status: unavailable
    real_experience_required_for: [资本市场程序与信息披露]
hard_gates: [上市或拟上市经验偏好, 部分岗位要求资本市场经验]
real_paths: [三会事项, 股权变更, 治理制度修订, 拟上市或新三板过渡岗位]
```

## 10. 通用运行规则

1. 表达缺口直接优化表达，不进入训练；
2. 证据缺口优先寻找真实代表案例；
3. 知识缺口先安排学习任务；
4. 模拟缺口才调用实务 Skill；
5. 外部 Skill 完整代做不能自动成为用户作品；
6. 作品入库前必须通过验收并披露 AI 辅助范围；
7. 真实经验缺口不能由课程、证书、模拟或作品替代；
8. 硬门槛单独展示，不能被优势抵消；
9. 完成训练后重新判断方向阶段，但不自动升级实务能力；
10. 所有 `skill_refs` 未达到 available 时，先验证 `internal_template_ref` 指向的材料确实存在、可用且对应 Rubric 已准备；通过后才能走内置训练。模板标为"待建"、路径缺失或 Rubric 缺失时，不得称训练可运行，不得进入作品验收；改为学习框架或材料准备清单，并记录阻断原因。
11. `training_type: knowledge` 的任务可以产出学习记录或练习材料，但不得仅因填写了 `portfolio_output` 就自动进入作品验收。若用户在独立首轮、复核和修订后形成可验收的模拟交付物，须另建 `simulation` 任务并明确其 Rubric、材料和证明范围。
12. `simulation_allowed: limited` 仅允许训练清单或流程理解，不证明真实执行；`simulation_allowed: false` 不创建模拟任务。真实经验和硬门槛缺口继续走工作流 M 或明确"暂不可补"。
