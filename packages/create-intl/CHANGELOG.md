# Changelog

## [1.0.1](https://github.com/monjer/create-intl/compare/v1.0.0...v1.0.1) (2026-12-19)


### Changes

* Fix/release validation ([#5](https://github.com/monjer/create-intl/issues/5)) ([728d37a](https://github.com/monjer/create-intl/commit/728d37a31dee2efb201d36bc9edf8e65d045fcd4))

## [1.0.0](https://github.com/monjer/create-intl/compare/v0.1.1...v1.0.0) (2026-12-19)


### ⚠ BREAKING CHANGES

* update create-intl API, provider, tests and documentation ([#3](https://github.com/monjer/create-intl/issues/3))

### Code Refactoring

* update create-intl API, provider, tests and documentation ([#3](https://github.com/monjer/create-intl/issues/3)) ([10e5e87](https://github.com/monjer/create-intl/commit/10e5e8704e3a3b2e1fe98e501b0ec53f633858cb))

## 0.1.0 — Unreleased

- Extract the React Intl wrapper into a standalone npm package with ESM, CommonJS and TypeScript declarations.
- Add a reactive instance Provider and typed `withProvider` props.
- Fix rich-text ICU branches, literal string interpolation and empty messages.
- Restrict translated HTML to supported tags and attributes; document migration behavior.
- Broaden URL normalization in rich-text to strip Unicode whitespace and bidi controls before the scheme allowlist check.
- Add public API JSDoc and inline notes for security-critical code paths.
- Add a custom Astro documentation site and GitHub Pages workflow.
