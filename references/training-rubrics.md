# 训练与作品验收标准（Rubrics）

供工作流 K（训练）、L（验收）和 N（接入审查）使用。检查结果不展示评分，只输出自然语言结论和修改意见。

## 1. 通用验收维度（九项）

1. 问题识别：能否独立发现关键问题，而不是罗列表面条款；
2. 法律依据：依据是否准确、是否区分法律风险与商业判断；
3. 专业判断：是否体现取舍、优先级和替代方案；
4. 商业与执行约束：是否考虑落地成本、时间、业务影响；
5. 文件一致性：多文件任务的定义、金额、权利和条款是否一致；
6. 解释能力：用户能否用自己的话解释关键判断和取舍；
7. AI 辅助披露：人机贡献是否分开记录并如实披露；
8. 修订记录：至少完成一次基于反馈的修订；
9. 脱敏与标注：材料已脱敏，作品明确标注模拟性质。

## 2. 难度期望

- foundation：能发现问题、给出初步依据；
- intermediate：能给出替代方案并解释取舍；
- advanced：能处理多文件冲突、模拟谈判立场并形成完整问题清单。

## 3. 结果四级（仅用户侧使用）

- 可以进入作品集；
- 修改后可进入作品集；
- 仅适合作为练习记录；
- 暂不通过。

内部记录结果、依据和待修订项（VAL- 卡），不向用户展示评分或维度名称。

## 4. 独立性检查

- 用户是否先于 Skill 完成首轮？
- 核心判断是否由用户给出（Skill 只做复核与提示）？
- 若 Skill 提供了关键结论，是否已由用户解释并改写为自己的判断？
- 用户是否查看过参考答案（internal 材料、他人答案或课前答案）？

任一不成立，不得进入作品集。

## 5. 通用一票否决项

以下任一成立，不得进入作品集：

- 用户未完成独立首轮；
- 核心判断全部来自 Skill 或他人；
- 使用未脱敏或无权使用的真实材料；
- 关键法律依据明显错误且影响结论；
- 作品对外表述会误导为真实承办经验；
- 用户不能解释主要结论和取舍；
- 未记录 AI 辅助范围；
- 未完成必要修订。

## 6. 可修改问题（不构成否决）

- 问题优先级不清；
- 依据不足但结论方向基本合理；
- 替代方案不够具体；
- 商业和执行约束考虑不足；
- 文件结构、表达和一致性问题；
- 证明范围说明不完整。

## 7. 专项 Rubric 模板

```yaml
rubric_id:
direction:
task:
critical_requirements: []
major_dimensions: []
critical_errors: []
revision_triggers: []
proof_scope:
  can_prove: []
  cannot_prove: []
```

## 8. PE/VC 专项标准

```yaml
rubric_id: RUBRIC-PEVC-ISSUE-LIST
critical_requirements:
  - 正确识别交易文件关系和用户立场
  - 识别影响控制权、经济权利、退出和责任分配的核心条款
  - 问题清单包含问题、风险、优先级、建议和待确认事项
major_dimensions:
  - 特别权利识别
  - 跨文件一致性
  - 优先级与升级建议
  - 替代条款和 Fallback
  - 可执行性
critical_errors:
  - 混淆投资人和创始股东立场
  - 遗漏重大控制权或退出条款
  - 将模拟任务表述为真实交易经验
revision_triggers:
  - 风险已识别但优先级不清
  - 替代条款缺少商业理由
  - 待确认事项与确定结论混在一起
proof_scope:
  can_prove:
    - 能识别常见特别权利
    - 能建立问题清单并进行跨文件检查
  cannot_prove:
    - 真实承办交易
    - 独立推进谈判、签署和交割
```

## 9. 数据隐私专项标准

