# 贡献指南

[English](./CONTRIBUTING.md) | 简体中文 · [README](./README.zh-CN.md)

## 仓库结构

- `packages/create-intl`：发布到 npm 的 TypeScript 库，提供 ESM、CommonJS 和类型声明。
- `docs`：自定义 Astro + MDX + React 文档站，无文档主题框架。
- `.github/workflows`：持续集成与 GitHub Pages 部署。

## 本地开发

使用 Node.js 24 与 pnpm 10.30.3。

```bash
pnpm install
pnpm dev
```

文档地址：`http://localhost:4321/create-intl/`。文档通过 workspace 引用库的构建产物。修改库时，另开终端运行 `pnpm --filter create-intl exec tsup --watch`。

```bash
pnpm typecheck      # 库与文档类型检查
pnpm bench          # 测量构建产物，取 7 轮吞吐量中位数（请在同一机器、同一 Node 版本下比较）
pnpm test:coverage  # 单元、React 集成测试及 80% 覆盖率门槛
pnpm build         # 先构建库，再构建静态文档
pnpm build:unminified  # 先构建库，再将未压缩的 HTML、JS 和 CSS 输出到 docs/dist-unminified/
pnpm pack:check    # 打包文件检查、ESM/CJS/SSR 与消费者类型测试
pnpm --filter @create-intl/docs exec playwright install chromium
pnpm test:e2e      # 桌面与移动端浏览器测试（先执行 build）
```

如使用本机 Chrome，可设置 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` 为其可执行文件路径。

## 文档内容

在 `docs/src/content/docs/` 添加 MDX 文件，在 `docs/src/config/navigation.ts` 调整导航。交互示例放在 `docs/src/components/demos/`，通过 `import ... from 'create-intl'` 使用公开 API。

设计约定见 [.impeccable.md](.impeccable.md)。全站色彩、字体和间距样式位于 `docs/src/styles/`。

## 提交与检查

提交 PR 时，请说明改动原因和验证结果。修复缺陷时，请附上回归测试。

更新 PR 会取消同一 PR 的旧 CI 任务。套餐支持分支规则后，在 Settings → Rules → Rulesets 为 `main` 创建并启用规则，要求通过 PR 合并，并将 GitHub Actions 的 `verify` 设为必需检查。

## GitHub Pages

1. 在仓库 **Settings → Pages → Build and deployment** 中选择 **GitHub Actions**。
2. PR 和 main 的 CI 提供 `docs-preview` 下载。npm 稳定版发布成功后，**Deploy Documentation** 自动更新官网。纯文档修正可在 main 通过 CI 后手动部署，要求与 npm latest 标签相比只有 `docs/` 内的差异。
3. 默认站点路径为 `https://monjer.github.io/create-intl/`；部署流程从 Pages 配置读取域名和子路径。

本地默认使用 `/create-intl` 子路径。自定义域名或根目录部署时，可通过 `SITE_URL` 与 `BASE_PATH=/` 覆盖。

## npm 发布

只有 `packages/create-intl` 会发布。在本地用浏览器打开 `docs/release.html` 即可查看图表。首次注册包、配置 GitHub 环境和 npm Trusted Publisher 的步骤见[发布指南](docs/release.html)。

库变更使用 Conventional Commits，合并时保留提交标题中的类型前缀。Release Please 在发布 PR 中更新版本号和 CHANGELOG。准备发布时审核并合并该 PR，自动创建的 GitHub Release 会触发 CI 和 npm OIDC 发布。App 配置和手动预发布见发布指南。
