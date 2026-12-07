# 法律职业能力词典

供工作流 D（能力等级审计）、E（方向诊断）和 H（JD 匹配）共同引用。评级对象必须是本词典中的具体能力，或用户自定义的、同等具体程度的能力；不得输出整体评级。

## 1. 专业能力

- 商业合同审查（可按合同类型细分：买卖、采购、经销、服务、技术开发等）；
- 合同起草与条款设计；
- 争议解决与诉讼管理（含仲裁、执行、外部律师管理）；
- 公司治理与三会运作（含董办事务、股权事务）；
- 劳动用工（招聘入职、离职处理、劳动争议、规章制度）；
- 数据隐私与网络安全合规；
- 监管合规（行业监管对接、行政处罚应对）；
- 知识产权（商标、专利、著作权、商业秘密）；
- 投融资与并购文件审阅（增资或认购协议、股东协议、章程、SPA）；
- 反垄断与反不正当竞争；
- 广告与营销合规；
- 进出口与贸易合规；
- 法律检索与法律研究；
- 法律意见书写作；
- 产品法务（产品上线评审、用户协议、隐私政策）。

## 2. 业务能力

- 业务理解与商业模式分析；
- 行业监管框架理解；
- 财务与报表基础（读懂审计报告、理解交易文件中的财务指标）；
- 风险评估与风险分级；
- 合同全生命周期管理。

## 3. 协作能力

- 跨部门谈判；
- 管理层汇报；
- 外部律师与中介机构管理；
- 冲突处理与升级管理；
- 培训与知识传递；
- 中英文法律写作与翻译。

## 4. 管理能力

- 体系建设（制度、流程、合规体系设计）；
- 团队培养与复核；
- 分工与项目管理；
- 预算与外部资源管理；
- 知识库与知识管理。

## 5. 工具能力

- 合同管理系统与 CLM 工具；
- 法律数据库与检索工具；
- AI 工具辅助法律工作（含对 AI 输出的核验）；
- 数据分析与可视化基础。

## 使用规则

- 等级（L1 至 L5）必须挂到具体能力，不得给出笼统整体评级；
- 词典未覆盖时用户可自定义能力名称，但必须足够具体、可被证据支持或反驳；
- AI 工具辅助产出不得直接计为用户能力，只计用户对输出的核验与判断；
- 方向诊断和 JD 匹配引用本词典的能力名称，保持口径一致。

## 重点能力扩展字段

八项重点能力增加稳定 `capability_id` 与训练/证明边界字段，供工作流 K/L/M 使用；不得使用方向名称（如"法律运营""法律科技与 AI"）作为评级对象。

其余能力按需补充（沿用上方字段约定；未列出的能力不自动具备训练/证明边界字段）。

```yaml
capability_id: CAPDEF-PEVC-REVIEW
capability: 投融资与并购文件审阅
category: 专业
observable_tasks: [识别交易角色与文件关系, 审查特别权利和核心条款, 制作问题清单与 Major Issue List, 红线比较与跨文件一致性检查]
direct_evidence: [真实参与交易文件工作并承担责任]
adjacent_evidence: [复杂合同审查, 公司治理与股权事务, 多版本合同比较]
simulation_evidence: [基于合成或公开交易文件的模拟审阅与修订]
real_experience_required_for: [独立承办交易, 承担签署与交割责任]
```

```yaml
capability_id: CAPDEF-DATA-PRIVACY
capability: 数据隐私与网络安全合规
category: 专业
observable_tasks: [法规适用分析, 隐私政策与用户协议审查, 影响评估, 数据事件流程]
direct_evidence: [真实合规专项或监管应对经历]
adjacent_evidence: [合同数据条款, 产品协议审查, 合规风险评估]
simulation_evidence: [模拟 PIA、政策修订、事件流程演练]
real_experience_required_for: [真实事件响应与监管应对责任]
```

```yaml
capability_id: CAPDEF-REG-COMPLIANCE
capability: 监管合规
category: 专业
observable_tasks: [监管框架定位, 整改清单编制, 问询回复准备]
direct_evidence: [真实监管对接或检查配合]
adjacent_evidence: [制度建设, 合规培训, 处罚应对协助]
simulation_evidence: [模拟监管回复与整改方案]
real_experience_required_for: [独立承担监管应对]
```

```yaml
capability_id: CAPDEF-PRODUCT-LEGAL
capability: 产品法务
category: 专业
observable_tasks: [产品评审意见, 协议与营销规则审查, 上线风险评估]
direct_evidence: [真实产品评审或协议维护经历]
adjacent_evidence: [营销合规, 数据条款, 用户协议审查]
simulation_evidence: [模拟产品评审与协议修订]
real_experience_required_for: [嵌入研发协作与灰度判断]
```

```yaml
capability_id: CAPDEF-CLM
capability: 合同全生命周期管理
category: 业务
observable_tasks: [流程设计, 模板与分级, 台账与节点跟踪, 数据分析]
direct_evidence: [真实管理合同流程或系统]
adjacent_evidence: [合同审查, 台账维护, 流程优化]
simulation_evidence: [生命周期流程与预警方案设计]
real_experience_required_for: [真实 CLM 系统上线与运行责任]
```

```yaml
capability_id: CAPDEF-LEGAL-OPS-PROCESS
capability: 法务流程诊断与优化
category: 管理
observable_tasks:
  - 描绘现状流程
  - 识别瓶颈和重复环节
  - 设计责任、时限和升级机制
  - 形成可实施改进方案
direct_evidence:
  - 真实推动法务流程调整并承担交付责任
adjacent_evidence:
  - 审批流程设计
  - 合同管理机制
  - 知识库建设
simulation_evidence:
  - 流程现状图和优化方案
real_experience_required_for:
  - 跨部门推动落地
  - 真实运营效果复盘
```

```yaml
capability_id: CAPDEF-LEGAL-AI-EVAL
capability: 法律 AI 工具评测与核验流程设计
category: 工具
observable_tasks:
  - 识别工具适用场景和能力边界
  - 设计测试集和核验方法
  - 分析错误类型和风险
  - 设计人工复核与升级流程
direct_evidence:
  - 真实参与工具试点、选型或核验机制落地
adjacent_evidence:
  - AI 工具辅助法律工作
  - 知识库建设
  - 流程自动化
simulation_evidence:
  - 工具评测报告
  - 核验流程和检查清单
real_experience_required_for:
  - 组织内工具部署与治理责任
```

```yaml
capability_id: CAPDEF-GOVERNANCE
capability: 公司治理与三会运作
category: 专业
observable_tasks: [三会文件包, 章程与制度, 股权事务支持, 信息披露配合]
direct_evidence: [真实三会或股权事务经历]
adjacent_evidence: [章程审查, 治理制度修订, 法律意见书写作]
simulation_evidence: [模拟会议文件包与制度草案]
real_experience_required_for: [信息披露与资本市场程序责任]
```
