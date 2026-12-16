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
2. 推送到 `main` 后，CI 成功会触发文档部署。也可手动运行 `Deploy docs to GitHub Pages`。
3. 默认站点路径为 `https://monjer.github.io/create-intl/`；部署流程从 Pages 配置读取域名和子路径。

本地默认使用 `/create-intl` 子路径。自定义域名或根目录部署时，可通过 `SITE_URL` 与 `BASE_PATH=/` 覆盖。

## npm 发布

只有 `packages/create-intl` 会发布。首次注册包、配置 GitHub 环境和 npm Trusted Publisher 的步骤见[发布指南](docs/release.md)。

将库版本号和 CHANGELOG 合入 `main`，再为对应提交发布 GitHub Release。正式版如 `v0.1.1` 发布到 `latest`，预发布版如 `v0.2.0-beta.1` 需要勾选预发布，发布到 `next`。单独推送标签不会发布。工作流通过 OIDC 发布经过测试的压缩包。
