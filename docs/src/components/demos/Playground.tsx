import { useState, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import createIntl from "create-intl";
import { messages } from "../../fixtures/messages";

type Locale = keyof typeof messages;
type UiLocale = "en" | "zh-cn";

const TOKEN =
  /('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|\b(const|import|from|export|default|return|function|new)\b|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_$][\w$]*)(?=\s*:)|\b([A-Za-z_$][\w$]*)(?=\s*\()/g;

function highlight(code: string) {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of code.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    if (index > last) nodes.push(code.slice(last, index));
    const kind = match[1]
      ? "string"
      : match[2]
        ? "keyword"
        : match[3]
          ? "number"
          : match[4]
            ? "key"
            : "fn";
    nodes.push(
      <span className={`tok-${kind}`} key={index}>
        {match[0]}
      </span>,
    );
    last = index + match[0].length;
  }
  if (last < code.length) nodes.push(code.slice(last));
  return nodes;
}

const labels = {
  en: {
    group: "Internationalization demo",
    preview: "Preview",
    code: "Code",
    selectLanguage: "Example language",
    decrease: "Decrease message count",
    increase: "Increase message count",
  },
  "zh-cn": {
    group: "国际化交互示例",
    preview: "预览",
    code: "代码",
    selectLanguage: "示例语言",
    decrease: "减少消息数量",
    increase: "增加消息数量",
  },
} as const;

export default function Playground({ locale = "en" }: { locale?: UiLocale }) {
  const ui = labels[locale];
  const initialLocale: Locale = locale === "zh-cn" ? "zh-CN" : "en";
  const [currentLocale, setCurrentLocale] = useState<Locale>(initialLocale);
  const [count, setCount] = useState(3);
  const [code, setCode] = useState(false);
  const [intl] = useState(() =>
    createIntl({ locale: initialLocale, messages: messages[initialLocale] }),
  );
  const greetingCall = "intl('greeting', { name: 'Alex' })";
  const itemsCall = `intl('items', { count: ${count} })`;
  function changeLocale(next: Locale) {
    intl.setMessages(messages[next]);
    intl.setLocale(next);
    setCurrentLocale(next);
  }
  return (
    <section className="demo" aria-label={ui.group}>
      <div className="demo-toolbar">
        <div className="demo-tabs">
          <button
            type="button"
            aria-pressed={!code}
            onClick={() => setCode(false)}
          >
            {ui.preview}
          </button>
          <button
            type="button"
            aria-pressed={code}
            onClick={() => setCode(true)}
          >
            {ui.code}
          </button>
        </div>
        <label>
          {ui.selectLanguage}
          <select
            value={currentLocale}
            onChange={(event) => changeLocale(event.target.value as Locale)}
          >
            <option value="en">English</option>
            <option value="zh-CN">简体中文</option>
            <option value="ja-JP">日本語</option>
          </select>
        </label>
      </div>
      {code ? (
        <div className="demo-code">
          <code>
            {highlight(
              `const intl = createIntl({\n  locale: '${currentLocale}',\n  messages: {\n    greeting: '${messages[currentLocale].greeting}',\n    items: '${messages[currentLocale].items}',\n  },\n})\n\n${greetingCall}\n${itemsCall}\nintl.number(1280, {\n  style: 'currency', currency: 'USD'\n})`,
            )}
          </code>
        </div>
      ) : (
        <div className="demo-result">
          <code>{greetingCall}</code>
          <div
            className="demo-greeting"
            lang={currentLocale}
            aria-live="polite"
          >
            {intl("greeting", { name: "Alex" })}
          </div>
          <code>{itemsCall}</code>
          <div className="demo-count">
            <button
              aria-label={ui.decrease}
              disabled={count === 0}
              onClick={() => setCount((value) => Math.max(0, value - 1))}
            >
              <Minus size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <output lang={currentLocale} aria-live="polite">
              {intl("items", { count })}
            </output>
            <button
              aria-label={ui.increase}
              onClick={() => setCount((value) => value + 1)}
            >
              <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <div className="demo-details">
            <span>
              {intl.number(1280, { style: "currency", currency: "USD" })}
            </span>
            <span>
              {intl.date(new Date("2026-06-18T12:00:00Z"), {
                year: "numeric",
                month: "long",
                day: "numeric",
                timeZone: "UTC",
              })}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
