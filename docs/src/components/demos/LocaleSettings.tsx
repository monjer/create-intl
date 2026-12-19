import createIntl from "create-intl";
import { useState } from "react";

const catalogs = { en: { title: "Orders" }, "zh-CN": { title: "订单" } };

export default function LocaleSettings() {
  const [intl] = useState(() => createIntl({ locale: "en", messages: catalogs.en }));
  const [locale, setLocale] = useState("en");
  const [title, setTitle] = useState(intl.formatMessage("title"));

  function toggleLocale() {
    intl.setLocale(locale === "en" ? "zh-CN" : "en");
    setLocale(intl.getLocale());
  }

  function loadMessages() {
    intl.setMessages(locale === "en" ? catalogs.en : catalogs["zh-CN"]);
    setTitle(intl.formatMessage("title"));
  }

  return (
    <div>
      <button onClick={toggleLocale}>setLocale</button>
      <button onClick={loadMessages}>setMessages</button>
      <output>
        {locale} · {title}
      </output>
    </div>
  );
}
