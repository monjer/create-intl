import createIntl from "create-intl";
import { useState } from "react";

function checkMessage(key: string) {
  const codes: string[] = [];
  const intl = createIntl({
    locale: "en",
    messages: { title: "Orders", broken: "Order {orderId" },
    onError(error) {
      codes.push(error.code);
    },
  });
  const text = intl.formatMessage(key, { orderId: "A42" });
  return { text, codes };
}

export default function MessageErrors() {
  const [key, setKey] = useState("title");
  const { text, codes } = checkMessage(key);
  return (
    <div>
      <select aria-label="Message key" value={key} onChange={(event) => setKey(event.target.value)}>
        <option>title</option>
        <option>missing</option>
        <option>broken</option>
      </select>
      <output>{text}</output>
      <small>{codes.join(", ")}</small>
    </div>
  );
}
