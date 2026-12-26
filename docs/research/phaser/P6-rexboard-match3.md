# P6：RexBoard Match-3 棋盘能力验证

> 状态：RexBoard 第一轮棋盘/匹配基础能力在 Chromium、Firefox、WebKit 技术验证通过；Run #51890050038 的 90/90 全量跨浏览器回归通过，129 张截图完成核心视觉审查。已补充 T/L 形与五连匹配边界。复杂 Match-3 规则和最终选型仍未完成。

## 研究问题

验证 RexBoard 是否能为 Phaser 4.3.0 的 Match-3/棋盘类玩法提供可用的棋盘模型、坐标系统、棋子管理、输入事件和匹配辅助能力；同时确认 API、类型声明、生命周期和布局方面的真实边界。

## 环境与依赖

- Phaser：4.3.0
- Rex 插件包：phaser4-rex-plugins 4.2.0（项目 lockfile 固定）
- 上游项目：rexrainbow/phaser3-rex-notes
- 已固定上游 Skills 来源 commit：a7f6fc8c5ca0e0f325ad896c2cfddd517dcb30a3
- 本实验通过独立实验场景接入 `board-plugin.js`，没有把 RexBoard 引入游戏产品代码。

## 研究内容与结果

| 能力 | 实际验证 | 第一轮结果 |
|---|---|---|
| 棋盘创建 | 创建 8×8 Board，管理 64 个棋子 | 通过 |
| 坐标换算 | tile/world 坐标换算与回读 | 通过 |
| 棋子管理 | addChess、swapChess、gridAlign、chessToTileXYZ | 通过 |
| 匹配检测 | 横向/纵向三连、四连重叠窗口 | 通过 |
| 匹配规则 | wildcard 与连通分组 | 通过 |
| 输入 | setInteractive、tiledown | 通过 |
| 生命周期 | Scene shutdown 时销毁 Match helper，Board 销毁事件可观察 | 通过 |
| 浏览器 | Chromium、Firefox、WebKit | 第一轮 CI 通过 |

## 已发现的 API 和设计边界

1. Match 的运行时方法与 TypeScript 声明并非完全一致；部分运行时存在的方法未在类型声明中暴露。调用前需要检查锁定版本的声明与实现，必要时建立窄范围适配层，不应把整个插件随意转成 any。
2. `anyMatch()` 的返回语义不能按布尔值直觉使用；应以当前锁定版本源码和实测为准。
3. 匹配回调的结果对象可能复用。若需要跨回调保存坐标，必须在回调内部复制。
4. 四连在 match(3) 时会产生两个重叠的三连窗口。游戏规则层必须自行决定窗口合并、棋子去重和消除顺序。
5. 棋子数据交换与 GameObject 的世界坐标对齐是不同层次。交换棋子后，需要明确何时更新棋盘模型、何时对齐显示对象。
6. 插件的 Board/Match 逻辑能力不等于完整 Match-3 玩法系统；消除、补位、连锁、动画时序、死局检测、洗牌、关卡目标和存档仍属于应用规则层或需另行验证。
7. 在锁定版本的运行时源码中，`anyMatch(pattern)` 返回首个匹配结果；未找到时返回 Match 实例自身。已在实验中分别断言命中/未命中两种分支，Skills recipe 已修正为 `result !== matcher`，而不是把返回值直接当布尔值。
8. 通过 3×3 LogicBoard 验证了无效交换不会形成匹配、回滚后两枚棋子仍回到原坐标，以及有效交换能形成三连。该实验只验证模型层，不代表输入动画和完整消除流程已通过。
9. 验证了棋盘同一 x/y 可在 z=0 与 z=1 各自占用棋子；独立 Match helper 可分别从不同 z 层读取符号并匹配。当前 Match helper 的符号缓存按 width×height 组织，不能把多层符号混在同一个 matcher 中；需要按层建立独立 matcher 或自建三维匹配逻辑。

## 自动化与证据

- 最新回归：Run #51890050038（commit `099c71982c7140fb3ea14e4fe6b27b3fad05fd15`），Chromium/Firefox/WebKit 共 90/90 Playwright 测试通过；TypeScript、Vite production build、bundle report 均通过。CI 链接：https://github.com/xuxiaozhou03/miniarcade/actions/runs/51890050038
- 本次 artifact：`phaser-lab-test-evidence`，ID `17890124602`。取回并检查了测试报告、构建日志、指标 JSON 和 129 张 PNG。视觉审查覆盖 RexBoard 8×8 桌面/紧凑视口、P5 四视口、三浏览器输入/音频/动画/资源/UI 候选截图；未发现新的明显裁切、重叠、棋盘偏移或输入状态视觉异常。此结论限于 CI 截图和覆盖视口，不替代真机测试。
- RexBoard 视觉重点：三浏览器 8×8 棋盘均完整显示；320×568 视口下棋盘可见且未越界。P5 320×568、390×844、768×1024、1280×800 的 document scroll 尺寸均与 viewport 一致，未发现页面级横向/纵向溢出。
- P5 跨浏览器 RAF 指标仅为 headless CI 观察值：Chromium 平均约 18.0–46.8 FPS、Firefox 42.7–59.0、WebKit 15.8–54.7；采样数量受 4 秒上限和调度影响。不得将其作为产品设备性能结论或门槛。
- 新增逻辑边界（同一 Run #51890050038）：
  - T 形五格与 L 形五格均由 group helper 正确识别。
  - 横向空格会打断连续匹配。
  - 五连在 match(3) 时产生 3 个重叠窗口，但去重后正好 5 个唯一棋子。
  - 这验证的是匹配辅助层的几何/分组语义，不代表已实现特殊棋子生成或完整消除规则。

