# 外部 Skill 借鉴与适用性

本文件记录开发时的外部参考与取舍，供维护者使用，不参与运行时逻辑。外部 Skill 仅作为参考或受控依赖；记录来源、版本和许可；不可用时各工作流独立运行。

核查说明：以下仓库信息于 2026-09-23 通过公开页面核查。社区活跃度和 star 数会变化，不作为接入判断依据；重大引用前只重新核对许可证、版本、维护状态和具体内容。涉及限制性许可（CC BY-NC、ND、GPL 等）或无许可证的来源，仅作设计思路参考并以自己的表述重写，未复制其文本或代码。2026-09-28 更新：新增 vibe-resume-skill（CC BY-NC 4.0）、ASu-resume-skills（MIT）、industry-resume-toolkit（CC BY-NC-ND 4.0）、One-Job-One-Resume（MIT）四个简历来源，见第 18–21 节；信息经 GitHub API 与仓库文档核查。

## 1. tailored-resume-generator

- 来源：https://github.com/anbeime/skill/tree/main/skills/tailored-resume-generator/tailored-resume-generator（未见明确许可证，仅借鉴设计思路并重写）。

有参考价值，纳入本 Skill 的 JD 匹配与定制简历工作流。

直接借鉴：

- 从 JD 提取硬门槛、核心技能、行业知识和关键词；
- 将要求分为关键、重要和加分项；
- 将用户经历逐项映射到岗位要求；
- 在事实成立时使用 JD 的准确术语；
- 按岗位相关性重排经历；
- 生成不同岗位的定制版本；
- 输出真实优势、缺口和面试准备重点；
- 提供 ATS 友好的纯文本或标准结构版本。

修改后借鉴：

- “软技能”和“文化适配”只能依据 JD 明文和用户材料，不作人格推断；
- 量化只能使用已确认数字，不以“尽量量化”为由制造指标；
- 正式投递版可以一页或多页；篇幅取舍先删减低相关内容，未完成取舍或待核对时提供明确用途的核对稿（不使用页面标识）；
- ATS 建议采用兼容性原则，不声称复杂格式在所有系统中都会失败；
- 每轮迭代复用同一事实源，防止多版本事实漂移。

不采用：

- “一键高命中率”“大幅提升面试邀请率”等无法保证的效果承诺；
- 示例中未经候选人材料支持的百分比、数量和结果；
- 先补足关键词、后核验事实的做法；
- 为追求匹配而淡化真实硬门槛；
- 把 ATS 优化置于事实准确性和人工可读性之上。

v0.6.0 补充：其"岗位定制 + 关键词映射 + ATS 标准版"对应我们按渠道交付中的 ATS 版；同时明确不能只靠关键词替换完成定制简历（v0.6.0 简历内容质量检查的起点）。

## 2. ASu-skills

- 来源：https://github.com/Hisn00w/ASu-skills；MIT 许可。
- 借鉴证据复盘（九段证据链、主张—证据账本）、事实与表达分离、岗位证据矩阵、简历提升、岗位匹配和面试准备的模块化设计，改造为适合中期法律职场人的责任范围、复杂度、决策权和管理证据。
- 已核查补充：硬性门槛缺口单独展示、不被其他优势抵消的规则已纳入工作流H；成果交付状态四档（已落地 / 已交付内部使用 / 试点或部分采用 / 未落地）已纳入成果卡；禁止伪精确匹配分数与我们的四维判断一致；其“事实边界”清单（不把计划写成已完成、不冒领 AI 产物）与我们的质量门同源。
- 不借鉴：浏览器自动填写、批量投递和校招进度管理等面向学生与强自动化的场景。

v0.6.0 补充：其"同一事实源生成不同用途版本"是按渠道版本（ATS 版 + 精读版事实零漂移）的直接参照。

## 3. job-advisor

