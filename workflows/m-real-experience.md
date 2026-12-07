# 工作流M：真实经验计划

## 适用场景

方向或 JD 存在真实经验缺口（real_experience_gap、hard_gate_gap），需要低风险、合规的获取路径。

## 最低信息

目标缺口 + 当前岗位或可获得资源的说明。

## 必须回答

1. 要补什么真实经验；
2. 当前岗位中有什么入口；
3. 可以提出什么任务；
4. 责任边界是什么；
5. 最低可验证交付是什么；
6. 可以合规保留什么证据；
7. 没有入口时的替代路径；
8. 何时停止投入。

## 记录（EXP- 卡）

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
outcome:
```

允许流转：planned → proposed → accepted → in_progress → completed；planned / proposed / accepted → unavailable | stopped；in_progress → stopped；completed 后进入项目事实核验。

## 入口检查

每个入口必须同时满足：

- 用户有合法、真实的参与方式；
- 任务范围符合用户身份和授权；
- 有明确交付物；
- 能区分观察、协助、参与、独立负责；
- 可以在不复制原单位文件的前提下保留个人复盘证据；
- 不以无偿、未经授权或规避监管的方式换取所谓经验。

## 完成核验模板

```yaml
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
```

## 停止条件

- 连续尝试后仍无授权入口；
- 可获得的任务长期仅限观察，不能形成最低交付；
- 目标岗位普遍要求无法替代的直接经验；
- 获得经验的成本明显超出用户学习容量或现实约束；
- 入口涉及隐私、所有权、利益冲突或未经授权执业风险。

## 规则

- 不得建议未经授权承接业务或带走原单位文件；
- 证据保留限于个人可迁移材料（个人摘要、通用方法、脱敏样例思路），不复制专有文件；
- 完成后的真实项目必须通过事实、贡献和结果核验，才可写入项目与工作经历；
- 没有入口时，给出替代路径或明确标注"暂不可补"，不用训练抵消。

## 输出

`真实经验获取计划.md`（用户版）：入口、提议话术、责任边界、最低可验证交付、可保留证据清单、停止条件。

## 质量要点

- 通过隐私门与经验升级门；
- 计划不承诺成功，也不替用户向单位提出请求。
