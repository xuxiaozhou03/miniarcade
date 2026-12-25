# Mini Arcade｜迷你游戏厅

一个小游戏入口。大厅与每款游戏使用独立 HTML 页面；游戏之间不共享运行实例、状态或代码。

## 当前游戏

- **中英消消乐**：将英文单词与对应中文配对。

## 技术栈

- Vite：多页面开发服务器与生产构建。
- TypeScript：游戏逻辑与类型检查。
- Phaser 3：游戏画布、输入、交互和场景流程。每款游戏必须实际运行自己的 Phaser.Game。
- 原生 HTML/CSS：大厅与游戏页面外壳。
- Vitest：纯逻辑单元测试。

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

## 发布

GitHub Actions 运行测试和生产构建，通过后部署 dist 到 GitHub Pages。Vite base 使用 /miniarcade/。