- 来源：https://github.com/digoal/blog/tree/master/skills/job-advisor（位于 digoal 博客仓库内）；仓库整体 GPL-2.0。
- 借鉴公开岗位搜索、结构化字段、去重过滤、数据日期和降级策略；仅参考字段与流程设计，不复制其代码。
- 核查修正：来源本身以加权时薪、通勤折算和兼职类型为核心评分。原稿“不沿用以时薪、通勤和兼职为中心的评分”易被误读为来源不含此类评分，准确表述为“来源采用该类评分，本 Skill 不采用”。

## 4. pa1nrui1/legal-skills

- 来源：https://github.com/pa1nrui1/legal-skills；MIT 许可；实测 58 个子技能。
- 已核查补充：出稿前审查状态机思路（分级放行、非 PASS 需显式声明）已改造为质量门的四类固定审查状态（PASS / CONDITIONAL_PASS / INTERNAL_DRAFT / BLOCKED）及对外使用规则；自动修正白名单（只改格式和占位符，不改事实、数字、归属）已纳入质量门第 8 节；证据字段以“声明 + 证据路径”而非布尔值记录的思路体现在证据五态标注中。
- 不借鉴其 DOCX 母版克隆、红线修订和平台强耦合等重工程链路。

## 5. cat-xierluo/legal-skills

- 来源：https://github.com/cat-xierluo/legal-skills；按技能双许可（工具类 MIT，多数法律专业类 CC-BY-NC，商用需授权），根目录无统一 LICENSE。
- 核查修正：原表述“用于建立法律研究、合同、诉讼、合规、法律运营、知识管理和法律科技能力词典”不准确——该仓库按“工作场景 + 标签”组织约 50 个技能，并无上述固定能力域命名。现仅借鉴其按工作场景与标签组织技能的分类方式，作为本地能力词典的场景划分参考；不使用其 CC-BY-NC 内容。

## 6. claude-for-legal-ZH

- 来源：https://github.com/CSlawyer1985/claude-for-legal-ZH；Apache-2.0；为 anthropics/claude-for-legal 的中国法适配版。
- 借鉴中国法律实务领域分类和典型任务，用于职业方向目录；不复制具体法律服务工作流。

## 7. PE_VC_transaction_docs_review

- 来源：https://github.com/hoangkiann-debug/PE_VC_transaction_docs_review；Apache-2.0。
- 已核查（8 项全部属实）：交易立场、整套文件、多轮红线、跨文件一致性、Major Issue List、稳定 Issue ID、长期偏好隔离和低门槛追问，已用于 PE/VC 能力模型和训练路径，不替代真实经验。

## 8. law-student-resume

- 来源：https://github.com/Melodrama-coder/law-student-resume；MIT；属小型工具项目。
- 借鉴结构化数据生成简历、中英文输出、模板分层和输入校验（中文友好报错）。改造为有经验法律职场人的项目、决策权、管理和行业经验模型。
- 不借鉴其“匹配度评分（雷达图）”思路，与“不生成伪精确分数”原则冲突。

v0.6.0 补充：其模板分层思路曾扩展为多版式模板，后经用户评审收敛为默认经典单栏 + 版面内风格调整（工作台）；其后参照 WonderCV 的版式与设置思路，扩展为三种版面（经典单栏 / 顶部色带 / 左侧信息栏）与全部风格预设；雷达图、进度条等可视化元素已列入视觉边界禁用清单（resume-style-guide.md）。v0.9.5 补充：按"结构先于颜色"收敛为六套整体方案（清朗 / 秩序 / 凝练 / 层次 / 雅正 / 留白），旧的版面与预设值提供迁移映射。

## 9. hamuleite

借鉴双向匹配和具体案例表达。项目复盘使用 CARVE，面试时再转换为 STAR。不使用固定风格标签决定方向。

## 10. Cangjie Skill

借鉴从内容提取可执行方法、能力卡、边界和测试，用于方法论蒸馏，不作为第一版运行依赖。

## 11. lawskills-hub

