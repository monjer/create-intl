import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en",
  messages: { welcome: "<strong>Welcome</strong>, {name}" },
});

export default function SafeGreeting() {
  const [name, setName] = useState("<img>");
  return (
    <div>
      <input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
      <output>{intl.html("welcome", { name })}</output>
    </div>
  );
}
