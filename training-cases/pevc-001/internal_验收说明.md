# 验收说明（复核用）

## 1. 流程

1. 确认用户独立完成首轮（未查看 internal 文件、未让 AI 直接产出）；
2. 按下方映射逐项核对用户的 v1；
3. 输出复核意见（对话中呈现，默认不生成文件）；提出修订要求；
4. 用户提交 v2（含修订说明）；
5. 复验并给出结论（可以进入作品集 / 修改后可进入作品集 / 仅适合作为练习记录 / 暂不通过）；
6. 先核对一票否决项。未完成真实用户独立首轮、提前查看 internal_ 参考答案或无法区分人机贡献的，结果只能记为练习/流程演练，不得建立真实 VAL/PORT 入库记录；如需展示字段结构，可单独存放“演练样例”，不得计入职业档案或能力证明。
7. 只有独立性门、专业内容门、修订门和材料使用边界均通过时，才建立真实 VAL 与 PORT 记录并按作品政策判定阶段；需要对外展示时另做 public_ready 检查。

## 2. Rubric 映射

| 维度 | 检查点 | 对应参考问题 |
| --- | --- | --- |
| 问题识别 | 是否发现回购主体、定义冲突、保护性条款、补偿上限 | 1-4 |
| 跨文件一致性 | 是否比对三份文件的治理、清算、转让、争议解决条款 | 5-15 |
| 优先级与升级建议 | 是否按影响排序并提出处理顺序 | MIL 排序 |
| 替代条款与 Fallback | 是否给出可谈判文本或底线 | 用户第 3 部分 |
| 可执行性 | 建议是否考虑减资程序、工商登记、章程修订时限 | 16-19 |

## 3. 通过标准

### foundation

- 问题清单不少于 8 条；
- 至少 4 条与参考清单实质一致，或属于符合等效问题规则的问题；
- 能指出至少 4 个需要与其他交易文件核对的主题；
- 能说明至少 2 个最不确定的问题。

### intermediate

- 问题清单不少于 12 条；
- 至少 8 条与参考清单实质一致，或属于符合等效问题规则的问题；
- Major Issue List 不超过 5 条，排序与公司侧立场一致；
- 至少 3 条替代条款或谈判底线具有可执行性；
- 文件关系图覆盖三份文件的核心冲突；
- 至少完成一次修订。

### advanced

除 intermediate 要求外：

- 正确区分已接受、部分接受、已拒绝和新引入四类变化；
- 指出文件版本错位；
- 能说明投资方与公司侧的立场差异；
- 谈判优先级和 Fallback 合理。

### 结果决策

- 存在一票否决项：暂不通过；
- 无一票否决，但未达到当前难度的关键要求：修改后可进入作品集；
- 主要依赖提示完成，或只达到知识学习目标：仅适合作为练习记录；
- 达到当前难度关键要求、能解释主要判断且完成至少一次修订：可以进入作品集；
- 是否达到 public_ready 另按作品政策检查。

复核提出的修订要求不得超出本文件明文通过标准；确需更高要求时，须在复核意见中说明理由，并明确标注为"建议"而非"门槛"。

## 4. 一票否决（任一成立不得入库）

- 未完成独立首轮；
- 核心判断全部来自 Skill 或他人；
- 使用未脱敏或无权使用材料（本案例为合成材料，一般不涉及）；
- 关键依据明显错误并影响结论；
- 不能解释主要判断；
- 将模拟表述为真实交易经验；
- 未记录 AI 辅助；
- 未完成必要修订。

## 5. 证明范围（写入 PORT- 时使用）

```yaml
can_prove:
  - 能识别常见特别权利、治理安排与文件冲突
  - 能对问题分级并给出替代条款方向
  - 能识别多轮修改与新引入问题
cannot_prove:
  - 真实承办股权融资交易
  - 独立承担交易谈判、签署和交割责任
```

## 6. public_ready 提醒

对外展示前删除本目录 internal 字段引用，标注"模拟案例（合成材料）"，并确认简历中只进入作品集模块。

## 7. 运行记录模板

训练卡：

```yaml
training_id: TRN-PEVC-001
version: v1
target_direction: DIR-PEVC
task_ref: TASK-PEVC-002 | TASK-PEVC-003
task_type: simulation
scenario_type: synthetic
difficulty: intermediate
status: submitted
submission_refs: []
validation_refs: []
```

验收卡：

```yaml
validation_id: VAL-PEVC-001
object_ref: TRN-PEVC-001
rubric_ref: RUBRIC-PEVC-CASE-PACK-001
reviewed_version: v2
critical_errors: []
revision_triggers: []
result: passed | revise | not_passed
```

作品卡：

```yaml
portfolio_id: PORT-PEVC-001
stage: validated
target_direction: DIR-PEVC
scenario_type: synthetic
source_training_refs: [TRN-PEVC-001]
validation_ref: VAL-PEVC-001
proof_scope:
  can_prove:
    - 能识别常见特别权利、治理安排和跨文件冲突
    - 能形成问题清单并提出替代方向
  cannot_prove:
    - 真实承办股权融资交易
    - 独立承担谈判、签署和交割责任
```
