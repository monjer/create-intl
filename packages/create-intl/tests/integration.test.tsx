import { act, render, screen, fireEvent } from "@testing-library/react";
import { useIntl } from "../src";
import { renderToString } from "react-dom/server";
import createIntl, { intl as shared } from "../src/create-intl";
import { asError } from "../src/utils";

function Message() {
  const intl = useIntl();
  return <p>{intl.formatMessage("hello")}</p>;
}

test("withProvider reads current settings on render", () => {
  const intl = createIntl({ locale: "en", messages: { hello: "Hello" } });
  const App = intl.withProvider()(Message);
  const { rerender } = render(<App />);
  expect(screen.getByText("Hello")).toBeInTheDocument();
  act(() => {
    intl.setMessages({ hello: "你好" });
    intl.setLocale("zh-CN");
  });
  expect(screen.getByText("Hello")).toBeInTheDocument();
  rerender(<App />);
  expect(screen.getByText("你好")).toBeInTheDocument();
});

test("withProvider forwards typed props and shares configuration", () => {
  const intl = createIntl();

  function Greeting({ name }: { name: string }) {
    return <>{intl("hello", { name })}</>;
  }

  const Wrapped = intl.withProvider({
    locale: "en",
    messages: { hello: "Hello {name}" },
  })(Greeting);
  render(<Wrapped name="Alex" />);
  expect(screen.getByText("Hello Alex")).toBeInTheDocument();
  expect(Wrapped.displayName).toBe("withIntlProvider(Greeting)");
});

test("withProvider uses explicit displayName", () => {
  const intl = createIntl();

  const Child = () => <span>child</span>;

  Child.displayName = "Custom";
  expect(intl.withProvider({ locale: "en" })(Child).displayName).toBe("withIntlProvider(Custom)");
});

test("SSR instances do not share translations", () => {
  const english = createIntl({ locale: "en", messages: { hello: "Hello" } });
  const chinese = createIntl({ locale: "zh-CN", messages: { hello: "你好" } });
  expect(renderToString(english("hello"))).toBe("Hello");
  expect(renderToString(chinese("hello"))).toBe("你好");
  expect(english.getLocale()).toBe("en");
  expect(shared.getLocale()).toBe("en");
});

test("retains React event handlers and literal marker-like text", () => {
  const click = jest.fn();
  const intl = createIntl({
    messages: { test: "__CREATE_INTL_0__ {button} and {name}" },
  });
  render(
    intl.html("test", {
      button: <button onClick={click}>Run</button>,
      name: "__CREATE_INTL_1__",
    }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Run" }));
  expect(click).toHaveBeenCalledTimes(1);
  expect(screen.getByText(/__CREATE_INTL_0__/)).toBeInTheDocument();
});

test("accepts custom number formats and render functions", () => {
  const intl = createIntl({
    locale: "en",
    formats: { number: { money: { style: "currency", currency: "USD" } } },
  });
  render(
    intl.number(12, {
      format: "money",
      children: (value) => <strong>{value}</strong>,
    }),
  );
  expect(screen.getByText("$12.00").tagName).toBe("STRONG");
});

test("copies message input and rejects invalid configuration", () => {
  const messages = { hello: "Hello" };
  const intl = createIntl({ messages });
  messages.hello = "Changed";
  expect(intl.getMessage("hello")).toBe("Hello");
  expect(() => intl.setLocale("not_a_locale")).toThrow();
  expect(() => intl.setLocale("")).toThrow();
  expect(() => createIntl({ defaultLocale: "" })).toThrow();
  // @ts-expect-error Runtime boundary validation.
  expect(() => intl.setMessages({ bad: 42 })).toThrow(TypeError);
  // @ts-expect-error Runtime boundary validation.
  expect(() => intl.setMessages(null)).toThrow(TypeError);
  expect(() => intl.setMessages([] as unknown as Record<string, string>)).toThrow(TypeError);
  expect(intl.getMessage("toString")).toBe("toString");
});

test("reports formatter errors and preserves the original text", () => {
  const onError = jest.fn();
  const intl = createIntl({ messages: { bad: "{broken" }, onError });
  expect(intl.formatMessage("bad")).toBe("{broken");
  expect(onError).toHaveBeenCalledWith(expect.objectContaining({ code: "FORMAT_ERROR" }));
  expect(asError("failed").message).toBe("failed");
});

test("reports unsupported rich-text values", () => {
  const onError = jest.fn();
  const intl = createIntl({ messages: { test: "{value}" }, onError });
  // @ts-expect-error Test untyped JavaScript callers.
  render(intl.html("test", { value: {} }));
  expect(onError).toHaveBeenCalledWith(expect.objectContaining({ code: "INVALID_VALUE_TYPE" }));
});

test("empty and parameterless rich text work", () => {
  const intl = createIntl({ messages: { empty: "", plain: "Plain" } });
  render(
    <>
      {intl.html("empty")}
      {intl.html("plain")}
    </>,
  );
  expect(screen.getByText("Plain")).toBeInTheDocument();
});

test("instances expose a declarative provider", () => {
  expect(createIntl()).toHaveProperty("Provider");
  expect(shared).toHaveProperty("Provider");
});

test("missing translations display the key and update when messages arrive", () => {
  const intl = createIntl({ messages: { empty: "" }, onError: jest.fn() });
  const key = "settings.title";
  expect(intl.getMessage("empty")).toBe("");
  expect(intl.getMessage(key)).toBe(key);
  const { rerender } = render(intl(key));
  expect(screen.getByText(key)).toBeInTheDocument();
  act(() => intl.setMessages({ [key]: "Settings" }));
  rerender(intl(key));
  expect(screen.getByText("Settings")).toBeInTheDocument();
  expect(intl.getMessage(key)).toBe("Settings");
});
