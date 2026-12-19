import createIntl from "create-intl";
import { useState } from "react";

const english = { locale: "en", messages: { save: "Save" } };
const chinese = { locale: "zh-CN", messages: { save: "保存" } };

export default function UpdateSettings() {
  const [intl] = useState(() => createIntl(english));
  const [locale, setLocale] = useState(intl.getLocale());

  function switchLanguage() {
    intl.set(locale === "en" ? chinese : english);
    setLocale(intl.getLocale());
  }

  return (
    <div>
      <button onClick={switchLanguage}>English / 中文</button>
      <output>
        {locale} · {intl.formatMessage("save")}
      </output>
    </div>
  );
}
