# Mini Arcade — Agent 指南

本文件是仓库级入口，只保留全局原则和文档导航。具体规范按主题拆分，修改时请阅读与任务相关的文档，不要把所有规则继续堆在本文件。

## 项目简介
Mini Arcade 是现代、轻松的多类型小游戏集合，不是单词学习应用。视觉方向明亮、年轻、简洁；不使用萌羊、牧场或动物吉祥物主题。当前技术栈为 Vite、React、TypeScript、React Router、Vitest、React Testing Library。Phaser 仅在确实需要 Canvas/物理能力时按需引入。

## 先读哪些文档
- [产品原则](docs/engineering/product.md)：产品边界、视觉方向和体验要求。
- [架构与模块边界](docs/engineering/architecture.md)：目录结构、组件职责、解耦原则和状态流。
- [测试策略](docs/engineering/testing.md)：核心玩法单元测试、组件集成测试和覆盖门槛。
- [CI 与 Pages 发布](docs/engineering/deployment.md)：GitHub Actions、部署门禁和 Pages 配置。
- [代码质量与交付](docs/engineering/workflow.md)：TypeScript、可访问性、Git 和交付约定。
- [游戏模块约定](src/games/AGENTS.md)：新增或维护任意小游戏时必须遵守。
- 若目标目录存在更深层的 `AGENTS.md`，还必须阅读；越具体的目录约定优先级越高。

## 不可妥协的质量门槛
1. 每款游戏必须把核心规则放在独立、可测试的逻辑模块中；核心规则不得依赖 React、DOM、路由或 UI 组件。
2. 核心玩法必须有单元测试；游戏页面必须有 React Testing Library 集成测试。两者不能互相替代。
3. 每次变更至少通过 `npm test -- --run` 和 `npm run build`。
4. GitHub Pages 只能由 GitHub Actions 发布；测试和构建全部成功后才可部署。禁止绕过 CI 手动发布。
5. 不得虚报测试、构建、Actions 或部署状态。

## 执行任务
先检查仓库现状和相关约定，再做范围最小的完整改动。新游戏必须同时提交规则模块、单元测试、组件集成测试、路由和大厅元数据。交付时列出变更、实际执行的验证及未完成事项。
