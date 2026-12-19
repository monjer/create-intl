# create-intl

English | [简体中文](./README.zh-CN.md)

Internationalization for React and JavaScript using native Intl and ICU messages. Use one instance to translate messages, format numbers and dates, and embed React elements in translations.

[Docs and examples](https://monjer.github.io/create-intl/) · [npm](https://www.npmjs.com/package/create-intl) · [Contributing](./CONTRIBUTING.md)

## Installation

In a project with React `^18.2.0` or `^19.0.0`, run the following command.

```bash
npm install create-intl
```

## Quick start

Create an instance with a locale and a message catalog, then call it by message ID in JSX. This component renders “Hello, Alex!”.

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

## Common tasks

- **Plain text** — Use `intl.formatMessage("hello", { name: "Alex" })` to get a string outside JSX.
- **Numbers and dates** — Render a price with `intl.number(1280, { style: "currency", currency: "USD" })` or a date with `intl.date(new Date(), { dateStyle: "long" })`.
- **Rich text** — Use `intl.html()` with ICU messages and React element placeholders.

Instance setters do not notify React. Recompute strings from `formatMessage()` when the locale changes.

For server-side rendering, create a separate instance per request to keep each user’s locale isolated.

## Formatting strings

Use `formatMessage()` for strings outside JSX. ICU messages can include numbers, dates and times.

```ts
import createIntl from "create-intl";

const intl = createIntl({ locale: "en", messages: { hello: "Hello {name}" } });
intl.formatMessage("hello", { name: "Alex" });
```

## Switch languages at checkout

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
