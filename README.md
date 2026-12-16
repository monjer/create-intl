# create-intl

English | [简体中文](./README.zh-CN.md)

A React internationalization library built on [FormatJS](https://formatjs.github.io/). Use one instance to translate messages, format numbers and dates, and embed React elements in translations.

[Docs and examples](https://monjer.github.io/create-intl/) · [npm](https://www.npmjs.com/package/create-intl) · [Contributing](./CONTRIBUTING.md)

## Installation

In a project with React `^18.2.0` or `^19.0.0`, run the following command.

```bash
npm install create-intl react-intl@^7.1.14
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
- **Language switching** — Call `intl.setLocale()` and `intl.setMessages()` to update mounted instance components. Call `formatMessage()` again to refresh plain strings.

For server-side rendering, create a separate instance per request to keep each user’s locale isolated.
