# 小游戏模块开发约定

本文件适用于 `src/games/<game-id>/` 下的所有小游戏。新增或修改游戏前，先阅读仓库根目录 `AGENTS.md` 及其引用的架构、测试文档。

## 统一模块职责
- `index.tsx` 负责 React UI 组合、展示状态和转发用户动作，不承载核心规则或多步骤玩法流程。
- `logic/game.ts` 存放纯 TypeScript 规则、状态计算、得分和胜负判定。
- `logic/reducer.ts` 定义游戏状态、动作和纯状态转换；相同输入必须得到相同输出。
- `hooks/` 连接 reducer 与 UI，管理定时器、动画、监听器等副作用并负责清理。
- `components/` 仅放游戏专属展示组件；不要为了拆分而制造过多微型组件。
- 核心规则和 reducer 不得依赖 React、DOM、路由、定时器或具体 UI。

## 确定性与状态管理
- 随机数、时间等不确定因素由 Hook/调用方生成，并作为 action 数据传入 reducer。
- 优先不可变更新；无效动作应明确返回原状态或有类型化结果。
- 不允许在 reducer 中调用随机数、时间、定时器、网络或浏览器 API。
- Hook 不得复制 reducer 中的规则判断；只负责 dispatch 和副作用编排。

## 必须提交的测试
- `logic/game.test.ts`：核心规则单元测试。
- `logic/reducer.test.ts`：状态转换、无效动作、连续操作和结束状态测试。
- `index.test.tsx`：React Testing Library 集成测试，覆盖玩家交互、界面反馈和重置。
- 修改规则时同时更新单元测试；修改交互时同时更新集成测试。
- 测试应确定、快速、独立，不依赖真实网络或随机运气。

## 完成标准
相关规则单元测试、reducer 测试、UI 集成测试和全仓构建全部通过后，才算完成；发布仍由根目录 GitHub Actions 门禁控制。
