# create-intl

A concise React internationalization API built on React Intl and FormatJS.

```bash
npm install create-intl react-intl
```

Requires React 18.2+ or React 19, and React Intl 7. Includes ESM, CommonJS and TypeScript declarations.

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

Instance rendering methods include their own context. Use `<intl.Provider>` for native React Intl components and hooks. `setLocale()` and `setMessages()` update mounted instance components. `formatMessage()` returns an immediate string; rerender its consumer after changing language.

`intl.html()` supports ICU messages, common HTML text/list/table tags, and React element placeholders. String values stay literal. Tags and attributes use an allowlist; scripts, inline events, styles and unsafe URL schemes are discarded. Pass trusted React elements for custom UI.

Create a separate instance per SSR request. Do not mutate the exported shared `intl` instance on the server. Messages must be strings; precompiled AST messages are not supported.

[Documentation](https://monjer.github.io/create-intl/) · [Source](https://github.com/monjer/create-intl)
