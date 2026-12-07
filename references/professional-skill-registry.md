# 专业 Skill 注册表

本表是本 Skill 的运行时依赖登记，用于区分设计参考、计划接入、测试中、可用和暂停使用的外部 Skill。**登记不等于接入**：只有 `integration_status: available` 且通过接入审查（工作流 N）的 Skill 才允许自动调用。

调用规则、输入最小化和降级路径见 [professional-skill-protocol.md](professional-skill-protocol.md)；许可证机器登记见 [license-register.yaml](license-register.yaml)；研究性借鉴记录见 [skill-borrowing.md](skill-borrowing.md)（仅研究，不参与运行时判断）。

## 1. 通用字段

```yaml
skill_id:
name:
parent_repository:          # 所属仓库；子 Skill 单独注册时必填
source_url:
subskill_path:              # 可调用的具体子 Skill 路径；仓库级来源留空
reviewed_commit:
reviewed_date:
license:
license_file:
commercial_use:
integration_mode: design_reference | controlled_dependency | local_adapter
integration_status: reference_only | planned | testing | available | suspended
adapter:
  entrypoint:
  input_schema:
  output_schema:
  timeout_policy:
  error_mapping:
directions: []
supported_tasks: []
required_inputs: []
prohibited_inputs: []
expected_outputs: []
training_mode:
  user_first_required: true
  review_only: true
experience_effect:
  knowledge: false
  simulation: false
  portfolio: false
  real_experience: false
proof_scope:
  can_prove: []
  cannot_prove: []
known_limitations: []
test_status:
  normal_cases: {status: not_run | passed | failed, evidence_refs: []}
  failure_cases: {status: not_run | passed | failed, evidence_refs: []}
  privacy_cases: {status: not_run | passed | failed, evidence_refs: []}
  independence_cases: {status: not_run | passed | failed, evidence_refs: []}
  fallback_cases: {status: not_run | passed | failed, evidence_refs: []}
  writeback_cases: {status: not_run | passed | failed, evidence_refs: []}
availability_review:
  result: pending | passed | failed
  reviewed_by:
  reviewed_at:
  unresolved_risks: []
validation_required: []
fallback:
  workflow:
  template_ref:
  action:
```

## 2. 注册项

### SKILL-PEVC-001：PE/VC 交易文件审阅

```yaml
skill_id: SKILL-PEVC-001
name: PE_VC_transaction_docs_review
source_url: https://github.com/hoangkiann-debug/PE_VC_transaction_docs_review
license: Apache-2.0
integration_mode: controlled_dependency
integration_status: testing
reviewed_commit: bce0c22374b2e5811af4d1f985e4153f07986bb6
reviewed_date: 2026-09-23
reviewed_by: 维护者
status_change_reason: commit、许可文件和适配器契约已固定，进入 testing；六类测试待执行
directions: [PE/VC投融资, 投融资并购与资本市场, 公司治理与董办]
adapter:
  entrypoint: skill/pe-vc-transaction-docs-review（技能包目录，入口 SKILL.md）
  input_schema: 合成/公开/脱敏交易文件包 + 用户立场 + 任务类型 + 用户 v1 引用
  output_schema: 问题提示/差异清单/检查问题，映射为复核意见；不得直接输出完整用户答案
  timeout_policy: 单次调用超时不重试，转内置模板
  error_mapping: 输出缺字段→unusable；调用失败→fallback
test_status:
  normal_cases: {status: not_run, evidence_refs: []}
  failure_cases: {status: not_run, evidence_refs: []}
  privacy_cases: {status: not_run, evidence_refs: []}
  independence_cases: {status: not_run, evidence_refs: []}
  fallback_cases: {status: not_run, evidence_refs: []}
  writeback_cases: {status: not_run, evidence_refs: []}
availability_review:
  result: pending
  reviewed_by: 待指定
  reviewed_at:
  unresolved_risks: [六类测试未执行]
known_limitations: [六类测试未执行；测试完成前不得标记 available]
supported_tasks:
  - 交易角色、流程和文件关系识别
  - 增资或认购协议、股东协议和章程审阅
  - 投资人特别权利识别
  - 多轮红线比较
  - 跨文件一致性检查
  - 问题清单与Major Issue List
  - 替代条款和谈判Fallback
  - 签署、交割和交割后事项清单
required_inputs:
  - 合成或公开交易文件
  - 明确的交易立场
  - 训练目标和难度
prohibited_inputs:
  - 未脱敏真实交易文件
  - 无权使用的原单位材料
expected_outputs:
  - 文件关系图
  - 条款问题清单
  - Major Issue List
  - 红线比较记录
  - 跨文件冲突表
  - 模拟交割清单
experience_effect:
  knowledge: true
  simulation: true
  portfolio: conditional_on_validation
  real_experience: false
proof_scope:
  can_prove:
    - 完成模拟交易文件审阅
    - 能识别常见特别权利和文件冲突
    - 能制作问题清单并解释部分判断
  cannot_prove:
    - 真实承办股权融资交易
    - 独立承担客户或交易责任
    - 独立完成签署和交割
validation_required:
  - 用户先独立完成首轮分析
  - 用户解释至少三个关键判断
  - 至少完成一次修订
  - 明确标注模拟性质
fallback:
  workflow: g-transition
  template_ref: training-cases/pevc-001/01_用户任务书.md
  action: 使用内置 PE/VC 案例包
```

