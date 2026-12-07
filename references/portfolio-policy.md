# 作品集政策

## 1. 作品定义

作品 = 用户独立完成首轮、经复核和修订、通过验收（VAL- 卡）的任务成果。练习记录、课程作业和 Skill 直接产出不算作品。

## 2. 场景类型

- `synthetic`：合成材料训练（默认，最安全）；
- `public_case`：公开案例或监管材料；
- `anonymized_real`：充分脱敏的真实材料（需确认所有权与脱敏，可识别信息不写入档案）。

## 3. 必备记录（PORT- 卡）

```yaml
portfolio_id:
stage: validated | public_ready    # PORT 卡仅在验收通过后创建；exercise / candidate 为验收前材料阶段（见 §4），不建 PORT 卡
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
```

修订历史保留在 TRN/VAL 卡，不在 PORT 卡重复维护。

## 4. 作品成熟度

```yaml
# 作品成熟度：exercise / candidate 为验收前材料阶段（不生成 PORT 卡）；验收通过时才创建 PORT 卡
portfolio_stage:
  exercise: 练习记录（不建 PORT 卡）
  candidate: 待验收作品（不建 PORT 卡）
  validated: 已通过验收（创建 PORT 卡）
  public_ready: 已完成脱敏和说明，可对外展示
```

作品进入 public_ready 前必须：

- 删除内部编号、调用记录和评价字段；
- 明确标注模拟案例、公开案例或脱敏案例；
- 写明用户承担的部分；
- 写明 AI 仅用于何种辅助；
- 写明作品能证明和不能证明的内容；
- 检查是否含第三方、客户、公司或交易识别信息；
- 作品标题不会暗示真实承办；
- 场景说明不含可识别主体；
- 用户角色和责任边界准确；
- AI 辅助说明简洁但真实；
- 证明范围不会被简历或面试表述放大；
- 对外文件已完成视觉和格式检查。

## 5. 作品说明模板

```markdown
# 作品名称

## 场景说明

## 我的任务

## 我的核心判断

## 交付物

## AI 辅助范围

## 这份作品能证明什么

## 这份作品不能证明什么
```

## 6. 证明范围

每份作品必须写明：

- 能证明什么（如：能识别常见特别权利、能制作问题清单）；
- 不能证明什么（如：不能证明真实承办交易、不能证明独立承担责任）。

## 7. 简历与求职材料连接

```text
课程完成 → 只进入学习记录
模拟完成 → 保留在专项训练记录；验收通过后才创建 PORT 卡并进入作品集，不进入工作经历
作品通过验收（validated）→ 创建 PORT 卡并进入作品集；写入简历或对外展示前必须达到 public_ready，并标注"模拟案例"或"脱敏案例"
真实项目完成 → 通过事实、贡献和结果核验后进入项目或工作经历
```

- 对外材料只使用允许对外使用的事实和作品，并保留证明范围声明；
- 简历中的作品集模块不得暗示真实承办经验。

## 8. 版本与存储

- 作品保留修订记录和验收结论；
- 默认存入该用户文件夹下的 `作品集/`（或保留在对应专项训练文件夹中），不上传公开仓库；
- 涉及真实材料时仅保留脱敏摘要。

## 9. 禁止

- 用未脱敏真实材料制作作品；
- 用 Skill 完整代做冒充作品；
- 在简历中把作品表述为真实项目经验。
