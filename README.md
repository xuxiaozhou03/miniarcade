# Mini Arcade｜迷你游戏厅

一个小游戏入口。大厅与每款游戏使用独立 HTML 页面；游戏之间不共享运行实例、状态或代码。

## 当前游戏

- **中英消消乐**：将英文单词与对应中文配对。

## 技术栈

- Vite：多页面开发服务器与生产构建。
- TypeScript：游戏逻辑与类型检查。
- Phaser 3.90：游戏画布、输入、交互和场景流程。每款游戏必须实际运行自己的 Phaser.Game。
- 原生 HTML/CSS：大厅与游戏页面外壳。
- Vitest：纯逻辑单元测试。
- 目标 QA 栈：Playwright 浏览器交互与移动端模拟、视觉回归、AI 视觉/体验评审。

不使用 React 或客户端路由。页面之间通过普通 HTML 链接跳转。

## 开发命令

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

## 页面与目录约定

- 根目录 index.html 是游戏大厅。
- 每款游戏放在 games/<game-id>/，拥有自己的 index.html、入口、样式、Phaser Scene 和逻辑。
- 新增游戏时，在 vite.config.ts 的多页面入口中登记 HTML 文件。
- 游戏规则与状态转换保持为纯 TypeScript，不依赖 Phaser 或 DOM。
- 不创建跨游戏共享的运行时或游戏状态模块。

## 工程方法与质量验收

- Agent/开发规范：`.agents/skills/phaser-mobile-game/SKILL.md`
- 游戏质量方法论：`docs/game-quality-methodology.md`

质量原则：构建通过不等于游戏通过。目标验收覆盖玩法、真实浏览器交互、移动端视口、视觉回归、AI 评审和真实设备抽查。方法论文档会明确区分已接入的自动化与尚待配置的能力，不把计划冒充为现状。

## 发布

GitHub Actions 当前运行 Vitest、生产构建并部署 dist 到 GitHub Pages。更完整的 Playwright、视觉回归和 AI 评审门禁按质量方法论逐步接入。Vite base 使用 /miniarcade/。
