# Contributing

English | [简体中文](./CONTRIBUTING.zh-CN.md) · [README](./README.md)

## Repository layout

- `packages/create-intl` — the published TypeScript library (ESM, CommonJS and type declarations).
- `docs` — a custom Astro + MDX + React documentation site, no docs theme framework.
- `.github/workflows` — continuous integration and GitHub Pages deployment.

## Local development

Requires Node.js 24 and pnpm 10.30.3.

```bash
pnpm install
pnpm dev
```

The docs site runs at `http://localhost:4321/create-intl/` and consumes the library build output through the workspace link. While editing the library, run `pnpm --filter create-intl exec tsup --watch` in a second terminal.

```bash
pnpm typecheck      # library + docs type check
pnpm test:coverage  # unit, React integration tests and the 80% coverage gate
pnpm build          # build the library, then the static docs site
pnpm build:unminified  # build the library and unminified HTML, JS and CSS in docs/dist-unminified/
pnpm pack:check     # package file check, ESM/CJS/SSR smoke tests and consumer types
pnpm --filter @create-intl/docs exec playwright install chromium
pnpm test:e2e       # desktop and mobile browser tests (run build first)
```

To use a local Chrome install, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to its executable path.

## Documentation

Add MDX files under `docs/src/content/docs/` and adjust `docs/src/config/navigation.ts` to place them in the sidebar. Interactive demos live in `docs/src/components/demos/` and import the public API via `import ... from 'create-intl'`.

Design conventions are recorded in [.impeccable.md](.impeccable.md). Site-wide color, typography and spacing tokens live in `docs/src/styles/`.

## Pull requests and checks

In your PR, explain why the change is needed and how you verified it. Include a regression test for bug fixes.

PR updates cancel older CI runs for the same PR. To enforce checks when your plan supports branch rules, create an active ruleset for `main` under Settings → Rules → Rulesets. Require a pull request and the `verify` status check from GitHub Actions.

## GitHub Pages

1. In the repository, open **Settings → Pages → Build and deployment** and select **GitHub Actions**.
2. Pushing to `main` triggers the docs deployment once CI passes. You can also run the `Deploy docs to GitHub Pages` workflow manually.
3. The default site URL is `https://monjer.github.io/create-intl/`; the workflow reads the domain and sub-path from the Pages configuration.

Local development defaults to the `/create-intl` sub-path. For a custom domain or a root deployment, override with `SITE_URL` and `BASE_PATH=/`.

## npm publishing

Only `packages/create-intl` is published. Follow the [release guide](docs/release.md) for the one-time package registration, GitHub environment and npm trusted publisher setup.

Merge the library version and CHANGELOG into `main`, then publish a GitHub Release for the matching commit. Use a stable tag such as `v0.1.1` for `latest`, or mark a tag such as `v0.2.0-beta.1` as a pre-release for `next`. Tag pushes alone do not publish. The release workflow verifies the package and publishes the tested tarball through OIDC.