- 首轮集成：Run #51886308728，90/90 Playwright 测试通过，包含三个浏览器项目；TypeScript、Vite build、bundle report 通过。
- 修复视觉布局：Run #51886864998，90/90 Playwright 测试通过，包含三个浏览器项目；TypeScript、Vite build、bundle report 通过。
- 交换/消除/补位/连锁：Run #51888610998，90/90 Playwright 测试通过，包含三个浏览器项目；覆盖 anyMatch 命中/未命中返回语义、无效交换拒绝与回滚、有效交换、重叠匹配窗口去重、清除六枚棋子、补入三枚后再次形成级联匹配。
- 多层棋盘：Run #51889307077，90/90 Playwright 测试通过，包含三个浏览器项目；覆盖同一 x/y 的 z=0/z=1 双层占用，以及两个独立 Match helper 分别匹配不同层。
- Run 链接：https://github.com/xuxiaozhou03/miniarcade/actions/runs/51889307077
- 最新 Artifact：phaser-lab-test-evidence（ID 17889291610）。
- 首轮证据人工检查时，发现原测试只断言了由代码计算的布局边界，未验证实际棋盘格中心坐标。截图显示棋盘整体偏左约半个格宽。这是实际视觉缺陷，说明原几何断言不充分。
- 已修复：将 RexBoard grid 的 x/y 从棋盘外边界调整为首格中心，并补充首格/末格 world 坐标断言。修复提交为 `77d3238cc958ecb2e09285afeb15ac6371a87960`。
- 修复版 Run #51886864998：90/90 Playwright 测试通过（Chromium、Firefox、WebKit）；TypeScript、Vite build、bundle report 通过。Artifact ID `17887924176`。
- ChatGPT 审查修复版全部 6 张 RexBoard 截图（3 浏览器 × 390×844 集成视口/320×568 紧凑视口）。棋盘现在水平、垂直居中，8×8 单元完整显示，无明显裁切、重叠或视口越界。视觉结论：通过（仅限这两个自动化视口和本实验棋盘）。

## Skills 资产

已从固定上游 commit vendoring 以下 RexBoard 专项 Skills/参考资料：
- setup/factory
- grids/coordinates
- board/chess
- match/puzzle

目录：`.agents/skills/rexboard/`、`.agents/skills/rexboard-setup-and-factory/`、`.agents/skills/rexboard-grids-and-coordinates/`、`.agents/skills/rexboard-board-and-chess/`、`.agents/skills/rexboard-match-and-puzzle/`

这些资料仅作为上游指导，不等于当前 npm 包的运行时保证。必须结合当前 lockfile、TypeScript declarations、插件源码和实验结果交叉核实。MIT 许可证文件已随 Skills 子集一并纳入仓库。

## 初步选型意见

RexBoard 值得作为 Match-3/棋盘类玩法的候选棋盘模型与坐标/匹配辅助库继续评估。它不能直接替代完整的 Match-3 规则层，也不能作为 UI 布局系统。当前仅有实验场景验证，不建议未经产品玩法验证就将其作为不可替换的核心架构依赖。

## 未完成项

- 特殊棋子生成/组合触发、障碍/空洞/覆盖层耐久、无合法步与洗牌、hint、snapshot/restore、seeded determinism、目标/步数/得分等完整规则尚未完成。它们属于完整 Match-3 规则引擎选型/应用规则层，不应从 RexBoard 的基础 Match helper 能力推断已经支持。

- 更复杂的棋盘状态与 Match-3 规则边界：消除/补位、特殊格、连锁；当前仅完成模型层有效/无效交换和回滚。
- 拖拽交换完整手势、动画期间输入锁、撤销/回滚和非法交换边界。
- 障碍格/空格、特殊棋子组合、特殊格触发、更多层级/多层同步匹配。当前只验证了两层占用和每层独立 matcher。
- resize/方向切换后棋盘重新布局。
- 大棋盘/高频匹配压力和内存/帧时分析。
- Phaser 4.3.0 与未来 Phaser/Rex 插件版本兼容矩阵。
- Skills 有/无对照、维护性和许可证的完整生态评估。

## 下一步

1. 结束 RexBoard 基础能力扩展，不再继续堆叠低价值 Match helper 单测；当前边界已足以判定它是低层棋盘/匹配辅助，而不是完整 Match-3 引擎。
2. 若不引入付费 Pro pack，下一步只需建立一份纯 TypeScript 规则层最小验收清单，作为 Phase 3 玩法开发时的规则质量门槛；不要在 Phase 2 把完整 Match-3 产品做出来。
3. Phaser AE Match-3 是否安装属于用户授权/成本选择，不作为 Phase 2 无条件完成门槛；未获授权时保留为商业候选并明确未验证。
4. 将结论映射回 E02、E03、E09、E12、E14、E15 与 P01/P02/P05/P06/P14/P20。
