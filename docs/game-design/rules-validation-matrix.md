# 中英消消乐规则验证矩阵

> Phase 3.3；状态随自动化测试迭代更新。本文区分“已编写用例”和“已在 CI 实际通过”，不得混写。

## 覆盖矩阵

| 规则/风险 | 预期行为 | 自动化证据 | 当前状态 |
|---|---|---|---|
| 语义身份 | 中英显示不同但 conceptId 相同，仍可匹配 | mixed-language match test | 已编写，待本轮 CI |
| 非相邻交换 | 拒绝且不修改棋盘 | adjacency + invalid swap tests（含跨行边缘） | 已编写，待本轮 CI |
| 无匹配交换 | 回退原棋盘、不扣步数（步数由状态层处理） | invalid swap + session no-op tests | 已编写，待本轮 CI |
| 合法交换 | 交换后形成 3+ 匹配 | legal swap test | 已编写，待 CI |
| 横向匹配 | 连续 3+ 匹配 | horizontal run test | 已编写，待 CI |
| 纵向匹配 | 连续 3+ 匹配 | vertical run test | 已编写，待 CI |
| 四连/五连 | 整段消除 | four-cell and five-cell run tests | 已编写，待本轮 CI |
| T/L 交叉 | 多个匹配组坐标并集去重 | overlap test | 已编写，待 CI |
| 空格断线 | null 中断连续匹配 | gap-break test | 已编写，待 CI |
| 初始棋盘 | 无立即匹配且至少一个合法步 | seeded board test | 已编写，待 CI |
| 随机可复现 | 同 seed 产生相同棋盘/随机序列 | deterministic tests | 已编写，待 CI |
| 重力与补位 | 棋子下落、空格补齐 | real match resolution test | 已编写，待 CI |
| 连锁 | 补位后再次匹配并继续结算 | seeded multi-cascade fixture | 已编写，待 CI |
| 死局 | 检测无合法步并洗牌，保留棋子实例 | deterministic reshuffle test | 已实现，待 CI |
| 连锁上限 | 防止无限结算 | cascade guard; capped score bonus test | 已编写，待本轮 CI |
| 词汇数据 | conceptId 唯一，中英词面非空 | vocabulary validator | 已编写，待本轮 CI |

| 单局状态机 | 合法交换扣步、目标计数、胜负优先级、暂停/恢复/重开 | session unit tests | 已编写，待本轮 CI |\n| 计分边界 | 每档 +25% 连锁乘数，最多叠加 3 档 | capped cascade multiplier test | 已编写，待本轮 CI |\n| 配置边界 | 非法步数/目标配置拒绝创建单局 | session config validation tests | 已编写，待本轮 CI |\n\n## 当前实现边界

- 规则模块位于 `experiments/phaser-lab/src/game/`，不依赖 Phaser。
- 匹配只依据 `conceptId`，不依据显示文字、语言或图标。
- 棋盘用一维数组按行优先存储，宽度作为显式参数；默认 8×8。
- `findMatches` 返回横/纵匹配组；`matchedIndices` 负责去重。
- `trySwap` 返回合法性、候选棋盘和匹配组，不在模块内部扣步数。
- `resolveCascades` 处理消除、重力、补位和自动连锁；`session.ts` 负责合法交换扣步、目标计数、分数、胜负优先级和暂停/恢复。
- 初始棋盘使用 seeded RNG，构建时排除即时三连并验证至少一个合法步。
- 死局洗牌使用 seeded Fisher-Yates，保留棋子实例与词面语言，直到同时满足无即时匹配和至少一个合法步。

## 后续必须补齐

1. 用确定性 fixture 覆盖空格断线、五连、T/L、同时多条线、边缘交换。
2. 增加显式死局检测与洗牌函数，并证明洗牌后无初始匹配且至少存在合法步。
3. 为连锁构造固定补位序列，验证至少两轮连锁及计数。
4. 验证目标计数、步数扣减、胜负优先级与暂停输入门禁。
5. 在 Phaser 场景接入前，确保规则层不持有显示对象或 Scene 引用。

## 运行方式

在 `experiments/phaser-lab` 执行：

```bash
npm run test:rules
npm run check:types
npm run test:e2e
```

CI 使用 Node 22 执行规则测试，并上传 Playwright 截图、报告、trace 和构建诊断。自动化成功后还必须由 ChatGPT 审查本次 commit 的实际证据。
