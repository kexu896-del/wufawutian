# 简历用户编辑权

定义用户对简历的编辑权限、事实锁定边界和编辑后的复核规则。

## 1. 分工总原则

- **Skill 负责**：事实准确、职业定位、岗位主线、内容质量、模板推荐、风险提醒；
- **用户负责**：最终风格、内容取舍、模块排序、篇幅偏好、视觉偏好、个人表达习惯。

工作台可脱离职业档案独立使用。用户可随时导出自己的编辑稿；Skill 的事实核验和投递版认定只影响 Skill 的建议与主动交付，不锁定工作台操作。工作台应区分"可导出"与"适合直接投递"。

## 2. 用户可直接修改（展示层，无需复核事实）

- 布局、配色、字体、字号、内容疏密、页边距和章节显隐；
- 照片上传、更换和移除（可选；显示在页面右上角 25×35mm 竖框内，随简历和 PDF 导出，仅保存在本机简历数据中）；
- 模块显示、排序和重点选择（含基本信息与职业概述模块的删除与恢复，内容保留）；
- 基本信息的信息项增删（如微信、个人网站等补充信息）；
- 篇幅取舍建议是否采纳（可选，非必做）；
- 隐藏某次投递中不需要展示的真实内容（隐藏不等于篡改）；
- 固定章节在简历上显示的名称（如"职业概述""工作经历"）和自定义章节标题；内部章节键保持不变。纯名称调整属于展示层，但标题若新增未经证实的资历、职责、成果或作品性质主张，应按内容层重新核验。

展示偏好随时可改，写入 `resume_preferences`，不进入严格事实修订流程。隐藏、压缩和选择重点项目属于展示决定；如果操作改变事实含义、责任边界或作品性质，必须进入内容复核。

## 3. 修改后需事实复核（内容层）

用户修改以下内容后，必须重新对照档案核验：

- 经历措辞；
- 数字；
- 能力关键词；
- 职业概述；
- 责任范围；
- 个人贡献；
- 项目结果。

用户把"参与"改成"主导"等拔高表述时，说明现有材料支持到什么程度，给出不失真的替代表达；用户坚持的，记录分歧，但该表述不进入由本 Skill 生成的版本。

用户在版面内**新增**的条目或章节视同内容层修改：其中涉及事实的部分（经历、数字、成果）标为待确认，复核前不作为已确认事实写入档案，也不进入 Skill 生成的其他版本。

## 4. 不可静默覆盖的事实（锁定项）

- 任职公司、岗位和时间；
- 学历和证书；
- 项目归属；
- 团队与个人贡献边界；
- 已确认数字；
- 项目是否落地；
- 是否独立完成；
- 真实经验与模拟训练的区别。

锁定项的任何变更必须经用户明确确认并写入修订历史，不得在编辑过程中被顺手改掉。

## 5. 编辑层级

1. **快速选择**：布局、配色、字体、字号、行距和页边距；
2. **模块编辑**：移动、隐藏、压缩或展开模块；
3. **逐条内容编辑**：支持自然语言指令，如"第一段太平了，写得更有力量""删掉政府项目申报""突出英文合同""把破产重整独立成项目模块""合同数量放到核心数据栏"——执行后重新进行事实检查和视觉检查；
4. **版面内直接编辑**：点击工作台"在简历上直接改"，可修改已建立映射的文字及章节标题；修改同步到左侧表单和同一份简历数据。新增或删除条目、章节仍通过左侧表单操作。仅样式和不改变事实含义的章节名称调整不触发事实复核；涉及经历、数字、责任、成果或作品性质的文字修改必须复核。
5. **简历工作台（用户主入口，唯一工具文件）**：`简历工作台.html`，单文件网页应用，左侧表单编辑内容、右侧实时预览，并支持「在简历上直接改」的版面直改模式；支持六套布局（标准单栏、稳健横栏、经历索引、项目重点、正式文书、极简留白）与 24 套精选配色、单字体选择、字号三档、受控一页整理（疏密/页边距/字号，不低于可读下限）、照片上传、模块显隐与排序、任务式检查、JSON 备份恢复和 PDF 导出；布局控制页眉构图、章节标题、经历结构、密度与留白，不只是颜色预设；适合从零书写或大改；
6. **所见即所得应用**（未来能力）：实时预览、模块拖拽、页面溢出提醒和多格式导出的完整编辑器需要独立前端，不塞进单个 SKILL.md；简历工作台是当前阶段的实现形态。

用户用内置编辑器或在线工具改过**文字内容**（而非仅样式）的简历，投递前提醒用户回 Skill 复核事实与表述边界（编辑后门）。

## 6. 工作台与档案的关系（工作台不是事实主档案）

- 职业档案是唯一事实源；
- 工作台是简历编辑和展示副本；
- 工作台新增或修改文字后标记为"待复核"（导出 JSON 带 `requiresFactReview`）；
- 工作台 JSON 不得直接覆盖职业档案；
- 复核通过后由 Skill 更新档案和简历版本卡。

