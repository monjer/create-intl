import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en-US",
  messages: { welcome: "Welcome, {name}!" },
});

export default function WelcomeMessage() {
  const [name, setName] = useState("Alex");
  return (
    <div>
      <label>
        Customer{" "}
        <select value={name} onChange={(event) => setName(event.target.value)}>
          <option value="Alex">Alex</option>
          <option value="Maya">Maya</option>
        </select>
      </label>
      <output>{intl.formatMessage("welcome", { name })}</output>
    </div>
  );
}
