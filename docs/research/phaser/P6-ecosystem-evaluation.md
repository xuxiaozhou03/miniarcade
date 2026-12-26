# P6：Phaser Skills 与 Match-3 生态候选评估

> 状态：Phaser/Rex Skills 和 RexBoard 完成第一轮研究与三浏览器基础验证；Run #51890050038 的 90/90 跨浏览器回归通过。Phaser AE Pro Match-3 pack 仍为文档层候选，未安装/运行，不代表已采用。

## 1. 研究问题

- 哪些 Skills 能为 Phaser 4.3.0 项目提供可靠的任务指导？
- RexBoard 到底覆盖棋盘/匹配的哪一层，哪些完整 Match-3 规则仍要自研？
- 是否存在比低层 Board + Match helper 更完整的成熟 Match-3 逻辑方案？
- 方案的许可证、维护性、版本兼容和成本如何影响选型？

## 2. Skills 评估

### Phaser 官方 Agent Skills

仓库内已固定 Phaser 4.3.0 Skills。结构特点：
- `phaser4-core` 是入口，规定所有 Phaser 4 工作先读核心规则，再按任务加载专门 Skill。
- 专门 Skill 覆盖 Scale、Scene、Input、Audio、Tween、Assets、Camera 等。
- 内容带 `phaser-version: 4.3.0`，引用引擎源文件、类型声明和迁移资料。
- 具有明确的 v3→v4 API 迁移警告、Canvas/WebGL 边界、Scene SHUTDOWN 清理要求。

初步评价：版本约束、任务路由和源码定位能力较强，适合作为 Phaser 项目默认指导。它仍是指导材料，不替代当前安装版本的类型检查、源码核验和自动化实验。

### RexBoard 专项 Skills

已固定上游 commit `a7f6fc8c5ca0e0f325ad896c2cfddd517dcb30a3`，引入 setup/factory、grid/coordinates、board/chess、match/puzzle 四个专题。

本次运行验证发现 upstream Match recipe 对 `anyMatch()` 的返回值使用不够严谨：在当前 `phaser4-rex-plugins@4.2.0` 运行时，匹配成功时返回首个 Match result，未匹配时返回 Match 实例自身。直接将结果当布尔值会把未匹配误判为成功。另有匹配回调结果复用、四连重叠窗口等边界。

已将这些实测边界补充到仓库内 RexBoard Skills。结论：专项 Skills 有价值，但必须固定版本、核对实现并允许项目本地修订，不能原样信任上游 recipe。最新跨浏览器回归还验证了 T/L 五格分组、空格断线和五连重叠窗口去重，说明这些 recipe 可指导起步，但边界仍需测试覆盖。

### Skills 有/无对照：当前状态

尚未完成严格 A/B。已完成的是任务中使用官方 Phaser Skills + RexBoard Skills 后，对照类型声明/运行时源码/测试结果，发现并修正具体误用。下一轮应选同一任务，记录无 Skill 基线与 Skill 指导后的缺陷数、返工次数、实现时间和维护性；不能用“写得更快”作为唯一标准。

## 3. Match-3 生态候选

| 候选 | 已知定位 | 优势 | 代价/风险 | 当前状态 |
|---|---|---|---|---|
| Phaser 原生 + 自研 TypeScript 规则层 | 自己实现棋盘与规则 | 完全控制、无额外插件授权 | 要自行承担交换、匹配、消除、补位、连锁、特殊块、死局、提示、存档等复杂规则 | 尚未建立完整基线 |
| RexBoard + 应用规则层 | 棋盘坐标、棋子管理、Match helper | MIT；可与 Phaser GameObject/Scene 输入直接结合；已验证基础能力 | 不提供完整消除/补位/连锁/关卡目标系统；类型与运行时有差异需适配 | 基础能力三浏览器通过 |
| Phaser AE Match-3 boards（`@phaser-ae/match3`） | 纯逻辑完整 Match-3/Collapse/Chain/merge board | 文档描述包含即时整步解析、步骤 journal、special/combos、obstacles、goals、cascades、legal moves/hint、snapshot/restore、seeded deterministic | Pro pack；访问/使用权限有商业门槛；当前未安装、未检查本地包体和运行时 API | 高价值候选，待授权/安装验证 |