### SKILL-LEGAL-WORKFLOW-001：中国法律工作流集合（仓库级来源）

```yaml
skill_id: SKILL-LEGAL-WORKFLOW-001
name: pa1nrui1/legal-skills
source_url: https://github.com/pa1nrui1/legal-skills
license: MIT
integration_mode: design_reference
integration_status: reference_only
note: 仓库含多个子 Skill，不直接标记 available；进入运行时前必须拆分为具体子 Skill 并逐一注册
```

以下子 Skill 独立登记（路径与 commit 待固定，当前均为 planned）：

#### SKILL-CONTRACT-REVIEW-001

```yaml
skill_id: SKILL-CONTRACT-REVIEW-001
name: 合同审查与起草训练
parent_repository: pa1nrui1/legal-skills
subskill_path: 待固定
license: MIT
integration_mode: controlled_dependency
integration_status: planned
directions: [合同与商务法务, 合同管理, 采购合规]
supported_tasks: [合同风险识别, 审查问题清单, 修改建议, 替代条款]
training_mode: { user_first_required: true, review_only: true }
adapter: { entrypoint: 待固定, input_schema: 待固定, output_schema: 待固定, timeout_policy: 待固定, error_mapping: 待固定 }
test_status:
  normal_cases: {status: not_run, evidence_refs: []}
  failure_cases: {status: not_run, evidence_refs: []}
  privacy_cases: {status: not_run, evidence_refs: []}
  independence_cases: {status: not_run, evidence_refs: []}
  fallback_cases: {status: not_run, evidence_refs: []}
  writeback_cases: {status: not_run, evidence_refs: []}
known_limitations: [待测试补充]
fallback: { workflow: g-transition, template_ref: 内置合同训练模板, action: 降级内置模板 }
```

#### SKILL-LEGAL-RESEARCH-001A

```yaml
skill_id: SKILL-LEGAL-RESEARCH-001A
name: 法规案例检索训练
parent_repository: pa1nrui1/legal-skills
subskill_path: 待固定
license: MIT
integration_mode: controlled_dependency
integration_status: planned
directions: [多个方向]
supported_tasks: [法规检索, 案例检索, 检索报告草稿]
training_mode: { user_first_required: true, review_only: true }
adapter: { entrypoint: 待固定, input_schema: 待固定, output_schema: 待固定, timeout_policy: 待固定, error_mapping: 待固定 }
test_status:
  normal_cases: {status: not_run, evidence_refs: []}
  failure_cases: {status: not_run, evidence_refs: []}
  privacy_cases: {status: not_run, evidence_refs: []}
  independence_cases: {status: not_run, evidence_refs: []}
  fallback_cases: {status: not_run, evidence_refs: []}
  writeback_cases: {status: not_run, evidence_refs: []}
known_limitations: [待测试补充；必须限定为复核，不替用户完成研究结论]
fallback: { workflow: g-transition, template_ref: 内置检索训练模板, action: 降级内置模板 }
```

