import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en-US",
  timeZone: "UTC",
  messages: {
    invoiceSubject: "Invoice {invoiceId} · {total, number, usd} due {dueDate, date, long}",
  },
  formats: { number: { usd: { style: "currency", currency: "USD" } } },
});

export default function InvoiceSubject() {
  const [total, setTotal] = useState(89.5);
  const subject = intl.formatMessage("invoiceSubject", {
    invoiceId: "A42",
    total,
    dueDate: new Date("2026-06-18T00:00:00Z"),
  });

  return (
    <div>
      <label>
        Invoice total{" "}
        <select value={total} onChange={(event) => setTotal(Number(event.target.value))}>
          <option value={89.5}>89.50</option>
          <option value={1280}>1280.00</option>
        </select>
      </label>
      <output>{subject}</output>
    </div>
  );
}
