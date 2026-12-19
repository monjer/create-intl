# create-intl

[English](./README.md) | 简体中文

使用原生 Intl 和 ICU 消息的 React 与 JavaScript 国际化库。用同一个实例翻译消息、格式化数字和日期，并在译文中嵌入 React 元素。

[文档与示例](https://monjer.github.io/create-intl/) · [npm](https://www.npmjs.com/package/create-intl) · [贡献指南](./CONTRIBUTING.zh-CN.md)

## 安装

在已安装 React（`^18.2.0` 或 `^19.0.0`）的项目中运行以下命令。

```bash
npm install create-intl
```

## 快速开始

传入语言和消息表创建实例，即可在 JSX 中按消息 ID 渲染译文。下面的组件会显示「你好，Alex！」。

```tsx
import createIntl from "create-intl";

const intl = createIntl({
  locale: "zh-CN",
  messages: { hello: "你好，{name}！" },
});

export function Greeting() {
  return <h1>{intl("hello", { name: "Alex" })}</h1>;
}
```

## 常用功能

- **纯文本**：在 JSX 外用 `intl.formatMessage("hello", { name: "Alex" })` 获取字符串。
- **数字和日期**：用 `intl.number(1280, { style: "currency", currency: "CNY" })` 显示金额，用 `intl.date(new Date(), { dateStyle: "long" })` 显示日期。
- **富文本**：`intl.html()` 支持 ICU 消息和 React 元素占位符。

实例的设置方法不会通知 React 重新渲染。切换语言后需要重新调用 `formatMessage()` 获取字符串。

服务端渲染时，请为每个请求创建独立实例，避免不同用户共享语言设置。

## 字符串格式化

在 JSX 外，用 `formatMessage()` 获取字符串。ICU 消息中可以包含数字、日期和时间。

```ts
import createIntl from "create-intl";

const intl = createIntl({ locale: "en", messages: { hello: "Hello {name}" } });
intl.formatMessage("hello", { name: "Alex" });
```

## 结算页切换语言

在模块顶层创建基础实例，用 React 状态保存所选语言，把语言和对应消息表一起传给 `<root.Provider>`。在组件或自定义 Hook 顶层调用 `useIntl()` 读取最近的上下文。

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
