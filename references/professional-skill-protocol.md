# 专业 Skill 调用协议

## 1. 五项原则

1. 登记不等于接入：只有注册表中 `integration_status: available` 且通过接入审查（工作流 N）的 Skill 才能自动调用；
2. 用户先独立完成首轮任务，专业 Skill 只做复核和有限辅助；
3. 专业 Skill 输出不能直接覆盖档案；项目、能力等级和真实经验的升级必须走事实与贡献核验；
4. 模拟、课程和作品不能冒充真实项目经验；
5. 许可证、隐私、输入最小化和调用失败降级必须前置检查。

## 2. 调用前检查（专业 Skill 调用门）

- 状态：注册表中为 `available`，且 `reviewed_commit` 已固定；
- 许可：许可证已核验，商业使用边界明确；
- 数据：只提供合成、公开或充分脱敏的材料；禁止未脱敏真实交易、客户和内部文件；
- 任务：调用任务在该 Skill 的 `supported_tasks` 范围内；
- 独立性安排：已计划用户首轮独立作答，Skill 只用于复核；用户首轮提交已经保存；
- 版本：当前调用版本与注册表 `reviewed_commit` 一致，且调用的是注册的具体子 Skill，不是整个仓库的泛化能力；
- 契约：输入结构符合 `adapter.input_schema`，输出可以映射为 `adapter.output_schema`；
- 降级：先核对 fallback.template_ref 是否指向真实存在、允许使用的材料，以及该任务 Rubric 是否存在。只有两者通过才可启动内置训练；否则只给学习框架或材料准备清单，不得声称已运行模拟或完成复核。

任一项不通过不得调用，转内置模板路径。

出现以下情形时直接使用内置模板，不尝试外部调用：

- 注册状态不是 available；
- reviewed_commit 与实际版本不一致；
- 子 Skill 路径或许可证范围不清；
- 输入含敏感或无权使用内容；
- 用户未完成独立首轮；
- 任务超出 supported_tasks；
- 对应输出结构无法校验。

`testing` 状态的 Skill 只允许在维护者隔离测试中运行，不进入用户训练。测试数据只使用合成或公开材料。只有 `availability_review` 为 passed，且注册表更新为 `available` 后，才允许自动调用。

- `testing` 只能用于维护者隔离测试，不能因为任务映射写了 `runtime_status: available` 就进入用户训练；两类状态分别表示"任务材料可运行"和"外部 Skill 可调用"，不可互相代替。

## 3. 调用与输出处理

调用前保存快照：

```yaml
call_snapshot:
  skill_id:
  reviewed_commit:
  adapter_version:
  task_id:
  user_submission_ref:
  input_classification: synthetic | public | anonymized_real
  privacy_check:
  fallback_template_ref:
```

`call_snapshot` 是 INT 卡的一部分，随调用记录一并保存。

- 调用记录写入 INT- 卡（见 schemas.md）；
- Skill 输出标记为“机器初稿”，不得直接入库或进入简历；
- 用户逐条说明采纳、修改和拒绝的理由；核心判断必须能由用户复述；
- 人机贡献分开记录：哪些是用户判断，哪些来自 Skill 建议，哪些被修订；
- 复核完成后进入作品验收（工作流 L）。

调用后处理顺序：

```text
结构校验 → 敏感信息复查 → 完整代做检测 → 与用户首轮差异分析 → 用户采纳或拒绝说明 → INT 记录 → 进入验收
```

输出状态：

```yaml
output_status:
  usable: 可用于复核
  partially_usable: 仅部分建议可用
  unusable: 输出不符合任务或独立性要求
  failed: 调用失败
```

完整代做检测规则：机器输出直接给出主要结论、关键风险、完整替代文本或完整交付物时——

- 输出不得作为用户版本；
- 只提取问题提示、差异点和检查清单；
- 要求用户重新说明判断和取舍；
- INT 标记 `independence_risk`；
- 同一 Skill 重复出现时，暂停训练用途并转工作流 N 复审。

## 4. 降级路径

- Skill 不可用、调用失败或输出不可用：仅在内置模板与 Rubric 实际就绪时切换到内置训练。若注册表仅写"内置模板"但没有可访问文件，标记该任务暂不可运行；可继续做资产盘点、方向诊断、学习框架或真实经验入口分析；
- 降级不向用户播报内部调用失败或 Skill 状态；只有降级影响任务范围、输出质量或可使用性时，才用自然语言说明实际影响；
- 降级不阻断主流程，也不改变训练和作品的独立性要求。

## 5. 禁止事项

- 未脱敏真实材料进入外部 Skill；
- 使用许可证未核验或禁止商用来源的输出；
- 用 Skill 完整代做冒充用户作品；
- 不记录人机贡献直接入库；
- 把 Skill 输出直接写入档案或简历。
