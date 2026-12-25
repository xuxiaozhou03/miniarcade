# CI 与 GitHub Pages 发布

## 唯一正式发布方式
GitHub Actions 构建并部署 GitHub Pages。禁止将本地构建目录手动上传作为正式发布流程。

## 工作流
文件：`.github/workflows/pages.yml`
1. 对 `main` 的 push 和 pull request 运行。
2. 安装依赖。
3. 运行 `npm test -- --run`（包含所有核心单元测试和游戏集成测试）。
4. 运行 `npm run build`。
5. 只有测试和构建成功后，才上传 Pages artifact。
6. deploy job 通过 `needs: test-and-build` 等待前置任务成功；PR 只验证，不部署。

测试失败或构建失败时必须阻断部署，不得添加绕过条件。

## Pages 配置
- 仓库 Pages 的 Source 设置为 **GitHub Actions**。
- 当前仓库子路径为 `/miniarcade/`；Vite `base` 与 React Router `basename` 必须匹配。
- 改仓库名或绑定自定义域名时同步调整路径并验证游戏直达路由。
- 部署 job 仅授予所需的 `pages: write` 和 `id-token: write` 权限。

## 状态报告
分别报告代码提交、Actions 检查通过、Pages 部署成功。未读取到对应成功状态时，不得宣称已通过或已上线。
