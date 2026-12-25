# CI 与 GitHub Pages 发布

正式发布由 `.github/workflows/pages.yml` 执行。对 main 的 push、pull request 和手动触发运行检查：安装依赖、运行 `npm test -- --run`、运行 `npm run build`。只有非 PR 且测试与构建成功时上传 Pages artifact 并部署。Vite base 为 `/miniarcade/`，页面链接使用相对路径以兼容 GitHub Pages 子路径。Pages Source 使用 GitHub Actions。分别报告提交、Actions 检查和部署状态；未确认成功不得声称已上线。