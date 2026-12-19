import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en",
  messages: { welcome: "Welcome, <strong>{name}</strong>", broken: "<strong>{name</strong>" },
  onError(error) {
    console.warn(error.code);
  },
});

export default function HtmlFallback() {
  const [key, setKey] = useState("welcome");
  return (
    <div>
      <select aria-label="HTML key" value={key} onChange={(event) => setKey(event.target.value)}>
        <option>welcome</option>
        <option>broken</option>
        <option>missing</option>
      </select>
      <output>{intl.html(key, { name: "Alex" })}</output>
    </div>
  );
}