#### SKILL-PRODUCT-LEGAL-001

```yaml
skill_id: SKILL-PRODUCT-LEGAL-001
name: 产品法务分析训练
parent_repository: pa1nrui1/legal-skills
subskill_path: 待固定
license: MIT
integration_mode: controlled_dependency
integration_status: planned
directions: [产品法务, 数据隐私与网络安全合规]
supported_tasks: [产品评审分析, 协议与规则审查]
training_mode: { user_first_required: true, review_only: true }
adapter: { entrypoint: 待固定, input_schema: 待固定, output_schema: 待固定, timeout_policy: 待固定, error_mapping: 待固定 }
test_status:
  normal_cases: {status: not_run, evidence_refs: []}
  failure_cases: {status: not_run, evidence_refs: []}
  privacy_cases: {status: not_run, evidence_refs: []}
  independence_cases: {status: not_run, evidence_refs: []}
  fallback_cases: {status: not_run, evidence_refs: []}
  writeback_cases: {status: not_run, evidence_refs: []}
known_limitations: [待测试补充]
fallback: { workflow: g-transition, template_ref: 内置产品法务训练模板, action: 降级内置模板 }
```

#### SKILL-REG-COMPLIANCE-001

```yaml
skill_id: SKILL-REG-COMPLIANCE-001
name: 监管合规监测与分析训练
parent_repository: pa1nrui1/legal-skills
subskill_path: 待固定
license: MIT
integration_mode: controlled_dependency
integration_status: planned
directions: [监管合规]
supported_tasks: [监管规则梳理, 差距分析, 整改清单]
training_mode: { user_first_required: true, review_only: true }
adapter: { entrypoint: 待固定, input_schema: 待固定, output_schema: 待固定, timeout_policy: 待固定, error_mapping: 待固定 }
test_status:
  normal_cases: {status: not_run, evidence_refs: []}
  failure_cases: {status: not_run, evidence_refs: []}
  privacy_cases: {status: not_run, evidence_refs: []}
  independence_cases: {status: not_run, evidence_refs: []}
  fallback_cases: {status: not_run, evidence_refs: []}
  writeback_cases: {status: not_run, evidence_refs: []}
known_limitations: [待测试补充]
fallback: { workflow: g-transition, template_ref: 内置监管合规训练模板, action: 降级内置模板 }
```

### SKILL-CONTRACT-001：合同审查训练

```yaml
skill_id: SKILL-CONTRACT-001
name: contract-copilot
source_url: https://github.com/cat-xierluo/legal-skills
license: to_be_verified_per_skill
license_file: 待核验到具体子目录或文件
commercial_use: unknown
integration_mode: controlled_dependency
integration_status: reference_only
note: 具体许可证未核验前不得进入 testing；确认后新建运行时注册项
directions: [合同与商务法务, 合同管理, 产品法务, 采购合规]
supported_tasks: [合同风险识别, 审查问题清单, 修改建议, 替代条款, 起草骨架]
required_inputs: [合成公开或脱敏合同, 用户代表立场, 训练目标]
expected_outputs: [风险清单, 修改建议, 替代条款, 判断说明]
experience_effect:
  knowledge: true
  simulation: true
  portfolio: conditional_on_license_and_validation
  real_experience: false
proof_scope:
  can_prove: [完成模拟合同审查, 能解释部分风险条款]
  cannot_prove: [独立处理真实重大合同, 真实谈判和落地经验]
fallback:
  workflow: d-capability
  action: 使用本地合同案例训练模板
```

