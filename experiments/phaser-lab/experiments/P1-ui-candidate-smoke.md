# P1 实验记录：UI 候选方案集成冒烟

- 实验 ID：P1-UI-SMOKE-01
- 关联需求：T01、T02、T07、T13、T14、T15
- 方案：Phaser 原生 Game Objects、Rex UI、Phaser PixUI、Phaser DOM Element + CSS
- 状态：**四方案基础 UI 与弹窗/滚动交互已通过 CI；仍在做视觉修正和布局/维护成本评估，尚未选定最终架构。**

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


## 第二轮：等价暂停弹窗、长文本与滚动（Run #79）

https://github.com/xuxiaozhou03/miniarcade/actions/runs/51797066533

- npm ci、TypeScript/Vite 构建和 Playwright：通过。
- 四种方案均验证 Pause 打开、长文本滚动、Escape 关闭。
- DOM/CSS 额外验证语义化 dialog、打开后焦点移入 Resume、Tab 不离开 dialog、Escape 后焦点返回 Pause。
- 视口矩阵：320×568、390×844、768×1024、1280×800；四种候选均验证 Canvas 尺寸与视口同步，并保存 compact mobile / mobile / tablet portrait / desktop 截图。
- Artifact：phaser-lab-test-evidence（651,239 bytes），含各方案多视口截图、弹窗打开/滚动截图和 Playwright 报告。

### 第二轮截图审查

1. **Native Phaser**：用 Text.getWrappedText() 得到行列表，以固定四行窗口更新文本；支持指针拖动和鼠标滚轮。避免使用 Phaser 3 式 setMask/GeometryMask 方案，滚动内容和 Resume 按钮边界清楚。代价是滚动行为、行窗口、输入处理都需要自己实现。
2. **Rex UI**：ScrollablePanel + FixWidthSizer + slider + mouseWheelScroller 能提供成熟滚动控件。必须先填充 panel child 并调用 layout；若 Sizer 的滚动区过高，会与 Resume 按钮重叠。Run #79 截图发现约 10px 的重叠，已将滚动区高度进一步缩小到 140px，等待修正版本复核。
3. **Phaser PixUI**：Modal + ScrollArea 能完成遮罩、居中弹窗和拖动滚动；自定义 CanvasText 适配器需要显式 intrinsic size、固定宽度和初始 viewport。截图已确认按钮文字居中、滚动内容裁切在面板内。PixUI 自身控件仍是 Canvas 交互，不会自动获得 DOM 语义和屏幕阅读器能力。
4. **DOM/CSS**：原生 overflow:auto、语义化 dialog、按钮、焦点移入/返回、Tab 焦点约束和 Escape 行为通过自动化验证。实现自然文本布局和滚动最直接，但需要自己处理焦点管理、弹窗层级和 Canvas/DOM 输入协调。

## 重要的官方 Phaser 4 Skill 约束

官方 Phaser 4.3.0 Skills 已安装到仓库 .agents/skills/。其中 phaser4-core 和 masks-and-stencils 明确指出，Phaser 4 不应沿用 Phaser 3 的 setMask/BitmapMask 习惯，GeometryMask 也有 renderer 限制。初版原生滚动曾尝试该路线，人工截图未通过，已改为 Text.getWrappedText() 的行窗口方案。详见 docs/research/skills/phaser-official-skills-v4.3.0.md。

## 当前结论边界

目前可以确认四种方案都能在 Phaser 4.3.0 工程中实现基础 HUD、棋盘示意、暂停弹窗和长文本滚动，并在四种视口下启动。但它们的交互/无障碍能力并不等价：DOM 有原生语义和焦点系统；Canvas 方案需要额外实现键盘可达性、读屏替代和控件语义。下一步仍需验证输入阻断、触控拖动边界、几何/溢出断言，并测量代码复杂度、依赖体积与最终构建包体，之后才能推荐架构。


## 分方案包体与依赖占用（Run #88）

https://github.com/xuxiaozhou03/miniarcade/actions/runs/51798280305

为避免把四种候选一起静态打进主包，入口已改为按 URL 参数动态导入场景，CI 记录了各 chunk 原始/gzip 大小，并统计 node_modules 包目录占用。

### 运行时代码体积

| 部分 | 原始大小 | gzip 大小 |
|---|---:|---:|
| Phaser + 应用公共入口 | 1,577,234 B | 431,985 B |
| Rex UI 插件 chunk | 925,541 B | 228,525 B |
| PixUI 场景 chunk | 29,443 B | 8,825 B |
| DOM/CSS 场景 chunk | 5,246 B | 2,181 B |
| Native Phaser 场景 chunk | 5,176 B | 2,100 B |
| CSS | 325 B | 243 B |