- 来源：https://github.com/harvard-lil/lawskills-hub；README 标注 License 为 TBD（无许可证）。
- 已核查（全部属实）：meta skill 主路由 + 专项技能组合、按任务路由、每技能 rubric 与独立评测、渐进式上下文加载（描述 → SKILL.md → references），本 Skill 的 SKILL.md + references/ + workflows/ 结构即由此而来。
- 因无许可证，仅借鉴结构设计并自行重写，不复制其内容。

## 12. LLM-Career-Toolkit

- 来源：https://github.com/Sharpiless/LLM-Career-Toolkit；未见明确许可证；提交次数少，多数章节为 To Do。
- 已核查修正：名称中的 LLM 指法学硕士（LL.M.），与大语言模型无关；实质是在校生校招资料导航，无可借鉴的提示词或工作流。仅保留其求职阶段划分中的签约与违约风险提示思路，可用于 offer 评估场景。

## 13. get_jobs

借鉴岗位关键词、屏蔽词、去重和投递状态思路。第一版不纳入 Cookie、浏览器自动化、批量投递和自动消息。

已核查补充（活跃）：“素材驱动生成”（AI 只从用户维护的素材库取事实）与我们的档案即唯一事实源一致；“先匹配后行动”的两段式对应 JD 匹配先粗筛再生成。

## 14. THUYRan/Legal-Skills-Chinese

- 来源：https://github.com/THUYRan/Legal-Skills-Chinese；README 声明 CC BY-NC-ND 4.0（禁止商用和分发演绎版本），但无 LICENSE 文件。
- 已核查修正：原“证据五态”实为要素状态标注体系（已满足 / 未满足 / 待查证 / 不适用 / 存在争议；规则：已满足必须附事实来源，否则强制降级为待查证），我们将其改造为证据五态并写入 schemas.md 1.1；短板否决（核心维度不成立则整体封顶）与元置信度（结论强度与判断把握分离）均属实，已改造纳入工作流D、directions.md 和 output-policy.md；加权评分公式与精确分值存在但不借鉴。
- 仅借鉴设计思想并以自己的表述重写，未复制任何文本。

## 15. Jichengyuuuuu/resume-builder-skill

- 来源：https://github.com/Jichengyuuuuu/resume-builder-skill；MIT。
- 借鉴：多格式输入一次成型（旧简历 / JD / 流水账 / 项目文档）、按岗位类型动态决定技能维度、bullet 的"加粗概括 + 冒号 + 详情"写法、生成后附 3 至 5 条顾问建议、HTML + DOCX 双格式思路。
- 已纳入：i-resume 的按方向改写重点、变更预览与顾问建议；DOCX 暂不作为本 Skill 标准交付（PDF 为默认）。

## 16. Ann-planning/Lawstudent-resume-skill

- 来源：https://github.com/Ann-planning/Lawstudent-resume-skill；未见许可证文件（仅借鉴思路并重写）。
- 借鉴：首轮"场景判断 → 问题 → 调整思路 → 深挖问题"的输出结构、按方向（争议解决 / 非诉 / 企业法务合规）的改写重点、量化清单（合同数量、项目数量、检索专题、报告份数）、经历不足时的补位思路、docx 交付链路。
- 已纳入：i-resume 的按方向改写重点、"先诊断后出稿"与生成前追问；其法检、校园场景不适用于本 Skill 目标用户，未采用；docx 未采用。

## 17. Chasen-Liao/resume-skills

- 来源：https://github.com/Chasen-Liao/resume-skills；MIT。
- 借鉴：事实库作为唯一事实源、JD 定制前的"变更预览 + 用户确认门禁"、视觉版与 ATS-safe 并行输出、单页优先与溢出处理原则（先删减不压字号）、投递版本按"公司-岗位"归档、本地编辑器只做小修小补的定位。
- 已纳入：生成前变更预览（i-resume）、溢出处理原则（visual-quality）、按渠道版本生成与版本归档（沿用既有实现）；其 Canvas 编辑器与 manifest 校验链路与我们的简历工作台定位重叠，不重复引入。

