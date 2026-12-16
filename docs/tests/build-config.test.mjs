import assert from "node:assert/strict";
import test from "node:test";
import standard from "../astro.config.mjs";

test("unminified docs keep site routing and use a separate output", async () => {
  const { default: config } = await import("../astro.unminified.config.mjs");
  assert.equal(config.base, standard.base);
  assert.deepEqual(config.i18n, standard.i18n);
  assert.equal(config.outDir, "./dist-unminified");
  assert.equal(config.compressHTML, false);
  assert.equal(config.vite.build.minify, false);
  assert.equal(config.vite.build.cssMinify, false);
  assert.notEqual(standard.vite?.build?.minify, false);
});
