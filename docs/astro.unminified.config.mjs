import { defineConfig, mergeConfig } from "astro/config";
import standard from "./astro.config.mjs";

export default defineConfig(
  mergeConfig(standard, {
    outDir: "./dist-unminified",
    compressHTML: false,
    vite: { build: { minify: false, cssMinify: false } },
  }),
);