## 18. vibe-resume-skill

- 来源：https://github.com/KevinYoung-Kw/vibe-resume-skill；LICENSE 文件为 CC BY-NC 4.0（署名—非商用；可演绎但需署名），登记为设计参考（SKILL-RESUME-002）；仅借鉴设计思想并以自己的表述重写，不复制模板或代码，不作商业使用。
- 借鉴：原始履历数据与单次岗位简历数据分离；固定模板库，正常生成时不临时发明版式；模板之间具有独立的信息结构、字号层级和间距节奏；一页作为可选生成目标；填入内容后再局部调整字号和间距；切换模板后重新平衡整页；模板新增属于独立维护流程。
- 已纳入：六套布局与 24 套配色（固定、可测试、结构差异）、篇幅适配与「整理成一页」助手（一页为可选目标）、工作台只负责最后一公里的定位（见 resume-style-guide.md、i-resume.md）。
- 不采用：面向技术岗位的字段与示例；头像、二维码等非本产品默认模块；未经核验的模板代码；商业使用（CC BY-NC 限制）。

## 19. ASu-resume-skills（Claycui828）

- 来源：https://github.com/Claycui828/ASu-resume-skills；MIT；359 star（2026-09-28 核查）。
- 借鉴：来源映射与指标重算；把强表述拆成可核验的原子主张（角色强度 / 范围 / 结果 / 因果）；夸大模式清单（参与升级为项目负责、团队结果写成个人成果、规划写成已上线）；时态边界（已交付 / 进行中 / 规划中）；"没有公开证据不等于虚假"的审计态度。
- 已纳入：原子主张与夸大模式与既有证据五态、表达上限（claim_limit）、编辑后门机制互为印证；时态边界用于强化"模拟训练不得写成真实经验、规划方向不得写成已上线收益"。
- 不采用：面向技术岗位的 0→1 / Owner / 技术链叙事；学校 Title 专项核验流程；多页高密度履历定位（本 Skill 正式版以信息完整与可读为准，页数不设目标）。

## 20. industry-resume-toolkit（shangsitongshizaitiantang）

- 来源：https://github.com/shangsitongshizaitiantang/industry-resume-toolkit；README 与 LICENSE 声明 CC BY-NC-ND 4.0（禁止商用、禁止发布演绎版本）；475 star（2026-09-28 核查）。仅作设计思路参考，全部内容以本文件表述重写，未复制其文本。
- 借鉴：信息卫生清单（二维码、备考证书、Office 技能拆分、"精通 / 熟练"空泛表述属于减分项而非加分项）；业务价值翻译（动作→业务意义；小标题命中关键词；量化三件套：动作 + 落地 + 量化）；迭代追问挖经历（业务背景 / 数据规模 / 个人贡献 / 困难 / 关键判断）；保真原则（超出真实水平宁可保守）；简历条目真实 / 待确认 / 待补三态标注。
- 已纳入：保真原则、三态标注与既有"编辑后门 + 待确认"机制一致；信息卫生清单用于内容质量检查的减分项筛查（resume-content-quality.md）。
- 不采用：按企业性质与岗位命名的模板体系（与中性命名规则冲突，只借鉴方法论）。

## 21. One-Job-One-Resume（wangzichang224-design）

- 来源：https://github.com/wangzichang224-design/One-Job-One-Resume；MIT；7 star（2026-09-28 核查）。
- 借鉴：一岗一简历（每个岗位单独版本）；默认版式沉淀为固定规范（layout-preferences 单一来源）；build（真实经历库 + JD 生成）与 render（用户改好的 Markdown 只排版、不覆盖）分离；"先压缩冗余元数据行（教育、GPA、元信息），再考虑缩字"。
- 已纳入：先压缩冗余元数据再动字号的原则（resume-style-guide.md 篇幅视觉边界）；按岗位归档版本沿用既有实现（RV- 卡与 JM- 关联）。
- 不采用：默认证件照位与 PNG 交付（本 Skill 交付 PDF + 可编辑 HTML，不默认放头像）。

