# 工作流K：专项学习与模拟训练

> 任务映射见 [references/direction-task-map.md](../references/direction-task-map.md)；验收标准见 [references/training-rubrics.md](../references/training-rubrics.md)；调用协议见 [references/professional-skill-protocol.md](../references/professional-skill-protocol.md)。
> 方向分层与逐任务准入另见 [references/direction-training-layering.md](../references/direction-training-layering.md)（不改变本文件门槛）。

## 适用场景

- 方向诊断后识别出知识、工具或模拟缺口；
- 用户希望开始专项训练或验证方向适配度；
- 需要为作品集准备第一份成果。

## 最低信息

目标方向 + 现有经历 + 可用的专业 Skill 状态（无可用 Skill 时走内置模板）。

## 训练启动门槛

训练开始前必须具备：

- 明确的方向和任务；
- 对应难度的材料包；
- 明确角色和立场；
- 可提交的交付物；
- 对应 Rubric；
- 可用的 Skill 或内置复核模板；
- 能证明和不能证明的范围。

缺少任务材料或 Rubric 时，不得把主题清单包装成正式训练；可以先输出学习计划或案例准备清单。

## 步骤

1. 确定训练目标（对应 DIR- 卡的 gap）；
2. 从 direction-task-map.md 选择任务和难度；
3. 检查 Skill 状态与许可（专业 Skill 调用门，见 professional-skill-protocol.md）；
4. 准备合成、公开或充分脱敏的材料；
5. 用户独立完成首轮；
6. Skill 复核（或内置模板复核）；
7. 用户解释关键判断；
8. 修订；
9. 进入作品验收（工作流 L）或继续训练。

## 任务选择顺序

1. 根据方向卡读取差距类型；
2. 表达缺口不进入训练；
3. 证据缺口优先使用案例发现题库；
4. 知识缺口选择 foundation 任务；
5. 工具缺口选择 tool_practice；
6. 模拟缺口选择 simulation；
7. 作品缺口使用已完成训练进入作品验收；
8. 真实经验缺口转入工作流 M；
9. 硬门槛缺口单独说明，不用训练替代。

## 难度规则

- foundation：缺少领域框架或没有相关任务经验；材料为单文件或单场景；预期识别主要问题并给出初步依据；
- intermediate：有相邻经验、能独立处理常规任务；材料为多问题单文件或关联双文件；预期给出替代方案并解释取舍；
- advanced：已通过中级训练且有直接或较强相邻经验；材料为多文件、多角色、多约束；预期处理跨文件冲突、形成完整问题清单并给出谈判或升级建议。

## 任务类型区别

- knowledge：目标是建立领域框架和规则理解，不直接进入作品验收；
- tool_practice：目标是掌握工具或流程操作，可形成训练记录；
- simulation：目标是完成接近实务的交付物，可以申请作品验收；
- guided_learning：用户未独立首轮，仅作教学，不进入作品验收。

## 训练任务书模板

```yaml
training_brief:
  target_direction:
  task_name:
  difficulty: foundation | intermediate | advanced
  scenario_type: synthetic | public_case | anonymized_real
  role:
  objective:
  materials: []
  deliverables: []
  timebox_optional:
  allowed_assistance: []
  prohibited_assistance: []
  proof_scope: {}
  submission_format:
```

## 用户首轮提交模板

```markdown
# 我的首轮分析

## 我识别的关键问题

## 我的判断和依据

## 我建议的处理方案

## 我放弃的方案及原因

## 我最不确定的地方

## 本轮是否使用其他工具
```

## 训练版本

- 用户首轮保存为 v1；
- 每次修订递增版本号；
- Skill 输出单独保存为机器复核，不与用户版本合并；
- 用户最终版必须能追溯到自己的首轮和修改过程；
- 只有用户完成的版本可以进入作品验收。

## 特殊情形处理

- 用户不愿独立完成首轮：提供知识讲解、示例片段或拆解提示；不生成可入作品集的完整答案；任务记为 guided_learning，不进入作品验收；用户后续独立完成时可创建新的训练版本。示例片段每次不超过任务的一个子项，且必须隐去核心判断；讲解超过该范围时同样记为 guided_learning；
- 专业 Skill 直接给出完整结论：输出标记为参考答案，不作为用户成果；隐去完整结论，转化为问题提示或审查清单；要求用户重新独立提交关键判断；记录本次调用不适合训练独立性；连续出现时暂停该 Skill 的训练用途并转入工作流 N 复审；
- 用户查看过 internal_参考问题清单.md 或他人答案：本轮独立性不成立，不得进入作品验收，保留为练习记录；用户可用同难度新任务重新独立完成，系统不因此否定用户能力。案例的参考答案已被查看后，该案例不得再次用于独立性训练（视为已被污染），须更换新任务；
- 维护者侧合成演练（含案例包 K→L→M 演练）：只写 QA/演练归档，不触发真实职业档案的 VAL/PORT 入库，不产生可对外作品，也不计为用户验证。

## 修订与停止规则

- 默认至少完成一次修订；
- 同一关键错误连续两次未改正，返回对应知识模块；
- 连续三版仍不能解释核心判断，停止作品验收，保留为练习记录；
- 用户不再希望投入时，状态改为 stopped，不强制完成；
- 发现硬门槛阻断时，中止训练扩展并转方向复诊。

## 输出最小化

用户侧默认只看到：

1. 训练目标；
2. 场景和角色；
3. 需要阅读的材料；
4. 要完成的任务；
5. 提交格式；
6. 可以使用和不能使用的辅助；
7. 这次训练能证明和不能证明什么。

TRN 编号、Skill 状态、调用参数和内部 Rubric 不进入用户任务书。

## 输出

训练卡（TRN-）、首轮结果、复核反馈、修订版和剩余缺口；全程标注学习 / 模拟性质，不升级为实务能力。

## 质量要点

- 通过训练独立性门；调用专业 Skill 时同时通过专业 Skill 调用门；
- Skill 完整代做不视为用户成果；
- 人机贡献分开记录，核心判断必须由用户复述。
