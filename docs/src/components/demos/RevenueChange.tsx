import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en-US",
  messages: { revenueChange: "{change, number, ::sign-always compact-short currency/GBP}" },
});

export default function RevenueChange() {
  const [change, setChange] = useState(12000);
  return (
    <div>
      <label>
        Revenue change{" "}
        <select value={change} onChange={(event) => setChange(Number(event.target.value))}>
          <option value={12000}>12000</option>
          <option value={-3500}>-3500</option>
        </select>
      </label>
      <output>{intl.formatMessage("revenueChange", { change })}</output>
    </div>
  );
}