```yaml
rubric_id: RUBRIC-DATA-PIA
critical_requirements:
  - 识别处理目的、数据类型、主体和流程
  - 区分合法性基础、必要性和风险缓解措施
  - 明确剩余风险和升级事项
major_dimensions:
  - 法规适用
  - 数据流程完整性
  - 风险识别
  - 缓解措施
  - 可执行性
critical_errors:
  - 法律依据明显错误
  - 忽略敏感个人信息或未成年人数据
  - 把模板填写等同于真实影响评估经验
revision_triggers:
  - 数据流程图不完整
  - 合法性基础与必要性分析混淆
  - 缓解措施无法执行
proof_scope:
  can_prove:
    - 能按结构完成模拟政策审查或影响评估
  cannot_prove:
    - 真实数据事件响应
    - 真实监管检查责任
```

```yaml
rubric_id: RUBRIC-DATA-REGULATION-MAP
critical_requirements:
  - 法规框架覆盖三法与配套规则
  - 适用分析区分处理场景
major_dimensions: [框架完整性, 适用准确性, 更新标注]
revision_triggers: [框架缺主要配套规则, 适用结论无依据]
proof_scope:
  can_prove: [能建立法规地图]
  cannot_prove: [真实合规责任]
```

```yaml
rubric_id: RUBRIC-DATA-POLICY-REVIEW
critical_requirements:
  - 识别处理目的、数据类型和主体
  - 区分合法性基础与必要性
  - 提出可执行修订
major_dimensions: [条款覆盖, 差距分析, 修订可执行性]
revision_triggers: [缺失敏感信息条款, 修订无优先级]
proof_scope:
  can_prove: [能完成模拟政策审查]
  cannot_prove: [真实监管检查责任]
```

```yaml
rubric_id: RUBRIC-DATA-INCIDENT-DRILL
critical_requirements:
  - 事件分级与上报路径清楚
  - 处置步骤和证据留存合理
  - 标注模拟无法验证的部分
major_dimensions: [分级准确性, 流程完整性, 沟通对象]
revision_triggers: [缺少上报时限, 未区分模拟与真实动作]
proof_scope:
  can_prove: [能完成桌面演练]
  cannot_prove: [真实事件响应]
```

## 10. 数据隐私案例包专项标准（dp-001）

```yaml
rubric_id: RUBRIC-DP-POLICY-REVIEW
applies_to: training-cases/dp-001
critical_requirements:
  - 正确识别隐私政策告知与同意义务缺口和公司合规侧立场
  - 识别一揽子同意、敏感个人信息单独同意、第三方共享披露、跨境、儿童规则等高风险问题
  - 识别委托处理协议的委托范围、转委托、通知时限、返还删除与责任分配问题
  - 问题清单包含问题、条款定位、风险说明、严重级别和整改方向
major_dimensions:
  - 告知与同意义务
  - 敏感个人信息与特殊群体
  - 第三方共享与 SDK 披露
  - 数据存储、跨境与留存
  - 用户权利响应机制
  - 跨文件一致性
critical_errors:
  - 法律依据明显错误并影响主要结论
  - 遗漏敏感个人信息或儿童规则等重大风险
  - 将模拟审查表述为真实合规项目经验
revision_triggers:
  - 问题已识别但优先级不清
  - 整改建议缺少依据或不可执行
  - 待确认事项与确定结论混在一起
proof_scope:
  can_prove:
    - 能完成模拟隐私政策与委托处理协议审查
    - 能核查产品数据流向与对外承诺的一致性
  cannot_prove:
    - 真实承办数据合规项目
    - 真实应对监管检查
```

```yaml
rubric_id: RUBRIC-DP-REMEDIATION
applies_to: training-cases/dp-001
critical_requirements:
  - 能区分已整改、部分整改、未整改和新引入问题，不直接采信自报状态
  - 能识别整改后文件之间的版本错位
  - 整改清单含问题、依据、措施、责任方、期限、优先级与验证方式
major_dimensions:
  - 整改状态判定
  - 新引入问题识别
  - 清单可执行性
  - 跨文件同步
critical_errors:
  - 把部分整改判定为已整改并据此放行
  - 遗漏新引入的高风险问题
  - 将模拟整改表述为真实监管应对经验
revision_triggers:
  - 整改清单缺责任方、期限或验证方式
  - 整改状态判定无依据
proof_scope:
  can_prove:
    - 能建立整改清单并进行问询整改对照分析
  cannot_prove:
    - 真实监管检查应对责任
    - 真实整改落地
```

