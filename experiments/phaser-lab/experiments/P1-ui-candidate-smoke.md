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
- PixUI 自定义 CanvasText 已实现 intrinsic-size 测量，并在可用宽度变化时更新文本换行宽度；SceneMount 初始 viewport 尺寸也已显式设置，避免首帧布局使用 0×0。
- Playwright 测试仍覆盖四种候选方案的启动和视口切换；DOM 另有 modal 打开/关闭断言。

## 当前待确认

以上修正版本需要新的 CI 构建、浏览器测试和截图人工复核。即使冒烟通过，也只证明基础集成路径，不代表复杂弹窗、长文本滚动、焦点、键盘/触控输入、布局压力和可访问性已经通过。


## 修正版本通过与第二轮截图审查（Run #33）

https://github.com/xuxiaozhou03/miniarcade/actions/runs/51794801652

- 依赖安装、TypeScript/Vite 构建、Playwright 四种候选场景启动和视口切换均通过。
- Playwright 在 DOM 方案中打开并关闭语义化 dialog 的断言通过。
- Artifact：`phaser-lab-test-evidence`（320,788 bytes），包含四种方案的 mobile/desktop 截图、P0 截图和 Playwright HTML 报告。
- 已人工查看四种方案的 390×844 截图：Native、Rex UI、PixUI、DOM/CSS 均显示 HUD 和 8×8 棋盘示意区，标题无遮挡，未见明显裁切。
- PixUI 的初版空白问题已定位为 SceneMount 初始尺寸未赋值（它只监听后续 resize），补上初始 viewport 后截图恢复正常。该问题说明仅凭构建和无异常断言不足以做视觉验收。

## 当前结论边界

本轮只证明四种方案可在 Phaser 4.3.0 中完成基础启动和一屏 HUD/棋盘布局；DOM 方案另验证了原生 dialog 的基本打开/关闭。还没有对相同的复杂弹窗、滚动长文本、输入阻断、键盘焦点、触控、动态棋盘约束和布局代码维护成本进行等价对照。因此目前不能据此选定最终 UI 架构。
