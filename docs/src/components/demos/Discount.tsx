import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en-US",
  messages: { discount: "Save <strong>{discountRate, number, percent}</strong>" },
});

export default function Discount() {
  const [discountRate, setDiscountRate] = useState(0.1);
  return (
    <div>
      <label>
        Discount{" "}
        <select
          value={discountRate}
          onChange={(event) => setDiscountRate(Number(event.target.value))}
        >
          <option value={0.1}>10%</option>
          <option value={0.2}>20%</option>
        </select>
      </label>
      <output>
        {intl("discount", { discountRate, strong: (chunks) => <strong>{chunks}</strong> })}
      </output>
    </div>
  );
}