## 11. 按方向的附加要点

- PE/VC：文件关系图是否完整；特别权利是否识别；Major Issue List 是否可执行；
- 数据隐私：法条适用与合法性基础是否准确；影响评估结构是否完整；
- 监管合规：监管框架定位是否准确；整改清单是否可执行；
- 产品法务：是否区分法律风险与产品体验；评审意见是否可落地；
- 合同管理：模板与分级逻辑是否自洽；流程是否可运行；
- 法律运营：指标是否可度量；流程方案是否可实施；
- 法律科技与 AI：是否说明工具能力边界与核验方法；
- 公司治理：三会文件包是否完整；权限与程序是否正确。

## 12. 结果决策规则

- 存在一票否决项：暂不通过；
- 无一票否决，但关键要求未达到：修改后可进入作品集；
- 仅完成学习或大部分核心判断依赖提示：仅适合作为练习记录；
- 关键要求达到、用户能解释判断、至少完成一次修订：可以进入作品集；
- 是否达到 public_ready 由作品政策单独检查。

## 13. PE/VC 交割清单专项标准（草稿）

> 草稿标准：仅用于训练反馈，不承担作品验收结论。对应任务 TASK-PEVC-005 当前标注 `acceptance_status: practice_only`——可练习，暂不进入正式作品验收；待本标准定稿后另行评估。

```yaml
rubric_id: RUBRIC-PEVC-CLOSING-CHECKLIST
critical_requirements:
  - 能建立交割先决条件清单并标注责任方
  - 能区分文件交付、款项、登记和同意事项
  - 能标注无法在模拟中验证的部分
  - 说明签署、付款、工商变更和交割确认的依赖关系
major_dimensions:
  - 清单完整性
  - 责任与顺序
  - 风险与例外
critical_errors:
  - 将清单填写写成真实交割经验
  - 把尚未满足的条件写为已完成
revision_triggers:
  - 清单缺少责任方、期限或状态
  - 未区分模拟事项和真实项目事项
proof_scope:
  can_prove:
    - 能建立交割条件清单
  cannot_prove:
    - 真实推进交割
```

## 14. 案例包验收映射

```yaml
rubric_id: RUBRIC-PEVC-CASE-PACK-001
applies_to: training-cases/pevc-001
issue_list_ref: RUBRIC-PEVC-ISSUE-LIST
closing_ref: RUBRIC-PEVC-CLOSING-CHECKLIST
difficulty_rules:
  foundation: internal_验收说明.md foundation
  intermediate: internal_验收说明.md intermediate
  advanced: internal_验收说明.md advanced
equivalent_issue_rule: internal_参考问题清单.md 等效问题计入规则
```

> 映射约束：PE/VC 案例包映射中的 `closing_ref`（RUBRIC-PEVC-CLOSING-CHECKLIST）为草稿（见 §13）。涉及交割清单部分的验收按 §13 的 `practice_only` 限制处理——可作练习和训练反馈，不产生正式作品验收结论。

```yaml
rubric_id: RUBRIC-DP-CASE-PACK-001
applies_to: training-cases/dp-001
policy_review_ref: RUBRIC-DP-POLICY-REVIEW
remediation_ref: RUBRIC-DP-REMEDIATION
difficulty_rules:
  foundation: internal_验收说明.md foundation
  intermediate: internal_验收说明.md intermediate
  advanced: internal_验收说明.md advanced
equivalent_issue_rule: internal_参考问题清单.md 等效问题计入规则
```

```yaml
rubric_id: RUBRIC-ENGLISH-CASE-PACK-001
applies_to: training-cases/english-001
issue_list_ref: RUBRIC-ENGLISH-CONTRACT-REVIEW
notes: v1 草稿；仅练习反馈，不产生正式作品验收结论
```

