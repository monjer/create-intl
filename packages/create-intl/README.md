# create-intl

A concise React internationalization API built on FormatJS.

```bash
npm install create-intl react-intl@^7.1.14
```

Peer dependencies are `react@^18.2.0 || ^19.0.0` and `react-intl@^7.1.14`. The command assumes React is already installed. Includes ESM, CommonJS and TypeScript declarations.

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

Import `useIntl` from `create-intl`. Wrap the app once with `export default intl.withProvider()(App)`. Call the hook in App or its descendants to read the current locale and formatters. Instance rendering methods include their own context. `setLocale()` and `setMessages()` update mounted instance components. `formatMessage()` returns an immediate string; rerender its consumer after changing language.

`intl.html()` supports ICU messages, common HTML text/list/table tags, and React element placeholders. String values stay literal. Tags and attributes use an allowlist; scripts, inline events, styles and unsafe URL schemes are discarded. Pass trusted React elements for custom UI.

Create a separate instance per SSR request. Do not mutate the exported shared `intl` instance on the server. Messages must be strings; precompiled AST messages are not supported.

[Documentation](https://monjer.github.io/create-intl/) · [Source](https://github.com/monjer/create-intl)
