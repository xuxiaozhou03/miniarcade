# P4：内容、资源与进度管理实验报告

> 状态：第一轮基础能力通过；Run #51890050038 的完整跨浏览器回归中，资源/存档场景在 Chromium、Firefox、WebKit 均通过；真实设备、后台恢复与压力边界仍未验证。
> 环境：Phaser 4.3.0、TypeScript、Vite、Playwright、CI Chromium。
> 最新证据：Run #150，commit `e88f6700c407d2ca6b12b5b1ee2554561aa4fa15`。

## 研究什么

验证 T09（数据驱动内容与校验）、T10（进度与存档）、T11（资源加载生命周期）的基础技术路径，并检查 P03/P07/P08/P09/P10/P11/P17/P21 对应的内容可恢复、状态可靠和异常可理解要求。

## 得到什么

### 通过的能力

- **数据驱动关卡**：JSON 关卡配置加载；字段、维度、tile 数量及字符串等约束校验；无效配置不会进入正常渲染流程。
- **资源加载**：JSON/SVG 资源加载，进度、文件错误和资源状态可观察；缺失可选资源时保留有效关卡数据并报告 partial。
- **失败重试**：同一资源首次请求失败、再次请求成功后，资源状态恢复为 loaded，错误计数归零。
- **重复加载**：同一关卡连续加载两次可正常完成；避免重复并发启动 Loader。
- **Scene 生命周期**：Scene shutdown 时移除资源加载监听器并复位加载标志；restart 后可以重新加载资源，状态正确。
- **存档**：v2 存档保存/恢复、v1→v2 迁移、清除持久化数据。
- **异常区分**：损坏 JSON/不符合 schema 归类为 corrupted；Storage 读写失败及迁移写回失败归类为 unavailable，不误报为数据损坏。

### 自动化证据

| CI | Commit | Playwright | 结果 |
|---|---|---:|---|
| Run #147 | P4 初始实现 | 18/18 | 成功 |
| Run #148 | 存档边界补充 | 23/23 | 成功 |
| Run #149 | 重复加载/失败重试 | 25/25（该轮全套） | 成功 |
| Run #150 | Scene shutdown/restart | 26/26 | 成功 |

Run #150 同时通过：
- npm ci
- Chromium 安装
- TypeScript 检查
- Vite production build
- bundle report
- Playwright 26/26
- CI artifact 上传（Artifact ID `17857654488`）

[Run #150 CI 记录](https://github.com/xuxiaozhou03/miniarcade/actions/runs/51811162967)

## 能力选择与缺口

| 能力 | 当前方案 | 结论/边界 |
|---|---|---|
| 关卡数据 | JSON + TypeScript 校验 | 基础规模可用；更复杂 schema 可评估成熟 schema 库 |
| 资源加载 | Phaser Loader | 基础加载/进度/失败/重试/重复加载通过；尚未完成大量资源、并发队列、优先级和释放压力测试 |
| 存档 | localStorage + 版本迁移封装 | 适合小型设置/轻量进度；大体量、事务或跨设备同步需评估 IndexedDB/服务端 |
| 生命周期清理 | Scene shutdown 事件清理 listener | 已有 restart 自动化；仍需扩展后台恢复、异常销毁和跨浏览器运行时检查 |
| 错误分类 | 应用层显式状态 | corrupted 与 unavailable 已区分；尚未设计面向玩家的恢复 UI 和数据修复/备份流程 |

## 未覆盖与风险

- Firefox、WebKit、iOS Safari、Android Chrome 和真实移动设备。
- 浏览器后台/前台、断网恢复、低内存和存储空间耗尽的真实设备行为。
- 资源并发量、优先级、批量加载、缓存释放、长时间运行内存曲线。
- 大型存档、IndexedDB、云存档/冲突解决（若玩法需要）。
- 关卡配置的更丰富 schema、内容热更新和版本兼容策略。
- 当前视觉检查不等于所有设备/视口视觉通过；需纳入 P5 统一视觉回归。

这些属于尚未验证或按产品需要触发的缺口，不应被表述为 Phaser 无法实现。

## 接下来做什么

进入 P5 质量保障、自动化与性能研究：
1. 把现有 Playwright、截图、日志、bundle report 和 CI artifacts 整理成可追溯证据链。
2. 建立多视口截图清单、几何检测和人工视觉审查协议。
3. 定义目标设备/帧率后测启动时间、长帧、内存和资源压力。
4. 增加跨浏览器执行策略；真实设备项目后续根据目标平台安排。
5. 将 P4 未覆盖边界映射到最终能力/缺口总表，不把基础通过扩大解释为全面通过。


## 跨浏览器回归补充（Run #51890050038）

- 资源 JSON/SVG、配置校验、存档保存/恢复/迁移、损坏/不可用分类、资源重试、重复加载与 Scene restart 用例在 Chromium、Firefox、WebKit 全部通过。
- 该次 Run 全套 90/90 Playwright 通过，详情见 [Run #51890050038](https://github.com/xuxiaozhou03/miniarcade/actions/runs/51890050038)。
- 真实 iOS Safari/Android Chrome、后台/前台恢复、低存储/低内存和大批量资源压力仍未覆盖。