### node_modules 包目录占用

| 包 | 目录大小 |
|---|---:|
| phaser | 121,629,314 B |
| phaser4-rex-plugins | 163,713,980 B |
| phaser-pixui | 523,028 B |

目录大小包含包内示例、模板、文档和其他资源，不等同于实际下载到玩家设备的运行时代码。Rex UI 实际新增的 gzip 插件 chunk 约 223.2 KiB；PixUI 场景 chunk 约 8.6 KiB；DOM 场景约 2.1 KiB。公共 Phaser 主包约 422 KiB gzip。

**初步成本判断**：Rex UI 的控件能力丰富，但插件运行时增量显著，包目录也很大；PixUI 增量很小，但仍需承担 0.x 稳定性和自定义文本适配成本；DOM/CSS 的运行时代码最轻且有原生语义；Native Phaser 依赖最少，但布局和滚动组件需自行维护。该结果是本实验当前依赖组合和 Vite 构建下的测量值，不代表所有项目配置下的固定数值。


## 输入阻断与焦点回归（Run #112）

https://github.com/xuxiaozhou03/miniarcade/actions/runs/51800635205

- 四种方案全部通过：弹窗打开后点击底层棋盘探针，点击计数保持 0；关闭弹窗后再次点击，计数变为 1。
- DOM/CSS 使用原生 HTML dialog、autofocus、显式 Tab 焦点约束和关闭后的焦点返回；Playwright 验证 Resume 获得焦点、Tab 不离开弹窗、Escape 关闭后焦点返回 Pause。
- DOM/CSS 还需要在弹窗打开期间暂停 Phaser Scene Input，避免 DOM 与 Canvas 输入穿透；恢复时重新启用。
- Run #112：5 个 Playwright 测试全部通过；CI 构建与 bundle 报告通过。Artifact：phaser-lab-test-evidence（667,752 bytes）。

这轮回归也暴露出 DOM/Canvas 混合输入不是“盖一层 HTML 就自动安全”：必须明确规定 DOM 弹窗打开时的 Phaser 输入锁和关闭时的恢复时机。原生 dialog 负责语义和浏览器焦点行为，Phaser Input 锁负责游戏画布输入隔离。

## Run #161 跨浏览器截图复审补充

- Run：[Run #161](https://github.com/xuxiaozhou03/miniarcade/actions/runs/51876184396)，commit 35ba004f2490f05db551feb68dd3b716588ae275；Chromium、Firefox、WebKit 的基础 UI 候选测试均通过。
- ChatGPT 审查本轮 artifact 的全部 123 张 PNG。Native、Rex UI、DOM/CSS 的主要视口和弹窗截图未见普遍性裁切或遮挡。
- Run #164 复验：PixUI 的移动端棋盘溢出已修复。根因是行容器没有显式宽度，交叉轴内容按 intrinsic size 居中；为行设置 boardSize 后，320×568、390×844、768×1024、1280×800 的实际截图均居中且未越界。另将每个 tile 改为独立 Button，避免把整个 board 当作单一 hit zone。
- 结论：四种方案的基础交互冒烟通过，不等于视觉验收全部通过；PixUI 移动端布局问题未关闭，最终架构仍不选型。
## Run #164 PixUI 布局与输入问题闭环

- Run：[Run #164](https://github.com/xuxiaozhou03/miniarcade/actions/runs/51881313974)，commit 9d317b91d0886273d8044f7fc344fdc227442d81；三浏览器 81/81 通过。
- 修复布局：PixUI root 使用明确 viewport 尺寸；每一行显式设置 boardSize 宽度，避免行容器以 intrinsic width 居中导致棋盘整体右移；每个 tile 改为独立 Button，点击逻辑绑定到可见 tile，而不是父级透明区域。
- 新增自动化几何断言：320×568、390×844、768×1024 棋盘边界在 viewport 内且水平居中；Playwright 从实际首个 tile 的 resolved rect 获取点击位置。
- Modal 关闭时显式禁用 modal depth subtree 的 Phaser input zones，打开时恢复，避免隐藏 modal 的 hit zone 拦截底层输入。
- ChatGPT 审查 Run #164 全部 123 张 PNG；PixUI 320×568 / 390×844 / 768×1024 / 1280×800 及弹窗、滚动截图均未见明显越界、遮挡或 Resume 控件裁切。
- 结论：本轮 PixUI 演示布局与基础点击/弹窗交互闭环通过；仍需复杂 UI 组合压力和不同设备密度验证，不能据此断言 PixUI 的全部布局能力已覆盖。