# 架构与模块边界

## 页面隔离
根目录 `index.html` 是大厅。每款游戏在 `games/<game-id>/index.html` 拥有独立页面和 TypeScript 入口。页面通过普通 HTML 链接跳转，不使用客户端路由。每款游戏独立创建 Phaser.Game，不共享游戏实例、状态、Scene 或运行时模块。

## Phaser
Phaser 3 是每款游戏的必需运行引擎，不是可选依赖。游戏画布、游戏内交互、动画和流程由 Phaser 驱动。页面标题、导航、说明和外围布局使用原生 HTML/CSS。

## 单款游戏结构
```
games/<game-id>/
  index.html
  main.ts
  style.css
  scenes/<Game>Scene.ts
  logic/game.ts
  logic/reducer.ts
  logic/*.test.ts
```

入口创建专属 Phaser.Game。Scene 处理输入、调用纯规则/状态转换并渲染状态。纯逻辑不依赖 Phaser、DOM 或其他游戏模块。Scene 定时器和事件监听必须清理，页面卸载时销毁 Phaser.Game。