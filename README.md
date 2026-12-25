# Mini Arcade｜迷你游戏厅

一个现代、轻松的多类型小游戏集合原型。这里不只包含单词游戏，也会逐步加入益智、记忆、数字挑战等不同玩法。

## 当前版本

- **中英消消乐**：英文与中文词语配对。
- **数字叠叠乐**：滑动合并数字方块。
- **记忆翻翻乐**：翻牌寻找相同图案。

## 技术栈

- Vite + React + TypeScript
- React Router：每款游戏独立路由、独立模块
- CSS：大厅与游戏基础视觉系统
- Phaser：后续复杂 Canvas / 物理玩法按需接入，不作为所有游戏的强制依赖

## 本地运行

```bash
npm install
npm run dev
```

生产构建：`npm run build`

## 路由

- `/` 游戏大厅
- `/games/word-match` 中英消消乐
- `/games/tile-stack` 数字叠叠乐
- `/games/memory-flip` 记忆翻翻乐

## 项目结构

```
src/
  app/          路由与应用入口
  components/   游戏公共布局
  data/         游戏目录数据
  games/        独立小游戏模块
  pages/        大厅页面
  styles/       全局样式
```

Mini Arcade is an evolving MVP. New game modes can be added as independent modules without coupling their gameplay logic.
