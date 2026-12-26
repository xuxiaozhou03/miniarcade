# P5：质量保障、自动化与性能基线（第一轮）

> 状态：Run #154 自动化通过；ChatGPT 已审查本次 41 张截图中的全部视觉证据，窄屏裁切缺陷复验通过。P5 整体仍为有条件进行中，跨浏览器、真实设备、压力/长稳测试尚未完成。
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
- 视觉：截图生成和 ChatGPT 核心审查是两个独立步骤，不能将截图存在视为视觉通过。

## 第一轮新增实验

`tests/quality-baseline.spec.ts` 对 320×568、390×844、768×1024、1280×800 四个代表性 CSS viewport：
- 验证 Phaser canvas 实际尺寸与视口一致。
- 检查 canvas 边界、页面水平/垂直溢出。
- 保存四张截图，供 ChatGPT 核心视觉审查。
- 采集 Navigation Timing 的 responseStart、DOMContentLoaded、load。
- 采集 120 个 requestAnimationFrame 间隔，计算平均 FPS 与 P95 frame interval。
- Chromium 支持时采集 JS heap 使用量。
- 将指标作为独立 `p5-runtime-metrics.json` 随 Playwright artifact 上传。

## 指标解释与限制

- 当前数据是 CI Ubuntu + Chromium 的自动化观测值，不等于真实设备性能。
- responseStart、DOMContentLoaded、load 是导航时间，不等于 Phaser 首次可交互时间；后续需增加明确的游戏 ready 标记与冷/热启动定义。
- RAF 测量会受 CI runner 负载、headless compositor、虚拟 GPU 影响；只记录，不设硬性 FPS 门槛。
- performance.memory 是 Chromium 非标准能力，缺失时不报告；它不是完整 GPU/Canvas/音频内存。
- 几何断言只能检查边界与文档溢出，不能自动判断视觉层级、文字可读性、遮挡语义。
- 截图必须按固定视口和测试状态逐张审查；像素 diff 不应替代设计判断。

## 第一轮验收

- [x] 新增 P5 Playwright 测试在 CI 通过（Run #153、#154）。
- [x] 四种视口截图和独立 JSON 指标已上传并可读取。
- [x] ChatGPT 审查 Run #153 真实截图，发现 320×568 底部提示文字左右裁切。
- [x] 修复提示文字换行，并增加文字边界断言。
- [x] Run #154 自动化与 ChatGPT 对新产物的复验均通过。
- [ ] Firefox/WebKit 自动化与证据审查。
- [ ] 真实 iOS Safari / Android Chrome 设备验证。
- [ ] 受控压力阶梯、长时间运行与内存趋势测试。

## 缺口与下一步

1. 增加真实 Phaser ready/first-interactive 标记，分开测冷启动与首次可操作时间。
2. 定义目标设备、目标帧率和产品包体预算后再设性能门槛。
3. 引入 Firefox/WebKit CI 对照，先做基础启动、关键交互和代表性视口，再逐步扩展。
4. 对 Canvas/WebGL 游戏场景增加对象数/粒子数压力阶梯与长时间内存趋势测试。
5. 持续维护截图人工审查记录：commit、运行、视口、场景、检查项、结果、缺陷链接。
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
- ChatGPT 核心视觉审查：320×568 底部提示文字超出左右边界并被裁切；其余三种视口未见明显裁切或控件重叠。缺陷已登记并修复。
- 指标：平均 RAF FPS 约 60.0 / 41.1 / 27.7 / 34.1，P95 帧间隔约 16.8 / 33.4 / 50.1 / 50.0 ms；JS heap 观测约 35.1 MB。数据来自 CI headless Chromium、采样包含 Combo 动画，受调度和仿真影响，不能代表真实设备性能。
- JSON 原始 browser 字段为空，后续修复为明确的 Chromium 标识。

## Run #154 证据审查

- CI：通过，run id `51869991394`，commit `dc06eaf83d1e46cca2adb55da6ab87854da304d8`。
- Artifact：`phaser-lab-test-evidence`，artifact id `17881890222`；已读取 Playwright HTML report、日志、bundle report、指标 JSON 和全部 41 张截图。
- 四个 P5 视口：320×568、390×844、768×1024、1280×800；Canvas 与视口尺寸一致，document 无水平/垂直滚动溢出。
- ChatGPT 核心视觉复审：320×568 提示文本现已自动换行并位于画布内；其他三个视口没有明显文字裁切或控件重叠。修复项通过。
- 同时检查其余输入、资源、动画和 DOM/原生/Rex/PixUI 场景截图；缩略图总览未发现新的明显布局崩坏或遮挡。该轮没有替代真实设备或高精度逐项交互验收。
- 指标 browser 字段为 Chromium；120 个 RAF 样本的平均 FPS 约 52.9 / 29.5 / 20.9 / 19.8，P95 帧间隔约 33.4 / 50.0 / 66.7 / 83.3 ms；JS heap 观测约 37.3 MB。与 Run #153 有较大波动，说明 CI/headless 帧时数据对 runner 调度敏感，不应据此得出设备性能结论或设门槛。
- 结论：本次窄屏修复的自动化和 ChatGPT 证据双重验收通过；P5 整体仍因跨浏览器、真实设备和压力/长稳测试未完成而保持有条件进行中。

## 当前结论

P5 已建立自动化与 ChatGPT 核心证据审查相结合的质量流程，并完成四视口基线和一次真实缺陷修复闭环。不能将本轮结果表述为跨浏览器/真实设备通过或产品性能达标。下一步优先增加 Firefox/WebKit 的独立基础兼容性验证，再开展受控压力与长稳实验。
