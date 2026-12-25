# P0 初步研究：Phaser 版本与官方生态基线

> 研究日期：2026-12-25
> 状态：官方资料与版本基线初查完成；本地工程环境与运行验证仍待完成。
> 关联需求：T01、T02、T05、T06、T07、T11、T12、T14、T15。

## 1. 研究目标

建立当前 Phaser 技术事实基线，避免后续研究混用 Phaser 3/4 文档、旧 API 和过时教程；确认官方文档、模板、示例与 AI Skills 的入口。

## 2. 当前版本判断

截至研究日期，Phaser 官方下载页列出的最新 Phaser 4 版本为 **4.3.0 Arrakis**，发布日期为 2026-12-10；Phaser 3 最新版本为 **3.90.0 Tsugumi**，发布日期为 2025-05-23。Phaser 官方历史将 3.90 描述为 Phaser 3 线最后一次发布，并记录 Phaser 4 于 2026-04-10 正式发布。

初步判断：
- 后续新项目应以 Phaser 4.3.0 作为首选研究基线。
- Phaser 3 资料仍可能有概念参考价值，但代码/API 必须核对 Phaser 4 文档。
- 任何 Demo、依赖、Skill 和技术结论都要明确标注 Phaser 版本。
- 暂不把“采用 Phaser 4.3.0”视为最终产品技术选型；仍需在工程环境、关键能力和目标设备验证后确认。

官方依据：
- Phaser 4 下载与版本列表：https://phaser.io/download/phaser4
- Phaser 3 版本列表：https://phaser.io/download/phaser3
- Phaser 4.3.0 发布说明：https://phaser.io/news/2026/12/phaser-v4-3-0-arrakis-released
- Phaser 4.0 发布说明与重构信息：https://github.com/phaserjs/phaser/releases

## 3. Phaser 4 的关键版本风险

Phaser 4.0 官方发布说明指出，WebGL Renderer 经历了大规模重构：v3 的 Pipeline 系统被新的 Render Node 架构取代；v4.3.0 仍持续增加功能和修复问题。

这意味着：
- 不应复制 Phaser 3 教程中的渲染管线、FX、Mask 等代码后直接假设可用。
- 后续渲染、滤镜、遮罩和特效专题必须以 Phaser 4 对应 API 为准。
- 需要将版本迁移差异作为 Skill 和代码审查的显式检查项。

## 4. 官方文档和工程入口

官方文档已迁移到 Phaser Guide（phaser.io/oss/docs），包含概念指南、API 文档和示例。官方推荐通过 Create Phaser Game CLI 初始化项目：

```bash
npm create @phaserjs/game@latest
```

官方也提供 Vite、Webpack、ESBuild、Rollup、Parcel 等纯 Bundler 模板，其中有 TypeScript 版本；另有 React、Vue、Svelte 等框架模板。

初步建议：
- 第一轮实验优先选择官方纯 Vite + TypeScript 模板，减少 UI 框架变量。
- 这只是实验工程的起点，不代表最终游戏必须使用 Vite，也不代表 DOM/CSS 应参与游戏 UI。
- 后续需记录 Node/npm 版本、Phaser 版本、构建配置、运行方式和浏览器环境。

官方依据：
- 安装指南：https://phaser.io/oss/docs/phaser/getting-started/installation
- 项目模板：https://phaser.io/oss/docs/phaser/getting-started/project-templates

## 5. 引擎概念初步地图

### Game 与 Scene

Scene 是独立的游戏世界，拥有自己的 Game Objects、Display List、Cameras、Input、Tweens、Timers 等系统。Game 层管理 Renderer、全局 Animation Manager 和 Cache 等跨 Scene 资源。

研究启发：
- 后续应分别验证“多 Scene 分层”和“单 Scene 多层 UI”两类组织方式。
- 不要仅凭 Scene 名称或传统架构习惯决定界面分层；应结合状态、输入优先级、转场和生命周期比较。

参考：https://phaser.io/oss/docs/phaser/concepts/scenes

### Display List 与 Camera

