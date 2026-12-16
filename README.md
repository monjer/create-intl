# create-intl

English | [简体中文](./README.zh-CN.md)

A concise React internationalization API built on [FormatJS](https://formatjs.github.io/). One callable instance handles messages, dates, numbers and rich text.

- npm package: [`create-intl`](https://www.npmjs.com/package/create-intl)
- Documentation: <https://monjer.github.io/create-intl/>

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

## GitHub Pages

1. In the repository, open **Settings → Pages → Build and deployment** and select **GitHub Actions**.
2. Pushing to `main` triggers the docs deployment once CI passes. You can also run the `Deploy docs to GitHub Pages` workflow manually.
3. The default site URL is `https://monjer.github.io/create-intl/`; the workflow reads the domain and sub-path from the Pages configuration.

Local development defaults to the `/create-intl` sub-path. For a custom domain or a root deployment, override with `SITE_URL` and `BASE_PATH=/`.

## npm publishing

Before publishing, confirm ownership of the `create-intl` npm name (or switch to your own scope), add a project license and review the version and CHANGELOG. The repository root and the docs package are private; only the library is publishable.

```bash
pnpm typecheck
pnpm test:coverage
pnpm pack:check
pnpm --filter create-intl pack
# Publish manually once the npm identity, name and version are confirmed:
pnpm --filter create-intl publish --access public
```

`prepack` builds automatically. Published files are limited to `dist`, README, CHANGELOG and package.json. CI never publishes to npm.
