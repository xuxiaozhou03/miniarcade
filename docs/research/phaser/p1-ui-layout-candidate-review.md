# P1 初步研究：UI 与布局方案候选审查

> 日期：2026-12-25
> 状态：候选方案静态调查；尚未安装第三方 UI 库，尚无比较实验结论。
> 关联：T01、T02、T07、T13；E01、E02、E07、E13；P04、P12、P13、P16、P20、P21。

## 1. 研究问题

在相同的游戏界面任务下，比较以下实现路径：
1. Phaser 原生 Game Objects + 自主布局代码；
2. Phaser 原生 UI 插件/布局库；
3. Phaser DOM Element + HTML/CSS；
4. 必要时混合：Canvas 负责游戏世界/高频游戏对象，DOM 负责表单、文本密集界面和辅助功能。

不预设 DOM 必须参与，也不预设 Phaser 原生布局能力不足。判断标准是完成真实 UI 任务的质量、开发复杂度、输入一致性、可访问性、性能和维护风险。

## 2. 已核实的候选方案

### A. Phaser 原生 Game Objects + Scale Manager

- Phaser 自带 Scene、Container、Layer、Text、Graphics、Input、Camera 和 Scale Manager。
- Scale Manager 提供 FIT、RESIZE、EXPAND 等 Canvas 尺寸策略；这些是画布/逻辑尺寸管理，不等于自动具备完整 Flexbox/Grid、内容流和语义控件系统。
- 优点：无额外 UI 依赖，渲染/输入/相机生命周期统一；可完全按游戏视觉定制。
- 风险：复杂 UI 的布局约束、文本换行、滚动、表单和键盘可访问性可能需要自主实现；必须用实验量化维护成本。
- 状态：P0 已验证 RESIZE 模式基础 Canvas 尺寸变化；复杂 UI 未验证。

官方资料：https://phaser.io/oss/docs/phaser/concepts/scale-manager

### B. Phaser 官方 DOM Element + HTML/CSS

Phaser 官方支持 DOM Element Game Object。配置 `dom.createContainer: true` 且指定 parent 后，会创建覆盖 Canvas 的 DOM 容器，并随 Scale Manager 改变尺寸。

官方明确记录的限制：
- DOM 容器始终位于 Canvas 前方，DOM 与 Phaser Game Object 无法交错绘制层级。
- DOM Element 本身不是 Phaser Input Game Object；需要注册原生 DOM 事件。
- 默认 DOM 容器 pointer-events 为 none，元素自身可接收事件；需要明确处理 Phaser 输入 target 和 pointer-events。
- DOM 元素与 Camera 行为有约束；建议只在单 Camera Scene 中使用。多 Camera 场景需要考虑并行 Scene。
- 所有 Scene 的 DOM Elements 共用同一个 DOM Container。
- DOM Element 在 Phaser Container 中最多只应嵌套一层，进一步嵌套会忽略根容器属性。
- DOM 元素不能使用 Phaser Canvas 的纹理、tint、mask 和 filter。

适合候选任务：菜单、设置表单、登录/输入框、排行榜长文本、说明弹窗、语义化按钮和辅助技术友好的内容。对需要与游戏对象混合遮挡、粒子/滤镜融合的 UI 不适合直接用 DOM。

状态：官方能力和限制已确认；本项目集成和交互冲突仍待实验。

官方资料：https://phaser.io/oss/docs/phaser/concepts/gameobjects/dom-element

### C. Rex UI（phaser4-rex-plugins）

- 项目：Rex 的 Phaser 插件集合；仓库有约 1.3k stars、MIT License，2026-12-21 仍有提交。
- 当前 package.json 显示 npm 包 `phaser4-rex-plugins@4.2.0`，开发依赖使用 Phaser 4.3.0。
- 官方文档有 Phaser 4 安装说明和 UI 组件文档，包含 Sizer、GridSizer、ScrollablePanel、Dialog、Buttons、Tabs、Menu 等布局/控件。
- 优点：生态规模和长期使用历史明显高于小型新库；UI 组件覆盖广，且有详细文档与示例。
- 风险：包名仍含 phaser3，但当前已明确为 Phaser 4；必须严格使用 phaser4-rex-plugins 包和 Phaser 4 文档，不能误用旧 rexUI 插件文件。package manifest 未声明 Phaser peerDependency，集成方式/重复依赖和 4.3 兼容性要实测。功能面大也会增加学习和依赖管理成本。
- 初步判断：列为 P1 重点实测候选，不直接认定为最终选型。

来源：
- https://github.com/rexrainbow/phaser3-rex-notes
- https://github.com/rexrainbow/phaser3-rex-notes/blob/master/package.json
- https://rexrainbow.github.io/phaser3-rex-notes/docs/site/ui-overview/
- https://rexrainbow.github.io/phaser3-rex-notes/docs/site/ui-sizer/
- https://rexrainbow.github.io/phaser3-rex-notes/docs/site/ui-dialog/
- https://rexrainbow.github.io/phaser3-rex-notes/docs/site/ui-tabs/

