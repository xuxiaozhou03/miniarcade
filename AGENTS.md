# Agent 指南

开始任何 Phaser 游戏开发、重构或验收前，必须先阅读 `.agents/skills/phaser-mobile-game/SKILL.md`、`docs/game-quality-methodology.md` 和 `docs/adopted-phaser-skills.md`。对玩法、美术、UI、调试、QA任务，按 `docs/adopted-phaser-skills.md` 指定的上游 Phaser Game Skills 专项流程加载对应 Skill 与参考清单；不得仅凭摘要或经验代替专项参考。

- 大厅和每款游戏都是独立 HTML 页面；页面通过普通链接跳转，不使用路由。
- 每款游戏必须独立创建 Phaser.Game；游戏间不得共享实例、状态或运行时模块。
- 当前项目使用 Phaser 3.90；只使用已核对的 Phaser 3 API，不把 Phaser 4 示例直接移植过来。
- Phaser Scene 驱动画布、输入、交互、动画和游戏流程；游戏规则与状态转换放在纯 TypeScript 模块。
- 游戏逻辑必须有 Vitest 单元测试；完整游戏还必须有浏览器端到端、移动端视口和视觉验收。
- 构建成功不等于游戏验收成功。不得跳过玩法、美术、移动端和 AI 评审门禁。
- AI 评审必须基于截图、测试证据和明确 rubric；服务不可用标记 NOT RUN，不得默认通过。
- 保持 TypeScript strict 检查通过，避免未使用代码、重复文档和不必要抽象。
- 修改后运行实际可执行的检查；不得声称未实际执行的检查已通过。
- 产品与开发命令以 README.md 为准。
