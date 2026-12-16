# create-intl 发布指南

只有 `packages/create-intl` 发布到公共 npm Registry。根包和文档包均为 private。文档依赖的 `workspace:*` 不进入库。使用 Node 24、pnpm 10.30.3 和 npm ≥ 11.5.1。

## 工作流与权限

- [CI](../.github/workflows/ci.yml) 在向 main 推送、提交 PR 和发布验证时运行。依次检查锁文件安装、发布规则、类型、Lint、格式、覆盖率、文档构建、打包和桌面及移动端 E2E。类型检查会先构建库供文档使用。CI 只有仓库读取权限。
- [Release](../.github/workflows/release.yml) 仅响应 GitHub Release 的 published 事件。草稿、普通推送、单独推送标签和编辑已发布说明都不会发布。不要用仓库默认 GITHUB_TOKEN 创建 Release 来触发另一个工作流。
- guard 确认标签指向事件提交且该提交在 main 历史上，检查版本、预发布标记及 Registry。包不存在、版本重复、正式版本不高于 latest 或查询失败时停止。随后复用 CI，上传实际测试过的 package.tgz，保留 7 天。
- publish 在 GitHub 托管的独立 runner 上使用 npm 环境。只有此任务获得 id-token 写权限。它不检出源码、不安装依赖，复核包名和版本后用 npm publish --ignore-scripts --provenance 发布。发布串行排队，运行中的版本不会被新版本取消。
- GitHub Pages 部署独立运行。npm 发布失败时，已公开的 GitHub Release 仍然可见。

## 首次设置

