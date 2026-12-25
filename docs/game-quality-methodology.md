# Mini Arcade 游戏质量方法论

> 目标：把“能运行的 Phaser 页面”提升为“可玩、清晰、有风格、可验证、可持续迭代的移动端小游戏”。

## 1. 交付原则

构建成功只是工程门槛。玩法正确、触控可用、画面完成度和真实设备体验是独立质量维度。任何单一维度失败都不能被其他维度的高分抵消。

## 2. 标准生产流程

1. **Brief**：明确玩家、设备、核心循环、时长、状态、规则和美术方向。
2. **Prototype**：先验证核心玩法与输入手感，不先堆装饰。
3. **Vertical slice**：完成一个可玩的完整小回合，包含开始、操作、成功/失败反馈和结算。
4. **Art pass**：建立设计 tokens 和素材规范，统一背景、主体、HUD、动效与声音。
5. **Engineering pass**：检查 Phaser 3.90 生命周期、Scale Manager、触控、DPR、资源和性能。
6. **Automated QA**：逻辑、浏览器端到端、视口、视觉回归。
7. **AI review**：对有上下文的状态截图和测试证据做结构化评审。
8. **Human/device sign-off**：真实设备抽查，记录版本、机型、浏览器和结果。
9. **Release**：所有硬门禁通过才部署，保留可追溯报告。

## 3. 验收矩阵

| 维度 | 必测项 | 阻断级缺陷 |
|---|---|---|
| 玩法 | 正确/错误操作、边界输入、计分、完成、重开 | 核心循环无法完成、状态卡死、规则错误 |
| 交互 | 点击/触控命中、动画锁、连续输入、反馈 | 控件不可点、误触、动画期间状态损坏 |
| 移动端 | 小屏/高屏/横屏、安全区、滚动、文字 | 关键内容裁切、控件不可达、文字不可读 |
| 美术 | 风格一致、层级、字体、素材质量、各状态 | 遮挡、错位、明显占位素材、状态缺失 |
| 工程 | 类型、单测、构建、运行时异常、资源加载 | 构建失败、未处理异常、资源缺失 |
| 体验 | 节奏、动效、声音、难度、重玩动机 | 反馈缺失、流程断裂、明显性能问题 |

## 4. AI 评审协议

输入材料必须包含：游戏 brief、美术方向、设备与视口信息、状态截图、E2E 结果、控制台错误、录像（如有）。

AI 输出必须是结构化报告：
- 六项 0–5 分：美术统一性、信息层级与可读性、移动端布局、交互反馈、玩法清晰完整、整体精致度；
- 每项分数必须引用具体截图状态或测试证据；
- 单独列出 blocker、风险/不确定项、可执行修复建议；
- 推荐阈值：平均分至少 4/5 且 blocker 为 0；
- AI 服务不可用时标记 NOT RUN，不得伪装通过；
- AI 评审不能覆盖单元测试、浏览器测试或真实设备抽查。

## 5. 证据与报告

每个候选版本保存：
- commit SHA、Phaser 版本、浏览器版本；
- 自动化测试结果和失败日志；
- 命名状态截图（start、playing、mismatch、match、complete、replay）；
- 视口矩阵和截图基线差异；
- AI 评审 JSON/Markdown；
- 真实设备抽查记录；
- 已知问题和发布结论。

## 6. 门禁策略

- PR：类型检查、单测、浏览器 E2E、视口断言、视觉回归。
- 发布：PR 门禁全部通过；AI 评审配置为 required 时必须通过；人工/真机 sign-off 完成。
- 任何 blocker 直接失败，不允许用平均分抵消。
- 截图基线更新必须经过人工 review，禁止在 CI 失败时自动覆盖基线。

## 7. 当前项目落地状态

本文件定义目标流程，不代表所有门禁已经接入。每项能力必须在 workflow 中实际执行并产出报告后，才能标记为已自动化。AI 评审还需要配置视觉模型服务与 Secret；真实设备抽查也不能由模拟器代替。

## 8. 当前自动化落地状态（2026-12-25）

| 能力 | 状态 | 说明 |
|---|---|---|
| 逻辑单测 | 已接入 CI | Vitest |
| 浏览器启动与画布可见性 | 已接入 CI，待首次运行验证 | Playwright Chromium |
| 视口基础检查 | 已接入 CI，待首次运行验证 | 320×640、390×844、430×932、844×390 |
| 状态截图产物 | 已接入 | 多视口与开始/错配/配对/结算/重玩截图，附 Canvas 几何与卡片屏幕坐标 JSON；CI artifact 保留 14 天 |
| 完整真实指针玩法 E2E | 未完成 | 尚未覆盖整局配对、错误反馈、完成与重玩 |
| 视觉回归基线比较 | 未完成 | 当前截图是证据产物，不是已审核的 golden baseline |
| AI 视觉评审 | 未完成 | 尚未配置模型服务与 Secret |
| iOS Safari / Android Chrome 真机抽查 | 未完成 | 需人工记录 |

注意：Playwright 浏览器 smoke test 只证明页面能启动、Canvas 可见且视口边界基本正常，不等于玩法验收。首次 CI 运行成功后，才可把相应 smoke/viewport 项标记为通过。


## Canvas-only game UI rule

For Phaser mini-games, all player-facing game UI must be rendered by the Phaser canvas: title, HUD, cards, controls, dialogs, score, feedback, and transitions. Do not use HTML buttons, form controls, DOM overlays, or DOM-based game UI. A minimal HTML mount element for the canvas and document metadata are acceptable. Prefer an explicit `Phaser.CANVAS` renderer when the product requirement is canvas-only. Browser-level tests should assert that the game mount contains exactly one canvas and no interactive DOM controls. CSS may size and position the canvas, but must not draw game decoration or interface elements.
