# Mini Arcade｜迷你游戏厅

一个轻松有趣的小游戏入口。游戏大厅与每款游戏都是独立 HTML 页面。

## 当前游戏
- **中英消消乐**：找到英文单词与对应中文，完成全部配对。

## 技术栈
- Vite + TypeScript：多页面开发与构建。
- Phaser 3：每款游戏独立创建 Phaser.Game，以 Phaser Scene 实现渲染、输入、动画与游戏流程。
- 原生 HTML/CSS：游戏大厅与游戏页面外壳。
- Vitest：纯 TypeScript 游戏规则与状态测试。

不使用 React、React Router 或其他路由系统。游戏之间不共享运行状态或游戏实例。

## 本地开发
```bash
npm install
npm run dev
npm test
npm run build
```

Vite 同时构建游戏大厅和 `games/word-match/index.html`。新增游戏时，创建独立 HTML、TypeScript 入口和 Phaser 实例，并将 HTML 入口加入 `vite.config.ts`。

## 结构
```
index.html
src/styles.css
games/word-match/
  index.html
  main.ts
  style.css
  scenes/WordMatchScene.ts
  logic/{game,reducer}.ts
```

GitHub Pages 由 Actions 部署，发布前必须通过测试和生产构建。