# Changelog

## 0.1.0 — Unreleased

- Extract the React Intl wrapper into a standalone npm package with ESM, CommonJS and TypeScript declarations.
- Add a reactive instance Provider and typed `withProvider` props.
- Fix rich-text ICU branches, literal string interpolation and empty messages.
- Restrict translated HTML to supported tags and attributes; document migration behavior.
- Broaden URL normalization in rich-text to strip Unicode whitespace and bidi controls before the scheme allowlist check.
- Add public API JSDoc and inline notes for security-critical code paths.
- Add a custom Astro documentation site and GitHub Pages workflow.
