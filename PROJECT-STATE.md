# 无法无天 · 当前状态

> 维护侧路由，不进入 Skill 交付包。最后核对：2026-12-09，0.10.0。
> 如果本文件与交付记录冲突，以 `tests/` 下的权威记录为准；本文件只负责把入口收在一处。

## 一句话

无法无天当前为 **0.10.0 / core-stable（限定范围）**；工作台是单文件编辑入口；交付包/安装数量与校验值见 tests/release.json；QA-001 已按 ADR-0003 签署 `verified`，QA-023/024/028/006 仍未关闭，不能称为全面通过。

## 快速事实

| 项目 | 当前值 |
| --- | --- |
| 版本 / 状态 | `0.10.0` / `core-stable`（限定范围） |
| SKILL.md SHA-256 | 见 `tests/release.json`（发布时自动写入） |
| 工作台 SHA-256 | 见 `tests/release.json`（发布时自动写入） |
| 交付包 / 安装 | 见 `tests/release.json`（发布时自动写入） |
| 源码工程文件数 | 230（含 tests/fixtures；不含 `.git`） |
| 工作台回归 | 42/42 |
| 单命令检查 | 22/22（PDF 目视为可选） |
| 设计检测器 | `npx impeccable detect` → 无 findings（exit 0） |
| QA-001 | `verified`（ADR-0003 范围；用户本人 2026-10-20 签署） |
| Offer 案例计数 | 0 / 2（ADR-0007 阈值；记录见 `tests/offer-cases.md`，真实场景才 +1） |

## 一条命令

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tests\run-functional-checks.ps1
# 需要 PDF 目视时：
powershell -NoProfile -ExecutionPolicy Bypass -File tests\run-functional-checks.ps1 -WithPdf
```

## 未关闭

- 只维护 `tests/待办.md`：QA-023/028、QA-006、QA-024、T-005、真实 JD 试跑。
- QA-001 已按 ADR-0003 签署 `verified`；不表示真实用户效果或法律专业复核。

## 权威入口

- 发布历史：`tests/发布历史.md`（详细旧记录在 `tests/archive/发布状态判定记录-详细.md`）
- 交付包、安装与哈希：`tests/发布包宿主验收记录.md`
- QA 注册表：`tests/skill-qa.yaml`
- 未关闭事项：`tests/待办.md`
- PDF/390 目视证据：已移出仓库（历史记录保留；新检查写临时目录）
- 需求与规则归属：`tests/需求覆盖与规则归属索引.md`（只记权威文件，不记版本）
- 历史归档：`tests/archive/README.md`
- Windows 桌面壳：Edge 应用窗口（桌面快捷方式 → `msedge --app=简历工作台.html`，独立 EdgeProfile）；0.9.54 因 pywebview 关闭卡死改为 Edge 模式。
- 领域词汇：`GLOSSARY.md`
- 关键决策：`docs/adr/`（单文件工作台、`core-stable` 限定范围、PDF/QA 边界、简历 UI 只借鉴架构、求职 Skill 只借鉴事实追溯、SKILL 入口层与按需参考、薪资沟通并入 H、岗位搜索公开页优先）
- 设计意图与版本追踪：`references/application-package.md`（v2）
- 维护边界：`tests/0.9.26维护边界.md`
- 入口与路由：`SKILL.md`（139/150 行）；用户入口：`README.md`；入口测试：`tests/check-skill-entry.mjs`
- 定向投递包契约：`references/application-package.md`
- 投递包结构校验：`tests/check-application-package.mjs`（合成样例在 `tests/fixtures/application-package/`）

## 结构现状与已知债务

- **工作台**：单文件、零外部资源；版式配方、字号三档、受控一页、手动保存、固定模块删除、折叠侧栏、双栏响应式和 Edge 应用窗口均已落地；0.9.72 修复保存/退出；0.9.73 数据模型 v3；0.9.74 直接改默认开、固定存储键（换文件也能带出草稿）、岗位搜索五张表模板；0.9.75 架构：ResumeDocument 统一 v3/旧版迁移；0.9.76 模板预览 + ATS 文本视图；0.9.77 岗位搜索五渠道覆盖表 + 日期门，恢复搜索质量门；0.9.78 SearchContract：SearchRun 唯一契约，其他文档只引用；0.9.79 PreviewRenderer：纯 HTML 预览，不再改全局 style；0.9.80 ReleaseManifest：版本/哈希/数量以 tests/release.json 为准；0.9.81 SearchContract 防漂移检查；0.9.82 渠道字段适配与发布日期来源；0.9.83 SearchRun 校验器 + fixture 回归。工作台回归 42/42。
- **入口**：`SKILL.md` 579 行拆为 139 行入口 + 4 个按需参考文件；入口只保留触发条件、路由表（含原意图映射）、15 条工作流路由、硬边界和输出契约；README 是普通用户入口。
- **岗位搜索**：0.9.71 新增工作流 O 与 `references/job-search.md`；搜索简报每次重建、公开页优先、线索带来源与日期；BOSS 不自动检索（ADR-0008）。真实样本：`材料-南京law-20261117` 已按 O 跑过一轮。
- **定向投递**：0.9.44 起按 JD 建 application package v2（设计意图/JD 快照/分析/选中卡片/版本/复核/CHANGELOG）；母版只读，包只引用 JM-/RV- 卡并记录 `submitted_version`，不建跨包索引。
- **测试**：工作台回归、390 烟雾、PDF 目视脚本各自独立；共享 CDP 初始化仍有重复，未来可抽公共 helper，但不影响当前验证。
- **记录**：当前状态只写本页；发布变化只写 `tests/发布历史.md`；旧摘要/Triage/详细发布判定已归档，不再维护。
- **交付**：任 `SKILL.md`、`workflows/`、`references/`、`training-cases/`、`简历工作台.html` 改动都需要重建交付包并同步安装；只改 `tests/` 记录不称升级。

## 维护规则（简版）

1. 先看本文件与 `tests/待办.md`，再决定是否动交付。
2. 只改 `tests/`：不升版本，不写“功能升级”。
3. 改交付：升版 → 构建临时交付包 → 安装 → 静态检查 + 入口哈希 → 更新本页 + 向 `发布历史.md` 追加一条。
4. PDF 门：改动打印、PDF、版式或工作台时，发布前运行 `-WithPdf`；纯文档/文案改动可跳过。
5. 状态门：`tests/check-project-state.mjs` 会校验本页版本、哈希与 QA-001 状态；状态页过期时单命令检查失败。
6. 投递包门：具体 JD 的定制版本必须落在 `application-package` 包内；`tests/check-application-package.mjs` 校验结构，不证明内容可投递。
7. QA-023/028 法律复核继续挂起，不阻碍日常使用；QA-006 保持不可用直到有可运行环境。
8. 不把合成执行写成真实用户验证；不关闭未完成的 QA 专项。
9. 下一步优先拿真实报告/真实使用样本；没有新证据时不再堆 UI。