每个 Scene 有自己的 Display List，负责 Game Object 的渲染顺序；对象的显示层级也会影响输入优先级。Scene 默认有 Camera，可增加额外 Camera，用于 HUD、分屏或小地图等场景。

研究启发：
- 分层不仅是视觉排序，也与输入命中和交互优先级有关。
- HUD 是否使用独立 Camera、独立 Scene 或同一坐标空间，需要在 UI 专题中做真实任务比较。

参考：
- https://phaser.io/oss/docs/phaser/concepts/gameobjects/display-list
- https://phaser.io/oss/docs/phaser/concepts/cameras

### Scale Manager

官方 Scale Manager 负责 Canvas 尺寸、父容器适配、全屏和屏幕方向。官方提供 NONE、FIT、ENVELOP、WIDTH_CONTROLS_HEIGHT、HEIGHT_CONTROLS_WIDTH、EXPAND 等缩放模式，并提供 RESIZE、ORIENTATION_CHANGE 等事件。

这说明 Phaser 并非完全没有布局/适配相关能力；但 Scale Manager 主要处理游戏 Canvas 的尺寸与缩放，不应据此推断它已经覆盖复杂 UI 的约束布局、内容流、长文本滚动或安全区排版。

研究启发：
- 将“Canvas 适配”和“游戏 UI 内部布局”拆成两个不同问题。
- UI 专题必须覆盖动态文本、弹窗、HUD、横竖屏重排、不同宽高比和安全区。
- 需要在真实视口矩阵中观察 FIT/RESIZE/EXPAND 等策略的效果和边界。

参考：
- https://phaser.io/oss/docs/phaser/concepts/scale-manager
- https://phaser.io/oss/docs/api-documentation/namespace/scale-events

## 6. 官方 Phaser Skills：重要新发现

Phaser 官方在 4.3.0 发布时同步推出 33 个 Phaser Agent Skills，覆盖 Scenes、Tweens、Tilemaps、World3D 等模块。官方说明：
- Skill 有 `metadata.phaser-version`，明确对应 Phaser 版本。
- 可通过 `npx skills add phaser.io` 安装。
- 可通过版本化地址获取指定版本，例如 `npx skills add https://phaser.io/skills/v4.3.0`。
- Skill 随 Phaser npm 包发布，可在 `node_modules/phaser/skills/` 中找到。
- 官方建议从 `phaser4-core` 开始，其中包含 Phaser 4 通用规则、已移除的 v3 API 提醒和其他 Skill 的路由说明。

初步建议：
1. 不从零编写 Phaser 基础 Skill；先读取并评估官方 v4.3.0 Skills。
2. 将官方 Skill 版本与项目依赖版本锁定，避免 Agent 使用不匹配版本的 API。
3. 在真实任务中检查官方 Skill 能否减少错误、提高正确率；不能仅因官方发布就认定其适合当前工作流。
4. 只有官方 Skill 未覆盖项目约束时，才增加项目级补充规则。

官方依据：
- 官方 Skills 仓库：https://github.com/phaserjs/skills
- Phaser 4.3.0 发布说明：https://phaser.io/news/2026/12/phaser-v4-3-0-arrakis-released
- Phaser 源码仓库说明：https://github.com/phaserjs/phaser

## 7. 当前结论与尚未验证项

已确认：
- Phaser 4.3.0 是当前版本基线候选，Phaser 3.90.0 是旧主线的最后版本。
- Phaser 4 的渲染架构与 v3 有重要差异，教程/API 必须版本化。
- 官方有 TypeScript 项目模板和初始化 CLI。
- Scene、Display List、Camera、Scale Manager 是后续架构和 UI 研究的重要基础。
- 官方已有版本化 Phaser Agent Skills，值得优先评估。

尚未确认：
- 官方 CLI 当前生成的项目结构、脚本、依赖和默认版本。
- 当前仓库是否已有游戏工程、实际构建工具和 Phaser 依赖（本轮尝试读取根目录 package.json 未找到，需进一步确认仓库结构）。
- Phaser 4.3.0 在目标浏览器/移动设备上的实际表现。
- Phaser 原生 UI/布局与 DOM/CSS/第三方布局库的质量和维护成本差异。
- 官方 Skills 在当前代理和实际编码任务中的效果。

