import { useState } from "react";
import createIntl, { useIntl } from "create-intl";

const messages = {
  en: { hello: "Hello!" },
  "zh-CN": { hello: "你好！" },
};

function CurrentLocale() {
  return <small>{useIntl().locale}</small>;
}

export default function SwitchLanguage() {
  const [App] = useState(() => {
    const intl = createIntl({ locale: "en", messages: messages.en });

    return intl.withProvider()(function App() {
      function toggle() {
        const next = intl.getLocale() === "en" ? "zh-CN" : "en";
        intl.setMessages(messages[next]);
        intl.setLocale(next);
      }

      return (
        <div>
          <button onClick={toggle}>English / 中文</button>
          {intl("hello")}
          <CurrentLocale />
        </div>
      );
    });
  });

  return <App />;
}
