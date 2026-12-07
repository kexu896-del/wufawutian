# core-stable 只覆盖限定范围

## Status

accepted

## Context

A–J 工作流已有合成执行与失败注入记录，并有一次真实使用验证；但训练材料、真实用户效果和法律专业复核并不完整。若把 `core-stable` 理解为全面稳定，会超出证据。

## Decision

`core-stable` 只表示：A–J 核心流程在合成执行口径下可回归，事实/贡献/方向/JD/简历/更新规则无明显冲突；不表示 `training-beta`、`stable`、真实用户效果或法律专业复核已完成。

## Consequences

- QA-001/023/024/028/006 等专项保持独立，不随 `core-stable` 自动关闭。
- 版本可以继续推进，但每次都要写清范围；不能用“已 core-stable”替代未完成的专项证据。
- 要升级 `training-beta`/`stable`，必须满足各自判据并另行记录。
