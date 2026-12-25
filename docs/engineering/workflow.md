# 代码质量与协作流程

- 保持 TypeScript strict 检查通过，避免不必要的抽象和跨游戏依赖。
- 每款游戏拥有独立 HTML 页面、入口和 Phaser.Game 实例。
- 游戏规则与状态转换保持纯 TypeScript、可独立测试。
- 变更后运行 `npm test` 与 `npm run build`。
- GitHub Actions 是 Pages 唯一正式发布流程；不得绕过测试门禁。
- 提交说明应准确描述改动，不得虚报测试或部署结果。