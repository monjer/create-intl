import { messages } from "../fixtures/messages";
import rich from "../components/demos/RichText.tsx?raw";
import photos from "../components/demos/Photos.tsx?raw";
import order from "../components/demos/Order.tsx?raw";
import price from "../components/demos/Price.tsx?raw";
import search from "../components/demos/Search.tsx?raw";
import toggle from "../components/demos/SwitchLanguage.tsx?raw";
import greeting from "../components/demos/Greeting.tsx?raw";

function overview(zh: boolean) {
  const locale = zh ? "zh-CN" : "en";
  const { greeting, items } = messages[locale];
  return `import createIntl from "create-intl";
import { useState } from "react";

const intl = createIntl({
  locale: "${locale}",
  messages: {
    greeting: "${greeting}",
    items: "${items}",
  },
});

export default function App() {
  const [count, setCount] = useState(3);
  return (
    <div>
      <strong>{intl("greeting", { name: "Alex" })}</strong>
      <div>
        <button disabled={!count} onClick={() => setCount(count - 1)}>−</button>
        {intl("items", { count })}
        <button onClick={() => setCount(count + 1)}>+</button>
      </div>
      {intl.number(1280, { style: "currency", currency: "USD" })}
      {" · "}
      {intl.date(new Date("2026-06-18T12:00:00Z"), { dateStyle: "long", timeZone: "UTC" })}
    </div>
  );
}`;
}

export function examples(zh: boolean) {
  return {
    overview: overview(zh),
    rich: zh ? rich.replace('locale = "en"', 'locale = "zh-cn"') : rich,
    toggle,
    photos,
    order,
    price,
    search,
    greeting,
  };
}
