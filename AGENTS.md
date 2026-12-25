# Agent 指南

- 大厅和每款游戏都是独立 HTML 页面；页面通过普通链接跳转，不使用路由。
- 每款游戏必须独立创建 Phaser.Game；游戏间不得共享实例、状态或运行时模块。
- Phaser Scene 驱动游戏画布、输入、交互、动画和游戏流程。
- 页面外壳使用原生 HTML/CSS；游戏规则与状态转换放在纯 TypeScript 模块。
- 游戏逻辑必须有 Vitest 单元测试。
- 保持 TypeScript strict 检查通过，避免未使用代码、重复文档和不必要抽象。
- 修改后运行 npm test 和 npm run build；不得声称未实际执行的检查已通过。
- 产品与开发命令以 README.md 为准。