### Phaser AE Match-3 boards：文档层发现

官方页面列出的能力包括：
- 交换、点击分组、路径连线、2×2 旋转、整行/整列移动。
- 四连、L/T/十字/五连特殊块及特殊块组合。
- 以有序步骤 journal 返回 match、specialSpawn、detonate、clear、fall 等结果。
- 障碍物、格子层、覆盖层、spreader、bomb、ingredient、holes/conduits/conveyors/portals/spawners。
- goals、move limits、boosters、findMoves、hint、autoplay、snapshot/restore。
- 纯逻辑、headless、seeded deterministic；展示层由 Phaser GameObject 自行播放步骤。

这与当前 RexBoard 的层级不同：RexBoard 是较低层棋盘/匹配辅助；Phaser AE Match-3 是更完整的游戏规则引擎。若采用 AE pack，应让它成为唯一规则状态源，Phaser 只负责呈现/动画；不要同时让 RexBoard 和 AE pack 各自维护一份可变棋盘状态。

### 商业与许可证约束

Phaser AE 官方定价页当前列出 Pro 为 $20/月，包含所有 Pro expansion packs；Pro Pass 提供 30 天访问，价格标为 8,000 credits。官方说明停止订阅后，已构建的游戏仍可修复和发布，但不能继续使用 Pro packs 做新工作或获取其新版本。官方也说明可商业发布游戏。

因此，在获得用户明确的成本/授权选择之前，只把 Match-3 pack 列为候选，不在仓库中自动添加付费依赖。需要先确认用户是否已有 Phaser Pro/Pro Pass 访问权限；即使有，也必须先把包安装到隔离实验、核对实际包版本和许可，再做功能/性能验证。

## 4. 初步判断

- 若目标是完整 Match-3 且允许 Pro pack：优先验证 Phaser AE Match-3 boards，可能大幅减少自研规则范围。
- 若目标是开源、可控、可脱离 Phaser AE 账户分发：RexBoard 可作为棋盘模型/坐标/基础匹配工具，但完整规则层需要自研或再找独立 MIT/兼容许可实现。
- 若自研规则：建议规则模型使用纯 TypeScript、可 headless 测试、固定 seed；Phaser 只负责显示与动画。RexBoard 是否保留应由它在模型层带来的净收益决定，而不是因为已经接入就强行采用。
- 不建议把 RexBoard + AE Match-3 同时作为同一棋盘的双重状态源。

## 5. 当前收敛结论与下一步

1. RexBoard 基础模型、坐标、交换/回滚、匹配/分组、清除/补位/级联、多层分层 matcher 已有 Chromium/Firefox/WebKit 自动化证据；Run #51890050038 为 90/90。当前已足以确认其定位是低层 Board/Match helper，而非完整 Match-3 引擎。
2. 后续完整 Match-3 规则验收应在 Phase 3 选定玩法后按真实需求裁剪，不在 Phase 2 把特殊块、障碍 HP、提示、洗牌、关卡目标等整个产品规则系统提前实现。
3. Phaser AE Pro Match-3 pack 保留为更完整的商业候选。用户未确认 Pro/Pro Pass 权限或授权前，不安装付费依赖；文档功能清单不得计为实测通过。
4. Skills 有/无对照仍是研究缺口。为避免无限扩展，建议用一个短小、相同验收的任务完成一次控制对照，之后将结论记录为局部证据，不泛化成普遍效率结论。
5. 进入阶段二最终收敛时，把候选方案归为 Phaser 原生、RexBoard + 自研规则、DOM/CSS/混合、付费完整规则引擎，并给出能力缺口、授权/维护成本和 Phase 3 准备建议。
