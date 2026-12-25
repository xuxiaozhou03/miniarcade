# P0 实验记录：Phaser 工程启动与浏览器冒烟

- 实验 ID：P0-SMOKE-01
- 关联需求：T14、T15（基础设施）；为 E01/E02 提供后续运行基础
- Phaser：4.3.0（package.json 精确固定）
- 环境：GitHub Actions ubuntu-latest，Node.js 22，Chromium（Playwright）
- 状态：**技术通过（基础冒烟）**；不代表 UI/布局能力通过

## 研究问题

能否在隔离工程中完成 Phaser 4.3.0 + TypeScript + Vite 的干净依赖安装、生产构建、真实浏览器启动，并保留自动化报告和截图证据？

## 执行内容

CI 工作流依次执行：
1. checkout 仓库；
2. 安装 Node.js 22；
3. `npm install --no-audit --no-fund`；
4. 安装 Playwright Chromium；
5. `npm run build`（TypeScript 检查 + Vite production build）；
6. `npm run test:e2e`（打开页面、检查 ready 状态、检查 Canvas 可见、捕获截图、检查无未处理 page error）；
7. 上传 Playwright 报告和测试结果 artifact。

## 结果

Run #4 成功，所有步骤均为 success，包括依赖安装、Chromium 安装、生产构建、浏览器冒烟测试和 artifact 上传。

- CI run：https://github.com/xuxiaozhou03/miniarcade/actions/runs/51793852141
- Artifact：`phaser-lab-test-evidence`（220,323 bytes，未过期）
- Run #3 也在修正 workflow 后成功：https://github.com/xuxiaozhou03/miniarcade/actions/runs/51793819253

## 边界与后续

- 本记录只证明 P0 最小工程能够在 CI 中安装、构建并启动 Phaser 画布。
- 尚未验证多层 UI、布局约束、长文本、弹窗滚动、安全区、输入命中、移动设备真实触控或人工视觉质量。
- 后续代码加入了 resize listener 生命周期清理、显式全视口 CSS 和更严格的 Canvas 尺寸断言；针对这些增强的最新 CI 运行正在执行，需另行记录结果。
- 当前执行容器无法连接 GitHub/npm，因此没有本地运行记录；CI 是本实验的实际执行环境。
- 目前尚未提交 npm lockfile；在作为长期工程基线前，应补充 lockfile 并改用 `npm ci`，保证依赖树可复现。


## 增强版验证与截图审查（Run #8）

- CI run：https://github.com/xuxiaozhou03/miniarcade/actions/runs/51793945670
- 结果：completed / success；`npm install`、Chromium 安装、生产构建、Playwright 测试、artifact 上传均成功。
- 测试现在会在 390×844 和 1280×800 两个视口分别断言 Canvas 实际像素尺寸，并检查无未处理 page error。
- Artifact：`phaser-lab-test-evidence`，220,532 bytes；包含 mobile/desktop 截图和 Playwright HTML 报告。
- 已人工查看两张截图：画布均填满对应视口，标题/说明保持居中，窄屏与桌面布局没有明显裁切或错位。截图只用于 P0 工程启动与 Canvas resize 冒烟，不评价复杂 UI 设计质量。
- Run #8 的测试代码版本包含 resize listener 的 SHUTDOWN 清理、显式全视口 CSS 和 Canvas 尺寸断言；因此这些基础改动已获得 CI 运行与截图证据。
