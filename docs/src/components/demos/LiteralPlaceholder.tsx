import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en-US",
  messages: { placeholder: "'{'{field}'}'" },
});

export default function LiteralPlaceholder() {
  const [field, setField] = useState("name");
  return (
    <div>
      <label>
        Field{" "}
        <select value={field} onChange={(event) => setField(event.target.value)}>
          <option value="name">name</option>
          <option value="email">email</option>
        </select>
      </label>
      <output>{intl.formatMessage("placeholder", { field })}</output>
    </div>
  );
}