### D. Phaser PixUI（phaser-pixui）

- 当前版本 0.3.1，MIT License，TypeScript，peerDependency 为 `phaser: ^4.0.0`。
- GitHub 仓库约 43 stars；v0.3.1 发布于 2026-08-16，当前仓库没有开放 issue。
- 提供 CSS 子集布局：box model、padding/margin、边缘锚定、z-index、Flexbox（direction/gap/justifyContent/alignItems/grow/auto margins），以及 Button、Toggle、RadioGroup、Slider、Modal、ScrollArea 等组件。
- 设计方向是无内置皮肤的 headless/composable UI，布局按需解析，深层静态树可压平为 GameObject 列表。
- 自带 Vitest + Playwright 测试脚本，具备视觉测试基础。
- 优点：API 小、接近 CSS 布局心智模型、明确支持 Phaser 4，MIT 许可；适合验证“Canvas 内做 CSS-like 布局”。
- 风险：版本仍为 0.x；最近发布早于 Phaser 4.3.0；是否能满足长文本、复杂弹窗、触控/键盘和动态棋盘布局要实测；像素艺术取向需确认是否适合普通矢量/卡通 UI。
- 初步判断：列为 P1 重点实测候选，与 Rex UI 做同任务对比。

来源：
- https://github.com/skhoroshavin/phaser-pixui
- https://github.com/skhoroshavin/phaser-pixui/releases
- https://github.com/skhoroshavin/phaser-pixui/blob/main/package.json

### E. PhaserJSX（@number10/jsx-*）

- 采用 JSX/VDOM/hooks/组件模型，提供 Flexbox 风格布局、30+ 组件和主题能力。
- npm 最新信息显示 `@number10/jsx-phaser@5.2.0`，兼容范围说明 Phaser 3.90 / 4.1+；GitHub 仓库最近提交在 2026-11-01。
- 关键风险：仓库与 npm 包标注 `GPL-3.0-only`。若未来游戏采用闭源商业发行，GPL 许可义务可能不符合预期；不应在没有明确许可审查前将其作为默认依赖。
- 初步判断：记录为技术候选和许可证风险案例；先不纳入可执行 P1 基准，除非确认项目许可策略可接受。
- 另需核对当前 5.2.0 包的模块依赖版本和 Phaser 4.3.0 实际运行能力，不能只依据介绍文章。

来源：
- https://github.com/Michael--/phaserjsx
- https://www.npmjs.com/package/@number10/jsx-phaser
- https://www.npmjs.com/package/@number10/jsx-components

### F. rexUI 与 Phaser 3 旧资料

Rex 项目名称仍保留 phaser3-rex-notes，但当前 package 已切换到 `phaser4-rex-plugins` 并包含 Phaser 4 文档。必须按 npm 包名、文档版本和 API 版本选择，不能因仓库名或历史示例误安装旧的 Phaser 3 rexUI 插件。

## 3. 第一轮候选结论（不是最终选型）

| 路线 | 当前判断 | 下一步 |
|---|---|---|
| Phaser 原生 | 必须作为基线 | 实现同一界面任务，记录布局代码量和维护点 |
| 官方 DOM/CSS | 强候选，适合语义/文本密集 UI | 验证遮挡层级、输入穿透、缩放和多 Scene 限制 |
| Rex UI | 高优先级 Canvas 插件候选 | 在 Phaser 4.3.0 安装并验证 Sizer/Dialog/ScrollablePanel |
| Phaser PixUI | 高优先级 Flexbox 候选 | 安装 v0.3.1，验证 Modal/ScrollArea/Flex 布局 |
| PhaserJSX | 技术候选但许可证风险明显 | 暂不进入基准实验，先完成许可策略判断 |
| 其他旧 UI 插件 | 暂不列入 | 只有明确 Phaser 4 支持和维护证据后再加入 |

## 4. P1 对照任务设计

对所有入选方案使用相同的界面需求和数据：
- 游戏画布中央放置 8×8 棋盘示意区（只要求稳定占位和响应式尺寸，不提前做完整玩法）。
- 顶部 HUD：分数、步数、目标进度、暂停按钮。
- 暂停弹窗：标题、说明、继续/重开/返回按钮。
- 设置页：语言切换（中文/英文）、音量开关、减少动态效果开关。
- 长说明文本：在窄屏弹窗中滚动到底并能操作底部按钮。
- 窄屏/常见手机/平板/桌面视口，运行中 resize 和横竖屏变化。
- 关键控件需有明确状态（normal/pressed/disabled/selected）；至少测试鼠标/触控，键盘可达性单独记录。

