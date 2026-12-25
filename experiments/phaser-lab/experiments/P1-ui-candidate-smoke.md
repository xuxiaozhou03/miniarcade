# P1 实验记录：UI 候选方案集成冒烟

- 实验 ID：P1-UI-SMOKE-01
- 关联需求：T01、T02、T07、T13、T14、T15
- 方案：Phaser 原生 Game Objects、Rex UI、Phaser PixUI、Phaser DOM Element + CSS
- 状态：**集成冒烟部分通过；视觉验收发现问题并已修正，等待修正版本 CI 和截图复核。**

## 目标

验证四条候选路径能否在 Phaser 4.3.0 工程中安装、通过 TypeScript/Vite 构建、启动真实 Chromium 浏览器，并在窄屏和桌面视口下留下截图证据。

## 首轮运行结果

### Run #19：Native / Rex UI / PixUI

https://github.com/xuxiaozhou03/miniarcade/actions/runs/51794444020

- 依赖安装：通过。
- TypeScript + Vite 构建：通过。
- Playwright：通过；三种场景均启动并完成视口切换，未出现未处理页面异常。
- Artifact：包含 native、rex、pixui 的 mobile/desktop 截图和 Playwright HTML 报告。

### Run #22：加入 DOM/CSS

https://github.com/xuxiaozhou03/miniarcade/actions/runs/51794502002

- 依赖安装、构建、Playwright：通过。
- DOM/CSS 测试验证 Pause 按钮打开语义化 dialog，Resume 按钮可关闭 dialog。
- Artifact：包含四种方案的 mobile/desktop 截图和 Playwright 报告。

## 首轮人工截图审查发现

1. Native：棋盘和 HUD 正常显示，但窄屏标题与 Pause 按钮有重叠；所有候选图上方的 P0 状态角标也遮挡标题。
2. Rex UI：Sizer 布局的 HUD 卡片能够显示，棋盘也正常；状态角标遮挡标题。
3. PixUI：初版画面布局失败，文本没有提供 intrinsic size，导致自定义 Text 包装器未能参与正确布局，棋盘和 HUD 没有按预期显示。
4. DOM/CSS：Canvas 棋盘与 HTML/CSS HUD 正常显示；CSS Grid 在窄屏下能维持三栏 HUD，原生 dialog 交互测试通过；截图同样被状态角标遮挡。

## 已修正项

- P0 状态角标只在默认基线页显示，不再覆盖 UI 候选场景。
- Native 标题缩短，避免与右上角 Pause 控件冲突。
- Rex 标题缩短。
- PixUI 自定义 CanvasText 已实现 intrinsic-size 测量，并在可用宽度变化时更新文本换行宽度。
- Playwright 测试仍覆盖四种候选方案的启动和视口切换；DOM 另有 modal 打开/关闭断言。

## 当前待确认

以上修正版本需要新的 CI 构建、浏览器测试和截图人工复核。即使冒烟通过，也只证明基础集成路径，不代表复杂弹窗、长文本滚动、焦点、键盘/触控输入、布局压力和可访问性已经通过。
