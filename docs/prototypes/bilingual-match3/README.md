# 中英消消乐 HTML 交互设计稿

- 源文件：`docs/prototypes/bilingual-match3/index.html`
- Phaser Lab 测试入口：`experiments/phaser-lab/public/prototypes/bilingual-match3/index.html`
- 浏览器本地访问：启动 `experiments/phaser-lab` 的 Vite dev server 后访问 `/prototypes/bilingual-match3/index.html`。

## 设计稿定位

这是一个 HTML/CSS 状态探索原型，用于检查信息层级、双语词面密度、棋盘比例、状态反馈、移动布局和弹层。它不是正式玩法引擎：状态按钮可以直接切换展示，不代表已实现的三消规则；正式规则以 `docs/game-design/bilingual-match3-product-spec.md` 和独立 TypeScript 规则模块为准。

## 已覆盖状态

- 初始棋盘
- 选中棋子
- 合法交换反馈
- 非法交换回退反馈
- 三消反馈
- 连锁反馈
- 暂停弹窗
- 胜利弹窗
- 失败弹窗
- 重置

棋盘支持点击选择相邻棋块进行原型交互；正式版本还需接入真实匹配、消除、重力、补位和连锁状态机。

## 视口测试

Playwright 覆盖 320×568、390×844、768×1024、1280×800，并检查：
- 64 个棋子是否完整渲染。
- 页面是否发生水平溢出。
- 棋盘和棋子是否保持可用尺寸。
- 状态反馈与暂停/恢复是否可交互。
- 页面是否出现未捕获异常。

CI 通过后，ChatGPT 仍需对同一 commit 产出的四视口截图进行视觉核心审查；当前不以代码静态阅读替代截图审查。
