import createIntl from "create-intl";
import { useState } from "react";

export default function Price() {
  const [locale, setLocale] = useState("en-US");
  const intl = createIntl({ locale });
  return (
    <div>
      <select
        aria-label="Locale"
        value={locale}
        onChange={(event) => setLocale(event.target.value)}
      >
        <option>en-US</option>
        <option>de-DE</option>
        <option>zh-CN</option>
      </select>
      <output>
        {intl.number(1280.5, { style: "currency", currency: "CNY" })}
        {" · "}
        {intl.number(0.125, { style: "percent", maximumFractionDigits: 1 })}
      </output>
    </div>
  );
}
