import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "en",
  messages: { welcome: "Welcome back, <strong>{name}</strong>." },
});

export default function WelcomeBack() {
  const [name, setName] = useState("Alex");
  return (
    <div>
      <input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
      <output>{intl.html("welcome", { name })}</output>
    </div>
  );
}
