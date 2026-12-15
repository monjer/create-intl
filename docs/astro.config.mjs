import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";

export default defineConfig({
  site: process.env.SITE_URL || "https://monjer.github.io",
  base: process.env.BASE_PATH || "/create-intl",
  trailingSlash: "always",
  output: "static",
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
