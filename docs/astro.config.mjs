import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";

const basePath = process.env.BASE_PATH || "/create-intl";

export default defineConfig({
  site: process.env.SITE_URL || "https://monjer.github.io",
  base: basePath,
  trailingSlash: "always",
  output: "static",
  redirects: Object.fromEntries(
    ["/docs/guides", "/zh-cn/docs/guides"].flatMap((base) =>
      ["messages", "plurals", "select", "ordinals"].map((slug) => [
        `${base}/${slug}/`,
        `${basePath.replace(/\/$/, "")}${base}/icu-syntax/`,
      ]),
    ),
  ),
  i18n: {
    locales: ["en", "zh-cn"],
    defaultLocale: "en",
    routing: { prefixDefaultLocale: false },
  },
  integrations: [mdx(), react()],
  markdown: {
    shikiConfig: { themes: { light: "github-light", dark: "github-dark" } },
  },
});
