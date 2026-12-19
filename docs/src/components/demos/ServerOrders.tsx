import createIntl from "create-intl";
import { useState } from "react";

const catalogs = { en: { title: "Orders" }, "zh-CN": { title: "订单" } };
type Locale = keyof typeof catalogs;

export default function ServerOrders({ initialLocale }: { initialLocale: Locale }) {
  const [locale, setLocale] = useState(initialLocale);
  const intl = createIntl({ locale, messages: catalogs[locale], timeZone: "UTC" });
  return (
    <div>
      <output lang={locale}>{intl("title")}</output>
      <button onClick={() => setLocale(locale === "en" ? "zh-CN" : "en")}>English / 中文</button>
    </div>
  );
}