### SKILL-LEGAL-RESEARCH-001：法律实务领域参考

```yaml
skill_id: SKILL-LEGAL-RESEARCH-001
name: claude-for-legal-ZH
source_url: https://github.com/CSlawyer1985/claude-for-legal-ZH
license: Apache-2.0
integration_mode: design_reference
integration_status: reference_only
directions: [数据合规, 监管合规, 产品法务, 公司治理, 争议解决]
supported_tasks: [中国法律领域分类, 典型任务拆解, 法律研究场景参考]
experience_effect:
  knowledge: false
  simulation: false
  portfolio: false
  real_experience: false
proof_scope:
  can_prove: []
  cannot_prove: [用户具备任何实务能力]
```

### SKILL-LEGAL-SCENE-001：法律工作场景分类参考

```yaml
skill_id: SKILL-LEGAL-SCENE-001
name: cat-xierluo/legal-skills
source_url: https://github.com/cat-xierluo/legal-skills
license: mixed
commercial_use: 工具类与专业类许可证不同，逐项核验
integration_mode: design_reference
integration_status: reference_only
directions: [多方向场景分类]
supported_tasks: [工作场景标签参考, 法律任务分类参考]
prohibited_inputs: []
prohibited_use:
  - 未核验许可证前复制或改编专业Skill内容
  - 未获许可的商业运行时调用
```

### SKILL-RESUME-001：岗位定制和 ATS 参考

```yaml
skill_id: SKILL-RESUME-001
name: tailored-resume-generator
source_url: https://github.com/anbeime/skill/tree/main/skills/tailored-resume-generator/tailored-resume-generator
license: no_clear_license
integration_mode: design_reference
integration_status: reference_only
directions: [求职交付]
supported_tasks: [JD解析, 关键词映射, ATS结构, 经历重排]
experience_effect:
  knowledge: false
  simulation: false
  portfolio: false
  real_experience: false
fallback:
  workflow: i-resume
```

### SKILL-RESUME-002：固定模板库与一页生成门参考

```yaml
skill_id: SKILL-RESUME-002
name: vibe-resume-skill
source_url: https://github.com/KevinYoung-Kw/vibe-resume-skill
license: CC BY-NC 4.0（署名—非商用，可演绎需署名）
integration_mode: design_reference
integration_status: reference_only
directions: [求职交付]
supported_tasks: [固定模板库, 一页生成门, 原始履历与岗位版本分离, 模板切换与重新平衡]
experience_effect:
  knowledge: false
  simulation: false
  portfolio: false
  real_experience: false
fallback:
  workflow: i-resume
```

### SKILL-RESUME-003：高密度履历生成与证据审计参考

```yaml
skill_id: SKILL-RESUME-003
name: ASu-resume-skills
source_url: https://github.com/Claycui828/ASu-resume-skills
license: MIT
integration_mode: design_reference
integration_status: reference_only
directions: [求职交付]
supported_tasks: [原子主张拆分, 夸大模式审计, 时态边界, 来源映射]
experience_effect:
  knowledge: false
  simulation: false
  portfolio: false
  real_experience: false
fallback:
  workflow: i-resume
```

### SKILL-RESUME-004：行业简历方法论参考（禁止演绎）

```yaml
skill_id: SKILL-RESUME-004
name: industry-resume-toolkit
source_url: https://github.com/shangsitongshizaitiantang/industry-resume-toolkit
license: CC BY-NC-ND 4.0（README 与 LICENSE 声明）
integration_mode: design_reference
integration_status: reference_only
directions: [求职交付]
supported_tasks: [信息卫生清单, 业务价值翻译, 经历挖掘追问, 保真原则]
experience_effect:
  knowledge: false
  simulation: false
  portfolio: false
  real_experience: false
fallback:
  workflow: i-resume
```