比较指标：
1. 完成相同任务所需代码量、布局规则数量和手工坐标计算量。
2. 响应式质量：溢出、遮挡、文字换行、滚动、布局跳变。
3. 输入正确性：弹窗阻断底层棋盘、滚动不误触游戏、按钮命中范围。
4. 视觉一致性：相同数据/视口下截图，人工比较层级、间距、可读性。
5. 可访问性：键盘焦点、语义控件、非颜色状态、文字放大。
6. 生命周期：Scene 切换/重启后事件和 DOM 节点是否泄漏。
7. 性能和依赖：包体增量、帧率、依赖树、许可和维护风险。

## 5. 尚未得出的结论

- 尚不能说 Phaser 原生布局足够或不足。
- 尚不能说 DOM/CSS 是更好的默认 UI 技术。
- 尚不能说 Rex UI 或 PixUI 在本项目中稳定兼容。
- 尚未比较各方案的真实开发效率、截图质量、运行性能和生命周期可靠性。
- P1 必须通过统一任务的运行测试和视觉审查后才能给出推荐。


## P1 实验结果更新（2026-12-25）

首轮可运行对照已覆盖四种方案：Native Phaser、Rex UI、Phaser PixUI、DOM/CSS。实现代码位于 experiments/phaser-lab/src/scenes/。

### 已验证能力

- 四方案都完成基础 HUD、棋盘布局、暂停弹窗、长文本滚动和关闭流程。
- 320×568、390×844、768×1024、1280×800 四种视口均通过启动与 Canvas 尺寸同步测试；截图已归档在 CI artifacts。
- 弹窗打开时点击底层棋盘探针不触发；关闭后点击可触发，验证了输入阻断和恢复。
- DOM/CSS 使用原生 HTML dialog、滚动容器和显式 Tab 焦点约束；Resume 获得焦点，Escape 关闭后焦点返回 Pause。
- 详细实验和截图审查：experiments/phaser-lab/experiments/P1-ui-candidate-smoke.md
- 自动化验证：Run #112 https://github.com/xuxiaozhou03/miniarcade/actions/runs/51800635205

### 当前对照矩阵

| 维度 | Native Phaser | Rex UI | Phaser PixUI | DOM/CSS |
|---|---|---|---|---|
| 布局方式 | 手动坐标与 Container | Sizer / FixWidthSizer | 组件树与布局容器 | CSS Flex/Grid |
| 长文本滚动 | Text.getWrappedText 行窗口，需自研滚动逻辑 | ScrollablePanel、slider、wheel | ScrollArea | overflow:auto |
| 弹窗 | 自建 Container + 遮罩 | Sizer + 遮罩 | Modal | 原生 dialog |
| 输入阻断 | Phaser 遮罩交互 | Phaser 遮罩交互 | PixUI Modal 交互层 | Phaser Scene Input 锁 + dialog top layer |
| DOM 语义/焦点 | 无自动语义 | 无自动语义 | 无自动语义 | 原生语义与焦点管理 |
| 额外 gzip chunk | 约 2.1 KB | 插件约 223.2 KiB + 场景约 2.1 KB | 约 8.6 KB | 约 2.1 KB |

包体测量详情见 Run #88 和实验记录。node_modules 目录占用包含文档、示例和模板，不等于玩家下载体积；Rex UI 包目录约 163.7 MB，但运行时新增 gzip chunk 约 223.2 KiB。Phaser PixUI 包目录约 0.5 MB，场景 chunk gzip 约 8.6 KiB。

### 阶段性判断（非最终架构决定）

- Native Phaser 足以实现当前基础 UI，但布局、滚动、控件状态和可访问性都需要项目自己长期维护。
- Rex UI 提供更完整的控件和滚动机制，适合需要大量 Canvas 内 UI 的项目；应按需导入模块，避免整包无差别使用。
- PixUI 的运行时增量很小，布局表达较清晰，但当前版本仍需自定义 Phaser Text 适配，并继续验证 API 稳定性和长期维护情况。
- DOM/CSS 在文字、滚动、语义和键盘焦点方面最直接；但必须显式协调 DOM 与 Phaser 输入，不能假设覆盖层会自动阻断 Canvas 输入。
- 更可能的方向是按职责混合：游戏棋盘、粒子和空间表现留在 Phaser；菜单、设置、帮助、长文本等 UI 优先评估 DOM/CSS；只有确实需要 Canvas 内 UI 且能证明收益时，再引入 UI 插件。

### 尚未完成

触控拖动和取消边界、不同交互控件的几何/溢出断言、更多布局压力场景、无障碍专项、依赖维护活跃度和代码维护成本仍需继续验证。当前结果只能证明基础能力可实现，不能据此宣布某个方案对所有小游戏都最优。
