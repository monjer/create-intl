import { useState } from "react";
import createIntl, { useIntl } from "create-intl";

const messages = {
  en: { hello: "Hello!" },
  "zh-CN": { hello: "你好！" },
};

const intl = createIntl();

function Greeting() {
  const local = useIntl();
  return (
    <>
      {local("hello")}
      <small>{local.getLocale()}</small>
    </>
  );
}

export default function SwitchLanguage() {
  const [locale, setLocale] = useState<keyof typeof messages>("en");
  return (
    <div>
      <button onClick={() => setLocale(locale === "en" ? "zh-CN" : "en")}>English / 中文</button>
      <intl.Provider locale={locale} messages={messages[locale]}>
        <Greeting />
      </intl.Provider>
    </div>
  );
}
