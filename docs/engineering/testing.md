# 测试策略

- 使用 Vitest 测试纯 TypeScript 游戏规则与状态转换。
- 规则测试覆盖牌组构建、匹配判定、非法输入和边界条件。
- 状态测试覆盖翻牌、匹配、不匹配、延迟解决、完成与重置。
- 核心规则测试不需要启动 Phaser 或访问 DOM。
- `npm test` 执行测试；`npm run build` 执行 TypeScript 检查和多页面生产构建。
- GitHub Actions 必须先通过测试与构建，才允许部署 Pages。