```yaml
rubric_id: RUBRIC-ENGLISH-CASE-PACK-002
applies_to: training-cases/english-001（工作沟通任务）
issue_list_ref: RUBRIC-ENGLISH-WORKING-LANGUAGE
notes: v1 草稿；仅练习反馈；不评估发音与实时听力，不产生正式作品验收结论
```

## 15. 其余方向扩展计划

PE/VC 与数据隐私已做成可验收标准（案例包 pevc-001、dp-001）；法律英语已有 v1 练习案例包 english-001（书面部分，practice_only，正式验收待 Rubric 定稿）；口语与听力训练已于 2026-10-20 拆出至独立技能「外语桥」（foreign-language-bridge）；其余方向保留"按方向的附加要点"，待对应案例包完成时同步扩展。

## 16. 法律英语·英文合同审阅（v1 草稿）

> 草稿标准：仅用于训练反馈，不承担作品验收结论。对应任务 TASK-CLM-005 当前标注 `acceptance_status: practice_only`——可练习，暂不进入正式作品验收；待本标准定稿后另行评估。

```yaml
rubric_id: RUBRIC-ENGLISH-CONTRACT-REVIEW
critical_requirements:
  - 问题清单不少于 8 项，且至少 6 项与参考问题实质一致（不要求逐字）
  - 能按条款定位并说明风险与依据（一般合同原则即可）
  - 至少 3 条可执行的替代表述或修改底线
  - 标注无法核实的事项（法域强制性规定、履约背景等）
  - 不编造条款、事实或真实主体
major_dimensions:
  - 条款覆盖完整度
  - 风险分级与优先级
  - 替代表述可执行性
  - 英文表达与术语准确度
critical_errors:
  - 编造合同条款或事实
  - 将训练写成真实谈判或真实交易经验
  - 使用真实主体或原单位材料
revision_triggers:
  - 命中不足 6 项或替代表述少于 3 条
  - 风险分级缺失或与问题列表矛盾
  - 未标注无法核实事项
proof_scope:
  can_prove:
    - 能按结构审阅英文服务合同并输出问题清单与修改建议
  cannot_prove:
    - 真实英文谈判
    - 独立起草复杂英文合同
    - 真实交易经验
```

## 17. 法律英语·英文工作沟通（v1 草稿）

> 草稿标准：仅用于训练反馈，不承担作品验收结论。对应任务 TASK-CLM-006 当前标注 `acceptance_status: practice_only`——可练习，暂不进入正式作品验收；待本标准定稿后另行评估。
> 边界：本任务评估书面准备与信息组织；**不能评估发音、口语流利度与实时听力**，录音自检仅为个人练习。

```yaml
rubric_id: RUBRIC-ENGLISH-WORKING-LANGUAGE
critical_requirements:
  - 四项交付齐全：会议简报（≤5 条）、问答 5 问 5 答、谈判要点 3 条（含 fallback）、跟进邮件（150–200 词）
  - 引用合同的表述与案例合同一致，不编造条款或事实
  - 谈判要点不承诺超出买方授权的事项；不确定的法律适用标注"需专业确认"
  - 邮件包含行动项、负责人与期限，语气与商务场景匹配
major_dimensions:
  - 结构与清晰度
  - 术语与 register 适度
  - 事实与边界（事实/假设/授权范围）
  - 可执行性（行动项可落地）
critical_errors:
  - 编造合同事实、虚构供应商答复或会议结果
  - 把练习写成真实会议或真实谈判经验
  - 越权承诺（擅自接受责任上限、无限责任或单方终止条件）
revision_triggers:
  - 交付缺项或邮件超出 150–200 词范围
  - 问答回答无合同依据或与条款冲突
  - 谈判要点缺少 fallback 或超出授权
proof_scope:
  can_prove:
    - 能用英文完成工作场景的书面准备（简报/问答/谈判要点/邮件）
  cannot_prove:
    - 发音与口语流利度
    - 实时听力理解
    - 真实会议与谈判经验
```

