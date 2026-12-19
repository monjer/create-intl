import { useState } from "react";
import createIntl from "create-intl";

type UiLocale = "en" | "zh-cn";

const copy = {
  en: {
    message: "Not just <strong>text</strong> — it can be {button}.",
    clicked: (count: number) => `Clicked ${count} ${count === 1 ? "time" : "times"}`,
  },
  "zh-cn": {
    message: "不只是 <strong>文字</strong>，也可以是 {button}。",
    clicked: (count: number) => `点击了 ${count} 次`,
  },
} as const;

const instances = {
  en: createIntl({ locale: "en", messages: { message: copy.en.message } }),
  "zh-cn": createIntl({ locale: "zh-CN", messages: { message: copy["zh-cn"].message } }),
};

export default function RichText({ locale = "en" }: { locale?: UiLocale }) {
  const [count, setCount] = useState(0);
  const strings = copy[locale];
  const intl = instances[locale];
  return (
    <div className="demo">
      <div className="demo-result">
        {intl.html("message", {
          button: (
            <button onClick={() => setCount((value) => value + 1)}>{strings.clicked(count)}</button>
          ),
        })}
      </div>
    </div>
  );
}