## 8. 下一步

1. 检查仓库结构，明确文档仓库与游戏工程的关系。
2. 建立独立的 Phaser 4.3.0 + TypeScript + Vite 实验工程（先确认仓库目录策略，不覆盖现有内容）。
3. 运行官方 CLI 模板，记录依赖树、脚本、构建与启动结果。
4. 读取并评估官方 Phaser 4.3.0 Skills，特别是 phaser4-core、scenes、display-list、cameras、scale-manager、game-objects、text 等相关 Skill。
5. 进入 P1：通过具体界面任务比较 Phaser 原生、UI 库、DOM/CSS 与混合方案。


## 9. 仓库结构复核与实验工程启动（2026-12-25 补充）

### 仓库结构

通过 GitHub 仓库根目录 API 复核，根目录目前只有 `README.md` 与 `docs/`，没有根目录 `package.json` 或现有游戏工程。由此确定在 `experiments/phaser-lab/` 建立隔离实验工程，不触碰既有项目入口。

### 官方 CLI 与 Skills 资料复核

进一步核实官方资料后，补充确认：
- Create Phaser Game 是交互式 CLI，可选择官方模板和 Demo；支持多种框架/构建器组合，并提供 JavaScript/TypeScript 选项。官方建议初学者优先选择 Web Bundler + Vite。
- 官方 Phaser 4.3.0 Skills 共 33 项，版本元数据与 Phaser 4.3.0 对齐；从 `phaser4-core` 开始，再由其路由到相关专项 Skill。
- 与本阶段相关的官方 Skills 至少包括：`game-setup-and-config`、`scale-and-responsive`、`scenes`、`loading-assets`、`text-and-bitmaptext`、`groups-and-containers`、`tweens`、`time-and-timers`、`cameras`、`input-keyboard-mouse-touch`、`audio-and-sound`、`data-manager`、`events-system`。
- 官方仓库还声明其 Skill 测试会检查 frontmatter、链接，以及引用的工厂、Loader 方法和事件名称是否存在于 Phaser 源码。这是有价值的质量机制，但不代表 Skill 已在本项目代理工作流中实证有效。

### 已提交的实验工程骨架

新增 `experiments/phaser-lab/`，包含：
- Phaser 4.3.0 精确版本依赖；
- TypeScript + Vite 最小启动场景；
- Playwright 浏览器冒烟测试，覆盖窄屏和桌面视口；
- GitHub Actions 构建/测试工作流，并上传测试报告与截图证据；
- 独立 README，明确当前仅为 P0 工程冒烟测试，不等同于 E01/E02 通过。

本次通过 GitHub 文件 API 提交，未在当前执行环境本地运行 Node 安装或浏览器测试。当前容器无法解析 GitHub 主机名，无法从本地克隆仓库或下载 npm 依赖；因此不能把工程骨架描述为本地构建通过。GitHub Actions 已被触发，等待 CI 给出真实构建和浏览器测试结果。

### 状态修正

- 仓库结构检查：已完成。
- 隔离工程骨架：已提交。
- 本地安装/构建/浏览器运行：未执行（当前环境网络限制）。
- CI 构建/浏览器运行：已触发，待结果。
- Phaser UI/布局能力：未验证；进入 P1 后按 E01/E02 做任务驱动对照。


### 对官方 Skills 的第一轮静态审查

已直接阅读 Phaser 4.3.0 的 `phaser4-core`、`scale-and-responsive` 与 `scenes` 三项官方 Skill（版本元数据均为 4.3.0），发现这些内容不只是 API 目录，还包含会直接影响工程正确性的版本陷阱和生命周期约束：

