import { useEffect, useState } from "react";
import { examples } from "./examples";
import CodeEditor from "./CodeEditor";
import "./editor.css";

type Example = keyof ReturnType<typeof examples>;
const names: Record<Example, [string, string]> = {
  overview: ["Messages, dates & numbers", "消息、日期与数字"],
  rich: ["Interactive rich text", "可交互的富文本"],
  toggle: ["Language switching", "切换语言"],
  photos: ["Plurals", "复数"],
  order: ["Time zones", "时区"],
  price: ["Currencies & percentages", "货币与百分比"],
  search: ["Plain text", "纯文本"],
  greeting: ["React context", "React 上下文"],
};

function preview(runtime: string, source: string, zh: boolean) {
  const escaped = source.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
  return `<!doctype html><html lang="${zh ? "zh-CN" : "en"}">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
    <style>
      body{margin:0;padding:12px;font:16px/1.7 system-ui;text-align:center;overflow-wrap:anywhere}
      strong{font-size:1.2em}
      button,select,input{font:inherit;color:inherit;background:transparent;border:1px solid #8888;border-radius:6px;padding:2px 10px;margin:6px;max-width:95%}
      button,select{cursor:pointer;white-space:nowrap}button:disabled{opacity:.45}
      #error{color:light-dark(#ae2626,#ffa7a7);white-space:pre-wrap;text-align:left;font:14px/1.5 monospace}
    </style>
    <div id="root" data-source="${escaped}"></div><div id="error" role="alert" hidden></div>
    <script>${runtime.replace(/<\/script/gi, "<\\/script")}</script></html>`;
}

export default function Editor({ zh = false }: { zh?: boolean }) {
  const [original] = useState(() => examples(zh));
  const [drafts, setDrafts] = useState(original);
  const [id, setId] = useState<Example>("overview");
  const [runtime, setRuntime] = useState("");
  const [failed, setFailed] = useState(false);
  const [html, setHtml] = useState("");
  const source = drafts[id];

  const update = (value: string) => setDrafts((old) => ({ ...old, [id]: value }));

  const title = zh ? "实时预览" : "Live preview";

  useEffect(() => {
    const url = import.meta.env.BASE_URL.replace(/\/$/, "") + "/playground.js";
    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.text();
      })
      .then(setRuntime)
      .catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    if (!runtime) return;
    const timer = setTimeout(() => setHtml(preview(runtime, source, zh)), 350);
    return () => clearTimeout(timer);
  }, [runtime, source, zh]);

  return (
    <section className="playground" aria-label="Playground">
      <header>
        <select
          aria-label={zh ? "选择示例" : "Choose example"}
          value={id}
          onChange={(event) => setId(event.target.value as Example)}
        >
          {Object.entries(names).map(([key, label]) => (
            <option key={key} value={key}>
              {label[zh ? 1 : 0]}
            </option>
          ))}
        </select>
        <button disabled={source === original[id]} onClick={() => update(original[id])}>
          {zh ? "重置代码" : "Reset code"}
        </button>
      </header>
      <CodeEditor key={id} label={zh ? "编辑代码" : "Edit code"} value={source} onChange={update} />
      <footer>{title}</footer>
      {failed ? (
        <p role="alert">
          {zh ? "预览加载失败，请刷新页面。" : "Preview failed to load. Reload the page."}
        </p>
      ) : (
        <iframe title={title} sandbox="allow-scripts" srcDoc={html} />
      )}
    </section>
  );
}
