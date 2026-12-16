# create-intl

[English](./README.md) | 简体中文

基于 [FormatJS](https://formatjs.github.io/) 的 React 国际化库。用同一个实例翻译消息、格式化数字和日期，并在译文中嵌入 React 元素。

[文档与示例](https://monjer.github.io/create-intl/) · [npm](https://www.npmjs.com/package/create-intl) · [贡献指南](./CONTRIBUTING.zh-CN.md)

## 安装

在已安装 React（`^18.2.0` 或 `^19.0.0`）的项目中运行以下命令。

```bash
npm install create-intl react-intl@^7.1.14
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
- **切换语言**：通过 `intl.setLocale()` 和 `intl.setMessages()` 更新已挂载的实例组件。`formatMessage()` 返回的字符串需重新计算。

服务端渲染时，请为每个请求创建独立实例，避免不同用户共享语言设置。