## 22. jezweb/claude-skills（商务英语系列）

- 来源：https://skills.sh/jezweb/claude-skills/us-business-english（约 1K 安装，另有 UK/AU/NZ 变体）；许可证未在 skills.sh 安装目录核验，登记为设计参考（reference_only）。
- 借鉴：商务写作的"要点前置、单一请求、语气阶梯（内部/客户/提案）、坏消息三段（问题—原因—下一步）、避免空泛营销词"。
- 已纳入：`training-cases/english-001/04_任务书_英文工作沟通.md` 的"表达要点"（自写摘要，不复制原文）；`RUBRIC-ENGLISH-WORKING-LANGUAGE` 的 register 维度。
- 不采用：特定国别拼写/风格规则作为强制要求；具体模板与示例文本。

## 23. jurgendn/agent-skills（IELTS 口语教练）

- 来源：https://skills.sh/jurgendn/agent-skills/ielts-speaking-coach（约 87 安装）；许可证未核验，登记为设计参考（reference_only）。
- 借鉴：口语练习的"模拟 vs 转写复盘"双路径；四维表述（连贯/词汇/语法/发音）中"发音不可从文本评估"的诚实边界；"引用原话给 2–3 条具体改进"的反馈结构；常见问题清单（单词作答、背诵答案等）。
- 已纳入：口语模块（2026-10-20 起拆出至独立技能「外语桥」`foreign-language-bridge`；本技能不再包含口语任务）。
- 不采用：IELTS 评分换算与 band 分数；考试题型与应试话术；原文示例。

## 24. Vera-2334/ielts-speaking-tutor（雅思口语辅导）

- 来源：GitHub `Vera-2334/ielts-speaking-tutor`（经 skills.sh 安装抽读）；许可证未核验，登记为设计参考（reference_only）。
- 借鉴：TS+SD 回答框架（先直接回答、再 2–3 个支撑）；按场景区分 register（日常自然／展示性场景更完整）；自评对照公开标准、"发音不可从文本评估"的诚实边界。
- 已纳入：TS+SD 与 register 区分；口语部分随模块拆分迁至「外语桥」，本技能仅保留书面 register 维度（`RUBRIC-ENGLISH-WORKING-LANGUAGE`）。
- 不采用：IELTS 分值（band）与应试模板；范文生成模式（本技能要求学习者独立开口）；原文示例。

## 25. 用户提供的"完整 prompt"（PDF 提取，个人口语陪练提示词）

- 来源：用户提供的 PDF《完整 prompt》（本地提取，6 页）；来源与许可不明，登记为设计参考（reference_only），未复制原文。
- 借鉴：陪练角色（让学习者说、不替说）；i+1、一次一问、不中途纠错；冷启动（教练选题）；`scenario:` 角色扮演命令；双轨缺口（Track A 表达缺口／Track B 形式错误）；Track B 只报 1–2 条且复发需证据；Track A 给情境/卡点/替代表达/中文解释；卡片三字段设计（Cue/Chunk/Example，最多 8 张、0–1 亦可）；"process inbox" 筛选；纠错优先级（高频/可迁移/影响沟通）。
- 已纳入：曾用于本技能 06/07 文件；2026-10-20 随口语模块整体迁移至「外语桥」（`coaching-protocol.md`、`session-log-and-cards.md`、`rubric-speaking-review.md`）。本技能不再保留口语任务。
- 不采用：原文的牌组命名与段落原样；与法律英语无关的示例；逐字措辞。

总体原则：所有来源均为设计思想层面的重写；限制性许可或无许可证来源仅作思路参考；重大引用前重新核对许可与版本。
