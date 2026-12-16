import * as React from "react";
import { createRoot } from "react-dom/client";
import * as intl from "create-intl";
import { transform } from "sucrase";

const root = document.getElementById("root")!;
const error = document.getElementById("error")!;
const zh = document.documentElement.lang === "zh-CN";

function report(reason: unknown) {
  error.hidden = false;
  error.textContent = reason instanceof Error ? reason.message : String(reason);
}

function load(name: string) {
  if (name === "react") return React;
  if (name === "create-intl") return { ...intl, __esModule: true };
  throw new Error(zh ? `不支持导入 ${name}` : `Unsupported import: ${name}`);
}

window.addEventListener("error", (event) => report(event.message));
window.addEventListener("unhandledrejection", (event) => report(event.reason));

try {
  const { code } = transform(root.dataset.source!, {
    transforms: ["typescript", "jsx", "imports"],
    production: true,
  });
  const exports: { default?: React.ComponentType } = {};
  new Function("require", "exports", "React", code)(load, exports, React);
  if (!exports.default) {
    throw new Error(zh ? "请默认导出一个 React 组件" : "Export a React component as default");
  }
  createRoot(root, { onUncaughtError: report }).render(React.createElement(exports.default));
} catch (reason) {
  report(reason);
}