1. 在 [Actions 设置](https://github.com/monjer/create-intl/settings/actions) 允许官方 actions 和 pnpm/action-setup，默认权限保持只读。将工作流合入 main，确认 CI 通过。
2. 在 [Environments](https://github.com/monjer/create-intl/settings/environments) 创建 `npm`，选择 Selected branches and tags，只添加 Tag 规则 `v*`。如需人工审批，设置 Required reviewers，确保有合适的审批人。无需添加密钥。
3. 在 [Rulesets](https://github.com/monjer/create-intl/settings/rules) 保护 main，要求 CI 通过并禁止强推和删除。对 `v*` 标签限制创建、修改和删除，仅允许受信任的发布维护者操作。审查工作流和发布脚本的变更，避免非受信任提交自行修改发布检查。
4. 确认 npm 账号已验证邮箱并开启 2FA。确认包名、许可证、README 和 [CHANGELOG](../packages/create-intl/CHANGELOG.md)。如选择开源许可证，将 SPDX 标识写入库 package.json，并同步许可证文件和打包白名单。公开仓库本身不授予开源许可。

## 本地验证

在仓库根目录执行。若尚未安装对应的 Chromium，先运行 `pnpm --filter @create-intl/docs exec playwright install chromium`。

```bash
pnpm install --frozen-lockfile
node --test .github/scripts/release.test.mjs docs/tests/build-config.test.mjs
pnpm typecheck
pnpm lint
pnpm format:check
TZ=UTC pnpm test:coverage
pnpm build
pnpm pack:check
pnpm test:e2e
(cd packages/create-intl && npm pack --dry-run --ignore-scripts)
```

[打包测试](../packages/create-intl/tests/package-smoke.mjs) 解压实际 tarball，检查文件清单、发布元数据、ESM、CJS、SSR 和两种类型声明。当前包含 README、CHANGELOG、package.json、两种 JS、两个声明文件和两个含源码的 Source Map。新增文件时同步更新测试。

## 首次注册包（仅一次）

先执行 `npm view create-intl --registry=https://registry.npmjs.org/`。如果包已存在且你有维护权限，直接配置可信发布。若属于其他人，停止并重新确定包名。404 不保证可注册。

尚无包设置页时，由维护者在已审核的 main 提交上进行一次浏览器登录和 2FA 交互发布。先完成上述验证，确认库版本为 0.1.0，并将 CHANGELOG 的 Unreleased 改为发布日期。以下命令会真实公开发布，使用临时用户配置隔离登录会话，不创建长期发布令牌。

```bash
(
  set -eu
  cd packages/create-intl
  work=$(mktemp -d)
  export NPM_CONFIG_USERCONFIG="$work/npmrc"
  trap 'rm -f "$work/npmrc" "$work/package.tgz"; rmdir "$work"' EXIT
  PACK_DESTINATION="$work/package.tgz" node tests/package-smoke.mjs
  npm login --auth-type=web --registry=https://registry.npmjs.org/
  npm whoami --registry=https://registry.npmjs.org/
  npm publish "$work/package.tgz" --access public --ignore-scripts --registry=https://registry.npmjs.org/
  npm logout --registry=https://registry.npmjs.org/
)
```

这次手动发布不生成 Actions 来源证明。不要再发布同版本的 GitHub Release 触发自动发布。若登录后中断，检查 npm 账户并撤销残留会话。

## 绑定 npm Trusted Publisher

准备好下一个新版本后，登录 [npm 包页面](https://www.npmjs.com/package/create-intl)，进入 Settings → Trusted publishing → GitHub Actions。

| 字段                 | 填写值                                          |
| -------------------- | ----------------------------------------------- |
| Organization or user | `monjer`                                        |
| Repository           | `create-intl`                                   |
| Workflow filename    | `release.yml`（仅文件名）                       |
| Environment name     | `npm`                                           |
| Allowed actions      | 允许 `npm publish`，无需额外允许 `npm dist-tag` |

按 [npm 官方说明](https://docs.npmjs.com/trusted-publishers/) 在配置后 2 天内完成第一次 OIDC 发布验证，超时失效后删除并重新配置。确认成功后，建议在包的 Publishing access 中要求 2FA 并禁止 token 发布。不要配置 NPM_TOKEN、NODE_AUTH_TOKEN 或 CI 登录回退。

## 日常发布

在工作分支上，从下列命令中选一条。Patch 修复缺陷，Minor 增加兼容功能，Major 引入不兼容变更。预发布示例假设当前版本低于 0.2.0。

```bash
cd packages/create-intl
npm version patch --no-git-tag-version --workspaces=false
# 或 npm version minor --no-git-tag-version --workspaces=false
# 或 npm version major --no-git-tag-version --workspaces=false
# 或 npm version 0.2.0-beta.1 --no-git-tag-version --workspaces=false
cd ../..
```

1. 更新 CHANGELOG，运行本地验证，经 PR 合入 main。确认选中的提交包含库版本及工作流。
2. 打开 [New release](https://github.com/monjer/create-intl/releases/new)，以对应 main 提交创建标签，填写说明。标签必须是小写 v 加完整版本，不使用 + 构建元数据。
3. 正式版如 `v0.1.1` 不勾选预发布，更新 latest。测试版如 `v0.2.0-beta.1` 勾选 Set as a pre-release，只更新 next。确认后点击 Publish release。也可以使用以下等效命令，二选一，先将 SHA 替换为审核过的提交哈希。

```bash
gh release create v0.1.1 --target SHA --generate-notes
# 或 gh release create v0.2.0-beta.1 --target SHA --prerelease --generate-notes
```

4. 在 [Actions](https://github.com/monjer/create-intl/actions/workflows/release.yml) 查看三个任务和发布摘要。按实际版本核对 Registry，并在 npm 包页面确认来源证明链接指向本仓库和发布提交，在 Trusted publishing 设置中确认绑定已验证。

```bash
npm view create-intl dist-tags --json
npm view create-intl@0.1.1 version dist.attestations --json
```

正式版用户默认安装 latest，测试用户安装 `create-intl@next`。转正时发布新的稳定版本，next 不会自动删除。需要手动调整标签时由维护者复核版本后按 npm 权限操作，无需给工作流额外授权。

## 故障与维护

- 查询失败时核实网络、包名和首次注册状态。npm 返回 403 或 404 时也检查维护权限、OIDC 绑定四个字段、直接发布权限、环境审批、工具版本和配置有效期。保持仓库公开并确保 repository 地址匹配，避免来源证明失败。
- 版本已存在时先查 npm，尤其在发布超时后。已发布版本不可覆盖。代码或版本错误时合入修复并发布新版本，禁止移动旧标签。临时错误且版本尚不存在时重跑失败任务，压缩包已过期时重跑整个工作流。
- 定期核对 Node、npm、pnpm 和 Action 官方稳定版本。更新 Action 时同步更新完整提交 SHA 和版本注释。在 PR 中验证 CI，再用预发布验证 OIDC。仓库迁移、工作流改名或环境变更时同步更新 npm 绑定。
