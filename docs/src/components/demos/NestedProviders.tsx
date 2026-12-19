import createIntl, { useIntl } from "create-intl";
import { useState } from "react";

const intl = createIntl();
const zhCN = { title: "订单" };
const enUS = { title: "Orders" };

function OrderTitle() {
  const local = useIntl();
  return (
    <output>
      {local.getLocale()} · {local("title")}
    </output>
  );
}

export default function NestedProviders() {
  const [translate, setTranslate] = useState(true);
  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={translate}
          onChange={(event) => setTranslate(event.target.checked)}
        />
        messages=enUS
      </label>
      <intl.Provider locale="zh-CN" messages={zhCN}>
        <OrderTitle />
        <intl.Provider locale="en-US" messages={translate ? enUS : undefined}>
          <OrderTitle />
        </intl.Provider>
      </intl.Provider>
    </div>
  );
}
