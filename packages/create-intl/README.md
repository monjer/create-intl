# create-intl

Internationalization for React and JavaScript with native Intl and ICU messages.

```bash
npm install create-intl
```

The React entry requires `react@^18.2.0 || ^19.0.0`. The command assumes React is already installed. Includes ESM, CommonJS and TypeScript declarations.

```tsx
import createIntl from "create-intl";

const intl = createIntl({
  locale: "en",
  messages: { hello: "Hello, {name}!" },
});

export function Greeting() {
  return <h1>{intl("hello", { name: "Alex" })}</h1>;
}
```

```tsx
intl.number(1280, { style: "currency", currency: "USD" });
intl.date(new Date(), { dateStyle: "long" });
intl.formatMessage("hello", { name: "Alex" }); // string
```

Instance setters do not notify React. Recompute strings from `formatMessage()` when the locale changes.

`intl.html()` supports ICU messages, common HTML text/list/table tags, and React element placeholders. String values stay literal. Tags and attributes use an allowlist; scripts, inline events, styles and unsafe URL schemes are discarded. Pass trusted React elements for custom UI.

Create a separate instance per SSR request. Do not mutate the exported shared `intl` instance on the server. Messages must be strings; precompiled AST messages are not supported.

[Documentation](https://monjer.github.io/create-intl/) · [Source](https://github.com/monjer/create-intl)

## Formatting strings

Use `formatMessage()` for strings outside JSX. ICU messages can include numbers, dates and times.

```ts
import createIntl from "create-intl";

const intl = createIntl({ locale: "en", messages: { hello: "Hello {name}" } });
intl.formatMessage("hello", { name: "Alex" });
```

## Switch languages at checkout

If a named format is missing, `intl.number()` and `intl.date()` report `FORMAT_ERROR` through `onError` and display the requested format name.

Create the base instance at module scope. Keep the selected locale in React state and pass it with its catalog to `<root.Provider>`. In components and custom Hooks, call `useIntl()` at the top level to read the nearest provider.

```tsx
import { useState } from "react";
import createIntl, { useIntl } from "create-intl";

const root = createIntl({
  formats: { number: { usd: { style: "currency", currency: "USD" } } },
});
const catalogs = {
  en: { total: "Order total", pay: "Due today: {amount, number, usd}" },
  "zh-CN": { total: "订单合计", pay: "今日应付 {amount, number, usd}" },
};

function Checkout({ amount }: { amount: number }) {
  const intl = useIntl();
  return (
    <section lang={intl.getLocale()}>
      <h2>{intl("total")}</h2>
      <output>{intl("pay", { amount })}</output>
    </section>
  );
}

export default function App() {
  const [locale, setLocale] = useState<keyof typeof catalogs>("en");
  return (
    <root.Provider locale={locale} messages={catalogs[locale]}>
      <button type="button" onClick={() => setLocale(locale === "en" ? "zh-CN" : "en")}>
        English / 中文
      </button>
      <Checkout amount={49.95} />
    </root.Provider>
  );
}
```