- Phaser 4 已移除/替换多项 Phaser 3 API；例如 v3 Pipeline/FX/BitmapMask 等不能照搬。必须以 v4 API 为准。
- `Phaser.AUTO` 在 v4.3.0 可能回退到 Canvas；部分滤镜、光照、Stencil、Shader、World3D 等能力只在 WebGL 下有效，不能把 WebGL 专属能力当成无条件可用。
- Scale Manager 的 `FIT`、`RESIZE`、`EXPAND` 等模式行为不同；`FIT` 保持逻辑游戏尺寸并缩放画布，`RESIZE` 改变游戏尺寸，`EXPAND` 扩展一侧逻辑尺寸。它们不是可互换的“响应式布局方案”。
- Scale Manager 属于 Game 级对象；Scene 注册的 resize listener 不会因 Scene 自动停止而自动移除，必须在 `SHUTDOWN` 清理，否则 Scene 重启会累积监听器。
- Scene 的 `SHUTDOWN` 与 `DESTROY` 不同；会在 Scene 停止/重启时发生的清理应挂在 SHUTDOWN。启动、暂停、恢复、唤醒和传参也有明确语义，不能靠猜测。
- 官方 Skill 的核心价值之一，是把版本陷阱和生命周期陷阱前置到编码过程；但目前只有静态审查，尚未完成“有 Skill/无 Skill”的受控任务对比。

因此已调整实验骨架中的 resize 监听器：在 Scene 的 SHUTDOWN 时显式移除监听并清理引用。该改动是对官方 Skill 规则的直接应用，不是 Phaser UI 能力已通过的证据。

参考：
- https://github.com/phaserjs/phaser/blob/master/skills/phaser4-core/SKILL.md
- https://github.com/phaserjs/phaser/blob/master/skills/scale-and-responsive/SKILL.md
- https://github.com/phaserjs/phaser/blob/master/skills/scenes/SKILL.md


### CI 首次运行结果更新（2026-12-25）

- GitHub Actions Run #3 与 Run #4 已成功；依赖安装、Chromium 安装、TypeScript/Vite 生产构建、Playwright 浏览器冒烟测试和证据 artifact 上传均通过。
- Run #4 artifact：`phaser-lab-test-evidence`，220,323 bytes。实验记录见 `experiments/phaser-lab/experiments/P0-smoke.md`。
- 这只证明最小 Phaser 工程能在 CI 环境安装、构建和启动；不代表 UI/布局能力已经通过。
- 随后补充了显式全视口 CSS、Canvas 尺寸随视口变化断言，以及 Scene SHUTDOWN 时移除 Scale Manager resize listener。上述增强版本的 CI 运行仍在排队/执行中，需以最新 run 的最终结果为准。
- 工程尚未提交 npm lockfile；当前 `npm install` 成功不能替代依赖树锁定。进入持续实验前应取得并提交 lockfile，再切换为 `npm ci`。


### 增强版 viewport 自动化与人工截图审查（Run #8）

- Run #8 已完成并成功：https://github.com/xuxiaozhou03/miniarcade/actions/runs/51793945670
- 自动化在 390×844 与 1280×800 视口下检查 Canvas 实际尺寸，验证 resize 行为和无未处理页面异常。
- 已从 CI artifact 取回 mobile/desktop 两张截图并人工检查：Canvas 占满目标视口，中心内容位置正确，无明显裁切/错位。
- 这只构成 Scale Manager RESIZE 模式与基础画布容器的烟雾证据，不可外推为复杂游戏 UI 布局能力；E01/E02 仍待实施。
- 实验记录：`experiments/phaser-lab/experiments/P0-smoke.md`。


### 依赖锁定收尾（2026-12-25）

- 从成功的 CI 安装结果中生成并提交 `experiments/phaser-lab/package-lock.json`（lockfileVersion 3，约 46.7 KB）。
- GitHub Actions 已从 `npm install` 切换为 `npm ci`，并启用基于该 lockfile 的 npm cache。
- workflow 权限恢复为 `contents: read`，移除一次性自动提交步骤。
- P0 工程基础设施现已具备版本固定、锁文件和可重复安装的路径；后续 CI 仍需持续通过。
