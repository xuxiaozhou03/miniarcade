# Mini Arcade — Agent 指南

- 根目录 `index.html` 是大厅；每款游戏拥有独立 HTML 页面和代码目录。
- 游戏之间完全隔离，不共享 Phaser 实例、状态或内部模块。
- 每款游戏必须实际使用 Phaser 3：独立创建 Phaser.Game，以 Phaser Scene 实现游戏渲染、输入、动画和流程。
- Vite + TypeScript 负责多页面开发与构建；不使用 React、React DOM 或路由库。
- 原生 HTML/CSS 负责页面外壳、导航和说明。
- 游戏规则与状态转换放在纯 TypeScript 模块，不依赖 Phaser、DOM 或 UI。
- Scene 负责输入、调用规则并渲染状态；定时器和监听器必须随 Scene 生命周期清理。
- 每款游戏的核心规则和状态转换必须有 Vitest 单元测试。
- 运行 `npm test` 和 `npm run build` 验证变更，不得虚报结果。
- [架构](docs/engineering/architecture.md) · [产品](docs/engineering/product.md) · [测试](docs/engineering/testing.md) · [部署](docs/engineering/deployment.md)