# 简历 UI 只借鉴架构，不引入外部 skill

## Status

accepted

## Context

为改进简历工作台，扫描了 skills.sh 上的简历与求职类 skill。较有价值的参考是 Reactive Resume（44.7K stars 的开源简历编辑器，配套 skill 556 installs）、K2F Resume（2.1K installs，依赖 K2F 引擎）和 Eachlabs resume-design-generation（365 installs，生成设计图）。法律/求职方向其余候选大多低于 1K installs，或只适用于其他法域。

工作台受 ADR-0001 约束：单文件 HTML、零外部资源、零网络请求、可直接发给用户。

## Decision

不安装、不接入任何外部简历 UI 或求职 skill。只借鉴三项架构思路：

1. **版式配方数据化**：版式 ID、名称、密度、字体与预览作为工作台数据，由同一份配方驱动卡片和渲染；CSS 只负责样式。
2. **设计意图先于排版**：定向投递包先写 `design-intent.md`，再选 `template`；版式必须能追溯到读者、阅读路径、密度与页数。
3. **母版 / 定制版本 / 投递追踪**：母版只读；每个 JD 生成 `RV-` 定制版本并记录 `based_on`；包内 manifest 记录 `submitted_version`，不建第二份跨包索引。

Reactive Resume 的 template/layout JSON 与 K2F 的 content-and-design 分层只作为概念参考，不复制代码、不引入运行时。

## Consequences

- 工作台仍可直接双击打开和分享；不为模板库、AI 设计或在线编辑器增加依赖。
- 新增版式必须同时补 `LAYOUT_PRESETS` 配方、CSS 与 T32 回归；不能只加一张截图或外部模板。
- 投递包的版式 ID 由 `tests/check-application-package.mjs` 从工作台配方读取并校验，文档不另写一份 ID 列表。
- 后续架构审查不得重复建议安装 Reactive Resume、K2F、Eachlabs 或低安装量法律/求职 skill；要改变此决定，先重新评估 ADR-0001 的单文件前提。
