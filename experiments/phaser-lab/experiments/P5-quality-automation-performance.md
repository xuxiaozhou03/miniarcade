# P5：质量保障、自动化与性能基线（第一轮）

> 状态：Run #153 第一轮 CI 通过；ChatGPT 对真实截图和指标完成核心审查，发现窄屏提示文字裁切，修复与复验待完成。
> 关联：T11、T14、T15；E11-03、E11-04、E14-01 至 E14-07、E15-02。

## 研究什么

1. 自动化测试是否可重复、失败时是否能定位。
2. 代表性视口是否有可检查的几何约束与截图证据。
3. 是否能在 CI 中采集启动阶段、帧时间和可用的 JS heap 指标。
4. 测试、截图、日志、包体报告是否与 commit 关联并可下载。

## 当前工程基线（实验前盘点）

- CI：GitHub Actions，Node 22，Ubuntu latest。
- 工程门禁：`npm ci`、TypeScript、Vite production build、bundle report、Playwright E2E。
- 浏览器：仅 Chromium；Firefox/WebKit 与真实设备未纳入。
- Playwright：失败保留 trace、失败截图；HTML report 和 test-results 作为 artifact 上传。
- 既有测试覆盖：P1 多 UI 方案及视口、P2 输入/状态、P3 动画/VFX/音频、P4 内容/存档/资源生命周期。
- 包体：已有 raw/gzip chunk 与依赖目录体积报告；尚无明确产品预算。
- 视觉：已有多场景截图，但截图生成和人工审查是不同步骤，不能将截图存在视为视觉通过。

## 第一轮新增实验

`tests/quality-baseline.spec.ts` 对 320×568、390×844、768×1024、1280×800 四个代表性 CSS viewport：

- 验证 Phaser canvas 实际尺寸与视口一致。
- 检查 canvas 边界、页面水平/垂直溢出。
- 保存四张截图，供人工检查布局与裁切。
- 采集 Navigation Timing 的 responseStart、DOMContentLoaded、load。
- 采集 120 个 requestAnimationFrame 间隔，计算平均 FPS 与 P95 frame interval。
- Chromium 支持时采集 JS heap 使用量。
- 将指标作为 `p5-runtime-metrics.json` 附件随 Playwright artifact 上传。

## 指标解释与限制

- 当前数据是 CI Ubuntu + Chromium 的自动化观测值，不等于真实设备性能。
- `responseStart`、DOMContentLoaded、load 是导航时间，不等于 Phaser 首次可交互时间；后续需增加明确的游戏 ready 标记与冷/热启动定义。
- RAF 测量会受 CI runner 负载、headless compositor、虚拟 GPU 影响；只记录，不设硬性 FPS 门槛。
- `performance.memory` 是 Chromium 非标准能力，缺失时不报告；它不是完整 GPU/Canvas/音频内存。
- 几何断言只能检查边界与文档溢出，不能自动判断视觉层级、文字可读性、遮挡语义。
- 截图必须按固定视口和测试状态人工审查；像素 diff 不应替代设计判断。

## 第一轮验收

- [x] 新增 P5 Playwright 测试在 CI 通过（Run #153）。
- [x] 四种视口截图和独立 JSON 指标已上传并可读取。
- [x] ChatGPT 对四张实际截图进行核心视觉审查：320×568 底部提示文字左右裁切；其余三种视口未见明显文字裁切或控件重叠。
- [x] TypeScript、production build、bundle report 与既有 E2E 均通过（Run #153）。
- [ ] 窄屏提示文字修复及文字边界断言通过新 CI，并再次经 ChatGPT 审查。

## 缺口与下一步

1. 增加真实 Phaser ready/first-interactive 标记，分开测冷启动与首次可操作时间。
2. 定义目标设备、目标帧率和产品包体预算后再设性能门槛。
3. 引入 Firefox/WebKit CI 对照，评估浏览器差异。
4. 对 Canvas/WebGL 游戏场景增加对象数/粒子数压力阶梯与长时间内存趋势测试。
5. 建立截图人工审查记录：视口、场景、检查项、结果、缺陷链接。
6. 安排真实 iOS Safari / Android Chrome 设备验证；模拟 viewport 不等于真实设备。
7. 将 P3/P4 未覆盖的后台恢复、真实音频、资源释放压力纳入对应品类的专项计划。

## ChatGPT 核心审查流程

自动化通过不等于该项验收通过。每次关键 CI 运行后必须执行独立的证据审查：

1. 获取本次运行对应 commit 的 artifact、测试报告、失败 trace/截图、运行日志和指标 JSON。
2. ChatGPT 读取实际产物，逐张检查截图，并结合断言、测试结果和指标审查：文字裁切/可读性、对齐、间距、遮挡、层级、状态反馈、视口适配、交互结果与体验一致性。
3. 审查结论按「通过 / 发现问题 / 证据不足 / 需真实设备验证」记录，列出具体视口、场景、证据和缺陷，不以 CI 绿灯或截图已生成代替审查。
4. 发现问题后登记并修复，重新运行自动化，再由 ChatGPT 审查新一轮实际产物；不能沿用旧截图宣布修复通过。
5. 只有自动化门禁通过且 ChatGPT 证据审查通过，才可将该实验标记为验收通过。需要真实设备/人工操作的项目仍单独标注。

## Run #153 证据审查

- CI：通过；TypeScript、production build、bundle report 和 Playwright E2E 均成功。
- Artifact：四张视口截图及独立 `p5-runtime-metrics.json` 可读取。
- 视口：320×568、390×844、768×1024、1280×800；Canvas 与视口尺寸一致，document 无滚动溢出。
- ChatGPT 核心视觉审查：320×568 底部提示文字超出左右边界并被裁切；其余三种视口未见明显裁切或控件重叠。窄屏问题已转为修复项。
- 指标：平均 RAF FPS 约 60.0 / 41.1 / 27.7 / 34.1，P95 帧间隔约 16.8 / 33.4 / 50.1 / 50.0 ms；JS heap 观测约 35.1 MB。数据来自 CI headless Chromium、采样包含 Combo 动画，受调度和仿真影响，不能代表真实设备性能。
- JSON 原始 `browser` 字段为空，修复为明确的 `Chromium` 标识。

## 当前结论

P5 建立了自动化与 ChatGPT 核心审查相结合的第一版证据流程。Run #153 自动化通过，但由于核心审查发现视觉缺陷，P5 当前不能标记为完整通过。跨浏览器、真实设备、受控压力/长稳测试和产品性能预算仍未完成。