工作台导出字段：

```yaml
workbench_export:
  schema_version:
  fact_source_version:
  resume_version:
  edited_at:
  content_dirty:
  requires_fact_review:
  page_fit_status: fit | near_limit | overflow
  legacy_export_mode: formal | draft | blocked   # 旧字段，仅兼容读取
  blocked: true | false
  blocking_issues: []
  risk_flags: []                       # 已记录的提醒，不作为导出许可
  origin: workbench_backup
  review_status: not_reviewed
  draft_reasons: []
  sample_loaded: true | false
  identity_mode: real | anonymized | placeholder
  section_titles: {}
  content_snapshot:              # 导出 data 的规范化序列化文本；不是密码学哈希
  content_hash:                  # 可选：仅在实际计算摘要时填写；不能将 JSON 字符串冒称哈希
```

#### 导出与认定分离

- 用户可随时使用工作台导出 PDF，包括示例、空白、待核对、超页和已记录风险的内容；工作台提示风险，但不因审查状态禁用按钮。
- 工作台不提供页面标记开关，导出使用中性文件名；用途由文件名与交付说明承担，不修改事实核验、风险记录或 Skill 版本卡。
- 工作台 JSON 是用户编辑备份，不得直接覆盖职业档案；`requires_fact_review` 表示仍建议核对，不等于禁止用户导出。
- Skill 只有在独立完成事实、贡献、隐私与 PDF 成品检查后，才能认定并交付已核对投递版；工作台"内容已核对"按钮仅记录用户确认，不自动代表 Skill 审查通过。

### 名称状态（identity_mode）

```yaml
identity_mode: real | anonymized | placeholder
```

- real：真实名称；
- anonymized：有意脱敏（如"某科技公司"），不自动视为错误；
- placeholder：尚未填写。

规则：正式版不得存在 placeholder；anonymized 在正式投递前提醒确认是否继续脱敏；不能仅因名称含"某"就判断为未替换占位符；检查页的"确认名称"任务用"使用真实名称 / 继续脱敏"完成确认。

### 检查页任务

检查页只显示用户任务（替换示例内容 / 填写简历内容 / 补全个人信息 / 确认名称 / 确认简历内容），同类问题合并，不逐项打印检测日志；每项任务可跳转到对应位置；篇幅超出时仅在预览区给出可选建议，不加入待办。"替换示例内容"提供"示例内容已全部替换"按钮，在逐项人工确认后退出示例模式；"确认简历内容"通过确认对话框完成（经历、数字和成果准确；无客户或内部敏感信息）。基本信息隐藏时，工作台只检查实际显示的字段；Skill 主动制作投递版时仍需核对投递所需的联系渠道，不因隐藏模块自动获得投递资格。

### 启动与存储

启动顺序：本地已保存修改 → 文件内嵌的本次简历数据 → 空白模板。首次打开自动载入当前简历，不要求导入 JSON；再次打开优先恢复本地修改。本地存储键包含简历版本标识，避免同名文件互相覆盖；旧格式键自动迁移。

## 7. 编辑偏好（内部配置）

```yaml
resume_preferences:
  layout_preset: standard | stable-band | career-index | project-focus | formal-document | minimal-space
  color_theme: graphite-blue | slate-blue | steel-blue | navy | ink-blue | cloud-blue | deep-teal | peacock | cyan-ink | pine-gray | forest | eucalyptus | sage-gray | burgundy | wine | brick-gray | mist-purple | walnut | cocoa-gray | taupe | charcoal | graphite | blue-black | warm-black | custom
  custom_primary: null            # custom 时由原生取色器选择；辅助色与浅底自动派生
  font_family: yahei | simsun | simhei | dengxian | sourcehan | sourceserif
  page_target: flexible          # flexible 默认；用户明确选择时可设 one_page（旧 page_limit: 1 仅兼容读取，不默认视为一页要求）
  page_fit_status: fit | near_limit | overflow   # 仅记录工作台篇幅估算，不单独决定 delivery_stage
  page_margin: compact | normal | loose
  content_density: dense | balanced | airy
  section_order: [summary, jobs, projects, edu, quals]
  section_titles:                 # 仅展示名称，内部键不变
    summary: 职业概述
    jobs: 工作经历
    projects: 代表项目
    edu: 教育背景
    quals: 专业资格与证书
  hidden_sections: []
  emphasis: []
  credentials_input_mode: multiline
  allow_draft_pdf: true
```

展示偏好经用户选择后跨版本沿用，不进入事实修订历史。章节名称若形成新的事实主张，则不按普通展示偏好处理，须核验后才进入正式版。工作台数据仅是编辑副本，不能直接覆盖职业档案；导出与审查规则见 resume-delivery.md、quality-gates.md。
