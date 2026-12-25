# Phaser 能力与技术方案研究

> 阶段二工作区。研究目标不是背诵 API，而是验证 Phaser 能否高质量实现第一阶段提出的体验和表现需求，以及应该如何组合周边生态。

## 研究计划与记录

- [第二阶段研究总计划](../phase-two-research-plan.md)
- [实验覆盖矩阵：T01–T16、P01–P21 与体验指南映射](experiment-coverage-matrix.md)
- [P0：Phaser 版本与官方生态基线](p0-phaser-version-and-official-baseline.md)

## 研究输入

必须充分使用第一阶段的三类成果：

- `../game-design/technical-needs.md`：T01–T16 技术能力需求。
- `../game-design/patterns.md`：P01–P21 成熟设计模式。
- `../game-design/experience-guidelines.md`：核心循环、教学、输入、UI、反馈、动画音频、多设备、无障碍和完整流程检查。

实验场景和验收要求以 [experiment-coverage-matrix.md](experiment-coverage-matrix.md) 为准。矩阵中的“已规划”不代表已运行或通过。

## 重点能力域

- 引擎结构：Game、Scene、GameObject、Display List、Camera、渲染循环。
- UI 与布局：容器、对齐、锚点、尺寸约束、Grid/Sizer、文本、滚动、动态内容和响应式。
- 输入：触控、鼠标、键盘、拖拽、手势、命中区域和输入优先级。
- 表现：Tween、Animation、粒子、遮罩、Shader、转场和屏幕效果。
- 音频与资源：音频管理、字体、图像、图集、加载进度、缓存和生命周期。
- 工程组织：TypeScript、状态管理、事件、数据驱动、模块边界和场景组织。
- 适配与质量：多视口、横竖屏、安全区、性能、内存、调试、构建和发布。

## 方案比较原则

不预设单一技术答案。针对真实任务比较 Phaser 原生实现、成熟插件/库、DOM/CSS 和混合方案；只在存在实际选择不确定性时做对照。重点验证布局/UI，不先验认定 Phaser 布局弱，也不先验认定 DOM/CSS 是最佳方案。

## 每项关键研究尽量产出

- 可运行 Demo 和可复现步骤。
- 关键场景截图或录屏。
- 不同视口、方向和输入方式的验证结果。
- 自动化检查、日志和性能数据。
- 实现复杂度、性能、维护性、兼容性和限制。
- 对比结论及适用边界。

## 当前状态

第一阶段已于 2026-12-25 经用户确认通过。第二阶段矩阵已建立，全部实验仍待实施；先完成 P0 工程与证据基础，再优先推进 P1 UI、布局与响应式。