### SKILL-RESUME-005：一岗一简历与渲染分离参考

```yaml
skill_id: SKILL-RESUME-005
name: One-Job-One-Resume
source_url: https://github.com/wangzichang224-design/One-Job-One-Resume
license: MIT
integration_mode: design_reference
integration_status: reference_only
directions: [求职交付]
supported_tasks: [一岗一版本, 固定排版规范, build/render 分离, 先压缩元数据再缩字]
experience_effect:
  knowledge: false
  simulation: false
  portfolio: false
  real_experience: false
fallback:
  workflow: i-resume
```

### SKILL-EVIDENCE-001：职业证据结构参考

```yaml
skill_id: SKILL-EVIDENCE-001
name: ASu-skills
source_url: https://github.com/Hisn00w/ASu-skills
license: MIT
integration_mode: design_reference
integration_status: reference_only
directions: [职业资产盘点, 岗位匹配, 简历与面试]
supported_tasks: [事实与表达分离, 证据账本, 岗位证据矩阵, 多用途版本]
```

### SKILL-META-001：主路由架构参考

```yaml
skill_id: SKILL-META-001
name: lawskills-hub
source_url: https://github.com/harvard-lil/lawskills-hub
license: TBD
integration_mode: design_reference
integration_status: reference_only
directions: [Skill架构]
supported_tasks: [主路由与专项Skill组合参考, 独立rubric参考, 渐进式加载参考]
prohibited_use: [未明确许可前复制内容或作为运行依赖分发]
```

## 3. 状态流转

```text
reference_only → planned → testing → available → suspended
```

- `reference_only → planned`：确定存在可接入价值，许可证初步允许；
- `planned → testing`：固定 commit，选择具体子 Skill，建立适配器和输入输出结构；
- `testing → available`：通过正常、失败、隐私、独立性、作品验收和回写测试；
- 任一阶段发现许可证、隐私、维护或输出边界问题，可转为 `suspended`；
- `available` 的 commit 变化后自动回到 `testing`，不得静默升级版本。

## 4. 第一阶段接入范围

第一阶段只要求一个方向达到 `available`：**PE/VC 交易文件审阅（SKILL-PEVC-001）**。完成以下闭环后，才复制接入方法到其他方向：

```text
固定版本 → 适配器 → 安全输入 → 实际调用 → 失败降级 → 用户修订 → 作品验收 → 档案回写 → 回归测试
```

其余方向继续使用内置训练模板；`pa1nrui1/legal-skills` 的子 Skill 在拆分注册并通过测试前保持 `planned`。

### PE/VC 进入 testing 的最小条件

```yaml
reviewed_commit: 必填
reviewed_by: 必填
license_file: 必填
adapter:
  entrypoint: 必填
  input_schema: 必填
  output_schema: 必填
  timeout_policy: 必填
  error_mapping: 必填
fallback:
  template_ref: training-cases/pevc-001/01_用户任务书.md
```

2026-09-23 更新：上述条件已满足（commit `bce0c22374b2e5811af4d1f985e4153f07986bb6`，Release v0.1.16；许可证文件 `LICENSE`；适配器契约见注册项），状态已进入 `testing`；六类测试待执行，通过后方可 `available`。

## 5. 上线门槛

- 固定版本或 commit；
- 核验许可证和商业使用边界；
- 通过输入最小化与脱敏测试；
- 通过输入输出契约测试；
- 通过正常任务、失败任务和降级测试；
- 通过用户独立完成度、作品验收、经验边界和档案回写测试；
- 记录已知限制。

## 6. 维护规则

- 新增来源先登记为 `design_reference`，完成接入审查后才可升级状态；
- 每次状态变化记录 `reviewed_commit`、`reviewed_date` 和审查结论（见 [license-register.yaml](license-register.yaml)）；
- 许可证未核验或商业使用边界不清的，不得标记 `available`；
- 调用、失败和降级记录写入 INT- 卡，供周期更新对照。
