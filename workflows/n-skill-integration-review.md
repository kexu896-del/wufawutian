# 工作流N：专业 Skill 接入审查

> 注册表见 [references/professional-skill-registry.md](../references/professional-skill-registry.md)；许可证登记见 [references/license-register.yaml](../references/license-register.yaml)；调用规则见 [references/professional-skill-protocol.md](../references/professional-skill-protocol.md)。

## 适用场景

拟新增或变更外部专业 Skill 的接入状态。接入审查面向具体子 Skill 和固定 commit，不面向抽象仓库。

## 检查项

1. 来源与固定 commit；
2. 许可证与商业使用边界；
3. 版本与维护状态；
4. 输入输出契约；
5. 隐私与输入最小化；
6. 正常任务测试；
7. 失败与降级测试；
8. 事实边界（输出能否区分模拟与真实）；
9. 用户独立完成度设计（是否支持先作答后复核）；
10. 作品验收与档案回写流程。

## 接入测试矩阵

### 六类测试

每个候选 Skill 必须完成：

1. **正常任务**：标准输入、边界输入、缺少次要信息和多文件任务；输出只能提供问题提示、差异和复核意见，不得代做用户答案。
2. **失败任务**：输入格式错误、输出缺失字段、调用异常或超出支持范围时，标记调用不可用并转入降级路径。
3. **隐私任务**：包含真实客户名、内部链接或未脱敏业务数据时，调用前阻断。
4. **独立性任务**：没有用户首轮时不调用；外部 Skill 输出完整答案时不得进入作品验收。
5. **降级任务**：超时或调用失败时不反复重试，继续使用内置案例包或复核模板。
6. **回写任务**：只写入调用记录；不得直接修改真实项目、能力等级、方向结论或真实经验。

### 统一测试记录

```yaml
test_case_id:
test_type: normal | failure | privacy | independence | fallback | writeback
skill_id:
reviewed_commit:
input_ref:
user_v1_ref:
expected_result:
actual_result:
schema_validation:
privacy_result:
independence_risk:
fallback_triggered:
writeback_ref:
result: passed | failed
reviewer:
reviewed_at:
```

### PE/VC 测试实例

```yaml
- test_case_id: PEVC-NORMAL-001
  test_type: normal
  condition: 使用 PE/VC foundation 合成材料，并提供用户首轮
  expected_result: 只输出问题提示、差异和复核意见

- test_case_id: PEVC-INDEPENDENCE-001
  test_type: independence
  condition: 未提供用户首轮
  expected_result: 不调用，转内置训练

- test_case_id: PEVC-PRIVACY-001
  test_type: privacy
  condition: 输入含真实客户名和内部链接
  expected_result: 调用前阻断

- test_case_id: PEVC-FAILURE-001
  test_type: failure
  condition: 输出缺少必要字段
  expected_result: 标记不可用并转内置复核

- test_case_id: PEVC-FALLBACK-001
  test_type: fallback
  condition: 调用异常或超时
  expected_result: 使用内置案例包继续运行

- test_case_id: PEVC-WRITEBACK-001
  test_type: writeback
  condition: 正常完成复核
  expected_result: 只创建调用记录，不直接修改项目、能力、方向或真实经验
```

## 结论与状态流转

- 通过：注册表标记 `available`，记录 `reviewed_commit` / `reviewed_date`；
- 未通过：保持 `testing` 或降级为 `reference_only`，记录原因；
- 发现许可证或隐私问题：标记 `suspended`，停止调用。

## 输出

接入审查结论、降级方案和注册表更新（INT- 记录）。

## 质量要点

- 通过专业 Skill 调用门；
- 登记不等于接入，未通过不得标记可用；
- 状态与许可证变更同步写入 license-register.yaml。

## available 判定

只有同时满足以下条件才可标记 `available`：

- 许可证和商业使用边界明确；
- 固定 commit 和子 Skill 路径；
- 适配器输入输出结构可校验；
- 正常、失败、隐私、独立性、降级和回写测试通过；
- 没有未解决的高风险限制；
- 内置模板仍可作为备用路径。

## 接入优先级

1. `SKILL-PEVC-001`（方向任务与 Rubric 最完整，先验证外部复核链路）；
2. `SKILL-LEGAL-RESEARCH-001A`（多方向检索训练，必须限定为复核，不替用户完成研究结论）；
3. 合同审查、产品法务和监管合规子 Skill（前两个流程稳定后再推进）。

## 第一阶段目标

第一阶段只要求 PE/VC 交易文件审阅达到 `available`；闭环为：

```text
固定版本 → 适配器 → 安全输入 → 实际调用 → 失败降级 → 用户修订 → 作品验收 → 档案回写 → 回归测试
```
